using Microsoft.EntityFrameworkCore;
using FutbolcuBulAPI.Data;

var builder = WebApplication.CreateBuilder(args);

// ───────────────────────────────────────────────────────────────
// 1. SERVİS KAYITLARI (Dependency Injection)
// ───────────────────────────────────────────────────────────────

// Controllers desteği ekle — JSON alan adlarını camelCase olarak serialize et
// (C# PascalCase: Ad, Takim, Lig → JS camelCase: ad, takim, lig)
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
    });

// Entity Framework Core - MSSQL Bağlantısı
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") 
                       ?? "Server=(localdb)\\mssqllocaldb;Database=FutbolcuBulDB;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True;";

builder.Services.AddDbContext<FutbolcuBulContext>(options =>
    options.UseSqlServer(connectionString));

// CORS Politikası: Frontend HTML/JS dosyalarının API'ye erişebilmesi için
// file:// protokolünden gelen istekler dahil (index.html'i doğrudan açma)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Swagger / OpenAPI belgeleri (Visual Studio F5 ile doğrudan test için)
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
    {
        Title = "FutbolcuBul API — 2026-2027 Sezonu",
        Version = "v1",
        Description = "Proje Yönetimi Dersi — 10. Hafta Teslimatı: Backend-Frontend Tam Entegrasyonu. " +
                      "ASP.NET Core Web API + MSSQL + HTML/JS Frontend bağlantısı."
    });
});

var app = builder.Build();

// ───────────────────────────────────────────────────────────────
// 2. OTOMATİK VERİTABANI BAŞLATMA (EnsureCreated + Seed Data)
// ───────────────────────────────────────────────────────────────
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var logger = services.GetRequiredService<ILogger<Program>>();
    try
    {
        var context = services.GetRequiredService<FutbolcuBulContext>();
        // Veritabanı yoksa oluşturur ve OnModelCreating içerisindeki oyuncuları otomatik ekler
        context.Database.EnsureCreated();

        // 11. Hafta: Mevcut veritabanında FotografUrl kolonu yoksa otomatik ekle (veri kaybı olmadan)
        context.Database.ExecuteSqlRaw(@"
            IF COL_LENGTH('dbo.Oyuncular', 'FotografUrl') IS NULL
            BEGIN
                ALTER TABLE dbo.Oyuncular ADD FotografUrl NVARCHAR(500) NULL;
            END");

        var oyuncuSayisi = context.Oyuncular.Count();
        logger.LogInformation("Veritabanı hazır. Toplam {Sayi} oyuncu mevcut.", oyuncuSayisi);
    }
    catch (Exception ex)
    {
        logger.LogWarning(ex, "Veritabanı otomatik oluşturulurken hata (MSSQL servisi henüz çalışmıyor olabilir): {Mesaj}", ex.Message);
    }
}

// ───────────────────────────────────────────────────────────────
// 3. HTTP İŞLEM SIRASI (Middleware Pipeline)
// ───────────────────────────────────────────────────────────────

// Geliştirme ortamında veya her ortamda Swagger UI göster (/swagger adresinde)
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "FutbolcuBul API v1");
    c.RoutePrefix = "swagger"; // Canlıda ana sayfada oyun açılsın, Swagger /swagger adresinde olsun
});

// 13. Hafta: Canlıya alma için wwwroot içindeki Frontend (index.html, css, js) dosyalarını sun
app.UseDefaultFiles();
app.UseStaticFiles();

// CORS'u yönlendirmeden ÖNCE uygula (frontend'in API'ye erişimi için kritik)
app.UseCors("AllowAll");

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
