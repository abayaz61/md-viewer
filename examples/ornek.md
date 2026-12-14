---
title: Demo
---
# MD Viewer Demo

Bu sayfa **tüm özellikleri** gösterir: `inline code`, [bağlantı](#tablolar), ~~üstü çizili~~.

> [!NOTE]
> Yerel dosya erişimi eklenti ayarlarından açılmalıdır.

> [!WARNING]
> Bu bir uyarı kutusudur.

## Kod

```ts
export async function render(src: string): Promise<string> {
  const html = md.render(src); // yorum
  return DOMPurify.sanitize(html);
}
```

## Tablolar

| Özellik | Durum | Not |
|---|:-:|---|
| İçerik haritası | ✅ | Sol panel |
| Tema | ✅ | Açık / Koyu / Sistem |

- [x] Görev tamam
- [ ] Görev bekliyor

## Diyagram

```mermaid
graph LR
  A[.md dosyası] --> B(İçerik betiği) --> C{Markdown mı?}
  C -->|Evet| D[Biçimli belge]
```

## Matematik

$$
f(x) = \sum_{n=0}^{\infty} \frac{f^{(n)}(a)}{n!}(x-a)^n
$$

Dipnot örneği[^1].

[^1]: Dipnot metni.
