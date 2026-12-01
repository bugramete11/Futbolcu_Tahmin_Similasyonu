using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FutbolcuBulAPI.Models
{
    /// <summary>
    /// Futbolcu veritabanı modeli — FutbolcuBul oyununun temel varlığı.
    /// Frontend JS tarafındaki { id, name, nationality, continent, team,
    /// league, position, posZone, age, number } yapısıyla tam uyumludur.
    /// </summary>
    [Table("Oyuncular")]
    public class Oyuncu
    {
        /// <summary>Birincil anahtar (otomatik artan).</summary>
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id { get; set; }

        /// <summary>Oyuncunun tam adı (ör. Mohamed Salah).</summary>
        [Required]
        [MaxLength(100)]
        public string Ad { get; set; } = string.Empty;

        /// <summary>Milliyeti, bayrak emojisiyle birlikte (ör. 🇪🇬 Mısır).</summary>
        [Required]
        [MaxLength(100)]
        public string Uyruk { get; set; } = string.Empty;

        /// <summary>Kıta bilgisi (ör. Afrika, Avrupa, Güney Amerika).</summary>
        [Required]
        [MaxLength(50)]
        public string Kita { get; set; } = string.Empty;

        /// <summary>Oynadığı takım (ör. Trabzonspor, Liverpool).</summary>
        [Required]
        [MaxLength(100)]
        public string Takim { get; set; } = string.Empty;

        /// <summary>Oynadığı lig (ör. Trendyol Süper Lig, Premier League).</summary>
        [Required]
        [MaxLength(100)]
        public string Lig { get; set; } = string.Empty;

        /// <summary>Oynadığı mevki (ör. Forvet, Kaleci, Stoper).</summary>
        [Required]
        [MaxLength(50)]
        public string Mevki { get; set; } = string.Empty;

        /// <summary>Mevki bölgesi (Kaleci / Savunma / Orta Saha / Hücum).</summary>
        [Required]
        [MaxLength(50)]
        public string MevkiBolgesi { get; set; } = string.Empty;

        /// <summary>Oyuncunun yaşı (2026-27 sezonu başı itibarıyla).</summary>
        [Required]
        [Range(15, 50)]
        public int Yas { get; set; }

        /// <summary>Forma numarası.</summary>
        [Required]
        [Range(1, 99)]
        public int FormaNo { get; set; }

        /// <summary>Oyuncunun fotoğraf URL'si (11. Hafta: Oyun sonu ekranında gösterilir).</summary>
        [MaxLength(500)]
        public string? FotografUrl { get; set; }
    }
}
