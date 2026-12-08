# EFSANE 360 — Kullanım ve Yayımlama Kılavuzu

Bu klasör, EFSANE projesinin blok, daire planı ve 360° sanal tur sitesidir.
Statik bir sitedir: HTML, CSS ve JavaScript'ten oluşur. **GitHub Pages** üzerinde ücretsiz yayımlanır; veritabanı, Netlify ya da ücretli bir servis gerektirmez.

- Depo: https://github.com/harunozdurmus4-beep/efsane360
- Site: https://harunozdurmus4-beep.github.io/efsane360/  (alan adı bağlanınca: https://efsane360.karatan.com.tr)

---

## 1. Klasör yapısı

```
EFSANE360/
├── index.html              Ana sayfa (karşılama + tıklanabilir yerleşim planı + blok kartları)
├── blok.html               Blok sayfası (?b=a, b, c, cc, d)
├── daire.html              Daire detay sayfası (?b=…&t=…)
├── tur.html                360° sanal tur görüntüleyici (?b=…&t=…)
├── turlar/                 360° turların görüntüleri (Marzipano Tool çıktısı)
│   ├── a-1-4-7/            data.js + tiles/   (A Blok 3+1)
│   ├── b-1-3-5/            (B Blok 2+1)
│   ├── b-2-4-6/            (B Blok 3+1)
│   ├── c-1-3-5/            (C Blok 3+1)
│   ├── c-2-4-6/            (C Blok 2+1)
│   └── cc-1-2-3-4-5-6/     (Ç Blok 3+1)
├── css/style.css           Tasarım (renkler en üstte değişken olarak)
├── js/app.js               Sayfa mantığı. İçinde proje bilgisi YOKTUR.
├── content/                ← BİLGİLERİN TAMAMI BURADA
│   ├── site.json           Proje adı, slogan, yerleşim planı, planda tıklanacak alanlar
│   ├── tours.json          360° sanal tur bağlantıları
│   └── bloklar/
│       ├── a.json          A Blok daireleri, mahaller, m²
│       ├── b.json
│       ├── c.json
│       ├── cc.json         Ç Blok (dosya adında Ç yerine "cc" kullanılır)
│       └── d.json
├── assets/
│   ├── planlar/            Yerleşim planı, kat planları, daire planları
│   ├── bloklar/            Blok görselleri (render vb., isteğe bağlı)
│   └── yuklemeler/         Diğer görseller
├── admin/                  Yönetim paneli (Sveltia CMS)
│   ├── index.html
│   └── config.yml
├── a-blok/ … d-blok/       Kısa adres yönlendirmeleri
└── .nojekyll               GitHub Pages ayarı (silmeyin)
```

**Kısa paylaşım adresleri:** site adresinin sonuna `/a-blok/`, `/b-blok/`, `/c-blok/`, `/cc-blok/` (Ç), `/d-blok/`

---

## 2. 360° turlar

Turlar artık **sitenin içinde** çalışır. Müşteri daire sayfasındaki "360° Sanal Tur" butonuna basınca aynı sitede tam ekran bir görüntüleyici açılır:
oda listesi, odalar arası geçiş okları, daire planı paneli, otomatik döndürme, yakınlaştırma, tam ekran ve "Daire …" geri butonu.
Belirli bir odaya doğrudan link verilebilir: `tur.html?b=a&t=1-4-7#2-e-yatak-odasi-360`

| Blok | Daireler | Tip | Site içi klasör | Kaynak ZIP | Oda sayısı |
|---|---|---|---|---|---|
| A Blok | 1-4-7 | 3+1 | turlar/a-1-4-7 | a blok 3+1 14-7 daire.zip | 10 |
| B Blok | 1-3-5 | 2+1 | turlar/b-1-3-5 | b blok 2+1 1-3-5 daire.zip | 8 |
| B Blok | 2-4-6 | 3+1 | turlar/b-2-4-6 | b blok 3+1 2-4-6 daire.zip | 12 |
| C Blok | 1-3-5 | 3+1 | turlar/c-1-3-5 | c blok 3+1 1-3-5 daire.zip | 8 |
| C Blok | 2-4-6 | 2+1 | turlar/c-2-4-6 | c blok 2+1 2-4-6 daire.zip | 7 |
| Ç Blok | 1-2-3-4-5-6 | 3+1 | turlar/cc-1-2-3-4-5-6 | ç blok 3+1 1-2-3-4-5-6 daire.zip | 9 |
| D Blok | — | — | — | — | — |

Her eşleşme hem ZIP adına hem de turun kendi içindeki başlığa ("EFSANE A BLOK 3+1 DAİRE 1-4-7" vb.) göre yapıldı.
Eski tur adresleri `content/tours.json` içinde yedek olarak duruyor ama kullanılmıyor.

### Plandaki odaya tıklayınca tura girme
Blok sayfasında, daire sayfasında, tam ekran planda ve tur içindeki plan penceresinde odaya dokununca tur o odada açılır.
Alanlar `content/bloklar/<blok>.json` içindeki `"plan_odalari"` listesindedir:
`{ "ad": "Salon", "sahne": "0-salon-360", "alan": "10 12 40 38" }` — `alan`, görselin yüzdesi olarak **sol üst sağ alt** kenarlardır.
Daire planı görselini veya turu değiştirirseniz bu listeyi de güncelleyin. Balkonların 360° görüntüsü olmadığı için tıklanmaz.

### Yeni tur eklemek / turu değiştirmek
1. Marzipano Tool'dan turu ZIP olarak dışa aktarın.
2. ZIP'i açın. `app-files` içindeki **data.js** dosyasını ve **tiles** klasörünü `turlar/<blok>-<daireler>/` klasörüne kopyalayın (ör. `turlar/d-1-4-5-8-9-12/`). Turu değiştiriyorsanız eski klasörün içeriğini silip yenisini koyun.
3. `content/tours.json` içinde ilgili kaydın `"klasor"` değerini bu klasör yapın ve `"aktif": true` olduğundan emin olun.
4. Daire planında (`content/bloklar/<blok>.json`) `"tur"` alanı bu kaydın `"anahtar"` değerini göstermeli.
5. Değişikliği GitHub'a gönderin (bkz. Bölüm 4); site kendiliğinden güncellenir.

Tur dosyaları büyük olduğu için (her biri 25–40 MB) yönetim panelinden yüklenmez; dosya olarak eklenir.

---

## 3. İçerik nasıl güncellenir?

### Yol A — Yönetim paneli (önerilen)

**Bir kerelik: giriş anahtarı (token) oluşturma**
1. GitHub'a girin → sağ üst profil resmi → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Token name: `EFSANE panel` · Expiration: en uzun süreyi seçin (süre dolunca yenisini oluşturursunuz).
3. Repository access: **Only select repositories → efsane360**.
4. Permissions → Repository permissions → **Contents: Read and write**.
5. **Generate token** → çıkan `github_pat_…` ile başlayan anahtarı kopyalayıp güvenli bir yere kaydedin. (Kimseyle paylaşmayın; şifre gibidir.)

**Her güncellemede**
1. Site adresinin sonuna `/admin/` ekleyerek paneli açın (ör. `https://harunozdurmus4-beep.github.io/efsane360/admin/`).
2. **Sign In with Token** → anahtarı yapıştırın.
3. **Bloklar ve Daireler** bölümünde bloğu açın:
   - Daire numarası, tip, net / brüt / genel brüt alanlarını değiştirin.
   - **Mahal listesi**ndeki sıra plandaki 1, 2, 3… numaralarıyla aynı olmalıdır.
   - **Daire planı** ve **Kat planı** alanlarından yeni görsel yükleyebilirsiniz.
   - **Durum** "Hazırlanıyor" yapılırsa blok sitede "planlar hazırlanıyor" olarak görünür.
4. **Ayarlar → 360° Sanal Turlar**: turları açıp kapatabilir, adreslerini düzenleyebilirsiniz.
5. **Save** dediğinizde değişiklik GitHub'a kaydedilir ve yaklaşık **1–2 dakika** içinde sitede görünür.
   Panel düzenleme ekranında değişikliğinizi kaydetmeden önce kontrol edin; kaydedilen her değişiklik doğrudan yayına girer. Hata olursa aynı alanı düzeltip yeniden kaydetmeniz yeterlidir; GitHub her eski sürümü saklar.

### Yol B — Dosyaları elle düzenleme

- **m², mahal, daire numarası:** `content/bloklar/<blok>.json`
- **Tur ayarları:** `content/tours.json`
- **Plan görseli:** yeni görseli `assets/planlar/` içine **aynı dosya adıyla** koyun (ör. `a-1-4-7-daire.jpg`, `a-1-4-7-kat.jpg`). Farklı ad kullanırsanız JSON'daki `"daire_plani"` / `"kat_plani"` değerini de değiştirin.
- **Yerleşim planı:** `assets/planlar/yerlesim-plani.jpg`. Bloklar görselde başka yere düşerse `content/site.json` içindeki `"isaretler"` yüzde değerlerini düzeltin.
- Küçük bir dosyayı doğrudan GitHub sitesinde de düzenleyebilirsiniz: depoda dosyayı açın → kalem simgesi → değiştirin → **Commit changes**.

### Görsel önerileri
- Daire planları: en az **1600 px** uzun kenar, JPG. Kat planları: en az **800 px**. Yerleşim planı: en az **2000 px** genişlik.

---

## 4. Yayımlama (GitHub Pages)

Site, GitHub deposunun `main` dalından **GitHub Pages** ile otomatik yayımlanır. Depoya giren her değişiklik (panelden, GitHub sitesinden veya bilgisayardan) 1–2 dakika içinde siteye yansır. Yayın durumunu depoda **Actions** sekmesinden görebilirsiniz.

**Bilgisayardaki klasörden göndermek** (çok sayıda dosya ya da yeni tur eklerken):
- Ücretsiz **GitHub Desktop** (https://desktop.github.com) → File → Add local repository → `Desktop\EFSANE360` → değişiklikleri görün → **Commit to main** → **Push origin**.

---

## 5. Özel alan adı: efsane360.karatan.com.tr

**Mevcut durum (04.12.2026):** `karatan.com.tr` DNS'i **Metunic**'te. `efsane360` kaydı şu an eski bir Netlify tur sitesine (`sparkling-llama-7b742e.netlify.app`) gidiyor ve B Blok 2+1 turunu gösteriyor.

**Bağlama adımları** (yalnızca `efsane360` kaydı değişir; karatan.com.tr ana sitesine, www, MX ve diğer kayıtlara dokunulmaz):
1. Metunic panelinde **yalnızca** `efsane360` CNAME kaydının hedefini değiştirin:
   - Tür: `CNAME` · Ad/Host: `efsane360` · Hedef: `harunozdurmus4-beep.github.io`
2. GitHub deposunda **Settings → Pages → Custom domain** alanına `efsane360.karatan.com.tr` yazıp **Save** deyin. GitHub DNS'i kontrol eder.
3. Kontrol yeşil olunca **Enforce HTTPS** kutusunu işaretleyin (sertifika birkaç dakika ile birkaç saat içinde hazırlanır).
4. `https://efsane360.karatan.com.tr` adresinde yeni ana sayfa açılmalı.
5. İsterseniz eski Netlify sitesinden alan adını kaldırabilir veya siteyi silebilirsiniz; DNS değiştikten sonra artık kullanılmaz.
6. Alan adı bağlandıktan sonra `admin/config.yml` içindeki `site_url` ve `display_url` satırlarını `https://efsane360.karatan.com.tr/` yapın.

> Not: Bu adımlar henüz yapılmadı. DNS değişmeden özel alan adı çalışmaz.

---

## 6. Bilgisayarda önizleme

Sayfalar içerikleri `content/` klasöründen okuduğu için `index.html` dosyasına çift tıklamak çalışmaz. Önizleme için en kolayı değişikliği gönderip yayındaki siteye bakmaktır.
