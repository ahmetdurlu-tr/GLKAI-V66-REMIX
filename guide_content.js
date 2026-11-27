const APP_GUIDE_DATA = [
  {
    "id": "start",
    "icon": "ph-house",
    "color": "text-amber-300",
    "title": "İlk kullanım ve ana ekran",
    "desc": "Önce profilini oluştur; ardından ihtiyaç duyduğun takipleri ana ekrandan kullan.",
    "features": [
      "Önce profilini oluştur; ardından ihtiyaç duyduğun takipleri ana ekrandan kullan."
    ],
    "scenarios": [
      "İlk açılışta Temel bilgiler alanını doldur. Daha sonra menüden Profilim ile aynı bilgilere dönebilirsin.",
      "Alttaki simgelerle Ana Sayfa, Yemek/Spor, Ölçümler ve Kayıtlar arasında geçiş yap.",
      "Ana sayfadaki modül satırının üzerine dokunarak o günün ayrıntılarını gör. + simgesi yeni girişe yönlendirir.",
      "Örneğin su içtiğinde SU satırındaki + ile miktarı kaydet; günün toplamını aynı satırdan izle.",
      "Pencereden çıkmak için sağ üstteki × simgesini kullan. Bir giriş formunda İptal veya Vazgeç, o girişten ayrılmanı sağlar."
    ],
    "tips": [],
    "example": [
      "ph-house::Ana Sayfa",
      "ph-drop::SU",
      "ph-plus::Yeni kayıt",
      "ph-list-dashes::Kayıtlar"
    ]
  },
  {
    "id": "profile",
    "icon": "ph-user",
    "color": "text-amber-300",
    "title": "Profilim: temel bilgiler ve takip tercihleri",
    "desc": "Kişisel bilgilerini, kullanacağın modülleri ve kendi takip hedeflerini tek yerde düzenle.",
    "features": [
      "Kişisel bilgilerini, kullanacağın modülleri ve kendi takip hedeflerini tek yerde düzenle."
    ],
    "scenarios": [
      "Menüyü açıp Profilim seç. Temel bilgiler başlığını aç; ad soyad, doğum tarihi, cinsiyet, boy, kilo ve bel çevresini gir.",
      "Sayısal alanı kısa süre basılı tutarak kaydırmalı seçiciyi aç. Profilde bel çevresi ve boy gibi bilgiler uygunsa tahmini yağ oranını da görebilirsin.",
      "Takip tercihlerinde kullanacağın modülleri etkinleştir. Günlük hareket, spor, uyku ve beslenme ayarlarını ilgili başlıkların altında düzenle.",
      "Yanıtlanan alanlar ✓ ile, eksik alan bulunan bölümler kırmızı sayı ile belirtilir. Başlığı açarak eksik kalan soruya ulaş.",
      "Değişiklikler otomatik saklanır; üstteki kayıt durumunu kontrol et. KAYDET ile de kaydı tamamlayabilirsin.",
      "KAYDET yanındaki ünlem, profil kullanımı açıklamasını açar. Daha sonra bilgiler değişirse yalnız ilgili bölümü güncelle."
    ],
    "tips": [],
    "example": [
      "ph-user::Profilim",
      "ph-identification-card::Temel bilgiler",
      "ph-check::Yanıtlandı",
      "ph-floppy-disk::KAYDET"
    ]
  },
  {
    "id": "clinical",
    "icon": "ph-first-aid-kit",
    "color": "text-amber-300",
    "title": "Sağlık bilgilerim ve klinik profil",
    "desc": "Sağlık geçmişini konulara ayrılmış kayıtlarla tut; her kişiyi ve olayı kendi kartında takip et.",
    "features": [
      "Sağlık geçmişini konulara ayrılmış kayıtlarla tut; her kişiyi ve olayı kendi kartında takip et."
    ],
    "scenarios": [
      "Profilim içinde Sağlık bilgilerim bölümünü aç. Kronik hastalık, alerji, ameliyat, aile öyküsü, günlük yaşam, tetkik, cihaz ve aşı başlıklarından ilgili olanı seç.",
      "Bir soruya verdiğin yanıta bağlı ayrıntılar aynı sorunun altında girintili açılır. Örneğin ilaç kullanımı seçilirse ilgili ürünü bağlayabilirsin.",
      "Listelerde önce Kendim ekleyeyim bulunur; hazır seçenekler alfabetiktir. Bulamadığın adı kendin yaz.",
      "Alerji kaydına alerjenin adını, reaksiyonları ve zamanı gir. Aynı kayıt içinde birden fazla reaksiyon seçebilirsin.",
      "Ameliyat veya tedavi kaydında devam eden etkileri ve implantları aynı olay altında birden fazla öğe olarak ekle.",
      "Aile öyküsünde anne için ayrı, baba için ayrı kayıt oluştur; her kişinin hastalıklarını kendi kartına ekle.",
      "Kaydedilen kart kendi adıyla görünür. Kartın çöp simgesi o kaydı kaldırır. En alttaki özet, verdiğin yanıtları başlıklar altında rapor olarak gösterir."
    ],
    "tips": [],
    "example": [
      "ph-user::Anne",
      "ph-list-checks::Anneye ait durumlar",
      "ph-user::Baba",
      "ph-list-checks::Babaya ait durumlar"
    ]
  },
  {
    "id": "tracking",
    "icon": "ph-toggle-right",
    "color": "text-amber-300",
    "title": "Takipleri açma, pasifleştirme ve sıralama",
    "desc": "Görmek istediğin modülleri seç; ara verdiğin takibin geçmiş kayıtlarını koru.",
    "features": [
      "Görmek istediğin modülleri seç; ara verdiğin takibin geçmiş kayıtlarını koru."
    ],
    "scenarios": [
      "Ana sayfada bir modülün ayrıntısını aç. Başlığın yanındaki TAKİP AKTİF / PASİF ayracıyla durumunu değiştir.",
      "Pasif bir takip ana sayfanın günlük görünümünden kaldırılır. Geçmiş kayıtlarına Kayıtlar üzerinden ulaşmaya devam edebilirsin.",
      "Alt menünün üzerindeki Pasif takipler ayracını aç. Her modül kendi renkli simgesiyle görünür; simgesine dokunarak yeniden etkinleştir.",
      "Aynı tercihleri Profilim → Takip tercihleri alanından da düzenleyebilirsin.",
      "Sıralanabilir kartın noktalı tutamacını basılı tutup sürükle; istediğin sırada bırak. Sürüklemeyi kartın içindeki giriş alanından başlatma."
    ],
    "tips": [],
    "example": [
      "ph-toggle-right::TAKİP AKTİF",
      "ph-toggle-left::TAKİP PASİF",
      "ph-squares-four::Pasif takipler"
    ]
  },
  {
    "id": "input",
    "icon": "ph-hand-swipe-up",
    "color": "text-amber-300",
    "title": "Sayı, tarih ve saat girme",
    "desc": "Kaydırmalı alanlarla klavye açmadan değer seç; işlemi Uygula ile tamamla.",
    "features": [
      "Kaydırmalı alanlarla klavye açmadan değer seç; işlemi Uygula ile tamamla."
    ],
    "scenarios": [
      "Desteklenen giriş alanını kısa süre basılı tut. Sayı, tarih veya saat seçicisi açılır; hızlı bir dokunuşla sayfayı kaydırırken seçici açılmasını azaltmak için küçük bir bekleme vardır.",
      "Rakam veya saat sütununu parmağınla yukarı-aşağı sürükle. Bilgisayarda sütun üzerindeyken fare tekerleğini de kullanabilirsin.",
      "Üstteki toplam değeri kontrol et. BASAMAK ve ONDALIK düğmeleri, alan izin veriyorsa yalnız bir ek aşama açar; yeniden basınca başlangıç görünümüne döner.",
      "TEMİZLE seçili değeri boşaltır; VAZGEÇ önceki değeri korur; UYGULA seçtiğin değeri alana taşır.",
      "Örneğin aktivite süresinde saat ve dakika sütunlarını seçip Uygula de. Son olarak modülün kayıt düğmesine bas."
    ],
    "tips": [],
    "example": [
      "ph-hand-swipe-up::Kaydır",
      "ph-eraser::TEMİZLE",
      "ph-x::VAZGEÇ",
      "ph-check::UYGULA"
    ]
  },
  {
    "id": "water",
    "icon": "ph-drop",
    "color": "text-amber-300",
    "title": "Su takibi",
    "desc": "İçtiğin suyu miktar olarak kaydet; günlük toplamı ve hedef çubuğunu izle.",
    "features": [
      "İçtiğin suyu miktar olarak kaydet; günlük toplamı ve hedef çubuğunu izle."
    ],
    "scenarios": [
      "Ana sayfada SU satırındaki + simgesine dokun.",
      "Açılan girişte içtiğin miktarı ml cinsinden seç ve kaydet. Gün içinde her içişi ayrı kaydedebilirsin.",
      "SU satırına dokunarak o günün kayıtlarını ve toplamını gör. Hedef çubuğu kayıtlı toplamın kişisel hedefine göre ilerlemesini gösterir.",
      "Hedefi değiştirmek için Profilim içindeki Su ve kalori takibi ayarını kullan.",
      "Yanlış miktar veya geçmiş tarihli kayıt için Kayıtlar bölümünde su filtresini aç; ilgili kaydı bulup düzenle veya sil."
    ],
    "tips": [],
    "example": [
      "ph-drop::SU",
      "ph-plus::Miktar ekle",
      "ph-chart-bar::Günlük toplam"
    ]
  },
  {
    "id": "nutrition",
    "icon": "ph-carrot",
    "color": "text-amber-300",
    "title": "Yemek seçimi ve öğün kaydı",
    "desc": "Yediklerini listeden seç, miktarlarını gir ve öğünü kaydet.",
    "features": [
      "Yediklerini listeden seç, miktarlarını gir ve öğünü kaydet."
    ],
    "scenarios": [
      "Yemek/Spor sekmesinde Yediklerini seç / ara alanını aç. Arama kutusuna yemeğin adını yaz.",
      "Yiyeceği seçip miktarını ve sunulan birimini belirle. Aynı öğüne birden fazla yiyecek ekle.",
      "Seçili yiyecekleri ve miktarlarını gözden geçir; ÖĞÜNÜ KAYDET ile tamamla.",
      "Ana sayfada kalori satırından günün kaydedilen besin enerjisini gör. Öğün ayrıntıları ve eski kayıtlar Kayıtlar bölümündedir.",
      "Profilde kaçındığın yiyecekleri belirtirsen eşleşen yiyeceklerde kaçınma rozeti görünür. Rozetin örneği profil başlığında da bulunur.",
      "Gerekirse öğünle birlikte aldığın ürünleri Öğün ilaçlarını seç alanından seç; sunulan ilgili kayıt düğmesini kullan."
    ],
    "tips": [],
    "example": [
      "ph-magnifying-glass::Yemek ara",
      "ph-carrot::Yiyecek ve miktar",
      "ph-floppy-disk::ÖĞÜNÜ KAYDET"
    ]
  },
  {
    "id": "food-lists",
    "icon": "ph-globe",
    "color": "text-amber-300",
    "title": "Mutfaklar, diyetler ve kendi yemeklerin",
    "desc": "Yüklü listeleri etkinleştir, arama havuzunu düzenle veya kendi yiyeceğini ekle.",
    "features": [
      "Yüklü listeleri etkinleştir, arama havuzunu düzenle veya kendi yiyeceğini ekle."
    ],
    "scenarios": [
      "Yemek aramasının üstündeki TR, DASH, AKD gibi rozetlere veya bilgi simgesine dokun. Açılan pencerede kısaltmaları ve açık adlarını gör.",
      "Listelerin seçim kutularını kullanarak etkinleştir veya pasifleştir. Pasif rozet yerinde kalır; o listeye ait yiyecekler seçim havuzundan çıkar.",
      "Örneğin yalnız Türk mutfağını görmek için TR açık, diğer listeler pasif olsun. Daha geniş arama için birkaç listeyi birlikte aç.",
      "Yeni yiyecek ekleme alanında ad, birim ve varsa enerji/besin bilgilerini gir. Değerlerin hangi miktar için verildiğine dikkat et.",
      "Daha sonra kişisel yiyeceğini arama kutusundan adıyla bulabilir ve öğünlerine ekleyebilirsin."
    ],
    "tips": [],
    "example": [
      "ph-globe::TR",
      "ph-list-checks::DASH",
      "ph-check-square::Etkin liste",
      "ph-plus::Kendi yiyeceğin"
    ]
  },
  {
    "id": "wizard",
    "icon": "ph-sparkle",
    "color": "text-amber-300",
    "title": "Yemek sihirbazı ve liste ekleme",
    "desc": "Seçtiğin mutfak ve beslenme tercihi için bir istem hazırla; yanıtı uygulamaya geri getir.",
    "features": [
      "Seçtiğin mutfak ve beslenme tercihi için bir istem hazırla; yanıtı uygulamaya geri getir."
    ],
    "scenarios": [
      "Yemek sihirbazını aç. Mutfak tercihi alanındaki Seç kutusuna dokun; hazır mutfaklardan birini veya Ben yazayım seçeneğini kullan.",
      "Diyet seç alanından istediğin beslenme listesini seç. Zaten uygulamada bulunan listeler yerine eklemek istediğin yeni liste üzerinde çalış.",
      "Diğer seçimleri tamamla, kullanacağın yapay zekâ hizmetini seç ve İSTEMİ KOPYALA VE YAPAY ZEKÂYI AÇ düğmesine bas.",
      "Yeni sekmede istemi sohbet alanına yapıştırıp gönder. Gelen yanıtı kopyala ve uygulamadaki yanıt alanına yapıştır.",
      "Uygulamanın sunduğu ekleme adımıyla listeyi kaydet; yüklü listeler penceresinde etkin olduğunu kontrol et.",
      "Mobilde yeni sekme açılmazsa ekranda sunulan istemi kopyala ve Yapay zekâyı aç düğmesini ayrıca kullan. KULLANIM ayracı ayrıntılı yardımı açar."
    ],
    "tips": [],
    "example": [
      "ph-globe::Mutfak seç",
      "ph-copy::İstemi kopyala",
      "ph-sparkle::YZ aç",
      "ph-clipboard-text::Yanıtı yapıştır"
    ]
  },
  {
    "id": "activity",
    "icon": "ph-person-simple-run",
    "color": "text-amber-300",
    "title": "Aktivite: seçim, süre, tempo ve kayıt",
    "desc": "Hazır spor ve ev içi hareket türlerini kullan; kendi verdiğin adı benzer bir türe bağla.",
    "features": [
      "Hazır spor ve ev içi hareket türlerini kullan; kendi verdiğin adı benzer bir türe bağla."
    ],
    "scenarios": [
      "Yemek/Spor → Aktivite bölümünü aç. Aktivite seç başlığının yanındaki Aktivite ekle ile yeni bir seçenek oluştur.",
      "Adı yazarken eşleşen önerileri incele. Uygun seçeneği seç; yüzme ve benzeri dallarda sunulan ayrıntılı türü kullan.",
      "Adın listede eşleşmiyorsa Kaydet sonrasında Hangi aktivite türüne benziyor? alanı açılır. Açılır listeden benzerini seç; kendi yazdığın isim korunur.",
      "Aktivite kartını seç; süreyi kaydırmalı seçiciyle gir. Tür tempo seçimine uygunsa Hafif, Orta veya Yüksek simgesini seç.",
      "Rahat, İdeal veya Yorucu ile zorluk hissini belirt. Kalori kutusunda tahmini enerji gösterilir; bilgi/ünlem simgesi hesap ayrıntısını veya eksik bilgi nedenini açar.",
      "Aktiviteyi kayıt düğmesiyle tamamla. Ana sayfadaki aktivite satırı günün görünümüne, Kayıtlar ise ayrıntılı geçmişe erişim sağlar.",
      "Tanımlı aktiviteyi kaldırmak için yanındaki çöp simgesini veya uzun basmayı kullan. Kayıt geçmişindeki tek bir etkinliği silmek için Kayıtlar içindeki ilgili kartı aç."
    ],
    "tips": [],
    "example": [
      "ph-person-simple-run::Aktivite seç",
      "ph-timer::Süre",
      "ph-gauge::Tempo",
      "ph-floppy-disk::Kaydet"
    ]
  },
  {
    "id": "body",
    "icon": "ph-scales",
    "color": "text-amber-300",
    "title": "Kilo, bel çevresi ve yağ oranı",
    "desc": "Ölçümlerini tarih ve saatle kaydet; başlangıç bilgilerini ve zaman içindeki değişimi gör.",
    "features": [
      "Ölçümlerini tarih ve saatle kaydet; başlangıç bilgilerini ve zaman içindeki değişimi gör."
    ],
    "scenarios": [
      "Yemek/Spor sekmesinde KİLO/BEL modülünü aç veya ana sayfadaki + ile girişe git.",
      "Tarih ve saati kontrol et; kilo ve bel çevresini gir. Boy, bel ve gerekli profil bilgileri mevcutsa tahmini yağ oranı otomatik görünür.",
      "Not ekleyebilirsin. ÖLÇÜMÜ KAYDET kaydı saklar; İPTAL girişten vazgeçer.",
      "Modülün en altında profilinde ilk girilen ölçümler bilgi kartında bulunur; yeni ölçümlerden ayrı başlangıç bilgisi olarak durur.",
      "Ana sayfadaki KİLO/BEL satırında değerler / ile ayrılır. Satıra dokununca yalnız o günün ölçüm ayrıntılarını görürsün.",
      "Düzenleme ve silme için Kayıtlar → terazi filtresini kullan. Grafik ve raporlar üzerinden kilo, bel ve tahmini yağ oranının geçmişini incele.",
      "Haftalık kilo ve aylık bel hatırlatmaları başlangıçta açıktır. Her yeni ölçüm ilgili takvimi yeniler; istemiyorsan Akıllı hatırlatıcıdan kapatabilirsin."
    ],
    "tips": [],
    "example": [
      "ph-scales::Kilo",
      "ph-ruler::Bel çevresi",
      "ph-percent::Yağ tahmini",
      "ph-floppy-disk::ÖLÇÜMÜ KAYDET"
    ]
  },
  {
    "id": "sleep",
    "icon": "ph-moon-stars",
    "color": "text-amber-300",
    "title": "Uyku kaydını başlatma ve bitirme",
    "desc": "Uyku zamanını kaydet; tamamlandıktan sonra uykuya ilişkin durumları ekle.",
    "features": [
      "Uyku zamanını kaydet; tamamlandıktan sonra uykuya ilişkin durumları ekle."
    ],
    "scenarios": [
      "Profilde uyku takibini etkinleştir ve varsa alışılmış yatış/kalkış saatlerini belirt.",
      "Ana sayfadaki UYKU satırının + simgesine veya Ölçümler içindeki uyku modülüne git.",
      "UYKU KAYDINI BAŞLAT ile kaydı başlat. Devam eden kayıt ana ekranda sürüyor olarak görünür.",
      "Uyandığında UYKU KAYDINI BİTİR düğmesine bas. Durum simgeleri bu aşamada görünür; uyanma, yorgunluk gibi yaşadıklarını seçip sunulan tamamlama adımını kullan.",
      "Uyku ayrıntılarındaki saat çizelgesinde son üç kaydı gör. Süreler barın içinde, eklenen durumlar simgelerle gösterilir.",
      "Ana sayfa son kaydı özetler. Önceki günlerin uyku kayıtları için Kayıtlar bölümünde ay simgesini seç."
    ],
    "tips": [],
    "example": [
      "ph-moon-stars::UYKU KAYDINI BAŞLAT",
      "ph-check::UYKU KAYDINI BİTİR",
      "ph-eye::Durum ekle"
    ]
  },
  {
    "id": "glucose",
    "icon": "ph-drop",
    "color": "text-amber-300",
    "title": "Kan şekeri kaydı",
    "desc": "Cihazında gördüğün ölçümü zaman ve ölçüm bağlamıyla birlikte sakla.",
    "features": [
      "Cihazında gördüğün ölçümü zaman ve ölçüm bağlamıyla birlikte sakla."
    ],
    "scenarios": [
      "Ölçümler → Kan şekeri alanına veya ana sayfadaki + simgesine git.",
      "Tarih ve saati kontrol et. Açlık, yemek öncesi, yemek sonrası veya kontrol seçeneklerinden ölçümüne uygun olanı seç.",
      "Cihazında gördüğün mg/dL değerini gir; ilgili kayıt düğmesine bas.",
      "İlgili alanda ilaç kaydı sunuluyorsa aldığın ürünü ayrıca seçip kaydet. Ölçüm değeri ile ürün kaydı farklı bilgi türleridir.",
      "Yanlış bağlam veya değer seçtiysen Kayıtlar içinde damla filtresinden kaydı düzenle.",
      "Takip Grafik ve Verileri sayfası farklı ölçüm bağlamlarını ayrı çizgi ve açıklamalarla sunar; Verileri göster ile tarihli ölçüm tablosunu aç."
    ],
    "tips": [],
    "example": [
      "ph-drop::Bağlam seç",
      "ph-numpad::mg/dL",
      "ph-floppy-disk::Ölçümü kaydet"
    ]
  },
  {
    "id": "bp",
    "icon": "ph-heartbeat",
    "color": "text-amber-300",
    "title": "Tansiyon ve nabız",
    "desc": "Büyük/küçük tansiyon ve nabzı aynı ölçüm kaydında tut.",
    "features": [
      "Büyük/küçük tansiyon ve nabzı aynı ölçüm kaydında tut."
    ],
    "scenarios": [
      "Ölçümler → Tansiyon alanını aç veya ana sayfadaki ilgili + simgesini kullan.",
      "Ölçümün tarih ve saatini seç. Büyük tansiyon, küçük tansiyon ve varsa nabız değerini cihazındaki şekliyle gir.",
      "Kayıt düğmesine bas; günlük ayrıntıları ana sayfadaki tansiyon satırından kontrol et.",
      "Birden fazla ölçüm yaptıysan her birini ayrı tarih/saat kaydıyla ekleyebilirsin.",
      "Kayıtlar içindeki kalp filtresiyle geçmiş ölçümlere ulaş. Grafiklerde sistolik/diyastolik serilerini ve ayrı nabız grafiğini incele."
    ],
    "tips": [],
    "example": [
      "ph-heartbeat::Büyük / Küçük",
      "ph-heart::Nabız",
      "ph-floppy-disk::Kaydet"
    ]
  },
  {
    "id": "symptoms",
    "icon": "ph-smiley-sad",
    "color": "text-amber-300",
    "title": "Belirti ve hissiyat",
    "desc": "Yaşadığın belirtileri ve sunulan şiddet seçeneklerini zaman bilgisiyle kaydet.",
    "features": [
      "Yaşadığın belirtileri ve sunulan şiddet seçeneklerini zaman bilgisiyle kaydet."
    ],
    "scenarios": [
      "Ana sayfadaki Belirti + simgesini veya ilgili belirti alanını aç.",
      "Listeden bir ya da birden fazla belirti seç. Aradığın ad yoksa yeni belirti ekleme seçeneğiyle kendi adını yaz.",
      "Sunulan şiddet seçeneklerinden uygun olanı belirt, tarih/saatini kontrol edip belirtiyi kaydet.",
      "Ana sayfa günün belirtilerini özetler. Satırın üzerine dokunarak ayrıntıları aç.",
      "Kayıtlar içindeki belirti filtresiyle eski girişleri düzenle; grafiklerde belirtilerin kayıt sıklığını incele."
    ],
    "tips": [],
    "example": [
      "ph-smiley-sad::Belirti seç",
      "ph-list-checks::Şiddet",
      "ph-floppy-disk::Kaydet"
    ]
  },
  {
    "id": "medication",
    "icon": "ph-pill",
    "color": "text-amber-300",
    "title": "Vitamin/İlaç: ürün tanımı ve alım kaydı",
    "desc": "Önce ürünü tanımla; daha sonra gerçekten aldığın zamanı ayrı bir kayıt olarak sakla.",
    "features": [
      "Önce ürünü tanımla; daha sonra gerçekten aldığın zamanı ayrı bir kayıt olarak sakla."
    ],
    "scenarios": [
      "Vitamin/İlaç modülünde İlaç ekle düğmesine bas. Ad, güç/gramaj, bir kullanım miktarı, kullanım periyodu ve saatleri aynı pencerede doldur.",
      "Ürünün hangi ölçüm modüllerinde görüneceğini seçip kaydet. Profilde eklenen ürünler de ortak ürün listesinde kullanılır.",
      "Çan simgesi ürün adıyla hatırlatma kurulumunu açar; saatleri ve tekrarını kontrol et.",
      "İçtiğin ürünü ilgili alanda seçip İLACI KAYDET ile alım kaydı oluştur. Ürün listesini düzenlemek ile alım kaydetmek farklı işlemlerdir.",
      "Ana sayfada alınan ürünler ilaç rengiyle görünür; satıra dokunarak günün ayrıntılarına ulaş.",
      "Tanımlı ürünü kaldırmak için yanındaki çöp simgesini veya uzun basmayı kullan. Geçmiş alım kayıtlarını Kayıtlar bölümünde ürün filtresiyle bul."
    ],
    "tips": [],
    "example": [
      "ph-plus::İlaç ekle",
      "ph-pill::Ürünü tanımla",
      "ph-bell::Hatırlat",
      "ph-check::Alımı kaydet"
    ]
  },
  {
    "id": "assistant",
    "icon": "ph-bell-ringing",
    "color": "text-amber-300",
    "title": "Akıllı hatırlatıcı ve notlar",
    "desc": "Seçtiğin zamanlarda hatırlatma oluştur; mevcut hatırlatmaları aç/kapat ve not tut.",
    "features": [
      "Seçtiğin zamanlarda hatırlatma oluştur; mevcut hatırlatmaları aç/kapat ve not tut."
    ],
    "scenarios": [
      "Üst bölümdeki çan simgesinden Akıllı hatırlatıcıyı aç. Hatırlatma menüsü açık görünür.",
      "Alarm ekle ile ad, saat ve sunulan tekrar günlerini seç. Tek seferlik hatırlatmada tarih ve saat belirle.",
      "Modüldeki çanla başladığında ürün veya tanımlı aktivite adı hazır gelebilir; yeniden yazmadan seçip devam et.",
      "Hatırlatma kartındaki AÇIK/KAPALI düğmesiyle durumunu değiştir. Düzenleme ve silme simgeleri sunulan kartlarda ilgili işlemi yap.",
      "Haftalık kilo ve aylık bel hatırlatmaları hazırdır. Yeni kilo kaydı kilo tarihini, yeni bel kaydı bel tarihini yeniler; kapatma tercihin korunur.",
      "Not ekle ile kendi notunu sakla. Takvime aktar seçeneğini kullanırsan indirilen dosyayı telefonunun/bilgisayarının takviminde açıp ekleme işlemini tamamla."
    ],
    "tips": [],
    "example": [
      "ph-bell-ringing::Alarm ekle",
      "ph-toggle-right::AÇIK",
      "ph-note::Not ekle",
      "ph-calendar::Takvime aktar"
    ]
  },
  {
    "id": "records",
    "icon": "ph-list-dashes",
    "color": "text-amber-300",
    "title": "Kayıtlar: bulma, filtreleme ve düzeltme",
    "desc": "Tüm günlerin kayıtlarını aynı yerde gör; modül simgeleriyle aradığın veri türünü seç.",
    "features": [
      "Tüm günlerin kayıtlarını aynı yerde gör; modül simgeleriyle aradığın veri türünü seç."
    ],
    "scenarios": [
      "Alttaki Kayıtlar sekmesine geç. Gün veya dönem seçicisiyle inceleyeceğin aralığı belirle.",
      "İki satırlı filtre simgelerinde uyku, su, tansiyon, beslenme, kilo/bel, aktivite, belirti ve ilaç türlerini aç/kapat.",
      "Birden fazla simgeyi birlikte seçebilirsin. Seçili filtreler canlı kenarlık ve işaretle ayırt edilir.",
      "Gün başlığına dokunup o günün kartlarını aç. Kartın renk çizgisi ve köşe ayracı kayıt türünü gösterir.",
      "Düzenleme simgesiyle ilgili kaydı değiştir; çöp simgesiyle o kaydı sil. İşlemin hangi kartta yapıldığına dikkat et.",
      "Örneğin yalnız terazi ve ay simgelerini seçerek kilo/bel ve uyku kayıtlarını birlikte inceleyebilirsin."
    ],
    "tips": [],
    "example": [
      "ph-funnel::Filtreler",
      "ph-scales::Kilo/Bel",
      "ph-moon-stars::Uyku",
      "ph-pencil::Düzenle",
      "ph-trash::Sil"
    ]
  },
  {
    "id": "reports",
    "icon": "ph-chart-line-up",
    "color": "text-amber-300",
    "title": "Takip Grafik ve Verileri",
    "desc": "Kayıtlarını çizgiler, özet tablolar ve açılabilir tarihli veri listeleriyle incele.",
    "features": [
      "Kayıtlarını çizgiler, özet tablolar ve açılabilir tarihli veri listeleriyle incele."
    ],
    "scenarios": [
      "Kayıtlar → Özet ve Raporlar → Takip Grafikleri düğmesine bas. Takip Grafik ve Verileri penceresi açılır.",
      "Her kartta bir takip konusu bulunur. Üstteki kompakt tabloda mevcut serilerin ortalama, medyan, min–maks ve n (ölçüm sayısı) bilgilerini gör.",
      "Grafik açıklamasındaki renk, çizgi ve nokta şekillerini kullanarak serileri ayırt et; örneğin yemek öncesi ve sonrası şekeri ayrı izle.",
      "Kartın sağ altındaki VERİLERİ GÖSTER ayracı tarih/saat ve değer tablosunu açar. VERİLERİ GİZLE ile tekrar kapat.",
      "Çıktıya ayrıntılı tablo eklemek istediğin kartların verisini aç; istemediklerini kapalı bırak. HTML ve PDF bu seçimi korur.",
      "HTML İNDİR ile dosya al veya YAZDIR / PDF ile çıktı önizlemesini aç. Aç/gizle düğmeleri çıktıda görünmez; HTML’de her grafik ayrı satırda tam genişlikte yer alır.",
      "Başlıktaki bilgi simgesi grafiklere ilişkin açıklamayı açar. Kayıtsız günleri tabloda ve çizgideki boşluklarla birlikte değerlendir."
    ],
    "tips": [],
    "example": [
      "ph-chart-line-up::Grafik",
      "ph-table::Özet istatistikler",
      "ph-toggle-right::VERİLERİ GÖSTER",
      "ph-download::HTML"
    ]
  },
  {
    "id": "history",
    "icon": "ph-file-text",
    "color": "text-amber-300",
    "title": "Hasta öyküsü oluşturma ve bölüm sıralama",
    "desc": "Profil ve takip bilgilerini seçerek görüşmeye götüreceğin raporu kendin düzenle.",
    "features": [
      "Profil ve takip bilgilerini seçerek görüşmeye götüreceğin raporu kendin düzenle."
    ],
    "scenarios": [
      "Kayıtlar → Özet ve Raporlar → Hasta Öyküsü Oluştur düğmesini seç. Bölümler her açılışta kapalı gelir.",
      "Hasta öyküsü – Yeni şikayetler alanına görüşmede paylaşmak istediğin durumu kendi cümlelerinle yaz.",
      "Raporda bulunacak Temel bilgiler, Sağlık bilgilerim, Vitamin ve ilaçlarım ve takip bölümlerinin sağındaki kutuları işaretle. İstemediğin bölümün işaretini kaldır.",
      "Bir başlığı açarak bilgilerin raporda görüneceği kart önizlemesini incele. Seçim kutusuyla başlığı açıp kapatma farklı işlemlerdir.",
      "Soldaki noktalı tutamacı tutup sürükle. Kartlar yer açarak kayar; ekran kenarına yaklaşınca liste kayar. İstediğin sırada bırak.",
      "En alttaki Ayarlar kartından sunulan yerleşim ve görünüm seçeneklerini belirle. Ardından RAPORU ÖNİZLE düğmesine bas.",
      "Önizlemede ad, bölüm sırası, seçili bilgiler ve tabloları kontrol et. Eksik veya yanlışsa geri dönüp seçimleri düzenle."
    ],
    "tips": [],
    "example": [
      "ph-check-square::Bölümleri seç",
      "ph-dots-six-vertical::Sürükle ve sırala",
      "ph-gear::Ayarlar",
      "ph-eye::RAPORU ÖNİZLE"
    ]
  },
  {
    "id": "print",
    "icon": "ph-printer",
    "color": "text-amber-300",
    "title": "HTML, yazdırma ve PDF seçenekleri",
    "desc": "Raporu ekranda incele, dosya olarak sakla veya yazdırma ekranından PDF üret.",
    "features": [
      "Raporu ekranda incele, dosya olarak sakla veya yazdırma ekranından PDF üret."
    ],
    "scenarios": [
      "Takip grafiklerini veya hasta öyküsünü hazırladıktan sonra çıktı önizlemesini aç.",
      "Sunulan görünüm seçeneklerinden mobil veya A4 yerleşimini, siyah-beyaz ya da renkli sunumu seç.",
      "YAZDIR / PDF düğmesi cihazın yazdırma ekranını açar. Yazıcı bölümünde PDF olarak kaydet varsa bunu seç; kâğıt boyutu ve sayfa yönünü kontrol et.",
      "Siyah-beyaz baskıda serileri çizgi desenleri ve nokta şekilleriyle ayırt edebilirsin. Önizlemede tablo ve grafiklerin sayfaya oturduğunu gözden geçir.",
      "HTML İNDİR bir tarayıcıda açılabilen dosya oluşturur. Paylaşmadan önce dosyayı açıp seçtiğin kişisel bilgileri ve veri tablolarını kontrol et.",
      "Örneğin doktora kısa öykü için temel bilgiler, sağlık geçmişi ve ilaçları seç; ayrıntılı takip için grafikler ve istediğin tarihli veri tablolarını ekle."
    ],
    "tips": [],
    "example": [
      "ph-eye::Önizle",
      "ph-file-html::HTML indir",
      "ph-printer::Yazdır",
      "ph-file-pdf::PDF kaydet"
    ]
  },
  {
    "id": "settings-data",
    "icon": "ph-database",
    "color": "text-amber-300",
    "title": "Yedekleme, geri yükleme ve cihaz değişimi",
    "desc": "JSON yedeğiyle kayıtlarını sakla ve ihtiyaç halinde başka kuruluma taşı.",
    "features": [
      "JSON yedeğiyle kayıtlarını sakla ve ihtiyaç halinde başka kuruluma taşı."
    ],
    "scenarios": [
      "Menü → Ayarlar ve Veri → Yedek Kaydet yoluyla JSON dosyasını indir. Dosyayı tarihli bir adla güvenli bir konuma taşı.",
      "Başka telefona geçmeden, tarayıcı verisini temizlemeden veya büyük bir içe aktarmadan önce güncel yedek al.",
      "Geri yüklemek için Yedeği Yükle seçeneğinden kendi JSON dosyanı seç. İşlem kayıtları, profili ve dosyada bulunan diğer desteklenen ayarları geri yükler.",
      "Yükleme mevcut kayıtların yerini alır; birleştirme yerine geri yükleme işlemi olarak kullan. Önce mevcut durumun yedeğini al.",
      "Yeni cihazda aynı dosyayı yükleyip profil adını, son kayıtları, ürünleri ve hatırlatmaları kontrol et.",
      "HTML/PDF paylaşım içindir; uygulamaya geri yüklenecek dosya JSON yedeğidir. Aynı uygulamayı farklı tarayıcı veya adreste açarsan ayrı bir kayıt alanı görebilirsin."
    ],
    "tips": [],
    "example": [
      "ph-download::Yedek Kaydet",
      "ph-file-code::JSON dosyası",
      "ph-upload::Yedeği Yükle"
    ]
  },
  {
    "id": "sharing",
    "icon": "ph-share-network",
    "color": "text-amber-300",
    "title": "Paylaşılacak metni seçme",
    "desc": "Kayıt metnini dışarı göndermeden önce kapsamını ve içeriğini gözden geçir.",
    "features": [
      "Kayıt metnini dışarı göndermeden önce kapsamını ve içeriğini gözden geçir."
    ],
    "scenarios": [
      "Menüde rapor/metin paylaşımı seçeneğini aç. Önizleme alanında ölçümler, günlük kayıtlar ve profil gibi sunulan kapsam kutularını incele.",
      "Paylaşmak istediklerini işaretle. Profil bilgisi eklemek istiyorsan ayrıca seç; kapsam değişince önizlemeyi yeniden kontrol et.",
      "Kopyalama seçeneğiyle metni panoya al. İstediğin mesaj, belge veya dış hizmete kendin yapıştır.",
      "Yapay zekâ hizmeti seçiyorsan açılan sekmeye yalnız gözden geçirdiğin metni gönder.",
      "Düzenli görünüm ve yazıcı çıktısı için Hasta Öyküsü Oluştur akışını; uygulamaya geri yükleme için JSON yedeğini kullan."
    ],
    "tips": [],
    "example": [
      "ph-check-square::Kapsam seç",
      "ph-eye::Metni incele",
      "ph-copy::Kopyala",
      "ph-share-network::Kendin paylaş"
    ]
  },
  {
    "id": "warnings",
    "icon": "ph-warning",
    "color": "text-amber-300",
    "title": "Uyarılar ve desteklenmeyen işlemler",
    "desc": "Tahminlerin, hatırlatmaların, yerel saklamanın ve dış hizmetlerin sınırlarını burada birlikte incele.",
    "features": [
      "Tahminlerin, hatırlatmaların, yerel saklamanın ve dış hizmetlerin sınırlarını burada birlikte incele."
    ],
    "scenarios": [
      "Uygulama kişisel kayıt ve sunum aracıdır. Tanı, tedavi seçimi, ilaç/doz değişikliği veya acil durum değerlendirmesi yapmaz; rapor klinik değerlendirme yerine geçmez.",
      "Kan şekeri, tansiyon ve diğer cihaz değerleri kullanıcı tarafından girilir. Cihazla otomatik ölçüm/aktarım ve arka planda sürekli sağlık izlemesi bu web sürümünün standart işlevi değildir.",
      "MET enerjisi ve RFM yağ oranı tahmindir. Eksik bilgilerde hesap gösterilmeyebilir. Bunlar cihaz ölçümü, laboratuvar sonucu veya kişiye kesin enerji/yağ ölçümü değildir.",
      "Kayıtlı hedefler kullanıcı tercihidir. Boş gün sıfır ölçüm anlamına gelmez. Grafiklerdeki birliktelik, uygulamanın bir neden-sonuç ya da iyileşme kararı verdiği anlamına gelmez.",
      "Web hatırlatmaları uygulama açıkken veya yeniden açıldığında görünür. Uygulama kapalıyken telefon bildirimi garantisi yoktur. Takvim dosyasını dışa aktarmak, takvim uygulamasına ayrıca ekleme gerektirir.",
      "Veriler kullanılan tarayıcı/adresin yerel alanında saklanır; cihazlar arasında kendiliğinden eşitlenmez. Tarayıcı verisini temizlemek, özel gezinmeyi kapatmak veya adres değiştirmek kayıtlara erişimi etkileyebilir.",
      "Yedek yükleme mevcut kayıtların yerini alır. Uygulama ekranını açmadan önceki son yedeği ayrı sakla. PDF/HTML dosyaları seçtiğin kişisel sağlık bilgilerini içerebilir.",
      "Yapay zekâ ve diğer dış hizmetler yeni sekmede açılır; gönderdiğin metin o hizmetin koşullarına tabidir. Yanıtları inceleyerek aktar; liste rozetleri her içerik veya alerjeni kesin tespit etme garantisi değildir.",
      "PDF kaydetme, yeni sekme açma, pano ve web kurulumu cihaz/tarayıcı desteğine bağlıdır. Yerel HTTP adresinde bazı özellikler HTTPS kuruluma göre kısıtlı olabilir."
    ],
    "tips": [],
    "example": [
      "ph-info::Tahminler",
      "ph-bell::Web hatırlatmaları",
      "ph-lock-key::Yerel veriler",
      "ph-warning::Dış hizmetler"
    ]
  }
];
const ONBOARDING_SLIDES = [
  {
    "image": "",
    "icon": "ph-notebook",
    "color": "text-blue-400",
    "bg": "bg-blue-500/10",
    "title": "KİŞİSEL KAYIT GÜNLÜĞÜ",
    "desc": "Ölçümlerini ve günlük alışkanlıklarını kendin kaydet. Uygulama tıbbi cihaz değildir; tanı koymaz, tedavi etmez veya hastalık önlemez."
  },
  {
    "image": "",
    "icon": "ph-lock-key",
    "color": "text-violet-400",
    "bg": "bg-violet-500/10",
    "title": "VERİLERİN CİHAZINDA",
    "desc": "Sağlık kayıtları uygulamadan otomatik gönderilmez. Paylaşacağın metni görüp kendin seçersin."
  },
  {
    "image": "",
    "icon": "ph-book-open",
    "color": "text-emerald-400",
    "bg": "bg-emerald-500/10",
    "title": "KULLANIM VE GİZLİLİK",
    "desc": "Kılavuza ve gizlilik açıklamasına menüden ulaşabilirsin. Tıbbi tavsiye, tanı ve tedavi için sağlık uzmanına danış."
  },
  {
    "image": "",
    "icon": "ph-user",
    "color": "text-emerald-400",
    "bg": "bg-emerald-500/10",
    "title": "TEMEL BİLGİLERİNİ GİR",
    "desc": "Kişisel takip hedefleri isteğe bağlıdır. Hatırlatmaları kendi seçtiğin saatlere kurabilirsin."
  }
];
