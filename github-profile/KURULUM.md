# Profil sayfası kurulumu

Bu klasör, `kazimanilaydin` GitHub profilinin README'sini üretir: bir teknik resim paftası
(blueprint) olarak çizilmiş, kendini çizen animasyonlu bir SVG ve altında üç tıklanabilir sekme.
Sayfa tamamen statiktir; workflow, token ya da API çağrısı yoktur.

GitHub profil sayfası yalnızca **`kazimanilaydin/kazimanilaydin`** reposundaki `README.md`'yi
gösterir; bu yüzden çıktının o repoya taşınması gerekir.

## Profil reposuna kopyala

`kazimanilaydin/kazimanilaydin` reposunun köküne, eski README'nin yerine şunları koy:

```
README.md
assets/sheet.svg
assets/ref-linkedin.svg
assets/ref-medium.svg
assets/ref-website.svg
```

Başka dosya gerekmez: fontlar SVG'lerin içine gömülüdür. `scripts/`, `test/` ve
`assets/fonts/` yalnızca çıktıyı yeniden üretmek içindir ve burada kalabilir.

## İçeriği değiştirme

Paftadaki bütün metinler `scripts/lib/content.mjs` dosyasındadır: isim, roller, kurşun kalem
notları, süreç adımları, malzeme listesi, genel notlar, başlık bloğu ve referanslar.

```bash
npm install
npm test
npm run build     # README.md ve assets/*.svg dosyalarını yeniden yazar
```

- Fazla içerik önce görünümler arasındaki boşluğu kullanır; pafta ancak boşluk bitince uzar.
- Malzeme listesindeki uzun satırlar hücre içinde alt satıra geçer.
- Yerine sığmayan bir metin (çok uzun bir isim, başlık, referans etiketi ya da not) derlemeyi
  durdurur ve hangi metnin sığmadığını söyler.
- Gömülü fontlarda bulunmayan bir karakter de derlemeyi durdurur. Karakter kümesini
  genişletmek için `scripts/build-fonts.py` dosyasına bak.

## Nasıl çalışıyor?

GitHub README'leri JavaScript ve stil çalıştırmaz; görseller de dışarıdan hiçbir şey
yükleyemez. Bu yüzden:

- **`assets/sheet.svg`** paftanın tamamıdır. Açıldığında kendini çizer, sonra süreç döngüsünde
  bir jeton dolaşmaya devam eder. Animasyon çalışmasa bile bitmiş çizim görünür.
- **`assets/ref-*.svg`** paftanın altındaki sekmelerdir. Bir görselin içindeki yazılar link
  olamadığı için her referans ayrı, tıklanabilir bir görseldir. Paftanın kendisi siteye gider.
- **Fontlar** (Barlow Condensed, DM Mono, Caveat; SIL OFL 1.1) yalnızca gereken karakterlere
  indirilip SVG'lerin içine gömülür. Lisanslar `assets/fonts/` klasöründedir.
- İşletim sisteminde "hareketi azalt" seçiliyse animasyonlar durur.
