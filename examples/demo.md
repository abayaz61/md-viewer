---
title: MD Viewer demo
---
# MD Viewer

Open any `.md` file in your browser and read it like a **real document** — with an outline, themes and a reading mode. Links, [anchors](#tables) and ~~plain text~~ just work.

> [!TIP]
> Press <kbd>t</kbd> to switch themes, <kbd>r</kbd> for reading mode and <kbd>o</kbd> to toggle the outline.

> [!WARNING]
> Browsers block local files until you allow it once in the extension details.

## Code

```ts
export async function render(source: string): Promise<DocumentFragment> {
  const html = markdown.render(source); // GitHub-flavoured Markdown
  return DOMPurify.sanitize(html, { RETURN_DOM_FRAGMENT: true });
}
```

## Tables

| Feature | Status | Notes |
|---|:-:|---|
| Outline sidebar | ✅ | Follows the section you are reading |
| Themes | ✅ | System, light and dark |
| Live reload | ✅ | Keeps your scroll position |

- [x] Render local files
- [x] Light and dark themes
- [ ] Your next idea

## Diagrams

```mermaid
graph LR
  A[README.md] --> B(Content script) --> C{Plain-text Markdown?}
  C -->|Yes| D[Rendered document]
  C -->|No| E[Page left untouched]
```

## Math

The Taylor series of $f$ around $a$:

$$
f(x) = \sum_{n=0}^{\infty} \frac{f^{(n)}(a)}{n!}(x-a)^n
$$

## Footnotes

Everything runs locally in your browser.[^1]

[^1]: No data ever leaves your machine.
