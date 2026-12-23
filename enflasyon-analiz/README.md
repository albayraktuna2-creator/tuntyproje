# Türkiye Enflasyon Analiz ve Tahmin Sistemi

Aylık ve yıllık TÜFE grafikleri, yıl karşılaştırma, ekonomik göstergeler ve 12 aylık makine öğrenmesi tahmini.

## Çalıştırma
`index.html` tek başına çalışır (Chart.js ve yazı tipleri için internet gerekir). `index.html` elle düzenlenmez; `template.html`, `style.css`, `app.js` değiştirilip `python build.py` çalıştırılır.

Veriyi veya modeli güncellemek için:

    pip install -r requirements.txt
    python build.py

## Yayınlama (GitHub Pages)
Dosyaları deponun köküne yükleyin, ardından Settings → Pages → Deploy from a branch → main / root.

## Yöntem
Ridge regresyon, rastgele orman ve basit ortalama, son 24 ayda ileriye yürüyen testle karşılaştırılır; MAE değeri en düşük olan kullanılır. Girdiler: gecikmeli aylık enflasyon ve ay bilgisi.

## Veri
- `data/Enflasyon_verileri1.xlsx`: proje veri seti (kaynaklar "Notlar" sayfasında).
- `data/aylik_tufe.csv`: aylık TÜFE, TCMB "Tüketici Fiyatları" tablosu (TÜİK verisi).

## Sınırlamalar
Model döviz, faiz ve politika şoklarını öngöremez. Sonuçlar yatırım tavsiyesi değildir.
