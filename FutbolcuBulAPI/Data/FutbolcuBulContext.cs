using Microsoft.EntityFrameworkCore;
using FutbolcuBulAPI.Models;

namespace FutbolcuBulAPI.Data
{
    /// <summary>
    /// FutbolcuBul uygulamasının Entity Framework Core veritabanı bağlamı.
    /// MSSQL sunucusuna bağlanır ve Oyuncular tablosunu yönetir.
    /// </summary>
    public class FutbolcuBulContext : DbContext
    {
        // ───────────────────────────────────────────────────────────────
        // Constructor — DI aracılığıyla DbContextOptions alır (Program.cs'te kayıtlıdır)
        // ───────────────────────────────────────────────────────────────
        public FutbolcuBulContext(DbContextOptions<FutbolcuBulContext> options)
            : base(options)
        {
        }

        // ───────────────────────────────────────────────────────────────
        // DbSet — Oyuncular tablosunu temsil eden koleksiyon
        // ───────────────────────────────────────────────────────────────
        /// <summary>Veritabanındaki Oyuncular tablosu.</summary>
        public DbSet<Oyuncu> Oyuncular { get; set; }

        // ───────────────────────────────────────────────────────────────
        // Model yapılandırması ve başlangıç (seed) verisi
        // ───────────────────────────────────────────────────────────────
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Oyuncular tablosu konfigürasyonu
            modelBuilder.Entity<Oyuncu>(entity =>
            {
                entity.HasKey(o => o.Id);
                entity.Property(o => o.Ad).IsRequired().HasMaxLength(100);
                entity.Property(o => o.Uyruk).IsRequired().HasMaxLength(100);
                entity.Property(o => o.Kita).IsRequired().HasMaxLength(50);
                entity.Property(o => o.Takim).IsRequired().HasMaxLength(100);
                entity.Property(o => o.Lig).IsRequired().HasMaxLength(100);
                entity.Property(o => o.Mevki).IsRequired().HasMaxLength(50);
                entity.Property(o => o.MevkiBolgesi).IsRequired().HasMaxLength(50);
            });

            // ── 2026-27 SEZONU SEED DATA ──
            // JS tarafındaki PLAYERS dizisiyle birebir eşleşen veriler
            modelBuilder.Entity<Oyuncu>().HasData(
                // ── TRABZONSPOR ──
                new Oyuncu { Id = 1,  Ad = "Mohamed Salah",       Uyruk = "🇪🇬 Mısır",        Kita = "Afrika",         Takim = "Trabzonspor",     Lig = "Trendyol Süper Lig", Mevki = "Sağ Kanat",  MevkiBolgesi = "Hücum",    Yas = 34, FormaNo = 11 },
                new Oyuncu { Id = 2,  Ad = "Fabinho",              Uyruk = "🇧🇷 Brezilya",     Kita = "Güney Amerika",  Takim = "Trabzonspor",     Lig = "Trendyol Süper Lig", Mevki = "Ön Libero",  MevkiBolgesi = "Orta Saha",Yas = 33, FormaNo = 3  },
                new Oyuncu { Id = 3,  Ad = "Uğurcan Çakır",       Uyruk = "🇹🇷 Türkiye",      Kita = "Avrupa",         Takim = "Trabzonspor",     Lig = "Trendyol Süper Lig", Mevki = "Kaleci",     MevkiBolgesi = "Kaleci",   Yas = 30, FormaNo = 1  },
                new Oyuncu { Id = 4,  Ad = "Batista Mendy",       Uyruk = "🇫🇷 Fransa",       Kita = "Avrupa",         Takim = "Trabzonspor",     Lig = "Trendyol Süper Lig", Mevki = "Orta Saha",  MevkiBolgesi = "Orta Saha",Yas = 26, FormaNo = 6  },

                // ── BEŞİKTAŞ ──
                new Oyuncu { Id = 5,  Ad = "Dusan Vlahovic",      Uyruk = "🇷🇸 Sırbistan",    Kita = "Avrupa",         Takim = "Beşiktaş",        Lig = "Trendyol Süper Lig", Mevki = "Forvet",     MevkiBolgesi = "Hücum",    Yas = 26, FormaNo = 9  },
                new Oyuncu { Id = 6,  Ad = "Orkun Kökçü",         Uyruk = "🇳🇱 Hollanda",     Kita = "Avrupa",         Takim = "Beşiktaş",        Lig = "Trendyol Süper Lig", Mevki = "Orta Saha",  MevkiBolgesi = "Orta Saha",Yas = 25, FormaNo = 10 },
                new Oyuncu { Id = 7,  Ad = "Semih Kılıçsoy",      Uyruk = "🇹🇷 Türkiye",      Kita = "Avrupa",         Takim = "Beşiktaş",        Lig = "Trendyol Süper Lig", Mevki = "Forvet",     MevkiBolgesi = "Hücum",    Yas = 21, FormaNo = 90 },
                new Oyuncu { Id = 8,  Ad = "Tiago Djaló",         Uyruk = "🇵🇹 Portekiz",     Kita = "Avrupa",         Takim = "Beşiktaş",        Lig = "Trendyol Süper Lig", Mevki = "Stoper",     MevkiBolgesi = "Savunma",  Yas = 26, FormaNo = 4  },
                new Oyuncu { Id = 9,  Ad = "Emirhan Topçu",       Uyruk = "🇹🇷 Türkiye",      Kita = "Avrupa",         Takim = "Beşiktaş",        Lig = "Trendyol Süper Lig", Mevki = "Stoper",     MevkiBolgesi = "Savunma",  Yas = 25, FormaNo = 5  },
                new Oyuncu { Id = 10, Ad = "Kassoum Ouattara",    Uyruk = "🇧🇫 Burkina Faso", Kita = "Afrika",         Takim = "Beşiktaş",        Lig = "Trendyol Süper Lig", Mevki = "Sol Bek",    MevkiBolgesi = "Savunma",  Yas = 23, FormaNo = 3  },
                new Oyuncu { Id = 11, Ad = "Mert Günok",          Uyruk = "🇹🇷 Türkiye",      Kita = "Avrupa",         Takim = "Beşiktaş",        Lig = "Trendyol Süper Lig", Mevki = "Kaleci",     MevkiBolgesi = "Kaleci",   Yas = 37, FormaNo = 34 },

                // ── GALATASARAY ──
                new Oyuncu { Id = 12, Ad = "Victor Osimhen",      Uyruk = "🇳🇬 Nijerya",      Kita = "Afrika",         Takim = "Galatasaray",     Lig = "Trendyol Süper Lig", Mevki = "Forvet",     MevkiBolgesi = "Hücum",    Yas = 27, FormaNo = 9  },
                new Oyuncu { Id = 13, Ad = "Rafael Leão",         Uyruk = "🇵🇹 Portekiz",     Kita = "Avrupa",         Takim = "Galatasaray",     Lig = "Trendyol Süper Lig", Mevki = "Sol Kanat",  MevkiBolgesi = "Hücum",    Yas = 27, FormaNo = 10 },
                new Oyuncu { Id = 14, Ad = "Leroy Sane",          Uyruk = "🇩🇪 Almanya",      Kita = "Avrupa",         Takim = "Galatasaray",     Lig = "Trendyol Süper Lig", Mevki = "Sağ Kanat",  MevkiBolgesi = "Hücum",    Yas = 30, FormaNo = 19 },
                new Oyuncu { Id = 15, Ad = "Lucas Torreira",      Uyruk = "🇺🇾 Uruguay",      Kita = "Güney Amerika",  Takim = "Galatasaray",     Lig = "Trendyol Süper Lig", Mevki = "Orta Saha",  MevkiBolgesi = "Orta Saha",Yas = 30, FormaNo = 34 },
                new Oyuncu { Id = 16, Ad = "Barış Alper Yılmaz",  Uyruk = "🇹🇷 Türkiye",      Kita = "Avrupa",         Takim = "Galatasaray",     Lig = "Trendyol Süper Lig", Mevki = "Sağ Kanat",  MevkiBolgesi = "Hücum",    Yas = 26, FormaNo = 7  },
                new Oyuncu { Id = 17, Ad = "Gabriel Sara",        Uyruk = "🇧🇷 Brezilya",     Kita = "Güney Amerika",  Takim = "Galatasaray",     Lig = "Trendyol Süper Lig", Mevki = "Orta Saha",  MevkiBolgesi = "Orta Saha",Yas = 27, FormaNo = 20 },
                new Oyuncu { Id = 18, Ad = "Davinson Sánchez",    Uyruk = "🇨🇴 Kolombiya",    Kita = "Güney Amerika",  Takim = "Galatasaray",     Lig = "Trendyol Süper Lig", Mevki = "Stoper",     MevkiBolgesi = "Savunma",  Yas = 30, FormaNo = 6  },
                new Oyuncu { Id = 19, Ad = "Abdülkerim Bardakcı", Uyruk = "🇹🇷 Türkiye",      Kita = "Avrupa",         Takim = "Galatasaray",     Lig = "Trendyol Süper Lig", Mevki = "Stoper",     MevkiBolgesi = "Savunma",  Yas = 31, FormaNo = 42 },

                // ── FENERBAHÇE ──
                new Oyuncu { Id = 20, Ad = "Romelu Lukaku",       Uyruk = "🇧🇪 Belçika",      Kita = "Avrupa",         Takim = "Fenerbahçe",      Lig = "Trendyol Süper Lig", Mevki = "Forvet",     MevkiBolgesi = "Hücum",    Yas = 33, FormaNo = 9  },
                new Oyuncu { Id = 21, Ad = "Mason Greenwood",     Uyruk = "🇬🇧 İngiltere",    Kita = "Avrupa",         Takim = "Fenerbahçe",      Lig = "Trendyol Süper Lig", Mevki = "Sağ Kanat",  MevkiBolgesi = "Hücum",    Yas = 25, FormaNo = 11 },
                new Oyuncu { Id = 22, Ad = "Nathan Aké",          Uyruk = "🇳🇱 Hollanda",     Kita = "Avrupa",         Takim = "Fenerbahçe",      Lig = "Trendyol Süper Lig", Mevki = "Stoper",     MevkiBolgesi = "Savunma",  Yas = 31, FormaNo = 5  },
                new Oyuncu { Id = 23, Ad = "Milan Skriniar",      Uyruk = "🇸🇰 Slovakya",     Kita = "Avrupa",         Takim = "Fenerbahçe",      Lig = "Trendyol Süper Lig", Mevki = "Stoper",     MevkiBolgesi = "Savunma",  Yas = 31, FormaNo = 37 },
                new Oyuncu { Id = 24, Ad = "İrfan Can Kahveci",   Uyruk = "🇹🇷 Türkiye",      Kita = "Avrupa",         Takim = "Fenerbahçe",      Lig = "Trendyol Süper Lig", Mevki = "Orta Saha",  MevkiBolgesi = "Orta Saha",Yas = 31, FormaNo = 10 },
                new Oyuncu { Id = 25, Ad = "Dominik Livakovic",   Uyruk = "🇭🇷 Hırvatistan",  Kita = "Avrupa",         Takim = "Fenerbahçe",      Lig = "Trendyol Süper Lig", Mevki = "Kaleci",     MevkiBolgesi = "Kaleci",   Yas = 31, FormaNo = 40 },

                // ── PREMIER LEAGUE ──
                new Oyuncu { Id = 26, Ad = "Florian Wirtz",       Uyruk = "🇩🇪 Almanya",      Kita = "Avrupa",         Takim = "Liverpool",       Lig = "Premier League",     Mevki = "Orta Saha",  MevkiBolgesi = "Orta Saha",Yas = 23, FormaNo = 10 },
                new Oyuncu { Id = 27, Ad = "Darwin Núñez",        Uyruk = "🇺🇾 Uruguay",      Kita = "Güney Amerika",  Takim = "Liverpool",       Lig = "Premier League",     Mevki = "Forvet",     MevkiBolgesi = "Hücum",    Yas = 27, FormaNo = 9  },
                new Oyuncu { Id = 28, Ad = "Alexis Mac Allister", Uyruk = "🇦🇷 Arjantin",     Kita = "Güney Amerika",  Takim = "Liverpool",       Lig = "Premier League",     Mevki = "Orta Saha",  MevkiBolgesi = "Orta Saha",Yas = 27, FormaNo = 10 },
                new Oyuncu { Id = 29, Ad = "Virgil van Dijk",     Uyruk = "🇳🇱 Hollanda",     Kita = "Avrupa",         Takim = "Liverpool",       Lig = "Premier League",     Mevki = "Stoper",     MevkiBolgesi = "Savunma",  Yas = 35, FormaNo = 4  },
                new Oyuncu { Id = 30, Ad = "Erling Haaland",      Uyruk = "🇳🇴 Norveç",       Kita = "Avrupa",         Takim = "Man. City",       Lig = "Premier League",     Mevki = "Forvet",     MevkiBolgesi = "Hücum",    Yas = 26, FormaNo = 9  },
                new Oyuncu { Id = 31, Ad = "Phil Foden",           Uyruk = "🇬🇧 İngiltere",    Kita = "Avrupa",         Takim = "Man. City",       Lig = "Premier League",     Mevki = "Orta Saha",  MevkiBolgesi = "Orta Saha",Yas = 26, FormaNo = 47 },
                new Oyuncu { Id = 32, Ad = "Rodri",               Uyruk = "🇪🇸 İspanya",      Kita = "Avrupa",         Takim = "Man. City",       Lig = "Premier League",     Mevki = "Ön Libero",  MevkiBolgesi = "Orta Saha",Yas = 30, FormaNo = 16 },
                new Oyuncu { Id = 33, Ad = "Bukayo Saka",         Uyruk = "🇬🇧 İngiltere",    Kita = "Avrupa",         Takim = "Arsenal",         Lig = "Premier League",     Mevki = "Sağ Kanat",  MevkiBolgesi = "Hücum",    Yas = 25, FormaNo = 7  },
                new Oyuncu { Id = 34, Ad = "Bruno Guimarães",     Uyruk = "🇧🇷 Brezilya",     Kita = "Güney Amerika",  Takim = "Arsenal",         Lig = "Premier League",     Mevki = "Orta Saha",  MevkiBolgesi = "Orta Saha",Yas = 28, FormaNo = 39 },
                new Oyuncu { Id = 35, Ad = "Cole Palmer",         Uyruk = "🇬🇧 İngiltere",    Kita = "Avrupa",         Takim = "Chelsea",         Lig = "Premier League",     Mevki = "Orta Saha",  MevkiBolgesi = "Hücum",    Yas = 24, FormaNo = 20 },
                new Oyuncu { Id = 36, Ad = "Morgan Rogers",       Uyruk = "🇬🇧 İngiltere",    Kita = "Avrupa",         Takim = "Aston Villa",     Lig = "Premier League",     Mevki = "Orta Saha",  MevkiBolgesi = "Orta Saha",Yas = 24, FormaNo = 10 },

                // ── LA LIGA ──
                new Oyuncu { Id = 37, Ad = "Kylian Mbappé",       Uyruk = "🇫🇷 Fransa",       Kita = "Avrupa",         Takim = "Real Madrid",     Lig = "La Liga",            Mevki = "Forvet",     MevkiBolgesi = "Hücum",    Yas = 27, FormaNo = 9  },
                new Oyuncu { Id = 38, Ad = "Vinicius Jr.",         Uyruk = "🇧🇷 Brezilya",     Kita = "Güney Amerika",  Takim = "Real Madrid",     Lig = "La Liga",            Mevki = "Sol Kanat",  MevkiBolgesi = "Hücum",    Yas = 26, FormaNo = 7  },
                new Oyuncu { Id = 39, Ad = "Jude Bellingham",     Uyruk = "🇬🇧 İngiltere",    Kita = "Avrupa",         Takim = "Real Madrid",     Lig = "La Liga",            Mevki = "Orta Saha",  MevkiBolgesi = "Orta Saha",Yas = 23, FormaNo = 5  },
                new Oyuncu { Id = 40, Ad = "Lamine Yamal",        Uyruk = "🇪🇸 İspanya",      Kita = "Avrupa",         Takim = "Barcelona",       Lig = "La Liga",            Mevki = "Sağ Kanat",  MevkiBolgesi = "Hücum",    Yas = 19, FormaNo = 19 },
                new Oyuncu { Id = 41, Ad = "Pedri",               Uyruk = "🇪🇸 İspanya",      Kita = "Avrupa",         Takim = "Barcelona",       Lig = "La Liga",            Mevki = "Orta Saha",  MevkiBolgesi = "Orta Saha",Yas = 23, FormaNo = 8  },
                new Oyuncu { Id = 42, Ad = "Gabriel Jesus",       Uyruk = "🇧🇷 Brezilya",     Kita = "Güney Amerika",  Takim = "Barcelona",       Lig = "La Liga",            Mevki = "Forvet",     MevkiBolgesi = "Hücum",    Yas = 29, FormaNo = 9  },
                new Oyuncu { Id = 43, Ad = "Antoine Griezmann",   Uyruk = "🇫🇷 Fransa",       Kita = "Avrupa",         Takim = "Atlético Madrid", Lig = "La Liga",            Mevki = "Forvet",     MevkiBolgesi = "Hücum",    Yas = 35, FormaNo = 7  },
                new Oyuncu { Id = 44, Ad = "Julián Álvarez",      Uyruk = "🇦🇷 Arjantin",     Kita = "Güney Amerika",  Takim = "Atlético Madrid", Lig = "La Liga",            Mevki = "Forvet",     MevkiBolgesi = "Hücum",    Yas = 26, FormaNo = 19 },

                // ── BUNDESLIGA ──
                new Oyuncu { Id = 45, Ad = "Harry Kane",          Uyruk = "🇬🇧 İngiltere",    Kita = "Avrupa",         Takim = "Bayern Münih",    Lig = "Bundesliga",         Mevki = "Forvet",     MevkiBolgesi = "Hücum",    Yas = 33, FormaNo = 9  },
                new Oyuncu { Id = 46, Ad = "Jamal Musiala",       Uyruk = "🇩🇪 Almanya",      Kita = "Avrupa",         Takim = "Bayern Münih",    Lig = "Bundesliga",         Mevki = "Orta Saha",  MevkiBolgesi = "Orta Saha",Yas = 23, FormaNo = 42 },
                new Oyuncu { Id = 47, Ad = "Granit Xhaka",        Uyruk = "🇨🇭 İsviçre",      Kita = "Avrupa",         Takim = "Bayer Leverkusen",Lig = "Bundesliga",         Mevki = "Orta Saha",  MevkiBolgesi = "Orta Saha",Yas = 34, FormaNo = 34 },

                // ── SERIE A ──
                new Oyuncu { Id = 48, Ad = "Lautaro Martínez",    Uyruk = "🇦🇷 Arjantin",     Kita = "Güney Amerika",  Takim = "Inter Milan",     Lig = "Serie A",            Mevki = "Forvet",     MevkiBolgesi = "Hücum",    Yas = 29, FormaNo = 10 },
                new Oyuncu { Id = 49, Ad = "Marcus Thuram",       Uyruk = "🇫🇷 Fransa",       Kita = "Avrupa",         Takim = "Inter Milan",     Lig = "Serie A",            Mevki = "Forvet",     MevkiBolgesi = "Hücum",    Yas = 29, FormaNo = 9  },
                new Oyuncu { Id = 50, Ad = "Khvicha Kvaratskhelia",Uyruk = "🇬🇪 Gürcistan",   Kita = "Avrupa",         Takim = "Napoli",          Lig = "Serie A",            Mevki = "Sol Kanat",  MevkiBolgesi = "Hücum",    Yas = 25, FormaNo = 77 },
                new Oyuncu { Id = 51, Ad = "Kenan Yıldız",        Uyruk = "🇹🇷 Türkiye",      Kita = "Avrupa",         Takim = "Juventus",        Lig = "Serie A",            Mevki = "Sol Kanat",  MevkiBolgesi = "Hücum",    Yas = 21, FormaNo = 10 },

                // ── LIGUE 1 ──
                new Oyuncu { Id = 52, Ad = "Bradley Barcola",     Uyruk = "🇫🇷 Fransa",       Kita = "Avrupa",         Takim = "PSG",             Lig = "Ligue 1",            Mevki = "Sol Kanat",  MevkiBolgesi = "Hücum",    Yas = 24, FormaNo = 29 },
                new Oyuncu { Id = 53, Ad = "Ousmane Dembélé",     Uyruk = "🇫🇷 Fransa",       Kita = "Avrupa",         Takim = "PSG",             Lig = "Ligue 1",            Mevki = "Sağ Kanat",  MevkiBolgesi = "Hücum",    Yas = 29, FormaNo = 10 },
                new Oyuncu { Id = 54, Ad = "Désiré Doué",         Uyruk = "🇫🇷 Fransa",       Kita = "Avrupa",         Takim = "PSG",             Lig = "Ligue 1",            Mevki = "Orta Saha",  MevkiBolgesi = "Orta Saha",Yas = 21, FormaNo = 21 },

                // ── YENİ EKLENEN OYUNCULAR (2026-27) ──
                new Oyuncu { Id = 55, Ad = "Arda Güler",          Uyruk = "🇹🇷 Türkiye",      Kita = "Avrupa",         Takim = "Real Madrid",     Lig = "La Liga",            Mevki = "Orta Saha",  MevkiBolgesi = "Orta Saha",Yas = 21, FormaNo = 15 },
                new Oyuncu { Id = 56, Ad = "Leandro Trossard",    Uyruk = "🇧🇪 Belçika",      Kita = "Avrupa",         Takim = "Beşiktaş",        Lig = "Trendyol Süper Lig", Mevki = "Sol Kanat",  MevkiBolgesi = "Hücum",    Yas = 31, FormaNo = 19 }
            );
        }
    }
}
