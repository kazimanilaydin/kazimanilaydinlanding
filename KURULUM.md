# Kurulum

## github.io sitesi

Site statiktir; GitHub Pages dosyaları doğrudan branch'ten yayınlar.

1. Repo kökündeki dosyaları **`kazimanilaydin/kazimanilaydin.github.io`** reposuna koy.
2. GitHub'da **Settings → Pages → Build and deployment → Source: Deploy from a branch** seç,
   branch olarak `master` (ya da `main`) ve klasör olarak `/ (root)` seç.
3. Birkaç dakika içinde site `kazimanilaydin.github.io` adresinde açılır.

### Yerelde deneme

```bash
npm run serve        # http://localhost:8080
```

### Testler

```bash
npm install && npx playwright install chromium
npm test
```

## Özelleştirme

| Ne | Nerede |
| --- | --- |
| Metinler, tablo, notlar, linkler | `index.html` |
| Renkler | `css/style.css` → `:root` |
| Fontlar | `tools/build-fonts.py` |

Metni değiştirdikten sonra `test/site.test.mjs` içindeki `SHEET` listesini de güncelle.

## Kaynaklar ve lisanslar

- Barlow Condensed, DM Mono ve Caveat fontları, SIL OFL 1.1: `fonts/LICENSE-*.txt`
