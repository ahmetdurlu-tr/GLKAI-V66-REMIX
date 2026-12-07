const APP_GUIDE_CHAPTERS = [
  {
    id: "home",
    number: "1",
    tabLabel: "1. Ana Sayfa",
    title: "1. Başlangıç, Gezinme ve Ana Sayfa",
    subtitle: "İlk açılış, ekran geçişleri, günlük özet ve pratik değer seçici",
    icon: "ph-house"
  },
  {
    id: "menu",
    number: "2",
    tabLabel: "2. Menü",
    title: "2. Menü ve Uygulama Ayarları",
    subtitle: "Görünüm, dil, yedekleme, veri güvenliği ve gizlilik",
    icon: "ph-folder-open"
  },
  {
    id: "profile",
    number: "3",
    tabLabel: "3. Profilim",
    title: "3. Profilim, Sağlık Geçmişi ve Profil Özeti",
    subtitle: "Temel bilgiler, sağlık kayıtları, süresiz tahlil arşivi ve tercihler",
    icon: "ph-user"
  },
  {
    id: "lifestyle",
    number: "4",
    tabLabel: "4. Yemek & Spor",
    title: "4. Yemek & Spor",
    subtitle: "Öğün kaydı, mutfak listeleri, yemek sihirbazı, aktivite ve kilo/bel",
    icon: "ph-fork-knife"
  },
  {
    id: "measurements",
    number: "5",
    tabLabel: "5. Ölçümler",
    title: "5. Ölçümler ve Akıllı Hatırlatıcı",
    subtitle: "Su, uyku, kan şekeri, tansiyon, belirti, vitamin/ilaç ve alarmlar",
    icon: "ph-heartbeat"
  },
  {
    id: "records",
    number: "6",
    tabLabel: "6. Kayıtlar & Rapor",
    title: "6. Kayıtlar, Raporlar ve Sağlık Öyküsü",
    subtitle: "Geçmiş filtreleri, notlarım, takip grafikleri ve doktora hazır öykü",
    icon: "ph-chart-line-up"
  }
];

const APP_GUIDE_DATA = [
  // =========================================================================
  // 1. BAŞLANGIÇ, GEZİNME VE ANA SAYFA
  // =========================================================================
  {
    id: "home-start",
    chapterId: "home",
    number: "1.1",
    icon: "ph-sparkle",
    title: "İlk Açılış, Tanıtım Ekranları ve Üst Çubuk",
    path: "Üst Çubuk › GLK AI · ⓘ Kılavuz · Hatırlatma Zili · Menü",
    benefit: "Uygulamayı açtığınız ilk andan itibaren tüm sağlık günlüğünüz tamamen kendi telefonunuzda tutulur; hiçbir bilginiz siz istemeden dışarıya gönderilmez. Üst çubuktaki üç sade erişim noktası sayesinde rehbere, hatırlatmalara ve ana menüye tek dokunuşla ulaşırsınız.",
    steps: [
      "Uygulamayı ilk kez açtığınızda ekrana gelen kısa tanıtım kartlarını İLERİ düğmesiyle inceleyin veya ATLA ile doğrudan başlayın.",
      "Üst çubuğun solundaki GLK AI | ⓘ Kılavuz başlığına dokunarak bu Tanıtım ve Kullanım Rehberi ekranını istediğiniz zaman yeniden açın.",
      "Üst sağdaki çan simgesine dokunarak Akıllı Hatırlatıcı bölümüne hızlıca geçin; aktif bir hatırlatma olduğunda simge üzerinde uyarı işareti görünür.",
      "En sağdaki klasör görünümlü Menü düğmesine dokunarak Profilim, Tema, Dil, Ayarlar ve Gizlilik seçeneklerine ulaşın."
    ]
  },
  {
    id: "home-nav",
    chapterId: "home",
    number: "1.2",
    icon: "ph-compass",
    title: "Alt Gezinme Çubuğu ve Ekranlar Arası Geçiş",
    path: "Alt Çubuk › Ana Sayfa · Yemek & Spor · Ölçümler · Kayıtlar",
    benefit: "Dört ana ekran parmağınızın hemen altında durur; seçili ekran portakal rengiyle net biçimde ayrılırken diğer sekmeler gözünüzü yormadan arka planda bekler. Böylece gün içinde aradığınız bölüme tek dokunuşla ve kaybolmadan geçersiniz.",
    steps: [
      "En soldaki ev simgesine dokunarak Ana Sayfa ekranına geçin ve o günün tüm özetini görün.",
      "İkinci simgeye dokunarak Yemek & Spor ekranını açın; beslenme, aktivite ve kilo/bel girişlerinizi burada yapın.",
      "Üçüncü simgeye dokunarak Ölçümler ekranına geçin; uyku, kan şekeri, tansiyon, belirti ve vitamin/ilaç kayıtlarını yönetin.",
      "En sağdaki grafik simgesine dokunarak Kayıtlar ekranını açın; geçmiş günlerinize, notlarınıza, grafiklere ve sağlık öyküsü oluşturucuya ulaşın.",
      "Menü içinden açtığınız herhangi bir pencereyi sağ üstteki × düğmesiyle kapattığınızda doğrudan bir önceki Menü ekranına dönersiniz; Menü penceresinin kendi × düğmesine bastığınızda ise Ana Sayfa görünümüne geçersiniz."
    ]
  },
  {
    id: "home-summary",
    chapterId: "home",
    number: "1.3",
    icon: "ph-squares-four",
    title: "Bugünün Özeti ve Hızlı + Girişi",
    path: "Ana Sayfa › BUGÜNÜN ÖZETİ",
    benefit: "Gün boyunca içtiğiniz suyu, aldığınız kaloriyi, uykunuzu, hareketinizi, ölçümlerinizi ve ilaçlarınızı tek bir bakışta görürsünüz. Kartları kendi önceliğinize göre sıralayarak sabah ilk görmek istediğiniz bilgiyi en üste taşıyabilirsiniz.",
    steps: [
      "Ana Sayfa ekranında BUGÜNÜN ÖZETİ başlığı ve canlı saatin altında yer alan Su, Kalori, Uyku, Aktivite, Kilo/Bel, Kan şekeri, Tansiyon, Belirti ve Vitamin/İlaç satırlarını inceleyin.",
      "Herhangi bir konuda hemen yeni kayıt eklemek için ilgili satırın sağındaki + düğmesine dokunun.",
      "Su ve Kalori satırlarının altındaki ilerleme çubuğundan, profilinizde belirlediğiniz günlük hedefe ne kadar yaklaştığınızı takip edin.",
      "Satırların sırasını değiştirmek için sol baştaki noktalı tutamacı basılı tutup yukarı veya aşağı sürükleyin ve istediğiniz yerde bırakın.",
      "Günün en altında tarih bilgisini ve varsa kalori ya da günlük hatırlatma uyarılarını kontrol edin."
    ]
  },
  {
    id: "home-detail-passive",
    chapterId: "home",
    number: "1.4",
    icon: "ph-toggle-right",
    title: "Günlük Ayrıntılar ve Pasif Takipler",
    path: "Ana Sayfa › Modül Satırı · PASİF TAKİPLER",
    benefit: "O gün kullanmadığınız takip başlıklarını ana ekrandan gizleyerek sade bir görünüm elde edersiniz; üstelik ara verdiğiniz bir takibin eski kayıtları hiçbir zaman silinmez ve istediğiniz gün tek dokunuşla geri açılır.",
    steps: [
      "Ana Sayfa üzerinde herhangi bir modül satırının ortasına dokunarak o güne ait tüm kayıtları gösteren ayrıntı penceresini açın.",
      "Pencerenin üst başlığındaki TAKİP AKTİF düğmesine dokunarak o modülü TAKİP PASİF konumuna alın; satır ana ekrandan kalkar ama eski kayıtlarınız Kayıtlar ekranında saklı kalır.",
      "Pasif yaptığınız bir takibi yeniden açmak için alt gezinme çubuğunun hemen üzerindeki PASİF TAKİPLER sekmesine dokunun.",
      "Açılan panelde pasif modül simgesine dokunun ve açılan pencerede TAKİP PASİF düğmesine tekrar basarak takibi yeniden etkinleştirin.",
      "İşiniz bittiğinde sağ üstteki × düğmesiyle pencereden çıkın."
    ]
  },
  {
    id: "home-wheel-units",
    chapterId: "home",
    number: "1.5",
    icon: "ph-hand-swipe-up",
    title: "Kaydırmalı Değer Seçici ve Birim Değiştirme",
    path: "Sayı, Tarih ve Saat Alanları › Basılı Tut · Birim Düğmeleri",
    benefit: "Küçük ekranlarda klavye açıp rakam yazmakla uğraşmadan tek parmak hareketiyle hızlı, hatasız sayı, tarih ve saat seçebilirsiniz. Süre ve sıvı alanlarında dakika ile saat veya mililitre ile litre arasında anında geçiş yaparak kendi alışkanlığınıza göre giriş yaparsınız.",
    steps: [
      "Sayı, tarih veya saat girilen desteklenen bir kutuya kısa süre basılı tutarak kaydırmalı seçiciyi açın.",
      "Rakam, tarih veya saat sütunlarını parmağınızla yukarı-aşağı kaydırarak istediğiniz değeri seçin ve üstteki toplamı kontrol edin.",
      "İzin verilen alanlarda küsurat veya ek basamak girmek için BASAMAK ya da ONDALIK düğmelerini kullanın; temizlemek için TEMİZLE, vazgeçmek için VAZGEÇ, onaylamak için UYGULA düğmesine dokunun.",
      "Süre girilen alanlarda üstteki dk / saat seçicisinden ya da kutunun sağındaki birim etiketine dokunarak dakikayı saate veya saati dakikaya çevirin.",
      "Su hedefi ve sıvı alanlarında aynı şekilde ml / L seçicisiyle mililitre ve litre arasında kolayca geçiş yapın."
    ]
  },

  // =========================================================================
  // 2. MENÜ VE UYGULAMA AYARLARI
  // =========================================================================
  {
    id: "menu-overview",
    chapterId: "menu",
    number: "2.1",
    icon: "ph-folder-open",
    title: "Menü Penceresi ve Katmanlı Gezinme",
    path: "Üst Çubuk › Menü",
    benefit: "Kişisel profiliniz, görünüm tercihleriniz, dil seçiminiz, veri yedeğiniz ve gizlilik bilgileriniz tek bir düzenli merkezde toplanır. Alt ekranlardan çıkarken her seferinde başa atılmadan doğrudan Menü penceresine dönersiniz.",
    steps: [
      "Üst çubuğun en sağındaki Menü simgesine dokunarak Menü penceresini açın.",
      "Listeden Tema / Görünüm, Language / Dil, Profilim, Ayarlar veya Kullanım ve gizlilik satırlarından dilediğinize dokunun.",
      "Açtığınız alt pencereyi × düğmesiyle kapattığınızda otomatik olarak Menü penceresine geri dönün ve başka bir ayara geçin.",
      "Tüm işlemleriniz bittiğinde Menü penceresinin kendi × düğmesine dokunarak ana ekrana dönün."
    ]
  },
  {
    id: "menu-theme",
    chapterId: "menu",
    number: "2.2",
    icon: "ph-sun-dim",
    title: "Tema / Görünüm",
    path: "Menü › Tema / Görünüm",
    benefit: "Gündüz parlak ışıkta ferah açık görünüm, akşam ise gözünüzü yormayan koyu görünüm kullanarak uygulamayı günün her saatinde rahatça okuyabilirsiniz.",
    steps: [
      "Menü penceresinde Tema / Görünüm satırına dokunun.",
      "Telefonunuzun kendi ayarına uyması için Sistem, aydınlık ekran için Açık veya karanlık ekran için Koyu seçeneğini işaretleyin.",
      "Değişiklik ekrana anında yansır; sağ üstteki × düğmesine basarak Menü penceresine dönün."
    ]
  },
  {
    id: "menu-language",
    chapterId: "menu",
    number: "2.3",
    icon: "ph-translate",
    title: "Language / Dil",
    path: "Menü › Language / Dil",
    benefit: "Tek dokunuşla uygulama dilini Türkçe veya İngilizce olarak değiştirebilir, gerektiğinde yurt dışındaki bir hekime rapor ve ekranları kendi dilinde gösterebilirsiniz.",
    steps: [
      "Menü penceresinde Language / Dil satırına dokunun.",
      "Açılan pencerede Türkçe veya English seçeneğini işaretleyin.",
      "Tüm başlıklar, düğmeler ve rehber metinleri anında seçtiğiniz dile döner; × düğmesiyle Menü penceresine geri dönün."
    ]
  },
  {
    id: "menu-settings-data",
    chapterId: "menu",
    number: "2.4",
    icon: "ph-shield-check",
    title: "Ayarlar & Veri (Yedekleme, Geri Yükleme ve Sıfırlama)",
    path: "Menü › Ayarlar (Ayarlar & Veri)",
    benefit: "Tüm ölçümleriniz, profiliniz, sağlık öykünüz ve IndexedDB üzerinde saklanan tahlil PDF/fotoğraf belgeleriniz buluta gönderilmeden yalnızca cihazınızda tutulur. Yeni çift dosyalı yedekleme sistemi sayesinde en güncel yedeğiniz A → Z sıralamada her zaman en üstte görünür ve geri yükleme sırasında dosyaların eksiksiz eşleşmesi doğrulanır.",
    steps: [
      "Menü penceresinde Ayarlar satırına dokunarak Ayarlar & Veri penceresini açın; Uygulama Hakkında bölümündeki Tanıtımı İzle düğmesiyle ilk karşılama ekranlarını istediğiniz zaman yeniden izleyebilirsiniz.",
      "Yedekleme bölümünde Yedek Kaydet düğmesine dokunduğunuzda iki eşleşen dosya kaydedilir: uygulama, profil, ölçüm ve öykü verileriniz için [Sayaç]GLK[YYAAGG].json (örneğin 999GLK261201.json) ve IndexedDB içindeki tahlil PDF/fotoğraf belgeleriniz için aynı sayaç ve tarihli [Sayaç]GLK[YYAAGG]Tahlil.idb.json (örneğin 999GLK261201Tahlil.idb.json). Açılan pencerede 2. Dosyayı Kaydet düğmesine dokunarak tahlil yedeğini de cihazınıza kaydedin.",
      "Yedek sayacı ilk yedekte 999 ile başlar ve her yeni yedekte 1 azalarak (999, 998, 997… 000) ilerler; böylece klasörlerde varsayılan A → Z sıralamada en son aldığınız yedek en üstte kalır. Sayaç 000’a ulaştığında sonraki yedekte tekrar 999’a döner ve her iki dosyanın içinde yedek alınma zamanı (exportedAt) saklanır.",
      "Yedeği geri yüklemek için Yedeği Yükle düğmesine basarak iki eşleşen dosyayı birlikte veya önce ana .json dosyasını seçin. Yalnızca ana .json dosyasını (örneğin 999GLK261201.json) seçerseniz uygulama hemen veri yazmaz; ekranda eşleşen ikinci dosyanın tam adını (999GLK261201Tahlil.idb.json) göstererek bu dosyayı da seçmenizi ister.",
      "Eşleşen ikinci dosya seçildiğinde doğrulama yapılır, hem ana veriler hem de tüm IndexedDB tahlil belgeleri eksiksiz geri yüklendi uyarısıyla tamamlanır ve açık ekranlar ile ön izlemeler anında güncellenir. İkinci dosyanız yoksa veya ek belgeniz bulunmuyorsa, “İkinci Dosya Yok / Olmadan Devam Et” seçeneğiyle açılan açık UYARI metnini okuyup onay vererek yalnızca ana verilerinizi geri yükleyebilirsiniz.",
      "Tehlikeli Bölge altındaki Yemekleri Sıfırla düğmesi yalnızca yemek listelerini temizler; Her Şeyi Sil düğmesi ise onay penceresinden sonra tüm uygulamayı sıfırlar. Bu adımlardan önce mutlaka Yedek Kaydet yapın."
    ]
  },
  {
    id: "menu-privacy",
    chapterId: "menu",
    number: "2.5",
    icon: "ph-lock-key",
    title: "Kullanım ve Gizlilik",
    path: "Menü › Kullanım ve gizlilik",
    benefit: "Uygulamanın tıbbi cihaz olmadığı, kayıtların yalnızca sizin kontrolünüzde kaldığı ve dış paylaşımın tamamen kendi onayınızla gerçekleştiği konusundaki tüm ilkeleri uygulama içinden ayrılmadan şeffafça inceleyebilirsiniz.",
    steps: [
      "Menü penceresinin en altındaki Kullanım ve gizlilik satırına (veya Kayıtlar ekranının altındaki Kullanım amacı ve gizlilik düğmesine) dokunun.",
      "Uygulama içinde açılan pencerede Kullanım amacı, Cihazda saklanan bilgiler, Paylaşım sizin seçiminizdir, Silme, yedekleme ve cihaz güvenliği, Hatırlatmalar ve doğruluk ile Yayıncı ve iletişim başlıklarını okuyun.",
      "İncelemeyi bitirdiğinizde alttaki TAMAM düğmesine veya sağ üstteki × düğmesine dokunarak geri dönün."
    ]
  },

  // =========================================================================
  // 3. PROFİLİM, SAĞLIK GEÇMİŞİ VE PROFİL ÖZETİ
  // =========================================================================
  {
    id: "profile-basic",
    chapterId: "profile",
    number: "3.1",
    icon: "ph-identification-card",
    title: "Profilim ve Temel Bilgiler",
    path: "Menü › Profilim › Temel bilgiler",
    benefit: "Kişisel bilgilerinizi bir kez girdiğinizde uygulama boyunca her hesaplama ve rapor otomatik olarak size göre şekillenir. Doldurulan alanlar yeşil onay işaretiyle, eksik kalanlar kırmızı sayaçla net biçimde gösterildiği için nerede kaldığınızı hemen görürsünüz.",
    steps: [
      "Menü içinden Profilim satırına dokunun; başlık yanındaki ünlem simgesine basarak Profil açıklaması penceresini okuyabilirsiniz.",
      "Temel bilgiler bölümünü açın; Sana nasıl hitap edelim?, Doğum tarihin nedir?, Boyun kaç santimetre?, Kilon kaç kilogram?, Bel çevresi ve Cinsiyet alanlarını doldurun.",
      "Boy, bel çevresi, cinsiyet ve doğum tarihi girildiğinde Tahmini yağ oranı · RFM değerinin otomatik hesaplandığını görün.",
      "Yaptığınız her değişiklik otomatik olarak kaydedilir; üstteki durum metninden kaydın tamamlandığını kontrol edebilir veya × ile çıkarken son değişikliklerinizin saklanmasını sağlayabilirsiniz."
    ]
  },
  {
    id: "profile-chronic",
    chapterId: "profile",
    number: "3.2",
    icon: "ph-first-aid-kit",
    title: "Sağlık Bilgilerim — Kronik Hastalıklar ve İlişkili İlaçlar",
    path: "Menü › Profilim › Sağlık bilgilerim › Kronik hastalıklar",
    benefit: "Diyabet, yüksek tansiyon, tiroid, astım veya böbrek gibi kronik durumlarınızı ve her biri için kullandığınız ilaçları düzenli kartlar halinde tutarsınız. Böylece yeni bir doktora gittiğinizde hangi ilacı hangi rahatsızlık için kullandığınızı saniyeler içinde eksiksiz aktarabilirsiniz.",
    steps: [
      "Profilim ekranında Sağlık bilgilerim başlığını, ardından Kronik hastalıklar kartını açın.",
      "Hastalık seç veya Hastalık ara kutusundan mevcut durumunuzu seçin; aradığınız rahatsızlık listede yoksa Kendim ekleyeyim seçeneğiyle kendi ifadenizi yazın.",
      "Seçtiğiniz hastalığın altında açılan devam sorularını (devam ediyor mu, yaklaşık tanı yılı, doktorun verdiği evde tansiyon hedefi veya sıvı önerisi gibi) yanıtlayın.",
      "İlaç kullanıyorsanız açılan Bu durum için kullandığın ürünleri ekle alanından mevcut ilaçlarınızı bağlayın veya yeni ürün ekleyin.",
      "Kayıtlı bir hastalığı kaldırmak isterseniz kart üzerindeki silme simgesine dokunun."
    ]
  },
  {
    id: "profile-allergies-history-family",
    chapterId: "profile",
    number: "3.3",
    icon: "ph-heartbeat",
    title: "Sağlık Bilgilerim — Alerjiler, Ameliyatlar ve Aile Öyküsü",
    path: "Menü › Profilim › Sağlık bilgilerim › Alerjiler · Ameliyatlar · Aile öyküsü",
    benefit: "Acil durumlarda veya poliklinik görüşmelerinde en kritik bilgiler olan ilaç/besin alerjileri, geçmiş ameliyatlar, implantlar ve anne-baba hastalık geçmişiniz ayrı ayrı düzenli kartlarda elinizin altında olur.",
    steps: [
      "Alerjiler ve reaksiyonlar bölümünü açıp + ALERJİ KAYDI EKLE düğmesine dokunun; alerjenin adını, türünü (İlaç, Yiyecek, İçecek, Çevresel), yaşadığınız tepkiyi ve yaklaşık tarihini kaydedin.",
      "Ameliyat, kaza ve tedaviler bölümünde + YENİ KAYIT EKLE ile işlem türünü, açıklamasını, tarihini, varsa devam eden etkileri ve implant/protez bilgisini girin.",
      "Aile öyküsü bölümünde her yakınınız için (örneğin Anne veya Baba) ayrı bir kart oluşturup ilgili sağlık durumunu ve yaklaşık tanı yaşını ekleyin.",
      "Hatalı veya artık gerek olmayan bir kartı kart üzerindeki çöp kutusu simgesiyle silin."
    ]
  },
  {
    id: "profile-lifestyle-clinical",
    chapterId: "profile",
    number: "3.4",
    icon: "ph-clipboard-text",
    title: "Sağlık Bilgilerim — Günlük Yaşam, Şikâyetler, Alışkanlıklar, Cihazlar ve Aşılar",
    path: "Menü › Profilim › Sağlık bilgilerim › Alt Kartlar",
    benefit: "Yürüme zorluğu, kulak çınlaması, baş dönmesi gibi süregelen şikâyetlerinizi, sigara/alkol geçmişinizi, kullandığınız tıbbi cihazları ve aşı tarihlerinizi tek bir çatı altında saklayarak sağlık geçmişinizde hiçbir boşluk bırakmazsınız.",
    steps: [
      "Günlük yaşam ve kısıtlılıklar bölümünde yürüme, denge, görme, işitme veya kişisel bakım alanlarında yaşadığınız zorlukları işaretleyip kısa açıklama ekleyin.",
      "Şikâyet hatırlatıcıları başlığı altında size uyan belirtileri seçin; ne zamandan beri sürdüğünü, sıklığını ve son dönemdeki değişimini işaretleyin.",
      "Tütün ve alkol kartında kullanım durumunuzu, yaklaşık süresini ve isterseniz ayrıntılarını belirtin.",
      "Cihazlar ve implantlar ile Aşılar bölümlerinde + YENİ KAYIT EKLE düğmesiyle kullandığınız cihazları ve yaptırdığınız aşıları tarihleriyle kaydedin."
    ]
  },
  {
    id: "profile-labs",
    chapterId: "profile",
    number: "3.5",
    icon: "ph-flask",
    title: "Tahliller ve Kontroller (Süresiz Belge Arşivi)",
    path: "Menü › Profilim › Sağlık bilgilerim › Tahliller ve kontroller",
    benefit: "Kan tahlilleriniz, görüntüleme raporlarınız ve kontrol sonuçlarınız kâğıt yığınları arasında kaybolmaz. Fotoğraf, kamera çekimi veya PDF olarak eklediğiniz tüm belgeler telefonunuzda süresiz bir kişisel tahlil arşivi olarak saklanır ve dilediğiniz an tek dokunuşla görüntülenir.",
    steps: [
      "Sağlık bilgilerim içindeki Tahliller ve kontroller bölümünü açın ve + Tahlil / Kontrol Ekle düğmesine dokunun.",
      "Üstteki seçenekten Tek Tahlil Sonucu veya Çoklu Belge / PDF Paketi türünü seçin.",
      "Tek Tahlil Sonucu için tahlil adını (örneğin HbA1c, Tam Kan Sayımı), tarihini, sonuç değerini ve notunuzu yazın; Çoklu Belge / PDF Paketi için ise Toplu Belge / Tahlil Paketi Başlığı (örneğin 15.10.2025 TAHLİLLERİM), tarih ve not alanını doldurun.",
      "Dosya / PDF Yükle veya Kamera düğmesiyle bir ya da birden fazla fotoğraf ve PDF dosyasını ekleyin, ardından Kaydet düğmesine dokunun.",
      "Kaydettiğiniz belgelerin küçük ön izlemelerine dokunarak tam boyutta inceleyin; dilediğiniz zaman kalem simgesiyle güncelleyin veya çöp kutusu simgesiyle silin."
    ]
  },
  {
    id: "profile-meds",
    chapterId: "profile",
    number: "3.6",
    icon: "ph-pill",
    title: "Vitamin/İlaçlarım (Merkezi Ürün Listesi)",
    path: "Menü › Profilim › Vitamin/İlaçlarım",
    benefit: "Kullandığınız tüm ilaç, vitamin ve takviyeleri tek bir merkezden yönetirsiniz. Burada eklediğiniz veya güncellediğiniz her ürün; Ana Sayfa, Beslenme, Aktivite, Ölçümler ve Sağlık Öyküsü ekranlarının tamamında anında aynı haliyle güncellenir.",
    steps: [
      "Profilim ekranında Vitamin/İlaçlarım başlığını açın.",
      "Yeni ürün eklemek için İlaç ekle düğmesine basıp ürün adı, türü, gücü, kullanım sıklığı, kullanım zamanlaması ve görünmesini istediğiniz modülleri seçip KAYDET düğmesine dokunun.",
      "Mevcut bir ürünün dozunu, saatini veya kullanım tipini değiştirmek için kartındaki düzenleme düğmesini kullanın.",
      "Artık kullanmadığınız bir ürünü silme simgesiyle listeden kaldırın."
    ]
  },
  {
    id: "profile-preferences",
    chapterId: "profile",
    number: "3.7",
    icon: "ph-sliders-horizontal",
    title: "Tercih ve Takiplerim (Adım Adım Kişiselleştirme)",
    path: "Menü › Profilim › Tercih ve Takiplerim",
    benefit: "Uygulamayı kendi yaşam ritminize göre adım adım kurarsınız. Hangi modülleri takip edeceğinizi, günlük su, kalori ve hareket hedeflerinizi, uyku saatlerinizi ve kaçındığınız yiyecekleri sade bir sırayla belirleyerek gereksiz kalabalıktan kurtulursunuz.",
    steps: [
      "Profilim ekranının alt bölümündeki Tercih ve Takiplerim başlığını açın; her alt adım birbirini kapatarak ekranda tek bir odak alanı bırakır.",
      "Günlük hareket ve egzersiz ile Spor ve toparlanma ayrıntıları adımlarında yaptığınız aktiviteleri ve günlük hareket hedefinizi dk veya saat biriminde belirleyin.",
      "Uyku takibi adımında uyku takibini etkinleştirip alışılmış yatış ve uyanış saatlerinizi girin.",
      "Tedavi ve Doktor Özel Önerileri adımında uzman sıvı planınızı, günlük su hedefinizi (ml veya L), kalori hedefinizi ve hareket hedefinizi yazın.",
      "Beslenme tercihleri adımında kaçındığınız yiyecekleri seçin; bu yiyecekler yemek aramasında özel kaçınma rozetiyle işaretlenir.",
      "Takip Modülleri adımında her modülün yanındaki anahtarla Aktif / Pasif durumunu ayarlayın; pasife aldığınız modülde isterseniz Hatırlatmaları da durdur kutusunu işaretleyin."
    ]
  },
  {
    id: "profile-summary",
    chapterId: "profile",
    number: "3.8",
    icon: "ph-file-magnifying-glass",
    title: "Profil Özeti / Kişisel Profil Raporu ve Hızlı Düzenleme",
    path: "Menü › Profilim › Profil özeti (KİŞİSEL PROFİL RAPORU)",
    benefit: "Profilinize girdiğiniz tüm bilgileri başlıklar altında tertemiz bir özet rapor halinde görürsünüz. Bir satırda hata veya değişiklik fark ettiğinizde ilgili bölüme geri dönmeden doğrudan sağdaki portakal kalem simgesiyle saniyeler içinde güncelleyebilirsiniz.",
    steps: [
      "Profilim ekranının en altındaki Profil özeti bölümünü açarak KİŞİSEL PROFİL RAPORU görünümünü inceleyin.",
      "Güncellemek istediğiniz satırın sağındaki portakal renkli kalem simgesine dokunarak hızlı düzenleme penceresini açın.",
      "Değişikliğinizi yapıp KAYDET düğmesine bastığınızda yeni bilgi uygulama genelindeki tüm ekranlara ve raporlara anında yansır.",
      "Fikrinizi değiştirirseniz VAZGEÇ düğmesine dokunun; hiçbir kayıt değişmez. Kaydı kaldırmak isterseniz tek satırdaki Sil düğmesini kullanın.",
      "Üzerinde kırmızı çizgili ve pasif kalem simgesi görünen satırlar (örneğin Tahmini yağ oranı · RFM) otomatik hesaplanan alanlardır; doğrudan düzenlenemez, ilgili boy veya bel ölçüsü değiştiğinde kendiliğinden güncellenir."
    ]
  },

  // =========================================================================
  // 4. YEMEK & SPOR
  // =========================================================================
  {
    id: "lifestyle-nutrition",
    chapterId: "lifestyle",
    number: "4.1",
    icon: "ph-carrot",
    title: "Beslenme — Yemek Arama, Porsiyon ve Öğün Kaydı",
    path: "Yemek & Spor › BESLENME › YEDİKLERİNİ SEÇ / ARA",
    benefit: "Yediklerinizi hızlı arama ve hazır ölçülerle saniyeler içinde kaydeder, günün kalori ve besin dengesini zahmetsizce takip edersiniz. Profilinizde kaçındığınız yiyecekler varsa arama listesinde anında uyarı rozetiyle fark edersiniz.",
    steps: [
      "Alt çubuktan Yemek & Spor sekmesine geçip BESLENME bölümünü açın.",
      "YEDİKLERİNİ SEÇ / ARA kutusuna yemeğin veya içeceğin adını yazın ve sonuç listesinden seçin.",
      "Miktarını ve uygun birimi (Gram, Mililitre, Adet, Porsiyon, Kase, Bardak, Dilim, Fincan) belirleyip EKLE düğmesine dokunun.",
      "Aynı öğünde tükettiğiniz tüm yiyecekleri Yediklerim, İçtiklerim listesinde kontrol edin; gerekirse tarih ve saati düzenleyin.",
      "Alttaki KAYDET düğmesine dokunarak öğünü kaydedin; günlük toplamınız Ana Sayfa üzerindeki Kalori satırında hemen güncellenir."
    ]
  },
  {
    id: "lifestyle-meal-meds",
    chapterId: "lifestyle",
    number: "4.2",
    icon: "ph-pill",
    title: "Öğün İlaçları Kartı",
    path: "Yemek & Spor › BESLENME › ÖĞÜN İLAÇLARI",
    benefit: "Yemekle, yemek öncesi veya yemek sonrası almanız gereken ilaç ve takviyeleri ekran değiştirmeden tam öğün kaydı sırasında tek dokunuşla işaretlersiniz. Sade tam satır kart tasarımı sayesinde ilaç adları kırpılmadan net okunur.",
    steps: [
      "BESLENME bölümünün içindeki ÖĞÜN İLAÇLARI başlığını açın.",
      "İlacı aldığınızı kaydetmek için ilgili ilaç kartının ana alanına dokunun; kart pasif görünümden canlı görünüme geçer ve sağdaki sayaç anında güncellenir.",
      "Günde tek doz olarak tanımlı ilaçlar 1/1 tamamlandığında tekrar basılsa bile fazla sayım yapmaz; öğünle alınan çoklu doz ilaçlar ise her dokunuşta 1/3, 2/3 şeklinde ilerler.",
      "Yanlışlıkla dokunduysanız veya düzenleme yapacaksanız kartın sağındaki kalem simgesine basıp alt kontrol çubuğunu açın; geri al (↻), düzenle, sil veya hatırlatma seçeneklerinden istediğinizi kullanın."
    ]
  },
  {
    id: "lifestyle-food-lists",
    chapterId: "lifestyle",
    number: "4.3",
    icon: "ph-globe",
    title: "Liste Ayarları — Mutfaklar, Diyetler ve Yüklü Listelerim",
    path: "Yemek & Spor › BESLENME › LİSTE AYARLARI › MUTFAK VE DİYET",
    benefit: "Yemek arama listenizi damak tadınıza ve beslenme düzeninize göre tamamen özelleştirirsiniz. Yalnızca kullandığınız mutfak ve diyet listelerini açık tutarak aradığınız yemeğe kalabalık içinde kaybolmadan ulaşırsınız.",
    steps: [
      "BESLENME altında LİSTE AYARLARI ve ardından MUTFAK VE DİYET bölümünü açın.",
      "HAZIR LİSTELER düğmesine dokunarak MUTFAK LİSTELERİ (Türk Mutfağı, İtalyan Mutfağı, Fransız Mutfağı, Alman Mutfağı, İngiliz Mutfağı, Japon Mutfağı, Çin Mutfağı, Hint Mutfağı, Meksika Mutfağı, Tayland Mutfağı) ve hazır diyet listelerini (DASH, Akdeniz tipi, Ketojenik, Paleo, Düşük karbonhidrat, Düşük yağ, Yüksek protein, Vejetaryen, Vegan) görüntüleyin.",
      "İstediğiniz listelerin kutularını işaretleyip Listeleri ekle düğmesine basın.",
      "YÜKLÜ LİSTELERİM başlığından ya da yemek aramasının üstündeki kısaltma rozetlerinden istediğiniz listeyi geçici olarak açıp kapatın.",
      "Arama listesini baştan düzenlemek isterseniz Tüm yemek listesini temizle düğmesini kullanın."
    ]
  },
  {
    id: "lifestyle-diet-custom",
    chapterId: "lifestyle",
    number: "4.4",
    icon: "ph-notebook",
    title: "Diyet / Öğün Düzeni, Kendi Yiyeceğin ve Mutfak Ekleme",
    path: "BESLENME › LİSTE AYARLARI › DİYET/ÖĞÜN DÜZENİ · Yiyeceği düzenle · MUTFAK EKLE",
    benefit: "Evde sık pişirdiğiniz yöresel bir yemeği, özel bir tarifi ya da kişisel diyet hedeflerinizi doğrudan uygulamaya ekleyebilirsiniz. Böylece hazır listelerde olmayan yiyecekler de tam besin değerleriyle öğün hesabınıza katılır.",
    steps: [
      "Diyet planınızı, öğün yapınızı ve kişisel hedeflerinizi belirlemek için LİSTE AYARLARI içindeki DİYET/ÖĞÜN DÜZENİ düğmesine dokunun; ayarlarınızı yapıp KAYDET ile onaylayın.",
      "Mevcut bir yiyeceğin değerlerini güncellemek veya yeni yiyecek tanımlamak için Yiyeceği düzenle penceresini açıp Yiyecek adı, Birim ile Protein, Karbonhidrat, Şeker, Yağ ve Tuz değerlerini girip Kaydet düğmesine basın.",
      "Artık kullanmadığınız bir yiyeceği aynı penceredeki YİYECEĞİ LİSTEDEN KALDIR düğmesiyle çıkarın.",
      "Hazır mutfaklar dışında yeni bir mutfak listesi oluşturmak için HAZIR LİSTELER penceresindeki MUTFAK EKLE düğmesine dokunun; mutfak adını, yiyecek sayısını ve yapay zekâ seçiminizi yapıp MUTFAĞI EKLE adımını izleyin."
    ]
  },
  {
    id: "lifestyle-wizard",
    chapterId: "lifestyle",
    number: "4.5",
    icon: "ph-magic-wand",
    title: "Yemek Sihirbazı (Yapay Zekâ ile Liste Oluşturma)",
    path: "Yemek & Spor › BESLENME › LİSTE AYARLARI › YEMEK SİHİRBAZI",
    benefit: "Diyetisyeninizin verdiği özel listeyi ya da seçtiğiniz bir mutfağa uygun yemekleri tek tek yazmak zorunda kalmazsınız. Yemek Sihirbazı sizin için hazır metni oluşturur; aldığınız yanıtı tek hamlede yemek arama listenize dönüştürür.",
    steps: [
      "BESLENME › LİSTE AYARLARI içindeki YEMEK SİHİRBAZI bölümünü açın; ayrıntılı açıklamayı görmek isterseniz KULLANIM düğmesine dokunun.",
      "Mutfak tercihi alanında hazır bir mutfak seçin veya Ben Yazayım ile kendi mutfağınızı yazın; Diyet listesi ve YEMEK SAYISI alanlarını belirleyin.",
      "YAPAY ZEKÂ MODELİNİ SEÇİNİZ satırından Gemini, GPT, Claude, DeepSeek veya Grok seçeneklerinden birini işaretleyin.",
      "İSTEMİ KOPYALA VE YAPAY ZEKÂYI AÇ düğmesine dokunun; açılan sohbet ekranına metni yapıştırıp gönderin ve gelen yanıtı kopyalayın.",
      "Uygulamaya dönüp ELİMDE YANIT VAR › Liste Yapıştır alanına geçin, Panodan yapıştır düğmesine basın ve LİSTEYE EKLE ile yeni yemeklerinizi arama havuzuna aktarın."
    ]
  },
  {
    id: "lifestyle-activity",
    chapterId: "lifestyle",
    number: "4.6",
    icon: "ph-person-simple-run",
    title: "Aktivite Takibi ve Aktivite Takviyeleri",
    path: "Yemek & Spor › AKTİVİTE · AKTİVİTE TAKVİYELERİ",
    benefit: "Yürüyüşten yüzmeye, ev içi hareketlerden kuvvet antrenmanına kadar tüm hareketlerinizi süre, tempo ve zorluk hissiyle kaydedersiniz. Hareketin tahmini enerji karşılığını anında görür ve sporla birlikte aldığınız takviyeleri aynı ekrandan işaretlersiniz.",
    steps: [
      "Yemek & Spor sekmesinde AKTİVİTE bölümünü açın ve kayıtlı aktivite kartlarından yaptığınız etkinliği seçin.",
      "Aradığınız hareket listede yoksa AKTİVİTE EKLE düğmesine dokunun; adını yazıp seçin veya özel bir ad girdiyseniz açılan listeden en benzer aktivite türünü eşleştirin.",
      "Süre alanını dk veya saat biriminde seçin; aktivite destekliyorsa Tempo (Hafif, Orta, Yüksek) ve zorluk hissini (Rahat, İdeal, Yorucu) işaretleyin.",
      "Tahmini yakılan kalori kutusunun yanındaki bilgi simgesine dokunarak hesaplama ayrıntısını inceleyin.",
      "Spor öncesi veya sporla birlikte aldığınız bir ürün varsa AKTİVİTE TAKVİYELERİ bölümünden işaretleyin ve alttaki KAYDET düğmesiyle aktiviteyi tamamlayın."
    ]
  },
  {
    id: "lifestyle-body",
    chapterId: "lifestyle",
    number: "4.7",
    icon: "ph-scales",
    title: "Kilo, Bel Çevresi ve Tahmini Yağ Oranı",
    path: "Yemek & Spor › KİLO/BEL (veya Ana Sayfa › Kilo/Bel +)",
    benefit: "Kilonuzu, bel çevrenizi ve tahmini yağ oranınızı düzenli aralıklarla kaydederek zaman içindeki gerçek değişiminizi net biçimde görürsünüz. Akıllı geri sayım sayacı önce gün, son günde ise saat olarak bir sonraki ölçüm zamanını size hatırlatır.",
    steps: [
      "Yemek & Spor sekmesinde KİLO/BEL kartını açın veya Ana Sayfa üzerindeki Kilo/Bel satırının + düğmesine dokunun.",
      "Tarih ve saati kontrol edin; Kilo (kg), Bel çevresi (cm), isterseniz ölçülmüş Yağ oranı ve kısa notunuzu girin.",
      "Profilinizde boy, cinsiyet ve doğum tarihi kayıtlıysa Tahmini yağ oranı · RFM değerinin bel ölçünüzle birlikte otomatik hesaplandığını görün.",
      "KAYDET düğmesine dokunun; ölçüm kaydedildiği anda hatırlatma geri sayımı (örneğin 6 gün kaldı → 23 saat kaldı → Ölçüm zamanı) yeni dönem için otomatik sıfırlanır.",
      "Kartın altındaki Profil başlangıç ölçümleri alanından ilk günkü değerlerinizle güncel durumunuzu karşılaştırın."
    ]
  },

  // =========================================================================
  // 5. ÖLÇÜMLER VE AKILLI HATIRLATICI
  // =========================================================================
  {
    id: "measurements-water",
    chapterId: "measurements",
    number: "5.1",
    icon: "ph-drop",
    title: "Su Takibi",
    path: "Ana Sayfa › Su + (veya Ölçümler › Su)",
    benefit: "Gün içinde içtiğiniz her bardak ya da şişe suyu saniyeler içinde işleyerek susuz kalmanın önüne geçersiniz. İlerleme çubuğu sayesinde günlük hedefinizin neresinde olduğunuzu her bakışta görürsünüz.",
    steps: [
      "Ana Sayfa üzerinde Su satırının sağındaki + düğmesine dokunun.",
      "İçtiğiniz miktarı ml veya L biriminde seçip onaylayın.",
      "Gün içinde her su içişinizi ayrı ayrı ekleyin; toplam miktar ve ilerleme çubuğu anında güncellenir.",
      "O günün tüm su girişlerini görmek için Su satırının ortasına dokunun; eski bir kaydı düzeltmek veya silmek için Kayıtlar ekranındaki su filtresini kullanın."
    ]
  },
  {
    id: "measurements-sleep",
    chapterId: "measurements",
    number: "5.2",
    icon: "ph-moon-stars",
    title: "Uyku Takibi",
    path: "Ölçümler › UYKU (veya Ana Sayfa › Uyku +)",
    benefit: "Gece yatarken ve sabah uyandığınızda tek dokunuşla uyku sürenizi kayıt altına alırsınız. Son üç uykunuzu yan yana saat çizelgesinde görerek uyku düzeninizdeki dalgalanmaları kolayca fark edersiniz.",
    steps: [
      "Ölçümler ekranında UYKU kartını açın veya Ana Sayfa üzerindeki Uyku satırının + düğmesine dokunun.",
      "Uyumadan önce UYKU KAYDINI BAŞLAT düğmesine basın; uyku sürerken ana ekranda Sürüyor bilgisi görünür.",
      "Uyandığınızda UYKU KAYDINI BİTİR düğmesine dokunun; bu aşamada açılan uyanma, yorgunluk veya gece bölünmesi gibi durum simgelerinden size uyanları işaretleyip kaydı tamamlayın.",
      "Ana Sayfa üzerindeki Uyku satırına dokunarak SON UYKU SÜRESİ penceresini açın ve son üç uykunuzun saat dağılımını inceleyin."
    ]
  },
  {
    id: "measurements-glucose",
    chapterId: "measurements",
    number: "5.3",
    icon: "ph-drop-half-bottom",
    title: "Kan Şekeri Ölçümü",
    path: "Ölçümler › KAN ŞEKERİ (veya Ana Sayfa › Kan şekeri +)",
    benefit: "Ölçüm cihazınızda gördüğünüz değeri açlık, yemek öncesi, yemek sonrası 2. saat veya kontrol bağlamıyla birlikte saklarsınız. Böylece günün farklı saatlerindeki şeker seyrinizi birbirine karıştırmadan takip edersiniz.",
    steps: [
      "Alt çubuktan Ölçümler sekmesine geçip KAN ŞEKERİ bölümünü açın.",
      "Tarih ve saati kontrol ettikten sonra ölçüm bağlamını seçin: Sabah Açlık, Yemek Öncesi Açlık, Yemek Sonrası Tokluk (2. saat) veya Kontrol.",
      "KAN ŞEKERİ (mg/dL) alanına cihazınızda gördüğünüz değeri yazın veya kaydırmalı seçiciyle belirleyin.",
      "Ölçümle ilişkili bir ilaç aldıysanız alttaki ilaç bölümünden ilgili kartı işaretleyin ve KAYDET düğmesine dokunun.",
      "Hatalı bir ölçümü sonradan düzeltmek için Kayıtlar sekmesinde damla filtresini açın."
    ]
  },
  {
    id: "measurements-bp",
    chapterId: "measurements",
    number: "5.4",
    icon: "ph-heartbeat",
    title: "Tansiyon ve Nabız",
    path: "Ölçümler › TANSİYON (veya Ana Sayfa › Tansiyon +)",
    benefit: "Büyük tansiyon, küçük tansiyon ve nabız ölçümlerinizi tek kayıtta düzenli tutar, doktorunuzun belirlediği evde ölçüm hedefini de yanınızda taşırsınız. Gün içinde birden fazla ölçüm yaptığınızda hepsi saatleriyle ayrı ayrı saklanır.",
    steps: [
      "Ölçümler sekmesinde TANSİYON bölümünü açın.",
      "Ölçüm tarihini ve saatini kontrol edin.",
      "Cihazınızda gördüğünüz BÜYÜK, KÜÇÜK ve NABIZ değerlerini ilgili kutulara girin.",
      "Profilinizde doktorunuzun verdiği ev tansiyon hedefi tanımlıysa üstteki hedef bilgi kartından referansınızı kontrol edin.",
      "KAYDET düğmesine dokunun; günün tüm ölçümlerini Ana Sayfa üzerindeki Tansiyon satırından veya Kayıtlar sekmesinden inceleyin."
    ]
  },
  {
    id: "measurements-symptoms",
    chapterId: "measurements",
    number: "5.5",
    icon: "ph-smiley-nervous",
    title: "Belirti ve Belirti İlaçları",
    path: "Ölçümler › BELİRTİ · BELİRTİ İLAÇLARI",
    benefit: "Baş ağrısı, terleme, titreme, halsizlik veya açlık hissi gibi belirtileri tam yaşandığı saat ve şiddet derecesiyle kaydederek bunların hangi öğün, ilaç veya ölçümle çakıştığını netleştirebilirsiniz.",
    steps: [
      "Ölçümler sekmesinde BELİRTİ bölümünü açın (veya Ana Sayfa üzerindeki Belirti + düğmesine dokunun).",
      "Hazır seçeneklerden (Baş Ağrısı, Terleme, Titreme, Halsizlik, Açlık Hissi) birini ya da birkaçını seçin; aradığınız belirti yoksa + Ekle ile kendi belirtinizi ekleyin.",
      "Açılan şiddet penceresinde Hafif, Orta veya Şiddetli derecesini belirleyin.",
      "Bu belirti için aldığınız bir ilaç veya takviye varsa BELİRTİ İLAÇLARI bölümünden işaretleyin.",
      "KAYDET düğmesine basarak kaydı tamamlayın."
    ]
  },
  {
    id: "measurements-medication",
    chapterId: "measurements",
    number: "5.6",
    icon: "ph-pill",
    title: "Vitamin/İlaç Kartları, Sayaç ve Kalem Alt Menüsü",
    path: "Ölçümler › VİTAMİN/İLAÇ",
    benefit: "Günün ilaçlarını tek dokunuşla ve ekranda dikkat dağıtan uyarı kutuları çıkmadan sessizce kaydedersiniz. Kartın canlı görünüme geçmesi ve sağdaki sayaç rozeti işlemin tamamlandığını anında gösterir; tüm düzenleme ve geri alma araçları kalem alt menüsünde derli toplu durur.",
    steps: [
      "Ölçümler sekmesinde VİTAMİN/İLAÇ bölümünü açın; yeni bir ürün tanımlamak için İLAÇ EKLE düğmesine dokunun.",
      "Açılan pencerede ürün adı, ürün türü, kart rengi, gücü/gramajı, bir kullanımdaki miktar, kullanım sıklığı, kullanım zamanlaması (Günde 1 / Tek Doz, Öğünle, Öğün Öncesi, Öğün Sonrası, Aktivite öncesi, Akşam / gece veya Gerektiğinde), isteğe bağlı günlük hedef adet ve görünmesini istediğiniz modülleri seçip KAYDET düğmesine basın.",
      "İlacı aldığınızda sade kartın üzerine tek kez dokunun; kart canlı hale gelir ve sağdaki sayaç (örneğin 1/1 veya 1/3) anında güncellenir.",
      "Son alımı geri çekmek, ürün bilgilerini değiştirmek, hatırlatma kurmak veya ürünü silmek için kartın sağındaki kalem simgesine dokunarak alt kontrol çubuğunu açın.",
      "Açılan çubukta geri al (↻), düzenle, hatırlat veya sil simgelerinden ihtiyacınız olanı kullanın."
    ]
  },
  {
    id: "measurements-reminders",
    chapterId: "measurements",
    number: "5.7",
    icon: "ph-bell-ringing",
    title: "Akıllı Hatırlatıcı",
    path: "Üst Çubuk › Çan Simgesi (AKILLI HATIRLATICI)",
    benefit: "İlaç saatlerinizi, aktivite günlerinizi, kilo ve bel ölçümlerinizi veya kişisel hatırlatmalarınızı tek bir ekranda toplarsınız. İstediğiniz alarmı tek dokunuşla açıp kapatabilir, telefonunuzun kendi takvimine de kolayca aktarabilirsiniz.",
    steps: [
      "Üst çubuktaki çan simgesine dokunarak AKILLI HATIRLATICI ekranını açın.",
      "Yeni hatırlatma oluştur başlığına dokunun; Ne hatırlatılsın? kutusuna başlığı yazın ve Bir kez ya da Tekrarlayan seçeneğini işaretleyin.",
      "Bir kez için tarih ve saat, Tekrarlayan için saat ve haftanın günlerini (Pzt–Paz) seçip Kaydet düğmesine basın.",
      "Listelenen hatırlatma kartlarında AÇIK / KAPALI düğmesiyle alarmı duraklatın ya da açın; düzenleme ve silme düğmeleriyle kartı güncelleyin.",
      "Hatırlatmanın cihaz takviminizde de çalması için Takvime Aktar düğmesine dokunup indirilen dosyayı telefonunuzun takvim uygulamasıyla açın."
    ]
  },

  // =========================================================================
  // 6. KAYITLAR, RAPORLAR VE SAĞLIK ÖYKÜSÜ
  // =========================================================================
  {
    id: "records-history",
    chapterId: "records",
    number: "6.1",
    icon: "ph-list-dashes",
    title: "Kayıtlar, Dönem Seçimi ve Modül Filtreleri",
    path: "Kayıtlar › KAYITLAR (Geçmiş Veriler)",
    benefit: "Geçmiş günlere ait tüm kayıtlarınız kronolojik düzende elinizin altındadır. İki satırlı modül simgeleriyle istediğiniz veri türlerini birlikte süzebilir, yalnızca incelemek istediğiniz gün ve ölçümlere saniyeler içinde odaklanırsınız.",
    steps: [
      "Alt çubuktan Kayıtlar sekmesine geçin ve KAYITLAR başlığının yanındaki dönem kutusundan 7 Gün, 15 Gün, 30 Gün veya Tümü aralığını seçin.",
      "Altındaki modül filtre simgelerinden (uyku, su, tansiyon, beslenme, kilo/bel, aktivite, belirti, ilaç) görmek istediklerinizi seçin; birden fazla simgeyi aynı anda açık bırakabilirsiniz.",
      "Bir gün başlığına dokunarak o güne ait kayıt kartlarını açın.",
      "Düzeltmek istediğiniz kaydın düzenleme simgesine dokunup güncelleyin; kaldırmak istediğiniz kaydı çöp kutusu simgesiyle silin."
    ]
  },
  {
    id: "records-notes",
    chapterId: "records",
    number: "6.2",
    icon: "ph-note-pencil",
    title: "Notlarım",
    path: "Kayıtlar › Notlarım › Not Ekle",
    benefit: "Doktorunuza sormak istediğiniz soruları, ilaç değişiklik notlarını veya günlük gözlemlerinizi sağlık kayıtlarınızın hemen yanında saklarsınız. İsterseniz önemli bir notu seçtiğiniz tarih ve saatte ekranda bildirim olarak gösterebilirsiniz.",
    steps: [
      "Kayıtlar sekmesinde Notlarım bölümünü açıp Not Ekle düğmesine dokunun.",
      "Notunuz alanına hatırlamak istediğiniz bilgiyi yazın.",
      "Notun zamanı geldiğinde ekranda görünmesini isterseniz Bildirim olarak göster kutusunu işaretleyin; Gösterim tarihi ve saati ile Süreli (dakika belirterek) veya Sürekli seçeneğini belirleyin.",
      "Notu kaydet düğmesine dokunun; kayıtlı notları dilediğiniz zaman aynı bölümden düzenleyin veya silin."
    ]
  },
  {
    id: "records-charts",
    chapterId: "records",
    number: "6.3",
    icon: "ph-chart-line-up",
    title: "Özet ve Raporlar — Takip Grafik ve Verileri",
    path: "Kayıtlar › Özet ve Raporlar › Takip Grafikleri",
    benefit: "Haftalar ve aylar boyunca kan şekerinizin, tansiyonunuzun, kilonuzun, uykunuzun ve günlük alışkanlıklarınızın nasıl seyrettiğini anlaşılır grafikler, ortalama/medyan özetleri ve dönem karşılaştırmalarıyla görürsünüz.",
    steps: [
      "Kayıtlar ekranının en üstündeki Özet ve Raporlar başlığını açın ve Takip Grafikleri düğmesine dokunun.",
      "Üst kısımdan Başlangıç ve Bitiş tarihlerini belirleyin ya da hızlı 7 GÜN, 30 GÜN, 90 GÜN düğmelerinden birini seçin.",
      "Her takip kartının üstündeki özet tablodan ortalama, medyan, en düşük–en yüksek değerleri ve ölçüm sayısını inceleyin; grafiklerin anlamını görmek için başlıktaki ⓘ düğmesine basın.",
      "Tarih ve saatli ayrıntı tablosunu görmek istediğiniz kartın sağ altındaki VERİLERİ GÖSTER anahtarını açın; gizlemek için VERİLERİ GİZLE konumuna getirin.",
      "Grafikleri tarayıcı dosyası olarak saklamak için HTML İNDİR, yazdırmak veya PDF oluşturmak için YAZDIR / PDF düğmesine dokunun; isterseniz alttaki İsteğe bağlı dış paylaşım bölümünden özet metni yapay zekâ araçlarına aktarabilirsiniz."
    ]
  },
  {
    id: "records-story-builder",
    chapterId: "records",
    number: "6.4",
    icon: "ph-file-text",
    title: "Sağlık Öyküsü Oluşturma",
    path: "Kayıtlar › Özet ve Raporlar › Sağlık Öyküsü Oluştur",
    benefit: "Doktor muayenesine giderken dağınık notlar ve tahlil kâğıtları taşımak yerine tüm profilinizi, ilaçlarınızı, tahlil belgelerinizi ve ölçüm özetlerinizi tek bir düzenli sağlık öyküsünde toplarsınız. Hangi bölümün raporda yer alacağını ve sırasını tamamen kendiniz belirlersiniz.",
    steps: [
      "Kayıtlar ekranında Özet ve Raporlar başlığını açıp Sağlık Öyküsü Oluştur düğmesine dokunun.",
      "Sağlık öyküsü - Yeni şikayetler kutusuna bu görüşmede doktorunuza aktarmak istediğiniz yeni durumları kendi cümlelerinizle yazın.",
      "Raporda görünmesini istediğiniz bölümlerin (Temel bilgiler, Sağlık bilgilerim, Tahliller ve kontroller, Vitamin ve ilaçlarım, kayıtlı ölçümler vb.) sağındaki kutuları işaretleyin veya kaldırın.",
      "Bölümlerin sırasını değiştirmek için sollarındaki noktalı tutamacı tutup sürükleyin.",
      "Herhangi bir başlığı açıp içeriği kontrol edin; eksiklik görürseniz satırın sağındaki portakal kalem simgesiyle doğrudan o pencereden düzenleyin (otomatik hesaplanan alanlar kırmızı çizgili pasif kalemle korunur).",
      "En alttaki AYARLAR bölümünde Yerleşim (A4 / PDF veya Mobil) ve Görünüm (Siyah-beyaz veya Renkli) tercihini seçip sağ alttaki ÖNİZLE düğmesine dokunun."
    ]
  },
  {
    id: "records-story-preview",
    chapterId: "records",
    number: "6.5",
    icon: "ph-printer",
    title: "Sağlık Öyküsü Ön İzleme, Son Düzenleme ve Paylaşım",
    path: "Sağlık Öyküsü Oluştur › ÖNİZLE › SAĞLIK ÖYKÜSÜ",
    benefit: "Raporunuzu doktorunuza sunmadan önce tam çıktısı gibi ekranda inceler, gözünüze çarpan en küçük ayrıntıyı bile ön izleme içinden tek dokunuşla düzeltirsiniz. Yazdırılan veya PDF indirilen son belgede düzenleme simgeleri gizlenir; elinizde tertemiz, profesyonel bir sağlık özeti olur.",
    steps: [
      "SAĞLIK ÖYKÜSÜ ön izleme penceresinde tüm başlıkları, sıralamayı, ilaçlarınızı, tahlillerinizi ve ölçüm tablolarınızı gözden geçirin.",
      "Ön izleme sırasında bir değeri düzeltmek isterseniz o satırın sağındaki portakal kalem simgesine dokunun; açılan pencerede değişikliği yapıp KAYDET dediğinizde hem ön izleme hem de uygulamadaki ilgili ekran anında güncellenir.",
      "Belgeyi kâğıda yazdırmak veya cihazın yazdırma penceresinden kaydetmek için YAZDIR / PDF KAYDET düğmesine dokunun.",
      "Doğrudan PDF dosyası olarak indirmek için portakal renkli PDF İNDİR düğmesini kullanın; indirilen belgede hiçbir düzenleme kalemi görünmez.",
      "İşiniz bittiğinde sağ üstteki × düğmesiyle ön izlemeden çıkın."
    ]
  }
];

const ONBOARDING_SLIDES = [
  {
    "id": "intro-video",
    "type": "video",
    "video": {
      "tr": "./assets/video/intro-tr.mp4",
      "en": "./assets/video/intro-en.mp4"
    },
    "title": "GLK AI",
    "desc": "Kişisel sağlık takibinizi kolayca yönetin.",
    "enTitle": "GLK AI",
    "enDesc": "Manage your personal health tracking with ease."
  },
  {
    "id": "step-001",
    "type": "card",
    "stepNumber": 1,
    "image": {
      "tr": "./assets/img/001.webp",
      "en": "./assets/img/001.webp"
    },
    "title": "Profil Sayfalarını Doldurun",
    "desc": "Doktora sunacağınız sağlık öyküsünün doğru oluşması için profil alanlarını eksiksiz ve doğru bilgilerle doldurun.",
    "privacyNote": "Siz dışa aktarmayı veya silmeyi seçmediğiniz sürece tüm verileriniz yalnızca bu cihazda saklanır.\n(yerel depolama / IndexedDB)",
    "enTitle": "Complete Your Profile Pages",
    "enDesc": "Fill in your profile sections completely and accurately so the health history you share with your doctor is generated properly.",
    "enPrivacyNote": "Unless you choose to export or delete them, all your data is stored exclusively on this device.\n(local storage / IndexedDB)"
  },
  {
    "id": "step-002",
    "type": "card",
    "stepNumber": 2,
    "image": {
      "tr": "./assets/img/002TR.webp",
      "en": "./assets/img/002EN.webp"
    },
    "title": "Kişiye Özel Hesaplama ve Raporlar",
    "desc": "Bilgilerinizi bir kez girdiğinizde tüm hesaplamalar ve raporlar size göre uyarlanır.",
    "enTitle": "Personalized Calculations & Reports",
    "enDesc": "Once you enter your details, all calculations and reports are tailored specifically to you."
  },
  {
    "id": "step-003",
    "type": "card",
    "stepNumber": 3,
    "image": {
      "tr": "./assets/img/003TR.webp",
      "en": "./assets/img/003EN.webp"
    },
    "title": "Kişiye Özel Takipler",
    "desc": "Ölçümlerinizi ve günlük alışkanlıklarınızı kaydedin.",
    "enTitle": "Personalized Tracking",
    "enDesc": "Record your measurements and daily habits."
  },
  {
    "id": "step-004",
    "type": "card",
    "stepNumber": 4,
    "image": {
      "tr": "./assets/img/004TR.webp",
      "en": "./assets/img/004EN.webp"
    },
    "title": "Kullanım Detayları",
    "desc": "Uygulamada takıldığınız herhangi bir işlevin kullanımını sol üstteki logonun yanındaki kılavuz linkini açarak detaylı olarak öğrenebilirsiniz.",
    "enTitle": "Usage Details",
    "enDesc": "You can learn how to use any feature in detail by opening the guide link next to the logo in the top-left corner."
  },
  {
    "id": "step-005",
    "type": "card",
    "stepNumber": 5,
    "isFinalCta": true,
    "image": {
      "tr": "./assets/img/005TR.webp",
      "en": "./assets/img/005EN.webp"
    },
    "title": "BAŞLAYALIM",
    "desc": "",
    "enTitle": "LET'S START",
    "enDesc": ""
  }
];
