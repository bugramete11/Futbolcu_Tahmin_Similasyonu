# ⚽ FutbolcuBul — 2026-2027 Sezonu Futbolcu Tahmin Simülasyonu

Proje Yönetimi dersi kapsamında geliştirilen, **Wordle** mantığına dayalı, **MSSQL + C# ASP.NET Core Web API + HTML5/CSS3/JS** tabanlı Full-Stack futbolcu tahmin oyunu.

---

## 🚀 Özellikler (1–11. Hafta)
- **2026-2027 Sezonu Güncel Kadroları:** Trendyol Süper Lig ve Avrupa'nın 5 büyük liginden 56+ futbolcu (Salah → Trabzonspor, Wirtz → Liverpool, Vlahovic → Beşiktaş, Leão → Galatasaray, Lukaku → Fenerbahçe, Arda Güler → Real Madrid vb.).
- **3 Kolonlu Modern Karanlık Arayüz:** Sol panelde kademeli açılan İpuçları Alanı & Kurallar, ortada Gizli Futbolcu kartı, otomatik tamamlamalı arama çubuğu ve 5 kriterli geri bildirim ızgarası, sağda 8 hak sayacı ve geçmiş tahminler listesi.
- **C# ASP.NET Core Web API & MSSQL Entegrasyonu:** Entity Framework Core ile MSSQL (`FutbolcuBulDB`) veritabanı bağlantısı, Swagger UI ve tam CRUD endpoint'leri.
- **11. Hafta Oyun Döngüsü:**
  - Frontend ve Backend tarafında **8 tahmin hakkı** sınırı ve oyun durumu kontrolü.
  - Oyun kazanıldığında veya kaybedildiğinde doğru futbolcunun **fotoğrafını / özel takım-forma kartını** gösteren oyun sonu ekranı.
  - Akıllı yedekleme (API kapalıyken yerel veriyle kesintisiz oyun).

---

## 🛠️ Kurulum ve Çalıştırma
1. `FutbolcuBul.sln` dosyasını Visual Studio'da açıp **F5** ile API'yi başlatın *(veya `API_Baslat.bat` dosyasını çalıştırın)*.
2. `index.html` dosyasını tarayıcıda açın. Üst kısımda **`🟢 API Bağlı (MSSQL)`** rozeti görünecektir.
3. İsterseniz SSMS / VS Code SQL Server eklentisinden `Veritabani_Kurulum.sql` dosyasını da inceleyebilirsiniz.

---

## 👨‍💻 Geliştirici
- **GitHub:** [@bugramete11](https://github.com/bugramete11)
