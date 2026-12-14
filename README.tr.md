<div align="center">

<img src="src/icons/icon-128.png" width="96" height="96" alt="MD Viewer simgesi">

# MD Viewer

**`.md` dosyasını tarayıcıda açtığınızda düz metin yerine okunaklı bir belge görün.**

İçerik haritası, açık/koyu tema, okuma modu, matematik, diyagramlar ve canlı yenileme.<br>
Chrome, Edge, Brave ve tüm Chromium tabanlı tarayıcılar ile Firefox için.

![Manifest V3](https://img.shields.io/badge/Manifest-V3-1f6feb)
![Chrome | Edge | Brave](https://img.shields.io/badge/Chrome%20%7C%20Edge%20%7C%20Brave-destekleniyor-2ea44f)
![Firefox](https://img.shields.io/badge/Firefox-128%2B-ff7139)
![Veri toplama yok](https://img.shields.io/badge/toplanan%20veri-yok-555)
[![Lisans: MIT](https://img.shields.io/badge/lisans-MIT-blue)](LICENSE)

[English](README.md) · **Türkçe**

</div>

![Açık temada içerik haritasıyla bir belge](docs/images/light.png)

## Neden

Tarayıcılar yerel Markdown dosyalarını düz metin olarak gösterir. MD Viewer bu metni aynı
sekmede okunaklı bir sayfaya çevirir. Adres değişmediği için göreli resimler ve bağlantılar
çalışmaya devam eder; yer imleri ve geçmiş bozulmaz.

## Özellikler

| | |
|---|---|
| 🧭 **İçerik haritası** | Başlıklar sol panelde ağaç olarak listelenir. Okuduğunuz bölüm vurgulanır, bir başlığa tıklayınca oraya gidilir. Dar pencerelerde panel kayarak açılır. |
| 🌗 **Tema** | Sistem, açık ve koyu. Kod renklendirmesi ve diyagramlar da temaya uyar. |
| 📖 **Okuma modu** | Dar bir sütun ve biraz daha büyük yazı; içerik haritası gizlenir. Aşağı kaydırınca araç çubuğu çekilir. Yazı tipi (düz/tırnaklı), boyut, satır aralığı ve sütun genişliği ayarlanabilir. |
| ✍️ **GitHub tarzı Markdown** | Tablolar, görev listeleri, üstü çizili metin, otomatik bağlantılar, dipnotlar ve uyarı kutuları (`> [!NOTE]`, `> [!WARNING]` …). |
| 🧮 **Matematik** | `$satır içi$` ve `$$blok$$` formüller KaTeX ile gösterilir. Hatalı bir formül yerinde işaretlenir, sayfayı bozmaz. |
| 📊 **Diyagramlar** | Mermaid akış şemaları, sıralama diyagramları ve diğerleri. Diyagram kütüphanesi yalnızca diyagram içeren belgelerde yüklenir. |
| 💻 **Kod** | Yaygın diller için sözdizimi renklendirme ve her blokta kopyalama düğmesi. |
| 🔄 **Canlı yenileme** | Dosyayı editörde kaydettiğinizde sayfa, okuduğunuz yer korunarak güncellenir. |
| 🔗 **Kalıcı bağlantılar** | Başlık bağlantıları Türkçe karakterler dahil GitHub ile aynıdır (`#kurulum-ve-çalıştırma`). |
| 🖨️ **Yazdır / PDF** | Hangi tema seçili olursa olsun temiz, açık renkli çıktı. |
| 🔒 **Varsayılan olarak güvenli** | Belgedeki HTML temizlenir; `.md` içindeki script hiçbir zaman çalışmaz. İsteğe bağlı olarak dış resimler "Resmi yükle" düğmesinin arkasında bekletilir. |
| 🌍 **İki dil** | Arayüz, tarayıcınızın diline göre Türkçe ya da İngilizce açılır. |

<table>
  <tr>
    <td width="50%"><img src="docs/images/dark.png" alt="Koyu tema ve Mermaid diyagramı"></td>
    <td width="50%"><img src="docs/images/reading.png" alt="Okuma modunda formül ve diyagram"></td>
  </tr>
  <tr>
    <td align="center"><sub>Koyu tema</sub></td>
    <td align="center"><sub>Okuma modu</sub></td>
  </tr>
</table>

## Kurulum

> [!IMPORTANT]
> Tarayıcılar, siz **bir kez** izin verene kadar eklentilerin yerel dosyaları okumasına izin vermez.
> Eklenti bunu hatırlatır ve ilgili ayarı açan bir düğme gösterir.

### Chrome, Edge, Brave, Opera, Vivaldi

1. [Releases](../../releases) sayfasından `md-viewer-chromium-<sürüm>.zip` dosyasını
   indirin ve silmeyeceğiniz bir klasöre çıkarın.
2. `chrome://extensions` (Edge'de `edge://extensions`) sayfasını açın ve **Geliştirici modu**nu
   etkinleştirin.
3. **Paketlenmemiş öğe yükle** düğmesine basıp çıkardığınız klasörü seçin.
4. Eklentinin **Ayrıntılar** sayfasında **Dosya URL'lerine erişime izin ver** seçeneğini açın.
5. Herhangi bir `.md` dosyasını tarayıcıya sürükleyin ya da <kbd>Ctrl</kbd>+<kbd>O</kbd> ile açın.

### Firefox

Firefox, kalıcı olarak yalnızca imzalı eklentileri kurar. Hızlıca denemek için
`about:debugging#/runtime/this-firefox` sayfasında **Geçici Eklenti Yükle**'ye basın ve Firefox
zip'inin içindeki `manifest.json` dosyasını seçin. Kalıcı kullanım için imzalama adımları:
[docs/kurulum.md](docs/kurulum.md#firefox).

Ekip genelinde kurulum (sabit eklenti kimliği, kurumsal ilke) [docs/kurulum.md](docs/kurulum.md)
belgesinde anlatılıyor.

## Kullanım

`.md`, `.markdown`, `.mdown`, `.mkd` ya da `.mkdn` uzantılı bir dosya açın. Görünümü üstteki araç
çubuğu ve şu tuşlar yönetir:

| Tuş | İşlev |
|:-:|---|
| <kbd>t</kbd> | Temayı değiştir: Sistem → Açık → Koyu |
| <kbd>r</kbd> | Okuma modunu aç/kapat |
| <kbd>o</kbd> | İçerik haritasını göster/gizle |
| <kbd>u</kbd> | Ham Markdown metnini göster |
| <kbd>?</kbd> | Kısayolları listele |
| <kbd>Esc</kbd> | Panelleri kapat |
| <kbd>Shift</kbd>+<kbd>R</kbd> | Dosyayı yenile (yalnızca canlı yenilemenin çalışmadığı yerlerde, örn. Firefox) |

Bir alana yazı yazarken ya da <kbd>Ctrl</kbd>, <kbd>Alt</kbd>, <kbd>⌘</kbd> basılıyken kısayollar
devre dışıdır.

Ayarlar araç çubuğu simgesinin açtığı pencerede ve ayarlar sayfasındadır. Tarayıcı hesabınız
üzerinden tarayıcılarınız arasında eşitlenir.

<details>
<summary>Ayarlar sayfası</summary>

![Ayarlar sayfası](docs/images/options.png)

</details>

### Web'deki Markdown dosyaları

Kurulumda yalnızca yerel dosyalar için izin istenir. Web'de düz metin olarak sunulan `.md`
dosyalarını da (örneğin `raw.githubusercontent.com`) görüntülemek için ayarlar sayfasında
**Web'deki .md dosyalarını da göster** seçeneğini açın; tarayıcı sitelere erişim izni ister.
GitHub depo sayfası gibi normal HTML sayfaları hiçbir zaman değiştirilmez.

## Gizlilik

MD Viewer tamamen tarayıcınızda çalışır. Analitik, uzaktan yüklenen kod ya da sunucu
yoktur; hiçbir yere veri gönderilmez. Kullandığı tüm kütüphaneler eklentinin içinde gelir.

## Tarayıcı desteği

| Tarayıcı | Durum |
|---|---|
| Chrome, Edge, Brave | ✅ Test edildi (Chromium'da otomatik test takımı, Edge ve Brave'de duman testi) |
| Opera, Vivaldi, Arc | ✅ Aynı Chromium paketi |
| Firefox 128+ | ⚠️ Paket derleniyor ve `web-ext lint` denetiminden geçiyor; gerçek Firefox'ta henüz denenmedi. Canlı yenilemenin yerine yenileme düğmesi var. |
| Safari | ❌ Desteklenmiyor (macOS'ta ayrı derleme gerektirir) |

## Geliştirme

Gereksinimler: Node.js 22 veya üstü ve npm.

```bash
npm install
npx playwright install chromium   # bir kez, uçtan uca testler için

npm run build      # dist/chromium ve dist/firefox
npm test           # birim testleri (Vitest)
npm run e2e        # eklenti yüklü Chromium'da uçtan uca testler (Playwright)
npm run package    # release/md-viewer-{chromium,firefox}-<sürüm>.zip
```

Bir değişikliği denemek için `npm run build` çalıştırın ve `dist/chromium` klasörünü
**Paketlenmemiş öğe yükle** ile yükleyin. Her derlemeden sonra `chrome://extensions` sayfasında
**Yeniden yükle**'ye basın.

`npm run e2e`, `http://localhost:41793` adresini de eşleyen bir test derlemesi üretir. Böylece düz
metin ve HTML sayfaları yerel bir test sunucusundan sunulabilir. Testleri küçültülmüş üretim
derlemesine karşı çalıştırmak için `MDV_DIST=chromium npx playwright test` kullanın; bu yalnızca
`file://` senaryolarını kapsar.

### Nasıl çalışır

1. İçerik betiği `.md` adreslerinde çalışır. Sayfa gerçekten ham bir metin dosyası değilse hiçbir
   şey yapmaz: içerik türü `text/plain` ya da `text/markdown` olmalı ve sayfa gövdesinde tek bir
   `<pre>` bulunmalıdır.
2. Metin markdown-it ve eklentileriyle ayrıştırılır, DOMPurify ile temizlenir. Ardından görüntüleyici
   sayfanın yerine kurulur.
3. Tarayıcı karakter kodlamasını yanlış tahmin ettiyse service worker dosyanın ham baytlarını
   yeniden okur ve UTF-8 olarak çözer. Canlı yenileme de dosyayı aynı yolla düzenli aralıklarla okur.
4. 300 bin karakterden büyük belgeler `content-visibility: auto` ile bloklara bölünür; ekran
   dışındaki içerik işlem maliyeti getirmez. ~1 MB'lık bir dosya bir saniyenin altında açılır.

### Proje yapısı

```
src/
├─ manifest.base.json   ortak manifest; derleme Chromium ve Firefox varyantlarını bundan üretir
├─ content/             içerik betiği: tespit, render, görüntüleyici arayüzü, canlı yenileme
├─ background/sw.js     service worker: yerel dosya okuma, karşılama sayfası, isteğe bağlı web erişimi
├─ shared/              ayarlar, sabitler, izinler, sayfa çevirisi
├─ popup/  options/     araç çubuğu penceresi ve ayarlar sayfası
├─ styles/              görüntüleyici, yazdırma ve ayarlar arayüzü stilleri
└─ _locales/            İngilizce ve Türkçe metinler
scripts/                derleme, paketleme, ikonlar, imzalama anahtarı
tests/unit  tests/e2e   Vitest ve Playwright test takımları
examples/               görüntüleyiciyi denemek için örnek belgeler
```

## Bilinen sınırlar

- Chromium tarayıcılarında dosya URL'lerine erişim izni bir kez elle açılmalıdır. Hiçbir eklenti
  bunu kendisi açamaz; kurumsal ilke de açamaz.
- Firefox bazı `.md` dosyalarını görüntülemek yerine indirmeyi önerebilir. Bu, eklentinin değil
  Firefox'un dosya türü ayarının davranışıdır.
- Mermaid büyük bir kütüphanedir (paketten çıkmış hâliyle ~5 MB); bu yüzden bir belgedeki ilk
  diyagramın görünmesi kısa bir süre alır.

## Lisans

[MIT](LICENSE) © 2026 Abdullah AYAZ

## Teşekkürler

[markdown-it](https://github.com/markdown-it/markdown-it) ve eklentileri,
[DOMPurify](https://github.com/cure53/DOMPurify), [highlight.js](https://highlightjs.org/),
[KaTeX](https://katex.org/) ve [Mermaid](https://mermaid.js.org/) üzerine kurulmuştur.

| Kütüphane | Lisans |
|---|---|
| markdown-it, markdown-it-footnote, markdown-it-github-alerts, @vscode/markdown-it-katex | MIT |
| KaTeX, Mermaid | MIT |
| highlight.js | BSD-3-Clause |
| DOMPurify | MPL-2.0 veya Apache-2.0 |

Paketlenen koda ait lisans bildirimleri derleme çıktısının yanına (`*.LEGAL.txt`) yazılır.
