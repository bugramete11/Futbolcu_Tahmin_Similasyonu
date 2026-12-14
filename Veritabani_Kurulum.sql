-- ============================================================================
-- PROJE YÖNETİMİ DERSİ — FUTBOLCUBUL VERİTABANI KURULUM BETİĞİ (8. & 9. HAFTA)
-- 2026-2027 Sezonu Kadroları ve Süper Lig + 5 Büyük Lig Verileri
-- ============================================================================

-- 1. Veritabanı Oluşturma
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'FutbolcuBulDB')
BEGIN
    CREATE DATABASE FutbolcuBulDB;
    PRINT 'FutbolcuBulDB veritabanı başarıyla oluşturuldu.';
END
GO

USE FutbolcuBulDB;
GO

-- 2. Oyuncular Tablosunu Oluşturma
IF OBJECT_ID('dbo.Oyuncular', 'U') IS NOT NULL
    DROP TABLE dbo.Oyuncular;
GO

CREATE TABLE dbo.Oyuncular (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Ad NVARCHAR(100) NOT NULL,
    Uyruk NVARCHAR(100) NOT NULL,
    Kita NVARCHAR(50) NOT NULL,
    Takim NVARCHAR(100) NOT NULL,
    Lig NVARCHAR(100) NOT NULL,
    Mevki NVARCHAR(50) NOT NULL,
    MevkiBolgesi NVARCHAR(50) NOT NULL,
    Yas INT NOT NULL CHECK (Yas >= 15 AND Yas <= 50),
    FormaNo INT NOT NULL CHECK (FormaNo >= 1 AND FormaNo <= 99),
    FotografUrl NVARCHAR(500) NULL
);
GO

-- 3. 2026-2027 Sezonu Kadroları (Seed Data - 54 Oyuncu)
SET IDENTITY_INSERT dbo.Oyuncular ON;
GO

INSERT INTO dbo.Oyuncular (Id, Ad, Uyruk, Kita, Takim, Lig, Mevki, MevkiBolgesi, Yas, FormaNo)
VALUES
-- ── TRABZONSPOR (2026-27: Mohamed Salah transferi) ──
(1, N'Mohamed Salah', N'🇪🇬 Mısır', N'Afrika', N'Trabzonspor', N'Trendyol Süper Lig', N'Sağ Kanat', N'Hücum', 34, 11),
(2, N'Fabinho', N'🇧🇷 Brezilya', N'Güney Amerika', N'Trabzonspor', N'Trendyol Süper Lig', N'Ön Libero', N'Orta Saha', 33, 3),
(3, N'Uğurcan Çakır', N'🇹🇷 Türkiye', N'Avrupa', N'Trabzonspor', N'Trendyol Süper Lig', N'Kaleci', N'Kaleci', 30, 1),
(4, N'Batista Mendy', N'🇫🇷 Fransa', N'Avrupa', N'Trabzonspor', N'Trendyol Süper Lig', N'Orta Saha', N'Orta Saha', 26, 6),

-- ── BEŞİKTAŞ (2026-27: Vlahovic, Orkun Kökçü) ──
(5, N'Dusan Vlahovic', N'🇷🇸 Sırbistan', N'Avrupa', N'Beşiktaş', N'Trendyol Süper Lig', N'Forvet', N'Hücum', 26, 9),
(6, N'Orkun Kökçü', N'🇳🇱 Hollanda', N'Avrupa', N'Beşiktaş', N'Trendyol Süper Lig', N'Orta Saha', N'Orta Saha', 25, 10),
(7, N'Semih Kılıçsoy', N'🇹🇷 Türkiye', N'Avrupa', N'Beşiktaş', N'Trendyol Süper Lig', N'Forvet', N'Hücum', 21, 90),
(8, N'Tiago Djaló', N'🇵🇹 Portekiz', N'Avrupa', N'Beşiktaş', N'Trendyol Süper Lig', N'Stoper', N'Savunma', 26, 4),
(9, N'Emirhan Topçu', N'🇹🇷 Türkiye', N'Avrupa', N'Beşiktaş', N'Trendyol Süper Lig', N'Stoper', N'Savunma', 25, 5),
(10, N'Kassoum Ouattara', N'🇧🇫 Burkina Faso', N'Afrika', N'Beşiktaş', N'Trendyol Süper Lig', N'Sol Bek', N'Savunma', 23, 3),
(11, N'Mert Günok', N'🇹🇷 Türkiye', N'Avrupa', N'Beşiktaş', N'Trendyol Süper Lig', N'Kaleci', N'Kaleci', 37, 34),

-- ── GALATASARAY (2026-27: Osimhen, Rafael Leão, Leroy Sane) ──
(12, N'Victor Osimhen', N'🇳🇬 Nijerya', N'Afrika', N'Galatasaray', N'Trendyol Süper Lig', N'Forvet', N'Hücum', 27, 9),
(13, N'Rafael Leão', N'🇵🇹 Portekiz', N'Avrupa', N'Galatasaray', N'Trendyol Süper Lig', N'Sol Kanat', N'Hücum', 27, 10),
(14, N'Leroy Sane', N'🇩🇪 Almanya', N'Avrupa', N'Galatasaray', N'Trendyol Süper Lig', N'Sağ Kanat', N'Hücum', 30, 19),
(15, N'Lucas Torreira', N'🇺🇾 Uruguay', N'Güney Amerika', N'Galatasaray', N'Trendyol Süper Lig', N'Orta Saha', N'Orta Saha', 30, 34),
(16, N'Barış Alper Yılmaz', N'🇹🇷 Türkiye', N'Avrupa', N'Galatasaray', N'Trendyol Süper Lig', N'Sağ Kanat', N'Hücum', 26, 7),
(17, N'Gabriel Sara', N'🇧🇷 Brezilya', N'Güney Amerika', N'Galatasaray', N'Trendyol Süper Lig', N'Orta Saha', N'Orta Saha', 27, 20),
(18, N'Davinson Sánchez', N'🇨🇴 Kolombiya', N'Güney Amerika', N'Galatasaray', N'Trendyol Süper Lig', N'Stoper', N'Savunma', 30, 6),
(19, N'Abdülkerim Bardakcı', N'🇹🇷 Türkiye', N'Avrupa', N'Galatasaray', N'Trendyol Süper Lig', N'Stoper', N'Savunma', 31, 42),

-- ── FENERBAHÇE (2026-27: Lukaku, Greenwood, Nathan Aké) ──
(20, N'Romelu Lukaku', N'🇧🇪 Belçika', N'Avrupa', N'Fenerbahçe', N'Trendyol Süper Lig', N'Forvet', N'Hücum', 33, 9),
(21, N'Mason Greenwood', N'🇬🇧 İngiltere', N'Avrupa', N'Fenerbahçe', N'Trendyol Süper Lig', N'Sağ Kanat', N'Hücum', 25, 11),
(22, N'Nathan Aké', N'🇳🇱 Hollanda', N'Avrupa', N'Fenerbahçe', N'Trendyol Süper Lig', N'Stoper', N'Savunma', 31, 5),
(23, N'Milan Skriniar', N'🇸🇰 Slovakya', N'Avrupa', N'Fenerbahçe', N'Trendyol Süper Lig', N'Stoper', N'Savunma', 31, 37),
(24, N'İrfan Can Kahveci', N'🇹🇷 Türkiye', N'Avrupa', N'Fenerbahçe', N'Trendyol Süper Lig', N'Orta Saha', N'Orta Saha', 31, 10),
(25, N'Dominik Livakovic', N'🇭🇷 Hırvatistan', N'Avrupa', N'Fenerbahçe', N'Trendyol Süper Lig', N'Kaleci', N'Kaleci', 31, 40),

-- ── PREMIER LEAGUE (Wirtz Liverpool''da) ──
(26, N'Florian Wirtz', N'🇩🇪 Almanya', N'Avrupa', N'Liverpool', N'Premier League', N'Orta Saha', N'Orta Saha', 23, 10),
(27, N'Darwin Núñez', N'🇺🇾 Uruguay', N'Güney Amerika', N'Liverpool', N'Premier League', N'Forvet', N'Hücum', 27, 9),
(28, N'Alexis Mac Allister', N'🇦🇷 Arjantin', N'Güney Amerika', N'Liverpool', N'Premier League', N'Orta Saha', N'Orta Saha', 27, 10),
(29, N'Virgil van Dijk', N'🇳🇱 Hollanda', N'Avrupa', N'Liverpool', N'Premier League', N'Stoper', N'Savunma', 35, 4),
(30, N'Erling Haaland', N'🇳🇴 Norveç', N'Avrupa', N'Man. City', N'Premier League', N'Forvet', N'Hücum', 26, 9),
(31, N'Phil Foden', N'🇬🇧 İngiltere', N'Avrupa', N'Man. City', N'Premier League', N'Orta Saha', N'Orta Saha', 26, 47),
(32, N'Rodri', N'🇪🇸 İspanya', N'Avrupa', N'Man. City', N'Premier League', N'Ön Libero', N'Orta Saha', 30, 16),
(33, N'Bukayo Saka', N'🇬🇧 İngiltere', N'Avrupa', N'Arsenal', N'Premier League', N'Sağ Kanat', N'Hücum', 25, 7),
(34, N'Bruno Guimarães', N'🇧🇷 Brezilya', N'Güney Amerika', N'Arsenal', N'Premier League', N'Orta Saha', N'Orta Saha', 28, 39),
(35, N'Cole Palmer', N'🇬🇧 İngiltere', N'Avrupa', N'Chelsea', N'Premier League', N'Orta Saha', N'Hücum', 24, 20),
(36, N'Morgan Rogers', N'🇬🇧 İngiltere', N'Avrupa', N'Aston Villa', N'Premier League', N'Orta Saha', N'Orta Saha', 24, 10),

-- ── LA LIGA ──
(37, N'Kylian Mbappé', N'🇫🇷 Fransa', N'Avrupa', N'Real Madrid', N'La Liga', N'Forvet', N'Hücum', 27, 9),
(38, N'Vinicius Jr.', N'🇧🇷 Brezilya', N'Güney Amerika', N'Real Madrid', N'La Liga', N'Sol Kanat', N'Hücum', 26, 7),
(39, N'Jude Bellingham', N'🇬🇧 İngiltere', N'Avrupa', N'Real Madrid', N'La Liga', N'Orta Saha', N'Orta Saha', 23, 5),
(40, N'Lamine Yamal', N'🇪🇸 İspanya', N'Avrupa', N'Barcelona', N'La Liga', N'Sağ Kanat', N'Hücum', 19, 19),
(41, N'Pedri', N'🇪🇸 İspanya', N'Avrupa', N'Barcelona', N'La Liga', N'Orta Saha', N'Orta Saha', 23, 8),
(42, N'Gabriel Jesus', N'🇧🇷 Brezilya', N'Güney Amerika', N'Barcelona', N'La Liga', N'Forvet', N'Hücum', 29, 9),
(43, N'Antoine Griezmann', N'🇫🇷 Fransa', N'Avrupa', N'Atlético Madrid', N'La Liga', N'Forvet', N'Hücum', 35, 7),
(44, N'Julián Álvarez', N'🇦🇷 Arjantin', N'Güney Amerika', N'Atlético Madrid', N'La Liga', N'Forvet', N'Hücum', 26, 19),
(55, N'Arda Güler', N'Türkiye', N'Avrupa', N'Real Madrid', N'La Liga', N'Orta Saha', N'Orta Saha', 15, 21),

-- ── BUNDESLIGA ──
(45, N'Harry Kane', N'🇬🇧 İngiltere', N'Avrupa', N'Bayern Münih', N'Bundesliga', N'Forvet', N'Hücum', 33, 9),
(46, N'Jamal Musiala', N'🇩🇪 Almanya', N'Avrupa', N'Bayern Münih', N'Bundesliga', N'Orta Saha', N'Orta Saha', 23, 42),
(47, N'Granit Xhaka', N'🇨🇭 İsviçre', N'Avrupa', N'Bayer Leverkusen', N'Bundesliga', N'Orta Saha', N'Orta Saha', 34, 34),

-- ── SERIE A ──
(48, N'Lautaro Martínez', N'🇦🇷 Arjantin', N'Güney Amerika', N'Inter Milan', N'Serie A', N'Forvet', N'Hücum', 29, 10),
(49, N'Marcus Thuram', N'🇫🇷 Fransa', N'Avrupa', N'Inter Milan', N'Serie A', N'Forvet', N'Hücum', 29, 9),
(50, N'Khvicha Kvaratskhelia', N'🇬🇪 Gürcistan', N'Avrupa', N'Napoli', N'Serie A', N'Sol Kanat', N'Hücum', 25, 77),
(51, N'Kenan Yıldız', N'🇹🇷 Türkiye', N'Avrupa', N'Juventus', N'Serie A', N'Sol Kanat', N'Hücum', 21, 10),

-- ── LIGUE 1 ──
(52, N'Bradley Barcola', N'🇫🇷 Fransa', N'Avrupa', N'PSG', N'Ligue 1', N'Sol Kanat', N'Hücum', 24, 29),
(53, N'Ousmane Dembélé', N'🇫🇷 Fransa', N'Avrupa', N'PSG', N'Ligue 1', N'Sağ Kanat', N'Hücum', 29, 10),
(54, N'Désiré Doué', N'🇫🇷 Fransa', N'Avrupa', N'PSG', N'Ligue 1', N'Orta Saha', N'Orta Saha', 21, 21);

SET IDENTITY_INSERT dbo.Oyuncular OFF;
GO

PRINT '54 adet 2026-2027 sezonu futbolcusu başarıyla eklendi.';
SELECT COUNT(*) AS ToplamOyuncuSayisi FROM dbo.Oyuncular;
GO
