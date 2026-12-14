# Diyagramlar

```mermaid
graph TD
  A[Başla] --> B{Karar}
  B -->|Evet| C[Bitir]
  B -->|Hayır| A
```

## Bozuk diyagram

```mermaid
graph TD
  A -->
  this is not valid ((((
```

## İkinci diyagram

```mermaid
sequenceDiagram
  Kullanıcı->>Eklenti: .md aç
  Eklenti-->>Kullanıcı: Biçimli belge
```
