# GLKAI V66.333 — kişisel günlük sürümü

Tarih: 20 Kasım 2026. Bu dosya teknik inceleme ve yayın hazırlığı kaydıdır; hukuki görüş, CE belgesi, makam kararı veya Google Play onayı değildir.

## Kullanım amacı

Kullanıcının başka cihazlarda gördüğü ölçümleri, alışkanlıklarını, belirtilerini ve notlarını elle kaydetmesi; kendi kayıtlarını görüntülemesi, sayısal özetini alması, kendi zamanladığı hatırlatmaları kurması ve seçtiği bilgileri dışa aktarması. Hastalık teşhisi, klinik risk değerlendirmesi, fizyolojik süreçleri klinik amaçla izleme, tedavi veya doz önerisi amaçlanmaz. Pazarlama, ekranlar ve mağaza açıklaması bu işlevlerle uyumlu tutulmalıdır. Bu amaç beyanı tek başına mevzuat dışında kalma garantisi değildir.

## Yapılan değişiklikler

| Önceki davranış | Yeni davranış |
|---|---|
| Şeker ve tansiyondan normal/anormal/yüksek/düşük sınıfı ve yanıp sönen alarm | Nötr ölçüm kaydı; renk yalnız modül kimliğini gösterir |
| Sıkı/standart/esnek hazır glikoz hedefleri ve girişte klinik renk | Hazır hedefler ve otomatik klinik karşılaştırma kaldırıldı; eski anahtarlar geçmiş veri olarak korunur |
| Tansiyon yükü, anormal oranı ve CV için <%36 hedefi | Klinik oranlar ve hedef yorumu kaldırıldı; ortalama, sayı ve yorumsuz matematiksel değişkenlik korunur |
| Alkol için düşük/orta/yüksek klinik risk | Risk hesapları kaldırıldı; kullanıcının beyan ettiği tüketim kaydı korunur |
| Kilo/hastalık geçmişinden otomatik su, kalori, hareket hedefi | Yeni hedef üretilmez. Kullanıcı isterse kendi takip hedefini girer. Önceki değerler silinmez veya kendiliğinden güncellenmez; önceki sürüm değeri olduğu belirtilir |
| Öğün-glikoz ve aktivite-tansiyon otomatik eşleştirmeleri, ilişki katsayıları | Klinik ilişki çıkarımları ve ilgili rapor panelleri kaldırıldı; zaman çizelgesi ve betimleyici grafikler kalır |
| Klinik yorum, hipoglisemi riski ve kişisel sağlık koçluğu isteyen istem | Yalnız kayıtları düzenleme istemi. Önizleme ve kapsam seçimi; profil varsayılan kapalı; kullanıcı kontrollü kopyalama ve dış hizmet açma |
| Tıbbi içgörü vaat eden tanıtım/yardım/video kartları | Türkçe/İngilizce kişisel günlük açıklamaları; eski tanıtım medyası aktif ilk açılıştan çıkarıldı |
| Doktor raporu izlenimi | Kullanıcı kayıt özeti; veriyi sağlık uzmanına götürme olanağı korunur |

MET ve besin kalorileri yalnız yaklaşık betimleyici tahminlerdir. Kaçınma rozeti garanti değildir; rozetin olmaması alerjen güvenliği anlamına gelmez. İlaç saatleri/dozları kullanıcı girdisidir. Bildirimler için kritik veya acil izleme garantisi verilmez.

## Veri akışı — mevcut web sürümü

- Kalıcı kayıtlar: tarayıcı localStorage. Profil, ilaçlar, ölçümler, günlük, tercihler, notlar ve hatırlatmalar kullanıcı cihazında.
- Otomatik ağ çağrıları: uygulama kaynakları ve aynı kökendeki food-lists JSON dosyaları. Kaynak bağlantıları kullanıcı tıklamasına bağlı. Sağlık kayıtlarını POST eden API, reklam SDK'sı, analitik veya uzaktan hata raporlama bulunmadı.
- Service worker: uygulama dosyalarının yerel önbelleği; sağlık veri tabanı aktarımı değildir.
- Pano: kullanıcı kopyalarsa metin işletim sistemi panosuna çıkar; pano eşitleme/diğer uygulamalar platform ayarlarına bağlıdır.
- Rapor/JSON yedeği: kullanıcı dosyaya kaydeder. Tarayıcı/işletim sisteminin yazdırma, indirme veya bulut hedefleri kullanıcı tercihidir.
- Dış yapay zekâ: sadece hizmetin ana adresi açılır; kayıt URL'ye eklenmez, otomatik API çağrısı veya gönderim yapılmaz. Kullanıcı yapıştırıp gönderirse alıcının veri koşulları geçerlidir.
- Web barındırma: URL/IP gibi teknik erişim kayıtları sunucuya bağlıdır; mevcut yerel test sunucusu erişim isteğini konsola yazar. Gerçek barındırma sağlayıcısı, saklama ve erişim şartları seçilmeden tüm site için sıfır veri iddiası yapılmamalıdır.
- Uygulama hesabı yok. Yerel silme ve JSON yedekleme mevcut. Dışa aktarılmış dosyalar ve alıcıdaki kopyalar yerel silmeyle kaldırılmaz.
- Web sürümünde uygulamaya özel disk şifreleme, PIN veya biyometrik kilit yok; varmış gibi beyan edilmez.

## Tamamlanmamış dış süreçler — yayın engelleri

1. Yayıncı adı ve destek/gizlilik iletişim adresi kullanıcı tarafından sağlanmalı; privacy.html içindeki geliştirme notu gerçek bilgilerle değiştirilmeli.
2. privacy.html aktif, herkese açık HTTPS adresinde yayımlanmalı; Play Console alanına o adres yazılmalı. Yerel LAN adresi mağaza politikası adresi olamaz.
3. Android projesi, imzalı AAB, izin envanteri, hedef API, kilitli ekranda ve yeniden başlatma sonrası bildirim testleri henüz yok. Yeni SDK'lar eklenirse bu veri incelemesi yenilenmeli; Android otomatik bulut yedekleme yapılandırması özellikle kontrol edilmeli.
4. Yayıncı Play geliştirici kimliğini, hesap türünü, gerçek tacir durumunu ve gereken iletişim bilgilerini doğrulamalı. Google'ın hesap özelindeki test ve yayın erişimi koşulları tamamlanmalı.
5. Sağlık uygulaması beyanı gerçek özellikleri kapsamalı (ölçüm günlüğü, ilaç hatırlatmaları dahil); sırf tıbbi cihaz sürecini azaltmak için yanlış kategori seçilmemeli.
6. Veri güvenliği formu SON Android paketindeki tüm kütüphanelere ve gerçek veri akışına göre doldurulmalı. Bu web incelemesi henüz üretilmemiş Android paketi için beyan değildir.
7. Hedef yaş, ülkeler, dil, ücret/abonelik/reklam modeli ve varsa tüketici bilgilendirmeleri belirlenmeli. Çocuklara yönelik yayın kararı ayrıca değerlendirilmeden verilmemeli.
8. AB/AEA kullanım amacı ve işlev kapsamı için geliştiricinin gerekçeli değerlendirmesi dosyalanmalı. Belirsizlik kalırsa yetkin mevzuat uzmanı veya ilgili makamdan görüş alınmalı. Birleşik Krallık/İsviçre ayrıca değerlendirilir.
9. Google Play incelemesi ve varsa ilgili resmî süreçler tamamlanmadan onay/CE veya yükümlülüksüz yayın iddiası kullanılamaz.

## Resmî kaynaklar (20 Kasım 2026 tarihinde incelendi)

- AB MDR, amaç ve kapsam: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=celex%3A32017R0745
- MDCG 2019-11 rev.1 (Haziran 2025): https://health.ec.europa.eu/system/files/2025-06/mdcg_2019_11_en.pdf
- Google Play sağlık içerikleri: https://support.google.com/googleplay/android-developer/answer/16679511?hl=en
- Veri güvenliği: https://support.google.com/googleplay/android-developer/answer/10787469?hl=en
- Kullanıcı verisi/gizlilik: https://support.google.com/googleplay/android-developer/answer/10144311?hl=en
- Geliştirici kimlik bilgileri: https://support.google.com/googleplay/android-developer/answer/13628312?hl=en

Kaynaklar uygulama işlevlerinden ayrı okunmalıdır. Teknik sadeleştirme hukuki sorumlulukları otomatik olarak ortadan kaldırmaz.
