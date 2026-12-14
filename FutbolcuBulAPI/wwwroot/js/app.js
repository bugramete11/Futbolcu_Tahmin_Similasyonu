/**
 * FutbolcuBul — app.js
 * 2026-2027 Sezonu | 10. Hafta: Backend-Frontend Tam Entegrasyonu
 * 
 * - 2026-2027 Sezonu Transferleri (Salah Trabzonspor, Wirtz Liverpool, Vlahovic Beşiktaş, Leão Galatasaray, Lukaku Fenerbahçe vb.)
 * - Sol Panel İpuçları Alanı: Lig, Kıta (2. tahmin), Mevki Bölgesi (4. tahmin), Yaş Aralığı (6. tahmin) kademeli açılır
 * - Ortada 5 Temel Kriter Izgarası: [Oyuncu] [Uyruk] [Takım] [Mevki] [Yaş] [Forma No]
 * - 10. Hafta: ASP.NET Core Web API ile tam entegrasyon (API erişilemezse yerel veri yedek olarak çalışır)
 */

'use strict';

/* ============================================================
   0. API YAPILANDIRMASI (10. Hafta — Backend Entegrasyonu)
   API çalışıyorsa veritabanından, çalışmıyorsa yerel diziden veri çeker.
   ============================================================ */
const API_CONFIG = {
  baseUrl: 'https://localhost:7000',   // Visual Studio HTTPS profili
  fallbackUrl: 'http://localhost:5000', // HTTP yedek
  endpoints: {
    tumOyuncular:  '/api/oyuncular',
    rastgele:      '/api/oyuncular/rastgele',
    oyuncuById:    '/api/oyuncular/',   // + id
    karsilastir:   '/api/oyuncular/karsilastir',
  },
  timeout: 5000,     // 5 saniye zaman aşımı
  isConnected: false // API bağlantı durumu
};

/**
 * API'ye istek gönderen yardımcı fonksiyon.
 * Önce HTTPS'i dener, başarısız olursa HTTP'ye düşer.
 * İkisi de başarısızsa null döner (yerel veri kullanılır).
 */
async function apiCall(endpoint, options = {}) {
  // 13. Hafta: Sayfa canlı sunucudan (MonsterASP.NET vb.) veya localhost sunucusundan açıldıysa aynı origin'i kullan
  const isWebHosted = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  const urls = isWebHosted
    ? [window.location.origin + endpoint, API_CONFIG.baseUrl + endpoint, API_CONFIG.fallbackUrl + endpoint]
    : [API_CONFIG.baseUrl + endpoint, API_CONFIG.fallbackUrl + endpoint];

  for (const url of urls) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeout);

      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        }
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        API_CONFIG.isConnected = true;
        return await response.json();
      }
    } catch (err) {
      // Bu URL başarısız oldu, bir sonrakini dene
      continue;
    }
  }

  // Her iki URL de başarısız — offline mod
  API_CONFIG.isConnected = false;
  return null;
}

/** Bağlantı durumunu header'da göster */
function updateConnectionBadge() {
  const badge = document.getElementById('connection-badge');
  if (!badge) return;

  const textEl = badge.querySelector('.badge-text') || badge;

  if (API_CONFIG.isConnected) {
    badge.className = 'badge-connection is-connected';
    textEl.textContent = 'API Bağlı (MSSQL)';
    badge.title = 'Backend ASP.NET Core API ve MSSQL Veritabanı Aktif (Yeniden test etmek için tıklayın)';
  } else {
    badge.className = 'badge-connection is-offline';
    textEl.textContent = 'Çevrimdışı (Yerel Veri)';
    badge.title = 'API kapalı. API\'yi başlattıktan sonra tekrar bağlanmak için tıklayın!';
  }

  // Tıklayınca bağlantıyı yeniden test et
  if (!badge._hasClickListener) {
    badge._hasClickListener = true;
    badge.style.cursor = 'pointer';
    badge.addEventListener('click', async () => {
      textEl.textContent = 'Test ediliyor...';
      await loadPlayersFromAPI();
      updateConnectionBadge();
    });
  }
}

/* ============================================================
   1. 2026-2027 SEZONU OYUNCU HAVUZU (Yerel Yedek Veri)
   API çalışmadığında bu dizi kullanılır — veritabanıyla birebir aynı.
   Türkiye Süper Lig + İngiltere, İspanya, Almanya, İtalya, Fransa
   ============================================================ */
const LOCAL_PLAYERS = [
  // ── TRABZONSPOR (2026-27: Mohamed Salah transferi) ──
  { id: 1,  name: 'Mohamed Salah',          nationality: '🇪🇬 Mısır',       continent: 'Afrika',         team: 'Trabzonspor',     league: 'Trendyol Süper Lig', position: 'Sağ Kanat',  posZone: 'Hücum',    age: 34, number: 11 },
  { id: 2,  name: 'Fabinho',                nationality: '🇧🇷 Brezilya',    continent: 'Güney Amerika',  team: 'Trabzonspor',     league: 'Trendyol Süper Lig', position: 'Ön Libero',  posZone: 'Orta Saha',age: 33, number: 3  },
  { id: 3,  name: 'Uğurcan Çakır',          nationality: '🇹🇷 Türkiye',     continent: 'Avrupa',         team: 'Trabzonspor',     league: 'Trendyol Süper Lig', position: 'Kaleci',     posZone: 'Kaleci',   age: 30, number: 1  },
  { id: 4,  name: 'Batista Mendy',          nationality: '🇫🇷 Fransa',      continent: 'Avrupa',         team: 'Trabzonspor',     league: 'Trendyol Süper Lig', position: 'Orta Saha',  posZone: 'Orta Saha',age: 26, number: 6  },

  // ── BEŞİKTAŞ (2026-27: Vlahovic, Orkun Kökçü, Semih, Tiago Djaló) ──
  { id: 5,  name: 'Dusan Vlahovic',         nationality: '🇷🇸 Sırbistan',   continent: 'Avrupa',         team: 'Beşiktaş',        league: 'Trendyol Süper Lig', position: 'Forvet',    posZone: 'Hücum',    age: 26, number: 9  },
  { id: 6,  name: 'Orkun Kökçü',            nationality: '🇳🇱 Hollanda',    continent: 'Avrupa',         team: 'Beşiktaş',        league: 'Trendyol Süper Lig', position: 'Orta Saha',  posZone: 'Orta Saha',age: 25, number: 10 },
  { id: 7,  name: 'Semih Kılıçsoy',         nationality: '🇹🇷 Türkiye',     continent: 'Avrupa',         team: 'Beşiktaş',        league: 'Trendyol Süper Lig', position: 'Forvet',    posZone: 'Hücum',    age: 21, number: 90 },
  { id: 8,  name: 'Tiago Djaló',            nationality: '🇵🇹 Portekiz',    continent: 'Avrupa',         team: 'Beşiktaş',        league: 'Trendyol Süper Lig', position: 'Stoper',     posZone: 'Savunma',  age: 26, number: 4  },
  { id: 9,  name: 'Emirhan Topçu',          nationality: '🇹🇷 Türkiye',     continent: 'Avrupa',         team: 'Beşiktaş',        league: 'Trendyol Süper Lig', position: 'Stoper',     posZone: 'Savunma',  age: 25, number: 5  },
  { id: 10, name: 'Kassoum Ouattara',       nationality: '🇧🇫 Burkina Faso', continent: 'Afrika',         team: 'Beşiktaş',        league: 'Trendyol Süper Lig', position: 'Sol Bek',    posZone: 'Savunma',  age: 23, number: 3  },
  { id: 11, name: 'Mert Günok',             nationality: '🇹🇷 Türkiye',     continent: 'Avrupa',         team: 'Beşiktaş',        league: 'Trendyol Süper Lig', position: 'Kaleci',     posZone: 'Kaleci',   age: 37, number: 34 },

  // ── GALATASARAY (2026-27: Osimhen, Rafael Leão, Leroy Sane) ──
  { id: 12, name: 'Victor Osimhen',         nationality: '🇳🇬 Nijerya',     continent: 'Afrika',         team: 'Galatasaray',     league: 'Trendyol Süper Lig', position: 'Forvet',    posZone: 'Hücum',    age: 27, number: 9  },
  { id: 13, name: 'Rafael Leão',            nationality: '🇵🇹 Portekiz',    continent: 'Avrupa',         team: 'Galatasaray',     league: 'Trendyol Süper Lig', position: 'Sol Kanat',  posZone: 'Hücum',    age: 27, number: 10 },
  { id: 14, name: 'Leroy Sane',             nationality: '🇩🇪 Almanya',     continent: 'Avrupa',         team: 'Galatasaray',     league: 'Trendyol Süper Lig', position: 'Sağ Kanat',  posZone: 'Hücum',    age: 30, number: 19 },
  { id: 15, name: 'Lucas Torreira',         nationality: '🇺🇾 Uruguay',     continent: 'Güney Amerika',  team: 'Galatasaray',     league: 'Trendyol Süper Lig', position: 'Orta Saha',  posZone: 'Orta Saha',age: 30, number: 34 },
  { id: 16, name: 'Barış Alper Yılmaz',     nationality: '🇹🇷 Türkiye',     continent: 'Avrupa',         team: 'Galatasaray',     league: 'Trendyol Süper Lig', position: 'Sağ Kanat',  posZone: 'Hücum',    age: 26, number: 7  },
  { id: 17, name: 'Gabriel Sara',           nationality: '🇧🇷 Brezilya',    continent: 'Güney Amerika',  team: 'Galatasaray',     league: 'Trendyol Süper Lig', position: 'Orta Saha',  posZone: 'Orta Saha',age: 27, number: 20 },
  { id: 18, name: 'Davinson Sánchez',       nationality: '🇨🇴 Kolombiya',   continent: 'Güney Amerika',  team: 'Galatasaray',     league: 'Trendyol Süper Lig', position: 'Stoper',     posZone: 'Savunma',  age: 30, number: 6  },
  { id: 19, name: 'Abdülkerim Bardakcı',    nationality: '🇹🇷 Türkiye',     continent: 'Avrupa',         team: 'Galatasaray',     league: 'Trendyol Süper Lig', position: 'Stoper',     posZone: 'Savunma',  age: 31, number: 42 },

  // ── FENERBAHÇE (2026-27: Lukaku, Greenwood, Nathan Aké) ──
  { id: 20, name: 'Romelu Lukaku',          nationality: '🇧🇪 Belçika',     continent: 'Avrupa',         team: 'Fenerbahçe',      league: 'Trendyol Süper Lig', position: 'Forvet',    posZone: 'Hücum',    age: 33, number: 9  },
  { id: 21, name: 'Mason Greenwood',        nationality: '🇬🇧 İngiltere',   continent: 'Avrupa',         team: 'Fenerbahçe',      league: 'Trendyol Süper Lig', position: 'Sağ Kanat',  posZone: 'Hücum',    age: 25, number: 11 },
  { id: 22, name: 'Nathan Aké',             nationality: '🇳🇱 Hollanda',    continent: 'Avrupa',         team: 'Fenerbahçe',      league: 'Trendyol Süper Lig', position: 'Stoper',     posZone: 'Savunma',  age: 31, number: 5  },
  { id: 23, name: 'Milan Skriniar',         nationality: '🇸🇰 Slovakya',    continent: 'Avrupa',         team: 'Fenerbahçe',      league: 'Trendyol Süper Lig', position: 'Stoper',     posZone: 'Savunma',  age: 31, number: 37 },
  { id: 24, name: 'İrfan Can Kahveci',      nationality: '🇹🇷 Türkiye',     continent: 'Avrupa',         team: 'Fenerbahçe',      league: 'Trendyol Süper Lig', position: 'Orta Saha',  posZone: 'Orta Saha',age: 31, number: 10 },
  { id: 25, name: 'Dominik Livakovic',      nationality: '🇭🇷 Hırvatistan', continent: 'Avrupa',         team: 'Fenerbahçe',      league: 'Trendyol Süper Lig', position: 'Kaleci',     posZone: 'Kaleci',   age: 31, number: 40 },

  // ── 1. PREMIER LEAGUE (2026-27: Wirtz Liverpool'da!) ──
  { id: 26, name: 'Florian Wirtz',          nationality: '🇩🇪 Almanya',     continent: 'Avrupa',         team: 'Liverpool',       league: 'Premier League',     position: 'Orta Saha',  posZone: 'Orta Saha',age: 23, number: 10 },
  { id: 27, name: 'Darwin Núñez',           nationality: '🇺🇾 Uruguay',     continent: 'Güney Amerika',  team: 'Liverpool',       league: 'Premier League',     position: 'Forvet',    posZone: 'Hücum',    age: 27, number: 9  },
  { id: 28, name: 'Alexis Mac Allister',    nationality: '🇦🇷 Arjantin',    continent: 'Güney Amerika',  team: 'Liverpool',       league: 'Premier League',     position: 'Orta Saha',  posZone: 'Orta Saha',age: 27, number: 10 },
  { id: 29, name: 'Virgil van Dijk',        nationality: '🇳🇱 Hollanda',    continent: 'Avrupa',         team: 'Liverpool',       league: 'Premier League',     position: 'Stoper',     posZone: 'Savunma',  age: 35, number: 4  },
  { id: 30, name: 'Erling Haaland',         nationality: '🇳🇴 Norveç',      continent: 'Avrupa',         team: 'Man. City',       league: 'Premier League',     position: 'Forvet',    posZone: 'Hücum',    age: 26, number: 9  },
  { id: 31, name: 'Phil Foden',             nationality: '🇬🇧 İngiltere',   continent: 'Avrupa',         team: 'Man. City',       league: 'Premier League',     position: 'Orta Saha',  posZone: 'Orta Saha',age: 26, number: 47 },
  { id: 32, name: 'Rodri',                  nationality: '🇪🇸 İspanya',     continent: 'Avrupa',         team: 'Man. City',       league: 'Premier League',     position: 'Ön Libero',  posZone: 'Orta Saha',age: 30, number: 16 },
  { id: 33, name: 'Bukayo Saka',            nationality: '🇬🇧 İngiltere',   continent: 'Avrupa',         team: 'Arsenal',         league: 'Premier League',     position: 'Sağ Kanat',  posZone: 'Hücum',    age: 25, number: 7  },
  { id: 34, name: 'Bruno Guimarães',        nationality: '🇧🇷 Brezilya',    continent: 'Güney Amerika',  team: 'Arsenal',         league: 'Premier League',     position: 'Orta Saha',  posZone: 'Orta Saha',age: 28, number: 39 },
  { id: 35, name: 'Cole Palmer',            nationality: '🇬🇧 İngiltere',   continent: 'Avrupa',         team: 'Chelsea',         league: 'Premier League',     position: 'Orta Saha',  posZone: 'Hücum',    age: 24, number: 20 },
  { id: 36, name: 'Morgan Rogers',          nationality: '🇬🇧 İngiltere',   continent: 'Avrupa',         team: 'Aston Villa',     league: 'Premier League',     position: 'Orta Saha',  posZone: 'Orta Saha',age: 24, number: 10 },

  // ── 2. LA LIGA (İspanya) ──
  { id: 37, name: 'Kylian Mbappé',          nationality: '🇫🇷 Fransa',      continent: 'Avrupa',         team: 'Real Madrid',     league: 'La Liga',            position: 'Forvet',    posZone: 'Hücum',    age: 27, number: 9  },
  { id: 38, name: 'Vinicius Jr.',           nationality: '🇧🇷 Brezilya',    continent: 'Güney Amerika',  team: 'Real Madrid',     league: 'La Liga',            position: 'Sol Kanat',  posZone: 'Hücum',    age: 26, number: 7  },
  { id: 39, name: 'Jude Bellingham',        nationality: '🇬🇧 İngiltere',   continent: 'Avrupa',         team: 'Real Madrid',     league: 'La Liga',            position: 'Orta Saha',  posZone: 'Orta Saha',age: 23, number: 5  },
  { id: 40, name: 'Lamine Yamal',           nationality: '🇪🇸 İspanya',     continent: 'Avrupa',         team: 'Barcelona',       league: 'La Liga',            position: 'Sağ Kanat',  posZone: 'Hücum',    age: 19, number: 19 },
  { id: 41, name: 'Pedri',                  nationality: '🇪🇸 İspanya',     continent: 'Avrupa',         team: 'Barcelona',       league: 'La Liga',            position: 'Orta Saha',  posZone: 'Orta Saha',age: 23, number: 8  },
  { id: 42, name: 'Gabriel Jesus',          nationality: '🇧🇷 Brezilya',    continent: 'Güney Amerika',  team: 'Barcelona',       league: 'La Liga',            position: 'Forvet',    posZone: 'Hücum',    age: 29, number: 9  },
  { id: 43, name: 'Antoine Griezmann',      nationality: '🇫🇷 Fransa',      continent: 'Avrupa',         team: 'Atlético Madrid', league: 'La Liga',            position: 'Forvet',    posZone: 'Hücum',    age: 35, number: 7  },
  { id: 44, name: 'Julián Álvarez',         nationality: '🇦🇷 Arjantin',    continent: 'Güney Amerika',  team: 'Atlético Madrid', league: 'La Liga',            position: 'Forvet',    posZone: 'Hücum',    age: 26, number: 19 },

  // ── 3. BUNDESLIGA (Almanya) ──
  { id: 45, name: 'Harry Kane',             nationality: '🇬🇧 İngiltere',   continent: 'Avrupa',         team: 'Bayern Münih',    league: 'Bundesliga',         position: 'Forvet',    posZone: 'Hücum',    age: 33, number: 9  },
  { id: 46, name: 'Jamal Musiala',          nationality: '🇩🇪 Almanya',     continent: 'Avrupa',         team: 'Bayern Münih',    league: 'Bundesliga',         position: 'Orta Saha',  posZone: 'Orta Saha',age: 23, number: 42 },
  { id: 47, name: 'Granit Xhaka',           nationality: '🇨🇭 İsviçre',     continent: 'Avrupa',         team: 'Bayer Leverkusen',league: 'Bundesliga',         position: 'Orta Saha',  posZone: 'Orta Saha',age: 34, number: 34 },

  // ── 4. SERIE A (İtalya) ──
  { id: 48, name: 'Lautaro Martínez',       nationality: '🇦🇷 Arjantin',    continent: 'Güney Amerika',  team: 'Inter Milan',     league: 'Serie A',            position: 'Forvet',    posZone: 'Hücum',    age: 29, number: 10 },
  { id: 49, name: 'Marcus Thuram',          nationality: '🇫🇷 Fransa',      continent: 'Avrupa',         team: 'Inter Milan',     league: 'Serie A',            position: 'Forvet',    posZone: 'Hücum',    age: 29, number: 9  },
  { id: 50, name: 'Khvicha Kvaratskhelia',  nationality: '🇬🇪 Gürcistan',   continent: 'Avrupa',         team: 'Napoli',          league: 'Serie A',            position: 'Sol Kanat',  posZone: 'Hücum',    age: 25, number: 77 },
  { id: 51, name: 'Kenan Yıldız',           nationality: '🇹🇷 Türkiye',     continent: 'Avrupa',         team: 'Juventus',        league: 'Serie A',            position: 'Sol Kanat',  posZone: 'Hücum',    age: 21, number: 10 },

  // ── 5. LIGUE 1 (Fransa) ──
  { id: 52, name: 'Bradley Barcola',        nationality: '🇫🇷 Fransa',      continent: 'Avrupa',         team: 'PSG',             league: 'Ligue 1',            position: 'Sol Kanat',  posZone: 'Hücum',    age: 24, number: 29 },
  { id: 53, name: 'Ousmane Dembélé',        nationality: '🇫🇷 Fransa',      continent: 'Avrupa',         team: 'PSG',             league: 'Ligue 1',            position: 'Sağ Kanat',  posZone: 'Hücum',    age: 29, number: 10 },
  { id: 54, name: 'Désiré Doué',            nationality: '🇫🇷 Fransa',      continent: 'Avrupa',         team: 'PSG',             league: 'Ligue 1',            position: 'Orta Saha',  posZone: 'Orta Saha',age: 21, number: 21 },

  // ── YENİ EKLENENLER (2026-27) ──
  { id: 55, name: 'Arda Güler',             nationality: '🇹🇷 Türkiye',     continent: 'Avrupa',         team: 'Real Madrid',     league: 'La Liga',            position: 'Orta Saha',  posZone: 'Orta Saha',age: 21, number: 15 },
  { id: 56, name: 'Leandro Trossard',       nationality: '🇧🇪 Belçika',     continent: 'Avrupa',         team: 'Beşiktaş',        league: 'Trendyol Süper Lig', position: 'Sol Kanat',  posZone: 'Hücum',    age: 31, number: 19 },
];

/* ============================================================
   1. AKTİF OYUNCU HAVUZU
   API bağlantısı başarılıysa veritabanından, başarısızsa LOCAL_PLAYERS kullanılır.
   ============================================================ */
let PLAYERS = [...LOCAL_PLAYERS]; // Başlangıçta yerel veri ile başla

/**
 * API'den veritabanı verilerini JS formatına dönüştürür.
 * C# API Türkçe alan adları (Ad, Takim, Lig...) kullanıyor,
 * Frontend JS İngilizce alan adları (name, team, league...) kullanıyor.
 * Bu fonksiyon ikisini köprüler.
 */
function apiToPlayer(apiObj) {
  return {
    id:          apiObj.id,
    name:        apiObj.ad,
    nationality: apiObj.uyruk,
    continent:   apiObj.kita,
    team:        apiObj.takim,
    league:      apiObj.lig,
    position:    apiObj.mevki,
    posZone:     apiObj.mevkiBolgesi,
    age:         apiObj.yas,
    number:      apiObj.formaNo,
    photoUrl:    apiObj.fotografUrl || null,
  };
}

/**
 * Uygulama başlarken API'den oyuncu listesini çekmeye çalışır.
 * Başarılı olursa PLAYERS dizisini veritabanı verileriyle günceller.
 * Başarısız olursa LOCAL_PLAYERS ile devam eder.
 */
async function loadPlayersFromAPI() {
  console.log('%c[10. Hafta] API bağlantısı deneniyor...', 'color:#6366f1;font-weight:bold;');
  
  const data = await apiCall(API_CONFIG.endpoints.tumOyuncular);
  
  if (data && Array.isArray(data) && data.length > 0) {
    PLAYERS = data.map(apiToPlayer);
    console.log(`%c[10. Hafta] ✅ API bağlantısı başarılı! ${PLAYERS.length} oyuncu veritabanından yüklendi.`, 'color:#10b981;font-weight:bold;font-size:12px;');
  } else {
    PLAYERS = [...LOCAL_PLAYERS];
    console.log(`%c[10. Hafta] ⚠️ API erişilemedi. ${PLAYERS.length} oyuncu yerel yedek veriden yüklendi.`, 'color:#f59e0b;font-weight:bold;font-size:12px;');
  }
  
  updateConnectionBadge();
}

/* ============================================================
   2. OYUN DURUMU (State)
   ============================================================ */
const MAX_GUESSES = 8;

const state = {
  secretPlayer: null,
  guessCount: 0,
  guessedIds: new Set(),
  selectedPlayer: null,
  isGameOver: false,
};

/* ============================================================
   3. DOM REFERANSLARI
   ============================================================ */
const DOM = {
  btnNewGame:         document.getElementById('btn-new-game'),
  clueLeagueVal:      document.getElementById('clue-league-val'),
  clueContinentItem:  document.getElementById('clue-continent'),
  clueContinentStatus:document.getElementById('clue-continent-status'),
  clueContinentVal:   document.getElementById('clue-continent-val'),
  cluePositionItem:   document.getElementById('clue-position'),
  cluePositionStatus: document.getElementById('clue-position-status'),
  cluePositionVal:    document.getElementById('clue-position-val'),
  clueAgeItem:        document.getElementById('clue-age-range'),
  clueAgeStatus:      document.getElementById('clue-age-status'),
  clueAgeVal:         document.getElementById('clue-age-val'),
  mysteryAvatar:      document.getElementById('mystery-avatar'),
  mysteryMark:        document.getElementById('mystery-mark'),
  mysteryTitle:       document.getElementById('mystery-title'),
  mysterySubtitle:    document.getElementById('mystery-subtitle'),
  searchInput:        document.getElementById('search-input'),
  autocompleteList:   document.getElementById('autocomplete-list'),
  btnGuess:           document.getElementById('btn-guess'),
  searchHintCount:    document.getElementById('search-hint-count'),
  guessGrid:          document.getElementById('guess-grid'),
  emptyState:         document.getElementById('empty-state'),
  remainingCount:     document.getElementById('remaining-count'),
  attemptsSlots:      document.getElementById('attempts-slots'),
  attemptsStatusText: document.getElementById('attempts-status-text'),
  historyList:        document.getElementById('history-list'),
  historyEmpty:       document.getElementById('history-empty'),
  historyCountBadge:  document.getElementById('history-count-badge'),
  gameOverModal:      document.getElementById('game-over-modal'),
  goResultIcon:       document.getElementById('go-result-icon'),
  goTitle:            document.getElementById('go-title'),
  goMessage:          document.getElementById('go-message'),
  playerAvatar:       document.getElementById('player-avatar'),
  playerName:         document.getElementById('player-name'),
  playerTeam:         document.getElementById('player-team'),
  playerLeague:       document.getElementById('player-league'),
  playerPos:          document.getElementById('player-pos'),
  playerNationality:  document.getElementById('player-nationality'),
  playerAge:          document.getElementById('player-age'),
  playerNo:           document.getElementById('player-no'),
  statGuesses:        document.getElementById('stat-guesses'),
  statRemaining:      document.getElementById('stat-remaining'),
  btnPlayAgain:       document.getElementById('btn-play-again'),
};

/* ============================================================
   4. OYUNU BAŞLAT
   10. Hafta: API varsa rastgele oyuncu API'den çekilir.
   ============================================================ */
async function initGame() {
  state.guessCount = 0;
  state.guessedIds = new Set();
  state.selectedPlayer = null;
  state.isGameOver = false;

  // API bağlıysa rastgele gizli oyuncuyu veritabanından çek
  if (API_CONFIG.isConnected) {
    const apiSecret = await apiCall(API_CONFIG.endpoints.rastgele);
    if (apiSecret) {
      state.secretPlayer = apiToPlayer(apiSecret);
    } else {
      // API'den rastgele çekilemezse yerelden seç
      state.secretPlayer = PLAYERS[Math.floor(Math.random() * PLAYERS.length)];
    }
  } else {
    state.secretPlayer = PLAYERS[Math.floor(Math.random() * PLAYERS.length)];
  }

  const secret = state.secretPlayer;

  // 1. İPUÇLARI ALANINI SIFIRLA (Dinamik Kademeli Sistem)
  DOM.clueLeagueVal.textContent = secret.league;
  
  DOM.clueContinentItem.classList.remove('is-unlocked');
  DOM.clueContinentStatus.className = 'clue-status';
  DOM.clueContinentStatus.textContent = '🔒 2. Tahminde';
  DOM.clueContinentVal.textContent = '???';
  DOM.clueContinentVal.classList.add('blur');

  DOM.cluePositionItem.classList.remove('is-unlocked');
  DOM.cluePositionStatus.className = 'clue-status';
  DOM.cluePositionStatus.textContent = '🔒 4. Tahminde';
  DOM.cluePositionVal.textContent = '???';
  DOM.cluePositionVal.classList.add('blur');

  DOM.clueAgeItem.classList.remove('is-unlocked');
  DOM.clueAgeStatus.className = 'clue-status';
  DOM.clueAgeStatus.textContent = '🔒 6. Tahminde';
  DOM.clueAgeVal.textContent = '???';
  DOM.clueAgeVal.classList.add('blur');

  // 2. ORTA PANEL SIFIRLA
  DOM.mysteryAvatar.innerHTML = `
    <div class="mystery-avatar__inner">
      <span class="mystery-mark" id="mystery-mark">?</span>
      <div class="mystery-pulse"></div>
    </div>
  `;
  DOM.mysteryTitle.textContent = 'Gizli Futbolcu Kim?';
  DOM.mysterySubtitle.textContent = "Süper Lig & Avrupa'nın 5 Büyük Ligi arasından seçilen gizli oyuncuyu bulun";

  DOM.searchInput.value = '';
  DOM.searchInput.disabled = false;
  DOM.btnGuess.disabled = true;
  DOM.searchHintCount.textContent = MAX_GUESSES;
  DOM.autocompleteList.classList.add('hidden');
  DOM.autocompleteList.innerHTML = '';

  DOM.guessGrid.innerHTML = '';
  DOM.guessGrid.appendChild(DOM.emptyState);
  DOM.emptyState.classList.remove('hidden');

  // 3. SAĞ PANEL SIFIRLA
  DOM.remainingCount.textContent = MAX_GUESSES;
  renderAttemptsSlots();
  DOM.attemptsStatusText.innerHTML = `8 tahmin hakkınızdan <strong>${MAX_GUESSES}</strong>'i kullanılabilir`;

  DOM.historyList.innerHTML = '';
  DOM.historyList.appendChild(DOM.historyEmpty);
  DOM.historyEmpty.classList.remove('hidden');
  DOM.historyCountBadge.textContent = `0 / ${MAX_GUESSES}`;

  DOM.gameOverModal.classList.add('hidden');

  const sourceTag = API_CONFIG.isConnected ? '(Veritabanı)' : '(Yerel)';
  console.log(`%c[2026-27 DEV] Gizli Oyuncu ${sourceTag}:`, 'color:#6366f1;font-weight:bold;font-size:12px;', secret.name, `(${secret.team} - #${secret.number})`);
}

function updateClues(guessCount) {
  const secret = state.secretPlayer;

  // 2. Tahminde: Kıta
  if (guessCount >= 2 && !DOM.clueContinentItem.classList.contains('is-unlocked')) {
    DOM.clueContinentItem.classList.add('is-unlocked');
    DOM.clueContinentStatus.className = 'clue-status unlocked';
    DOM.clueContinentStatus.textContent = 'Açık';
    DOM.clueContinentVal.textContent = secret.continent;
    DOM.clueContinentVal.classList.remove('blur');
  }

  // 4. Tahminde: Mevki Bölgesi
  if (guessCount >= 4 && !DOM.cluePositionItem.classList.contains('is-unlocked')) {
    DOM.cluePositionItem.classList.add('is-unlocked');
    DOM.cluePositionStatus.className = 'clue-status unlocked';
    DOM.cluePositionStatus.textContent = 'Açık';
    DOM.cluePositionVal.textContent = `${secret.posZone} Bölgesi`;
    DOM.cluePositionVal.classList.remove('blur');
  }

  // 6. Tahminde: Yaş Aralığı
  if (guessCount >= 6 && !DOM.clueAgeItem.classList.contains('is-unlocked')) {
    const minAge = Math.max(18, secret.age - 2);
    const maxAge = secret.age + 2;
    DOM.clueAgeItem.classList.add('is-unlocked');
    DOM.clueAgeStatus.className = 'clue-status unlocked';
    DOM.clueAgeStatus.textContent = 'Açık';
    DOM.clueAgeVal.textContent = `${minAge} - ${maxAge} Yaş Arası`;
    DOM.clueAgeVal.classList.remove('blur');
  }
}

function renderAttemptsSlots(isWin = false) {
  DOM.attemptsSlots.innerHTML = '';
  for (let i = 0; i < MAX_GUESSES; i++) {
    const slot = document.createElement('span');
    slot.className = 'slot';
    
    if (i < state.guessCount) {
      if (isWin && i === state.guessCount - 1) {
        slot.className = 'slot is-used-win';
      } else {
        slot.className = 'slot is-used-wrong';
      }
    } else {
      slot.className = 'slot is-active';
    }
    DOM.attemptsSlots.appendChild(slot);
  }
}

/* ============================================================
   5. AUTOCOMPLETE ARAMA
   ============================================================ */
function filterPlayers(query) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  return PLAYERS.filter(p =>
    p.name.toLowerCase().includes(q) &&
    !state.guessedIds.has(p.id)
  );
}

function renderAutocomplete(query) {
  const matches = filterPlayers(query);
  DOM.autocompleteList.innerHTML = '';

  if (matches.length === 0) {
    DOM.autocompleteList.classList.add('hidden');
    return;
  }

  matches.slice(0, 7).forEach((player, index) => {
    const li = document.createElement('li');
    li.className = 'autocomplete-item';
    li.dataset.playerId = player.id;

    const highlightedName = highlightMatch(player.name, query.trim());

    li.innerHTML = `
      <span class="autocomplete-item__emoji">${getPositionEmoji(player.position)}</span>
      <span class="autocomplete-item__info">
        <span class="autocomplete-item__name">${highlightedName}</span>
        <span class="autocomplete-item__meta">${player.team} (${player.league}) · ${player.nationality}</span>
      </span>
      <span class="autocomplete-item__badge">${player.position}</span>
    `;

    li.addEventListener('click', () => selectPlayer(player));
    li.addEventListener('mouseenter', () => setActiveItem(index));
    DOM.autocompleteList.appendChild(li);
  });

  DOM.autocompleteList.classList.remove('hidden');
}

function highlightMatch(text, query) {
  const regex = new RegExp(`(${escapeRegex(query)})`, 'gi');
  return text.replace(regex, '<mark style="background:rgba(99,102,241,0.35);color:#fff;border-radius:2px;padding:0 2px;">$1</mark>');
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

let activeIndex = -1;
function setActiveItem(index) {
  const items = DOM.autocompleteList.querySelectorAll('.autocomplete-item');
  items.forEach((el, i) => el.classList.toggle('is-active', i === index));
  activeIndex = index;
}

function selectPlayer(player) {
  state.selectedPlayer = player;
  DOM.searchInput.value = player.name;
  DOM.autocompleteList.classList.add('hidden');
  DOM.autocompleteList.innerHTML = '';
  DOM.btnGuess.disabled = false;
  DOM.searchInput.focus();
}

/* ============================================================
   6. TAHMİN ETME (5 Kriter: Uyruk, Takım, Mevki, Yaş, Forma No)
   ============================================================ */
function submitGuess() {
  if (!state.selectedPlayer || state.isGameOver) return;

  const guess = state.selectedPlayer;
  const secret = state.secretPlayer;

  const isWin = (guess.id === secret.id);

  const comparison = {
    nationality: compareExact(guess.nationality, secret.nationality),
    team:        compareExact(guess.team,        secret.team),
    position:    compareExact(guess.position,    secret.position),
    age:         compareNumeric(guess.age,       secret.age),
    number:      compareNumeric(guess.number,    secret.number),
  };

  // 10. Hafta: API bağlıysa arka planda C# Backend'e de tahmin doğrulaması gönder (DevTools Network'te görünür)
  if (API_CONFIG.isConnected) {
    apiCall(API_CONFIG.endpoints.karsilastir, {
      method: 'POST',
      body: JSON.stringify({
        gizliOyuncuId: secret.id,
        tahminOyuncuId: guess.id,
        tahminSayisi: state.guessCount + 1
      })
    }).then(backendResult => {
      if (backendResult) {
        console.log('%c[10. Hafta API Doğrulandı] C# Backend Yanıtı:', 'color:#10b981;font-weight:bold;', backendResult);
      }
    }).catch(err => console.warn('API doğrulama hatası:', err));
  }

  DOM.emptyState.classList.add('hidden');
  addGuessRow(guess, comparison);

  state.guessedIds.add(guess.id);
  state.guessCount++;
  const remaining = MAX_GUESSES - state.guessCount;

  DOM.remainingCount.textContent = remaining;
  DOM.searchHintCount.textContent = remaining;
  DOM.attemptsStatusText.innerHTML = `8 tahmin hakkınızdan <strong>${remaining}</strong>'i kullanılabilir`;
  renderAttemptsSlots(isWin);

  addHistoryItem(guess, comparison, isWin);
  updateClues(state.guessCount);

  DOM.searchInput.value = '';
  DOM.btnGuess.disabled = true;
  state.selectedPlayer = null;

  if (isWin) {
    onGameWin();
  } else if (state.guessCount >= MAX_GUESSES) {
    onGameLose();
  }
}

function compareExact(guessVal, secretVal) {
  return guessVal === secretVal ? 'correct' : 'wrong';
}

function compareNumeric(guessVal, secretVal) {
  if (guessVal === secretVal) return 'correct';
  return guessVal < secretVal ? 'up' : 'down';
}

/* ============================================================
   7. GERİ BİLDİRİM SATIRLARI (5 Kriter Hücresi)
   ============================================================ */
function addGuessRow(player, comp) {
  const row = document.createElement('div');
  row.className = 'guess-row';

  const nameCell = document.createElement('div');
  nameCell.className = 'guess-row__name';
  nameCell.innerHTML = `
    <span class="guess-row__avatar">${getPositionEmoji(player.position)}</span>
    <span title="${player.name}">${player.name}</span>
  `;
  row.appendChild(nameCell);

  const cells = [
    { value: player.nationality, state: comp.nationality },
    { value: player.team,        state: comp.team },
    { value: player.position,    state: comp.position },
    { value: buildNumericDisplay(player.age, comp.age),       state: comp.age,    isHtml: true },
    { value: buildNumericDisplay(player.number, comp.number), state: comp.number, isHtml: true },
  ];

  cells.forEach(({ value, state: cellState, isHtml }) => {
    const cell = document.createElement('div');
    cell.className = `guess-cell guess-cell--${cellState}`;
    if (isHtml) {
      cell.innerHTML = value;
    } else {
      cell.textContent = shortenText(value, 11);
      cell.title = value;
    }
    row.appendChild(cell);
  });

  DOM.guessGrid.insertBefore(row, DOM.guessGrid.firstChild);
}

function buildNumericDisplay(value, cellState) {
  const arrows = { up: '↑', down: '↓', correct: '' };
  const arrow = arrows[cellState] ?? '';
  if (!arrow) return `<span>${value}</span>`;
  return `<span>${value}</span><span class="arrow-icon">${arrow}</span>`;
}

function shortenText(text, maxLen) {
  return text.length <= maxLen ? text : text.slice(0, maxLen - 1) + '…';
}

function addHistoryItem(player, comp, isWin) {
  DOM.historyEmpty.classList.add('hidden');
  
  let matchCount = 0;
  if (comp.nationality === 'correct') matchCount++;
  if (comp.team === 'correct') matchCount++;
  if (comp.position === 'correct') matchCount++;
  if (comp.age === 'correct') matchCount++;
  if (comp.number === 'correct') matchCount++;

  const item = document.createElement('div');
  item.className = 'history-card-item';

  const badgeHtml = isWin
    ? `<span class="history-score-badge win">🏆 Tam İsabet!</span>`
    : `<span class="history-score-badge">${matchCount}/5 Eşleşti</span>`;

  item.innerHTML = `
    <div class="history-card-item__left">
      <span class="history-idx">#${state.guessCount}</span>
      <div class="history-details">
        <span class="history-name">${player.name}</span>
        <span class="history-sub">${player.team} (${player.league})</span>
      </div>
    </div>
    ${badgeHtml}
  `;

  DOM.historyList.insertBefore(item, DOM.historyList.firstChild);
  DOM.historyCountBadge.textContent = `${state.guessCount} / ${MAX_GUESSES}`;
}

/* ============================================================
   8. OYUN SONU (11. Hafta: Doğru Futbolcunun Fotoğrafı Gösterilir)
   ============================================================ */
const TEAM_COLORS = {
  'Trabzonspor':     ['#7f1d1d', '#0284c7'],
  'Beşiktaş':        ['#111827', '#f8fafc'],
  'Galatasaray':     ['#b91c1c', '#f59e0b'],
  'Fenerbahçe':      ['#1e3a8a', '#facc15'],
  'Liverpool':       ['#b91c1c', '#ef4444'],
  'Man. City':       ['#0284c7', '#7dd3fc'],
  'Arsenal':         ['#dc2626', '#f8fafc'],
  'Chelsea':         ['#1d4ed8', '#60a5fa'],
  'Aston Villa':     ['#6d1d3a', '#67e8f9'],
  'Real Madrid':     ['#1e293b', '#fbbf24'],
  'Barcelona':       ['#1e3a8a', '#b91c1c'],
  'Atlético Madrid': ['#b91c1c', '#1e3a8a'],
  'Bayern Münih':    ['#b91c1c', '#f8fafc'],
  'Bayer Leverkusen':['#111827', '#dc2626'],
  'Inter Milan':     ['#1e3a8a', '#0f172a'],
  'Napoli':          ['#0284c7', '#1e3a8a'],
  'Juventus':        ['#111827', '#e2e8f0'],
  'PSG':             ['#172554', '#dc2626'],
};

function buildFallbackPlayerSvg(player) {
  const [c1, c2] = TEAM_COLORS[player.team] || ['#312e81', '#6366f1'];
  const parts = player.name.trim().split(/\s+/);
  const initials = parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : player.name.slice(0, 2).toUpperCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" fill="url(#g)"/>
    <circle cx="60" cy="44" r="21" fill="rgba(255,255,255,0.22)"/>
    <path d="M24 114 C24 82, 96 82, 96 114 Z" fill="rgba(255,255,255,0.2)"/>
    <text x="60" y="52" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="20" fill="#ffffff">${initials}</text>
    <rect x="38" y="80" width="44" height="22" rx="11" fill="rgba(10,13,20,0.68)"/>
    <text x="60" y="96" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="900" font-size="14" fill="#ffffff">#${player.number}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function createPlayerAvatarHtml(player, imgClass) {
  const fallback = buildFallbackPlayerSvg(player);
  const src = player.photoUrl || fallback;
  return `<img src="${src}" alt="${player.name}" class="${imgClass}" onerror="this.onerror=null;this.src='${fallback}';" />`;
}

function onGameWin() {
  state.isGameOver = true;
  DOM.searchInput.disabled = true;
  DOM.btnGuess.disabled = true;

  const secret = state.secretPlayer;

  DOM.mysteryAvatar.innerHTML = `
    <div class="mystery-avatar__inner" style="border: 3px solid #10b981; padding: 0; overflow: hidden; box-shadow: 0 0 30px rgba(16, 185, 129, 0.5);">
      ${createPlayerAvatarHtml(secret, 'mystery-avatar__img')}
    </div>
  `;
  DOM.mysteryTitle.textContent = `${secret.name} Bulundu!`;
  DOM.mysterySubtitle.textContent = `Tebrikler! ${state.guessCount} tahminde gizli futbolcuyu buldunuz!`;

  setTimeout(() => showGameOverModal(true), 900);
}

function onGameLose() {
  state.isGameOver = true;
  DOM.searchInput.disabled = true;
  DOM.btnGuess.disabled = true;

  const secret = state.secretPlayer;

  DOM.mysteryAvatar.innerHTML = `
    <div class="mystery-avatar__inner" style="border: 3px solid #ef4444; padding: 0; overflow: hidden; box-shadow: 0 0 25px rgba(239, 68, 68, 0.45);">
      ${createPlayerAvatarHtml(secret, 'mystery-avatar__img')}
    </div>
  `;
  DOM.mysteryTitle.textContent = `Gizli Oyuncu: ${secret.name}`;
  DOM.mysterySubtitle.textContent = 'Tahmin haklarınız tükendi. Bir dahaki sefere bol şans!';

  setTimeout(() => showGameOverModal(false), 900);
}

function showGameOverModal(isWin) {
  const secret = state.secretPlayer;

  DOM.goResultIcon.textContent = isWin ? '🎉' : '😔';
  DOM.goTitle.textContent = isWin ? 'Muhteşem Tahmin!' : 'Haklarınız Doldu!';
  DOM.goMessage.textContent = isWin
    ? `${state.guessCount}. denemede gizli oyuncuyu doğru buldunuz.`
    : `Aranan gizli futbolcu: ${secret.name}`;

  DOM.playerAvatar.className = `revealed-card__avatar ${isWin ? 'is-win' : 'is-lose'}`;
  DOM.playerAvatar.innerHTML = createPlayerAvatarHtml(secret, 'revealed-card__img');

  DOM.playerName.textContent        = secret.name;
  DOM.playerTeam.textContent        = secret.team;
  DOM.playerLeague.textContent      = secret.league;
  DOM.playerPos.textContent         = secret.position;
  DOM.playerNationality.textContent = secret.nationality;
  DOM.playerAge.textContent         = secret.age;
  DOM.playerNo.textContent          = secret.number;

  DOM.statGuesses.textContent       = state.guessCount;
  DOM.statRemaining.textContent     = MAX_GUESSES - state.guessCount;

  DOM.gameOverModal.classList.remove('hidden');
}

/* ============================================================
   9. EVENT LİSTENERLAR
   ============================================================ */
function getPositionEmoji(pos) {
  const map = {
    'Kaleci':    '🧤',
    'Stoper':    '🛡️',
    'Sol Bek':   '↙️',
    'Sağ Bek':   '↘️',
    'Orta Saha': '⚙️',
    'Ön Libero': '⚓',
    'Sol Kanat': '⚡',
    'Sağ Kanat': '🎯',
    'Forvet':    '🔥',
  };
  return map[pos] ?? '⚽';
}

DOM.searchInput.addEventListener('input', () => {
  const val = DOM.searchInput.value;
  activeIndex = -1;

  if (val.length < 2) {
    DOM.autocompleteList.classList.add('hidden');
    DOM.autocompleteList.innerHTML = '';
    state.selectedPlayer = null;
    DOM.btnGuess.disabled = true;
    return;
  }

  if (state.selectedPlayer && val !== state.selectedPlayer.name) {
    state.selectedPlayer = null;
    DOM.btnGuess.disabled = true;
  }

  renderAutocomplete(val);
});

DOM.searchInput.addEventListener('keydown', (e) => {
  const items = [...DOM.autocompleteList.querySelectorAll('.autocomplete-item')];
  if (!items.length) return;

  if (e.key === 'ArrowDown') {
    e.preventDefault();
    activeIndex = Math.min(activeIndex + 1, items.length - 1);
    setActiveItem(activeIndex);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    activeIndex = Math.max(activeIndex - 1, 0);
    setActiveItem(activeIndex);
  } else if (e.key === 'Enter') {
    if (activeIndex >= 0 && items[activeIndex]) {
      items[activeIndex].click();
      activeIndex = -1;
    } else if (state.selectedPlayer) {
      submitGuess();
    }
  } else if (e.key === 'Escape') {
    DOM.autocompleteList.classList.add('hidden');
    activeIndex = -1;
  }
});

DOM.btnGuess.addEventListener('click', submitGuess);

document.addEventListener('click', (e) => {
  if (!e.target.closest('.search-wrapper')) {
    DOM.autocompleteList.classList.add('hidden');
    activeIndex = -1;
  }
});

DOM.btnNewGame.addEventListener('click', () => {
  initGame();
});

DOM.btnPlayAgain.addEventListener('click', () => {
  initGame();
});

DOM.gameOverModal.addEventListener('click', (e) => {
  if (e.target === DOM.gameOverModal) {
    DOM.gameOverModal.classList.add('hidden');
  }
});

/* ============================================================
   10. UYGULAMA BAŞLATMA (10. Hafta: Önce API, sonra Oyun)
   ============================================================ */
(async function bootstrap() {
  // 1. Önce API'den oyuncu verilerini yüklemeyi dene
  await loadPlayersFromAPI();
  // 2. Ardından oyunu başlat
  await initGame();
})();
