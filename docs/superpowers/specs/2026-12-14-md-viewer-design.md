# MD Viewer — Tasarım

Tarih: 2026-12-14 · Durum: kullanıcı tarafından onaylandı

## 1. Amaç ve neden

Kullanıcı yerel diskteki `.md` dosyalarını tarayıcıda açtığında tüm tarayıcılar
düz metin gösteriyor. İstenen: Chrome, Edge, Brave başta olmak üzere mümkün olan
tüm tarayıcılarda çalışan, `.md` dosyasını açıldığı sekmede biçimlendirilmiş,
okunaklı bir belgeye çeviren profesyonel bir eklenti.

Başarı ölçütü: `file:///E:/…/README.md` açıldığında sayfa GitHub benzeri bir
belge olarak gelir; uzun README'de başlıklar arasında sol panelden gezilir;
tema ve okuma modu tek tıkla değişir; dosya kaydedilince sayfa okunan yeri
kaybetmeden güncellenir.

## 2. Hedefler

- Yerel (`file://`) ve uzak (`http(s)://…/x.md`, düz metin olarak sunulan)
  Markdown dosyalarını yerinde render etmek.
- **İçerik haritası** (kullanıcının "harita" ile kastettiği): sol panelde başlık
  ağacı; okunan bölüm vurgulanır; tıklayınca o başlığa kayar; panel daraltılır,
  durumu hatırlanır.
- **Tema:** Açık / Koyu / Sistem. Kod renklendirme ve Mermaid teması da uyar.
- **Okuma modu:** dar sütun, büyük yazı, panel gizli; yazı tipi (serif /
  sans), yazı boyutu, satır aralığı ve sütun genişliği ayarlanabilir.
- Üst çubuk: tema, okuma modu, içerik haritası aç/kapa, ham metni göster,
  yazdır / PDF, ayarlar.
- İçerik: GFM (tablo, üstü çizili, otomatik link, görev listesi), dipnot,
  GitHub uyarı kutuları (`> [!NOTE]` vb.), kod renklendirme + kopyala düğmesi,
  KaTeX matematik (`$…$`, `$$…$$`), Mermaid diyagramları, göreli yoldaki
  resimler/linkler, YAML front matter (gizlenir ya da tablo olarak gösterilir).
- Başlıklarda kalıcı bağlantı (#anchor), Türkçe karakterli başlıklar için
  doğru slug.
- Canlı yenileme: yerel dosya değişince otomatik yeniden render, kaydırma
  konumu korunur.
- Ayarlar `storage.sync` ile senkron; kullanıcı arayüzü Türkçe ve İngilizce
  (`_locales`).
- `file://` erişim izni kapalıyken açıklayıcı yönlendirme (popup/karşılama
  sayfasında durum + eklenti ayrıntı sayfasını açan düğme).

### Dağıtım (kullanıcı kararı: önce ekip içi, sonra mağazalar)

- **Faz 1 — ekip içi (bu iş):** manifestte sabit `key` ile kalıcı eklenti
  kimliği; `npm run package` ile `release/md-viewer-chromium-<sürüm>.zip`
  ve `…-firefox-<sürüm>.zip`; `docs/kurulum.md` rehberi (Chrome/Edge/Brave
  "paketlenmemiş yükle" + file:// iznini açma; isteğe bağlı kurumsal GPO ile
  zorunlu kurulum notu; Firefox için AMO "liste dışı" imzalama adımları —
  imzalamayı kullanıcı yapar). Özel anahtar (`*.pem`) repoya girmez,
  `.gitignore`'da.
- **Faz 2 — mağazalar (ayrı iş, sonra):** Chrome Web Store, Edge Add-ons,
  Firefox AMO metinleri, gizlilik politikası, ekran görüntüleri. Faz 1
  bunu kolaylaştıracak şekilde mağaza kurallarına uygun yazılır (uzak kod
  yok, en az izin, her izin gerekçelendirilebilir).

## 3. Hedef olmayanlar

- Markdown düzenleme / editör.
- Safari (macOS + Xcode gerektirir, bu ortamda yapılamaz).
- Bulut senkronu, hesap, analitik — hiçbir veri dışarı gönderilmez.
- Mağaza yayını bu işin parçası değil (Faz 2).
- Firefox otomatik e2e testi: Firefox paketi üretilir, birim testler ortak;
  Firefox geçici yükleme + elle kontrol ile doğrulanır.

## 4. Anti-hedefler (çalışsa bile başarısızlık sayılır)

- Normal HTML sayfalarını bozmak (ör. `github.com/…/README.md` blob sayfası).
  Yalnızca `document.contentType` `text/plain` / `text/markdown` /
  `text/x-markdown` olan ve gövdesi tek `<pre>` olan sayfalar render edilir.
- `.md` içindeki HTML/script'in çalışması (XSS). Tüm çıktı DOMPurify'dan geçer.
- Dış ağdan kaynak (CDN, font) yüklemek. Her şey paketin içinde.
- Büyük dosyada sekmeyi kilitlemek; Mermaid gibi ağır kütüphaneler yalnızca
  gerektiğinde yüklenir.

## 5. Kısıtlar

- Manifest V3. Chromium paketi Chrome/Edge/Brave/Opera/Vivaldi/Arc için tek.
- Firefox için ayrı manifest varyantı (`background.scripts`,
  `browser_specific_settings`). Firefox'un Windows'ta bazı `.md` dosyalarını
  indirmeye zorlaması tarayıcı kısıtıdır; belgede not edilir.
- `file://` erişimi kullanıcı tarafından eklenti ayrıntılarında elle açılır;
  programatik olarak açılamaz.
- Ortam: Windows 11, Node 26, npm 11. Yeni dosyalar UTF-8 BOM'suz, LF.
- Lokal test sunucusu gerekirse port 31000–49000 aralığında sabit (ör. 41793).

## 6. Yaklaşımlar

| Yaklaşım | Getiri | Maliyet / risk |
|---|---|---|
| **A) İçerik betiği sayfayı yerinde render eder (SEÇİLEN)** | URL değişmez, göreli resim/link yolları doğal çalışır, yer imi ve geçmiş bozulmaz | Sayfa DOM'u ile stil izolasyonu gerekir (sayfa boş `<pre>` olduğu için düşük risk) |
| B) `.md` sekmesini eklentinin `viewer.html?url=` sayfasına yönlendir | Tam kontrol, CSP'si bilinen sayfa | MV3'te eklenti sayfasından `file://` fetch edilemez; göreli yollar kırılır; URL değişir |
| C) Yerel dosyayı sürükle-bırak ile açan ayrı görüntüleyici sayfa | İzin gerektirmez | Kullanıcının istediği "dosyayı açınca görünsün" akışını karşılamaz |

A seçildi: kullanıcının asıl derdi (dosyayı açınca metin görmesi) doğrudan
çözülür; olgun Markdown görüntüleyici eklentileri de bu yolu izler.

Kütüphane seçimi (sürümler 2026-12-14'te npm'den doğrulandı, hiçbiri
deprecated değil):

| Paket | Sürüm | Lisans | Neden |
|---|---|---|---|
| markdown-it | 15.0.3 | MIT | CommonMark + GFM, eklenti ekosistemi |
| markdown-it-footnote | 4.0.0 | MIT | Dipnot |
| markdown-it-github-alerts | 1.0.1 | MIT | `> [!NOTE]` kutuları |
| @vscode/markdown-it-katex | 1.1.2 | MIT | Matematik |
| katex | 0.19.1 | MIT | Matematik render + fontlar |
| highlight.js | 11.12.0 | BSD-3-Clause | Kod renklendirme |
| mermaid | 12.4.1 | MIT | Diyagram (yalnızca gerektiğinde yüklenir) |
| dompurify | 3.5.1 | MPL-2.0 / Apache-2.0 | HTML temizleme |
| esbuild (dev) | 0.28.2 | MIT | Paketleme |
| vitest (dev) | 5.1.2 | MIT | Birim test |
| @playwright/test (dev) | 1.66.0 | Apache-2.0 | Uçtan uca test, ikon üretimi |

Bilinçli olarak alınmayanlar: `markdown-it-task-lists` (2022'den beri
güncellenmiyor; görev listesi ~30 satırla yazılır), `markdown-it-anchor`
(Türkçe slug için kendi slugger'ımız gerekir), `github-markdown-css` (tema ve
okuma modu ayarları için kendi CSS değişkenlerimiz daha esnek).

## 7. Mimari

```
src/
  manifest.base.json         ortak manifest; build chromium/firefox varyantı üretir
  background/sw.js           Mermaid/KaTeX'in isteğe bağlı enjeksiyonu, ilk kurulum, izin durumu
  content/
    detect.js                sayfa Markdown mı? (URL uzantısı + contentType + tek <pre>)
    main.js                  akış: metni al → render → arayüzü kur → canlı yenileme
    render.js                markdown-it kurulumu, front matter, DOMPurify (saf fonksiyon, test edilir)
    slug.js                  GitHub uyumlu, Türkçe karakter destekli slug (saf, test edilir)
    toc.js                   başlıklardan ağaç + kaydırma takibi (IntersectionObserver)
    toolbar.js               üst çubuk, tema, okuma modu, ham görünüm, yazdır
    mermaid-loader.js        ```mermaid blokları varsa SW'den mermaid enjekte ettirir
    live-reload.js           dosya değişimini algılayıp yeniden render, kaydırma koru
    settings.js              storage.sync okuma/yazma + varsayılanlar
  styles/                    viewer.css (CSS değişkenleri; light/dark/okuma), print.css
  popup/                     hızlı ayarlar + file:// izin durumu
  options/                   tam ayarlar sayfası
  _locales/tr, _locales/en
scripts/build.mjs            esbuild → dist/chromium, dist/firefox; zip üretimi
scripts/icons.mjs            SVG → 16/32/48/128 PNG (Playwright ile)
tests/unit                   vitest: render, slug, toc, detect
tests/e2e                    Playwright: eklenti yüklü Chromium, test sunucusu üzerinden .md
```

Tespit kuralları: içerik betiği `file:///*` ve `http(s)://*/*` için
`include_globs` ile `*.md, *.markdown, *.mdown, *.mkd, *.mkdn` uzantılarına
eşlenir, `run_at: document_end`. Render şartı: contentType düz metin/markdown
ve `body` tek `<pre>`.

Canlı yenileme: yalnızca `file://` için, sekme görünürken ~1 sn aralıkla
dosyayı yeniden okuyup içerik değiştiyse yeniden render eder (kaydırma
konumu başlık bazında korunur). Okuma yöntemi (içerik betiğinden XHR/fetch)
Chromium'da kısıtlı olabileceği için ilk iş bir denemeyle doğrulanır.
Okunamıyorsa geri dönüş: otomatik yenileme yerine üst çubukta "Yenile"
düğmesi + kısayol; sayfa yeniden yüklenir, kaydırma konumu
`sessionStorage` ile geri getirilir. Bu durumda sınır README'ye yazılır.

## 8. Kullanıcının verdiği kararlar

- Kapsam ve özellikler bölüm 2'deki gibi (taslak onaylandı).
- "Harita" = başlıklar arası gezinme için içerik haritası (sol panel).

## 9. Kurucuya bırakılanlar (benim çağrılarım)

- Eklenti adı: **MD Viewer** (kullanıcı kararı, 2026-12-14; marka adı kullanılmaz).
- Varsayılanlar: tema Sistem, içerik haritası açık, okuma modu kapalı,
  front matter gizli, canlı yenileme açık.
- **Belge içindeki dış resimler** (rozetler, `https://…png`): varsayılan
  olarak yüklenir (GitHub davranışı); ayarlarda "Dış resimleri engelle"
  seçeneği vardır. "Veri dışarı gönderilmez" eklentinin kendisi içindir.
- **Uzak `http(s)` .md desteği isteğe bağlı izinle:** kurulumda yalnızca
  `file://` eşlenir (tüm siteler uyarısı çıkmaz). Ayarlarda "Web'deki .md
  dosyalarını da göster" açılınca `optional_host_permissions` istenir ve
  içerik betiği `scripting.registerContentScripts` ile dinamik kaydedilir.
- **Performans çıtası** (2026-12-14 ölçümle revize edildi): ~1 MB belge
  1,5 sn altında (ölçülen 0,7 MB → 0,6 sn), 5 MB belge açılır ve kullanılabilir kalır
  (bu makinede 4–6 sn; e2e süre kaydeder, sınır koymaz); tüm çıktı yine DOMPurify'dan geçer. 300 bin karakter
  üzerindeki belgeler bloklara bölünür ve ekran dışı bloklar
  `content-visibility: auto` ile yerleşim dışı tutulur. Canlı yenileme metin
  değişmediyse render etmez. Mermaid ve KaTeX CSS'i yalnızca gerektiğinde
  yüklenir.
- Klavye kısayolları: sayfa tamamen bizim olduğu için tek tuş (`t` tema,
  `r` okuma modu, `o` harita, `u` ham metin, `?` yardım); yazı alanında veya
  değiştirici tuşla basıldığında devre dışı.
- Görsel dil: sade, GitHub'a yakın tipografi; sistem yazı tipleri.
