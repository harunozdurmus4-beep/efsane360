# EFSANE 360 — Kullanım ve Yayımlama Kılavuzu

Bu klasör, EFSANE projesinin blok, daire planı ve 360° sanal tur sitesidir.
Statik bir sitedir: HTML, CSS ve JavaScript'ten oluşur. Veritabanı ya da ücretli bir servis gerektirmez.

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
├── admin/                  Yönetim paneli (Decap CMS)
│   ├── index.html
│   └── config.yml
└── netlify.toml            Netlify ayarları (kısa adresler: /a-blok, /b-blok …)
```

**Kısa paylaşım adresleri:** `efsane360.karatan.com.tr/a-blok`, `/b-blok`, `/c-blok`, `/cc-blok` (Ç), `/d-blok`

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
Eski Netlify tur adresleri `content/tours.json` içinde yedek olarak duruyor ama kullanılmıyor.

### Yeni tur eklemek / turu değiştirmek
1. Marzipano Tool'dan turu ZIP olarak dışa aktarın.
2. ZIP'i açın. `app-files` içindeki **data.js** dosyasını ve **tiles** klasörünü `turlar/<blok>-<daireler>/` klasörüne kopyalayın (ör. `turlar/d-1-4-5-8-9-12/`). Turu değiştiriyorsanız eski klasörün içeriğini silip yenisini koyun.
3. `content/tours.json` içinde ilgili kaydın `"klasor"` değerini bu klasör yapın ve `"aktif": true` olduğundan emin olun.
4. Daire planında (`content/bloklar/<blok>.json`) `"tur"` alanı bu kaydın `"anahtar"` değerini göstermeli.
5. Siteyi yeniden yayımlayın.

Tur dosyaları büyük olduğu için (her biri 25–40 MB) yönetim panelinden yüklenmez; dosya olarak eklenir.

---

## 3. İçerik nasıl güncellenir?

### Yol A — Yönetim paneli (önerilen, kurulum gerekir: bkz. Bölüm 5)

1. `https://efsane360.karatan.com.tr/admin` adresine gidin ve **GitHub ile giriş** yapın.
2. **Bloklar ve Daireler** bölümünde bloğu açın:
   - Daire numarası, tip, net, brüt ve genel brüt alanları değiştirin.
   - **Mahal listesi**ndeki sıra, plandaki 1, 2, 3… numaralarıyla aynı olmalıdır.
   - **Daire planı** ve **Kat planı** alanlarında yeni görsel yükleyebilirsiniz.
   - **Durum** alanını "Hazırlanıyor" yaparsanız blok sitede "planlar hazırlanıyor" olarak görünür.
3. **Ayarlar → 360° Sanal Turlar**: Tur adresini değiştirin veya yeni tur ekleyin. Sonra daire planının "360° sanal tur" alanından bu turu seçin.
4. **Kaydet** dediğinizde değişiklik **taslak** olur. Netlify birkaç dakika içinde taslağın **önizleme adresini** hazırlar; panelde "Önizlemeyi görüntüle" ile kontrol edin.
5. Durumu **Yayına hazır** yapıp **Yayımla**'ya basın. Yaklaşık 1 dakika içinde canlı sitede görünür.

### Yol B — Dosyaları elle düzenleme (panelsiz)

- **Tur bağlantısı değiştirmek:** `content/tours.json` dosyasında ilgili satırdaki `"url"` değerini değiştirin. Turu göstermek için `"aktif": true` yazın.
- **m², mahal veya daire numarası değiştirmek:** `content/bloklar/<blok>.json` dosyasında değeri değiştirin.
- **Plan görselini değiştirmek:** Yeni görseli `assets/planlar/` içine **aynı dosya adıyla** koyun. Örneğin A Blok daire planının adı `a-1-4-7-daire.jpg`, kat planının adı `a-1-4-7-kat.jpg`. Farklı bir ad kullanırsanız JSON'daki `"daire_plani"` ya da `"kat_plani"` değerini de güncelleyin.
- **Yerleşim planını değiştirmek:** `assets/planlar/yerlesim-plani.jpg` dosyasını değiştirin. Bloklar görselde başka bir yere düşerse `content/site.json` içindeki `"isaretler"` alanındaki yüzde değerlerini düzeltin (sol, üst, genişlik, yükseklik; görselin yüzdesi olarak).
- Dosyaları Not Defteri veya VS Code ile açabilirsiniz. Tırnak ve virgüllere dikkat edin.
- Değişiklikten sonra siteyi yeniden yayımlayın (bkz. Bölüm 4).

### Görsel önerileri
- Daire planları: en az **1600 px** uzun kenar, JPG (kalite %85). PNG de olur.
- Kat planları: en az **800 px** genişlik. Dairenin konumu planda vurgulanmış olmalı.
- Yerleşim planı: en az **2000 px** genişlik.

---

## 4. Netlify'da yayımlama

### Hızlı yol (sürükle-bırak, panel çalışmaz)
1. https://app.netlify.com → **Add new site → Deploy manually**
2. `EFSANE360` klasörünü (veya `EFSANE360-netlify.zip` dosyasını) sürükleyip bırakın. Yaklaşık 180 MB olduğundan yükleme internet hızınıza göre birkaç dakika sürebilir.
3. Sonraki güncellemelerde: site → **Deploys** → yeni ZIP'i sürükleyip bırakın.

### Kalıcı yol (GitHub + Netlify, panel çalışır)
1. https://github.com adresinde ücretsiz hesap açın (varsa geçin).
2. **New repository** → adı `efsane360` → Private veya Public → **Create**.
3. Site yaklaşık 8.000 dosya ve 180 MB olduğu için GitHub'ın web sayfasından yükleme yapılamaz (100 dosya sınırı). Ücretsiz **GitHub Desktop** programını kurun (https://desktop.github.com):
   **File → Clone repository** → `efsane360` → bilgisayarınızda bir klasör seçin → bu sitenin tüm dosyalarını o klasöre kopyalayın → **Commit to main** → **Push origin**.
4. Netlify → **Add new site → Import an existing project → GitHub** → `efsane360` deposunu seçin.
   - Build command: **boş bırakın**. Publish directory: `.`
   - **Deploy** deyin.
5. Bundan sonra panelde ya da GitHub'da yapılan her değişiklik Netlify'da otomatik yayımlanır.

---

## 5. Yönetim panelini açma (bir kerelik, ücretsiz)

**Neden gerekli?** Panel, değişiklikleri sitenin GitHub deposuna kaydeder; Netlify de oradan yeniden yayımlar. Giriş için GitHub hesabı kullanılır, Netlify bu girişi aracı olarak doğrular. Ücretli bir servis yoktur.

1. `admin/config.yml` dosyasında depo zaten ayarlı: `repo: harunozdurmus4-beep/efsane360`.
   GitHub'da depoyu tam olarak **efsane360** adıyla açın. Başka bir ad verirseniz bu satırı da değiştirin.
2. GitHub → sağ üst profil → **Settings → Developer settings → OAuth Apps → New OAuth App**
   - Application name: `EFSANE 360 Panel`
   - Homepage URL: `https://efsane360.karatan.com.tr`
   - Authorization callback URL: `https://api.netlify.com/auth/done`
   - **Register** → **Client ID**'yi kopyalayın → **Generate a new client secret** → Secret'ı kopyalayın.
3. Netlify → siteniz → **Site configuration → Access & security → OAuth → Install provider**
   - Provider: **GitHub**, Client ID ve Client Secret'ı yapıştırın → **Install**.
4. `https://efsane360.karatan.com.tr/admin` → **GitHub ile giriş**.
   - Panele yalnızca depoya yazma yetkisi olan GitHub hesapları girebilir. Başka bir çalışana yetki vermek için GitHub deposunda **Settings → Collaborators** bölümünden ekleyin.

---

## 6. Özel alan adı: efsane360.karatan.com.tr

**Mevcut durum (04.12.2026'da kontrol edildi):**
- `karatan.com.tr` alan adının DNS'i **Metunic** üzerinde (ns1/ns2.metunic.com.tr).
- `efsane360.karatan.com.tr` için zaten bir **CNAME** kaydı var: `sparkling-llama-7b742e.netlify.app`.
- Bu adres şu anda **B Blok 2+1 sanal turunu** gösteriyor. Yani alt alan adı daha önce bir tur sitesine bağlanmış.

**Yeni siteye taşıma adımları** (yalnızca efsane360 etkilenir; karatan.com.tr ana sitesine ve diğer kayıtlara dokunulmaz):
1. Netlify'da **sparkling-llama-7b742e** sitesini açın → **Domain management** → `efsane360.karatan.com.tr` → **Remove**.
   (B Blok 2+1 turu `efsanebblok21.netlify.app` adresinde yayında kalmaya devam eder.)
2. Yeni EFSANE 360 sitesinde → **Domain management → Add a domain** → `efsane360.karatan.com.tr` → **Verify / Add**.
3. Netlify size yeni sitenin adını gösterir (ör. `efsane-360.netlify.app`). Metunic panelinde **yalnızca** `efsane360` CNAME kaydının hedefini bu adla değiştirin:
   - Tür: `CNAME` · Ad/Host: `efsane360` · Hedef: `<yeni-site-adı>.netlify.app`
   - Başka hiçbir kaydı (A, MX, www vb.) değiştirmeyin ve silmeyin.
4. Birkaç dakika ile birkaç saat içinde Netlify **HTTPS sertifikasını** kendiliğinden kurar (Domain management → HTTPS bölümünde "Certificate" görünür).
5. Kontrol: `https://efsane360.karatan.com.tr` adresinde yeni ana sayfa açılmalı.

> Not: Bu adımları sizin yapmanız gerekiyor. Taşıma işlemi henüz yapılmadı.

---

## 7. Bilgisayarda önizleme

Sayfalar içerikleri `content/` klasöründen okuduğu için `index.html` dosyasına çift tıklamak çalışmaz (tarayıcılar buna izin vermez). Bilgisayarda görmek için:
- Bu klasörde bir komut penceresi açıp `npx serve .` yazın ve çıkan adresi açın, **veya**
- ZIP'i Netlify'a sürükleyip bırakın ve verilen geçici adresten bakın.
