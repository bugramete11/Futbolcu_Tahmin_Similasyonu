# 📋 FutbolcuBul — 10. Hafta Proje Yönetimi Teslim Raporu
**Proje Adı:** FutbolcuBul (Wordle Tarzı Futbolcu Tahmin Simülasyonu)  
**Sezon:** 2026-2027 Sezonu Kadroları  
**10. Hafta Konusu:** Backend-Frontend Tam Entegrasyonu, Canlı API Haberleşmesi & CRUD Mimarisi  

---

## 🎯 10. Haftada Tamamlanan Hedefler

### 1. Canlı Backend - Frontend Köprüsü (Full-Stack Bağlantı)
* **Otomatik Algılama (Smart Fallback):**
  * Frontend (`app.js`), açılışta arka plandaki ASP.NET Core API'ye (`https://localhost:7000` / `http://localhost:5000`) bağlanır.
  * API açıksa veriler doğrudan **MSSQL Veritabanı** üzerinden çekilir.
  * API kapalıysa oyun çökmeyip **yerel 2026-2027 havuzunu** yedek olarak kullanır.
* **Canlı Bağlantı Rozeti (Status Badge):**
  * Header alanına interaktif bir durum rozeti eklendi:
    * `🟢 API Bağlı (MSSQL)`: Backend çalışırken yeşil parlayan canlı gösterge.
    * `🟡 Çevrimdışı (Yerel Veri)`: Backend kapalıyken yerel veri göstergesi.
  * Rozete tıklandığında sayfayı yenilemeden bağlantıyı anında yeniden test eder.

### 2. Canlı Tahmin Doğrulaması (Live Verification)
* Kullanıcı her tahmin yaptığında hem hızlı yerel görselleştirme çalışır hem de arka planda C# API'nin `POST /api/oyuncular/karsilastir` servisine istek gönderilir.
* Tarayıcı Geliştirici Araçları (F12) ➔ **Network (Ağ)** sekmesinde giden ve dönen gerçek HTTP paketleri canlı izlenebilir.

### 3. Genişletilmiş RESTful API & CRUD (Create, Read, Update, Delete)
`OyuncularController.cs` kontrolcüsüne kurumsal standartlarda 8 ana endpoint hazırlandı:

| HTTP Metodu | Endpoint | Açıklama |
| :--- | :--- | :--- |
| **GET** | `/api/oyuncular` | Tüm havuzu veya `?ara=` / `?lig=` filtresine göre oyuncuları listeler. |
| **GET** | `/api/oyuncular/rastgele` | Yeni oyun başlatmak için veritabanından rastgele gizli oyuncu seçer. |
| **GET** | `/api/oyuncular/{id}` | Belirtilen ID'ye sahip futbolcunun detayını döner. |
| **GET** | `/api/oyuncular/istatistik` | Veritabanındaki lig, takım ve mevki dağılımlarının istatistik özetini verir. |
| **POST** | `/api/oyuncular/karsilastir` | Tahmin edilen oyuncu ile gizli oyuncuyu 5 kriterde kıyaslar ve ipucu durumunu hesaplar. |
| **POST** | `/api/oyuncular` | **(Create)** Veritabanına yeni futbolcu ekler. |
| **PUT** | `/api/oyuncular/{id}` | **(Update)** Mevcut bir futbolcunun bilgilerini günceller. |
| **DELETE**| `/api/oyuncular/{id}` | **(Delete)** Belirtilen futbolcuyu veritabanından siler. |

### 4. Tek Tıkla Test Dosyası (`FutbolcuBulAPI.http`)
* Visual Studio içerisinde üçüncü taraf yazılımlara (Postman vb.) ihtiyaç duymadan, tek tıkla `Send Request` diyerek tüm API fonksiyonlarını çalıştırabileceğiniz hazır HTTP test betiği eklendi.

---

## 🚀 Projeyi Çalıştırma ve Test Adımları

1. **Visual Studio'yu Başlatın:**
   * Klasördeki `FutbolcuBul.sln` dosyasına çift tıklayın.
   * Klavyeden `F5` tuşuna (veya üstteki yeşil **`▶ https`** butonuna) basın.
   * Otomatik olarak Swagger arayüzü açılacaktır.

2. **Web Arayüzünü Açın:**
   * `index.html` dosyasına çift tıklayarak tarayıcınızda açın.
   * Sağ üstte yeşil renkte **`🟢 API Bağlı (MSSQL)`** rozetini göreceksiniz.

3. **Canlı Entegrasyonu Görün:**
   * Klavyeden `F12` tuşuna basıp **Network (Ağ)** sekmesine gelin.
   * Oyuncu tahmini yaptığınızda C# API'ye giden `karsilastir` isteklerini ve JSON yanıtlarını canlı olarak inceleyebilirsiniz.
