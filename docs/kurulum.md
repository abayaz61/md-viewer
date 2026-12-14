# Kurulum ve Ekip İçi Dağıtım

Bu belge, MD Viewer'ın mağaza dışında, ekip içinde kurulmasını anlatır. Mağaza yayını
(Chrome Web Store, Edge Add-ons, Firefox AMO) ayrı bir iştir.

## Paketi hazırlama (geliştirici)

```bash
npm install
npm run package
```

Çıktı:

- `release/md-viewer-chromium-<sürüm>.zip`: Chrome, Edge, Brave, Opera, Vivaldi, Arc
- `release/md-viewer-firefox-<sürüm>.zip`: Firefox (imzalanması gerekir, aşağıya bakın)

### Sabit eklenti kimliği

`src/manifest.base.json` içindeki `key` alanı, eklentiye her makinede aynı kimliği verir
(`nneikjhnbgdlpdoalhkplibjkcdpbkjn`). Böylece ayarlar ve kurumsal kurulum politikaları
kimliğe güvenle bağlanabilir.

- Anahtar `npm run gen-key` ile bir kez üretildi.
- Özel anahtar yalnızca `keys/extension-key.pem` dosyasında durur. Bu dosya `.gitignore`
  içinde; repoya ve pakete **girmez**.
- Özel anahtar yalnızca `.crx` paketlemek veya mağazaya aynı kimlikle yüklemek için gerekir.
  Güvenli bir yerde (parola kasası vb.) yedeklenmelidir. Kaybolursa yeni anahtar yeni kimlik
  demektir.

## Chrome / Edge / Brave'e kurulum (kullanıcı)

1. Zip dosyasını kalıcı bir klasöre açın, örneğin `C:\Araclar\md-viewer`. Tarayıcı
   eklentiyi bu klasörden yükler; klasörü silmeyin ve taşımayın.
2. Eklentiler sayfasını açın:
   - Chrome / Brave: `chrome://extensions`
   - Edge: `edge://extensions`
3. **Geliştirici modu**nu açın (Chrome/Brave'de sağ üstte, Edge'de sol menüde).
4. **Paketlenmemiş öğe yükle** düğmesine basın ve 1. adımdaki klasörü seçin.
5. Eklentinin **Ayrıntılar** sayfasında **Dosya URL'lerine erişime izin ver** seçeneğini açın.
   Bu adım zorunludur; açılmazsa yerel `.md` dosyaları düz metin görünmeye devam eder.
6. Herhangi bir `.md` dosyasını tarayıcıya sürükleyin ya da `Ctrl+O` ile açın. Önceden açık
   `.md` sekmelerini yenileyin.

Kurulumdan sonra açılan karşılama sayfası 5. adımı hatırlatır. Araç çubuğundaki simgeye
tıklayınca açılan pencere de dosya erişiminin açık olup olmadığını gösterir.

**Güncelleme:** Yeni zip'i aynı klasöre açın (eski dosyaların üzerine yazın) ve eklentiler
sayfasında eklentinin **yeniden yükle** (↻) düğmesine basın. Ayarlar korunur.

> Chrome, mağaza dışından gelen `.crx` dosyalarının sürükle-bırak ile kurulmasını engeller.
> Ekip içinde "paketlenmemiş yükle" veya aşağıdaki kurumsal politika yolu kullanılır.

## Kurumsal zorunlu kurulum (BT ekibi, isteğe bağlı)

Grup İlkesi (GPO) ile tüm makinelere sessiz kurulum yapılabilir:

1. Özel anahtarla bir `.crx` paketleyin (`chrome://extensions` → **Uzantıyı paketle**,
   anahtar: `keys/extension-key.pem`).
2. `.crx` dosyasını ve bir `update.xml` dosyasını iç ağdaki bir HTTPS adresinde yayınlayın.
3. `ExtensionInstallForcelist` politikasına şu satırı ekleyin:
   `nneikjhnbgdlpdoalhkplibjkcdpbkjn;https://<iç-sunucu>/md-viewer/update.xml`
   Edge'de politika adı aynıdır, yolu Microsoft Edge şablonundadır.
4. Windows'ta mağaza dışı güncelleme adresi yalnızca etki alanına katılmış ya da
   yönetilen makinelerde kabul edilir.
5. Dosya erişimini politikayla açmak mümkün değildir. Kullanıcıların yukarıdaki 5. adımı bir kez
   yapması gerekir.

## Firefox

Firefox, normal sürümlerde yalnızca Mozilla tarafından imzalanmış eklentileri kalıcı kurar.

- **Deneme (geçici):** `about:debugging#/runtime/this-firefox` → **Geçici Eklenti Yükle** →
  zip'in içindeki `manifest.json`. Firefox kapanınca kaldırılır.
- **Kalıcı (liste dışı imza):** Ücretsiz bir AMO hesabıyla API anahtarı alın ve şu komutu
  çalıştırın:

  ```bash
  npx web-ext sign --channel=unlisted --source-dir dist/firefox --api-key <JWT issuer> --api-secret <JWT secret>
  ```

  Çıkan imzalı `.xpi` dosyası ekipte paylaşılır ve Firefox'a sürüklenerek kurulur. API
  anahtarlarını repoya veya komut geçmişine yazmayın; ortam değişkeninden verin.
- Firefox'ta yerel dosyalar için ayrı bir izin ayarı yoktur.
- Canlı yenileme Firefox'ta çalışmaz. Üst çubuktaki **Yenile** düğmesi veya `Shift+R`
  kullanılır.

## Web'deki .md dosyaları

Kurulumda yalnızca yerel dosyalar için izin istenir. Ayarlar sayfasında **Web'deki .md
dosyalarını da göster** açılırsa tarayıcı sitelere erişim izni ister. Bu izin verilirse düz
metin olarak sunulan `.md` sayfaları da (örn. `raw.githubusercontent.com`) görüntülenir.
HTML sayfalarına dokunulmaz.

## Sorun giderme

| Belirti | Çözüm |
|---|---|
| `.md` dosyası hâlâ düz metin | Eklenti ayrıntılarında "Dosya URL'lerine erişime izin ver" açık mı? Sekmeyi yenileyin. |
| Türkçe karakterler bozuk | Eklenti dosyayı UTF-8 olarak yeniden okur. Dosya UTF-8 değilse (ör. Windows-1254) UTF-8 olarak kaydedin. |
| Diyagram çizilmedi | Kırmızı kutudaki hata mesajı Mermaid sözdizimi hatasını gösterir. |
| Firefox dosyayı indirmeye çalışıyor | Firefox'un dosya türü ayarından kaynaklanır. `.md` için "Firefox'ta aç" seçeneğini kullanın. |
