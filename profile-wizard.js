/* User-entered clinical profile. No diagnosis, treatment advice or automatic target setting. */
(() => {
'use strict';
const L=(tr,en)=>({tr,en});
const yn=[['yes','Evet','Yes'],['no','Hayır','No'],['unknown','Bilmiyorum','I don’t know'],['later','Daha sonra','Later']];
const opt=(...a)=>a; const S=(id,tr,en,options,when)=>({id,tr,en,type:'single',options,when});
const M=(id,tr,en,options,when)=>({id,tr,en,type:'multi',options,when});
const T=(id,tr,en,type='text',when)=>({id,tr,en,type,when});
const QYES=(a,id)=>a[id]==='yes';
const sportSelected=a=>Array.isArray(a.types)&&a.types.some(v=>!['none','unknown','later'].includes(v));
const noUnknown=[['none','Yok','None'],['unknown','Bilmiyorum','I don’t know'],['later','Daha sonra','Later']];
const has=(a,id,v)=>Array.isArray(a[id])&&a[id].includes(v);
const condition=(id,tr,en,fields=[])=>({id,label:L(tr,en),questions:[S('status','Bu durum sana söylendi mi?','Have you been told you have this condition?',opt(['current','Evet, hâlen devam ediyor','Yes, current'],['past','Geçmişte vardı','In the past'],['no','Bildiğim kadarıyla yok','None to my knowledge'],['unknown','Bilmiyorum','I don’t know'],['later','Daha sonra','Later'])),...fields,...(!['diabetes','hypertension'].includes(id)?[S('conditionMedicine','Bu durum için hâlen ilaç veya ürün kullanıyor musun?','Do you currently use a medicine or product for this condition?',yn,a=>['current','past'].includes(a.status)),{id:'linkedMeds',tr:'Bu durum için kullandığın ürünleri ekle',en:'Add products used for this condition',type:'medLink',when:a=>QYES(a,'conditionMedicine')&&['current','past'].includes(a.status)}]:[]),T('year','Yaklaşık tanı yılı?','Approximate year of diagnosis?','number',a=>['current','past'].includes(a.status)),T('note','Eklemek istediğin bilgi var mı?','Anything else to add?','text',a=>['current','past'].includes(a.status))]});
const symptomYn=[yn[0],yn[1],['sometimes','Bazen','Sometimes'],yn[2],yn[3]];
const symptom=(id,tr,en,details=[])=>({id,label:L(tr,en),questions:[S('present',tr+' var mı?','Do you experience '+en.toLowerCase()+'?',symptomYn),...details,S('diagnosed','Bu durumla ilgili bir tanı konuldu mu?','Have you received a diagnosis related to this concern?',yn,a=>['yes','sometimes'].includes(a.present)),T('diagnosis','Tanıyı yaz.','Enter the diagnosis.','text',a=>QYES(a,'diagnosed')&&['yes','sometimes'].includes(a.present)),T('onset','Ne zamandan beri?','Since when?','date',a=>['yes','sometimes'].includes(a.present)),S('frequency','Ne sıklıkta oluyor?','How often does it happen?',opt(['constant','Sürekli','Constant'],['sometimes','Aralıklı','Occasionally'],['certain','Belirli durumlarda','In certain situations'],['varies','Değişken','Varies'],['unknown','Bilmiyorum','I don’t know']),a=>['yes','sometimes'].includes(a.present)),S('change','Son dönemde nasıl değişti?','How has it changed recently?',opt(['new','Yeni başladı','New'],['worse','Arttı','Worse'],['same','Değişmedi','Unchanged'],['better','Azaldı','Improved'],['unknown','Bilmiyorum','I don’t know']),a=>['yes','sometimes'].includes(a.present)),S('impact','Günlük yaşamını etkiliyor mu?','Does it affect your daily life?',opt(['no','Hayır','No'],['some','Biraz','Somewhat'],['much','Belirgin şekilde','Significantly'],['unknown','Bilmiyorum','I don’t know']),a=>['yes','sometimes'].includes(a.present)),T('note','Eklemek istediğin bir ayrıntı var mı?','Anything else to add?','text',a=>['yes','sometimes'].includes(a.present))]});
const topics=[
{id:'purpose',label:L('Kullanım amacım','My goals'),color:'#8b80e8',questions:[M('goals','Uygulamayı kullanma hedefiniz nedir?','What are your goals for using the app?',opt(['wellbeing','Genel sağlık','General wellbeing'],['food','Beslenme ve su','Food and water'],['activity','Günlük hareket ve egzersiz','Daily movement and exercise'],['sport','Spor','Sport'],['body','Kilo','Weight'],['bodyMeasures','Vücut ölçüleri','Body measurements'],['glucose','Kan şekeri','Blood glucose'],['bloodPressure','Tansiyon','Blood pressure'],['condition','Sağlık durumları','Health conditions'],['medication','İlaçlar','Medicines'],['supplements','Takviye / Vitamin','Supplements / Vitamins']))]},
{id:'basic',label:L('Temel bilgiler','Basic information'),color:'#60a5fa',questions:[T('name','Sana nasıl hitap edelim?','What would you like us to call you?'),T('birth','Doğum tarihin nedir?','What is your date of birth?','date'),T('height','Boyun kaç santimetre?','Height in centimetres?','number'),T('weight','Kilon kaç kilogram?','Weight in kilograms?','number'),S('sex','Profiline hangi bilgiyi eklemek istersin?','What information would you like to add to your profile?',opt(['female','Kadın','Female'],['male','Erkek','Male'],['other','Diğer','Other'])),S('workField','Çalışma alanınız','Work area',opt(['office','OFİS ÇALIŞANI','OFFICE WORKER'],['physical','GÜÇ GEREKTİREN İŞLER','PHYSICAL LABOUR'],['hazardous','TEHLİKELİ İŞLER','HAZARDOUS WORK'],['outdoor','AÇIK ALAN İŞLERİ','OUTDOOR WORK'],['agriculture','TARIM VE HAYVANCILIK','AGRICULTURE AND LIVESTOCK'],['healthcare','SAĞLIK VE BAKIM HİZMETLERİ','HEALTHCARE AND CARE SERVICES'],['education_service','EĞİTİM VE HİZMET SEKTÖRÜ','EDUCATION AND SERVICE SECTOR'],['other_unspecified','DİĞER','OTHER']))]},
{id:'sleep',label:L('Uyku takibi','Sleep tracking'),color:'#818cf8',questions:[S('track','Uyku düzenini takip etmek ister misin?','Would you like to track your sleep schedule?',[yn[0],yn[1]]),T('wake','Genellikle saat kaçta uyanırsın?','Usual wake-up time?','time',a=>QYES(a,'track')),T('bed','Genellikle saat kaçta uyursun?','Usual bedtime?','time',a=>QYES(a,'track')),S('recordTimes','Uyku ve uyanma saatlerini tek tuşla kaydetmek ister misin?','Would you like to record sleep and wake times with one tap?',[yn[0],yn[1]],a=>QYES(a,'track'))]},
{id:'allergyIntro',label:L('Alerji öyküsü','Allergy history'),color:'#fb7185',questions:[S('hasAllergies','Alerji veya daha önce yaşadığın bir reaksiyon var mı?','Do you have an allergy or a past reaction to record?',yn)]},
{id:'dailyActivity',label:L('Günlük hareket ve egzersiz','Daily movement and exercise'),color:'#facc15',questions:[M('types','Günlük yaşamında hangi hareketleri yapıyorsun?','What movement do you do in daily life?',opt(['home','Ev içi günlük işler','Daily household activities'],['walk','Yürüyüş','Walking'],['homeExercise','Ev içi egzersiz','Exercise at home'],['cycle','Ev bisikleti veya pedal','Indoor cycling or pedals'],['other','Başka','Other'],...noUnknown)),T('other','Başka hangi hareketleri yapıyorsun?','What other movement do you do?','text',a=>has(a,'types','other')),S('frequency','Günlük hareketlerin ne sıklıkta oluyor?','How often do you move in daily life?',opt(['daily','Her gün','Daily'],['weekly','Haftanın bazı günleri','Some days per week'],['irregular','Düzensiz','Irregularly'],['unknown','Bilmiyorum','I don’t know']),sportSelected),T('duration','Bu hareketler genellikle kaç dakika sürüyor?','How many minutes does this movement usually take?','number',sportSelected),S('injury','Hareketini etkileyen bir sakatlığın veya ağrın var mı?','Is movement affected by an injury or pain?',yn),T('injuryDetail','Hangi hareketlerini etkiliyor?','Which movements are affected?','text',a=>QYES(a,'injury'))]},
{id:'sport',label:L('Spor','Sport'),color:'#facc15',questions:[M('types','Hangi aktiviteleri yapıyorsun?','Which activities do you do?',opt(['walk','Yürüyüş','Walking'],['home','Ev içi hareket','Movement at home'],['cycle','Bisiklet veya pedal','Cycling or pedals'],['strength','Kuvvet egzersizi','Strength training'],['swim','Yüzme','Swimming'],['run','Koşu','Running'],['team','Takım sporu','Team sport'],['other','Başka','Other'],...noUnknown)),T('other','Başka hangi aktivite?','What other activity?','text',a=>has(a,'types','other')),S('frequency','Ne sıklıkta hareket ediyorsun?','How often are you active?',opt(['daily','Her gün','Daily'],['weekly','Haftanın bazı günleri','Some days per week'],['irregular','Düzensiz','Irregularly'],['unknown','Bilmiyorum','I don’t know']),sportSelected),T('duration','Bir aktivite genellikle kaç dakika sürüyor?','How many minutes does a session usually last?','number',sportSelected),S('effort','Egzersiz sırasında ne kadar zorlanıyorsun?','How hard does the effort feel during exercise?',opt(['light','Hafif','Light'],['moderate','Orta','Moderate'],['hard','Zorlayıcı','Hard'],['varies','Değişken','Varies'],['unknown','Bilmiyorum','I don’t know']),sportSelected),T('goals','Aktivite veya spor hedefin nedir?','What is your activity or sport goal?','text',sportSelected),S('injury','Hareketi etkileyen bir sakatlığın veya ağrın var mı?','Any injury or pain that affects activity?',yn),T('injuryDetail','Hangi durum ve hangi hareketleri etkiliyor?','What is it and which activities are affected?','text',a=>QYES(a,'injury')),S('recovery','Dinlenme veya toparlanma konusunda zorlanıyor musun?','Do you have difficulties with rest or recovery?',yn,sportSelected),T('recoveryDetail','İstersen açıkla.','Describe if you wish.','text',a=>QYES(a,'recovery')),S('sportProducts','Spor için gıda takviyesi kullanıyor musun? (Protein tozu, kreatin vb.)','Do you use dietary supplements for sport? (Protein powder, creatine, etc.)',[yn[0],['no','Yok, kullanmıyorum','No, I do not use any']],sportSelected),{id:'sportProductsLink',tr:'Kullandığın gıda takviyelerini ekle',en:'Add your dietary supplements',type:'medLink',when:a=>sportSelected(a)&&QYES(a,'sportProducts')}]},
{id:'conditionsIntro',label:L('Kronik hastalıklar','Chronic conditions'),color:'#2dd4bf',questions:[S('hasChronic','Teşhis edilmiş kronik bir hastalığın var mı?','Do you have a diagnosed chronic condition?',yn)]},
{id:'conditions',label:L('Sağlık durumları','Health conditions'),color:'#2dd4bf',children:[
condition('diabetes','Diyabet','Diabetes',[S('type','Söylenen diyabet tipi nedir?','What type were you told?',opt(['t1','Tip 1','Type 1'],['t2','Tip 2','Type 2'],['gestational','Gebelik diyabeti','Gestational'],['other','Başka','Other'],['unknown','Tipini bilmiyorum','Type unknown']),a=>['current','past'].includes(a.status)),M('treatment','Şeker için ne kullanıyorsun?','What do you use for blood sugar?',opt(['insulin','İnsülin','Insulin'],['tablet','Tablet veya başka ilaç','Tablets or other medicine'],...noUnknown),a=>['current','past'].includes(a.status)),{id:'linkedMeds',tr:'Diyabet için kullandığın ilaçları ekle',en:'Add medicines used for diabetes',type:'medLink',when:a=>(has(a,'treatment','insulin')||has(a,'treatment','tablet'))&&['current','past'].includes(a.status)}]),
condition('prediabetes','Prediyabet / gizli şeker','Prediabetes'),condition('insulinResistance','İnsülin direnci','Insulin resistance'),
condition('hypertension','Yüksek tansiyon','High blood pressure',[S('bpHomeTargetKnown','Doktorun evdeki tansiyon ölçümlerin için bir hedef değer belirtti mi?','Did your doctor specify a target for your home blood pressure measurements?',opt(['yes','Evet','Yes'],['no','Hayır','No'],['unknown','Hatırlamıyorum','I don’t remember']),a=>['current','past'].includes(a.status)),T('bpHomeTarget','Doktorun söylediği ev ölçümü hedefini ve koşulunu yaz.','Enter the home measurement target and conditions given by your doctor.','text',a=>QYES(a,'bpHomeTargetKnown')&&['current','past'].includes(a.status)),S('medicine','Tansiyon için ilaç kullanıyor musun?','Do you take blood pressure medicine?',yn,a=>['current','past'].includes(a.status)),{id:'linkedMeds',tr:'Tansiyon için kullandığın ilaçları ekle',en:'Add medicines used for blood pressure',type:'medLink',when:a=>QYES(a,'medicine')&&['current','past'].includes(a.status)}]),
condition('kidney','Böbrekle ilgili durum','Kidney condition',[M('kind','Hangi böbrek durumu söylendi?','What kidney condition were you told?',opt(['stone','Böbrek taşı','Kidney stones'],['ckd','Kronik böbrek hastalığı','Chronic kidney disease'],['dialysis','Diyaliz','Dialysis'],['other','Başka','Other'],['unknown','Bilmiyorum','I don’t know']),a=>['current','past'].includes(a.status)),S('fluidAdvice','Uzman günlük sıvı tüketimi için bir miktar önerdi mi?','Has a clinician provided a daily fluid amount?',yn,a=>['current','past'].includes(a.status)),T('fluidAmount','Önerilen günlük miktar kaç ml?','What is the recommended daily amount in ml?','number',a=>QYES(a,'fluidAdvice')&&['current','past'].includes(a.status)),S('stoneStatus','Böbrek taşıyla ilgili durum nedir?','What is the kidney stone status?',opt(['passed','Taş vardı, düşürdüm','Had a stone and passed it'],['current','Şu anda taşım var','I currently have a stone'],['treated','Tedavi gördüm veya alındı','Treated or removed'],['unknown','Bilmiyorum','I don’t know']),a=>has(a,'kind','stone')&&['current','past'].includes(a.status))]),
condition('coronary','Koroner arter hastalığı','Coronary artery disease'),condition('heartFailure','Kalp yetmezliği','Heart failure'),condition('asthma','Astım','Asthma'),condition('copd','KOAH','COPD'),condition('cancer','Kanser','Cancer'),condition('rheumatism','Romatizma','Rheumatic disease'),condition('osteoporosis','Kemik erimesi','Osteoporosis'),condition('heart','Başka kalp veya damar hastalığı','Other heart or vascular condition'),condition('thyroid','Tiroid','Thyroid condition'),condition('respiratory','Başka solunum yolu hastalığı','Other respiratory condition'),condition('otherCondition','Başka sağlık durumu','Other health condition')]},
{id:'restrictions',label:L('Tedavi ve Doktor Özel Önerileri','Treatment and Doctor’s Specific Recommendations'),color:'#38bdf8',questions:[S('fluidPlan','Uzmanın belirlediği sıvı planın var mı?','Has a professional given you a fluid plan?',yn),S('fluidType','Plan nasıl tanımlandı?','How was the plan described?',opt(['limit','Üst sınır','Maximum'],['target','Hedef','Target'],['other','Başka plan','Other plan'],['unknown','Bilmiyorum','I don’t know']),a=>QYES(a,'fluidPlan')),T('fluidAmount','Söylendiyse günlük miktar kaç ml?','If specified, how many ml per day?','number',a=>QYES(a,'fluidPlan')),T('fluidScope','Hangi sıvıları kapsıyor?','Which fluids are included?','text',a=>QYES(a,'fluidPlan')),T('waterTarget','Günlük su takip hedefin kaç ml?','What is your daily water tracking goal in ml?','number'),T('calorieTarget','Günlük kalori takip hedefin kaç kcal?','What is your daily calorie tracking goal in kcal?','number'),T('exerciseTarget','Günlük hareket hedefin kaç dakika?','What is your daily movement goal in minutes?','number') ]},
{id:'medications',label:L('İlaçlar ve Takviye / Vitamin','Medicines and Supplements / Vitamins'),color:'#a78bfa',repeat:true,questions:[T('name','Ürünün adı nedir?','What is the product called?'),S('kind','Ürün türü nedir?','What kind of product?',opt(['medicine','İlaç','Medicine'],['vitamin','Takviye / Vitamin','Supplement / Vitamin'],['sports','Spor ürünü','Sport supplement'],['herbal','Bitkisel ürün','Herbal product'],['other','Başka','Other'],['unknown','Bilmiyorum','I don’t know'])),M('displayAreas','Hangi ölçüm alanlarında görünsün?','Which measurement sections should show this product?',opt(['glucose','Kan şekeri','Blood glucose'],['pressure','Tansiyon','Blood pressure'],['none','Hiçbiri','None'])),S('reason','Kullanım nedeni nedir?','Why do you use it?',opt(['prevention','Koruyucu amaçla','For prevention'],['condition','Bir sağlık durumu için','For a health condition'],['other','Başka neden','Another reason'],['unknown','Bilmiyorum','I don’t know'])),T('reasonDetail','İstersen ayrıntı ekle.','Add details if you wish.','text',a=>['condition','other'].includes(a.reason)),T('strength','İlacın kaçlık? (Örn. 1000 mg veya 5/160 mg)','What is the medicine strength? (e.g. 1000 mg or 5/160 mg)'),T('dose','Bir kullanımda ne kadar alıyorsun? (Örn. 1 tablet)','How much do you take per dose? (e.g. 1 tablet)'),S('frequency','Ne sıklıkta kullanıyorsun?','How often do you use it?',opt(['daily','Her gün','Daily'],['days','Belirli günler','Selected days'],['occasional','Ara sıra','Occasionally'],['needed','Gerektiğinde','As needed'],['other','Başka','Other'],['unknown','Bilmiyorum','I don’t know'])),M('daypart','Günün hangi zamanlarında?','At what times of day?',opt(['morning','Sabah','Morning'],['noon','Öğle','Midday'],['evening','Akşam','Evening'],['night','Gece','Night'],...noUnknown)),T('time','Biliniyorsa saatleri yaz.','Enter times if known.'),S('meal','Öğünle ilişkisi var mı?','Is it related to meals?',opt(['before','Yemekten önce','Before food'],['with','Yemekle birlikte','With food'],['after','Yemekten sonra','After food'],['none','Bağımsız','Independent'],['unknown','Bilmiyorum','I don’t know'])),S('status','Hâlen kullanıyor musun?','Are you currently using it?',yn)]},
{id:'allergies',label:L('Alerjiler ve reaksiyonlar','Allergies and reactions'),color:'#fb7185',repeat:true,questions:[T('name','Neye karşı reaksiyon yaşadın?','What caused the reaction?'),S('kind','Türü nedir?','What type?',opt(['drug','İlaç','Medicine'],['food','Yiyecek','Food'],['drink','İçecek','Drink'],['environment','Çevresel','Environmental'],['other','Başka','Other'],['unknown','Bilmiyorum','I don’t know'])),T('reaction','Ne gibi bir tepki oldu?','What reaction occurred?'),T('when','Yaklaşık ne zaman oldu?','Approximately when?','date'),T('note','Başka bilgi eklemek ister misin?','Anything else to add?')]},
{id:'history',label:L('Ameliyat, kaza ve tedaviler','Surgery, injury and treatment'),color:'#fbbf24',repeat:true,questions:[S('kind','Hangi tür geçmişi ekliyorsun?','What kind of history?',opt(['surgery','Ameliyat','Surgery'],['accident','Kaza veya yaralanma','Accident or injury'],['hospital','Hastane veya yoğun bakım','Hospital or intensive care'],['other','Başka','Other'])),T('description','Ne oldu veya hangi işlem yapıldı?','What happened or what procedure was done?'),T('when','Yaklaşık tarih veya yıl?','Approximate date or year?','date'),T('effect','Devam eden etkiler','Lasting effects'),T('implants','İmplantlar / protezler','Implants / prostheses')]},
{id:'function',label:L('Günlük yaşam ve kısıtlılıklar','Daily life and limitations'),color:'#34d399',questions:[S('walkingDifficulty','Yürüme veya merdiven çıkmada zorluk yaşıyor musun?','Do you have difficulty walking or climbing stairs?',yn),M('walkingReasons','Yürüme zorluğuna neyin eşlik ettiğini düşünüyorsun?','What do you think contributes to the walking difficulty?',opt(['orthopedic','Ortopedik neden','Orthopedic cause'],['neurological','Nörolojik neden','Neurological cause'],['innerEar','İç kulak kaynaklı','Inner-ear related'],['vitamin','Vitamin veya mineral eksikliği','Vitamin or mineral deficiency'],['medication','İlaç yan etkisi','Medicine side effect'],['psychological','Psikolojik neden','Psychological cause'],['age','Yaşlanmaya bağlı','Age-related'],['other','Başka','Other'],['unknown','Bilmiyorum','I don’t know']),a=>QYES(a,'walkingDifficulty')),T('walkingReasonDetail','Sebebi veya etkilenen durumu yaz.','Describe the reason or affected condition.','text',a=>QYES(a,'walkingDifficulty')),T('medicationName','İlaç yan etkisi olabileceğini düşünüyorsan ilacın adını yaz.','If you think a medicine is involved, enter its name.','text',a=>QYES(a,'walkingDifficulty')&&has(a,'walkingReasons','medication')),S('supplementUse','Vitamin veya mineral için ilaç ya da takviye kullanıyor musun?','Do you use a medicine or supplement for vitamins or minerals?',yn,a=>QYES(a,'walkingDifficulty')&&has(a,'walkingReasons','vitamin')),M('areas','Başka hangi günlük yaşam alanları seni zorluyor?','What other daily activities are difficult?',opt(['balance','Denge veya düşme','Balance or falls'],['vision','Görme','Vision'],['hearing','İşitme','Hearing'],['memory','Hatırlama','Memory'],['care','Kişisel bakım','Personal care'],['other','Başka','Other'],...noUnknown)),T('details','Seçtiğin durumları açıklamak ister misin?','Would you like to describe them?')]},
{id:'symptoms',label:L('Şikâyet hatırlatıcıları','Symptom prompts'),color:'#c6a34a',children:[
symptom('ear','Kulak çınlaması','Tinnitus',[S('side','Hangi kulakta?','Which ear?',opt(['left','Sol','Left'],['right','Sağ','Right'],['both','İkisi','Both'],['unknown','Bilmiyorum','I don’t know']),a=>['yes','sometimes'].includes(a.present))]),
symptom('nose','Burundan nefes alma güçlüğü','Nasal breathing difficulty',[S('side','Hangi tarafta?','Which side?',opt(['left','Sol','Left'],['right','Sağ','Right'],['both','İkisi','Both'],['varies','Değişiyor','Varies'],['unknown','Bilmiyorum','I don’t know']),a=>['yes','sometimes'].includes(a.present))]),
symptom('urinary','Gündüz idrar sıklığında değişiklik','Change in daytime urinary frequency'),symptom('nightUrinary','Gece idrara kalkma','Night-time urination'),symptom('back','Bel veya sırt ağrısı','Back pain'),symptom('dizzy','Baş dönmesi','Dizziness'),symptom('fatigue','Süregelen yorgunluk','Ongoing fatigue'),symptom('breath','Nefes darlığı','Shortness of breath'),symptom('chest','Göğüs ağrısı veya baskı','Chest pain or pressure'),symptom('hearing','İşitmede değişiklik','Hearing change'),symptom('vision','Görmede değişiklik','Vision change'),symptom('memory','Hafızada değişiklik','Memory change'),symptom('bowel','Bağırsak düzeninde değişiklik','Change in bowel habits'),symptom('otherSymptom','Başka bir şikâyet','Another concern')]},
{id:'family',label:L('Aile öyküsü','Family history'),color:'#a5b4fc',repeat:true,questions:[T('relative','Hangi yakınında?','Which relative?'),T('condition','Ailende hangi durum vardı?','What condition was in your family?'),T('age','Biliniyorsa yaklaşık tanı yaşı?','Approximate age at diagnosis if known?','number')]},
{id:'habits',label:L('Tütün ve alkol','Tobacco and alcohol'),color:'#fb923c',questions:[S('tobacco','Sigara veya tütün ürünü kullanıyor musun?','Do you use cigarettes or another tobacco product?',opt(['current','Evet','Yes, currently'],['past','Bıraktım','I quit'],['occasional','Ara sıra','Occasionally'],['never','Hayır, hiç kullanmadım','No, never'],['decline','Belirtmek istemiyorum','Prefer not to answer'])),T('tobaccoYears','Yaklaşık kaç yıldır kullandın ya da kullanıyorsun?','For approximately how many years have you used it?','number',a=>['current','past','occasional'].includes(a.tobacco)),T('tobaccoDetail','Türü veya eklemek istediğin ayrıntıyı yaz.','Enter the product type or any detail.','text',a=>['current','past','occasional'].includes(a.tobacco)),S('alcohol','Alkol tüketiyor musun?','Do you drink alcohol?',opt(['regular','Düzenli','Regularly'],['occasional','Ara sıra','Occasionally'],['no','Hayır','No'],['decline','Belirtmek istemiyorum','Prefer not to answer'])),T('alcoholDetail','Yaklaşık sıklık ve miktar?','Approximate frequency and amount?','text',a=>['regular','occasional'].includes(a.alcohol))]},
{id:'tests',label:L('Tahliller ve kontroller','Tests and checkups'),color:'#4ade80',repeat:true,questions:[T('name','Tahlil veya kontrol adı nedir?','Name of the test or checkup?'),T('date','Tarih nedir?','What was the date?','date'),T('value','Varsa sonuç ve birimi yaz.','Enter result and unit if known.'),T('note','Ek bilgi var mı?','Anything else?')]},
{id:'devices',label:L('Cihazlar ve implantlar','Devices and implants'),color:'#67e8f9',repeat:true,questions:[T('name','Cihaz veya implant nedir?','What is the device or implant?'),T('when','Biliniyorsa tarih?','Date if known?','date'),T('note','Ek bilgi var mı?','Anything else?')]},
{id:'vaccines',label:L('Aşılar','Vaccinations'),color:'#86efac',repeat:true,questions:[T('name','Aşının adı nedir?','What is the vaccine name?'),T('when','Biliniyorsa tarih?','Date if known?','date'),T('note','Ek bilgi var mı?','Anything else?')]}
];
// Additional diagnosed conditions; original IDs and saved answers remain unchanged.
const additionalConditions = [
 [
  "digestive",
  [
   [
    "gerd",
    "Reflü hastalığı (GÖRH)",
    "Gastro-oesophageal reflux disease (GERD)"
   ],
   [
    "chronicGastritis",
    "Kronik gastrit",
    "Chronic gastritis"
   ],
   [
    "pepticUlcer",
    "Mide / onikiparmak bağırsağı ülseri",
    "Peptic ulcer disease"
   ],
   [
    "barrettEsophagus",
    "Barrett özofagusu",
    "Barrett’s oesophagus"
   ],
   [
    "gastroparesis",
    "Gastroparezi (mide boşalmasında gecikme)",
    "Gastroparesis"
   ],
   [
    "achalasia",
    "Akalazya",
    "Achalasia"
   ],
   [
    "functionalDyspepsia",
    "Fonksiyonel dispepsi",
    "Functional dyspepsia"
   ],
   [
    "ibs",
    "İrritabl bağırsak sendromu (IBS)",
    "Irritable bowel syndrome (IBS)"
   ],
   [
    "celiac",
    "Çölyak hastalığı",
    "Coeliac disease"
   ],
   [
    "crohn",
    "Crohn hastalığı",
    "Crohn’s disease"
   ],
   [
    "ulcerativeColitis",
    "Ülseratif kolit",
    "Ulcerative colitis"
   ],
   [
    "microscopicColitis",
    "Mikroskobik kolit",
    "Microscopic colitis"
   ],
   [
    "diverticularDisease",
    "Divertiküler hastalık / divertiküloz",
    "Diverticular disease / diverticulosis"
   ],
   [
    "chronicConstipation",
    "Kronik kabızlık",
    "Chronic constipation"
   ],
   [
    "lactoseIntolerance",
    "Laktoz intoleransı",
    "Lactose intolerance"
   ],
   [
    "shortBowel",
    "Kısa bağırsak sendromu",
    "Short bowel syndrome"
   ],
   [
    "chronicPancreatitis",
    "Kronik pankreatit",
    "Chronic pancreatitis"
   ],
   [
    "pancreaticInsufficiency",
    "Pankreas enzim yetersizliği",
    "Exocrine pancreatic insufficiency"
   ],
   [
    "fattyLiver",
    "Karaciğer yağlanması (MASLD / NAFLD)",
    "Metabolic dysfunction-associated steatotic liver disease (MASLD / NAFLD)"
   ],
   [
    "hepatitisB",
    "Kronik hepatit B",
    "Chronic hepatitis B"
   ],
   [
    "hepatitisC",
    "Kronik hepatit C",
    "Chronic hepatitis C"
   ],
   [
    "autoimmuneHepatitis",
    "Otoimmün hepatit",
    "Autoimmune hepatitis"
   ],
   [
    "cirrhosis",
    "Karaciğer sirozu",
    "Liver cirrhosis"
   ],
   [
    "primaryBiliaryCholangitis",
    "Primer biliyer kolanjit",
    "Primary biliary cholangitis"
   ],
   [
    "primarySclerosingCholangitis",
    "Primer sklerozan kolanjit",
    "Primary sclerosing cholangitis"
   ]
  ]
 ],
 [
  "cardiovascular",
  [
   [
    "dyslipidemia",
    "Kolesterol / kan yağı yüksekliği",
    "High cholesterol / dyslipidaemia"
   ],
   [
    "arrhythmia",
    "Kalp ritim bozukluğu",
    "Heart rhythm disorder"
   ],
   [
    "atrialFibrillation",
    "Atriyal fibrilasyon",
    "Atrial fibrillation"
   ],
   [
    "valveDisease",
    "Kalp kapak hastalığı",
    "Heart valve disease"
   ],
   [
    "peripheralArtery",
    "Periferik arter hastalığı",
    "Peripheral arterial disease"
   ],
   [
    "stroke",
    "İnme / felç öyküsü",
    "History of stroke"
   ],
   [
    "venousInsufficiency",
    "Kronik toplardamar yetmezliği",
    "Chronic venous insufficiency"
   ]
  ]
 ],
 [
  "respiratory",
  [
   [
    "bronchiectasis",
    "Bronşektazi",
    "Bronchiectasis"
   ],
   [
    "pulmonaryFibrosis",
    "Akciğer fibrozisi",
    "Pulmonary fibrosis"
   ],
   [
    "sleepApnea",
    "Obstrüktif uyku apnesi",
    "Obstructive sleep apnoea"
   ]
  ]
 ],
 [
  "neurological",
  [
   [
    "epilepsy",
    "Epilepsi",
    "Epilepsy"
   ],
   [
    "migraine",
    "Migren",
    "Migraine"
   ],
   [
    "parkinsons",
    "Parkinson hastalığı",
    "Parkinson’s disease"
   ],
   [
    "multipleSclerosis",
    "Multipl skleroz (MS)",
    "Multiple sclerosis (MS)"
   ],
   [
    "peripheralNeuropathy",
    "Periferik nöropati",
    "Peripheral neuropathy"
   ],
   [
    "dementia",
    "Demans",
    "Dementia"
   ]
  ]
 ],
 [
  "musculoskeletal",
  [
   [
    "rheumatoidArthritis",
    "Romatoid artrit",
    "Rheumatoid arthritis"
   ],
   [
    "osteoarthritis",
    "Osteoartrit (eklem kireçlenmesi)",
    "Osteoarthritis"
   ],
   [
    "axialSpondyloarthritis",
    "Aksiyel spondiloartrit / ankilozan spondilit",
    "Axial spondyloarthritis / ankylosing spondylitis"
   ],
   [
    "gout",
    "Gut hastalığı",
    "Gout"
   ],
   [
    "lupus",
    "Sistemik lupus eritematozus (SLE)",
    "Systemic lupus erythematosus (SLE)"
   ],
   [
    "sjogrens",
    "Sjögren sendromu",
    "Sjögren’s syndrome"
   ],
   [
    "fibromyalgia",
    "Fibromiyalji",
    "Fibromyalgia"
   ]
  ]
 ],
 [
  "blood",
  [
   [
    "ironDeficiencyAnemia",
    "Demir eksikliği anemisi",
    "Iron deficiency anaemia"
   ],
   [
    "b12DeficiencyAnemia",
    "B12 / folat eksikliği anemisi",
    "Vitamin B12 / folate deficiency anaemia"
   ],
   [
    "thalassemia",
    "Talasemi",
    "Thalassaemia"
   ]
  ]
 ],
 [
  "skin",
  [
   [
    "psoriasis",
    "Sedef hastalığı (psoriasis)",
    "Psoriasis"
   ],
   [
    "atopicEczema",
    "Atopik egzama",
    "Atopic eczema"
   ]
  ]
 ],
 [
  "mentalHealth",
  [
   [
    "depression",
    "Depresyon",
    "Depression"
   ],
   [
    "anxietyDisorder",
    "Anksiyete bozukluğu",
    "Anxiety disorder"
   ],
   [
    "bipolarDisorder",
    "Bipolar bozukluk",
    "Bipolar disorder"
   ]
  ]
 ],
 [
  "urogenital",
  [
   [
    "benignProstate",
    "İyi huylu prostat büyümesi",
    "Benign prostate enlargement"
   ],
   [
    "endometriosis",
    "Endometriozis",
    "Endometriosis"
   ],
   [
    "pcos",
    "Polikistik over sendromu (PKOS)",
    "Polycystic ovary syndrome (PCOS)"
   ]
  ]
 ],
 [
  "eye",
  [
   [
    "glaucoma",
    "Glokom",
    "Glaucoma"
   ],
   [
    "macularDegeneration",
    "Yaşa bağlı makula dejenerasyonu",
    "Age-related macular degeneration"
   ]
  ]
 ]
];
for(const [system,entries] of additionalConditions){for(const [id,tr,en] of entries){const entry=condition(id,tr,en);entry.system=system;topics.find(t=>t.id==='conditions').children.push(entry);}}
// Keep legacy treatment answers available to reports; the redundant question is no longer asked.
const diabetesQuestions=topics.find(t=>t.id==='conditions').children.find(t=>t.id==='diabetes').questions;
diabetesQuestions.find(q=>q.id==='treatment').hiddenInput=true;
diabetesQuestions.find(q=>q.id==='linkedMeds').when=a=>['current','past'].includes(a.status);
const productTopic=topics.find(t=>t.id==='medications');
productTopic.label=L('İlaçlar','Medicines');
const supplementTopic={...productTopic,id:'supplementProducts',label:L('Takviye / Vitamin','Supplement / Vitamin')};
topics.splice(topics.indexOf(productTopic)+1,0,supplementTopic);
const isProductTopic=t=>t && ['medications','supplementProducts'].includes(t.id);
const topicStore=t=>isProductTopic(t)?'medications':t.id;
const supplementKind=k=>['vitamin','sports','herbal'].includes(k);
const belongsToTopic=(t,rec)=>t.id==='supplementProducts'?supplementKind(rec.answers?.kind):!supplementKind(rec.answers?.kind);
let model={},mode='menu',groupId='',topicId='',entryId='',step=0,medContext='',medReturn=null,dialog,view,status,back,next,goalSelectionPending=false,medSyncId='',flowIndex=0,flowQueue=[],editMode=false,editEntryFromProfile=false,wizardBaseline=null;
const english=()=>window.GLKOAITestLanguage?.currentLang==='en'; const txt=x=>x?.[english()?'en':'tr']||''; const say=(tr,en)=>english()?en:tr;
const flat=()=>topics.flatMap(t=>t.children||[t]); const getTopic=id=>flat().find(t=>t.id===id); const labels=(q,val)=>{const xs=Array.isArray(val)?val:[val];return xs.map(v=>{const o=q.options?.find(k=>k[0]===v);return o?o[english()?2:1]:String(v)}).join(', ')};
function element(tag,cls,text,parent=view){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;parent.appendChild(e);return e}
function getData(t){const x=model[topicStore(t)];if(!x)return {};if(!t.repeat)return {...(x.answers||{})};return {...(x.entries?.find(e=>e.id===entryId)?.answers||{})}}
function localDay(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function setData(t,a,complete=false){const key=topicStore(t),old=model[key]||{};if(t.repeat){const entries=[...(old.entries||[])];const i=entries.findIndex(e=>e.id===entryId);const rec={...(i<0?{}:entries[i]),id:entryId,answers:a,updatedAt:new Date().toISOString(),updatedLocalDate:localDay(),complete};if(medContext){rec.links=[...new Set([...(rec.links||[]),medContext])];}if(i<0)entries.push(rec);else entries[i]=rec;model[key]={...old,entries};}else model[key]={...old,answers:a,updatedAt:new Date().toISOString(),updatedLocalDate:localDay(),...(t.id==='basic' && a.weight && a.weight!==old.answers?.weight ? {weightRecordedDate:localDay()} : {}),complete};}
function productStrengthParts(value){const text=String(value||'').trim();const m=text.match(/^([0-9]+(?:[.,][0-9]+)?(?:\s*\/\s*[0-9]+(?:[.,][0-9]+)?)*)\s*mg$/i);return {strengthText:text,dose:m?m[1].replace(/\s/g,''):''}}
function syncWizardProduct(list,rec,id){
 const products=list.map(item=>({...item}));const owned=products.findIndex(m=>m.wizardSourceId===id);
 if(!rec||!rec.complete||rec.answers?.status!=='yes'||!String(rec.answers?.name||'').trim()){
  if(owned>=0){products.splice(owned,1);return {products,changed:true}}return {products,changed:false};
 }
 const a=rec.answers,name=String(a.name).trim(),key=x=>typeof normalizeMedName==='function'?normalizeMedName(x):String(x||'').trim().toLocaleLowerCase('tr');
 if(name.includes(','))return {products,changed:false,invalidName:true};
 if(products.some((m,i)=>i!==owned&&key(m.name)===key(name)&&!!m.wizardSourceId))return {products,changed:false,conflict:true};
 let index=owned;if(index<0)index=products.findIndex(m=>key(m.name)===key(name));
 if(owned>=0&&products.some((m,i)=>i!==owned&&key(m.name)===key(name)))return {products,changed:false,conflict:true};
 if(index>=0&&products[index].wizardSourceId&&products[index].wizardSourceId!==id){return {products,changed:false,conflict:true}}
 const strength=productStrengthParts(a.strength),prior=index>=0?products[index]:null;
 const oldStrength=String(prior?.strengthText|| (prior?.dose?prior.dose+' mg':'')).trim();
 if(prior&&owned<0&&oldStrength&&strength.strengthText&&oldStrength.replace(/\s/g,'').toLocaleLowerCase('tr').replace(/,/g,'.')!==strength.strengthText.replace(/\s/g,'').toLocaleLowerCase('tr').replace(/,/g,'.')){return {products,changed:false,conflict:true}}
 const adopted=!!prior&&owned<0;
 const links=Array.isArray(rec.links)?[...rec.links]:[];
 if(adopted){[['isDiabetesMed','diabetes'],['isBpMed','hypertension'],['isAnticoagulantMed','anticoag'],['isGlucoseMed','glucose'],['isOtherMed','other']].forEach(([flag,link])=>{if(prior[flag]===true&&!links.includes(link))links.push(link)});rec.links=links;}
 const isSupplement=['vitamin','sports','herbal'].includes(a.kind);
 const product={...(prior||{}),name,...strength,color:prior?.color||'#a78bfa',wizardSourceId:id,productKind:a.kind||'unknown',intakeAmount:String(a.dose||'').trim(),frequency:a.frequency||'',daypart:Array.isArray(a.daypart)?[...a.daypart]:[],time:String(a.time||'').trim(),meal:a.meal||'',isDiabetesMed:Array.isArray(a.displayAreas)?a.displayAreas.includes('glucose'):links.includes('diabetes')||(adopted&&prior.isDiabetesMed===true),isBpMed:Array.isArray(a.displayAreas)?a.displayAreas.includes('pressure'):links.includes('hypertension')||(adopted&&prior.isBpMed===true),isGlucoseMed:Array.isArray(a.displayAreas)?a.displayAreas.includes('glucose'):links.some(link=>['prediabetes','insulinResistance','glucose'].includes(link))||(adopted&&prior.isGlucoseMed===true),isAnticoagulantMed:a.kind==='bloodthinner'||links.includes('anticoag')||(adopted&&prior.isAnticoagulantMed===true),isOtherMed:!links.length||isSupplement||links.some(link=>!['diabetes','hypertension','anticoag'].includes(link))||(adopted&&prior.isOtherMed===true)};
 if(index<0)products.push(product);else products[index]=product;
 return {products,changed:true};
}
function save(){try{const p=DataManager.getProfile()||{};let copy={...p,clinicalWizard:{version:3,topics:model}};let medsChanged=false;if(topicId==='basic'){const a=model.basic?.answers||{};for(const k of ['name','birth','height','weight','workField','workFieldCustom'])if(Object.hasOwn(a,k))copy[k]=a[k];if(Object.hasOwn(a,'sex'))copy.gender=({male:'erkek',female:'kadın'})[a.sex]||'';}if(topicId==='restrictions'){const a=model.restrictions?.answers||{};for(const k of ['waterTarget','calorieTarget','exerciseTarget'])if(Number(a[k])>0)copy[k]=Number(a[k]);}if(medSyncId){const rec=(model.medications?.entries||[]).find(item=>item.id===medSyncId);const result=syncWizardProduct(Array.isArray(p.medications)?p.medications:[],rec,medSyncId);if(result.invalidName){status.textContent=say('Ürün adında virgül kullanma; adları ayrı ayrı kaydet.','Do not use commas in product names; record products separately.');return false}if(result.conflict){status.textContent=say('Bu adla farklı bir ürün var. İsim veya gücü kontrol et.','Another product uses this name. Check its name or strength.');return false}if(result.changed){copy.medications=result.products;medsChanged=true}}const goal=model.restrictions?.answers?.glucoseGoal;const useGoal=false;copy=DataManager.saveProfile(copy,wizardBaseline);wizardBaseline=DataManager.getProfileSnapshot?.()||null;model=copy.clinicalWizard?.topics||model;if(['basic','restrictions','kidney'].includes(topicId)){if(typeof loadProfile==='function')loadProfile();if(copy.exerciseTarget&&typeof applyExerciseTargetToActivityGoal==='function')applyExerciseTargetToActivityGoal(copy.exerciseTarget);if(typeof updateHeaderStats==='function')updateHeaderStats();if(typeof renderList==='function')renderList();}if(typeof window.renderHomeBpTarget==='function')window.renderHomeBpTarget();goalSelectionPending=false;medSyncId='';if(medsChanged){try{if(typeof renderMainPageMeds==='function')renderMainPageMeds();if(typeof renderProfileMeds==='function')renderProfileMeds();if(typeof renderProfileBpMeds==='function')renderProfileBpMeds();if(typeof renderProfileAnticoagulantMeds==='function')renderProfileAnticoagulantMeds();if(typeof renderProfileGlucoseMeds==='function')renderProfileGlucoseMeds();if(typeof renderProfileOtherMeds==='function')renderProfileOtherMeds();if(typeof renderGlucoseEntryMeds==='function')renderGlucoseEntryMeds();if(typeof renderBpEntryMeds==='function')renderBpEntryMeds();if(typeof renderNutritionMeds==='function')renderNutritionMeds();}catch(e){console.error('Medicine display refresh:',e)}}if(useGoal){const select=document.getElementById('profMode');if(select)select.value=goal;}if(topicId==='sleep'&&window.SleepTracker)window.SleepTracker.render();status.textContent=say('Kaydedildi.','Saved.');return true}catch(e){status.textContent=say('Kaydedilemedi. Tekrar dene.','Could not save. Please try again.');return false}}
const flowMap={wellbeing:['sleep','allergyIntro','allergies','conditionsIntro','conditions','history','function','symptoms','family','habits','tests','devices','vaccines'],food:['restrictions','allergies'],activity:['dailyActivity','function','restrictions'],sport:['sport','function','restrictions'],body:[],bodyMeasures:[],glucose:['conditions','restrictions'],bloodPressure:['conditions'],condition:['conditions','history','symptoms','family','tests','devices'],medication:['medications','allergies'],supplements:['supplementProducts','allergies']};
function selectedGoals(){return model.purpose?.answers?.goals||[]}
function basicAnswersComplete(){const a=model.basic?.answers||{};return typeof a.name==='string'&&!!a.name.trim()&&typeof a.birth==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(a.birth)&&Number(a.height)>=3&&Number(a.weight)>0&&['female','male','other','unknown'].includes(a.sex)}
function returnToFlow(){if(editEntryFromProfile){if(!save())return;editMode=false;editEntryFromProfile=false;dialog.close();return}editMode=false;startFlow(1)}

function goalContext(t,q){
 if(!t)return '';
 if(t.id==='basic')return say('TEMEL BİLGİLER','BASIC INFORMATION');
 if(t.id==='purpose')return say('KULLANIM HEDEFLERİ','TRACKING GOALS');
 const subject=medContext||t.id;
 const parent=topics.find(section=>section.id===subject||section.children?.some(child=>child.id===subject));
 if(!parent)return '';
 const chosen=selectedGoals();
 const matches=chosen.filter(goal=>{
   if(!flowMap[goal]?.includes(parent.id))return false;
   if(parent.id==='conditions'&&subject==='diabetes'&&goal==='bloodPressure')return false;
   if(parent.id==='conditions'&&subject==='hypertension'&&goal==='glucose')return false;
   if(parent.id==='restrictions'&&q){if(q.id==='glucoseGoal'&&goal!=='glucose')return false;if(q.id==='exerciseTarget'&&!['activity','sport'].includes(goal))return false;if(!['glucoseGoal','exerciseTarget'].includes(q.id)&&goal!=='food')return false;}
   return true;
 });
 const opts=topics.find(section=>section.id==='purpose').questions[0].options;
 return opts.filter(option=>matches.includes(option[0])).map(option=>option[english()?2:1]).join(' · ');
}
function renderGoalContext(t,q){const label=goalContext(t,q);if(label)element('div','pw-goal-context',label)}

function buildFlow(){const goals=selectedGoals();const chosen=new Set(goals.flatMap(g=>flowMap[g]||[]));const allergyAnswer=model.allergyIntro?.answers?.hasAllergies;const chronicAnswer=model.conditionsIntro?.answers?.hasChronic;if(goals.includes('wellbeing')&&allergyAnswer!=='yes'&&!goals.some(g=>['food','medication','supplements'].includes(g)))chosen.delete('allergies');if(goals.includes('wellbeing')&&chronicAnswer!=='yes'&&!goals.some(g=>['glucose','bloodPressure','condition'].includes(g)))chosen.delete('conditions');const order=['sleep','allergyIntro','allergies'];const sections=[...order.filter(id=>chosen.has(id)),...topics.filter(t=>chosen.has(t.id)&&!order.includes(t.id)).map(t=>t.id)];return ['basic','purpose',...sections]}
function startFlow(index){flowQueue=buildFlow();flowIndex=Math.max(0,index);groupId='';topicId='';entryId='';medContext='';medReturn=null;step=0;if(flowIndex>=flowQueue.length){mode='summary';render();return}const section=topics.find(t=>t.id===flowQueue[flowIndex]);if(!section){mode='summary';render();return}if(section.children){groupId=section.id;mode='group';render()}else showTopic(section)}
function visibleQuestions(t){const a=getData(t),goals=selectedGoals();return t.questions.filter(q=>{if(q.hiddenInput)return false;if(q.type==='medLink'||['conditionMedicine','sportProducts'].includes(q.id))return false;if(isProductTopic(t)&&q.id==='kind')return false;if(editMode)return !q.when||q.when(a);if(t.id==='sport'&&['sportProducts','sportProductsLink'].includes(q.id)&&!goals.includes('supplements'))return false;if(t.id==='restrictions'){if(q.id==='glucoseGoal'&&!goals.includes('glucose'))return false;if(q.id==='exerciseTarget'&&!goals.some(g=>['activity','sport'].includes(g)))return false;if(!['glucoseGoal','exerciseTarget'].includes(q.id)&&!goals.includes('food'))return false;}return !q.when||q.when(a)})}
function visibleChildren(group){if(editMode)return group.children;const goals=selectedGoals();if(group.id==='conditions'&&!goals.includes('condition')&&!goals.includes('wellbeing'))return group.children.filter(c=>(c.id==='diabetes'&&goals.includes('glucose'))||(c.id==='hypertension'&&goals.includes('bloodPressure')));return group.children}

function addButton(label,handler,cls='pw-option'){const b=element('button',cls,label);b.type='button';b.addEventListener('click',handler);return b}
function menu(){mode='menu';groupId='';medContext='';medReturn=null;render()}
function showTopic(t){topicId=t.id;entryId='';medContext='';medReturn=null;if(t.repeat){mode='entries';}else{step=0;mode='question';}render()}
function promptList(){mode='menu';render()}
function render(){view.replaceChildren();back.disabled=false;back.textContent=say('GERİ','BACK');next.textContent=say('DEVAM','CONTINUE');
 if(mode==='menu'){back.disabled=!editMode;next.textContent=editMode?say('BİTTİ','DONE'):say('ÖZET','SUMMARY');element('div','pw-eyebrow',say('PROFİL SİHİRBAZI','PROFILE WIZARD'));element('h3','pw-question',editMode?say('Hangi bilgiyi düzenlemek istersin?','Which information would you like to edit?'):say('Hangi bölümü doldurmak istersin?','Which section would you like to complete?'));element('p','pw-hint',say('Bir konu seç; soruları tamamlayınca listeye dönersin. Açılmayan konular yanıtlanmamış kalır.','Choose a topic; return to the list after answering. Unopened topics remain unanswered.'));element('p','pw-hint',say('Bu bilgiler profil özetinde ve raporda saklanır. Kullanıldığı onaylanan ilaçlar ilaç listesine eklenir; hatırlatıcılar ayrıca ayarlanır.','Answers are saved in your profile summary and report. Confirmed current medicines are added to the medicine list; reminders are set separately.'));[...topics.filter(t=>t.id==='basic'),...topics.filter(t=>t.id==='purpose'),...topics.filter(t=>!['basic','purpose'].includes(t.id))].forEach(t=>{const b=addButton(txt(t.label),()=>{if(t.children){groupId=t.id;mode='group';render()}else showTopic(t)});b.style.borderLeft='4px solid '+t.color; const data=isProductTopic(t)?{entries:(model.medications?.entries||[]).filter(rec=>belongsToTopic(t,rec))}:model[t.id]; const childHasData=t.children?.some(c=>model[c.id] && (Object.keys(model[c.id].answers||{}).length || model[c.id].entries?.length)); const hasData=!!(data && (Object.keys(data.answers||{}).length || data.entries?.length)) || childHasData; if(hasData){b.classList.add('pw-recorded');element('small','pw-topic-status',say('Kaydı var','Has entries'),b)}});return}
 if(mode==='group'){const group=topics.find(t=>t.id===groupId);next.textContent=say('BİTTİ','DONE');renderGoalContext(group);element('div','pw-eyebrow',txt(group.label));element('h3','pw-question',say('Bir konu seç','Choose a topic'));if(group.id==='symptoms')element('p','pw-hint',say('Bu sorular değişiklikleri hatırlatmak içindir; tanı koymaz. Ani veya ağır bir durumda sihirbazı beklemeden acil yardım al.','These prompts do not provide a diagnosis. Seek urgent help for sudden or severe symptoms rather than waiting for the wizard.'));visibleChildren(group).forEach(t=>{const b=addButton(txt(t.label),()=>showTopic(t));const data=model[t.id];if(Object.keys(data?.answers||{}).length||data?.entries?.length){b.classList.add('pw-recorded');element('small','pw-topic-status',data?.complete?say('Tamamlandı','Complete'):say('Kısmi','Partial'),b)}});return}
 if(mode==='entries'){const t=getTopic(topicId);next.textContent=say('BİTTİ','DONE');renderGoalContext(t);element('div','pw-eyebrow',medContext ? say('HASTALIKLA İLİŞKİLİ İLAÇLAR','LINKED MEDICINES') : txt(t.label));element('h3','pw-question',say('Kayıtların','Your entries'));if(isProductTopic(t))element('p','pw-hint',say('Hâlen kullanıldığı onaylanan ilaç ve takviyeler uygulama listesine eklenir. Kullanım saatleri burada saklanır; hatırlatıcılar ayrıca ayarlanır.','Confirmed current medicines and supplements are added to the app. Times are saved here; reminders are set separately.'));const all=model[topicStore(t)]?.entries||[];const items=isProductTopic(t)?all.filter(rec=>belongsToTopic(t,rec)):all;items.forEach(rec=>{const row=element('div','pw-entry-row');const label=(rec.answers?.name||rec.answers?.description||rec.answers?.condition||say('Adsız kayıt','Unnamed entry'))+(rec.answers?.strength?' · '+rec.answers.strength:'');const edit=element('button','pw-option pw-recorded',label,row);edit.type='button';edit.addEventListener('click',()=>{entryId=rec.id;step=0;mode='question';render()});const remove=element('button','pw-entry-remove',medContext?say('Bağı kaldır','Unlink'):say('Kaldır','Remove'),row);remove.type='button';remove.addEventListener('click',()=>{if(remove.dataset.confirm!=='yes'){remove.dataset.confirm='yes';remove.textContent=say('Onayla','Confirm');return}const previous=model[topicStore(t)];const entries=medContext?(previous.entries||[]).map(x=>x.id===rec.id?{...x,links:(x.links||[]).filter(v=>v!==medContext)}:x):(previous.entries||[]).filter(x=>x.id!==rec.id);model[topicStore(t)]={...previous,entries};if(isProductTopic(t))medSyncId=rec.id;if(!save()){model[topicStore(t)]=previous;return}render()})});if(t.id==='medications'&&medContext){const other=all.filter(rec=>!(rec.links||[]).includes(medContext));if(other.length){element('p','pw-hint',say('Mevcut bir ilacı ilişkilendir:','Link an existing medicine:'));other.forEach(rec=>addButton((rec.answers?.name||say('Adsız kayıt','Unnamed entry'))+(rec.answers?.strength?' · '+rec.answers.strength:''),()=>{const previous=model[t.id];model[t.id]={...previous,entries:previous.entries.map(x=>x.id===rec.id?{...x,links:[...new Set([...(x.links||[]),medContext])]}:x)};medSyncId=rec.id;if(!save()){model[t.id]=previous;return}render()}))}const appMeds=(DataManager.getProfile()?.medications||[]).filter(m=>m?.name&&!all.some(rec=>rec.id===m.wizardSourceId||String(rec.answers?.name||'').trim().toLocaleLowerCase('tr')===String(m.name).trim().toLocaleLowerCase('tr')));if(appMeds.length){element('p','pw-hint',say('Profildeki mevcut ürünlerden ilişkilendir:','Link a product already in your profile:'));appMeds.forEach(m=>addButton(String(m.name)+(m.strengthText?' · '+m.strengthText:(m.dose?' · '+m.dose+' mg':'')),()=>{const previous=model[t.id]||{};const id='e'+Date.now()+Math.random().toString(36).slice(2,7);const answers={name:String(m.name),kind:m.productKind||'medicine',strength:m.strengthText||(m.dose?m.dose+' mg':''),dose:m.intakeAmount||'',frequency:m.frequency||'',daypart:m.daypart||[],time:m.time||'',meal:m.meal||'',status:'yes'};model[t.id]={...previous,entries:[...(previous.entries||[]),{id,answers,links:[medContext],complete:true,updatedAt:new Date().toISOString(),updatedLocalDate:localDay()}]};medSyncId=id;if(!save()){model[t.id]=previous;return}render()}))}}addButton(t.id==='allergies'?say('+ ALERJİ KAYDI EKLE','+ ADD ALLERGY'):say('+ YENİ KAYIT EKLE','+ ADD ENTRY'),()=>{entryId='e'+Date.now()+Math.random().toString(36).slice(2,7);if(isProductTopic(t))setData(t,{kind:t.id==='supplementProducts'?'vitamin':'medicine'},false);step=0;mode='question';render()});return}
 if(mode==='summary'){next.textContent=say('KAPAT','CLOSE');element('h3','pw-question',say('Profil özeti','Profile summary'));const text=summaryText(model,english());element('pre','pw-summary-text',text||say('Henüz bilgi girilmedi.','No information entered.'));return}
 const t=getTopic(topicId), qs=visibleQuestions(t);step=Math.max(0,Math.min(step,qs.length-1));const q=qs[step],a=getData(t);if(!q){return menu()};renderGoalContext(t,q);element('div','pw-eyebrow',txt(t.label)+' · '+(step+1)+' / '+qs.length);element('h3','pw-question',english()?q.en:q.tr);if(q.id==='glucoseGoal')element('p','pw-hint',say('Bunlar uygulamanın mevcut aralıklarıdır. Kişisel hedefini sağlık uzmanıyla belirleyebilirsin.','These are the app’s existing ranges. Discuss your personal target with a health professional.'));
 if(t.id==='sleep'&&q.id==='recordTimes'&&a.recordTimes==='yes'){element('p','pw-hint',say('Uyku takip modülü etkinleştirildi. Ölçümler bölümünde uyku ve uyanma saatlerini tek tuşla kaydedebilirsin. Uykuya dalma güçlüğü, gece uyanma, dinlenmemiş uyanma ve idrar için uyanma durumlarını modülde işaretlemeyi unutma.','Sleep tracking is enabled. Record sleep and wake times with one tap in Measurements. Remember to mark difficulty falling asleep, night waking, unrefreshed waking and waking to urinate.'));}if(q.type==='medLink'){element('p','pw-hint',say('Yeni ilaç ekleyebilir veya mevcut bir ilacı ilişkilendirebilirsin.','Add a new medicine or link an existing one.'));addButton(say('İLAÇLARI AÇ','OPEN MEDICINES'),()=>{if(!save())return;medReturn={topicId,step,groupId};medContext=topicId;topicId='medications';entryId='';mode='entries';render()});return}
 if(q.type==='single'||q.type==='multi'){element('p','pw-hint',q.type==='multi'?say('Birden fazla seçebilirsin.','Choose more than one.'):say('Bir seçenek seçebilir veya daha sonra dönebilirsin.','Choose an option or return later.'));(t.id==='medications'&&q.id==='kind'&&!medContext&&!editMode&&selectedGoals().includes('supplements')!==selectedGoals().includes('medication')?q.options.filter(o=>selectedGoals().includes('supplements')?['vitamin','sports','herbal','other','unknown'].includes(o[0]):['medicine','bloodthinner','other','unknown'].includes(o[0])):q.options).forEach(o=>{const selected=q.type==='multi'?has(a,q.id,o[0]):a[q.id]===o[0];const b=addButton(o[english()?2:1],()=>{let value=o[0];if(q.type==='multi'){const exclusive=q.id==='goals'?[]:['none','unknown','later'];let selectedValues=Array.isArray(a[q.id])?[...a[q.id]]:[];if(q.id==='goals')selectedValues=selectedValues.filter(v=>q.options.some(option=>option[0]===v));if(exclusive.includes(value))selectedValues=selectedValues.includes(value)?[]:[value];else{selectedValues=selectedValues.filter(v=>!exclusive.includes(v));selectedValues=selectedValues.includes(value)?selectedValues.filter(v=>v!==value):[...selectedValues,value]}value=selectedValues}a[q.id]=value;if(t.id==='restrictions'&&q.id==='glucoseGoal')goalSelectionPending=true;setData(t,a,false);if(t.id==='purpose')model.purpose.goalSchema=2;render()});if(t.id==='diabetes'&&q.id==='type'&&o[0]==='t1')element('small','pw-option-help',say('Vücut yeterli insülin üretemez; çoğunlukla insülin kullanılır.','The body makes little or no insulin; insulin is usually used.'),b);if(t.id==='diabetes'&&q.id==='type'&&o[0]==='t2')element('small','pw-option-help',say('İnsülin etkisi azalabilir; tablet veya insülin kullanılabilir.','The body may not use insulin effectively; tablets or insulin may be used.'),b);b.setAttribute('aria-pressed',String(selected));if(selected)b.classList.add('selected')})}
 else{const input=element('input','pw-input');input.id='pw-'+t.id+'-'+q.id;input.type=q.type;const rawVal=a[q.id]||'';if(q.type==='date'&&['onset','when','date'].includes(q.id)){input.dataset.profileDateHistory='1';if(rawVal&&!/^\d{4}-\d{2}-\d{2}$/.test(String(rawVal)))input.dataset.profileInitialValue=String(rawVal);}input.value=rawVal;input.setAttribute('aria-label',english()?q.en:q.tr);if(q.type==='number'){input.min='0';input.step='any';input.inputMode='decimal'}const syncInput=()=>{a[q.id]=input.value;setData(t,a,false)};input.addEventListener('input',syncInput);input.addEventListener('change',syncInput);element('p','pw-hint',say('Bilmiyorsan boş bırakıp daha sonra dönebilirsin.','Leave blank if unknown and return later.'))}
}
function summaryText(data,isEn,asCards=false){let out=[];flat().forEach(t=>{if(t.id==='allergyIntro')return;const x=data[topicStore(t)];if(!x)return;const rows=t.id==='otherCondition'&&x.entries?.length?x.entries:t.repeat?(isProductTopic(t)?(x.entries||[]).filter(rec=>belongsToTopic(t,rec)):(x.entries||[])):[{answers:x.answers||{},updatedAt:x.updatedAt,updatedLocalDate:x.updatedLocalDate}];rows.forEach(row=>{const a=row.answers||{},recId=row.id||null;let parts=[],items=[];const pushRow=(label,value,questionId,editable=true)=>{parts.push(label+': '+value);items.push({label,value:String(value),topicId:t.id,questionId:questionId||null,recordId:recId,editable:!!editable});};if(t.id==='dailyActivity'){if(a.catalogueIds?.length)pushRow(isEn?'Activities':'Aktiviteler',a.catalogueIds.map(id=>{const item=window.ActivityCatalog?.[id];return item?(isEn?item.en:item.tr):id;}).join(', '),'catalogueIds',true);if(a.activityLevel)pushRow(isEn?'Daily activity level':'Günlük hareket düzeyi',({sedentary:isEn?'Mostly seated':'Çoğunlukla oturarak',light:isEn?'Lightly active':'Hafif hareketli',active:isEn?'Active':'Hareketli',veryactive:isEn?'Very active':'Çok hareketli'})[a.activityLevel],'activityLevel',true);}t.questions.filter(q=>!q.when||q.when(a)).forEach(q=>{let v=a[q.id];if(['track','recordTimes','hasChronic'].includes(q.id))return;if(q.id==='types'&&t.id==='dailyActivity'&&a.catalogueIds?.length)return;if(isProductTopic(t) && q.id==='dose' && !a.strength && a.dose)return;if(v===undefined||v===''||(Array.isArray(v)&&!v.length))return;let vals=Array.isArray(v)?v:[v];let vtext=vals.map(z=>{if(z==='other'&&a[q.id+'Custom'])return String(a[q.id+'Custom']);if(q.type==='medLink'){const linked=(data.medications?.entries||[]).find(rec=>String(rec.id)===String(z));if(linked?.answers?.name)return linked.answers.name;}const o=q.options?.find(o=>o[0]===z);return o?o[isEn?2:1]:String(z).replace(/^custom:/,'')}).join(', ');const labels={waterTarget:['Kişisel günlük su takip hedefi (ml)','Personal daily water tracking goal (ml)'],calorieTarget:['Kişisel günlük kalori takip hedefi (kcal)','Personal daily calorie tracking goal (kcal)'],exerciseTarget:['Kişisel günlük hareket hedefi (dk)','Personal daily movement goal (min)'],conditionMedicine:['İlgili durum için ilaç/ürün kullanımı','Medicine/product use for this condition'],linkedMeds:['Kullanılan ilaçlar ve ürünler','Medicines and products used'],sportProductsLink:['Kullanılan gıda takviyeleri','Dietary supplements used'],fluidAdvice:['Uzman tarafından bildirilen sıvı önerisi','Professional fluid advice reported'],displayAreas:['Göründüğü takip alanları','Associated tracking areas'],walkingDifficulty:['Yürüme / merdiven çıkma güçlüğü','Walking / stair-climbing difficulty'],walkingReasons:['Yürüme güçlüğüne eşlik eden durumlar','Conditions accompanying walking difficulty'],walkingReasonDetail:['Yürüme güçlüğü ayrıntısı','Walking difficulty details'],medicationName:['Kullanıcının ilişkilendirdiği ilaç','Medicine associated by the user'],supplementUse:['Vitamin / mineral takviyesi kullanımı','Vitamin / mineral supplement use'],diagnosed:['Bildirilmiş tanı','Reported diagnosis'],diagnosis:['Tanı bilgisi','Diagnosis details'],tobaccoYears:['Tütün kullanım süresi (yıl)','Tobacco use duration (years)'],implants:['İmplantlar / protezler','Implants / prostheses'],name:['Ad','Name'],birth:['Doğum tarihi','Date of birth'],height:['Boy (cm)','Height (cm)'],weight:['Kilo (kg)','Weight (kg)'],sex:['Cinsiyet','Sex'],workField:['Çalışma alanınız','Work area'],sexNote:['Cinsiyet açıklaması','Sex details'],goals:['Takip amacı','Tracking goals'],wake:['Uyanma saati','Wake time'],bed:['Uyku saati','Bedtime'],varies:['Uyku düzeni değişimi','Sleep schedule variation'],difficulties:['Uyku durumları','Sleep concerns'],types:['Aktiviteler','Activities'],other:['Diğer','Other'],frequency:['Sıklık','Frequency'],duration:['Süre (dk)','Duration (min)'],effort:['Zorlanma','Effort'],injury:['Sakatlık veya ağrı','Injury or pain'],injuryDetail:['Sakatlık ayrıntısı','Injury details'],recovery:['Toparlanma güçlüğü','Recovery difficulty'],recoveryDetail:['Toparlanma ayrıntısı','Recovery details'],sportProducts:['Spor için gıda takviyesi kullanımı','Dietary supplement use for sport'],sportProductsDetail:['Spor ürünü ayrıntısı','Sport product details'],status:['Durum','Status'],type:['Tür','Type'],treatment:['Diyabet tedavisi (kullanıcı bildirimi)','Diabetes treatment (user-reported)'],year:['Tanı yılı','Year of diagnosis'],note:['Not','Note'],kind:['Tür','Type'],stoneStatus:['Taş durumu','Stone status'],medicine:['Tansiyon ilacı','Blood pressure medicine'],bpTargetKnown:['Kişisel tansiyon hedefi','Personal blood pressure target'],bpTarget:['Tansiyon hedefi','Blood pressure target'],bpHomeTargetKnown:['Evde tansiyon hedefi belirtildi','Home blood pressure target specified'],bpHomeTarget:['Evde tansiyon hedefi','Home blood pressure target'],fluidPlan:['Sıvı planı','Fluid plan'],fluidType:['Sıvı planı türü','Fluid plan type'],fluidAmount:['Sıvı miktarı (ml)','Fluid amount (ml)'],fluidScope:['Kapsanan sıvılar','Included fluids'],glucoseGoal:['Kan şekeri hedef aralığı','Blood glucose range'],use:['Kullanım','Use'],reason:['Kullanım nedeni','Reason'],reasonDetail:['Neden ayrıntısı','Reason details'],strength:['İlaç gücü','Medicine strength'],dose:['Kullanım miktarı','Dose'],daypart:['Günün zamanı','Time of day'],time:['Saat','Time'],meal:['Öğün ilişkisi','Meal timing'],reaction:['Tepki','Reaction'],when:['Tarih / zaman','Date / time'],description:['Olay veya işlem','Event or procedure'],effect:['Devam eden etki','Lasting effect'],areas:['Kısıtlılıklar','Limitations'],details:['Ayrıntı','Details'],present:['Durum','Status'],side:['Taraf','Side'],onset:['Başlangıç','Onset'],change:['Değişim','Change'],impact:['Günlük etkisi','Daily impact'],relative:['Yakınlık','Relationship'],condition:['Durum','Condition'],age:['Tanı yaşı','Age at diagnosis'],tobacco:['Tütün kullanımı','Tobacco use'],tobaccoDetail:['Tütün ayrıntısı','Tobacco details'],alcohol:['Alkol kullanımı','Alcohol use'],alcoholDetail:['Alkol ayrıntısı','Alcohol details'],date:['Tarih','Date'],value:['Sonuç ve birim','Result and unit']};let short=labels[q.id]?.[isEn?1:0]||(isEn?'Additional information':'Ek bilgi');if(t.id==='family'&&q.id==='condition'&&a.conditionDetails&&typeof a.conditionDetails==='object'){vtext=vals.map(z=>{const o=q.options?.find(o=>o[0]===z);const base=o?o[isEn?2:1]:String(z).replace(/^custom:/,'');const d=a.conditionDetails[z];const bits=[d?.age?(isEn?'Age/Year: ':'Tanı: ')+String(d.age).trim():'',d?.note?String(d.note).trim():''].filter(Boolean);return bits.length?`${base} (${bits.join(' · ')})`:base;}).join(', ');}if(v==='yes')vtext=isEn?'Reported':'Var';if(v==='no')vtext=isEn?'Not reported':'Yok';if(q.id==='status'&&v==='current')vtext=isEn?'Ongoing (user-reported)':'Devam ediyor (kullanıcı bildirimi)';if(q.id==='status'&&v==='past')vtext=isEn?'Past history':'Geçmiş öykü';if(q.id==='status'&&v==='no')vtext=isEn?'None known to the user':'Kullanıcının bildiği kadarıyla yok';if(/^KURGUSAL TEST\s*[·•]/.test(vtext))vtext=vtext.replace(q.tr,'').replace(q.en,'').replace(/\s*[·•]\s*$/,'').trim();pushRow(short,vtext,q.id,!q.hiddenInput)});if(isProductTopic(t) && !a.strength && a.dose)pushRow(isEn?'Legacy amount/strength (unclassified)':'Önceki miktar/güç (ayrımı belirtilmemiş)',String(a.dose),null,false);for(const [key,value] of Object.entries(a)){if(key.endsWith('Custom')&&value&&a[key.slice(0,-6)]==='other')pushRow(isEn?'Custom detail':'Kullanıcının eklediği ayrıntı',String(value),key,true);}if(t.id==='otherCondition'&&a.name)pushRow(isEn?'Condition':'Sağlık durumu',a.name,'name',true);if(t.id==='dailyActivity'&&a.customActivities?.length)pushRow(isEn?'Custom activities':'Kullanıcının aktiviteleri',a.customActivities.map(x=>x.name).join(', '),'customActivities',true);if(t.id==='sport'&&a.sportProductsDetail)pushRow(isEn?'Previously entered sport products':'Önceden girilen spor ürünleri',String(a.sportProductsDetail),null,false);if(t.id==='diabetes' && a.treatmentNames)pushRow(isEn?'Previously entered medicines':'Önceden girilen ilaçlar',String(a.treatmentNames),null,false);if(t.id==='hypertension' && a.bpTarget)pushRow(isEn?'Previously entered blood pressure target (home use not confirmed)':'Önceden girilen tansiyon hedefi (ev ölçümü olduğu doğrulanmadı)',String(a.bpTarget),null,false);if(t.id==='hypertension' && a.medicineName)pushRow(isEn?'Previously entered medicines':'Önceden girilen ilaçlar',String(a.medicineName),null,false);if(t.id==='basic' && a.weight && x.weightRecordedDate) pushRow(isEn?'Weight record date':'Kilo kayıt tarihi',String(x.weightRecordedDate),null,false);if(t.id==='basic' && a.weightDate) pushRow(isEn?'Previous weight measurement date':'Önceki kilo ölçüm tarihi',String(a.weightDate),null,false);if(t.id==='restrictions'){if(a.otherDrinksMl!==undefined&&a.otherDrinksMl!=='')pushRow(isEn?'Other drinks (ml)':'Diğer içecekler (ml)',a.otherDrinksMl,'otherDrinksMl',true);if(a.bpGoal)pushRow(isEn?'Blood pressure target':'Tansiyon hedefi',String(a.bpGoal),'bpGoal',true);if(a.activityGoal)pushRow(isEn?'Activity goal':'Aktivite hedefi',String(a.activityGoal),'activityGoal',true);}if(parts.length){let title=t.id==='otherCondition'&&a.name?a.name:isEn?t.label.en:t.label.tr;if(t.id==='family'){const relative=Array.isArray(a.relative)?a.relative.join(' · '):a.relative||'';if(relative)title+=' · '+relative;if(Array.isArray(a.relative)&&a.relative.length>1)title+=isEn?' (person assignment needed)':' (kişi ayrımı gerekli)';}const date=row.updatedLocalDate||(row.updatedAt?row.updatedAt.slice(0,10):'');out.push(asCards?{id:t.id,recordId:recId,repeat:!!t.repeat||t.id==='otherCondition',title,date,parts,items}:title+(date?' ('+date+')':'')+'\n'+parts.map(x=>'  - '+x).join('\n'))}})});return asCards?out:out.join('\n\n')}
function open(){const p=DataManager.getProfile()||{};wizardBaseline=DataManager.getProfileSnapshot?.()||null;try{model=JSON.parse(JSON.stringify(p.clinicalWizard?.topics||{}))}catch(e){model={}}const basic=model.basic?.answers||{};const fallback={name:p.name,birth:p.birth,height:p.height,weight:p.weight,sex:({erkek:'male','kadın':'female'})[p.gender],workField:p.workField,workFieldCustom:p.workFieldCustom};for(const [key,value] of Object.entries(fallback))if(basic[key]===undefined&&value!==undefined&&value!=='')basic[key]=value;if(Object.keys(basic).length)model.basic={...(model.basic||{}),answers:basic};const restrictions=model.restrictions?.answers||{};for(const key of ['waterTarget','calorieTarget','exerciseTarget'])if(restrictions[key]===undefined&&Number(p[key])>0)restrictions[key]=p[key];if(Object.keys(restrictions).length)model.restrictions={...(model.restrictions||{}),answers:restrictions};const productEntries=model.medications?.entries||[];const existingIds=new Set(productEntries.map(r=>r.id));const norm=x=>String(x||'').trim().toLocaleLowerCase('tr');for(const product of (p.medications||[])){if(!product?.name||existingIds.has(product.wizardSourceId)||productEntries.some(r=>norm(r.answers?.name)===norm(product.name)))continue;const id='legacy-'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);const areas=[];if(product.isDiabetesMed||product.isGlucoseMed)areas.push('glucose');if(product.isBpMed)areas.push('pressure');productEntries.push({id,answers:{name:product.name,kind:product.productKind||'medicine',strength:product.strengthText||(product.dose?product.dose+' mg':''),dose:product.intakeAmount||'',frequency:product.frequency||'',daypart:product.daypart||[],time:product.time||'',meal:product.meal||'',status:'yes',...(areas.length?{displayAreas:areas}:{})},links:[],complete:true});product.wizardSourceId=id;existingIds.add(id)}if(productEntries.length)model.medications={...(model.medications||{}),entries:productEntries};const oldPurpose=model.purpose;if(oldPurpose?.answers?.goals&&oldPurpose.goalSchema!==2){const g=oldPurpose.answers.goals;const migrated=[];for(const value of g){const values=value==='sport'?['activity','sport']:value==='body'?['body','bodyMeasures']:value==='measurements'?['glucose','bloodPressure']:value==='medication'?['medication','supplements']:[value];for(const v of values)if(!migrated.includes(v))migrated.push(v)}oldPurpose.answers.goals=migrated;oldPurpose.goalSchema=2;}mode='question';groupId='';topicId='';entryId='';medContext='';medReturn=null;status.textContent='';editMode=false;editEntryFromProfile=false;startFlow(basicAnswersComplete()?1:0);if(!dialog.open)dialog.showModal()}
function openEdit(){open();editEntryFromProfile=true;editMode=true;menu()}
function leaveTopic(){const t=getTopic(topicId);if(!t)return menu();const a=getData(t);setData(t,a,true);if(isProductTopic(t))medSyncId=entryId;if(!save())return;if(t.repeat){mode='entries';entryId='';render()}else if(groupId){mode='group';render()}else if(editMode)menu();else startFlow(flowIndex+1)}
function onNext(){if(mode==='menu'){if(editMode){returnToFlow();return}mode='summary';render();return}if(mode==='group'){if(editMode)menu();else startFlow(flowIndex+1);return}if(mode==='entries'){if(medReturn){const r=medReturn;topicId=r.topicId;step=r.step;groupId=r.groupId;medReturn=null;medContext='';mode='question';render()}else if(editMode)menu();else startFlow(flowIndex+1);return}if(mode==='summary'){dialog.close();return}if(mode==='question'){const t=getTopic(topicId), qs=visibleQuestions(t);const q=qs[step],a=getData(t);if(t.id==='purpose'&&(!Array.isArray(a.goals)||!a.goals.length)){status.textContent=say('En az bir kullanım hedefi seç.','Select at least one goal.');return}if(t.id==='purpose'&&a.goals.some(g=>!Object.hasOwn(flowMap,g))){status.textContent=say('Lütfen kullanım hedeflerini yeniden seç.','Please select your goals again.');return}if(t.id==='restrictions'&&['waterTarget','calorieTarget','exerciseTarget'].includes(q?.id)&&a[q.id]!==undefined&&a[q.id]!==''&&Number(a[q.id])<=0){status.textContent=say('Hedef pozitif bir sayı olmalı.','The goal must be a positive number.');return}if(t.id==='basic'&&q?.id==='height'&&a.height!==undefined&&a.height!==''&&Number(a.height)>0&&Number(a.height)<3){status.textContent=say('Boyu santimetre gir: Örneğin 1,67 m için 167.','Enter height in cm: for example 167 for 1.67 m.');return}if(step<qs.length-1){if(!save())return;step++;render()}else leaveTopic()}}
function onBack(){if(mode==='menu'&&editMode){returnToFlow();return}if(mode==='question'){if(!save())return;if(step>0){step--;render()}else{const t=getTopic(topicId);if(t.repeat){mode='entries';render()}else if(groupId){mode='group';render()}else if(editMode)menu();else startFlow(Math.max(0,flowIndex-1))}return}if(mode==='entries'&&medReturn){const r=medReturn;topicId=r.topicId;step=r.step;groupId=r.groupId;medReturn=null;medContext='';mode='question';render();return}if(mode==='entries'||mode==='group'||mode==='summary'){if(editMode)menu();else startFlow(Math.max(0,flowIndex-1));return}}
function close(){if(!save())return;dialog.close()}
function init(){dialog=document.getElementById('profileWizardDialog');view=document.getElementById('profileWizardView');status=document.getElementById('profileWizardStatus');back=document.getElementById('profileWizardBack');next=document.getElementById('profileWizardNext');document.getElementById('profileWizardOpen')?.addEventListener('click',open);document.getElementById('profileWizardEditOpen')?.addEventListener('click',openEdit);document.getElementById('profileWizardClose')?.addEventListener('click',close);dialog.addEventListener('cancel',e=>{e.preventDefault();close()});back.addEventListener('click',onBack);next.addEventListener('click',onNext)}
window.ClinicalProfileWizard={openSleepSetup:()=>{open();editMode=true;editEntryFromProfile=true;showTopic(getTopic('sleep'));},topics,summaryText,syncWizardProduct, reportText:(profile,isEn)=>summaryText(profile?.clinicalWizard?.topics||{},isEn),reportCards:(profile,isEn)=>summaryText(profile?.clinicalWizard?.topics||{},isEn,true)};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
