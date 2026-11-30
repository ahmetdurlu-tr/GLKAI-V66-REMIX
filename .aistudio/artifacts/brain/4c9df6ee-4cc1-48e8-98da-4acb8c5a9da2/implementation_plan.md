# GLK●AI — DÜZELTME 01: Çerçeveyle Bütünleşik Modern Dijital Arayüz Mimarisi ve PWA Planı

Geri bildiriminizle hedeflediğiniz özgün çizgi tamamen netleşti: standart, yüzen kutucuklu sıradan bir arayüz yerine **tüm butonları, başlıkları, ayraçları ve veri giriş rayları çerçeve gövdesine tek parça kenetlenen, modern, zarif, dijital ve yaşlı dostu** bütüncül bir tasarım dili oluşturuldu.

---

## 1. Tüm Modüllerde Çerçeveyle Bütünleşik Kart, Liste ve Buton Mimarisi (Bölüm A)

![GLK●AI Çerçeveyle Bütünleşik Modül ve Buton Mimarisi](/src/assets/images/glkai_digital_cockpit_modules_v2_1795813085871.jpg)

---

## 2. Çerçeveyle Bütünleşik, Yaşlı Dostu ve %100 Uygulamaya Özel Veri Giriş Mimarisi

![GLK●AI Çerçeveyle Bütünleşik Dijital Veri Giriş Mimarisi](/src/assets/images/glkai_digital_cockpit_inputs_1795813056574.jpg)

---

## 3. Özgün Tasarım İmzasının 5 Temel İlkesi

```
┌──────────────────────────────────────────────────────────┐ ← 1.5 px modül rengi gövde çerçevesi
│▌ BAŞLIK SEKMESİ (#C2410C) ╲                   ╱ + EKLE   │ ← Üst köşelere sıfır boşlukla kenetli
├══════════════════════════════════════════════════════════┤ ← Kenardan kenara #C2410C lazer ayraç
│                                                          │
│  [  −  │          128  mmHg          │  +  ]             │ ← Tek parça dijital ray (yüzen kutu yok)
│  ──────────────────────────────────────────────────────  │ ← 1 px ince mimari bölme çizgisi
│  Satır 2 · Soru / Kayıt                  [ Evet │ Hayır ]│ ← Bütünleşik bölmeli seçim çubuğu
│                                                          │
├───────────────────────────┬──────────────────────────────┤ ← Tam genişlik alt kenet çizgisi
│         × İPTAL           │          ✓ UYGULA            │ ← Çerçeveye gömülü 54 px alt iskele
└───────────────────────────┴──────────────────────────────┘
```

1. **Çerçeveye Kenetli Üst Başlık ve `+ EKLE` Kanadı:**
   - Sol üst köşede çerçeveyle tek parça birleşen eğimli **`#C2410C` portakal başlık sekmesi** ve hemen altında kenardan kenara uzanan ince portakal ayırıcı çizgi.
   - Liste ve modül kartlarında sağ üst köşeye sıfır boşlukla kenetlenen **`+ EKLE` kanadı** (veya pencerelerde üst-sağ `×` kapatma yuvası) — havada duran, sonradan yapıştırılmış gibi görünen hiçbir `+ Ekle` butonu kalmaz.
2. **Kenardan Kenara Bütünleşik Alt İşlem İskelesi (`× İPTAL │ ✓ UYGULA / KAYDET / SİL`):**
   - Form, veri girişi ve onay pencerelerinin tamamında `İptal / Vazgeç` ve `Uygula / Kaydet / Sil` butonları yüzen kutular olarak değil, **kartın alt kenarına `0 px` boşlukla kenetli, `54 px` yüksekliğinde tek parça bölünmüş alt bant** olarak tasarlanır.
   - Su Takibi gibi hızlı ekleme kartlarında `+ 200 ml │ + 250 ml │ + 500 ml` butonları da aynı şekilde alt kenara kenetli tek parça bant olarak bütünleşir.
3. **Sıfır Yüzen Kutu — Tek Parça Dijital Raylar ve Tuş Matrisi:**
   - **Değer Girişi:** Cihaz klavyesi açılmadan, tek çerçeve içinde ince 1 px bölmeli `3×4` uygulama içi dijital tuş matrisi (`1–9 / , 0 ⌫`) ve üstte uçları kenetli `[ − │ 128 mmHg │ + ]` gösterge rayı.
   - **Tarih Seç:** Sıkışık 35’li takvim yerine tek parça `Bugün │ Dün` bölmesi ve altında `54 px` dokunma alanlı **Gün / Ay / Yıl** dijital rayları (`[ ‹ │ 25 │ › ]`); uzak yıl için sayıya dokununca uygulama içi tuş matrisi açılır; Profil geçmişindeki hassasiyet modları korunur.
   - **Saat & Süre Seç:** `08 : 25 │ Şimdi` veya `15 dk │ 30 dk │ 45 dk │ 60 dk` bütünleşik bölmesi + **Saat** ve **Dakika** dijital rayları (`[ − │ 08 │ + ]`) + `00 │ 15 │ 30 │ 45` çeyrek saat şeridi.
   - **Seçim Listeleri:** Cihazın sistem listesi yerine tüm uygulamada aynı çerçeve-bütünleşik, büyük satırlı (`≥48 px`), portakal ayraçlı uygulama içi seçim penceresi.
4. **Merkezi Modül Renk Kimliği & Açık / Koyu Tema Simetrisi:**
   - Aynı mimari geometri tüm modüllerde ortak CSS değişkenleriyle yönetilir; yalnızca dış çerçeve, sol simge ve aktif ray parıltısı her modülün kendi rengini taşır (Kan Şekeri turkuaz, Tansiyon gül, Su camgöbeği, Beslenme sıcak turuncu, Aktivite altın sarı, Vitamin/İlaç mor, Uyku çivit, Kilo/Bel koyu altın, Belirti kehribar).
   - Açık temada porselen beyaz yüzey ve yüksek kontrastlı koyu mürekkep ile birebir aynı bütünleşik çerçeve ve kenetli buton geometrisi uygulanır.
5. **Tüm Uygulama Kapsamı ve Okunabilirlik:**
   - Ana Sayfa, Kan Şekeri, Tansiyon, Beslenme, Yemek/Mutfak Listeleri, Su, Aktivite, Vitamin/İlaç, Uyku, Kilo/Bel, Belirtiler, Hatırlatıcılar, Kayıtlar, Grafikler, Raporlar, Profilim, Temel Bilgiler, Ayarlar, İlk Kullanım Sihirbazı, Kullanım Rehberi ve tüm onay/seçim pencereleri bu tek tasarım diline bağlanır.
   - Metinler üç nokta ile gizlenmez; TR ve EN ekranlarda okunabilirlik ve kontrollü satır kırılması korunur.

---

## 4. PWA Güncelleme Güvenliği (Bölüm B — Ayrı Değişiklik Grubu)

Arayüz değişikliklerinden bağımsız, ayrı bir değişiklik grubu olarak uygulanıp ayrı test edilecektir:
- Aktif veri girişi, düzenleme modu, kaydedilmemiş profil taslağı, vücut/uyku girişi veya açık düzenleme penceresi varken **otomatik yenileme tamamen engellenir**.
- Yeni sürüm hazır olduğunda yukarıdaki görselin alt bandındaki gibi çerçeveye kenetli **`SONRA │ ✓ GÜNCELLE`** butonlu ince bildirim çubuğu açılır; Kaydet/Vazgeç ve alt menü kesinlikle kapatılmaz.
- Kaydedilmemiş değişiklik varsa ek onay uyarısı verilir; yenileme döngüsü engellenir; tüm sağlık verileri, profil, ayarlar ve çevrimdışı PWA önbelleği korunur.

---

## 5. Uygulama Sırası ve Gerçek Tarayıcı Doğrulaması (Bölüm C)

1. **Grup 1 (Bölüm B — PWA Güncelleme Güvenliği):** Bağımsız uygulanır ve gerçek tarayıcıda güncelleme bildirimi, erteleme, kaydedilmemiş veri uyarısı, onaylı yenileme ve çevrimdışı mod senaryolarıyla doğrulanır.
2. **Grup 2 (Bölüm A — Çerçeveyle Bütünleşik Tasarım Sistemi ve 4 Dijital Uygulama Giriş Bileşeni):** Merkezi CSS tasarım sistemi, kenetli başlık/ayraç/`+ Ekle`/alt işlem iskelesi ve 4 yaşlı dostu dijital giriş bileşeni tüm modüllere uygulanır (mevcut veri yapısı, hesaplamalar, ana sayfa özet hizalaması ve su/kalori çubukları korunarak).
3. **Doğrulama:** `320`, `360`, `390` ve `430 CSS px` genişliklerde, Türkçe & İngilizce, Koyu & Açık temada sentetik verilerle gerçek Chromium testi yapılıp sonuçlar Türkçe raporlanır.

---

> **Onayınız:** Çerçeveyle bütünleşik bu yeni dijital tasarım mimarisini onaylıyorsanız **Proceed / Onayla** seçeneğiyle doğrudan uygulamaya geçebilirim.
