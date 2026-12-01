using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FutbolcuBulAPI.Data;
using FutbolcuBulAPI.Models;

namespace FutbolcuBulAPI.Controllers
{
    /// <summary>
    /// FutbolcuBul Oyunu — Oyuncular ve Oyun Mantığı Web API Kontrolcüsü
    /// 10. Hafta Teslimatı: Backend-Frontend Tam Entegrasyonu + Tam CRUD
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    [Produces("application/json")]
    public class OyuncularController : ControllerBase
    {
        private readonly FutbolcuBulContext _context;
        private readonly ILogger<OyuncularController> _logger;

        public OyuncularController(FutbolcuBulContext context, ILogger<OyuncularController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // ───────────────────────────────────────────────────────────────
        // 1. GET: api/oyuncular
        // Tüm oyuncuları listeler. Opsiyonel arama ve lig filtresi destekler.
        // Frontend'in oyun başlangıcında tüm havuzu çekmesi için kullanılır.
        // ───────────────────────────────────────────────────────────────
        /// <summary>Tüm oyuncuları veya arama / lig filtresine uyanları listeler.</summary>
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Oyuncu>>> GetOyuncular(
            [FromQuery] string? ara = null,
            [FromQuery] string? lig = null)
        {
            try
            {
                var query = _context.Oyuncular.AsQueryable();

                // Arama filtresi: Ad, Takım veya Uyruk'ta arama
                if (!string.IsNullOrWhiteSpace(ara))
                {
                    ara = ara.Trim().ToLower();
                    query = query.Where(o => o.Ad.ToLower().Contains(ara) ||
                                             o.Takim.ToLower().Contains(ara) ||
                                             o.Uyruk.ToLower().Contains(ara));
                }

                // Lig filtresi
                if (!string.IsNullOrWhiteSpace(lig))
                {
                    query = query.Where(o => o.Lig.ToLower() == lig.Trim().ToLower());
                }

                var liste = await query.OrderBy(o => o.Ad).ToListAsync();
                return Ok(liste);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Oyuncular listelenirken hata oluştu.");
                return StatusCode(500, new { mesaj = "Sunucu hatası: " + ex.Message });
            }
        }

        // ───────────────────────────────────────────────────────────────
        // 2. GET: api/oyuncular/rastgele
        // Frontend "Yeni Oyun" butonuna bastığında gizli oyuncuyu belirler.
        // ───────────────────────────────────────────────────────────────
        /// <summary>Havuzdan rastgele bir gizli futbolcu seçer (oyun başlatma).</summary>
        [HttpGet("rastgele")]
        public async Task<ActionResult<Oyuncu>> GetRastgeleOyuncu()
        {
            try
            {
                var toplam = await _context.Oyuncular.CountAsync();
                if (toplam == 0)
                {
                    return NotFound(new { mesaj = "Veritabanında kayıtlı oyuncu bulunamadı." });
                }

                var rastgeleIndex = Random.Shared.Next(0, toplam);
                var secilenOyuncu = await _context.Oyuncular.Skip(rastgeleIndex).FirstOrDefaultAsync();

                if (secilenOyuncu == null)
                    return NotFound(new { mesaj = "Oyuncu seçilemedi." });

                return Ok(secilenOyuncu);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Rastgele oyuncu seçilirken hata oluştu.");
                return StatusCode(500, new { mesaj = "Sunucu hatası: " + ex.Message });
            }
        }

        // ───────────────────────────────────────────────────────────────
        // 3. GET: api/oyuncular/{id}
        // ID'si verilen tek bir oyuncunun detaylarını döner.
        // ───────────────────────────────────────────────────────────────
        /// <summary>ID'ye göre tek bir oyuncunun detayını döner.</summary>
        [HttpGet("{id:int}")]
        public async Task<ActionResult<Oyuncu>> GetOyuncuById(int id)
        {
            var oyuncu = await _context.Oyuncular.FindAsync(id);
            if (oyuncu == null)
            {
                return NotFound(new { mesaj = $"{id} numaralı oyuncu bulunamadı." });
            }
            return Ok(oyuncu);
        }

        // ───────────────────────────────────────────────────────────────
        // 4. GET: api/oyuncular/istatistik
        // Havuzdaki toplam oyuncu, lig dağılımı gibi genel istatistikler.
        // ───────────────────────────────────────────────────────────────
        /// <summary>Oyuncu havuzu istatistiklerini döner (toplam, lig dağılımı vb.).</summary>
        [HttpGet("istatistik")]
        public async Task<ActionResult> GetIstatistik()
        {
            var toplam = await _context.Oyuncular.CountAsync();
            var ligDagilimi = await _context.Oyuncular
                .GroupBy(o => o.Lig)
                .Select(g => new { Lig = g.Key, Sayi = g.Count() })
                .OrderByDescending(g => g.Sayi)
                .ToListAsync();

            var takimDagilimi = await _context.Oyuncular
                .GroupBy(o => o.Takim)
                .Select(g => new { Takim = g.Key, Sayi = g.Count() })
                .OrderByDescending(g => g.Sayi)
                .ToListAsync();

            var mevkiDagilimi = await _context.Oyuncular
                .GroupBy(o => o.MevkiBolgesi)
                .Select(g => new { Bolge = g.Key, Sayi = g.Count() })
                .ToListAsync();

            return Ok(new
            {
                toplamOyuncu = toplam,
                ligDagilimi,
                takimDagilimi,
                mevkiDagilimi,
                sezon = "2026-2027"
            });
        }

        // ───────────────────────────────────────────────────────────────
        // 5. POST: api/oyuncular/karsilastir
        // 11. Hafta: 8 tahmin hakkı sınırı ve oyun döngüsü (kazanma/kaybetme) kontrolü
        // ───────────────────────────────────────────────────────────────
        private const int MaxTahminHakki = 8;

        /// <summary>Gizli oyuncu ile tahmin edilen oyuncuyu 5 kritere göre kıyaslar ve oyun döngüsünü yönetir.</summary>
        [HttpPost("karsilastir")]
        public async Task<ActionResult<TahminSonucuDto>> Karsilastir([FromBody] TahminIstegiDto istek)
        {
            if (istek.TahminSayisi < 1 || istek.TahminSayisi > MaxTahminHakki)
            {
                return BadRequest(new { mesaj = $"Tahmin sayısı 1 ile {MaxTahminHakki} arasında olmalıdır. Oyun hakkınız dolmuştur." });
            }

            var gizli = await _context.Oyuncular.FindAsync(istek.GizliOyuncuId);
            var tahmin = await _context.Oyuncular.FindAsync(istek.TahminOyuncuId);

            if (gizli == null || tahmin == null)
            {
                return BadRequest(new { mesaj = "Gizli oyuncu veya tahmin edilen oyuncu bulunamadı." });
            }

            bool dogruMu = (gizli.Id == tahmin.Id);
            int kalanHak = MaxTahminHakki - istek.TahminSayisi;
            bool oyunBittiMi = dogruMu || kalanHak <= 0;

            var sonuc = new TahminSonucuDto
            {
                TahminOyuncu = tahmin,
                DogruMu = dogruMu,
                KalanHak = Math.Max(0, kalanHak),
                MaksimumHak = MaxTahminHakki,
                OyunBittiMi = oyunBittiMi,
                // Oyun bittiğinde (kazanılsa da kaybedilse de) doğru oyuncuyu ve fotoğrafını dön
                DogruOyuncu = oyunBittiMi ? gizli : null,
                UyrukEslesme = gizli.Uyruk.Equals(tahmin.Uyruk, StringComparison.OrdinalIgnoreCase),
                TakimEslesme = gizli.Takim.Equals(tahmin.Takim, StringComparison.OrdinalIgnoreCase),
                MevkiEslesme = gizli.Mevki.Equals(tahmin.Mevki, StringComparison.OrdinalIgnoreCase),
                MevkiBolgesiEslesme = gizli.MevkiBolgesi.Equals(tahmin.MevkiBolgesi, StringComparison.OrdinalIgnoreCase),
                YasDurumu = gizli.Yas == tahmin.Yas ? "ESIT" : (gizli.Yas > tahmin.Yas ? "YUKARI" : "ASAGI"),
                FormaNoDurumu = gizli.FormaNo == tahmin.FormaNo ? "ESIT" : (gizli.FormaNo > tahmin.FormaNo ? "YUKARI" : "ASAGI"),
                Ipuclari = new IpuclariDto
                {
                    Lig = gizli.Lig,
                    Kita = istek.TahminSayisi >= 2 ? gizli.Kita : null,
                    MevkiBolgesi = istek.TahminSayisi >= 4 ? gizli.MevkiBolgesi : null,
                    YasAraligi = istek.TahminSayisi >= 6 ? $"{gizli.Yas - 2} - {gizli.Yas + 2}" : null
                }
            };

            return Ok(sonuc);
        }

        // ───────────────────────────────────────────────────────────────
        // 6. POST: api/oyuncular (CRUD — Yeni oyuncu ekleme)
        // ───────────────────────────────────────────────────────────────
        /// <summary>Veritabanına yeni bir oyuncu ekler.</summary>
        [HttpPost]
        public async Task<ActionResult<Oyuncu>> PostOyuncu([FromBody] Oyuncu yeniOyuncu)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            _context.Oyuncular.Add(yeniOyuncu);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetOyuncuById), new { id = yeniOyuncu.Id }, yeniOyuncu);
        }

        // ───────────────────────────────────────────────────────────────
        // 7. PUT: api/oyuncular/{id} (CRUD — Oyuncu güncelleme)
        // ───────────────────────────────────────────────────────────────
        /// <summary>Mevcut bir oyuncunun bilgilerini günceller.</summary>
        [HttpPut("{id:int}")]
        public async Task<IActionResult> PutOyuncu(int id, [FromBody] Oyuncu guncellenen)
        {
            if (id != guncellenen.Id)
            {
                return BadRequest(new { mesaj = "URL'deki ID ile gönderilen oyuncunun ID'si eşleşmiyor." });
            }

            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var mevcut = await _context.Oyuncular.FindAsync(id);
            if (mevcut == null)
            {
                return NotFound(new { mesaj = $"{id} numaralı oyuncu bulunamadı." });
            }

            // Alanları güncelle
            mevcut.Ad = guncellenen.Ad;
            mevcut.Uyruk = guncellenen.Uyruk;
            mevcut.Kita = guncellenen.Kita;
            mevcut.Takim = guncellenen.Takim;
            mevcut.Lig = guncellenen.Lig;
            mevcut.Mevki = guncellenen.Mevki;
            mevcut.MevkiBolgesi = guncellenen.MevkiBolgesi;
            mevcut.Yas = guncellenen.Yas;
            mevcut.FormaNo = guncellenen.FormaNo;
            mevcut.FotografUrl = guncellenen.FotografUrl;

            await _context.SaveChangesAsync();

            return Ok(mevcut);
        }

        // ───────────────────────────────────────────────────────────────
        // 8. DELETE: api/oyuncular/{id} (CRUD — Oyuncu silme)
        // ───────────────────────────────────────────────────────────────
        /// <summary>Belirtilen ID'ye sahip oyuncuyu veritabanından siler.</summary>
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteOyuncu(int id)
        {
            var oyuncu = await _context.Oyuncular.FindAsync(id);
            if (oyuncu == null)
            {
                return NotFound(new { mesaj = $"{id} numaralı oyuncu bulunamadı." });
            }

            _context.Oyuncular.Remove(oyuncu);
            await _context.SaveChangesAsync();

            return Ok(new { mesaj = $"'{oyuncu.Ad}' başarıyla silindi.", silinenOyuncu = oyuncu });
        }
    }

    // ── DTO SINIFLARI (Data Transfer Objects) ──

    /// <summary>Tahmin isteği: Gizli oyuncu ID'si, tahmin edilen oyuncu ID'si ve kaçıncı tahmin olduğu.</summary>
    public class TahminIstegiDto
    {
        public int GizliOyuncuId { get; set; }
        public int TahminOyuncuId { get; set; }
        public int TahminSayisi { get; set; } = 1;
    }

    /// <summary>Tahmin sonucu: Karşılaştırma sonuçları, oyun döngüsü (8 hak) ve ipucu durumları.</summary>
    public class TahminSonucuDto
    {
        public Oyuncu TahminOyuncu { get; set; } = null!;
        public bool DogruMu { get; set; }
        public int KalanHak { get; set; }
        public int MaksimumHak { get; set; }
        public bool OyunBittiMi { get; set; }
        public Oyuncu? DogruOyuncu { get; set; }
        public bool UyrukEslesme { get; set; }
        public bool TakimEslesme { get; set; }
        public bool MevkiEslesme { get; set; }
        public bool MevkiBolgesiEslesme { get; set; }
        public string YasDurumu { get; set; } = string.Empty;
        public string FormaNoDurumu { get; set; } = string.Empty;
        public IpuclariDto Ipuclari { get; set; } = null!;
    }

    /// <summary>Kademeli ipuçları: Lig (baştan açık), Kıta (2.), MevkiBölgesi (4.), YaşAralığı (6.).</summary>
    public class IpuclariDto
    {
        public string Lig { get; set; } = string.Empty;
        public string? Kita { get; set; }
        public string? MevkiBolgesi { get; set; }
        public string? YasAraligi { get; set; }
    }
}
