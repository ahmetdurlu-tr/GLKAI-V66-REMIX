'use strict';

/**
 * ============================================
 * GLKOAI V15 - UTILITY FUNCTIONS MODULE
 * ============================================
 * Tüm yardımcı fonksiyonlar, sabitler ve hesaplamaları içerir
 * App.js'den refactor edilmiştir
 */

// ==========================================
// SABITLER VE GLOBAL DEĞIŞKENLER
// ==========================================
const DIET_VOWELS = new Set(['a','e','ı','i','o','ö','u','ü','A','E','I','İ','O','Ö','U','Ü']);
const WEEKDAY_LABELS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

let selectedMedColor = '#3b82f6'; // Varsayılan renk
let editingMedName = ''; // Düzenlenen ilacın orijinal adı
let isTimeManuallySet = false; // Saat manuel mi ayarlandı kontrolü

// ==========================================
// DİYET PROFİL AYARLARI
// ==========================================
function deriveDietCode(label) {
    if (!label) return 'AI';
    const cleaned = String(label).replace(/[^\p{L}\p{Nl}\s-]+/gu, ' ').replace(/\s+/g, ' ').trim();
    if (!cleaned) return 'AI';
    const words = cleaned.split(' ').filter(Boolean);
    const firstWord = words[0];
    const upper = (ch) => ch ? ch.toLocaleUpperCase('tr-TR') : '';
    let code = '';
    code += upper(firstWord[0]);

    let secondChar = '';
    for (let i = 1; i < firstWord.length; i++) {
        const ch = firstWord[i];
        if (!DIET_VOWELS.has(ch)) { secondChar = ch; break; }
    }
    if (!secondChar) {
        for (let w = 1; w < words.length; w++) {
            if (words[w] && words[w].length) {
                const candidate = words[w][0];
                if (!DIET_VOWELS.has(candidate)) { secondChar = candidate; break; }
            }
        }
    }
    if (!secondChar && firstWord.length > 1) secondChar = firstWord[1];
    if (!secondChar) secondChar = firstWord[0];
    code += upper(secondChar);

    let thirdChar = '';
    if (words.length > 1) thirdChar = words[1][0];
    if (!thirdChar && words.length > 2) thirdChar = words[2][0];
    if (!thirdChar) {
        for (let i = 2; i < firstWord.length; i++) {
            if (firstWord[i]) { thirdChar = firstWord[i]; break; }
        }
    }
    if (!thirdChar) thirdChar = 'X';
    code += upper(thirdChar);
    return code.slice(0, 3);
}

const RAW_DIET_PROFILES = [
    { id: 'general', label: 'Genel Beslenme', prompt: 'Türkiye standartlarında genel bir ev yemekleri listesi', icon: '🍽️', section: '🌍 Genel Beslenme', hidden: true },
    { id: 'breakfast', label: 'Kahvaltı Kültürü', prompt: 'Türk kahvaltı kültürü', icon: '🥚', section: '🌍 Genel Beslenme' },
    { id: 'low_gi', label: 'Düşük Glisemik İndeks', prompt: 'Glisemik İndeksi düşük gıdalar', icon: '', section: '🥗 Beslenme örüntüleri' },
    { id: 'dash', label: 'DASH Diyeti', prompt: 'DASH örnek yiyecek listesi', icon: '', section: '🥗 Beslenme örüntüleri' },
    { id: 'mind', label: 'MIND Diyeti', prompt: 'MIND örnek yiyecek listesi', icon: '', section: '🥗 Beslenme örüntüleri' },
    { id: 'akdeniz', label: 'Akdeniz Diyeti', prompt: 'Akdeniz diyeti', icon: '', section: '🥗 Beslenme örüntüleri' },
    { id: 'keto', label: 'Keto (Ketojenik)', prompt: 'Ketojenik diyet', icon: '', section: '⚖️ Kilo Kontrolü' },
    { id: 'low_carb', label: 'Düşük Karbonhidrat', prompt: 'Karbonhidrat içeriği azaltılmış öğünler', icon: '', section: '⚖️ Kilo Kontrolü' },
    { id: 'intermittent', label: 'Aralıklı Oruç (Hafif)', prompt: 'Aralıklı oruç (hafif) planı', icon: '', section: '⚖️ Kilo Kontrolü' },
    { id: 'vegan', label: 'Tam Vegan', prompt: 'Vegan beslenme', icon: '', section: '🥗 Beslenme tercihleri' },
    { id: 'gluten_free', label: 'Glutensiz', prompt: 'Glutensiz diyet', icon: '', section: '🥗 Beslenme tercihleri' },
];

const BUILT_DIET_PROFILES = RAW_DIET_PROFILES.map(profile => ({ ...profile, code: deriveDietCode(profile.label) }));
const DIET_PROFILE_MAP = BUILT_DIET_PROFILES.reduce((acc, profile) => { acc[profile.id] = profile; return acc; }, {});
const DIET_PROMPT_MAP = BUILT_DIET_PROFILES.reduce((acc, profile) => { acc[profile.id] = profile.prompt; return acc; }, {});

// ==========================================
// CIHAZ VE STORAGE FONKSİYONLARI
// ==========================================

function isMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

function safeParseStorage(key, fallback) {
    const expectsArray = Array.isArray(fallback);
    const cloneFallback = () => {
        if (expectsArray) return [];
        if (fallback && typeof fallback === 'object') return { ...fallback };
        return fallback;
    };

    const raw = localStorage.getItem(key);
    if (!raw) return cloneFallback();

    try {
        const parsed = JSON.parse(raw);
        if (expectsArray) return Array.isArray(parsed) ? parsed : [];
        if (parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
    } catch (error) {
        // Error handling - no logging in production
    }

    return cloneFallback();
}

function safeGetProfile() {
    try {
        return safeParseStorage('userProfile', {});
    } catch (error) {
        return {};
    }
}

function safeSaveProfile(profile) {
    try {
        if (typeof DataManager !== 'undefined' && DataManager.saveProfile) DataManager.saveProfile(profile);
        else localStorage.setItem('userProfile', JSON.stringify(profile));
        return true;
    } catch (error) {
        return false;
    }
}

// ==========================================
// METIN VE FORMATLANDIRMA FONKSİYONLARI
// ==========================================

function setText(id, text) { 
    const el = document.getElementById(id); 
    if (el) el.textContent = text; 
}

function showToast(msg, type) { 
    if (window.GLKOAITestLanguage) msg = window.GLKOAITestLanguage.translate(msg);
    const existing = document.querySelectorAll('.toast-msg');
    existing.forEach(e => e.remove());
    
    const div = document.createElement('div');
    div.className = 'toast-msg app-toast fixed top-1/2 left-1/2 text-white shadow-2xl z-[9999] text-sm font-bold animate-fade-in-centered transition-all duration-300 backdrop-blur-md';
    div.dataset.toastType = ['error', 'warn', 'info'].includes(type) ? type : 'success';
    div.setAttribute('role', type === 'error' || type === 'warn' ? 'alert' : 'status');
    const icon = document.createElement('i');
    icon.className = `ph-fill ${type==='error'?'ph-warning-circle':(type==='warn'?'ph-warning':(type==='info'?'ph-info':'ph-check-circle'))} app-toast-icon`;
    icon.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = 'app-toast-text';
    label.textContent = String(msg ?? '');
    label.title = label.textContent;
    div.append(icon, label);
    document.body.appendChild(div);
    const longMessage = label.scrollWidth > label.clientWidth;
    if (longMessage) label.tabIndex = 0;
    setTimeout(() => { div.style.opacity = '0'; div.style.transform = 'translate(-50%, -40%) scale(0.95)'; setTimeout(() => div.remove(), 300); }, longMessage ? 12000 : 4000);
}

function getHumanDate(dateStr) { 
    const today = new Date().toLocaleDateString('tr-TR'); 
    const yesterday = new Date(Date.now() - 86400000).toLocaleDateString('tr-TR'); 
    if (dateStr === today) return window.GLKOAITestLanguage ? window.GLKOAITestLanguage.translate('Bugün') : 'Bugün'; 
    if (dateStr === yesterday) return window.GLKOAITestLanguage ? window.GLKOAITestLanguage.translate('Dün') : 'Dün'; 
    return dateStr; 
}

function getWeekdayLabel(dateStr) {
    try {
        const [day, month, year] = dateStr.split('.').map(Number);
        const date = new Date(year, (month || 1) - 1, day || 1);
        if (Number.isNaN(date.getTime())) return '';
        if (window.GLKOAITestLanguage && window.GLKOAITestLanguage.currentLang === 'en') return date.toLocaleDateString('en-US', { weekday: 'long' });
        return WEEKDAY_LABELS[date.getDay()] || '';
    } catch (err) {
        return '';
    }
}

function capitalize(s) { 
    return s && s[0].toUpperCase() + s.slice(1); 
}

function escapeHtml(text) { 
    if (!text) return text; 
    return text.toString()
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;"); 
}

// ==========================================
// SAĞLIK HESAPLAMALARI
// ==========================================

function calculatePackYears() {
    const startEl = document.getElementById('smokingStart');
    const endEl = document.getElementById('smokingEnd');
    const amountEl = document.getElementById('smokingAmount');
    const resultEl = document.getElementById('smokingPackYears');
    
    if (!startEl || !endEl || !amountEl || !resultEl) return;
    
    const start = startEl.value;
    const end = endEl.value;
    const amount = parseInt(amountEl.value) || 0;
    
    if (!start || !end || amount === 0) return;
    
    const startDate = new Date(start + '-01');
    const endDate = new Date(end + '-01');
    
    const months = (endDate.getFullYear() - startDate.getFullYear()) * 12 + 
                   (endDate.getMonth() - startDate.getMonth());
    
    if (months <= 0) return;
    
    const years = months / 12;
    const packYears = (amount * years) / 20;
    
    resultEl.value = packYears.toFixed(1);
}

function calculateAlcoholRisk() {const el=document.getElementById('alcoholRiskMessage');if(el){el.textContent='';el.classList.add('hidden');}}

function calculateAlcoholRegularRisk() {const el=document.getElementById('alcoholRegularRiskMessage');if(el){el.textContent='';el.classList.add('hidden');}}

function calculateAlcoholFrequentRisk() {const el=document.getElementById('alcoholFrequentRiskMessage');if(el){el.textContent='';el.classList.add('hidden');}}

function calculateAlcoholUnits() {
    const start = document.getElementById('alcoholStart')?.value;
    const end = document.getElementById('alcoholEnd')?.value;
    const amount = parseInt(document.getElementById('alcoholAmount')?.value) || 0;
    
    if (!start || !end || amount === 0) return;
    
    const startDate = new Date(start + '-01');
    const endDate = new Date(end + '-01');
    
    const months = (endDate.getFullYear() - startDate.getFullYear()) * 12 + 
                   (endDate.getMonth() - startDate.getMonth());
    
    if (months <= 0) return;
    
    const years = months / 12;
    const doubleYears = amount * years;
    
    const el = document.getElementById('alcoholDoubleYears');
    if(el) el.value = doubleYears.toFixed(1);
}

// ==========================================
// İLAÇ YARDIMCI FONKSİYONLARI
// ==========================================

function normalizeMedName(name) {
    if (!name || typeof name !== 'string') return '';
    
    return name
        .toLocaleLowerCase('tr-TR')
        .replace(/\s*[-–]\s*\(.*?\)\s*/g, ' ')
        .replace(/\s*\(\s*(aç|tok|sabah|akşam|gece|acik|açık)\s*\)\s*/gi, ' ')
        .replace(/\s*\d+\s*(mg|ml|gr|mg\/ml|tablet|hap|kapsül|cc|mcg)\s*/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .normalize('NFKD')
        .replace(/[^\wçğıöşü]/gi, '')
        .replace(/ç/g, 'c')
        .replace(/ğ/g, 'g')
        .replace(/ı/g, 'i')
        .replace(/i̇/g, 'i')
        .replace(/ö/g, 'o')
        .replace(/ş/g, 's')
        .replace(/ü/g, 'u')
        .trim();
}

function stringToColor(str) {
    if (!str) return '#94a3b8';
    let lower = str.toLocaleLowerCase('tr');
    const normalized = lower
        .replace(/ğ/g, 'g')
        .replace(/ü/g, 'u')
        .replace(/ş/g, 's')
        .replace(/ı/g, 'i')
        .replace(/i̇/g, 'i')
        .replace(/ö/g, 'o')
        .replace(/ç/g, 'c');
    
    if(normalized.includes('glifor') || normalized.includes('metformin') || 
       normalized.includes('diaformin') || normalized.includes('matofin') || 
       normalized.includes('jardiance')) return '#10b981';
    if(normalized.includes('tansiyon') || normalized.includes('delix') || 
       normalized.includes('beloc') || normalized.includes('vasoxen')) return '#ef4444';
    if(normalized.includes('aspirin') || normalized.includes('ecopirin') || 
       normalized.includes('coraspin')) return '#eab308';
    
    const palette = ['#3b82f6', '#8b5cf6', '#d946ef', '#f97316', '#06b6d4', '#84cc16'];
    let hash = 0;
    for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
    return palette[Math.abs(hash) % palette.length];
}

function getMedColor(medName) {
    if (!medName || typeof medName !== 'string') {
        return '#94a3b8';
    }
    
    try {
        const profile = (typeof DataManager !== 'undefined') ? DataManager.getProfile() : safeGetProfile();
        
        if (profile?.medications?.length) {
            const searchLower = medName.trim().toLocaleLowerCase('tr-TR');
            const normalizedSearch = normalizeMedName(medName);

            const nameMatch = profile.medications.find(med => 
                med && med.name && med.name.trim().toLocaleLowerCase('tr-TR') === searchLower
            );
            if (nameMatch?.color) return nameMatch.color;

            const normalizedMatch = profile.medications.find(med =>
                med && normalizeMedName(med.name) === normalizedSearch
            );
            if (normalizedMatch?.color) return normalizedMatch.color;

            const aliasMatch = profile.medications.find(med =>
                med?.aliases?.some(alias => normalizeMedName(alias) === normalizedSearch)
            );
            if (aliasMatch?.color) return aliasMatch.color;
        }
    } catch (error) {
        // Med color error - no logging
    }
    
    return stringToColor(medName);
}

function migrateMedications() {
    try {
        const profile = safeGetProfile();
        if (!profile?.medications?.length) return;
        
        const uniqueMeds = new Map();
        let hasChanges = false;
        
        for (const med of profile.medications) {
            if (!med?.name) continue;

            const normalizedKey = normalizeMedName(med.name);
            if (!normalizedKey) continue;

            if (uniqueMeds.has(normalizedKey)) {
                const existing = uniqueMeds.get(normalizedKey);
                
                const combinedAliases = new Set([
                    ...(existing.aliases || []),
                    ...(med.aliases || []),
                    existing.name,
                    med.name,
                    normalizedKey
                ]);
                existing.aliases = Array.from(combinedAliases).filter(a => a && a.trim().length > 0);

                if (!existing.dose && med.dose) existing.dose = med.dose;
                if (!existing.color && med.color) existing.color = med.color;
                
                existing.isDiabetesMed = existing.isDiabetesMed || med.isDiabetesMed;
                existing.isBpMed = existing.isBpMed || med.isBpMed;
                existing.isAnticoagulantMed = existing.isAnticoagulantMed || med.isAnticoagulantMed;
                existing.isOtherMed = existing.isOtherMed || med.isOtherMed;

                hasChanges = true;
            } else {
                if (!med.aliases || !Array.isArray(med.aliases)) {
                    med.aliases = [med.name, normalizedKey];
                    hasChanges = true;
                } else if (!med.aliases.includes(normalizedKey)) {
                    med.aliases.push(normalizedKey);
                    hasChanges = true;
                }
                uniqueMeds.set(normalizedKey, med);
            }
        }
        
        if (hasChanges || uniqueMeds.size !== profile.medications.length) {
            profile.medications = Array.from(uniqueMeds.values());
            safeSaveProfile(profile);
            return true;
        }
    } catch (e) { /* Migration error - no logging */ }
}

// ==========================================
// YEMEK KÜTÜPHANESİ MİGRASYONU
// ==========================================
function migrateFoodLibrary() {
    if (typeof YEMEK_VERITABANI === 'undefined' || !FoodLibraryManager.library) return;
    
    let hasChanges = false;
    const uniqueFoods = new Map();

    FoodLibraryManager.library.forEach(item => {
        if (!item || !item.ad) return;
        
        let finalName = item.ad.trim();
        
        for (const root of YEMEK_VERITABANI.kokler) {
            const match = root.anahtarKelimeler.find(k => k.toLocaleLowerCase('tr') === finalName.toLocaleLowerCase('tr'));
            if (match) {
                if (finalName !== match) {
                    finalName = match;
                    hasChanges = true;
                }
                if ((!item.bazKalori || item.bazKalori === 0) && root.bazKalori) {
                    item.bazKalori = root.bazKalori;
                    hasChanges = true;
                }
                break;
            }
        }

        const key = finalName.toLocaleLowerCase('tr');
        if (uniqueFoods.has(key)) {
            const existing = uniqueFoods.get(key);
            existing.freq = (existing.freq || 0) + (item.freq || 0);
            if (!existing.bazKalori && item.bazKalori) existing.bazKalori = item.bazKalori;
            hasChanges = true;
        } else {
            item.ad = finalName;
            uniqueFoods.set(key, item);
        }
    });

    if (hasChanges) {
        FoodLibraryManager.library = Array.from(uniqueFoods.values());
        FoodLibraryManager.saveLib();
    }
}

// ==========================================
// DOMContentLoaded EVENT LİSTENERLERI
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    // Sigara ve alkol hesaplamaları
    document.getElementById('smokingStart')?.addEventListener('input', calculatePackYears);
    document.getElementById('smokingEnd')?.addEventListener('input', calculatePackYears);
    document.getElementById('smokingAmount')?.addEventListener('input', calculatePackYears);
    document.getElementById('alcoholStart')?.addEventListener('input', calculateAlcoholUnits);
    document.getElementById('alcoholEnd')?.addEventListener('input', calculateAlcoholUnits);
    document.getElementById('alcoholAmount')?.addEventListener('input', calculateAlcoholUnits);
    document.getElementById('alcoholFrequency')?.addEventListener('change', calculateAlcoholRisk);
    document.getElementById('alcoholIntensity')?.addEventListener('change', calculateAlcoholRisk);
    document.getElementById('alcoholWeeklyDays')?.addEventListener('change', calculateAlcoholRegularRisk);
    document.getElementById('alcoholFixedAmount')?.addEventListener('change', calculateAlcoholRegularRisk);
    document.getElementById('frequentDays')?.addEventListener('change', calculateAlcoholFrequentRisk);
    document.getElementById('minAmount')?.addEventListener('input', calculateAlcoholFrequentRisk);
    document.getElementById('maxAmount')?.addEventListener('input', calculateAlcoholFrequentRisk);
    document.getElementById('consumptionTime')?.addEventListener('change', calculateAlcoholFrequentRisk);
});

// ==========================================
// DEBOUNCE UTILITY (Performance Optimization)
// ==========================================
/**
 * Debounce wrapper - delays function execution until specified time has passed
 * Useful for high-frequency events (input, scroll, resize) to avoid excessive calls
 * @param {Function} func - Function to debounce
 * @param {Number} wait - Wait time in milliseconds (default: 500ms)
 * @returns {Function} Debounced function
 */
function debounce(func, wait = 500) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Debounced version of safeSaveProfile
 * Batches frequent saves (e.g., from multiple input changes) into single localStorage write
 * Reduces I/O and improves responsiveness
 */
const debouncedSaveProfile = debounce((profile) => {
    try {
        if (typeof DataManager !== 'undefined' && DataManager.saveProfile) DataManager.saveProfile(profile);
        else localStorage.setItem('userProfile', JSON.stringify(profile));
    } catch (error) {
        // Save error - no logging
    }
}, 500); // Wait 500ms after last change before saving

// Optional: Force immediate save when needed
function forceProfileSave(profile) {
    return safeSaveProfile(profile);
}

// Preference matching uses the known food name/recipe, never the cuisine tag alone.
function foodAvoidanceMatches(food,preferences){
 const norm=value=>String(value||'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]+/g,' ').trim();
 const recipe=food.foodRecipe||food.recipe||{};
 const text=norm([food.ad,food.tr,food.en,food.foodLocalName,...Object.values(food.foodCatalogNames||{}),recipe.tr,recipe.en,...(Array.isArray(recipe.ingredients)?recipe.ingredients.map(i=>[i.id,i.name,i.tr,i.en].filter(Boolean).join(' ')):[])].filter(Boolean).join(' '));
 const rules={
 'konserve':/(?:^| )(konserve|konservesi|canned|tinned)(?: |$)/,
 'paketli':/(?:^| )(paketli|paketlenmis|packaged|prepackaged|pre packed)(?: |$)/,
 'hazir':/(?:^| )(hazir|ready made|ready meal|ready meals|instant)(?: |$)/,
 'ilave seker':/(?:^| )(seker|sugar|surup|syrup|cikolata|chocolate|recel|jam|baklava|lokum|gazoz|cola|cake|kek|kurabiye|cookie|dondurma)(?: |$)/,
 'cok tuzlu yiyecekler':/(?:^| )(tuzlu|salted|tursu|pickle|salamura|cips|chips|sucuk|salam|sosis)(?: |$)/,
 'kizartmalar':/(?:^| )(kizartma|kizartmasi|kizarmis|fried|fries)(?: |$)/,
 'sut urunleri':/(?:^| )(sut|milk|peynir|cheese|yogurt|yoghurt|ayran|kefir|tereyagi|butter|krema|cream)(?:li|lu)?(?: |$)/,
 'gluten iceren yiyecekler':/(?:^| )(bugday|wheat|arpa|barley|cavdar|rye|bulgur|irmik|semolina|makarna|pasta|ekmek|bread|un|flour|kuskus|couscous)(?: |$)/,
 'kabuklu yemisler':/(?:^| )(findik|hazelnut|ceviz|walnut|badem|almond|fistik|peanut|pistachio|kaju|cashew|nuts)(?:li|lu)?(?: |$)/,
 'islenmis et':/(?:^| )(sucuk|salam|salami|sosis|sausage|pastirma|bacon|jambon|ham|pepperoni)(?: |$)/,
 'alkol':/(?:^| )(alkol|alcohol|bira|beer|sarap|wine|raki|votka|vodka|viski|whisky|rom|rum)(?: |$)/
 };
 const choices=Array.isArray(preferences)?preferences:preferences?[preferences]:[];
 return choices.filter(value=>{
  const key=norm(String(value).replace(/^custom:/,''));if(!key)return false;
  if(key==='gluten iceren yiyecekler'&&/glutensiz|gluten free/.test(text))return false;
  if(key==='ilave seker'&&/sekersiz|sugar free|no added sugar|ilave seker yok/.test(text))return false;
  if(key==='sut urunleri'&&/badem sutu|soya sutu|yulaf sutu|hindistan cevizi sutu|almond milk|soy milk|oat milk|coconut milk/.test(text)&&!/(?:^| )(peynir|cheese|yogurt|tereyagi|butter|krema)(?: |$)/.test(text))return false;
  return rules[key]?rules[key].test(text):(' '+text+' ').includes(' '+key+' ');
 });
}

// Builds a user-reviewed local export. Never requests medical interpretation or sends data.
function buildDiaryShareText(records,profile,scope,english=false){
 const tr=(a,b)=>english?b:a;
 const selected=(Array.isArray(records)?records:[]).filter(item=>{
  const measurement=item.type==='pressure'||(!['activity','nutrition_only','symptom_only','medication_only','sleep'].includes(item.type)&&item.val!==undefined);
  const daily=!!(item.diets?.length||item.symptoms?.length||item.drugs||item.type==='activity'||item.type==='sleep');return (measurement&&scope.measurements)||(scope.daily&&daily);
 }).slice(0,60);
 const lines=[tr('KİŞİSEL KAYIT ÖZETİ','PERSONAL DIARY SUMMARY'),tr('Yalnızca kayıtları tarih sırasıyla düzenle. Tanı, klinik risk, tedavi, ilaç dozu veya kişiye özel sağlık hedefi önerme. Eksik verilerden sonuç çıkarma.','Only organise these entries chronologically. Do not provide diagnoses, clinical risk assessments, treatment, medication doses or personalised health targets. Do not infer conclusions from missing data.')];
 for(const item of selected){
  const row={date:item.dateStr||'',time:item.time||'',type:item.type||'glucose'};
  if(scope.measurements&&item.type==='pressure'){row.systolic=item.sys;row.diastolic=item.dia;if(item.pulse)row.pulse=item.pulse;row.unit='mmHg';}
  else if(scope.measurements&&item.val!==undefined){row.glucose=item.val;row.unit='mg/dL';row.context=item.category||'';}
  if(scope.daily){for(const key of ['name','duration','actName','actDuration','diets','symptoms','drugs','waterMl'])if(item[key]!==undefined)row[key]=item[key];}
  lines.push(JSON.stringify(row));
 }
 if(scope.profile){lines.push(tr('SEÇİLEN PROFİL BİLGİLERİ','SELECTED PROFILE INFORMATION'));lines.push(JSON.stringify({name:profile.name||'',birth:profile.birth||'',height:profile.height??'',weight:profile.weight??'',gender:profile.gender||'',medications:profile.medications||[],clinicalWizard:profile.clinicalWizard||{}},null,2));}
 if(scope.daily&&Array.isArray(profile.sleepDiary))for(const entry of profile.sleepDiary.slice(-3))lines.push(JSON.stringify({type:'sleep',bed:entry.bed,wake:entry.wake,concerns:entry.concerns}));
 return lines.join('\n');
}
