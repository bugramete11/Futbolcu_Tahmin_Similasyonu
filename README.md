# ⚽ FutbolcuBul — 2026-2027 Sezonu Futbolcu Tahmin Simülasyonu

**Proje Yönetimi ve Sistem Analizi** dersi kapsamında geliştirilen; Wordle mekaniklerine dayalı, **.NET 9 Web API + MSSQL + HTML5/CSS3/Vanilla JS** mimarisine sahip Full-Stack futbolcu tahmin oyunu ve dinamik veri yönetim platformu.

🌐 **Canlı Uygulama:** [futbolcutahmin11.runasp.net](https://futbolcutahmin11.runasp.net)  
📘 **Canlı API Dokümantasyonu (Swagger UI):** [futbolcutahmin11.runasp.net/swagger](https://futbolcutahmin11.runasp.net/swagger)

---

## 🎯 Proje Özeti ve Amacı

FutbolcuBul, kullanıcıların 8 tahmin hakkı içerisinde sistem tarafından rastgele seçilen gizli futbolcuyu; **Uyruk, Takım, Mevki, Yaş ve Forma Numarası** ipuçlarını analiz ederek bulmaya çalıştığı etkileşimli bir web uygulamasıdır. 

Proje yalnızca statik bir ön yüz oyunu değil; arka planda ilişkisel veritabanı (MSSQL) üzerinde çalışan, Entity Framework Core ile veri modellemesi yapan ve Swagger UI üzerinden anlık oyuncu ekleme/güncelleme/silme (CRUD) işlemlerine olanak tanıyan uçtan uca bir yazılım mimarisi sunar.

---

## 🚀 Öne Çıkan Özellikler (1–14. Hafta Final Sürümü)

* **2026-2027 Sezonu Güncel Veritabanı:** Trendyol Süper Lig ve Avrupa'nın 5 büyük liginden 59+ güncel futbolcu kaydı (Kenan Yıldız, Arda Güler, Salih Özcan, Leandro Trossard, Bradley Barcola, Yan Diomande, Ousmane Dembélé vb.).
* **5 Kriterli Akıllı Karşılaştırma Algoritması:**
  * **Tam Eşleşme (Yeşil):** Doğru uyruk, takım, mevki, yaş veya forma numarası.
  * **Kısmi Eşleşme (Sarı):** Aynı kıta, aynı lig veya aynı mevki bölgesi.
  * **Yönlendirmeli İpucu (Mavi / Ok):** Gizli oyuncunun yaşının veya forma numarasının daha büyük ($\uparrow$) ya da daha küçük ($\downarrow$) olduğunu gösteren dinamik yönlendirme.
* **3 Kolonlu Modern ve Duyarlı (Responsive) Arayüz:** Sol panelde kademeli açılan ipuçları ve oyun kuralları; merkezde otomatik tamamlamalı arama çubuğu ve tahmin tablosu; sağ panelde 8 hak sayacı ve tahmin geçmişi.
* **RESTful API & Swagger UI Entegrasyonu:** `.NET 9` tabanlı API uç noktaları (`GET`, `POST`, `PUT`, `DELETE`) ile veritabanına anlık oyuncu ekleme ve kadro güncelleme imkânı.
* **Canlı Sunucu (Cloud) Dağıtımı:** MonsterASP.NET bulut sunucusu üzerinde yayınlanan web arayüzü ve uzak MSSQL veritabanı senkronizasyonu.

---

## 🛠️ Kullanılan Teknolojiler

| Katman | Teknoloji / Araç | Açıklama |
| :--- | :--- | :--- |
| **Frontend** | HTML5, CSS3, JavaScript (ES6+) | Asenkron `Fetch API` iletişimi, modern koyu tema tasarım |
| **Backend** | C# / ASP.NET Core Web API (.NET 9) | RESTful servis mimarisi, CORS yapılandırması |
| **ORM & Veritabanı** | Entity Framework Core & MSSQL | İlişkisel veri modelleme, Seed Data ve LINQ sorguları |
| **API Test & Dokümantasyon** | Swagger / OpenAPI (Swashbuckle) | Canlı uç nokta testi ve dinamik veri yönetimi |
| **Deployment & Versiyon Kontrol** | MonsterASP.NET & Git / GitHub | Bulut sunucu yayını ve kaynak kod yönetimi |

---

## 📂 Proje Klasör Mimarisi

```text
Futbolcu_Tahmin_Similasyonu/
├── index.html                        # Oyunun ana arayüz iskeleti
├── Veritabani_Kurulum.sql            # MSSQL tablo ve başlangıç verisi oluşturma betiği
├── API_Baslat.bat                    # Yerel sunucu tek tıkla başlatma betiği
├── FutbolcuBul.sln                   # Visual Studio çözüm dosyası
├── css/
│   └── style.css                     # Karanlık tema, renk geri bildirimleri ve mobil uyum
├── js/
│   └── app.js                        # Oyun döngüsü, karşılaştırma motoru ve API istekleri
└── FutbolcuBulAPI/                   # .NET 9 Backend Projesi
    ├── Program.cs                    # Uygulama başlatıcı, CORS ve Swagger yapılandırması
    ├── appsettings.json              # Yerel veritabanı (LocalDB) bağlantı ayarları
    ├── appsettings.Production.json   # Canlı sunucu (MonsterASP.NET) bağlantı ayarları
    ├── Controllers/
    │   └── OyuncularController.cs    # CRUD (Listele, Ekle, Güncelle, Sil) API uçları
    ├── Data/
    │   └── FutbolcuBulContext.cs     # Entity Framework Core veritabanı bağlamı
    └── Models/
        └── Oyuncu.cs                 # Oyuncular tablosu C# veri modeli
```

---

## ⚙️ Yerel Ortamda Kurulum ve Çalıştırma

1. **Projeyi Klonlayın:**
   ```bash
   git clone https://github.com/bugramete11/Futbolcu_Tahmin_Similasyonu.git
   ```
2. **Backend API'yi Başlatın:**
   * `FutbolcuBul.sln` dosyasını Visual Studio ile açıp `F5` tuşuna basın veya ana dizindeki `API_Baslat.bat` dosyasını çalıştırın.
   * Uygulama ilk açılışta `FutbolcuBulDB` veritabanını otomatik olarak oluşturur ve başlangıç futbolcu verilerini yükler.
3. **Oyunu Açın:**
   * Tarayıcıda `index.html` dosyasını açın (veya API portu üzerinden `http://localhost:5000` adresine gidin). Sağ üst köşede **🟢 API Bağlı (MSSQL)** rozeti görünecektir.
   * Yeni oyuncu eklemek veya güncellemek için `http://localhost:5000/swagger` adresini kullanabilirsiniz.

---

## 👨‍💻 Geliştirici

* **Buğra Mete** — GitHub: [@bugramete11](https://github.com/bugramete11)