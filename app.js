
'use strict';

// --- MODÜLER EKLENEN V12 ÖZELLİKLERİ --- //
function setupAccordionExclusivity() {
    const smokeAccordion = document.getElementById('smokeAccordion');
    const alcoholAccordion = document.getElementById('alcoholAccordion');
    if (smokeAccordion && alcoholAccordion) {
        smokeAccordion.addEventListener('toggle', () => {
            if (smokeAccordion.open) alcoholAccordion.open = false;
        });
        alcoholAccordion.addEventListener('toggle', () => {
            if (alcoholAccordion.open) smokeAccordion.open = false;
        });
    }
}

function applyExerciseTargetToActivityGoal(targetValue) {
    const actGoalInput = document.getElementById('actGoal');
    if (!actGoalInput) return;
    if (targetValue === undefined || targetValue === null || targetValue === '') return;
    const parsed = parseInt(targetValue, 10);
    actGoalInput.value = Number.isNaN(parsed) ? targetValue : parsed;
}

function setupExerciseTargetSync() {
    const exTargetInput = document.getElementById('profileExerciseTarget');
    const actGoalInput = document.getElementById('actGoal');
    if (exTargetInput && actGoalInput) {
        let userOverrode = false;
        exTargetInput.addEventListener('input', () => {
            if (!userOverrode) {
                actGoalInput.value = exTargetInput.value;
            }
        });
        actGoalInput.addEventListener('input', () => {
            if (actGoalInput.value !== exTargetInput.value) {
                userOverrode = true;
            } else {
                userOverrode = false;
            }
        });
        if (!actGoalInput.value || actGoalInput.value === '0') {
            actGoalInput.value = exTargetInput.value;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    setupAccordionExclusivity();
    setupExerciseTargetSync();

    // Tahlil Tarihi kutusuna otomatik olarak bugünün tarihini ekle
    const labDateInput = document.getElementById('labDate');
    if (labDateInput && !labDateInput.value) {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        labDateInput.value = `${yyyy}-${mm}-${dd}`;
    }

    // Tansiyon (S/D) alanına otomatik '/' ekle
    const bpInput = document.getElementById('vitalBP');
    if (bpInput) {
        bpInput.addEventListener('input', function(e) {
            let val = bpInput.value.replace(/[^0-9/]/g, '');
            // Eğer zaten '/' varsa, birden fazla olmasın
            const parts = val.split('/');
            if (parts.length > 2) {
                val = parts[0] + '/' + parts[1];
            }
            // Otomatik ekleme: ilk 3 rakamdan sonra '/' ekle (eğer yoksa)
            if (val.length === 3 && !val.includes('/')) {
                val = val + '/';
            }
            // Eğer kullanıcı 3 rakamdan fazla girip '/' koymadıysa otomatik ekle
            if (val.length > 3 && !val.includes('/')) {
                val = val.slice(0,3) + '/' + val.slice(3);
            }
            bpInput.value = val;
        });
    }
});

// Utility functions and diet profiles moved to app-utils.js

const AppConfig = {
    AI_LINKS: { 
        'gemini': 'https://gemini.google.com/app', 
        'chatgpt': 'https://chatgpt.com', 
        'claude': 'https://claude.ai/new', 
        'grok': 'https://x.com/i/grok', 
        'deepseek': 'https://chat.deepseek.com',
        'qwen': 'https://chat.qwen.ai/' 
    },
    TARGETS: {}, // No built-in clinical reference ranges.
    CATEGORIES: {
        fasting: { id: 'fasting', label: 'Sabah Açlık', color: 'orange', icon: 'ph-sun-horizon' },
        pre_meal: { id: 'pre_meal', label: 'Yemek Öncesi', color: 'yellow', icon: 'ph-hamburger' },
        post_meal: { id: 'post_meal', label: 'Yemek Sonrası', color: 'emerald', icon: 'ph-bowl-food' },
        control: { id: 'control', label: 'Kontrol', color: 'purple', icon: 'ph-target' }
    },
    DIET_PROFILES: typeof BUILT_DIET_PROFILES !== 'undefined' ? BUILT_DIET_PROFILES : [],
    DIET_PROFILE_MAP: typeof DIET_PROFILE_MAP !== 'undefined' ? DIET_PROFILE_MAP : {},
    DIET_PROMPTS: typeof DIET_PROMPT_MAP !== 'undefined' ? DIET_PROMPT_MAP : {}
};

// Public English codes are mapped back to the existing internal profile codes on import.
const DIET_INTERNATIONAL_CODES = Object.freeze({
    general: 'GEN', breakfast: 'BRK', low_gi: 'LGI', diabetic: 'DIA',
    dash: 'DSH', mind: 'MND', akdeniz: 'MED', keto: 'KET',
    low_carb: 'LCB', intermittent: 'IMF', vegan: 'VEG', gluten_free: 'GLF', anti_inflam: 'AIF'
});

// Localize display names only; profile IDs, codes and AI prompts remain unchanged.
function localizedDietProfile(profile, language) {
    if (language !== 'en') return profile.label;
    const labels = {
        general: 'General Nutrition', breakfast: 'Breakfast', low_gi: 'Low Glycemic Index',
        diabetic: 'Diabetes-Friendly (General)', dash: 'DASH Diet', mind: 'MIND Diet',
        akdeniz: 'Mediterranean Diet', keto: 'Ketogenic Diet', low_carb: 'Low-Carbohydrate',
        intermittent: 'Intermittent Fasting (Light)', vegan: 'Vegan', gluten_free: 'Gluten-Free',
        anti_inflam: 'Anti-Inflammatory'
    };
    return labels[profile.id] || profile.label;
}
function appendWizardOption(select, value, tr, en) {
    const option = document.createElement('option');
    option.value = value;
    option.dataset.testTr = tr;
    option.dataset.testEn = en;
    option.textContent = window.GLKOAITestLanguage?.currentLang === 'en' ? en : tr;
    select.appendChild(option);
}

function updateCustomDietFields() {
    const custom = document.getElementById('dietTypeSelector').value === 'custom';
    document.getElementById('dietCustomFields').hidden = !custom;
    document.getElementById('dietCustomError').hidden = true;
    document.getElementById('dietCustomDetails').removeAttribute('aria-invalid');
}

function setCustomDiet(value) {
    document.getElementById('dietTypeSelector').value = value;
    updateCustomDietFields();
}

function initDietSelectionUI() {
    const select = document.getElementById('dietTypeSelector');
    if (!select) return;
    const choices = new Map(DietPlan.wizardOptions.map(option => [option.id, option]));
    for (const profile of AppConfig.DIET_PROFILES) {
        if (!profile.hidden && !['general','breakfast'].includes(profile.id) && !choices.has(profile.id)) {
            choices.set(profile.id, { id: profile.id, tr: profile.label, en: localizedDietProfile(profile, 'en') });
        }
    }
    const lang = window.GLKOAITestLanguage?.currentLang === 'en' ? 'en' : 'tr';
    const readyDiets = new Set(FoodLists.allCatalogs().filter(list=>list.group==='diet').map(list=>list.id));
    const aliases = {akdeniz:'mediterranean',diabetic:'diabetes'};
    [...choices.values()].filter(option=>!readyDiets.has(aliases[option.id]||option.id)).filter(option => !['custom','general','breakfast'].includes(option.id))
        .sort((a, b) => a[lang].localeCompare(b[lang], lang))
        .forEach(option => appendWizardOption(select, option.id, option.tr, option.en));
    select.addEventListener('change', updateCustomDietFields);
    document.getElementById('dietCustomDetails').addEventListener('input', updateCustomDietFields);
    updateCustomDietFields();
}

window.setCustomDiet = setCustomDiet;

// ==========================================
// 2. YARDIMCI ARAÇLAR (Parser)
// ==========================================
const SmartParser = {
    keywords: { 'yarım': 0.5, 'çeyrek': 0.25, 'tek': 1, 'bir': 1, 'iki': 2, 'üç': 3, 'dört': 4, 'beş': 5, 'one': 1, 'two': 2, 'three': 3, 'half': 0.5 },
    formatName(value) {
        const locale = window.GLKOAITestLanguage?.currentLang === 'en' ? 'en' : 'tr';
        return String(value || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase(locale)
            .replace(/(^|[\s\-])([\p{L}])/gu, (_, before, letter) => before + letter.toLocaleUpperCase(locale));
    },
    normalizeUnit(unit) {
        const key = String(unit || '').trim().toLocaleLowerCase('tr');
        const units = { g:'gr', gr:'gr', gram:'gr', grams:'gr', kg:'gr', kilogram:'gr', ml:'ml', mililitre:'ml', milliliter:'ml', l:'ml', litre:'ml', liter:'ml', adet:'Adet', tane:'Adet', piece:'Adet', pieces:'Adet', kase:'Kase', 'kâse':'Kase', bowl:'Kase', bowls:'Kase', bardak:'Bardak', glass:'Bardak', glasses:'Bardak', dilim:'Dilim', slice:'Dilim', slices:'Dilim', porsiyon:'Porsiyon', portion:'Porsiyon', portions:'Porsiyon', serving:'Porsiyon', servings:'Porsiyon', fincan:'Fincan', cup:'Fincan', cups:'Fincan' };
        return units[key] || null;
    },
    parse(input) {
        if (typeof input !== 'string' || !input.trim()) return null;
        let rest = input.trim().replace(/\s+/g, ' '), amount = 1, amountSpecified = false, explicitUnit = false, unit = null;
        const number = rest.match(/^(-?\d+(?:[.,]\d+)?|½)(?=\s|[a-zA-ZğüşöçıİĞÜŞÖÇ]|$)/u);
        if (number) {
            amount = number[1] === '½' ? .5 : Number(number[1].replace(',', '.'));
            amountSpecified = true; rest = rest.slice(number[0].length).trim();
        } else {
            const first = rest.match(/^[\p{L}]+(?=\s|$)/u);
            const key = first?.[0].toLocaleLowerCase('tr');
            if (key && Object.prototype.hasOwnProperty.call(this.keywords, key)) {
                amount = this.keywords[key]; amountSpecified = true; rest = rest.slice(first[0].length).trim();
            }
        }
        const firstUnit = rest.match(/^[\p{L}]+(?=\s|$)/u);
        if (firstUnit) {
            const normalized = this.normalizeUnit(firstUnit[0]);
            if (normalized && rest.slice(firstUnit[0].length).trim()) {
                const raw = firstUnit[0].toLocaleLowerCase('tr');
                if (raw === 'kg' || raw === 'kilogram' || raw === 'l' || raw === 'litre' || raw === 'liter') amount *= 1000;
                unit = normalized; explicitUnit = true; amountSpecified = true; rest = rest.slice(firstUnit[0].length).trim();
            }
        }
        const lowerName = rest.toLocaleLowerCase('tr');
        if (!unit) {
            if (lowerName === 'su' || lowerName === 'bardak su') unit = 'Bardak';
            else if (/maden|soda|çay|kahve|ayran|süt/.test(lowerName)) unit = 'Bardak';
            else if (/yumurta|köfte|dolma|sarma|lahmacun|simit|meyve|ceviz|\begg\b/.test(lowerName)) unit = 'Adet';
            else if (/çorba|cacık|\bsoup\b/.test(lowerName)) unit = 'Kase';
            else if (/ekmek|karpuz|kek|börek|\bbread\b/.test(lowerName)) unit = 'Dilim';
            else unit = 'Porsiyon';
        }
        return { name: this.formatName(rest), amount, amountSpecified, explicitUnit, unit, invalidAmount: !Number.isFinite(amount) || amount <= 0, katsayi: ['gr', 'ml'].includes(unit) ? 50 : 0.5 };
    }
};

// ==========================================
// 2.1 UI GELİŞTİRİCİ (YENİ)
// ==========================================
const UIEnhancer = {
    init() {
        this.injectModals();
        this.setupBackdropClicks();
    },
    injectModals() {
        if(document.getElementById('customConfirmModal')) return;
        const modal = document.createElement('dialog');
        modal.id = 'customConfirmModal';
        modal.className = 'fixed inset-0 bg-black/90 flex items-center justify-center z-[300] hidden p-4 backdrop-blur-sm animate-fade-in';
        modal.setAttribute('role', 'alertdialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'confirmTitle');
        modal.setAttribute('aria-describedby', 'confirmMessage');
        modal.innerHTML = `
            <div class="bg-slate-800 border border-slate-700 p-6 rounded-2xl max-w-sm w-full shadow-2xl transform transition-all scale-100 glk-confirm-danger">
                <div class="flex flex-col mb-6">
                    <div class="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center text-red-500 mb-3 mx-auto">
                        <i class="ph-fill ph-warning text-2xl"></i>
                    </div>
                    <h3 class="text-lg font-bold text-white mb-3 text-center glk-orange-divider glk-orange-divider--heading" id="confirmTitle">Onay Gerekiyor</h3>
                    <p class="text-slate-400 text-sm whitespace-pre-line text-left" id="confirmMessage">Bu işlemi yapmak istediğinize emin misiniz?</p>
                </div>
                <div class="flex gap-3 glk-orange-divider-actions">
                    <button id="btnConfirmCancel" type="button" class="flex-1 py-3 rounded-xl border border-slate-600 text-slate-300 font-bold hover:bg-slate-700 transition">İptal</button>
                    <button id="btnConfirmOk" type="button" class="glk-orange-divider glk-orange-divider--corner-br">Sil</button>
                </div>
            </div>
        `;
        modal.addEventListener('cancel', event => {
            event.preventDefault();
            this.closeConfirm();
        });
        modal.addEventListener('click', event => {
            if (event.target === modal) document.getElementById('btnConfirmCancel')?.click();
        });
        document.body.appendChild(modal);
    },
    closeConfirm() {
        const modal = document.getElementById('customConfirmModal');
        if (!modal) return;
        modal.classList.add('hidden');
        if (typeof modal.close === 'function' && modal.open) {
            try { modal.close(); } catch (_) {}
        }
        const returnFocus = modal.__returnFocus;
        modal.__returnFocus = null;
        if (returnFocus?.isConnected) requestAnimationFrame(() => {
            if (returnFocus.isConnected && !returnFocus.disabled && returnFocus.getClientRects().length) returnFocus.focus();
        });
    },
    showConfirm(message, onConfirm, title = 'Onay Gerekiyor', btnText = 'Sil', btnColor = 'bg-red-600') {
        if (!document.getElementById('customConfirmModal')) this.injectModals();
        const modal = document.getElementById('customConfirmModal');
        if(!modal) return;
        const wasHidden = modal.classList.contains('hidden') && !modal.open;
        if (wasHidden) modal.__returnFocus = document.activeElement;
        
        const tr = value => window.GLKOAITestLanguage ? window.GLKOAITestLanguage.translate(value) : value;
        document.getElementById('confirmMessage').textContent = tr(message);
        document.getElementById('confirmTitle').textContent = tr(title);
        const card = modal.firstElementChild;
        const isDanger = !btnColor || btnColor.includes('red') || btnColor.includes('rose');
        if (card) card.classList.toggle('glk-confirm-danger', isDanger);
        
        const okBtn = document.getElementById('btnConfirmOk');
        const cancelBtn = document.getElementById('btnConfirmCancel');
        
        // Listener temizliği için klonlama
        const newOk = okBtn.cloneNode(true);
        const newCancel = cancelBtn.cloneNode(true);
        okBtn.parentNode.replaceChild(newOk, okBtn);
        cancelBtn.parentNode.replaceChild(newCancel, cancelBtn);
        
        newOk.type = 'button';
        newCancel.type = 'button';
        newOk.textContent = tr(btnText);
        newCancel.textContent = tr('İptal');
        newOk.className = 'glk-orange-divider glk-orange-divider--corner-br';
        
        newOk.onclick = () => {
            this.closeConfirm();
            if(onConfirm) onConfirm();
        };
        
        newCancel.onclick = () => this.closeConfirm();
        modal.onkeydown = event => {
            if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); newCancel.click(); return; }
            if (event.key !== 'Tab') return;
            const controls = [newCancel, newOk];
            const index = controls.indexOf(document.activeElement);
            if (event.shiftKey && index <= 0) { event.preventDefault(); controls.at(-1).focus(); }
            else if (!event.shiftKey && index === controls.length - 1) { event.preventDefault(); controls[0].focus(); }
            else if (index < 0) { event.preventDefault(); controls[event.shiftKey ? controls.length - 1 : 0].focus(); }
        };
        
        modal.classList.remove('hidden');
        if (typeof modal.showModal === 'function' && !modal.open) {
            try { modal.showModal(); } catch (_) {}
        }
        requestAnimationFrame(() => { if (!modal.classList.contains('hidden')) newCancel.focus(); });
    },
    setupBackdropClicks() {
        window.addEventListener('click', (e) => {
            const targetId = e.target.id;
            const modals = ['medicationModal', 'aiPromptModal', 'infoModal', 'symptomModal', 'activityModal', 'profileOverlay', 'settingsOverlay', 'medColorEditor', 'aiHistoryModal', 'mainMenuOverlay'];
            if (modals.includes(targetId)) {
                if (targetId === 'medColorEditor') closeModal('medColorEditor');
                else if (targetId === 'activityModal') closeModal('activityModal');
                else if (targetId === 'mainMenuOverlay') window.MenuNavStack?.closeMainMenu();
                else if (targetId === 'settingsOverlay') window.closeSettingsOverlay?.();
                else if (targetId === 'profileOverlay') {
                    if (window.ProfilePage?.close) window.ProfilePage.close();
                    else {
                        document.getElementById('profileOverlay').style.display = 'none';
                        window.MenuNavStack?.returnFromChild('profileOverlay');
                    }
                }
                else document.getElementById(targetId).style.display = 'none';
            }
            if (targetId === 'guideOverlay') {
                document.getElementById('guideOverlay').style.display = 'none';
            }
            if(targetId === 'customConfirmModal') document.getElementById('btnConfirmCancel')?.click();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return;
            if (document.querySelector('dialog[open]')) return;
            const confirmModal = document.getElementById('customConfirmModal');
            if (confirmModal && !confirmModal.classList.contains('hidden')) return;
            const onboarding = document.getElementById('onboardingModal');
            if (onboarding && onboarding.style.display === 'flex') return;
            const settings = document.getElementById('settingsOverlay');
            if (settings && settings.style.display === 'flex') {
                e.preventDefault();
                window.closeSettingsOverlay?.();
                return;
            }
            const profile = document.getElementById('profileOverlay');
            if (profile && profile.style.display === 'flex') {
                e.preventDefault();
                if (window.ProfilePage?.close) window.ProfilePage.close();
                else {
                    profile.style.display = 'none';
                    window.MenuNavStack?.returnFromChild('profileOverlay');
                }
                return;
            }
            if (window.MenuNavStack?.isMainMenuOpen()) {
                e.preventDefault();
                window.MenuNavStack.closeMainMenu();
            }
        });
    }
};

// ==========================================
// 2.1.1 MENÜ NAVİGASYON YIĞINI (MENU NAVIGATION STACK)
// ==========================================
window.MenuNavStack = (() => {
    const stack = [];
    const getMenu = () => document.getElementById('mainMenuOverlay');
    const isMainMenuOpen = () => {
        const menu = getMenu();
        return !!(menu && menu.style.display === 'flex');
    };
    const openMainMenu = (focusTarget) => {
        const menu = getMenu();
        if (!menu) return;
        menu.classList.remove('hidden');
        menu.style.display = 'flex';
        if (focusTarget) {
            const el = typeof focusTarget === 'string' ? document.querySelector(focusTarget) : focusTarget;
            if (el && el.isConnected && typeof el.focus === 'function') {
                requestAnimationFrame(() => { if (isMainMenuOpen()) el.focus(); });
            }
        }
    };
    const closeMainMenu = () => {
        stack.length = 0;
        const menu = getMenu();
        if (menu) menu.style.display = 'none';
    };
    const enterFromMenu = (childId, triggerEl, options = {}) => {
        const fromMenu = options.force === true || isMainMenuOpen();
        if (!fromMenu) return false;
        const existingIdx = stack.findIndex(item => item.childId === childId);
        if (existingIdx !== -1) stack.splice(existingIdx, 1);
        stack.push({ childId, returnTo: 'mainMenuOverlay', triggerEl: triggerEl || null });
        const menu = getMenu();
        if (menu) menu.style.display = 'none';
        return true;
    };
    const returnFromChild = (childId, options = {}) => {
        let idx = -1;
        for (let i = stack.length - 1; i >= 0; i--) {
            if (stack[i].childId === childId) { idx = i; break; }
        }
        if (idx === -1) return false;
        const [entry] = stack.splice(idx, 1);
        if (options.skipRestore) return false;
        if (entry.returnTo === 'mainMenuOverlay') {
            openMainMenu(entry.triggerEl);
            return true;
        }
        return false;
    };
    const clear = (childId) => {
        if (!childId) { stack.length = 0; return; }
        for (let i = stack.length - 1; i >= 0; i--) {
            if (stack[i].childId === childId) stack.splice(i, 1);
        }
    };
    const has = (childId) => stack.some(item => item.childId === childId);
    return { isMainMenuOpen, openMainMenu, closeMainMenu, enterFromMenu, returnFromChild, clear, has };
})();

window.closeSettingsOverlay = function closeSettingsOverlay() {
    const settings = document.getElementById('settingsOverlay');
    if (settings) settings.style.display = 'none';
    window.MenuNavStack?.returnFromChild('settingsOverlay');
};

// ==========================================
// 2.2 TOOLTIP YÖNETİCİSİ (YENİ)
// ==========================================
const TooltipManager = {
    el: null,
    init() {
        if(document.querySelector('.modern-tooltip')) return;
        this.el = document.createElement('div');
        this.el.className = 'modern-tooltip';
        document.body.appendChild(this.el);
        
        // Sadece mouse kullanan cihazlarda aktif et (Dokunmatikte zaten tıklayınca modal açılıyor)
        if (window.matchMedia("(pointer: fine)").matches) {
            document.addEventListener('mouseover', (e) => {
                const target = e.target.closest('[data-tooltip]');
                if (target) this.show(e, target.getAttribute('data-tooltip'));
            });
            document.addEventListener('mouseout', (e) => {
                const target = e.target.closest('[data-tooltip]');
                if (target) this.hide();
            });
            document.addEventListener('mousemove', (e) => {
                if (this.el.classList.contains('show')) this.move(e);
            });
        }
    },
    show(e, text) { this.el.innerHTML = text; this.el.classList.add('show'); this.move(e); },
    hide() { this.el.classList.remove('show'); },
    move(e) {
        this.el.style.left = `${e.clientX}px`; this.el.style.top = `${e.clientY}px`;
    }
};

// ==========================================
// 3. YEMEK KÜTÜPHANESİ YÖNETİCİSİ
// ==========================================
function displayedFoodName(item) {
    if (!item) return '';
    if (item.foodLocalName) return item.foodLocalName;
    const english = window.GLKOAITestLanguage?.currentLang === 'en';
    if (item.foodCatalogNames && typeof item.foodCatalogNames === 'object') return item.foodCatalogNames[english ? 'en' : 'tr'] || item.ad;
    return english ? (window.GLKOAITestLanguage?.translate(item.ad) || item.ad) : item.ad;
}
function displayFoodRecord(value) {
    const match = typeof value === 'string' && value.match(/^(.*) \(([\d.,]+)\s+([^()]*)\)$/);
    if (!match) return value;
    const name = match[1].trim();
    const item = typeof FoodLibraryManager !== 'undefined' ? FoodLibraryManager.library.find(food => String(food.ad || '').toLocaleLowerCase('tr') === name.toLocaleLowerCase('tr')) : null;
    const translated = displayedFoodName(item) || (window.GLKOAITestLanguage?.translate(name) || name);
    const unit = window.GLKOAITestLanguage?.translate(match[3].trim()) || match[3].trim();
    return `${translated} (${match[2]} ${unit})`;
}
function isFoodMetricUnit(unit) { return ['gr', 'g', 'gram', 'grams', 'ml'].includes(String(unit || '').trim().toLocaleLowerCase('tr')); }
function foodCalories(base, unit, amount) {
    if (base === null || base === undefined || base === '' || !Number.isFinite(Number(base)) || Number(base) < 0) return null;
    const quantity = Number(amount); if (!Number.isFinite(quantity) || quantity < 0) return null;
    return Number(base) * quantity / (isFoodMetricUnit(unit) ? 100 : 1);
}

const FOOD_DIET_CODES = Object.freeze({ mediterranean:'AKD', vegetarian:'VEJ', vegan:'VGN', dash:'DASH', keto:'KETO', paleo:'PAL', low_carb:'DK', low_fat:'DY', high_protein:'YP' });

const FoodLibraryManager = {
    library: [],
    selectedFoods: {},
    editingItem: null,
    searchTimer: null,
    aiColorCursor: 0,
    aiColorPalette: [
        { bg: 'rgba(250, 204, 21, 0.18)', border: 'rgba(250, 204, 21, 0.65)' },
        { bg: 'rgba(253, 224, 71, 0.18)', border: 'rgba(253, 224, 71, 0.6)' },
        { bg: 'rgba(245, 158, 11, 0.18)', border: 'rgba(245, 158, 11, 0.6)' },
        { bg: 'rgba(234, 179, 8, 0.18)', border: 'rgba(234, 179, 8, 0.6)' },
        { bg: 'rgba(252, 211, 77, 0.18)', border: 'rgba(252, 211, 77, 0.6)' },
        { bg: 'rgba(217, 119, 6, 0.18)', border: 'rgba(217, 119, 6, 0.6)' }
    ],
    aiHighlights: {},
    aiGroupStyles: {
        low_gi: { key: 'low_gi', label: 'DGI', legend: 'Düşük Glisemik İndeks', badge: 'GI', border: 'rgba(56, 189, 248, 0.62)', background: 'rgba(56, 189, 248, 0.28)', halo: 'rgba(56, 189, 248, 0.36)' },
        diabetic: { key: 'diabetic', label: 'DDB', legend: 'Diyabet Dostu', badge: 'D', border: 'rgba(249, 115, 22, 0.64)', background: 'rgba(249, 115, 22, 0.3)', halo: 'rgba(249, 115, 22, 0.4)' }
    },
    aiGroupMeta: {
        low_gi: { code: 'DGI', label: 'Düşük Glisemik İndeks' },
        diabetic: { code: 'DDB', label: 'Diyabet Dostu' }
    },
    caloriePalette: {
        none: { key: 'none', bg: 'rgba(148, 163, 184, 0.03)', border: 'rgba(148, 163, 184, 0.16)', accent: '#94a3b8', accentBg: 'rgba(148, 163, 184, 0.12)', halo: '0 0 6px rgba(148, 163, 184, 0.1)' },
        sub100: { key: 'sub100', bg: 'rgba(64, 96, 109, 0.08)', border: 'rgba(64, 96, 109, 0.24)', accent: '#40606d', accentBg: 'rgba(64, 96, 109, 0.16)', halo: '0 0 8px rgba(64, 96, 109, 0.22)' },
        sub200: { key: 'sub200', bg: 'rgba(99, 95, 71, 0.08)', border: 'rgba(99, 95, 71, 0.26)', accent: '#635f47', accentBg: 'rgba(99, 95, 71, 0.16)', halo: '0 0 10px rgba(99, 95, 71, 0.22)' },
        sub300: { key: 'sub300', bg: 'rgba(99, 72, 95, 0.08)', border: 'rgba(99, 72, 95, 0.26)', accent: '#63485f', accentBg: 'rgba(99, 72, 95, 0.2)', halo: '0 0 10px rgba(99, 72, 95, 0.28)' }
    },

    init() {
        try {
            const stored = localStorage.getItem('customFoodLibrary');
            this.library = stored ? JSON.parse(stored) : [];

            const storedCursor = parseInt(localStorage.getItem('aiFoodColorCursor') || '0', 10);
            this.aiColorCursor = Number.isNaN(storedCursor) ? 0 : storedCursor;

            try {
                const storedHighlights = localStorage.getItem('aiFoodHighlights');
                this.aiHighlights = storedHighlights ? JSON.parse(storedHighlights) : {};
            } catch (err) {
                this.aiHighlights = {};
            }

            try {
                const storedMeta = localStorage.getItem('aiFoodGroupMeta');
                if (storedMeta) {
                    const parsedMeta = JSON.parse(storedMeta);
                    this.aiGroupMeta = { ...this.aiGroupMeta, ...parsedMeta };
                }
            } catch (err) {
                // Error handling - no logging in production
            }

            let highlightsChanged = false;
            let metaChanged = false;
            this.library.forEach(item => {
                if (item.aiColor) {
                    if (!this.aiHighlights[item.ad]) {
                        this.aiHighlights[item.ad] = item.aiColor;
                        highlightsChanged = true;
                    }
                    delete item.aiColor;
                }
            });
            if (this.aiHighlights && typeof this.aiHighlights === 'object') {
                Object.entries(this.aiHighlights).forEach(([foodName, highlightData]) => {
                    if (!highlightData || typeof highlightData !== 'object') return;
                    const groupKey = highlightData.group;
                    if (groupKey === 'low_gi' && highlightData.label === 'Düşük GI') {
                        highlightData.label = 'DGI';
                        highlightData.legend = highlightData.legend || 'Düşük Glisemik İndeks';
                        highlightsChanged = true;
                    }
                    if (groupKey === 'diabetic' && (!highlightData.label || highlightData.label === 'Diyabet Dostu' || highlightData.label === 'D')) {
                        highlightData.label = 'DDB';
                        highlightData.legend = highlightData.legend || 'Diyabet Dostu';
                        highlightsChanged = true;
                    }
                    if (groupKey) {
                        const style = this._resolveGroupStyle(groupKey);
                        const code = highlightData.label || (style && style.label) || this._normalizeGroupCode(groupKey);
                        const legend = highlightData.legend || (style && style.legend) || this._humanizeGroupLabel(groupKey);
                        if (!this.aiGroupMeta[groupKey] || this.aiGroupMeta[groupKey].code !== code || this.aiGroupMeta[groupKey].label !== legend) {
                            this.aiGroupMeta[groupKey] = { code, label: legend };
                            metaChanged = true;
                        }
                    }
                });
            }
            if (highlightsChanged) {
                this.persistHighlights();
                this.saveLib();
            }
            if (metaChanged) this.persistGroupMeta();

            this.renderGrid();
        } catch (e) {
            this.library = [];
        }
    },

    saveLib() {
        this.library.sort((a, b) => (b.freq || 0) - (a.freq || 0));
        localStorage.setItem('customFoodLibrary', JSON.stringify(this.library.filter(item => !item._pendingFood))); 
    },

    persistHighlights() {
        localStorage.setItem('aiFoodHighlights', JSON.stringify(this.aiHighlights));
    },

    persistGroupMeta() {
        localStorage.setItem('aiFoodGroupMeta', JSON.stringify(this.aiGroupMeta));
    },

    _wrapHighlight(baseColor, groupKey = null, badge = null, label = '', legend = '') {
        if (!baseColor) return null;
        const border = baseColor.border || baseColor.accent || 'rgba(96, 165, 250, 0.45)';
        const halo = baseColor.halo || baseColor.bg || border;
        const resolvedBadge = badge || baseColor.badge || '';
        const resolvedLabel = label || baseColor.label || '';
        const resolvedLegend = legend || baseColor.legend || '';
        return {
            border,
            halo,
            group: groupKey || baseColor.group || null,
            badge: resolvedBadge,
            label: resolvedLabel,
            legend: resolvedLegend
        };
    },

    _resolveGroupStyle(groupKey) {
        if (!groupKey) return null;
        return this.aiGroupStyles[groupKey] || null;
    },

    _slugifyGroupKey(key) {
        if (!key) return null;
        return String(key)
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/gi, '_')
            .replace(/^_+|_+$/g, '');
    },

    _normalizeGroupCode(codeCandidate, fallbackLabel = '', fallbackKey = '') {
        let candidate = '';
        if (codeCandidate !== null && codeCandidate !== undefined) {
            candidate = String(codeCandidate).trim();
        }
        if (!candidate && fallbackLabel) {
            candidate = fallbackLabel
                .split(/\s+/)
                .map(word => word ? word[0] : '')
                .join('');
        }
        if (!candidate && fallbackKey) candidate = fallbackKey;
        candidate = candidate
            .replace(/[^a-zA-Z0-9ÇÖŞİĞÜİçöşğıü]/g, '')
            .toUpperCase();
        if (candidate.length > 3) candidate = candidate.slice(0, 3);
        if (!candidate && fallbackLabel) {
            const letters = fallbackLabel.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
            candidate = letters.slice(0, 3);
        }
        return candidate || 'AI';
    },

    _humanizeGroupLabel(rawKey = '') {
        if (!rawKey) return '';
        const text = String(rawKey).replace(/[_\-]+/g, ' ').trim();
        if (!text) return '';
        return text
            .split(' ')
            .map(part => part ? part[0].toUpperCase() + part.slice(1).toLowerCase() : '')
            .join(' ')
            .trim();
    },

    _extractJsonGroups(parsed) {
        if (!parsed) return [];
        if (Array.isArray(parsed)) return [{ key: 'default', items: parsed, meta: {} }];

        const groups = [];
        const usedKeys = new Set();
        const synonymMap = {
            low_gi: ['low_gi', 'dusuk_gi', 'dusuk_glisemik', 'dusuk_glisemik_index', 'dusuk_glisemik_indeks', 'low_glycemic', 'low_glycemic_index'],
            diabetic: ['diabetic', 'diabetic_friendly', 'diyabet', 'diyabet_dostu', 'diyabet_dostu_listesi', 'diabet_dostu']
        };

        const ensureGroup = (key, arr, meta = {}) => {
            if (!Array.isArray(arr) || arr.length === 0) return;
            groups.push({ key, items: arr, meta });
        };

        const readMetaFromEntry = (entryKey, entryValue = {}) => {
            const metaObj = entryValue && typeof entryValue === 'object' ? entryValue : {};
            const keyString = entryKey !== undefined && entryKey !== null ? String(entryKey).trim() : '';
            let inferredCode = '';
            let inferredLabel = '';
            if (keyString) {
                const parts = keyString.split(/\s*[-:]\s*/);
                if (parts.length >= 2) {
                    inferredCode = parts[0] || '';
                    inferredLabel = parts.slice(1).join(' ').trim();
                }
            }
            const labelCandidate = metaObj.label || metaObj.name || metaObj.title || metaObj.prompt || metaObj.description || metaObj.aciklama || metaObj.baslik || metaObj.legend || inferredLabel;
            const label = labelCandidate || this._humanizeGroupLabel(keyString);
            const codeCandidate = metaObj.code || metaObj.kod || metaObj.abbr || metaObj.abbreviation || metaObj.short || metaObj.shortcode || metaObj.kisa || metaObj.tag || inferredCode || keyString;
            const code = this._normalizeGroupCode(codeCandidate, label, keyString);
            return { code, label };
        };

        for (const [groupKey, candidates] of Object.entries(synonymMap)) {
            for (const candidate of candidates) {
                if (Array.isArray(parsed[candidate])) {
                    const style = this._resolveGroupStyle(groupKey) || {};
                    ensureGroup(groupKey, parsed[candidate], { code: style.label || this._normalizeGroupCode(groupKey), label: style.legend || this._humanizeGroupLabel(groupKey) });
                    usedKeys.add(candidate);
                    break;
                }
                const candidateObj = parsed[candidate];
                if (candidateObj && typeof candidateObj === 'object' && Array.isArray(candidateObj.items)) {
                    ensureGroup(groupKey, candidateObj.items, readMetaFromEntry(groupKey, candidateObj));
                    usedKeys.add(candidate);
                    break;
                }
            }
        }

        if (Array.isArray(parsed.yemekler) && !usedKeys.has('yemekler')) {
            ensureGroup('default', parsed.yemekler, {});
            usedKeys.add('yemekler');
        }

        if (Array.isArray(parsed.lists)) {
            usedKeys.add('lists');
            parsed.lists.forEach((entry, idx) => {
                if (!entry) return;
                const entryItems = Array.isArray(entry.items) ? entry.items : Array.isArray(entry.yemekler) ? entry.yemekler : null;
                if (!entryItems) return;
                const isEnglishFoodList = entryItems.some(item => item && typeof item.name === 'string' && !item.ad);
                const code = typeof entry.code === 'string' ? entry.code : '';
                const matchedProfileId = isEnglishFoodList
                    ? Object.keys(DIET_INTERNATIONAL_CODES).find(id => DIET_INTERNATIONAL_CODES[id] === code)
                    : null;
                const internalCode = matchedProfileId && AppConfig.DIET_PROFILE_MAP[matchedProfileId]?.code;
                const mappedEntry = internalCode ? { ...entry, code: internalCode } : entry;
                const rawKey = mappedEntry.key || mappedEntry.slug || mappedEntry.group || mappedEntry.code || mappedEntry.kod || `${mappedEntry.label || 'group'}_${idx}`;
                const normalizedKey = this._slugifyGroupKey(rawKey) || `group_${idx}`;
                ensureGroup(normalizedKey, entryItems, readMetaFromEntry(rawKey, mappedEntry));
            });
        }

        Object.entries(parsed).forEach(([key, value]) => {
            if (usedKeys.has(key)) return;
            if (Array.isArray(value)) {
                ensureGroup(key, value, readMetaFromEntry(key));
                return;
            }
            if (value && typeof value === 'object') {
                const candidateItems = Array.isArray(value.items) ? value.items : Array.isArray(value.yemekler) ? value.yemekler : null;
                if (candidateItems) {
                    ensureGroup(key, candidateItems, readMetaFromEntry(key, value));
                }
            }
        });

        return groups;
    },

    nextAiColor() {
        if (!Array.isArray(this.aiColorPalette) || this.aiColorPalette.length === 0) return null;
        const idx = this.aiColorCursor % this.aiColorPalette.length;
        const color = { ...this.aiColorPalette[idx] };
        this.aiColorCursor = (this.aiColorCursor + 1) % this.aiColorPalette.length;
        localStorage.setItem('aiFoodColorCursor', String(this.aiColorCursor));
        return color;
    },

    findInGlobalDB(searchName) {
        if (typeof YEMEK_VERITABANI === 'undefined' || !searchName) return null;
        const lowerSearch = searchName.toLocaleLowerCase('tr').trim();
        for (const root of YEMEK_VERITABANI.kokler) {
            for (const kw of root.anahtarKelimeler) {
                if (kw.toLocaleLowerCase('tr') === lowerSearch) return { item: root, type: 'exact' }; 
            }
        }
        for (const root of YEMEK_VERITABANI.kokler) {
            for (const kw of root.anahtarKelimeler) {
                if (kw.toLocaleLowerCase('tr').includes(lowerSearch)) return { item: root, type: 'fuzzy' }; 
            }
        }
        return null;
    },
    resolveCalorieBand(value) {
        const cal = Number(value);
        let key = 'none';
        if (Number.isFinite(cal) && cal > 0) {
            if (cal <= 100) key = 'sub100';
            else if (cal <= 200) key = 'sub200';
            else key = 'sub300';
        }
        const palette = this.caloriePalette[key] || this.caloriePalette.none;
        return { key, ...palette };
    },
    getCalorieClass(value) {
        const band = this.resolveCalorieBand(value);
        return `calorie-band-${band.key}`;
    },

    resolveParsedAmount(parsed, food, unit) {
        if (!parsed?.amountSpecified || parsed.invalidAmount || !parsed.name) return { amount: null, warning: false };
        const sourceUnit = SmartParser.normalizeUnit(parsed.unit) || parsed.unit;
        const targetUnit = SmartParser.normalizeUnit(unit) || unit;
        if (sourceUnit === targetUnit) return { amount: parsed.amount, warning: false };
        const words = { Adet: /(^|\s)(adet|tane|piece|pieces)(?=\s|$)/i, Kase: /(^|\s)(kase|kâse|bowl)(?=\s|$)/i, Bardak: /(^|\s)(bardak|glass)(?=\s|$)/i, Dilim: /(^|\s)(dilim|slice)(?=\s|$)/i, Porsiyon: /(^|\s)(porsiyon|serving|portion)(?=\s|$)/i };
        if (['gr', 'ml'].includes(targetUnit) && words[sourceUnit] && Array.isArray(food?.foodPortions)) {
            const matches = food.foodPortions.filter(part => Number.isFinite(Number(part.amount)) && Number(part.amount) > 0 && [part.tr, part.en].some(label => typeof label === 'string' && words[sourceUnit].test(label)));
            if (matches.length === 1) return { amount: parsed.amount * Number(matches[0].amount), warning: false };
        }
        return { amount: null, warning: true };
    },
    startEditing(name, unit, bazKalori, parsedInput = null) {
        const searchInput = document.getElementById('foodSearchInput');
        if (searchInput) searchInput.value = '';
        
        if (this.editingItem === name && !parsedInput?.amountSpecified) { this.closePanel(); return; }
        if (bazKalori === undefined) {
            const result = this.findInGlobalDB(name);
            if (result?.type === 'exact') bazKalori = result.item.bazKalori;
        }
        const archivedFood = this.library.find(item => item.ad === name && item.foodListArchived);
        if (archivedFood) { archivedFood.foodListArchived = false; archivedFood.foodCatalogId = undefined; this.saveLib(); if (typeof FoodLists !== 'undefined' && !FoodLists.active().includes('__manual__')) FoodLists.setActive('__manual__', true); }
        const food = this.library.find(item => item.ad === name);
        this.amountEditInitial = this.selectedFoods[name] ? {...this.selectedFoods[name]} : null;
        const quantity = this.resolveParsedAmount(parsedInput, food, unit);
        this.amountWarning = quantity.warning;
        if(!this.selectedFoods[name]) {
            let startVal = quantity.amount ?? (isFoodMetricUnit(unit) ? 100 : 1.0);
            this.selectedFoods[name] = { count: startVal, unit: unit };
            if(!this.library.find(l=>l.ad === name)) {
                this.library.unshift({ ad: name, birim: unit, bazKalori: bazKalori, freq: 1 });
                this.saveLib();
            }
        } else if (quantity.amount !== null) this.selectedFoods[name].count = quantity.amount;
        this.editingItem = name;
        this.updateEditorPanel();
        this.renderGrid(''); 
        updateHeaderStats(); 
    },

    setAmount(value) {
        const name=this.editingItem,amount=Number(String(value).replace(',','.'));
        if(!name||!this.selectedFoods[name]||!Number.isFinite(amount)||amount<0)return;
        this.selectedFoods[name].count=amount;
        if(amount===0){delete this.selectedFoods[name];this.closePanel();}else this.updateEditorPanel();
        this.renderGrid('');updateHeaderStats();
    },
    changeAmount(delta) {
        const name = this.editingItem;
        if(!name || !this.selectedFoods[name]) return;
        
        const unit = String(this.selectedFoods[name].unit || '').trim().toLocaleLowerCase('tr');
        let step = isFoodMetricUnit(unit) ? 50 : (unit === 'adet' || unit === 'piece' ? 1 : 0.5);
        let nextVal = this.selectedFoods[name].count + (delta * step);
        if (nextVal < 0) nextVal = 0;
        this.selectedFoods[name].count = nextVal;
        if(nextVal === 0) { delete this.selectedFoods[name]; this.closePanel(); } 
        else { this.updateEditorPanel(); }
        this.renderGrid('');
        updateHeaderStats(); 
    },

    removeSelection(name) {
        if (!name) return;
        const key = Object.prototype.hasOwnProperty.call(this.selectedFoods, name)
            ? name
            : Object.keys(this.selectedFoods).find(k => k === name);
        if (!key) return;
        delete this.selectedFoods[key];
        if (this.editingItem === key) { this.closePanel(); return; }
        this.renderGrid('');
        updateHeaderStats();
    },
    cancelAmountPanel() {
        if (!this.quickWaterState && !this.pendingFoodDraft && this.editingItem) {
            if (this.amountEditInitial) this.selectedFoods[this.editingItem] = { ...this.amountEditInitial };
            else delete this.selectedFoods[this.editingItem];
        }
        this.closePanel();
    },

    replaceFoodDefinition(name, newName, unit, calories, nutrientValues = undefined) {
        const old = this.library.find(i => i.ad === name && !i.foodListArchived);
        if (!old) throw new Error('missing');
        const cleanName = String(newName || '').trim();
        const value = Number(calories);
        if (!cleanName || calories === '' || !Number.isFinite(value) || value < 0 || !unit) throw new Error('invalid');
        const sameName = cleanName === (displayedFoodName(old) || old.ad);
        const sameUnit = (SmartParser.normalizeUnit(old.birim) || old.birim) === (SmartParser.normalizeUnit(unit) || unit);
        if (sameName && sameUnit && old.bazKalori !== null && old.bazKalori !== undefined && Number(old.bazKalori) === value && (nutrientValues === undefined || JSON.stringify(FoodNutrients.validate(old.nutrients || {})) === JSON.stringify(nutrientValues))) return name;
        const normalize = x => String(x || '').toLocaleLowerCase('tr');
        let key = cleanName;
        let serial = 0;
        while (this.library.some(i => normalize(i.ad) === normalize(key))) key = `${cleanName} · v${Date.now()}${++serial > 1 ? '-' + serial : ''}`;
        const wasWater = old.foodIsWater === true || ['su', 'water'].includes(normalize(old.ad).trim());
        const next = { ...old, ...(nutrientValues === undefined ? {} : {nutrients:nutrientValues,nutrientSource:'user'}), ad: key, foodLocalName: cleanName, foodOriginalName: cleanName, source: 'user', birim: unit, bazKalori: value, calorieMethod: 'user', calorieSource: { tr: 'Kullanıcı tarafından girilen yaklaşık değer.', en: 'Approximate value entered by the user.' }, foodListArchived: false, foodHistorySnapshot: false, foodCatalogId: undefined, foodListTags: [], foodIsWater: sameName && wasWater };
        if (!sameName || !sameUnit) { next.foodRecipe = null; next.foodPortions = []; }
        const updated = this.library.map(i => i === old ? { ...i, foodListArchived: true, foodHistorySnapshot: true } : i);
        updated.unshift(next);
        const active = typeof FoodLists !== 'undefined' ? FoodLists.active() : null;
        const snapshots = ['foodListActive', 'customFoodLibrary'].map(k => [k, localStorage.getItem(k)]);
        try {
            if (active && !active.includes('__manual__')) localStorage.setItem('foodListActive', JSON.stringify([...active, '__manual__']));
            localStorage.setItem('customFoodLibrary', JSON.stringify(updated));
        } catch (e) {
            snapshots.forEach(([k,v]) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k,v); } catch (_) {} });
            throw e;
        }
        this.library = updated;
        if (this.selectedFoods[name]) {
            const selected = this.selectedFoods[name]; delete this.selectedFoods[name];
            this.selectedFoods[key] = { ...selected, unit, count: sameUnit ? selected.count : (isFoodMetricUnit(unit) ? 100 : 1) };
            if (!sameUnit) this.amountWarning = true;
        }
        if (this.editingItem === name) { this.editingItem = key; if (this.amountEditInitial && !sameUnit) this.amountEditInitial = { ...this.amountEditInitial, unit, count: isFoodMetricUnit(unit) ? 100 : 1 }; }
        return key;
    },
    openDefinitionEditor() {
        const food = this.library.find(i => i.ad === this.editingItem && !i.foodListArchived);
        if (!food) return;
        const form = document.getElementById('foodDefinitionForm');
        document.getElementById('foodDefinitionName').value = displayedFoodName(food) || food.ad;
        const select = document.getElementById('foodDefinitionUnit');
        const unit = SmartParser.normalizeUnit(food.birim) || food.birim;
        if (![...select.options].some(option => option.value === unit)) select.add(new Option(unit, unit));
        select.value = unit;
        document.getElementById('foodDefinitionCalories').value = food.bazKalori ?? '';
        FoodNutrients.keys.forEach(k=>{const el=document.getElementById('foodDefinition_'+k);if(el)el.value=food.nutrients?.[k] ?? '';});
        document.getElementById('foodDefinitionError').hidden = true;
        this.updateDefinitionCaloriesLabel();
        const dialog = document.getElementById('foodDefinitionDialog');
        if (!dialog.open) dialog.showModal();
    },
    updateDefinitionCaloriesLabel() {
        const unit = document.getElementById('foodDefinitionUnit').value;
        const en = window.GLKOAITestLanguage?.currentLang === 'en';
        document.getElementById('foodDefinitionCaloriesLabel').textContent = (en ? 'Approximate calories' : 'Yaklaşık kalori') + (isFoodMetricUnit(unit) ? (unit === 'ml' ? ' / 100 ml' : ' / 100 g') : (en ? ' / unit' : ' / birim'));
    },
    saveDefinition() {
        const en = window.GLKOAITestLanguage?.currentLang === 'en';
        try {
            this.replaceFoodDefinition(this.editingItem, document.getElementById('foodDefinitionName').value, document.getElementById('foodDefinitionUnit').value, document.getElementById('foodDefinitionCalories').value, FoodNutrients.validate(Object.fromEntries(FoodNutrients.keys.map(k=>[k,document.getElementById('foodDefinition_'+k)?.value]))));
            document.getElementById('foodDefinitionDialog').close();
            this.updateEditorPanel(); this.renderGrid(''); updateHeaderStats();
            showToast(en ? 'Updated' : 'Güncellendi', 'success');
        } catch (_) {
            const error = document.getElementById('foodDefinitionError'); error.textContent = en ? 'Could not save. Check the values and try again.' : 'Kaydedilemedi. Değerleri kontrol edip tekrar deneyin.'; error.hidden = false;
        }
    },
    requestDeleteDefinition(name = this.editingItem) {
        if (!this.library.some(i => i.ad === name && !i.foodListArchived)) return;
        this.pendingFoodDelete = name;
        const dialog = document.getElementById('foodDeleteDialog'); if (!dialog.open) dialog.showModal();
    },
    confirmDeleteDefinition() {
        const name = this.pendingFoodDelete;
        const updated = this.library.map(i => i.ad === name ? { ...i, foodListArchived: true, foodHistorySnapshot: true } : i);
        try { localStorage.setItem('customFoodLibrary', JSON.stringify(updated)); }
        catch (_) { showToast(window.GLKOAITestLanguage?.currentLang === 'en' ? 'Could not remove.' : 'Kaldırılamadı.', 'error'); return; }
        this.library = updated; delete this.selectedFoods[name]; this.pendingFoodDelete = null;
        document.getElementById('foodDeleteDialog').close();
        const definition=document.getElementById('foodDefinitionDialog');if(definition?.open)definition.close();
        if (this.editingItem === name) this.closePanel(); else { this.renderGrid(''); updateHeaderStats(); }
        showToast(window.GLKOAITestLanguage?.currentLang === 'en' ? 'Removed' : 'Kaldırıldı', 'success');
    },

    updateEditorPanel() {
        const panel = document.getElementById('foodEditorPanel');
        const name = this.editingItem;
        if(!name || !this.selectedFoods[name]) { panel.classList.add('hidden'); return; }
        const data = this.selectedFoods[name];
        const refItem = this.library.find(i => i.ad === name);
        if (refItem?._pendingFood) { renderPendingFoodPanel(panel, refItem, data); return; }
        const itemCal = refItem ? refItem.bazKalori : this.findInGlobalDB(name)?.item?.bazKalori;
        const totalCal = foodCalories(itemCal, data.unit, data.count);
        const isLowCal = itemCal !== null && itemCal !== undefined && Number(itemCal) <= 60;
        const calorieLabel = totalCal === null ? (window.GLKOAITestLanguage?.currentLang === 'en' ? 'Unknown' : 'Bilinmiyor') : Math.round(totalCal);
        const english = window.GLKOAITestLanguage?.currentLang === 'en';
        const langKey = english ? 'en' : 'tr';
        const portions = Array.isArray(refItem?.foodPortions) && isFoodMetricUnit(data.unit) && String(data.unit).toLocaleLowerCase('tr') !== 'ml' ? refItem.foodPortions.filter(entry => entry && Number.isFinite(Number(entry.amount)) && Number(entry.amount) > 0).slice(0, 5) : [];
        const dietTags = (Array.isArray(refItem?.foodListTags) ? refItem.foodListTags : []).filter(tag => FOOD_DIET_CODES[tag]);
        const dietHtml = dietTags.length ? `<button type="button" class="food-editor-diet-marker" aria-label="${english ? 'Show food lists' : 'Yiyeceğin listelerini göster'}"><span>${english ? 'THIS FOOD IS IN THE' : 'BU BESİN'}</span><strong>${dietTags.map(tag => FOOD_DIET_CODES[tag]).join(' · ')}</strong><span>${english ? (dietTags.length === 1 ? 'DIET LIST' : 'DIET LISTS') : (dietTags.length === 1 ? 'DİYET LİSTESİNDE' : 'DİYET LİSTELERİNDE')}</span></button>` : '';
        const portionsHtml = portions.length ? `<div class="food-portion-options">${portions.map(entry => `<button type="button" data-food-portion="${Number(entry.amount)}">${escapeHtml(entry[langKey] || '')} ≈ ${Number(entry.amount)} g</button>`).join('')}</div>` : '';

 
        
        panel.innerHTML = `
            <div class="food-editor-heading glk-orange-divider glk-orange-divider--heading"><div class="ep-title">${escapeHtml(displayedFoodName(refItem) || name)}</div><button type="button" class="food-editor-close" onclick="FoodLibraryManager.closePanel()" aria-label="${english ? 'Close' : 'Kapat'}"><i class="ph-bold ph-x" aria-hidden="true"></i></button></div>
            <div class="editor-panel-inner">
                <button type="button" class="ep-btn ${isLowCal?'ep-style-red':'ep-style-green'}" aria-label="${english ? 'Decrease amount' : 'Miktarı azalt'}" onclick="FoodLibraryManager.changeAmount(-1)"><i class="ph-bold ph-minus" aria-hidden="true"></i></button>
                <div class="ep-center">
                    <div class="ep-dual-grid">
                        <div class="ep-cell"><input class="ep-val-big" type="number" min="0" step="any" inputmode="decimal" aria-label="${english ? 'Food amount' : 'Yiyecek miktarı'}" value="${Number(data.count)}" onchange="FoodLibraryManager.setAmount(this.value)"><span class="ep-val-label">${data.unit}</span></div>
                        <div class="ep-divider"></div>
                        <div class="ep-cell"><span class="ep-val-cal">${calorieLabel}</span><span class="ep-val-cal-label">kcal</span></div>
                    </div>
                </div>
                <button type="button" class="ep-btn ${isLowCal?'ep-style-green':'ep-style-red'}" aria-label="${english ? 'Increase amount' : 'Miktarı artır'}" onclick="FoodLibraryManager.changeAmount(1)"><i class="ph-bold ph-plus" aria-hidden="true"></i></button>
            </div>
            ${this.amountWarning ? `<p class="food-amount-warning" role="status">${english ? 'The entered unit cannot be converted automatically. Please choose an amount in the unit shown.' : 'Yazdığınız birim otomatik çevrilemedi. Lütfen miktarı gösterilen birimde seçin.'}</p>` : ''}
            ${portionsHtml}
            ${refItem ? FoodNutrients.describe(refItem, data.count, english) : ''}
            ${dietHtml}
            <div class="food-editor-actions glk-orange-divider-actions"><div class="food-editor-tools"><button type="button" class="food-editor-delete" onclick="FoodLibraryManager.requestDeleteDefinition()" aria-label="${english ? 'Remove food from list' : 'Yiyeceği listeden kaldır'}" title="${english ? 'Remove food from list' : 'Yiyeceği listeden kaldır'}"><i class="ph-bold ph-trash" aria-hidden="true"></i></button><button type="button" class="food-editor-edit" onclick="FoodLibraryManager.openDefinitionEditor()" aria-label="${english ? 'Edit food' : 'Yiyeceği düzenle'}" title="${english ? 'Edit food' : 'Yiyeceği düzenle'}"><i class="ph-bold ph-pencil-simple" aria-hidden="true"></i></button></div><button type="button" class="ep-ok-btn glk-orange-divider glk-orange-divider--corner-br" onclick="FoodLibraryManager.finishPanel()"><i class="ph-bold ph-check" aria-hidden="true"></i> ${english ? 'DONE' : 'TAMAM'}</button></div>`;
        panel.querySelector('[data-nutrient-info]')?.addEventListener('click', () => FoodNutrients.showInfo(refItem));
        panel.querySelector('.food-editor-diet-marker')?.addEventListener('click', () => this.openFoodListInfo(refItem, dietTags, FOOD_DIET_CODES));
        panel.querySelectorAll('[data-food-portion]').forEach(button => button.addEventListener('click', () => {
            const amount = Number(button.dataset.foodPortion); if (!Number.isFinite(amount) || amount <= 0 || !this.selectedFoods[name]) return;
            this.selectedFoods[name].count = amount; this.updateEditorPanel(); this.renderGrid(''); updateHeaderStats();
        }));
        panel.classList.remove('hidden');
        const dialog = document.getElementById('foodEditorDialog');
        if (dialog && !dialog.open) dialog.showModal();
    },

    finishPanel() {
        if (this.pendingFoodDraft && this.editingItem) {
            const food=this.library.find(item=>item.ad===this.editingItem && item._pendingFood),d=this.pendingFoodDraft;
            const error=document.getElementById('newFoodError');
            try {
                const calories=FoodNutrients.read(d.calories);
                if(!food||calories===null||Number.isNaN(calories))throw new Error('calories');
                const nutrients=FoodNutrients.validate(d.nutrients);
                food.bazKalori=calories;food.nutrients=nutrients;food.nutrientSource=d.source||'user';food.source='user';
                delete food._pendingFood;
                try { this.saveLib(); } catch(e) {food._pendingFood=true;throw e;}
                this.pendingFoodDraft=null;
                try { if(typeof FoodLists!=='undefined'&&!FoodLists.active().includes('__manual__')) FoodLists.setActive('__manual__',true); } catch (e) { console.error('Food list activation:',e); }
                this.closePanel();this.renderGrid('');updateHeaderStats();
                showToast(window.GLKOAITestLanguage?.currentLang==='en'?'Food added.':'Yemek eklendi.','success');return;
            } catch(e) {if(error){error.hidden=false;error.textContent=window.GLKOAITestLanguage?.currentLang==='en'?'Enter valid calories and non-negative nutrition values; sugar cannot exceed carbohydrate.':'Geçerli kalori ve sıfırdan küçük olmayan değerler girin; şeker karbonhidrattan fazla olamaz.';}return;}
        }
        if (!this.quickWaterState) { this.closePanel(); return; }
        const name = this.editingItem, food = this.library.find(item => item.ad === name);
        const selection = this.selectedFoods[name];
        if (!food || !selection || !Number.isFinite(Number(selection.count)) || Number(selection.count) <= 0 || waterCupsFor(name, selection.unit, selection.count) <= 0) {
            showToast(window.GLKOAITestLanguage?.currentLang === 'en' ? 'Choose an amount of water.' : 'Su miktarını seçin.', 'warn'); return;
        }
        const now = new Date();
        let id = now.getTime(); while (DataManager.getItem(id)) id++;
        const form = { dateStr: `${String(now.getDate()).padStart(2, '0')}.${String(now.getMonth()+1).padStart(2, '0')}.${now.getFullYear()}`, time: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`, timestamp: now.getTime(), diets: [`${name} (${Number(selection.count)} ${selection.unit})`], nutritionSnapshots: [FoodNutrients.snapshot(food, selection.count)] };
        const previous = DataManager.getAll().slice();
        try { DataManager.addOrUpdate(buildIndependentEntry('nutrition', form, {}, id)); }
        catch (_) { DataManager._data = previous; showToast(window.GLKOAITestLanguage?.currentLang === 'en' ? 'Could not save.' : 'Kaydedilemedi.', 'error'); return; }
        this.closePanel();
        try { renderList(); updateHeaderStats(); updateHeaderDots(); updateSaveButtonVisibility(); } catch (error) { console.error('Water display refresh failed:', error); }
        showToast(window.GLKOAITestLanguage?.currentLang === 'en' ? 'Saved.' : 'Kaydedildi.', 'success');
    },
    openQuickWater() {
        if (this.quickWaterState) return;
        if (document.body.classList.contains('edit-mode-active')) { showToast(window.GLKOAITestLanguage?.currentLang === 'en' ? 'Finish editing the record first.' : 'Önce kayıt düzenlemeyi tamamlayın.', 'warn'); return; }
        let food = this.library.find(item => !item.foodListArchived && (item.foodIsWater === true || ['su', 'water'].includes(String(item.ad || '').trim().toLocaleLowerCase('tr'))) && ['ml', 'bardak', 'glass'].includes(String(item.birim || '').trim().toLocaleLowerCase('tr')));
        if (!food) {
            let key = 'Su', suffix = 0;
            while (this.library.some(item => String(item.ad || '').toLocaleLowerCase('tr') === key.toLocaleLowerCase('tr'))) key = `Su · hızlı ${++suffix}`;
            food = { ad: key, foodLocalName: 'Su', birim: 'ml', bazKalori: 0, foodIsWater: true, calorieMethod: 'user' };
            try { localStorage.setItem('customFoodLibrary', JSON.stringify([food, ...this.library])); }
            catch (_) { showToast(window.GLKOAITestLanguage?.currentLang === 'en' ? 'Could not open water.' : 'Su açılamadı.', 'error'); return; }
            this.library.unshift(food);
        }
        const dialog = document.getElementById('foodEditorDialog');
        if (!dialog) return;
        this.quickWaterState = { selectedFoods: this.selectedFoods, parent: dialog.parentNode, next: dialog.nextSibling };
        this.selectedFoods = {};
        document.body.appendChild(dialog);
        this.editingItem = null;
        this.startEditing(food.ad, food.birim, food.bazKalori);
    },
    closePanel() {
        if(this.pendingFoodDraft){const pending=this.library.find(x=>x._pendingFood);if(pending){delete this.selectedFoods[pending.ad];this.library=this.library.filter(x=>x!==pending);}this.pendingFoodDraft=null;}
        const quick = this.quickWaterState;
        this.quickWaterState = null;
        if (quick) this.selectedFoods = quick.selectedFoods;
        this.editingItem = null;
        this.amountEditInitial = null;
        this.amountWarning = false;
        document.getElementById('foodEditorPanel').classList.add('hidden');
        const dialog = document.getElementById('foodEditorDialog');
        if (dialog?.open) dialog.close();
        if (quick && dialog && quick.parent) quick.parent.insertBefore(dialog, quick.next && quick.next.parentNode === quick.parent ? quick.next : null);
        this.renderGrid('');
        updateHeaderStats(); 
    },

    renderGrid(filter = '') {
        const container = document.getElementById('foodGridContainer');
        if(!container) return;
        container.innerHTML = '';
        const parsedFilter = SmartParser.parse(filter);
        const lowerFilter = (parsedFilter?.amountSpecified && parsedFilter.name ? parsedFilter.name : filter).toLocaleLowerCase('tr').trim();
        const activeFoodLists = typeof FoodLists === 'undefined' ? null : FoodLists.active();
        let displayList = [];
        if (lowerFilter.length === 0) { displayList = this.library.filter(item => typeof FoodLists === 'undefined' || FoodLists.visible(item, activeFoodLists)); } 
        else {
            const localMatches = this.library.filter(item => (typeof FoodLists === 'undefined' || FoodLists.visible(item, activeFoodLists)) && [item.ad, item.foodLocalName, item.foodCatalogNames?.tr, item.foodCatalogNames?.en, displayedFoodName(item)].some(value => typeof value === 'string' && value.toLocaleLowerCase('tr').includes(lowerFilter)));
            displayList = [...localMatches];
            if (typeof YEMEK_VERITABANI !== 'undefined' && YEMEK_VERITABANI.kokler && (typeof FoodLists === 'undefined' || activeFoodLists.includes('__database__'))) {
                const existingNames = new Set(displayList.map(i => i.ad.toLocaleLowerCase('tr')));
                YEMEK_VERITABANI.kokler.forEach(root => {
                    if (root.anahtarKelimeler.some(kw => kw.toLocaleLowerCase('tr').includes(lowerFilter))) {
                        const standardName = root.anahtarKelimeler[0];
                        if (!existingNames.has(standardName.toLocaleLowerCase('tr'))) {
                            const parsedData = SmartParser.parse(standardName);
                            displayList.push({ ad: standardName, birim: parsedData ? parsedData.unit : 'Porsiyon', bazKalori: root.bazKalori, isDbSuggestion: true });
                            existingNames.add(standardName.toLocaleLowerCase('tr'));
                        }
                    }
                });
            }
        }

        displayList.sort((a, b) => (this.selectedFoods[b.ad]?.count || 0) - (this.selectedFoods[a.ad]?.count || 0) || (Number(b.freq) || 0) - (Number(a.freq) || 0) || Number(Boolean(b.cuisineCategory)) - Number(Boolean(a.cuisineCategory)));
        let grandTotal = 0, waterTotal = 0, unknownSelectedCalories = 0;
        const selectedNames = [];
        Object.keys(this.selectedFoods).forEach(fname => {
            const sel = this.selectedFoods[fname];
            if (sel.count > 0) {
            selectedNames.push(fname);
                // [REAKTİF] Su kontrolü burada
                waterTotal += waterCupsFor(fname, sel.unit, sel.count);
                
                const ref = this.library.find(i => i.ad === fname) || (this.findInGlobalDB(fname)?.item);
                const cal = foodCalories(ref?.bazKalori, sel.unit, sel.count);
                if (cal === null) unknownSelectedCalories++; else grandTotal += cal;
            }
        });

        const totalWrapper = document.getElementById('liveTotalWrapper');
        const labelEl = document.getElementById('totalLabel');
        if (labelEl) labelEl.innerHTML = '';
        if (totalWrapper) {
            if (selectedNames.length > 0) { 
                totalWrapper.classList.remove('hidden'); totalWrapper.classList.add('flex');
                let displayHTML = `<span class="text-base font-black tabular-nums block leading-none">≈ ${Math.round(grandTotal)}</span><span class="text-[8px] font-bold opacity-70 block mt-0.5">kcal</span>`;
                if (waterTotal > 0) {
                     const currentMl = Math.round(waterTotal * 250);
                     displayHTML += `<div class="w-full h-[1px] bg-white/20 my-1"></div><span class="text-sm font-black tabular-nums block leading-none text-cyan-300">${currentMl}</span><span class="text-[8px] font-bold opacity-70 block mt-0.5 text-cyan-200">ml ${window.GLKOAITestLanguage?.currentLang === 'en' ? 'Water' : 'Su'}</span>`;
                }
                if (unknownSelectedCalories > 0) displayHTML += `<span class="food-calorie-unknown">${window.GLKOAITestLanguage?.currentLang === 'en' ? 'Some calories unknown' : 'Eksik kalori bilgisi'}</span>`;
                document.getElementById('liveTotalValue').innerHTML = displayHTML;
                if (labelEl && selectedNames.length > 0) {
                    const fragment = document.createDocumentFragment();
                    selectedNames.forEach(name => {
                        const row = document.createElement('div');
                        row.className = 'selected-food-row';

                        const removeBtn = document.createElement('button');
                        removeBtn.type = 'button';
                        removeBtn.className = 'selected-food-remove';
                        removeBtn.innerHTML = '<i class="ph-bold ph-x" aria-hidden="true"></i>';
                        const removeText = window.GLKOAITestLanguage?.currentLang === 'en' ? 'Remove from selection' : 'Seçimden çıkar';
                        removeBtn.setAttribute('aria-label', removeText); removeBtn.title = removeText;
                        removeBtn.addEventListener('click', (ev) => {
                            ev.preventDefault();
                            ev.stopPropagation();
                            this.removeSelection(name);
                        });

                        const nameSpan = document.createElement('span');
                        nameSpan.className = 'selected-food-name';
                        nameSpan.textContent = displayedFoodName(this.library.find(item => item.ad === name)) || name;

                        row.appendChild(removeBtn);
                        row.appendChild(nameSpan);
                        fragment.appendChild(row);
                    });
                    labelEl.appendChild(fragment);
                }
            } else { totalWrapper.classList.add('hidden'); totalWrapper.classList.remove('flex'); }
        }

        const emptyMsg = document.getElementById('emptyStateMsg');
        const addContainer = document.getElementById('addFoodContainer');
        const noMatches = displayList.length === 0;
        const showInlineAdd = Boolean(lowerFilter && noMatches);
        if (addContainer) {
            addContainer.hidden = !showInlineAdd;
            const searchWrap = addContainer.closest('.search-box-wrapper');
            if (searchWrap) searchWrap.classList.toggle('has-conditional-add', showInlineAdd);
        }
        if (emptyMsg) {
            emptyMsg.className = noMatches ? 'block text-center text-slate-500 text-xs py-4' : 'hidden';
            emptyMsg.dataset.testTr = lowerFilter ? 'Yiyecek bulunamadı. İsterseniz yemek ekleyebilirsiniz.' : 'Liste boş. Arayabilir veya liste seçebilirsiniz.';
            emptyMsg.dataset.testEn = lowerFilter ? 'No food found. You can add it.' : 'The list is empty. Search or choose a list.';
            emptyMsg.textContent = window.GLKOAITestLanguage?.currentLang === 'en' ? emptyMsg.dataset.testEn : emptyMsg.dataset.testTr;
        }

        displayList.forEach(item => {
            const btn = document.createElement('div');
            let pressTimer;
            let isLongPress = false; 

            const startPress = (e) => {
                if (e.button !== 0 && e.type === 'mousedown') return; 
                isLongPress = false;
                btn.style.transform = "scale(0.95)"; 
                
                pressTimer = setTimeout(() => {
                    isLongPress = true; 
                    if (navigator.vibrate) navigator.vibrate(50); 
                    if(this.library.find(l => l.ad === item.ad)) {
                        this.startEditing(item.ad, item.birim, item.bazKalori);
                    }
                    btn.style.transform = "scale(1)";
                }, 800);
            };

            const endPress = (e) => {
                clearTimeout(pressTimer);
                btn.style.transform = "scale(1)";
                
                if (!isLongPress && e.type !== 'pointercancel' && e.type !== 'mouseleave') {
                    const typed = SmartParser.parse(document.getElementById('foodSearchInput')?.value || '');
                    if (typed?.invalidAmount) { showToast(window.GLKOAITestLanguage?.currentLang === 'en' ? 'Enter an amount greater than zero.' : 'Sıfırdan büyük bir miktar girin.', 'warn'); return; }
                    this.startEditing(item.ad, item.birim, item.bazKalori, typed);
                }
            };
            
            btn.addEventListener('pointerdown', startPress);
            btn.addEventListener('pointerup', endPress);
            btn.addEventListener('pointerleave', () => { clearTimeout(pressTimer); btn.style.transform = "scale(1)"; });

            const count = this.selectedFoods[item.ad]?.count || 0;
            const isEditing = (this.editingItem === item.ad);
            let calDisplay = (item.bazKalori !== undefined && item.bazKalori !== null) ? `≈ ${item.bazKalori} kcal${isFoodMetricUnit(item.birim) ? (String(item.birim).toLocaleLowerCase('tr') === 'ml' ? ' / 100 ml' : ' / 100 g') : ''}` : (window.GLKOAITestLanguage?.currentLang === 'en' ? 'Calories unknown' : 'Kalori bilinmiyor');
            if(count > 0) {
                let tCal = foodCalories(item.bazKalori, item.birim, count);
                calDisplay = tCal === null ? (window.GLKOAITestLanguage?.currentLang === 'en' ? 'Calories unknown' : 'Kalori bilinmiyor') : `(≈ ${Math.round(tCal)} kcal)`;
            }
            const band = this.resolveCalorieBand(item.bazKalori);
            const highlight = this.aiHighlights[item.ad] || null;
            let groupKey = item.aiGroup || (highlight && highlight.group) || null;
            const groupStyle = groupKey ? this._resolveGroupStyle(groupKey) : null;
            let accentColor = (highlight && highlight.border) || (groupStyle && groupStyle.border) || null;
            let haloColor = (highlight && highlight.halo) || (groupStyle && groupStyle.halo) || accentColor;
            const highlightOnly = !!highlight && !groupKey;
            const datasetGroup = groupKey || (highlightOnly ? 'ai-highlight' : null);
            const resolvedAccent = accentColor || 'rgba(148, 163, 184, 0.55)';
            const resolvedHalo = haloColor || resolvedAccent;
            const labelText = datasetGroup ? ((groupStyle && groupStyle.label) || (highlight && highlight.label) || (datasetGroup === 'ai-highlight' ? 'AI' : '')) : '';
            let chipHtml = '';
            const classes = ['food-item-btn'];
            if (highlight) classes.push('ai-food');
            if (count > 0) classes.push('selected');
            if (isEditing) classes.push('border-indigo-500', 'ring-2', 'ring-indigo-500/50');
            btn.className = classes.join(' ');
            const nameClass = count > 0 ? 'font-bold text-white' : 'text-white';
            const subClass = count > 0 ? 'text-red-300 font-bold' : 'text-red-400 opacity-80';
            if (datasetGroup && labelText) {
                btn.style.setProperty('--ai-chip-color', resolvedAccent);
                btn.style.setProperty('--ai-chip-bg', resolvedHalo);
                chipHtml = `<span class="ai-group-chip">${escapeHtml(labelText)}</span>`;
            } else {
                btn.style.removeProperty('--ai-chip-color');
                btn.style.removeProperty('--ai-chip-bg');
            }
            const dietCodes = { ...FOOD_DIET_CODES, turkey:'TR',uk:'GB',germany:'DE',france:'FR',italy:'IT',india:'IN',mexico:'MX',japan:'JP',china:'CN',thailand:'TH' };
            const dietTags = (Array.isArray(item.foodListTags) ? item.foodListTags : []).filter(tag => dietCodes[tag]);
            const activeTags = typeof FoodLists !== 'undefined' ? FoodLists.active() : dietTags;
            const dietMarkers = dietTags.filter(tag => activeTags.includes(tag)).map(tag => dietCodes[tag]);
            const dietHtml = dietMarkers.length ? `<button type="button" class="food-diet-marker" aria-label="${window.GLKOAITestLanguage?.currentLang === 'en' ? 'Show food lists' : 'Yiyeceğin listelerini göster'}">${dietMarkers.join(' · ')}</button>` : '';
            const avoidMatches=typeof foodAvoidanceMatches==='function'?foodAvoidanceMatches(item,DataManager.getProfile().clinicalWizard?.topics?.nutritionPreferences?.answers?.avoid):[];
            const avoidHtml=avoidMatches.length?`<button type="button" class="food-avoid-badge" aria-label="${escapeHtml((window.GLKOAITestLanguage?.currentLang==='en'?'Matches a food you avoid: ':'Kaçınma tercihinle eşleşiyor: ')+avoidMatches.map(v=>window.ProfilePage?.profileChoiceLabel(v)||String(v).replace(/^custom:/,'')).join(', '))}"><i class="ph-fill ph-prohibit" aria-hidden="true"></i></button>`:'';
            btn.innerHTML = `${chipHtml}${dietHtml}${avoidHtml}<div class="flex flex-col items-center justify-center leading-tight w-full px-1 pointer-events-none select-none"><span class="text-center text-[11px] leading-tight break-words w-full ${nameClass}">${escapeHtml(displayedFoodName(item))}</span><span class="text-[9px] ${subClass} mt-0.5">${calDisplay}</span></div>`;
            const avoidBadge=btn.querySelector('.food-avoid-badge');
            if(avoidBadge){for(const type of ['pointerdown','pointerup','pointercancel'])avoidBadge.addEventListener(type,event=>event.stopPropagation());avoidBadge.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();const dialog=document.getElementById('foodListInfoDialog');if(!dialog)return;document.getElementById('foodListInfoTitle').textContent=displayedFoodName(item);const caption=dialog.querySelector('.food-list-info-caption');if(caption)caption.hidden=true;const list=document.getElementById('foodListInfoItems');list.replaceChildren();for(const match of avoidMatches){const row=document.createElement('li');row.textContent='⊘ '+(window.ProfilePage?.profileChoiceLabel(match)||String(match).replace(/^custom:/,''));list.appendChild(row);}if(!dialog.open)dialog.showModal();});}
            const marker = btn.querySelector('.food-diet-marker');
            if (marker) {
                for (const type of ['pointerdown','pointerup','pointercancel']) marker.addEventListener(type, event => event.stopPropagation());
                marker.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); this.openFoodListInfo(item,dietTags,dietCodes); });
            }
            btn.dataset.calorieBand = band.key;
            btn.style.removeProperty('background');
            btn.style.removeProperty('background-color');
            btn.style.removeProperty('border-color');
            btn.style.removeProperty('box-shadow');

            let shadowBase = 'rgba(99, 72, 95, 0.24)';
            let shadowAccent = 'rgba(99, 72, 95, 0.36)';
            if (band.key === 'sub100') {
                shadowBase = 'rgba(64, 96, 109, 0.26)';
                shadowAccent = 'rgba(64, 96, 109, 0.36)';
            } else if (band.key === 'sub200') {
                shadowBase = 'rgba(99, 95, 71, 0.26)';
                shadowAccent = 'rgba(99, 95, 71, 0.36)';
            } else if (band.key === 'none') {
                shadowBase = 'rgba(148, 163, 184, 0.2)';
                shadowAccent = 'rgba(148, 163, 184, 0.3)';
            }

            let boxShadow = `0 6px 16px ${shadowBase}`;
            if (count > 0) boxShadow += `, 0 0 14px ${shadowAccent}`;

            if (datasetGroup) {
                btn.dataset.aiGroup = datasetGroup;
            } else {
                delete btn.dataset.aiGroup;
                btn.style.removeProperty('--ai-chip-color');
                btn.style.removeProperty('--ai-chip-bg');
            }

            if(/^#[0-9a-f]{6}$/i.test(item.cuisineColor||''))btn.style.borderColor=item.cuisineColor;
            btn.style.boxShadow = boxShadow;
            if(count > 0) { const badge = document.createElement('span'); badge.className = 'food-badge'; badge.textContent = parseFloat(count.toFixed(1)); btn.appendChild(badge); }
            container.appendChild(btn);
        });
        this.renderAiLegend();
        updateSaveButtonVisibility();
    },

    openFoodListInfo(item,tags,codes) {
        const dialog=document.getElementById('foodListInfoDialog'), title=document.getElementById('foodListInfoTitle'), list=document.getElementById('foodListInfoItems');
        if(!dialog||!title||!list)return;
        const english=window.GLKOAITestLanguage?.currentLang==='en';
        title.textContent=displayedFoodName(item)||item.ad;
        const caption=dialog.querySelector('.food-list-info-caption');if(caption)caption.hidden=false;
        list.replaceChildren();
        const catalogs=typeof FoodLists!=='undefined'?FoodLists.allCatalogs():[];
        tags.forEach(tag=>{const entry=catalogs.find(x=>x.id===tag);const row=document.createElement('li'),code=document.createElement('strong'),label=document.createElement('span');code.textContent=codes[tag]||tag;label.textContent=entry?(entry[english?'en':'tr']||entry.tr):tag;row.append(code,label);list.appendChild(row);});
        if(!dialog.open)dialog.showModal();
    },

    renderAiLegend() {
        const legendEl = document.getElementById('aiGroupLegend');
        if (!legendEl) return;
        const loaded = typeof FoodLists !== 'undefined' ? FoodLists.loadedLegend() : [];
        const entries = [...loaded];
        const used = new Set(entries.map(entry => String(entry.code).toUpperCase()));
        this.library.filter(item => !item.foodListArchived).forEach(item => {
            const highlight = this.aiHighlights[item.ad];
            const groupKey = item.aiGroup || highlight?.group;
            if (!groupKey || groupKey === 'ai-highlight') return;
            const style = this._resolveGroupStyle(groupKey), meta = this.aiGroupMeta[groupKey] || {};
            const code = highlight?.label || meta.code || style?.label || this._normalizeGroupCode(groupKey);
            if (used.has(String(code).toUpperCase())) return;
            used.add(String(code).toUpperCase());
            entries.push({ id: groupKey, aiGroup: true, code, label: highlight?.legend || meta.label || style?.legend || this._humanizeGroupLabel(groupKey) });
        });
        legendEl.replaceChildren();
        legendEl.classList.toggle('hidden', !entries.length);
        if (!entries.length) return;
        const button = document.createElement('button'); button.type = 'button'; button.className = 'loaded-food-lists-indicator';
        button.setAttribute('aria-label', window.GLKOAITestLanguage?.currentLang === 'en' ? 'Show loaded diets and cuisines' : 'Yüklü diyet ve mutfakları göster');
        button.setAttribute('aria-haspopup', 'dialog');
        entries.forEach(entry => {
            const code = document.createElement('span'); code.className = 'loaded-food-list-code'; code.textContent = entry.code;
            code.style.color = entry.color || '#fdba74';
            const enabled = entry.aiGroup ? FoodLists.groupActive(entry.id) : FoodLists.active().includes(entry.id);
            code.classList.toggle('is-inactive', !enabled); code.title = entry.label + (enabled ? ' · Aktif' : ' · Pasif');
            button.appendChild(code);
        });
        const icon = document.createElement('i'); icon.className = 'ph-bold ph-info'; icon.setAttribute('aria-hidden','true'); button.appendChild(icon);
        button.addEventListener('click', () => {
            const dialog = document.getElementById('foodListInfoDialog'), list = document.getElementById('foodListInfoItems');
            document.getElementById('foodListInfoTitle').textContent = window.GLKOAITestLanguage?.currentLang === 'en' ? 'Loaded diets and cuisines' : 'Yüklü diyet ve mutfaklar';
            const caption = dialog.querySelector('.food-list-info-caption'); if (caption) caption.hidden = true;
            list.replaceChildren();
            entries.forEach(entry => {
                const row = document.createElement('li'); row.className = 'loaded-food-list-row';
                const choice = document.createElement('label'); choice.className = 'loaded-food-list-choice';
                const input = document.createElement('input'); input.type = 'checkbox';
                const isActive = () => entry.aiGroup ? FoodLists.groupActive(entry.id) : FoodLists.active().includes(entry.id);
                input.checked = isActive();
                const code = document.createElement('strong'), name = document.createElement('span'), state = document.createElement('small');
                code.textContent = entry.code; name.textContent = entry.label; state.className = 'loaded-food-list-state';
                const paint = () => { input.checked = isActive(); row.classList.toggle('is-inactive', !input.checked); state.textContent = window.GLKOAITestLanguage?.currentLang === 'en' ? (input.checked ? 'Active' : 'Inactive') : (input.checked ? 'Aktif' : 'Pasif'); };
                input.addEventListener('change', () => { if (entry.aiGroup) FoodLists.setGroupActive(entry.id, input.checked); else FoodLists.setActive(entry.id, input.checked); paint(); });
                choice.append(input, code, name, state); row.appendChild(choice); list.appendChild(row); paint();
            });
            if (!dialog.open) dialog.showModal();
        });
        legendEl.appendChild(button);
    },

    addFromSearch() {
        const input = document.getElementById('foodSearchInput');
        const val = input.value.trim();
        if (this.searchTimer) { clearTimeout(this.searchTimer); this.searchTimer = null; }
        
        if(!val) {
            // Boşsa input'a odaklan ve uyarı göster
            input.focus();
            showToast('Lütfen bir yemek adı girin', 'warn');
            return;
        }
        
        const parsed = SmartParser.parse(val);
        if (!parsed?.name || parsed.invalidAmount) { showToast(window.GLKOAITestLanguage?.currentLang === 'en' ? 'Enter a food name and an amount greater than zero.' : 'Yemek adı ve sıfırdan büyük bir miktar girin.', 'warn'); return; }
        const key = parsed.name.toLocaleLowerCase('tr');
        let item = this.library.find(i => !i.foodListArchived && [i.ad, i.foodLocalName, i.foodCatalogNames?.tr, i.foodCatalogNames?.en].some(name => typeof name === 'string' && name.toLocaleLowerCase('tr') === key));
        
        if(!item) {
            let foundCal = null;
            const result = this.findInGlobalDB(parsed.name);
            if (result?.type === 'exact' && (SmartParser.normalizeUnit(SmartParser.parse(result.item.anahtarKelimeler?.[0] || parsed.name)?.unit) === SmartParser.normalizeUnit(parsed.unit))) foundCal = result.item.bazKalori;
            
            let storageName = parsed.name;
            let suffix = 0;
            while (this.library.some(i => String(i.ad || '').toLocaleLowerCase('tr') === storageName.toLocaleLowerCase('tr'))) storageName = `${parsed.name} · v${Date.now()}-${++suffix}`;
            item = {
                ad: storageName,
                foodLocalName: parsed.name,
                birim: parsed.unit,
                katsayi: parsed.katsayi,
                freq: 1,
                bazKalori: foundCal
            };
            item._pendingFood=true;
            this.pendingFoodDraft={calories:foundCal===null?'':String(foundCal),nutrients:{protein:'',carbohydrate:'',sugar:'',fat:'',salt:''},aiOpen:false,aiService:'gemini',reply:'',source:'user'};
            this.library.unshift(item);
            input.value='';
            const ac=document.getElementById('addFoodContainer');if(ac){ac.hidden=true;ac.closest('.search-box-wrapper')?.classList.remove('has-conditional-add');}
            this.startEditing(item.ad,item.birim,item.bazKalori,parsed);return;
        }
        
        this.saveLib();
        // Input'u temizle ve odaklan
        input.value = '';
        const ac=document.getElementById('addFoodContainer');if(ac){ac.hidden=true;ac.closest('.search-box-wrapper')?.classList.remove('has-conditional-add');}
        this.startEditing(item.ad, item.birim, item.bazKalori, parsed);
        
        // Başarı mesajı göster
        showToast(`"${parsed.name}" eklendi`, 'success');
    },
    
    handleSearchFocus() {
        const input = document.getElementById('foodSearchInput');
        if (this.searchTimer) { clearTimeout(this.searchTimer); this.searchTimer = null; }
        this.renderGrid(input ? input.value : '');
    },
    handleSearch(query) {
        if (this.searchTimer) clearTimeout(this.searchTimer);
        if (!String(query || '').trim()) { this.renderGrid(''); return; }
        this.searchTimer = setTimeout(() => this.renderGrid(query), 120);
    },
    _normalizeJsonSnippet(rawTxt) {
        if (!rawTxt) return '';
        let txt = rawTxt.trim();
        if (!txt) return '';
        // strip optional code fences and smart quotes the AI might include
        txt = txt.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();
        txt = txt.replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'");
        txt = txt.replace(/\u00a0/g, ' ');
        return txt;
    },
    _deriveJsonCandidates(baseTxt) {
        const candidates = new Set();
        if (!baseTxt) return candidates;
        const pushCandidate = val => { if (val && !candidates.has(val)) candidates.add(val); };
        pushCandidate(baseTxt);
        const withoutTrailingCommas = baseTxt.replace(/,\s*([}\]])/g, '$1');
        pushCandidate(withoutTrailingCommas);
        if (!baseTxt.includes('"') && baseTxt.includes("'")) {
            const swappedQuotes = withoutTrailingCommas.replace(/'([^'\\]*(?:\\.[^'\\]*)*)'/g, (match, inner) => `"${inner.replace(/"/g, '\\"')}"`);
            pushCandidate(swappedQuotes);
        }
        const arrayStart = baseTxt.indexOf('[');
        const arrayEnd = baseTxt.lastIndexOf(']');
        if (arrayStart !== -1 && arrayEnd > arrayStart) {
            pushCandidate(baseTxt.slice(arrayStart, arrayEnd + 1));
        }
        const objectStart = baseTxt.indexOf('{');
        const objectEnd = baseTxt.lastIndexOf('}');
        if (objectStart !== -1 && objectEnd > objectStart) {
            pushCandidate(baseTxt.slice(objectStart, objectEnd + 1));
        }
        return candidates;
    },
    _parseImportedJson(rawTxt) {
        const base = this._normalizeJsonSnippet(rawTxt);
        const candidates = Array.from(this._deriveJsonCandidates(base));
        for (const candidate of candidates) {
            try {
                return JSON.parse(candidate);
            } catch (err) { /* try next candidate */ }
        }
        return null;
    },
    _normalizeEnglishFood(item) {
        if (!item || typeof item !== 'object' || Array.isArray(item)) return item;
        // Existing Turkish-format entries retain their prior behavior.
        if (item.ad) { const nutrients=FoodNutrients.validate(item.nutrients||{}); const calories=FoodNutrients.read(item.bazKalori); if(calories===null||Number.isNaN(calories))throw new Error('INVALID_ENGLISH_FOOD'); return {...item,bazKalori:calories,nutrients}; }
        const hasEnglishKeys = ['name', 'unit', 'step', 'baseCalories'].some(key => Object.prototype.hasOwnProperty.call(item, key));
        if (!hasEnglishKeys) return item;
        const units = { g: 'gr', gr: 'gr', gram: 'gr', grams: 'gr', ml: 'ml', milliliter: 'ml', milliliters: 'ml', millilitre: 'ml', millilitres: 'ml', piece: 'Adet', glass: 'Bardak', serving: 'Porsiyon', portion: 'Porsiyon', slice: 'Dilim', bowl: 'Kase' };
        const name = typeof item.name === 'string' ? item.name.trim() : '';
        const unit = typeof item.unit === 'string' ? units[item.unit.trim().toLowerCase()] : null;
        const step = item.step;
        const calories = item.baseCalories;
        if (!name || !unit || typeof step !== 'number' || !Number.isFinite(step) || step <= 0 || typeof calories !== 'number' || !Number.isFinite(calories) || calories < 0) {
            throw new Error('INVALID_ENGLISH_FOOD');
        }
        return { ad: name, birim: unit, katsayi: step, bazKalori: calories, nutrients:FoodNutrients.validate(item.nutrients||{}) };
    },
    setImportStatus(tr, en, kind = 'info') {
        const status = document.getElementById('foodImportStatus');
        if (!status) return;
        status.textContent = window.GLKOAITestLanguage?.currentLang === 'en' ? en : tr;
        status.dataset.kind = kind;
        status.hidden = !status.textContent;
    },
    previewImport() {
        const area = document.getElementById('jsonImportArea');
        const value = area?.value?.trim() || '';
        if (!value) { this.setImportStatus('', ''); return; }
        const parsed = this._parseImportedJson(value);
        const groups = parsed && this._extractJsonGroups(parsed);
        if (!Array.isArray(groups) || !groups.length) {
            this.setImportStatus('Liste henüz okunamadı. Yanıtın tamamını kopyaladığınızı kontrol edin.', 'The list could not be read yet. Check that you copied the entire response.', 'warn');
            return;
        }
        const items = groups.flatMap(group => group.items || []);
        const count = items.filter(item => item && typeof (item.ad || item.name) === 'string' && (item.ad || item.name).trim()).length;
        if (!count || count !== items.length) {
            this.setImportStatus('Bazı yemeklerin adı okunamadı. Yapay zekâ yanıtını kontrol edin.', 'Some food names could not be read. Check the AI response.', 'warn');
            return;
        }
        this.setImportStatus(`${count} yemek bulundu. Listeye ekleyebilirsiniz.`, `${count} foods found. You can add the list.`, 'ready');
    },
    async pasteImport() {
        const area = document.getElementById('jsonImportArea');
        if (!area) return;
        if (area.value.trim()) {
            this.setImportStatus('Kutuda metin var. Değiştirmek için önce metni silin.', 'The box already contains text. Clear it before replacing it.', 'warn');
            area.focus();
            return;
        }
        try {
            if (!navigator.clipboard?.readText) throw new Error('clipboard unavailable');
            const value = await navigator.clipboard.readText();
            if (!value.trim()) throw new Error('clipboard empty');
            if (area.value.trim()) {
                this.setImportStatus('Kutuda metin var. Değiştirmek için önce metni silin.', 'The box already contains text. Clear it before replacing it.', 'warn');
                return;
            }
            area.value = value;
            this.previewImport();
        } catch (_) {
            this.setImportStatus('Panoya erişilemedi. Kutuyu seçip Ctrl+V ile veya basılı tutarak yapıştırın.', 'Clipboard unavailable. Select the box and paste with Ctrl+V or touch and hold.', 'warn');
            area.focus();
        }
    },
    importJSON() {
        const area = document.getElementById('jsonImportArea');
        const txt = area ? area.value : '';
        try {
            const parsed = this._parseImportedJson(txt);
            if (!parsed) throw new Error('Invalid JSON');
            const groupEntries = this._extractJsonGroups(parsed);
            if (!Array.isArray(groupEntries) || groupEntries.length === 0) throw new Error('Invalid payload');
            // Validate all new-format items before changing library or highlight data.
            groupEntries.forEach(group => { group.items = group.items.map(item => this._normalizeEnglishFood(item)); });
            let addedCount = 0;
            let updatedCount = 0;
            const importedFoods = new Set();
            let highlightChanged = false;
            let metaChanged = false;
            groupEntries.forEach(({ key, items, meta }) => {
                if (!Array.isArray(items)) return;
                const normalizedKey = key === 'default' ? null : (this._slugifyGroupKey(key) || key);
                const style = normalizedKey ? this._resolveGroupStyle(normalizedKey) : null;
                const resolvedGroupKey = style ? style.key : normalizedKey;
                const metaInfo = meta || {};
                const groupCode = metaInfo.code || (style && style.label) || (resolvedGroupKey ? this._normalizeGroupCode(resolvedGroupKey) : 'AI');
                const groupLegend = metaInfo.label || (style && style.legend) || (resolvedGroupKey ? this._humanizeGroupLabel(resolvedGroupKey) : 'Yapay Zekâ');

                items.forEach(i => {
                    if (!i || !i.ad) return;
                    const originalName = String(i.ad).trim();
                    if (!originalName) return;
                    const normalizeName = name => String(name || '').trim().toLocaleLowerCase('tr');
                    // Imported portions can differ from an existing catalog food with the same name.
                    // Reuse only an item from the same imported list; keep the catalog and its history intact.
                    const existing = this.library.find(l => !l.foodHistorySnapshot && l.source === 'json' && (l.aiGroup || null) === resolvedGroupKey && normalizeName(l.foodOriginalName || l.foodLocalName || l.ad) === normalizeName(originalName));

                    let storageName = originalName;
                    let suffix = 1;
                    while (!existing && this.library.some(l => normalizeName(l.ad) === normalizeName(storageName))) {
                        storageName = `${originalName} · ${resolvedGroupKey || 'json'}${suffix > 1 ? ` ${suffix}` : ''}`;
                        suffix++;
                    }

                    const newItem = {
                        ad: storageName,
                        foodLocalName: originalName,
                        foodOriginalName: originalName,
                        birim: i.birim || 'Porsiyon',
                        bazKalori: i.bazKalori === null || i.bazKalori === undefined || i.bazKalori === '' || !Number.isFinite(Number(i.bazKalori)) ? null : Number(i.bazKalori),
                        katsayi: i.katsayi || 1,
                        freq: 0,
                        source: 'json', nutrients: FoodNutrients.validate(i.nutrients || {}), nutrientSource: i.nutrientSource || 'ai_estimate'
                    };

                    if (resolvedGroupKey) {
                        newItem.aiGroup = resolvedGroupKey;
                        const existingMeta = this.aiGroupMeta[resolvedGroupKey] || {};
                        if (!existingMeta.code || existingMeta.code !== groupCode || existingMeta.label !== groupLegend) {
                            this.aiGroupMeta[resolvedGroupKey] = { code: groupCode, label: groupLegend };
                            metaChanged = true;
                        }
                    }

                    let highlightCache = null;
                    const getHighlight = () => {
                        if (highlightCache) return highlightCache;
                        if (style) {
                            highlightCache = this._wrapHighlight(style, style.key, style.badge, groupCode, groupLegend);
                            return highlightCache;
                        }
                        if (existing && this.aiHighlights[existing.ad]) {
                            const prev = { ...this.aiHighlights[existing.ad] };
                            prev.group = resolvedGroupKey || prev.group || null;
                            prev.label = groupCode;
                            prev.legend = groupLegend;
                            highlightCache = prev;
                            return highlightCache;
                        }
                        highlightCache = this._wrapHighlight(this.nextAiColor(), resolvedGroupKey, null, groupCode, groupLegend);
                        return highlightCache;
                    };

                    if (existing) {
                        importedFoods.add(existing.ad);
                        let changed = false;
                        const incoming=FoodNutrients.validate(i.nutrients||{});
                        if (!existing.nutrients) existing.nutrients={};
                        if (existing.nutrientSource !== 'user' && existing.nutrientSource !== 'user_modified_ai') {
                            for(const key of FoodNutrients.keys) if((existing.nutrients[key]===null||existing.nutrients[key]===undefined)&&incoming[key]!==null){existing.nutrients[key]=incoming[key];changed=true;}
                            if(changed&&!existing.nutrientSource)existing.nutrientSource=i.nutrientSource||'ai_estimate';
                        }
                        if (existing.foodListArchived) { existing.foodListArchived = false; changed = true; }
                        if (resolvedGroupKey && existing.aiGroup !== resolvedGroupKey) {
                            existing.aiGroup = resolvedGroupKey;
                            changed = true;
                        }
                        const nextHighlight = getHighlight();
                        if (nextHighlight) {
                            const prevHighlight = this.aiHighlights[existing.ad];
                            const serializedPrev = prevHighlight ? JSON.stringify(prevHighlight) : '';
                            const serializedNext = JSON.stringify(nextHighlight);
                            if (serializedPrev !== serializedNext) {
                                this.aiHighlights[existing.ad] = nextHighlight;
                                highlightChanged = true;
                                changed = true;
                            }
                        }
                        if (changed) updatedCount++;
                        return;
                    }

                    const nextHighlight = getHighlight();
                    if (nextHighlight) {
                        this.aiHighlights[newItem.ad] = nextHighlight;
                        highlightChanged = true;
                    }

                    this.library.push(newItem);
                    importedFoods.add(newItem.ad);
                    addedCount++;
                });
            });
            if (highlightChanged) this.persistHighlights();
            if (metaChanged) this.persistGroupMeta();
            this.saveLib();
            if (importedFoods.size && typeof FoodLists !== 'undefined' && !FoodLists.active().includes('__manual__')) FoodLists.setActive('__manual__', true);
            this.renderGrid();
            if (importedFoods.size > 0) {
                const english = window.GLKOAITestLanguage?.currentLang === 'en';
                showToast(english ? `${importedFoods.size} foods in the list.` : `Listede ${importedFoods.size} yemek var.`, 'success');
                this.setImportStatus(`${importedFoods.size} yemek listeye hazır.`, `${importedFoods.size} foods are ready in the list.`, 'ready');
                if (area) area.value = '';
                AiWizard.collapse(true);
            } else {
                this.setImportStatus('Yemek bulunamadı. Yanıtın tamamını tekrar yapıştırın.', 'No foods found. Paste the complete response again.', 'warn');
                showToast('Zaten listenizde var.', 'warn');
            }
        } catch (e) {
            if (e && e.message === 'INVALID_ENGLISH_FOOD') {
                this.setImportStatus('Bazı yemeklerin birimi, miktarı veya kalorisi geçersiz. Yapay zekâ yanıtını kontrol edin.', 'Some food units, amounts or calories are invalid. Check the AI response.', 'warn');
                showToast(localizedPlaceholder('İngilizce yemek verisi geçersiz: ad, birim, artış ve kalori değerlerini kontrol edin.', 'Invalid English food data: check name, unit, step, and calories.'), 'error');
            } else {
                this.setImportStatus('Liste okunamadı. Yapay zekâ yanıtının tamamını tekrar yapıştırın.', 'The list could not be read. Paste the entire AI response again.', 'warn');
                showToast('JSON Hatası', 'error');
            }
        }
    },
    getSelectedTags() { return Object.entries(this.selectedFoods).filter(([_,d])=>d.count>0).map(([n,d])=>`${n} (${parseFloat(d.count.toFixed(1))} ${d.unit})`); },
    loadSelectionsFromEdit(list) { this.selectedFoods={}; if(list) list.forEach(d=>{ const m=d.match(/(.*) \(([\d\.]+)\s+(.*)\)/); if(m) this.selectedFoods[m[1]]={count:parseFloat(m[2]), unit:m[3]}; }); this.renderGrid(); updateHeaderStats(); }
};

window.addEventListener('load', () => {
    document.getElementById('foodDefinitionForm')?.addEventListener('submit', event => { event.preventDefault(); FoodLibraryManager.saveDefinition(); });
    document.getElementById('foodDefinitionUnit')?.addEventListener('change', () => FoodLibraryManager.updateDefinitionCaloriesLabel());
    const button = document.getElementById('foodImportPasteButton');
    const hint = document.getElementById('foodImportManualHint');
    const clipboardAvailable = window.isSecureContext && typeof navigator.clipboard?.readText === 'function';
    if (button) button.hidden = !clipboardAvailable;
    if (hint) hint.hidden = !!clipboardAvailable;
    const editorDialog = document.getElementById('foodEditorDialog');
    if (editorDialog) editorDialog.addEventListener('cancel', event => { event.preventDefault(); FoodLibraryManager.closePanel(); });
});

// ==========================================
// 4. VERİ YÖNETİCİSİ
// ==========================================
const DataManager = {
    _data: [], _profile: {}, _profileSnapshot: '{}', _profileBaselineKey: Symbol('profileBaseline'),
    init() {
        this._data = this._safeRead('sugarData', []);
        this._profile = this._safeRead('userProfile', {});
        this._profileSnapshot = JSON.stringify(this._profile);
        this._tagProfile(this._profile, this._profileSnapshot);
        if (!this._storageListener && typeof window.addEventListener === 'function') {
            this._storageListener = event => {
                try {
                    if (event.key !== null && event.key !== 'sugarData' && event.key !== 'userProfile') return;
                    if (event.key === null || event.key === 'sugarData') {
                        const records = event.key === null || event.newValue === null ? [] : JSON.parse(event.newValue);
                        if (!Array.isArray(records) || records.some(record => !record || typeof record !== 'object' || Array.isArray(record))) return;
                        this._data = records;
                    }
                    if (event.key === null || event.key === 'userProfile') {
                        const profile = event.key === null || event.newValue === null ? {} : JSON.parse(event.newValue);
                        if (!profile || typeof profile !== 'object' || Array.isArray(profile)) return;
                        this._profile = profile;
                        this._profileSnapshot = JSON.stringify(profile);
                        this._tagProfile(this._profile, this._profileSnapshot);
                    }
                    if (typeof renderList === 'function' && document.getElementById('historyList') && document.getElementById('filterSelect')) renderList();
                } catch (error) {
                    console.error('Cross-tab storage refresh failed:', error);
                }
            };
            window.addEventListener('storage', this._storageListener);
        }
    },
    getAll() { return this._data; },
    _tagProfile(profile, snapshot) {
        if (profile && typeof profile === 'object') Object.defineProperty(profile, this._profileBaselineKey, { value: snapshot, writable: true, configurable: true, enumerable: true });
        return profile;
    },
    getProfileSnapshot() { return this._profileSnapshot; },
    getProfile() { return this._tagProfile(this._profile, this._profileSnapshot); },
    _mergeProfile(base, incoming, latest) {
        const missing = Symbol('missing');
        const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
        const equal = (a, b) => {
            if (a === b) return true;
            if (Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((value, index) => equal(value, b[index]));
            if (isObject(a) || isObject(b)) return isObject(a) && isObject(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(key => Object.hasOwn(b, key) && equal(a[key], b[key]));
            return false;
        };
        const merge = (before, local, remote, path) => {
            if (equal(local, before)) return remote;
            if (equal(remote, before) || equal(local, remote)) return local;
            // These are save metadata, not independently edited profile answers.
            // Two tabs changing different answers in one topic must not conflict
            // only because both writes refreshed the topic timestamp.
            if (/\.(?:updatedAt|updatedLocalDate)$/.test(path) && local !== missing && remote !== missing) return local;
            const baseObject = before === missing ? {} : before;
            if (isObject(local) && isObject(remote) && isObject(baseObject)) {
                const result = {};
                const keys = new Set([...Object.keys(baseObject), ...Object.keys(local), ...Object.keys(remote)]);
                for (const key of keys) {
                    const value = merge(Object.hasOwn(baseObject, key) ? baseObject[key] : missing, Object.hasOwn(local, key) ? local[key] : missing, Object.hasOwn(remote, key) ? remote[key] : missing, `${path}.${key}`);
                    if (value !== missing) result[key] = value;
                }
                return result;
            }
            const error = new Error(`Profile changed in another tab at ${path}`);
            error.code = 'PROFILE_CONFLICT';
            throw error;
        };
        return merge(base, incoming, latest, 'userProfile');
    },
    saveProfile(profile, explicitBaseline) {
        const managerStateAtEntry = profile === this._profile;
        const snapshotAtEntry = this._profileSnapshot;
        try {
            const incomingText = JSON.stringify(profile);
            if (typeof incomingText !== 'string' || !profile || typeof profile !== 'object' || Array.isArray(profile)) throw new Error('Invalid profile');
            const incoming = JSON.parse(incomingText);
            const baseline = typeof explicitBaseline === 'string' ? explicitBaseline : profile[this._profileBaselineKey] || this._profileSnapshot;
            const base = JSON.parse(baseline || '{}');
            const raw = localStorage.getItem('userProfile');
            let latest = {};
            if (raw !== null) {
                try { latest = JSON.parse(raw); }
                catch (_) { throw new Error('Stored profile is not valid JSON'); }
                if (!latest || typeof latest !== 'object' || Array.isArray(latest)) throw new Error('Stored profile has an invalid structure');
            }
            const merged = this._mergeProfile(base, incoming, latest);
            const encoded = JSON.stringify(merged);
            localStorage.setItem('userProfile', encoded);
            this._profileSnapshot = encoded;
            this._profile = this._tagProfile(merged, encoded);
            try { window.StandardBodyReminders?.sync(); }
            catch (error) { console.error('Profile saved, but reminder synchronization failed:', error); }
            try { window.AppStore?._emitFromDataManager('profile'); } catch (_) {}
            return merged;
        } catch (error) {
            // Some legacy callers edit the live object returned by getProfile()
            // before saving. If merge/storage rejects that edit, refresh the
            // manager from the last persisted profile so memory cannot claim an
            // unsaved value. The caller's own reference remains available as a
            // draft for its existing error/retry flow.
            if (managerStateAtEntry) {
                let restored;
                let hasRestored = false;
                try {
                    const stored = localStorage.getItem('userProfile');
                    const candidate = stored === null ? {} : JSON.parse(stored);
                    if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) {
                        restored = candidate;
                        hasRestored = true;
                    }
                } catch (_) {}
                if (!hasRestored) {
                    try {
                        const candidate = JSON.parse(snapshotAtEntry || '{}');
                        if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) {
                            restored = candidate;
                            hasRestored = true;
                        }
                    } catch (_) {}
                }
                if (!hasRestored) restored = {};
                try {
                    const encoded = JSON.stringify(restored);
                    this._profileSnapshot = encoded;
                    this._profile = this._tagProfile(restored, encoded);
                } catch (recoveryError) {
                    console.error('Profile memory recovery failed:', recoveryError);
                }
            }
            throw error;
        }
    },
    _readLatestRecords() {
        const raw = localStorage.getItem('sugarData');
        if (raw === null) return [];
        let records;
        try { records = JSON.parse(raw); }
        catch (_) { throw new Error('Stored health records are not valid JSON'); }
        if (!Array.isArray(records) || records.some(record => !record || typeof record !== 'object' || Array.isArray(record))) {
            throw new Error('Stored health records have an invalid structure');
        }
        return records;
    },
    _nextRecordId(records) {
        const used = new Set(records.map(record => String(record.id)));
        let id = Date.now();
        while (used.has(String(id))) id++;
        return id;
    },
    addOrUpdate(entry) {
        const records = this._readLatestRecords();
        const existing = entry.id ? records.findIndex(record => record.id == entry.id) : -1;
        const next = entry.id ? entry : { ...entry, id: this._nextRecordId(records) };
        if (existing >= 0) records[existing] = next;
        else records.unshift(next);
        this._sortAndSave(records);
        entry.id = next.id;
    },
    delete(id) { this._sortAndSave(this._readLatestRecords().filter(record => record.id != id)); },
    getItem(id) { return this._data.find(i => i.id == id); },
    _sortAndSave(records = [...this._data]) {
        records.sort((a, b) => b.timestamp - a.timestamp);
        localStorage.setItem('sugarData', JSON.stringify(records));
        this._data = records;
        try { window.StandardBodyReminders?.sync(); }
        catch (error) { console.error('Records saved, but reminder synchronization failed:', error); }
        try { window.AppStore?._emitFromDataManager('records'); } catch (_) {}
    },
    _safeRead(key, fallback) {
        const expectsArray = Array.isArray(fallback);
        const raw = localStorage.getItem(key);
        if (!raw) return expectsArray ? [] : {};
        try {
            const parsed = JSON.parse(raw);
            if (expectsArray) return Array.isArray(parsed) ? parsed : [];
            if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
            return parsed;
        } catch (err) {
            return expectsArray ? [] : {};
        }
    },
    
    getStats(limit = 30) {
        let subset;
        if (limit === 'all') {
            subset = this._data;
        } else {
            const d = new Date();
            d.setDate(d.getDate() - parseInt(limit));
            d.setHours(0,0,0,0);
            subset = this._data.filter(item => item.timestamp >= d.getTime());
        }
        const glikozData = subset.filter(d => d.type !== 'pressure' && d.type !== 'activity' && d.type !== 'nutrition_only' && d.type !== 'symptom_only' && d.type !== 'medication_only');
        const vals = glikozData.map(d => Number(d.val)).filter(v => Number.isFinite(v) && v > 0);
        const avg = vals.length ? vals.reduce((a,b)=>a+b,0) / vals.length : 0;
        
        let cv = '-';
        if(vals.length > 1 && avg > 0) {
            const squareDiffs = vals.map(value => Math.pow(value - avg, 2));
            const avgSquareDiff = squareDiffs.reduce((a,b)=>a+b,0) / (vals.length - 1); 
            const stdDev = Math.sqrt(avgSquareDiff);
            cv = ((stdDev / avg) * 100).toFixed(1);
        }

        const bpData = subset.filter(d => d.type === 'pressure');
        let avgSys=0, avgDia=0, avgPulse=0, avgPP=0;
        if(bpData.length) {
            avgSys = Math.round(bpData.reduce((s,d)=>s+parseInt(d.sys),0)/bpData.length);
            avgDia = Math.round(bpData.reduce((s,d)=>s+parseInt(d.dia),0)/bpData.length);
            const pulses = bpData.filter(d=>d.pulse).map(d=>parseInt(d.pulse));
            if(pulses.length) avgPulse = Math.round(pulses.reduce((a,b)=>a+b,0)/pulses.length);
            avgPP = avgSys - avgDia;
        }

        const chartSubset = subset.filter(d => d.type !== 'activity' && d.type !== 'nutrition_only' && d.type !== 'symptom_only' && d.type !== 'medication_only').reverse();

        return { 
            count: this._data.length, subsetCount: subset.length, 
            glikoz: { avg, count: vals.length, cv: cv }, 
            bp: { avgSys, avgDia, avgPulse, avgPP }, 
            chartData: { 
                gluc: chartSubset.filter(d => d.type !== 'pressure').map(d => ({x: d.timestamp, y: d.val})),
                sys: chartSubset.filter(d => d.type === 'pressure').map(d => ({x: d.timestamp, y: parseInt(d.sys)})),
                dia: chartSubset.filter(d => d.type === 'pressure').map(d => ({x: d.timestamp, y: parseInt(d.dia)}))
            } 
        };
    },
    
    prepareDataForAI() {
        openDiarySharePreview();
    },

    async clearAll() {
        const keys = [
            'sugarData',
            'userProfile',
            'customFoodLibrary',
            'activityList',
            'customSymptoms',
            'assistantData',
            'aiAnalysisHistory',
            'hasSeenOnboarding_v3',
            'profileInitialVisit_v1',
            'cardOrder',
            'todaySummaryCardOrder',
            'patientHistorySectionOrder',
            'appLanguage',
            'glkoaiLanguageTest',
            'glkoaiCuisine',
            'aiFoodColorCursor',
            'aiFoodGroupMeta',
            'aiFoodHighlights',
            'trackingControlsHintSeen',
            'lastBackupAt',
            'backupReminderLastPrompt',
            'glkBackupCounterMeta_v1',
            'foodListSetupCompleted',
            'foodListSelection',
            'foodListActive',
            'foodListGroupHidden',
            'foodListDownloaded',
            'customCuisineLists'
        ];
        keys.forEach(key => localStorage.removeItem(key));
        try { await window.LabAttachmentStore?.clear(); } catch (_) {}
        try { await window.LabAttachmentStore?.clearMeta?.(); } catch (_) {}
        location.reload();
    },
    async exportJSON() {
        if (window.BackupSystem?.exportDualBackup) {
            return await window.BackupSystem.exportDualBackup();
        }
    },
    _validateBackupPayload(backup) {
        const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
        const isJsonTree = (value, seen = new WeakSet(), depth = 0) => {
            if (value === null || typeof value === 'string' || typeof value === 'boolean') return true;
            if (typeof value === 'number') return Number.isFinite(value);
            if (typeof value !== 'object' || depth > 100 || seen.has(value)) return false;
            const prototype = Object.getPrototypeOf(value);
            if (!Array.isArray(value) && prototype !== null && Object.getPrototypeOf(prototype) !== null) return false;
            seen.add(value);
            const keys = Object.keys(value);
            if (keys.some(key => ['__proto__', 'prototype', 'constructor'].includes(key))) return false;
            const valid = Object.values(value).every(item => isJsonTree(item, seen, depth + 1));
            seen.delete(value);
            return valid;
        };
        const objectList = value => Array.isArray(value) && value.every(item => isObject(item) && isJsonTree(item));
        const stringList = value => Array.isArray(value) && value.every(item => typeof item === 'string');
        if (!isObject(backup) || !isJsonTree(backup)) throw new Error('Invalid backup');
        if (Object.hasOwn(backup, 'labAttachments')) {
            if (!window.LabAttachmentStore?.validateBackupEntries(backup.labAttachments)) {
                throw new Error('Invalid labAttachments in backup');
            }
        }
        const fields = {
            sugarData: objectList,
            userProfile: value => isObject(value) && isJsonTree(value) && (!Object.hasOwn(value, 'sleepDiary') || objectList(value.sleepDiary)),
            assistantData: objectList,
            customFoodLibrary: objectList,
            activityList: stringList,
            customCuisineLists: objectList,
            foodListGroupHidden: stringList,
            foodListSelection: stringList,
            foodListActive: value => value === null || stringList(value),
            foodListSetupCompleted: value => typeof value === 'boolean',
            foodListDownloaded: isObject,
            customSymptoms: stringList,
            cardOrder: stringList,
            todaySummaryCardOrder: stringList,
            patientHistorySectionOrder: stringList,
            glkoaiLanguageTest: value => value === null || value === 'tr' || value === 'en',
            appLanguage: value => value === null || typeof value === 'string',
            glkoaiCuisine: value => value === null || typeof value === 'string',
            aiFoodHighlights: value => value === null || isObject(value),
            aiFoodGroupMeta: value => value === null || isObject(value),
            aiFoodColorCursor: value => value === null || (typeof value === 'number' && Number.isFinite(value)) || typeof value === 'string',
            lastBackupAt: value => value === null || typeof value === 'string' || (typeof value === 'number' && Number.isFinite(value))
        };
        const supplied = Object.keys(fields).filter(key => Object.hasOwn(backup, key));
        if (!supplied.length || supplied.some(key => !fields[key](backup[key]))) {
            throw new Error('Invalid backup fields');
        }
        return supplied;
    },
    restoreBackup(backup) {
        const supplied = this._validateBackupPayload(backup);
        const isFullBackup = Number(backup.backupSchemaVersion) >= 2
            || backup.backupKind === 'glk_main'
            || (Object.hasOwn(backup, 'sugarData') && Object.hasOwn(backup, 'userProfile'));
        const optionalResetKeys = [
            'assistantData',
            'customFoodLibrary',
            'activityList',
            'customCuisineLists',
            'foodListGroupHidden',
            'foodListSelection',
            'foodListActive',
            'foodListDownloaded',
            'customSymptoms',
            'cardOrder',
            'todaySummaryCardOrder',
            'patientHistorySectionOrder',
            'glkoaiLanguageTest',
            'appLanguage',
            'glkoaiCuisine',
            'aiFoodHighlights',
            'aiFoodGroupMeta',
            'aiFoodColorCursor',
            'lastBackupAt'
        ];
        const rawStringKeys = new Set(['glkoaiLanguageTest', 'appLanguage', 'glkoaiCuisine', 'lastBackupAt', 'aiFoodColorCursor']);
        const nullableJsonKeys = new Set(['foodListActive', 'aiFoodHighlights', 'aiFoodGroupMeta']);
        const changes = supplied.map(key => {
            let value = backup[key];
            if (key === 'sugarData') value = [...value].sort((a, b) => b.timestamp - a.timestamp);
            if (key === 'customFoodLibrary') value = value.filter(item => !item._pendingFood);
            let encoded;
            if (key === 'foodListSetupCompleted') {
                encoded = value ? '1' : '0';
            } else if (rawStringKeys.has(key)) {
                encoded = value === null || value === undefined ? null : String(value);
            } else if (nullableJsonKeys.has(key) && value === null) {
                encoded = null;
            } else {
                encoded = JSON.stringify(value);
            }
            return { key, previous: localStorage.getItem(key), encoded };
        });

        if (isFullBackup) {
            const suppliedSet = new Set(supplied);
            for (const key of optionalResetKeys) {
                if (suppliedSet.has(key)) continue;
                const previous = localStorage.getItem(key);
                if (previous !== null) {
                    changes.push({ key, previous, encoded: null });
                }
            }
        }

        const effectiveChanges = changes.filter(change => change.previous !== change.encoded);
        const written = [];
        const write = (key, value) => {
            if (value === null) localStorage.removeItem(key);
            else localStorage.setItem(key, value);
        };
        try {
            for (const change of effectiveChanges) {
                write(change.key, change.encoded);
                written.push(change);
            }
        } catch (error) {
            const rollbackErrors = [];
            for (const change of written.reverse()) {
                try { write(change.key, change.previous); }
                catch (rollbackError) { rollbackErrors.push(rollbackError); }
            }
            if (rollbackErrors.length) {
                throw new AggregateError([error, ...rollbackErrors], 'Backup rollback failed');
            }
            throw error;
        }
        return effectiveChanges;
    },
    async restoreBackupFull(backup, externalAttachments = null, options = {}) {
        // Validate both JSON payload and IndexedDB attachment entries BEFORE mutating anything.
        this._validateBackupPayload(backup);
        const useExternalAttachments = Array.isArray(externalAttachments);
        if (useExternalAttachments && !window.LabAttachmentStore?.validateBackupEntries(externalAttachments)) {
            throw new Error('Invalid external labAttachments');
        }
        const attachmentsToRestore = useExternalAttachments
            ? externalAttachments
            : (options.skipIdb ? null : (Object.hasOwn(backup, 'labAttachments') && Array.isArray(backup.labAttachments) ? backup.labAttachments : null));
        const shouldRestoreIdb = Array.isArray(attachmentsToRestore);
        const shouldClearIdb = !shouldRestoreIdb && !!options.skipIdb;
        const needsIdbMutation = shouldRestoreIdb || shouldClearIdb;
        const previousIdb = needsIdbMutation && window.LabAttachmentStore ? await window.LabAttachmentStore.exportAll().catch(() => null) : null;
        const localChanges = this.restoreBackup(backup);
        if (needsIdbMutation && window.LabAttachmentStore) {
            try {
                if (shouldRestoreIdb) {
                    await window.LabAttachmentStore.restoreAll(attachmentsToRestore);
                } else if (shouldClearIdb) {
                    await window.LabAttachmentStore.clear();
                }
            } catch (idbError) {
                const rollbackErrors = [];
                for (const change of localChanges.slice().reverse()) {
                    try {
                        if (change.previous === null) localStorage.removeItem(change.key);
                        else localStorage.setItem(change.key, change.previous);
                    } catch (re) { rollbackErrors.push(re); }
                }
                if (previousIdb) {
                    try { await window.LabAttachmentStore.restoreAll(previousIdb); }
                    catch (re) { rollbackErrors.push(re); }
                }
                if (rollbackErrors.length) {
                    throw new AggregateError([idbError, ...rollbackErrors], 'Backup IndexedDB rollback failed');
                }
                throw idbError;
            }
        }
        this.init();
        if (window.BackupSystem?.refreshAllViewsAfterRestore) {
            window.BackupSystem.refreshAllViewsAfterRestore();
        } else {
            try { window.AppStore?.emit({ source: 'backupRestore', scope: 'all', fieldKey: 'all', recordId: null }); } catch (_) {}
        }
    },
    importJSON(event) {
        if (window.BackupSystem?.handleFileInputChange) {
            return window.BackupSystem.handleFileInputChange(event);
        }
    },
};

// ==========================================
// TEK VERİ MERKEZİ (AppStore), TAHLİL INDEXEDDB (LabAttachmentStore),
// BLOB ÖN İZLEME TEMİZLİĞİ, ÖLÇÜM GERİ SAYIMI & 180MS GEÇİŞLER
// ==========================================
window.GLKTransition = (() => {
    function enter(el) {
        if (!el || typeof el.classList === 'undefined') return;
        el.classList.remove('glk-soft-enter');
        void el.offsetWidth;
        el.classList.add('glk-soft-enter');
    }
    return { enter };
})();

window.formatBodyMeasurementCountdown = function formatBodyMeasurementCountdown(dueAt, now = Date.now(), english = false) {
    if (!Number.isFinite(dueAt)) {
        return { state: 'none', text: english ? 'Reminder off' : 'Hatırlatma kapalı', value: 0 };
    }
    const diffMs = dueAt - now;
    if (diffMs <= 0) {
        return { state: 'due', text: english ? 'Time to measure' : 'Ölçüm zamanı', value: 0 };
    }
    const DAY_MS = 86400000;
    const HOUR_MS = 3600000;
    if (diffMs >= DAY_MS) {
        const days = Math.floor(diffMs / DAY_MS);
        return {
            state: 'days',
            value: days,
            text: english ? `${days} ${days === 1 ? 'day' : 'days'} left` : `${days} gün kaldı`
        };
    }
    const hours = Math.min(23, Math.max(1, Math.floor(diffMs / HOUR_MS) || 1));
    return {
        state: 'hours',
        value: hours,
        text: english ? `${hours} ${hours === 1 ? 'hour' : 'hours'} left` : `${hours} saat kaldı`
    };
};

window.LabPreviewRegistry = (() => {
    const scopes = new Map();
    function create(blob, scope = 'global') {
        if (!blob) return '';
        const url = URL.createObjectURL(blob);
        if (!scopes.has(scope)) scopes.set(scope, new Set());
        scopes.get(scope).add(url);
        return url;
    }
    function revoke(url) {
        if (!url) return;
        try { URL.revokeObjectURL(url); } catch (_) {}
        for (const set of scopes.values()) set.delete(url);
    }
    function revokeScope(scope = 'global') {
        const set = scopes.get(scope);
        if (!set) return;
        for (const url of set) {
            try { URL.revokeObjectURL(url); } catch (_) {}
        }
        set.clear();
        scopes.delete(scope);
    }
    function revokeAll() {
        for (const scope of [...scopes.keys()]) revokeScope(scope);
    }
    function activeCount() {
        let count = 0;
        for (const set of scopes.values()) count += set.size;
        return count;
    }
    window.addEventListener('beforeunload', revokeAll);
    return { create, revoke, revokeScope, revokeAll, activeCount };
})();

window.LabAttachmentStore = (() => {
    const DB_NAME = 'GLKOAI_LabDB';
    const STORE_NAME = 'labAttachments';
    const META_STORE_NAME = 'backupMeta';
    const DB_VERSION = 2;
    let dbPromise = null;

    function openDB() {
        if (dbPromise) return dbPromise;
        dbPromise = new Promise((resolve, reject) => {
            if (typeof indexedDB === 'undefined') {
                reject(new Error('IndexedDB unavailable'));
                return;
            }
            const req = indexedDB.open(DB_NAME, DB_VERSION);
            req.onupgradeneeded = () => {
                const db = req.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
                    store.createIndex('by_labId', 'labId', { unique: false });
                }
                if (!db.objectStoreNames.contains(META_STORE_NAME)) {
                    db.createObjectStore(META_STORE_NAME, { keyPath: 'key' });
                }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => { dbPromise = null; reject(req.error || new Error('IndexedDB open failed')); };
        });
        return dbPromise;
    }

    async function getMeta(key) {
        try {
            const db = await openDB();
            if (!db.objectStoreNames.contains(META_STORE_NAME)) return null;
            return await new Promise((resolve, reject) => {
                const tx = db.transaction(META_STORE_NAME, 'readonly');
                const req = tx.objectStore(META_STORE_NAME).get(String(key));
                req.onsuccess = () => resolve(req.result ? req.result.value : null);
                req.onerror = () => reject(req.error || new Error('IndexedDB meta get failed'));
            });
        } catch (_) {
            return null;
        }
    }

    async function setMeta(key, value) {
        try {
            const db = await openDB();
            if (!db.objectStoreNames.contains(META_STORE_NAME)) return false;
            return await new Promise((resolve, reject) => {
                const tx = db.transaction(META_STORE_NAME, 'readwrite');
                tx.objectStore(META_STORE_NAME).put({ key: String(key), value, updatedAt: Date.now() });
                tx.oncomplete = () => resolve(true);
                tx.onerror = () => reject(tx.error || new Error('IndexedDB meta put failed'));
            });
        } catch (_) {
            return false;
        }
    }

    function arrayBufferToBase64(buffer) {
        const bytes = new Uint8Array(buffer);
        const chunk = 0x8000;
        let binary = '';
        for (let i = 0; i < bytes.length; i += chunk) {
            binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
        }
        return btoa(binary);
    }

    function base64ToBlob(base64, mimeType) {
        const binary = atob(base64);
        const len = binary.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
        return new Blob([bytes], { type: mimeType || 'application/octet-stream' });
    }

    async function put(record) {
        const db = await openDB();
        const blob = record.blob instanceof Blob ? record.blob : (record.data instanceof Blob ? record.data : null);
        if (!blob) throw new Error('Attachment blob required');
        const buffer = await blob.arrayBuffer();
        const item = {
            id: String(record.id || ('att-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8))),
            labId: String(record.labId || ''),
            name: String(record.name || 'belge'),
            type: String(record.type || blob.type || 'application/octet-stream'),
            size: Number(record.size || blob.size || buffer.byteLength || 0),
            createdAt: Number(record.createdAt || Date.now()),
            buffer
        };
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).put(item);
            tx.oncomplete = () => resolve({ id: item.id, labId: item.labId, name: item.name, type: item.type, size: item.size, createdAt: item.createdAt });
            tx.onerror = () => reject(tx.error || new Error('IndexedDB put failed'));
        });
    }

    async function get(id) {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readonly');
            const req = tx.objectStore(STORE_NAME).get(String(id));
            req.onsuccess = () => {
                const rec = req.result;
                if (!rec) { resolve(null); return; }
                const blob = rec.buffer ? new Blob([rec.buffer], { type: rec.type || 'application/octet-stream' }) : (rec.blob instanceof Blob ? rec.blob : null);
                resolve({ id: rec.id, labId: rec.labId, name: rec.name, type: rec.type, size: rec.size, createdAt: rec.createdAt, blob });
            };
            req.onerror = () => reject(req.error || new Error('IndexedDB get failed'));
        });
    }

    async function getAllRaw() {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readonly');
            const req = tx.objectStore(STORE_NAME).getAll();
            req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
            req.onerror = () => reject(req.error || new Error('IndexedDB getAll failed'));
        });
    }

    async function getByLabId(labId) {
        const all = await getAllRaw();
        return all
            .filter(rec => String(rec.labId) === String(labId))
            .map(rec => ({
                id: rec.id,
                labId: rec.labId,
                name: rec.name,
                type: rec.type,
                size: rec.size,
                createdAt: rec.createdAt,
                blob: rec.buffer ? new Blob([rec.buffer], { type: rec.type || 'application/octet-stream' }) : (rec.blob instanceof Blob ? rec.blob : null)
            }));
    }

    async function remove(id) {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).delete(String(id));
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => reject(tx.error || new Error('IndexedDB delete failed'));
        });
    }

    async function deleteByLabId(labId) {
        const items = await getByLabId(labId);
        for (const item of items) await remove(item.id);
        return items.length;
    }

    async function clear() {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).clear();
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => reject(tx.error || new Error('IndexedDB clear failed'));
        });
    }

    async function clearMeta() {
        const db = await openDB();
        if (!db.objectStoreNames.contains(META_STORE_NAME)) return true;
        return new Promise((resolve, reject) => {
            const tx = db.transaction(META_STORE_NAME, 'readwrite');
            tx.objectStore(META_STORE_NAME).clear();
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => reject(tx.error || new Error('IndexedDB meta clear failed'));
        });
    }

    async function exportAll() {
        const all = await getAllRaw();
        const out = [];
        for (const rec of all) {
            let buf = rec.buffer;
            if (!buf && rec.blob instanceof Blob) buf = await rec.blob.arrayBuffer();
            if (!buf) continue;
            out.push({
                id: String(rec.id),
                labId: String(rec.labId || ''),
                name: String(rec.name || 'belge'),
                type: String(rec.type || 'application/octet-stream'),
                size: Number(rec.size || buf.byteLength || 0),
                createdAt: Number(rec.createdAt || Date.now()),
                dataBase64: arrayBufferToBase64(buf)
            });
        }
        return out;
    }

    function validateBackupEntries(list) {
        if (!Array.isArray(list)) return false;
        const b64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
        for (const item of list) {
            if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
            if (typeof item.id !== 'string' || !item.id.trim()) return false;
            if (typeof item.labId !== 'string') return false;
            if (typeof item.name !== 'string') return false;
            if (typeof item.type !== 'string') return false;
            if (typeof item.dataBase64 !== 'string' || !item.dataBase64.length || item.dataBase64.length % 4 !== 0 || !b64Regex.test(item.dataBase64)) return false;
            try { atob(item.dataBase64); } catch (_) { return false; }
        }
        return true;
    }

    async function restoreAll(entries) {
        if (!validateBackupEntries(entries)) throw new Error('Invalid lab attachment entries');
        const prepared = [];
        for (const item of entries) {
            const blob = base64ToBlob(item.dataBase64, item.type);
            const buffer = await blob.arrayBuffer();
            prepared.push({
                id: String(item.id),
                labId: String(item.labId || ''),
                name: String(item.name || 'belge'),
                type: String(item.type || 'application/octet-stream'),
                size: Number(item.size || buffer.byteLength || 0),
                createdAt: Number(item.createdAt || Date.now()),
                buffer
            });
        }
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            const store = tx.objectStore(STORE_NAME);
            store.clear();
            for (const row of prepared) store.put(row);
            tx.oncomplete = () => resolve(prepared.length);
            tx.onerror = () => reject(tx.error || new Error('IndexedDB restore failed'));
        });
    }

    return { openDB, put, get, getByLabId, remove, deleteByLabId, clear, clearMeta, exportAll, validateBackupEntries, restoreAll, getMeta, setMeta, DB_NAME, STORE_NAME, META_STORE_NAME };
})();

window.BackupSystem = (() => {
    const COUNTER_STORAGE_KEY = 'glkBackupCounterMeta_v1';
    const COUNTER_IDB_KEY = 'backupCounter';
    let pendingState = null;

    const isEn = () => window.GLKOAITestLanguage?.currentLang === 'en';
    const say = (tr, en) => (isEn() ? en : tr);

    function formatCounter(n) {
        const clamped = Math.max(0, Math.min(999, Math.floor(Number(n))));
        return String(clamped).padStart(3, '0');
    }

    function formatDateYYMMDD(date = new Date()) {
        const yy = String(date.getFullYear()).slice(-2);
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        return `${yy}${mm}${dd}`;
    }

    function formatReadableTimestamp(isoStr) {
        if (!isoStr) return '—';
        const dt = new Date(isoStr);
        if (Number.isNaN(dt.getTime())) return String(isoStr);
        try {
            return dt.toLocaleString(isEn() ? 'en-GB' : 'tr-TR', {
                year: 'numeric', month: '2-digit', day: '2-digit',
                hour: '2-digit', minute: '2-digit', second: '2-digit'
            });
        } catch (_) {
            return dt.toISOString();
        }
    }

    function isValidCounterMeta(meta) {
        return !!meta && typeof meta === 'object' && Number.isInteger(meta.lastCounter) && meta.lastCounter >= 0 && meta.lastCounter <= 999;
    }

    async function readCounterMeta() {
        let lsMeta = null;
        try {
            const raw = localStorage.getItem(COUNTER_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (isValidCounterMeta(parsed)) lsMeta = parsed;
            }
        } catch (_) {}
        let idbMeta = null;
        try {
            const stored = await window.LabAttachmentStore?.getMeta?.(COUNTER_IDB_KEY);
            if (isValidCounterMeta(stored)) idbMeta = stored;
        } catch (_) {}
        if (lsMeta && idbMeta) {
            return (Number(idbMeta.updatedAt || 0) > Number(lsMeta.updatedAt || 0)) ? idbMeta : lsMeta;
        }
        return lsMeta || idbMeta || null;
    }

    async function getNextCounter() {
        const prev = await readCounterMeta();
        if (!prev) return 999;
        return prev.lastCounter <= 0 ? 999 : (prev.lastCounter - 1);
    }

    async function persistCounterMeta(counter, dateStamp, exportedAt) {
        const record = {
            lastCounter: counter,
            lastCounterStr: formatCounter(counter),
            lastDateStamp: dateStamp,
            lastExportedAt: exportedAt,
            updatedAt: Date.now()
        };
        try { localStorage.setItem(COUNTER_STORAGE_KEY, JSON.stringify(record)); } catch (_) {}
        try { await window.LabAttachmentStore?.setMeta?.(COUNTER_IDB_KEY, record); } catch (_) {}
        return record;
    }

    function triggerJsonDownload(jsonStr, fileName) {
        const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
        const a = document.createElement('a');
        const blobUrl = URL.createObjectURL(blob);
        a.href = blobUrl;
        a.download = fileName;
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(blobUrl), 15000);
    }

    async function buildDualBackupPayloads(now = new Date()) {
        if (!window.LabAttachmentStore?.exportAll) {
            throw new Error('LabAttachmentStore unavailable');
        }
        const labAttachments = await window.LabAttachmentStore.exportAll();
        if (!Array.isArray(labAttachments)) {
            throw new Error('Could not read lab attachments for backup');
        }
        const counter = await getNextCounter();
        const counterStr = formatCounter(counter);
        const dateStamp = formatDateYYMMDD(now);
        const baseName = `${counterStr}GLK${dateStamp}`;
        const mainFileName = `${baseName}.json`;
        const idbFileName = `${baseName}Tahlil.idb.json`;
        const exportedAt = now.toISOString();
        const pairId = `${baseName}_${now.getTime()}`;
        const backupMeta = {
            version: 3,
            counter,
            counterStr,
            dateStamp,
            pairId,
            exportedAt,
            exportedAtLocal: formatReadableTimestamp(exportedAt),
            mainFileName,
            idbFileName,
            attachmentCount: labAttachments.length
        };

        const aiFoodHighlightsRaw = localStorage.getItem('aiFoodHighlights');
        const aiFoodGroupMetaRaw = localStorage.getItem('aiFoodGroupMeta');
        const mainPayload = {
            backupSchemaVersion: 3,
            backupKind: 'glk_main',
            exportedAt,
            backupMeta,
            sugarData: DataManager._data,
            userProfile: DataManager._profile,
            customFoodLibrary: FoodLibraryManager.library.filter(item => !item._pendingFood),
            assistantData: safeParseStorage('assistantData', []),
            activityList: safeParseStorage('activityList', []),
            foodListSelection: safeParseStorage('foodListSelection', []),
            foodListGroupHidden: safeParseStorage('foodListGroupHidden', []),
            foodListActive: localStorage.getItem('foodListActive') === null ? null : safeParseStorage('foodListActive', []),
            foodListSetupCompleted: localStorage.getItem('foodListSetupCompleted') === '1',
            foodListDownloaded: safeParseStorage('foodListDownloaded', {}),
            customCuisineLists: safeParseStorage('customCuisineLists', []),
            customSymptoms: safeParseStorage('customSymptoms', []),
            cardOrder: safeParseStorage('cardOrder', []),
            todaySummaryCardOrder: safeParseStorage('todaySummaryCardOrder', []),
            patientHistorySectionOrder: safeParseStorage('patientHistorySectionOrder', []),
            glkoaiLanguageTest: localStorage.getItem('glkoaiLanguageTest'),
            appLanguage: localStorage.getItem('appLanguage'),
            glkoaiCuisine: localStorage.getItem('glkoaiCuisine'),
            aiFoodHighlights: aiFoodHighlightsRaw === null ? null : safeParseStorage('aiFoodHighlights', null),
            aiFoodGroupMeta: aiFoodGroupMetaRaw === null ? null : safeParseStorage('aiFoodGroupMeta', null),
            aiFoodColorCursor: localStorage.getItem('aiFoodColorCursor'),
            lastBackupAt: localStorage.getItem('lastBackupAt')
        };

        const idbPayload = {
            backupSchemaVersion: 3,
            backupKind: 'glk_lab_idb',
            exportedAt,
            backupMeta,
            labAttachments
        };

        return { counter, counterStr, dateStamp, exportedAt, mainFileName, idbFileName, backupMeta, mainPayload, idbPayload };
    }

    let pendingExport = null;
    let exportDialogBound = false;

    function getExportDialogEls() {
        return {
            dialog: document.getElementById('backupExportDialog'),
            title: document.getElementById('backupExportTitle'),
            hint: document.getElementById('backupExportHint'),
            mainName: document.getElementById('backupExportMainName'),
            mainBadge: document.getElementById('backupExportMainBadge'),
            mainBtn: document.getElementById('backupExportMainBtn'),
            idbName: document.getElementById('backupExportIdbName'),
            idbMeta: document.getElementById('backupExportIdbMeta'),
            idbBadge: document.getElementById('backupExportIdbBadge'),
            idbBtn: document.getElementById('backupExportIdbBtn'),
            doneBtn: document.getElementById('backupExportDoneBtn'),
            closeX: document.getElementById('backupExportCloseBtn')
        };
    }

    function closeExportDialog() {
        const els = getExportDialogEls();
        pendingExport = null;
        if (els.dialog?.open) els.dialog.close();
    }

    function renderExportDialog() {
        const els = getExportDialogEls();
        if (!els.dialog || !pendingExport) return;
        const { bundle, mainDownloaded, idbDownloaded } = pendingExport;
        const attCount = Number(bundle.backupMeta?.attachmentCount || 0);

        els.title.textContent = say('Yedek Dosyaları Hazır (2/2)', 'Backup Files Ready (2/2)');
        els.hint.textContent = idbDownloaded
            ? say(
                'Her iki eşleşen yedek dosyası da cihazınıza kaydedildi. İki dosyayı aynı klasörde saklayın.',
                'Both paired backup files have been saved. Keep both files together in the same folder.'
            )
            : say(
                'Ana yedek kaydedildi. 2. tahlil/ek belge dosyasını kaydetmek için aşağıdaki turuncu düğmeye dokunun:',
                'Main backup saved. Tap the orange button below to save the 2nd lab/attachment file:'
            );

        els.mainName.textContent = bundle.mainFileName;
        els.mainBadge.textContent = mainDownloaded ? say('✓ Kaydedildi', '✓ Saved') : say('Bekliyor', 'Pending');
        els.mainBadge.className = 'backup-export-badge' + (mainDownloaded ? ' is-done' : '');
        els.mainBtn.textContent = mainDownloaded ? say('Tekrar Kaydet', 'Save Again') : say('1. Dosyayı Kaydet', 'Save 1st File');

        els.idbName.textContent = bundle.idbFileName;
        els.idbMeta.textContent = say(
            `IndexedDB tahlil ve ek belgeleri · ${attCount} dosya · ${bundle.backupMeta?.exportedAtLocal || ''}`,
            `IndexedDB lab & attachment files · ${attCount} file(s) · ${bundle.backupMeta?.exportedAtLocal || ''}`
        );
        els.idbBadge.textContent = idbDownloaded ? say('✓ Kaydedildi', '✓ Saved') : say('Kaydedilmedi', 'Not Saved');
        els.idbBadge.className = 'backup-export-badge' + (idbDownloaded ? ' is-done' : ' is-pending');
        els.idbBtn.innerHTML = `<i class="ph-bold ph-download-simple" aria-hidden="true"></i><span>${idbDownloaded ? say('2. Dosyayı Tekrar Kaydet', 'Save 2nd File Again') : say('2. Dosyayı Kaydet (Tahlil.idb.json)', 'Save 2nd File (Tahlil.idb.json)')}</span>`;
        els.idbBtn.className = idbDownloaded ? 'backup-restore-secondary-btn' : 'backup-restore-primary-btn';

        els.doneBtn.textContent = idbDownloaded ? say('TAMAM', 'DONE') : say('Kapat', 'Close');
    }

    async function finalizeBackupCounter(pending) {
        if (!pending || pending.counterPersisted) return;
        pending.counterPersisted = true;
        await persistCounterMeta(pending.bundle.counter, pending.bundle.dateStamp, pending.bundle.exportedAt);
        markBackupCompleted();
    }

    function bindExportDialogOnce() {
        if (exportDialogBound) return;
        const els = getExportDialogEls();
        if (!els.dialog) return;
        exportDialogBound = true;

        els.closeX?.addEventListener('click', closeExportDialog);
        els.doneBtn?.addEventListener('click', closeExportDialog);
        els.dialog.addEventListener('cancel', e => { e.preventDefault(); closeExportDialog(); });

        els.mainBtn?.addEventListener('click', () => {
            if (!pendingExport) return;
            triggerJsonDownload(pendingExport.mainStr, pendingExport.bundle.mainFileName);
            pendingExport.mainDownloaded = true;
            renderExportDialog();
            showToast(say(`${pendingExport.bundle.mainFileName} kaydedildi.`, `${pendingExport.bundle.mainFileName} saved.`), 'success');
        });

        els.idbBtn?.addEventListener('click', async () => {
            if (!pendingExport) return;
            const currentPending = pendingExport;
            triggerJsonDownload(currentPending.idbStr, currentPending.bundle.idbFileName);
            currentPending.idbDownloaded = true;
            await finalizeBackupCounter(currentPending);
            if (pendingExport === currentPending) renderExportDialog();
            showToast(say(`${currentPending.bundle.idbFileName} kaydedildi.`, `${currentPending.bundle.idbFileName} saved.`), 'success');
        });
    }

    async function exportDualBackup() {
        let bundle;
        try {
            bundle = await buildDualBackupPayloads(new Date());
        } catch (err) {
            console.error('Dual backup preparation failed:', err);
            showToast(
                say(
                    'Tahlil ve ek belgeler (IndexedDB) okunamadığı için yedekleme tamamlanamadı.',
                    'Backup failed because lab attachments (IndexedDB) could not be read.'
                ),
                'error'
            );
            throw err;
        }
        const mainStr = JSON.stringify(bundle.mainPayload, null, 2);
        const idbStr = JSON.stringify(bundle.idbPayload, null, 2);

        triggerJsonDownload(mainStr, bundle.mainFileName);

        const els = getExportDialogEls();
        if (els.dialog) {
            pendingExport = { bundle, mainStr, idbStr, mainDownloaded: true, idbDownloaded: false, counterPersisted: false };
            bindExportDialogOnce();
            renderExportDialog();
            if (!els.dialog.open) els.dialog.showModal();
            window.GLKTransition?.enter?.(els.dialog);
            showToast(
                say(
                    `1. dosya (${bundle.mainFileName}) kaydedildi. 2. dosya (${bundle.idbFileName}) için pencerede "2. Dosyayı Kaydet"e dokunun.`,
                    `1st file (${bundle.mainFileName}) saved. Tap "Save 2nd File" in the dialog for ${bundle.idbFileName}.`
                ),
                'info'
            );
        } else {
            await new Promise(resolve => setTimeout(resolve, 350));
            triggerJsonDownload(idbStr, bundle.idbFileName);
            await persistCounterMeta(bundle.counter, bundle.dateStamp, bundle.exportedAt);
            markBackupCompleted();
            showToast(
                say(
                    `2 yedek dosyası kaydedildi: ${bundle.mainFileName} ve ${bundle.idbFileName}`,
                    `2 backup files saved: ${bundle.mainFileName} and ${bundle.idbFileName}`
                ),
                'success'
            );
        }
        return bundle;
    }

    function isIdbBackupPayload(fileName, parsed) {
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
        if (parsed.backupKind === 'glk_lab_idb') return true;
        if (/tahlil\.idb\.json$/i.test(String(fileName || ''))) return true;
        if (Array.isArray(parsed.labAttachments) && !Object.hasOwn(parsed, 'sugarData') && !Object.hasOwn(parsed, 'userProfile')) return true;
        return false;
    }

    function deriveExpectedIdbFileName(mainFileName, mainParsed) {
        const meta = mainParsed?.backupMeta;
        if (meta && typeof meta.idbFileName === 'string' && meta.idbFileName.trim()) return meta.idbFileName.trim();
        if (meta && meta.counterStr && meta.dateStamp) return `${meta.counterStr}GLK${meta.dateStamp}Tahlil.idb.json`;
        const clean = String(mainFileName || '').trim();
        const match = clean.match(/^(\d{3}GLK\d{6})\.json$/i);
        if (match) return `${match[1]}Tahlil.idb.json`;
        return `${clean.replace(/\.json$/i, '') || '999GLK000000'}Tahlil.idb.json`;
    }

    function deriveExpectedMainFileName(idbFileName, idbParsed) {
        const meta = idbParsed?.backupMeta;
        if (meta && typeof meta.mainFileName === 'string' && meta.mainFileName.trim()) return meta.mainFileName.trim();
        if (meta && meta.counterStr && meta.dateStamp) return `${meta.counterStr}GLK${meta.dateStamp}.json`;
        const clean = String(idbFileName || '').trim();
        const match = clean.match(/^(.+?)Tahlil\.idb\.json$/i);
        if (match) return `${match[1]}.json`;
        return clean.replace(/\.idb\.json$/i, '.json') || '999GLK000000.json';
    }

    function validateIdbBackupPayload(parsed) {
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid IDB backup');
        if (!Array.isArray(parsed.labAttachments)) throw new Error('Missing labAttachments');
        if (!window.LabAttachmentStore?.validateBackupEntries(parsed.labAttachments)) {
            throw new Error('Invalid labAttachments entries');
        }
        return true;
    }

    function checkPairMatch(mainObj, idbObj) {
        const expectedIdbName = deriveExpectedIdbFileName(mainObj.fileName, mainObj.parsed);
        const expectedMainName = deriveExpectedMainFileName(idbObj.fileName, idbObj.parsed);
        const mMeta = mainObj.parsed?.backupMeta;
        const iMeta = idbObj.parsed?.backupMeta;
        if (mMeta?.pairId && iMeta?.pairId) {
            return {
                matched: String(mMeta.pairId) === String(iMeta.pairId),
                expectedIdbName,
                expectedMainName
            };
        }
        if (mMeta?.counterStr && mMeta?.dateStamp && iMeta?.counterStr && iMeta?.dateStamp) {
            return {
                matched: String(mMeta.counterStr) === String(iMeta.counterStr) && String(mMeta.dateStamp) === String(iMeta.dateStamp),
                expectedIdbName,
                expectedMainName
            };
        }
        const idbLower = String(idbObj.fileName || '').trim().toLowerCase();
        const expectedLower = expectedIdbName.toLowerCase();
        const mainLower = String(mainObj.fileName || '').trim().toLowerCase();
        const expectedMainLower = expectedMainName.toLowerCase();
        return {
            matched: idbLower === expectedLower || mainLower === expectedMainLower,
            expectedIdbName,
            expectedMainName
        };
    }

    function readFileAsJson(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error('File read failed'));
            reader.onload = () => {
                try {
                    const parsed = JSON.parse(String(reader.result || ''));
                    resolve({ fileName: file.name || 'backup.json', parsed });
                } catch (err) {
                    reject(err);
                }
            };
            reader.readAsText(file);
        });
    }

    function refreshAllViewsAfterRestore() {
        try { if (typeof FoodLibraryManager !== 'undefined') FoodLibraryManager.init(); } catch (_) {}
        try { if (typeof loadProfile === 'function') loadProfile(); } catch (_) {}
        try { if (typeof renderList === 'function') renderList(); } catch (_) {}
        try { if (typeof renderCustomSymptoms === 'function') renderCustomSymptoms(); } catch (_) {}
        try { if (typeof renderMainPageMeds === 'function') renderMainPageMeds(); } catch (_) {}
        try { if (typeof updateHeaderStats === 'function') updateHeaderStats(); } catch (_) {}
        try { if (typeof updateCharts === 'function') updateCharts(); } catch (_) {}
        try {
            if (typeof initSortableCards === 'function') {
                initSortableCards('sortableCards', 'cardOrder');
                initSortableCards('sortableTodaySummary', 'todaySummaryCardOrder');
            }
        } catch (_) {}
        try { window.SleepTracker?.render?.(); } catch (_) {}
        try { window.BodyTracker?.refresh?.(); } catch (_) {}
        try { window.BodyTracker?.previewFat?.(); } catch (_) {}
        try { window.MedicationModule?.render?.(); } catch (_) {}
        try { window.CentralMedTracker?.refreshAll?.(); } catch (_) {}
        try { window.ProfilePage?.applyModules?.(); } catch (_) {}
        try { window.GLKOAITestLanguage?.apply?.(); } catch (_) {}
        try { window.AppStore?.emit({ source: 'backupRestore', scope: 'all', fieldKey: 'all', recordId: null }); } catch (_) {}
    }

    function getDialogEls() {
        return {
            dialog: document.getElementById('backupRestoreDialog'),
            title: document.getElementById('backupRestoreTitle'),
            summary: document.getElementById('backupRestoreSummary'),
            expectedWrap: document.getElementById('backupRestoreExpectedWrap'),
            expectedLabel: document.getElementById('backupRestoreExpectedLabel'),
            expectedFile: document.getElementById('backupRestoreExpectedFile'),
            statusMsg: document.getElementById('backupRestoreStatus'),
            pickPairBtn: document.getElementById('backupRestorePickPairBtn'),
            pickPairInput: document.getElementById('importPairFile'),
            skipTriggerBtn: document.getElementById('backupRestoreSkipTriggerBtn'),
            warningBox: document.getElementById('backupRestoreWarningBox'),
            warningText: document.getElementById('backupRestoreWarningText'),
            confirmSkipBtn: document.getElementById('backupRestoreConfirmSkipBtn'),
            cancelBtn: document.getElementById('backupRestoreCancelBtn'),
            closeX: document.getElementById('backupRestoreCloseBtn')
        };
    }

    function renderRestoreDialog() {
        const els = getDialogEls();
        if (!els.dialog || !pendingState) return;
        const { main, idb, errorMessage, showSkipWarning } = pendingState;

        els.title.textContent = say('Yedek Geri Yükleme Doğrulaması', 'Backup Restore Verification');
        els.statusMsg.hidden = !errorMessage;
        els.statusMsg.textContent = errorMessage || '';
        els.statusMsg.className = 'backup-restore-status' + (errorMessage ? ' is-error' : '');

        if (main && !idb) {
            const expectedIdb = deriveExpectedIdbFileName(main.fileName, main.parsed);
            const ts = formatReadableTimestamp(main.parsed?.exportedAt || main.parsed?.backupMeta?.exportedAt);
            const expectedCount = Number(main.parsed?.backupMeta?.attachmentCount);
            const countHint = Number.isFinite(expectedCount) && expectedCount > 0
                ? say(` (${expectedCount} tahlil/ek belge içerir)`, ` (contains ${expectedCount} lab/attachment file(s))`)
                : '';

            els.summary.innerHTML = '';
            const line1 = document.createElement('div');
            line1.className = 'backup-restore-meta-row';
            line1.innerHTML = `<i class="ph-fill ph-check-circle text-emerald-400" aria-hidden="true"></i><span><strong>${say('Seçilen ana yedek:', 'Selected main backup:')}</strong> <code></code></span>`;
            line1.querySelector('code').textContent = main.fileName;
            const line2 = document.createElement('div');
            line2.className = 'backup-restore-meta-sub';
            line2.textContent = `${say('Yedek zamanı:', 'Backup time:')} ${ts}`;
            els.summary.append(line1, line2);

            els.expectedWrap.hidden = false;
            els.expectedLabel.textContent = say(
                `Tahlil, rapor ve ek belgelerin geri yüklenmesi için eşleşen 2. dosyayı seçin${countHint}:`,
                `Select the matching 2nd file to restore lab reports and attachments${countHint}:`
            );
            els.expectedFile.textContent = expectedIdb;

            els.pickPairBtn.hidden = false;
            els.pickPairBtn.innerHTML = `<i class="ph-bold ph-file-plus" aria-hidden="true"></i><span>${say('2. Dosyayı Seç', 'Select 2nd File')}</span>`;

            els.skipTriggerBtn.hidden = !!showSkipWarning;
            els.skipTriggerBtn.textContent = say('İkinci Dosya Yok / Olmadan Devam Et', 'Continue Without 2nd File');

            els.warningBox.hidden = !showSkipWarning;
            els.warningText.textContent = say(
                `UYARI: “${expectedIdb}” dosyası seçilmedi! Devam ederseniz yalnızca ana uygulama ve ölçüm verileri geri yüklenecek; bu yedekteki IndexedDB tahlil PDF ve fotoğraf belgeleri geri yüklenmeyecektir. Onaylıyor musunuz?`,
                `WARNING: “${expectedIdb}” was not selected! If you continue, only the main app and measurement data will be restored; IndexedDB lab PDFs and photos from this backup will NOT be restored. Do you confirm?`
            );
            els.confirmSkipBtn.textContent = say('UYARIYI ONAYLIYORUM, ANA VERİYİ GERİ YÜKLE', 'I CONFIRM, RESTORE MAIN DATA ONLY');
        } else if (idb && !main) {
            const expectedMain = deriveExpectedMainFileName(idb.fileName, idb.parsed);
            const ts = formatReadableTimestamp(idb.parsed?.exportedAt || idb.parsed?.backupMeta?.exportedAt);
            const fileCount = Array.isArray(idb.parsed?.labAttachments) ? idb.parsed.labAttachments.length : 0;

            els.summary.innerHTML = '';
            const line1 = document.createElement('div');
            line1.className = 'backup-restore-meta-row';
            line1.innerHTML = `<i class="ph-fill ph-check-circle text-emerald-400" aria-hidden="true"></i><span><strong>${say('Seçilen tahlil yedeği:', 'Selected lab backup:')}</strong> <code></code></span>`;
            line1.querySelector('code').textContent = idb.fileName;
            const line2 = document.createElement('div');
            line2.className = 'backup-restore-meta-sub';
            line2.textContent = `${say('Yedek zamanı:', 'Backup time:')} ${ts} · ${fileCount} ${say('ek belge', 'attachment(s)')}`;
            els.summary.append(line1, line2);

            els.expectedWrap.hidden = false;
            els.expectedLabel.textContent = say(
                'Geri yüklemeyi tamamlamak için eşleşen ana yedek dosyasını seçin:',
                'Select the matching main backup file to complete restore:'
            );
            els.expectedFile.textContent = expectedMain;

            els.pickPairBtn.hidden = false;
            els.pickPairBtn.innerHTML = `<i class="ph-bold ph-file-plus" aria-hidden="true"></i><span>${say('Ana Yedek Dosyasını Seç', 'Select Main Backup File')}</span>`;
            els.skipTriggerBtn.hidden = true;
            els.warningBox.hidden = true;
        }
    }

    function closeRestoreDialog() {
        const els = getDialogEls();
        pendingState = null;
        if (els.pickPairInput) els.pickPairInput.value = '';
        if (els.dialog?.open) els.dialog.close();
    }

    async function executeFinalRestore(mainObj, idbObj, options = {}) {
        try {
            const externalAttachments = idbObj ? idbObj.parsed.labAttachments : null;
            await DataManager.restoreBackupFull(mainObj.parsed, externalAttachments, options);
            closeRestoreDialog();
            const settingsOverlay = document.getElementById('settingsOverlay');
            if (settingsOverlay && settingsOverlay.style.display === 'flex') {
                settingsOverlay.style.display = 'none';
            }
            const attCount = Array.isArray(externalAttachments) ? externalAttachments.length : 0;
            const msg = idbObj
                ? say(
                    `Yedek eksiksiz geri yüklendi (${mainObj.fileName} + ${attCount} tahlil belgesi).`,
                    `Backup restored completely (${mainObj.fileName} + ${attCount} lab file(s)).`
                )
                : say(
                    `Ana yedek geri yüklendi (${mainObj.fileName}).`,
                    `Main backup restored (${mainObj.fileName}).`
                );
            showToast(msg, 'success');
            return true;
        } catch (error) {
            if (error instanceof AggregateError) {
                showToast(say('Geri yükleme başarısız oldu ve bazı değişiklikler geri alınamadı.', 'Restore failed and some changes could not be reverted.'), 'error');
            } else {
                showToast(say('Bu yedek geri yüklenemedi.', 'Could not restore this backup.'), 'error');
            }
            return false;
        }
    }

    function openRestoreDialog(state) {
        const els = getDialogEls();
        if (!els.dialog) return;
        pendingState = {
            main: state.main || null,
            idb: state.idb || null,
            errorMessage: state.errorMessage || '',
            showSkipWarning: false
        };
        bindDialogOnce();
        renderRestoreDialog();
        if (!els.dialog.open) els.dialog.showModal();
        window.GLKTransition?.enter?.(els.dialog);
    }

    let dialogBound = false;
    function bindDialogOnce() {
        if (dialogBound) return;
        const els = getDialogEls();
        if (!els.dialog) return;
        dialogBound = true;

        els.cancelBtn?.addEventListener('click', closeRestoreDialog);
        els.closeX?.addEventListener('click', closeRestoreDialog);
        els.dialog.addEventListener('cancel', e => { e.preventDefault(); closeRestoreDialog(); });

        els.pickPairBtn?.addEventListener('click', () => {
            if (els.pickPairInput) {
                els.pickPairInput.value = '';
                els.pickPairInput.click();
            }
        });

        els.skipTriggerBtn?.addEventListener('click', () => {
            if (!pendingState || !pendingState.main) return;
            pendingState.showSkipWarning = true;
            pendingState.errorMessage = '';
            renderRestoreDialog();
        });

        els.confirmSkipBtn?.addEventListener('click', async () => {
            if (!pendingState || !pendingState.main || !pendingState.showSkipWarning) return;
            els.confirmSkipBtn.disabled = true;
            try {
                await executeFinalRestore(pendingState.main, null, { skipIdb: true });
            } finally {
                els.confirmSkipBtn.disabled = false;
            }
        });

        els.pickPairInput?.addEventListener('change', async event => {
            const file = event.target?.files?.[0];
            event.target.value = '';
            if (!file || !pendingState) return;
            await handleSecondFileSelected(file);
        });
    }

    async function handleSecondFileSelected(file) {
        if (!pendingState) return;
        let obj;
        try {
            obj = await readFileAsJson(file);
        } catch (_) {
            pendingState.errorMessage = say('Seçilen dosya geçerli bir JSON yedek dosyası değil.', 'Selected file is not a valid JSON backup.');
            renderRestoreDialog();
            return;
        }

        if (pendingState.main && !pendingState.idb) {
            if (!isIdbBackupPayload(obj.fileName, obj.parsed)) {
                const expectedIdb = deriveExpectedIdbFileName(pendingState.main.fileName, pendingState.main.parsed);
                pendingState.errorMessage = say(
                    `Bu dosya tahlil yedeği değil. Lütfen “${expectedIdb}” dosyasını seçin.`,
                    `This is not a lab backup file. Please select “${expectedIdb}”.`
                );
                renderRestoreDialog();
                return;
            }
            try {
                validateIdbBackupPayload(obj.parsed);
            } catch (_) {
                pendingState.errorMessage = say('Tahlil yedek dosyasının içeriği doğrulanamadı.', 'Lab backup file contents could not be validated.');
                renderRestoreDialog();
                return;
            }
            const match = checkPairMatch(pendingState.main, obj);
            if (!match.matched) {
                pendingState.errorMessage = say(
                    `Dosya eşleşmiyor! Seçilen: “${obj.fileName}” — Beklenen: “${match.expectedIdbName}”. Veri yazılmadı.`,
                    `File mismatch! Selected: “${obj.fileName}” — Expected: “${match.expectedIdbName}”. No data was written.`
                );
                renderRestoreDialog();
                return;
            }
            await executeFinalRestore(pendingState.main, obj);
        } else if (pendingState.idb && !pendingState.main) {
            if (isIdbBackupPayload(obj.fileName, obj.parsed)) {
                const expectedMain = deriveExpectedMainFileName(pendingState.idb.fileName, pendingState.idb.parsed);
                pendingState.errorMessage = say(
                    `Ana yedek dosyası bekleniyor. Lütfen “${expectedMain}” dosyasını seçin.`,
                    `Main backup file expected. Please select “${expectedMain}”.`
                );
                renderRestoreDialog();
                return;
            }
            try {
                DataManager._validateBackupPayload(obj.parsed);
            } catch (_) {
                pendingState.errorMessage = say('Ana yedek dosyasının içeriği doğrulanamadı.', 'Main backup file contents could not be validated.');
                renderRestoreDialog();
                return;
            }
            const match = checkPairMatch(obj, pendingState.idb);
            if (!match.matched) {
                pendingState.errorMessage = say(
                    `Dosya eşleşmiyor! Seçilen: “${obj.fileName}” — Beklenen: “${match.expectedMainName}”. Veri yazılmadı.`,
                    `File mismatch! Selected: “${obj.fileName}” — Expected: “${match.expectedMainName}”. No data was written.`
                );
                renderRestoreDialog();
                return;
            }
            await executeFinalRestore(obj, pendingState.idb);
        }
    }

    async function processSelectedFiles(fileList) {
        const files = [...(fileList || [])].filter(Boolean);
        if (!files.length) return;
        let parsedList = [];
        try {
            parsedList = await Promise.all(files.map(readFileAsJson));
        } catch (_) {
            showToast(say('Yedek dosyası okunamadı veya geçersiz JSON.', 'Could not read backup file or invalid JSON.'), 'error');
            return;
        }

        let mainObj = null;
        let idbObj = null;
        for (const item of parsedList) {
            if (isIdbBackupPayload(item.fileName, item.parsed)) {
                if (!idbObj) idbObj = item;
            } else {
                if (!mainObj) mainObj = item;
            }
        }

        if (mainObj) {
            try { DataManager._validateBackupPayload(mainObj.parsed); }
            catch (_) {
                showToast(say('Ana yedek dosyası doğrulanamadı.', 'Main backup file could not be validated.'), 'error');
                return;
            }
        }
        if (idbObj) {
            try { validateIdbBackupPayload(idbObj.parsed); }
            catch (_) {
                showToast(say('Tahlil yedek dosyası doğrulanamadı.', 'Lab backup file could not be validated.'), 'error');
                return;
            }
        }

        if (mainObj && idbObj) {
            const match = checkPairMatch(mainObj, idbObj);
            if (!match.matched) {
                openRestoreDialog({
                    main: mainObj,
                    idb: null,
                    errorMessage: say(
                        `Seçilen iki dosya eşleşmiyor! “${mainObj.fileName}” için beklenen dosya: “${match.expectedIdbName}”. Veri yazılmadı.`,
                        `The two selected files do not match! Expected for “${mainObj.fileName}”: “${match.expectedIdbName}”. No data was written.`
                    )
                });
                return;
            }
            await executeFinalRestore(mainObj, idbObj);
            return;
        }

        if (mainObj && !idbObj) {
            // Never write directly when only the main .json is selected: require paired .idb.json or explicit warning confirmation.
            openRestoreDialog({ main: mainObj, idb: null, errorMessage: '' });
            return;
        }

        if (idbObj && !mainObj) {
            openRestoreDialog({ main: null, idb: idbObj, errorMessage: '' });
            return;
        }

        showToast(say('Geçerli bir yedek dosyası bulunamadı.', 'No valid backup file found.'), 'error');
    }

    function handleFileInputChange(event) {
        const files = event?.target?.files ? [...event.target.files] : [];
        if (event?.target) event.target.value = '';
        if (!files.length) return;
        processSelectedFiles(files);
    }

    return {
        COUNTER_STORAGE_KEY,
        formatCounter,
        formatDateYYMMDD,
        readCounterMeta,
        getNextCounter,
        persistCounterMeta,
        buildDualBackupPayloads,
        exportDualBackup,
        deriveExpectedIdbFileName,
        deriveExpectedMainFileName,
        checkPairMatch,
        processSelectedFiles,
        handleFileInputChange,
        handleSecondFileSelected,
        closeRestoreDialog,
        refreshAllViewsAfterRestore
    };
})();

window.LabDocumentRenderer = (() => {
    let pdfJsPromise = null;

    async function loadPdfJs() {
        if (!pdfJsPromise) {
            pdfJsPromise = import('./assets/libs/pdf.min.mjs')
                .then(mod => {
                    const lib = mod?.getDocument ? mod : (mod?.default || mod);
                    if (lib?.GlobalWorkerOptions) {
                        lib.GlobalWorkerOptions.workerSrc = './assets/libs/pdf.worker.min.mjs';
                    }
                    return lib;
                })
                .catch(err => {
                    pdfJsPromise = null;
                    throw err;
                });
        }
        return pdfJsPromise;
    }

    function readBlobAsDataUrl(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(reader.error || new Error('FileReader failed'));
            reader.readAsDataURL(blob);
        });
    }

    async function blobToImageDataUrl(blob, maxWidth = 1280) {
        if (!blob) return '';
        let objectUrl = '';
        try {
            objectUrl = URL.createObjectURL(blob);
            const img = await new Promise((resolve, reject) => {
                const el = new Image();
                el.onload = () => resolve(el);
                el.onerror = () => reject(new Error('Image decode failed'));
                el.src = objectUrl;
            });
            const natW = img.naturalWidth || img.width || 1;
            const natH = img.naturalHeight || img.height || 1;
            const scale = natW > maxWidth ? (maxWidth / natW) : 1;
            const w = Math.max(1, Math.round(natW * scale));
            const h = Math.max(1, Math.round(natH * scale));
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            if (!ctx) return await readBlobAsDataUrl(blob);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
            canvas.width = 0;
            canvas.height = 0;
            return dataUrl;
        } catch (_) {
            try { return await readBlobAsDataUrl(blob); } catch (__) { return ''; }
        } finally {
            if (objectUrl) {
                try { URL.revokeObjectURL(objectUrl); } catch (_) {}
            }
        }
    }

    function isPdfAttachment(att) {
        const type = String(att?.type || '').toLowerCase();
        const name = String(att?.name || '').toLowerCase();
        return type.includes('pdf') || name.endsWith('.pdf');
    }

    function isImageAttachment(att) {
        const type = String(att?.type || '').toLowerCase();
        const name = String(att?.name || '').toLowerCase();
        return type.startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp)$/i.test(name);
    }

    async function renderPdfPages(blob, options = {}) {
        const maxPages = Number(options.maxPages) > 0 ? Number(options.maxPages) : 12;
        const maxWidth = Number(options.maxWidth) > 0 ? Number(options.maxWidth) : 1200;
        const baseScale = Number(options.scale) > 0 ? Number(options.scale) : 1.45;
        if (!blob) return { pageCount: 0, pages: [], error: 'empty' };
        let pdfDoc = null;
        try {
            const pdfjsLib = await loadPdfJs();
            const raw = new Uint8Array(await blob.arrayBuffer());
            const loadingTask = pdfjsLib.getDocument({
                data: raw,
                useSystemFonts: true,
                disableAutoFetch: true,
                disableStream: true
            });
            pdfDoc = await loadingTask.promise;
            const pageCount = pdfDoc.numPages || 0;
            const limit = Math.min(pageCount, maxPages);
            const pages = [];
            for (let p = 1; p <= limit; p++) {
                const page = await pdfDoc.getPage(p);
                const unscaled = page.getViewport({ scale: 1 });
                const fittedScale = unscaled.width > 0 ? Math.min(baseScale, maxWidth / unscaled.width) : baseScale;
                const viewport = page.getViewport({ scale: Math.max(0.5, fittedScale) });
                const canvas = document.createElement('canvas');
                canvas.width = Math.max(1, Math.round(viewport.width));
                canvas.height = Math.max(1, Math.round(viewport.height));
                const ctx = canvas.getContext('2d', { alpha: false });
                if (ctx) {
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    await page.render({ canvasContext: ctx, viewport }).promise;
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
                    pages.push({ pageNumber: p, dataUrl, width: canvas.width, height: canvas.height });
                }
                canvas.width = 0;
                canvas.height = 0;
                try { page.cleanup?.(); } catch (_) {}
            }
            return { pageCount, pages, truncated: pageCount > limit };
        } catch (err) {
            console.warn('PDF page render fallback:', err);
            return { pageCount: 0, pages: [], error: String(err?.message || err) };
        } finally {
            if (pdfDoc) {
                try { await pdfDoc.destroy(); } catch (_) {}
            }
        }
    }

    async function renderPdfThumbnail(blob, maxWidth = 220) {
        const res = await renderPdfPages(blob, { maxPages: 1, maxWidth, scale: 0.75 });
        return res.pages[0]?.dataUrl || '';
    }

    async function renderLabAttachmentsForReport(labs = [], en = false) {
        const mediaMap = {};
        if (!Array.isArray(labs) || !labs.length) return mediaMap;
        for (const rec of labs) {
            const labId = String(rec.id || '');
            if (!labId) continue;
            const a = rec.answers || {};
            const userTitle = String(a.bundleTitle || a.name || '').trim() || (en ? 'Untitled Lab Record' : 'Başlıksız Tahlil Kaydı');
            let storedItems = [];
            try {
                storedItems = await window.LabAttachmentStore?.getByLabId(labId) || [];
            } catch (_) {
                storedItems = [];
            }
            const renderedItems = [];
            for (const att of storedItems) {
                if (!att || !att.blob) continue;
                if (isImageAttachment(att)) {
                    const dataUrl = await blobToImageDataUrl(att.blob, 1280);
                    if (dataUrl) {
                        renderedItems.push({
                            kind: 'image',
                            id: String(att.id || ''),
                            name: String(att.name || (en ? 'Photo' : 'Fotoğraf')),
                            labTitle: userTitle,
                            dataUrl
                        });
                    }
                } else if (isPdfAttachment(att)) {
                    const pdfRes = await renderPdfPages(att.blob, { maxPages: 12, maxWidth: 1200, scale: 1.45 });
                    renderedItems.push({
                        kind: 'pdf',
                        id: String(att.id || ''),
                        name: String(att.name || 'tahlil.pdf'),
                        labTitle: userTitle,
                        pageCount: pdfRes.pageCount || 0,
                        truncated: !!pdfRes.truncated,
                        pages: pdfRes.pages || []
                    });
                }
            }
            mediaMap[labId] = {
                id: labId,
                title: userTitle,
                entryType: a.entryType === 'bundle' ? 'bundle' : 'single',
                date: String(a.date || '').trim(),
                value: String(a.value || '').trim(),
                note: String(a.note || '').trim(),
                items: renderedItems
            };
        }
        return mediaMap;
    }

    return { loadPdfJs, blobToImageDataUrl, renderPdfPages, renderPdfThumbnail, renderLabAttachmentsForReport, isPdfAttachment, isImageAttachment };
})();

window.AppStore = (() => {
    const listeners = new Set();
    let suppressDepth = 0;

    function clone(val) {
        return JSON.parse(JSON.stringify(val ?? {}));
    }

    function foldLabName(value) {
        return String(value || '').trim().toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i');
    }

    function getCustomLabNames(profile = DataManager.getProfile()) {
        const list = profile?.clinicalWizard?.topics?.tests?.customNames;
        if (!Array.isArray(list)) return [];
        const seen = new Set();
        const result = [];
        for (const item of list) {
            const clean = String(item || '').trim();
            if (!clean) continue;
            const key = foldLabName(clean);
            if (seen.has(key)) continue;
            seen.add(key);
            result.push(clean);
        }
        return result;
    }

    function getLabs(profile = DataManager.getProfile()) {
        const entries = profile?.clinicalWizard?.topics?.tests?.entries;
        if (!Array.isArray(entries)) return [];
        return entries.map(rec => ({
            id: String(rec.id),
            answers: { ...(rec.answers || {}) },
            attachments: Array.isArray(rec.attachments) ? rec.attachments.map(att => ({ ...att })) : [],
            updatedAt: rec.updatedAt || ''
        }));
    }

    function getState() {
        const profile = DataManager.getProfile();
        return {
            profile,
            records: DataManager.getAll(),
            labs: getLabs(profile),
            customLabNames: getCustomLabNames(profile),
            preferences: {
                modules: profile.modulePreferences || {},
                reminderPause: profile.moduleReminderPause || {},
                nutrition: profile.clinicalWizard?.topics?.nutritionPreferences?.answers || profile.nutritionPreferences || {}
            }
        };
    }

    function subscribe(listener) {
        if (typeof listener !== 'function') return () => {};
        listeners.add(listener);
        return () => listeners.delete(listener);
    }

    function emit(detail = {}) {
        const payload = {
            source: detail.source || 'app',
            scope: detail.scope || 'all',
            fieldKey: detail.fieldKey || null,
            recordId: detail.recordId ?? null,
            timestamp: Date.now()
        };
        for (const fn of [...listeners]) {
            try { fn(payload); } catch (err) { console.error('AppStore subscriber error:', err); }
        }
        try {
            window.dispatchEvent(new CustomEvent('stateChanged', { detail: payload }));
        } catch (_) {}
        return payload;
    }

    function _emitFromDataManager(scope) {
        if (suppressDepth > 0) return;
        emit({ source: 'DataManager', scope, fieldKey: null, recordId: null });
    }

    function syncDependents(scope = 'profile') {
        try { if (typeof loadProfile === 'function') loadProfile(); } catch (_) {}
        try { if (typeof updateHeaderStats === 'function') updateHeaderStats(); } catch (_) {}
        try { if (typeof schedulePostMealReminder === 'function') schedulePostMealReminder(); } catch (_) {}
        try { window.BodyTracker?.refresh(); } catch (_) {}
        try { window.BodyTracker?.previewFat(); } catch (_) {}
        try { window.HealthReport?.renderDashboard(); } catch (_) {}
        try { window.MedicationModule?.render(); } catch (_) {}
        try { window.CentralMedTracker?.refreshAll(); } catch (_) {}
        try { window.ProfilePage?.applyModules?.(); } catch (_) {}
    }

    function updateProfile(mutator, meta = {}) {
        const baseline = DataManager.getProfileSnapshot?.() || null;
        const latest = clone(DataManager.getProfile());
        latest.clinicalWizard ||= { version: 3, topics: {} };
        latest.clinicalWizard.topics ||= {};
        mutator(latest);
        const resolvedMeta = typeof meta === 'function' ? (meta(latest) || {}) : (meta || {});
        suppressDepth++;
        let saved;
        try {
            saved = DataManager.saveProfile(latest, baseline);
        } finally {
            suppressDepth--;
        }
        syncDependents(resolvedMeta.scope || 'profile');
        emit({
            source: resolvedMeta.source || 'AppStore',
            scope: resolvedMeta.scope || 'profile',
            fieldKey: resolvedMeta.fieldKey || null,
            recordId: resolvedMeta.recordId ?? null
        });
        return saved;
    }

    function setField(fieldKey, value, meta = {}) {
        const nowIso = new Date().toISOString();
        const nowDate = new Date();
        const localToday = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}-${String(nowDate.getDate()).padStart(2, '0')}`;
        return updateProfile(profile => {
            const topics = profile.clinicalWizard.topics;
            if (fieldKey.startsWith('basic.')) {
                const key = fieldKey.slice(6);
                const basicTopic = (topics.basic ||= { answers: {} });
                basicTopic.answers ||= {};
                basicTopic.updatedAt = nowIso;
                basicTopic.updatedLocalDate = localToday;
                if (['height', 'weight', 'waist'].includes(key)) {
                    const numVal = String(value ?? '').trim() === '' ? '' : Number(String(value).replace(',', '.'));
                    if (numVal !== '' && (!Number.isFinite(numVal) || numVal <= 0)) throw new Error('Invalid numeric value');
                    basicTopic.answers[key] = numVal;
                    if (key === 'height' || key === 'weight') profile[key] = numVal;
                    if (key === 'waist') {
                        profile.waist = numVal;
                        basicTopic.waistUpdatedAt = nowIso;
                        basicTopic.waistRecordedDate = localToday;
                    }
                    if (key === 'weight' && numVal !== '') {
                        basicTopic.weightRecordedDate = localToday;
                        basicTopic.weightUpdatedAt = nowIso;
                    }
                } else if (key === 'sex') {
                    basicTopic.answers.sex = value;
                    profile.gender = ({ male: 'erkek', female: 'kadın', other: 'other' })[value] || value;
                } else {
                    basicTopic.answers[key] = value;
                    if (key === 'name' || key === 'birth' || key === 'workField' || key === 'workFieldCustom') profile[key] = value;
                }
            } else if (fieldKey.startsWith('restrictions.')) {
                const key = fieldKey.slice(13);
                const resTopic = (topics.restrictions ||= { answers: {} });
                resTopic.answers ||= {};
                resTopic.updatedAt = nowIso;
                resTopic.updatedLocalDate = localToday;
                if (['waterTarget', 'calorieTarget', 'exerciseTarget', 'fluidAmount', 'otherDrinksMl'].includes(key)) {
                    const numVal = String(value ?? '').trim() === '' ? '' : Number(String(value).replace(',', '.'));
                    if (numVal !== '' && (!Number.isFinite(numVal) || numVal <= 0)) throw new Error('Invalid numeric value');
                    resTopic.answers[key] = numVal;
                    if (['waterTarget', 'calorieTarget', 'exerciseTarget'].includes(key)) {
                        profile[key] = numVal;
                    }
                } else {
                    resTopic.answers[key] = Array.isArray(value) ? [...value] : value;
                }
            } else if (fieldKey.startsWith('nutritionPreferences.')) {
                const key = fieldKey.slice(21);
                const nutTopic = (topics.nutritionPreferences ||= { answers: {} });
                nutTopic.answers ||= {};
                nutTopic.answers[key] = Array.isArray(value) ? [...value] : value;
                nutTopic.updatedAt = nowIso;
                nutTopic.updatedLocalDate = localToday;
                profile.nutritionPreferences = clone(nutTopic.answers);
            } else {
                const dot = fieldKey.indexOf('.');
                const topicId = dot >= 0 ? fieldKey.slice(0, dot) : fieldKey;
                const qId = dot >= 0 ? fieldKey.slice(dot + 1) : '';
                if (topicId && qId) {
                    const t = (topics[topicId] ||= {});
                    if (meta.recordId) {
                        t.entries = Array.isArray(t.entries) ? t.entries.slice() : [];
                        const rec = t.entries.find(r => String(r.id) === String(meta.recordId));
                        if (rec) {
                            rec.answers ||= {};
                            rec.answers[qId] = Array.isArray(value) ? [...value] : value;
                            rec.updatedAt = nowIso;
                            rec.updatedLocalDate = localToday;
                        }
                    } else {
                        t.answers ||= {};
                        t.answers[qId] = Array.isArray(value) ? [...value] : value;
                    }
                    t.updatedAt = nowIso;
                    t.updatedLocalDate = localToday;
                }
            }
        }, { ...meta, fieldKey });
    }

    function saveTopicRecord(topicId, recordId, answers, meta = {}) {
        const nowIso = new Date().toISOString();
        const nowDate = new Date();
        const localToday = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}-${String(nowDate.getDate()).padStart(2, '0')}`;
        const finalId = String(recordId || ('e' + Date.now() + Math.random().toString(36).slice(2, 7)));
        updateProfile(profile => {
            const topics = profile.clinicalWizard.topics;
            const t = (topics[topicId] ||= { entries: [] });
            t.entries = Array.isArray(t.entries) ? t.entries.slice() : [];
            const idx = t.entries.findIndex(r => String(r.id) === finalId);
            const cleanAnswers = clone(answers || {});
            if (idx >= 0) {
                t.entries[idx] = { ...t.entries[idx], id: finalId, answers: cleanAnswers, updatedAt: nowIso, updatedLocalDate: localToday, complete: true };
            } else {
                t.entries.push({ id: finalId, answers: cleanAnswers, updatedAt: nowIso, updatedLocalDate: localToday, complete: true });
            }
            t.updatedAt = nowIso;
            t.updatedLocalDate = localToday;
        }, { ...meta, scope: topicId, fieldKey: topicId, recordId: finalId });
        return finalId;
    }

    function deleteTopicRecord(topicId, recordId, meta = {}) {
        const nowIso = new Date().toISOString();
        const nowDate = new Date();
        const localToday = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}-${String(nowDate.getDate()).padStart(2, '0')}`;
        const targetId = String(recordId);
        updateProfile(profile => {
            const t = profile.clinicalWizard?.topics?.[topicId];
            if (!t || !Array.isArray(t.entries)) return;
            t.entries = t.entries.filter(r => String(r.id) !== targetId);
            t.updatedAt = nowIso;
            t.updatedLocalDate = localToday;
        }, { ...meta, scope: topicId, fieldKey: topicId, recordId: targetId });
        return true;
    }

    async function saveLab(entry, filesToAdd = [], attachmentIdsToRemove = [], meta = {}) {
        const recordId = String(entry.id || ('lab-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7)));
        const removeSet = new Set((attachmentIdsToRemove || []).map(String));
        const existingLabs = getLabs();
        const existingRec = existingLabs.find(r => String(r.id) === recordId);
        const keptAttachments = (existingRec?.attachments || []).filter(att => !removeSet.has(String(att.id)));
        const addedAttachments = [];

        try {
            for (const file of (filesToAdd || [])) {
                if (!file) continue;
                const stored = await window.LabAttachmentStore.put({
                    id: 'att-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8),
                    labId: recordId,
                    name: file.name || (file.type === 'application/pdf' ? 'tahlil.pdf' : 'tahlil.jpg'),
                    type: file.type || 'application/octet-stream',
                    size: file.size || 0,
                    blob: file
                });
                addedAttachments.push(stored);
                keptAttachments.push(stored);
            }
        } catch (putErr) {
            for (const added of addedAttachments) {
                try { await window.LabAttachmentStore?.remove(added.id); } catch (_) {}
            }
            throw putErr;
        }

        const nowIso = new Date().toISOString();
        const localToday = new Date().toLocaleDateString('en-CA');
        const entryType = (entry.entryType === 'bundle' || entry.answers?.entryType === 'bundle') ? 'bundle' : 'single';
        const resolvedName = String(
            entryType === 'bundle'
                ? (entry.bundleTitle ?? entry.name ?? entry.answers?.bundleTitle ?? entry.answers?.name ?? '')
                : (entry.name ?? entry.answers?.name ?? '')
        ).trim();
        const nextEntry = {
            id: recordId,
            answers: {
                entryType,
                name: resolvedName,
                ...(entryType === 'bundle' ? { bundleTitle: resolvedName } : {}),
                date: String(entry.date ?? entry.answers?.date ?? localToday).trim(),
                value: entryType === 'bundle' ? '' : String(entry.value ?? entry.answers?.value ?? '').trim(),
                note: String(entry.note ?? entry.answers?.note ?? '').trim()
            },
            attachments: keptAttachments,
            updatedAt: nowIso
        };

        try {
            updateProfile(profile => {
                const testsTopic = (profile.clinicalWizard.topics.tests ||= { entries: [] });
                testsTopic.entries = Array.isArray(testsTopic.entries) ? testsTopic.entries.slice() : [];
                const idx = testsTopic.entries.findIndex(r => String(r.id) === recordId);
                if (idx >= 0) testsTopic.entries[idx] = nextEntry;
                else testsTopic.entries.unshift(nextEntry);
                testsTopic.updatedAt = nowIso;
                testsTopic.updatedLocalDate = localToday;
            }, { source: meta.source || 'LabModal', scope: 'labs', fieldKey: 'tests', recordId });
        } catch (saveErr) {
            for (const added of addedAttachments) {
                try { await window.LabAttachmentStore?.remove(added.id); } catch (_) {}
            }
            throw saveErr;
        }

        for (const remId of removeSet) {
            try { await window.LabAttachmentStore?.remove(remId); } catch (_) {}
        }

        return nextEntry;
    }

    function revokeAllLabPreviewScopes() {
        for (const scope of ['lab-modal', 'profile-labs', 'report-labs', 'labs-manager-modal', 'lab-viewer']) {
            try { window.LabPreviewRegistry?.revokeScope?.(scope); } catch (_) {}
        }
    }

    async function purgeLabAttachmentsForRecord(rec) {
        if (!rec) return;
        const targetId = String(rec.id || '');
        if (targetId) {
            try { await window.LabAttachmentStore?.deleteByLabId(targetId); } catch (_) {}
        }
        const attList = Array.isArray(rec.attachments) ? rec.attachments : [];
        for (const att of attList) {
            const attId = att && att.id !== undefined ? String(att.id) : '';
            if (!attId) continue;
            try { await window.LabAttachmentStore?.remove(attId); } catch (_) {}
        }
        if (targetId) {
            try { window.HealthReport?.setLabExcluded?.(targetId, false); } catch (_) {}
        }
    }

    async function deleteLab(recordId, meta = {}) {
        const targetId = String(recordId);
        const existingRec = getLabs().find(r => String(r.id) === targetId) || { id: targetId, attachments: [] };
        const nowIso = new Date().toISOString();
        const localToday = new Date().toLocaleDateString('en-CA');
        updateProfile(profile => {
            const testsTopic = profile.clinicalWizard?.topics?.tests;
            if (!testsTopic || !Array.isArray(testsTopic.entries)) return;
            testsTopic.entries = testsTopic.entries.filter(r => String(r.id) !== targetId);
            testsTopic.updatedAt = nowIso;
            testsTopic.updatedLocalDate = localToday;
        }, { source: meta.source || 'LabModal', scope: 'labs', fieldKey: 'tests', recordId: targetId });
        await purgeLabAttachmentsForRecord(existingRec);
        revokeAllLabPreviewScopes();
        return true;
    }

    function addCustomLabName(rawName, meta = {}) {
        const clean = String(rawName || '').trim();
        if (!clean) return '';
        const key = foldLabName(clean);
        const existing = getCustomLabNames();
        const match = existing.find(item => foldLabName(item) === key);
        if (match) return match;
        const nowIso = new Date().toISOString();
        const localToday = new Date().toLocaleDateString('en-CA');
        updateProfile(profile => {
            const testsTopic = (profile.clinicalWizard.topics.tests ||= { entries: [] });
            const current = Array.isArray(testsTopic.customNames) ? testsTopic.customNames.slice() : [];
            if (!current.some(item => foldLabName(item) === key)) {
                current.push(clean);
            }
            testsTopic.customNames = current;
            testsTopic.updatedAt = nowIso;
            testsTopic.updatedLocalDate = localToday;
        }, { source: meta.source || 'LabNamePicker', scope: 'labCustomNames', fieldKey: 'tests.customNames' });
        return clean;
    }

    function renameCustomLabName(oldName, newName, meta = {}) {
        const oldClean = String(oldName || '').trim();
        const newClean = String(newName || '').trim();
        if (!oldClean || !newClean) return '';
        const oldKey = foldLabName(oldClean);
        const newKey = foldLabName(newClean);
        const isPreset = !!meta.isPreset;
        const nowIso = new Date().toISOString();
        const localToday = new Date().toLocaleDateString('en-CA');
        let entriesTouched = false;
        updateProfile(profile => {
            const testsTopic = (profile.clinicalWizard.topics.tests ||= { entries: [] });
            const current = Array.isArray(testsTopic.customNames) ? testsTopic.customNames.slice() : [];
            const nextCustom = [];
            const seen = new Set();
            let replaced = false;
            for (const item of current) {
                const c = String(item || '').trim();
                if (!c) continue;
                const k = foldLabName(c);
                if (k === oldKey) {
                    if (!isPreset && !seen.has(newKey)) {
                        nextCustom.push(newClean);
                        seen.add(newKey);
                    }
                    replaced = true;
                    continue;
                }
                if (!seen.has(k)) {
                    nextCustom.push(c);
                    seen.add(k);
                }
            }
            if (!replaced && !isPreset && !seen.has(newKey)) {
                nextCustom.push(newClean);
            }
            testsTopic.customNames = nextCustom;
            if (Array.isArray(testsTopic.entries)) {
                for (const rec of testsTopic.entries) {
                    if (!rec?.answers || rec.answers.entryType === 'bundle') continue;
                    if (foldLabName(rec.answers.name) === oldKey) {
                        rec.answers.name = newClean;
                        rec.updatedAt = nowIso;
                        rec.updatedLocalDate = localToday;
                        entriesTouched = true;
                    }
                }
            }
            testsTopic.updatedAt = nowIso;
            testsTopic.updatedLocalDate = localToday;
        }, () => ({ source: meta.source || 'LabNamePicker', scope: entriesTouched ? 'labs' : 'labCustomNames', fieldKey: entriesTouched ? 'tests' : 'tests.customNames' }));
        return newClean;
    }

    async function deleteCustomLabName(rawName, meta = {}) {
        const clean = String(rawName || '').trim();
        const targetKey = foldLabName(clean);
        if (!targetKey) return false;
        const deleteMatchingLabs = !!meta.deleteMatchingLabs;
        const matching = deleteMatchingLabs
            ? getLabs().filter(rec => rec?.answers?.entryType !== 'bundle' && foldLabName(rec?.answers?.name) === targetKey)
            : [];
        const nowIso = new Date().toISOString();
        const localToday = new Date().toLocaleDateString('en-CA');
        let removedEntriesCount = 0;
        updateProfile(profile => {
            const testsTopic = (profile.clinicalWizard.topics.tests ||= { entries: [] });
            if (Array.isArray(testsTopic.customNames)) {
                testsTopic.customNames = testsTopic.customNames.filter(item => foldLabName(item) !== targetKey);
            }
            if (deleteMatchingLabs && Array.isArray(testsTopic.entries)) {
                const beforeLen = testsTopic.entries.length;
                testsTopic.entries = testsTopic.entries.filter(rec => {
                    if (rec?.answers?.entryType === 'bundle') return true;
                    return foldLabName(rec?.answers?.name) !== targetKey;
                });
                removedEntriesCount = beforeLen - testsTopic.entries.length;
            }
            testsTopic.updatedAt = nowIso;
            testsTopic.updatedLocalDate = localToday;
        }, () => ({ source: meta.source || 'LabNamePicker', scope: removedEntriesCount > 0 ? 'labs' : 'labCustomNames', fieldKey: removedEntriesCount > 0 ? 'tests' : 'tests.customNames' }));
        if (matching.length) {
            for (const rec of matching) {
                await purgeLabAttachmentsForRecord(rec);
            }
            revokeAllLabPreviewScopes();
        }
        return true;
    }

    return { getState, getLabs, getCustomLabNames, addCustomLabName, renameCustomLabName, deleteCustomLabName, subscribe, emit, _emitFromDataManager, updateProfile, setField, saveTopicRecord, deleteTopicRecord, saveLab, deleteLab };
})();

// Load persisted records before DOMContentLoaded consumers render their cards.
DataManager.init();

// ==========================================
// KANSER ÖYKÜSÜ YÖNETİMİ
// ==========================================

// Fixed placeholder strings only; never translate input values.
function localizedPlaceholder(turkish, english) {
    return window.GLKOAITestLanguage?.currentLang === 'en' ? english : turkish;
}

const CancerHistoryManager = {
    types: {
        mother: [],
        father: []
    },

    // Kanser türü ekleme fonksiyonu
    addType(parent) {
        const listId = parent + 'CancerList';
        const list = document.getElementById(listId);
        if (!list) return;
        
        const index = this.types[parent].length;
        const newItem = { id: Date.now() + index, type: '' };
        this.types[parent].push(newItem);
        
        const div = document.createElement('div');
        div.className = 'flex items-center gap-0.5 mb-0.5';
        div.innerHTML = `
            <input type="text" 
                   class="flex-1 min-w-0 p-2 rounded-lg bg-slate-800 border border-slate-700 text-sm text-white placeholder-slate-500" 
                   placeholder="${localizedPlaceholder('Kanser türü (örn: Meme kanseri)', 'Cancer type (e.g. breast cancer)')}" data-test-placeholder-tr="Kanser türü (örn: Meme kanseri)" data-test-placeholder-en="Cancer type (e.g. breast cancer)"
                   data-id="${newItem.id}"
                   oninput="CancerHistoryManager.updateType('${parent}', ${newItem.id}, this.value)">
            <button onclick="CancerHistoryManager.removeType('${parent}', ${newItem.id})" 
                    class="flex-shrink-0 text-red-400 hover:text-red-300 p-1 transition">
                <i class="ph-fill ph-trash"></i>
            </button>
        `;
        
        list.appendChild(div);
        this.save();
    },

    // Kanser türü güncelleme fonksiyonu
    updateType(parent, id, value) {
        const index = this.types[parent].findIndex(item => item.id === id);
        if (index !== -1) {
            this.types[parent][index].type = value;
            this.save();
        }
    },

    // Kanser türü silme fonksiyonu
    removeType(parent, id) {
        this.types[parent] = this.types[parent].filter(item => item.id !== id);
        this.save();
        this.render(parent);
    },

    // Kanser türlerini render et
    render(parent) {
        const listId = parent + 'CancerList';
        const list = document.getElementById(listId);
        if (!list) return;
        
        list.innerHTML = '';
        this.types[parent].forEach(item => {
            const div = document.createElement('div');
            div.className = 'flex items-center gap-0.5 mb-0.5';
            div.innerHTML = `
                <input type="text" 
                       class="flex-1 min-w-0 p-2 rounded-lg bg-slate-800 border border-slate-700 text-sm text-white" 
                       value="${item.type}"
                       placeholder="${localizedPlaceholder('Kanser türü (örn: Meme kanseri)', 'Cancer type (e.g. breast cancer)')}" data-test-placeholder-tr="Kanser türü (örn: Meme kanseri)" data-test-placeholder-en="Cancer type (e.g. breast cancer)"
                       data-id="${item.id}"
                       oninput="CancerHistoryManager.updateType('${parent}', ${item.id}, this.value)">
                <button onclick="CancerHistoryManager.removeType('${parent}', ${item.id})" 
                        class="flex-shrink-0 text-red-400 hover:text-red-300 p-1 transition">
                    <i class="ph-fill ph-trash"></i>
                </button>
            `;
            list.appendChild(div);
        });
    },

    // Kanser türlerini kaydet
    save() {
        const profile = DataManager.getProfile();
        if (!profile.medicalHistory) profile.medicalHistory = {};
        profile.medicalHistory.cancerTypes = this.types;
        DataManager.saveProfile(profile);
    },

    // Kanser türlerini yükle
    load() {
        const profile = DataManager.getProfile();
        if (profile.medicalHistory && profile.medicalHistory.cancerTypes) {
            this.types = profile.medicalHistory.cancerTypes;
            this.render('mother');
            this.render('father');
        }
    }
};


// ==========================================
// 3.5 LAB KAYIT YÖNETİCİSİ (YENİ)
// ==========================================
const LabHistoryManager = {
    entries: [],
    editingId: null,
    elements: {
        a1c: null,
        ldl: null,
        hdl: null,
        trig: null,
        cholesterol: null,
        gfr: null,
        date: null,
        notes: null,
        checkupEye: null,
        checkupFoot: null,
        checkupCardio: null,
        checkupDental: null,
        vacFlu: null,
        vacPneumonia: null,
        vacTetanus: null,
        vacHepB: null,
        entryId: null,
        saveBtn: null,
        resetBtn: null,
        list: null,
        empty: null,
        count: null,
        form: null
    },

    init() {
        const refs = {
            a1c: 'labA1c', ldl: 'labLDL', hdl: 'labHDL', trig: 'labTrig', cholesterol: 'labCholesterol', gfr: 'labGFR',
            date: 'labDate', notes: 'labNotes', checkupEye: 'checkupEye', checkupFoot: 'checkupFoot',
            checkupCardio: 'checkupCardio', checkupDental: 'checkupDental', vacFlu: 'vacFlu',
            vacPneumonia: 'vacPneumonia', vacTetanus: 'vacTetanus', vacHepB: 'vacHepB', entryId: 'labEntryId',
            saveBtn: 'labSaveBtn', resetBtn: 'labResetBtn', list: 'labHistoryList', empty: 'labHistoryEmpty',
            count: 'labHistoryCount', form: 'labEntryForm'
        };

        Object.entries(refs).forEach(([key, id]) => {
            this.elements[key] = document.getElementById(id);
        });

        if (!this.elements.form) return; // Klinik kart henüz oluşturulmadı

        this.bindEvents();
        this.renderList();
    },

    bindEvents() {
        this.elements.saveBtn?.addEventListener('click', () => this.handleSave());
        this.elements.resetBtn?.addEventListener('click', () => this.clearForm());
        this.elements.list?.addEventListener('click', (event) => this.handleListInteraction(event));
    },

    handleSave() {
        const entry = this.collectFormData();
        if (!entry) return;

        if (this.editingId) {
            const idx = this.entries.findIndex(item => item.id === this.editingId);
            if (idx > -1) {
                entry.createdAt = this.entries[idx].createdAt;
                this.entries[idx] = entry;
            }
        } else {
            entry.createdAt = Date.now();
            this.entries.push(entry);
        }

        this.sortEntries();
        this.renderList();
        this.clearForm();
        showToast('Kaydedildi.', 'success');
    },

    handleListInteraction(event) {
        const button = event?.target?.closest?.('[data-action]');
        if (!button) return;

        const card = button.closest('[data-id]');
        if (!card) return;
        const id = card.dataset.id;

        if (button.dataset.action === 'edit') {
            this.populateForm(id);
        } else if (button.dataset.action === 'delete') {
            if (typeof UIEnhancer !== 'undefined' && typeof UIEnhancer.showConfirm === 'function') {
                UIEnhancer.showConfirm('Seçili laboratuvar kaydını silmek istiyor musunuz?', () => this.deleteEntry(id), 'Lab Kaydı Silinsin mi?', 'Sil', 'bg-red-600');
            }
        }
    },

    deleteEntry(id) {
        this.entries = this.entries.filter(item => item.id !== id);
        if (this.editingId === id) this.clearForm();
        this.renderList();
        showToast('Laboratuvar kaydı silindi.', 'warn');
    },

    collectFormData() {
        if (!this.elements.form) return null;
        const getVal = (el) => (el && typeof el.value === 'string') ? el.value.trim() : '';
        const getNum = (el) => {
            if (!el) return null;
            const raw = el.value.trim();
            if (raw === '') return null;
            const num = Number(raw);
            return Number.isFinite(num) ? num : null;
        };
        const getCheck = (el) => el ? !!el.checked : false;

        const dateValue = getVal(this.elements.date);
        if (!dateValue) {
            showToast('Lütfen laboratuvar tarihi seçin.', 'warn');
            return null;
        }

        const entry = {
            id: this.editingId || `lab-${Date.now()}`,
            date: dateValue,
            dateStamp: this.toTimestamp(dateValue),
            notes: getVal(this.elements.notes),
            // Tüm laboratuvar alanları:
            glucose: getNum(document.getElementById('labGlucose')),
            a1c: getNum(this.elements.a1c),
            insulin: getNum(document.getElementById('labInsulin')),
            ldl: getNum(this.elements.ldl),
            hdl: getNum(this.elements.hdl),
            trig: getNum(this.elements.trig),
            cholesterol: getNum(this.elements.cholesterol),
            vitalBP: getVal(document.getElementById('vitalBP')),
            vitalPulse: getNum(document.getElementById('vitalPulse')),
            vitalWeight: getNum(document.getElementById('vitalWeight')),
            creatinine: getNum(document.getElementById('labCreatinine')),
            gfr: getNum(this.elements.gfr),
            alt: getNum(document.getElementById('labALT')),
            hgb: getNum(document.getElementById('labHgb')),
            tsh: getNum(document.getElementById('labTSH')),
            vitd: getNum(document.getElementById('labVitD')),
            vitb12: getNum(document.getElementById('labVitB12')),
            ferritin: getNum(document.getElementById('labFerritin')),
            checkups: {
                eye: getVal(this.elements.checkupEye),
                foot: getVal(this.elements.checkupFoot),
                cardio: getVal(this.elements.checkupCardio),
                dental: getVal(this.elements.checkupDental)
            },
            vaccinations: {
                flu: getCheck(this.elements.vacFlu),
                pneumonia: getCheck(this.elements.vacPneumonia),
                tetanus: getCheck(this.elements.vacTetanus),
                hepb: getCheck(this.elements.vacHepB)
            }
        };

        return entry;
    },

    populateForm(id) {
        const entry = this.entries.find(item => item.id === id);
        if (!entry) return;

        this.editingId = id;
        if (this.elements.entryId) this.elements.entryId.value = id;

        // Tüm laboratuvar alanlarını forma geri yaz
        this.setInputValue(document.getElementById('labGlucose'), entry.glucose);
        this.setInputValue(this.elements.a1c, entry.a1c);
        this.setInputValue(document.getElementById('labInsulin'), entry.insulin);
        this.setInputValue(this.elements.ldl, entry.ldl);
        this.setInputValue(this.elements.hdl, entry.hdl);
        this.setInputValue(this.elements.trig, entry.trig);
        this.setInputValue(this.elements.cholesterol, entry.cholesterol);
        this.setInputValue(document.getElementById('vitalBP'), entry.vitalBP);
        this.setInputValue(document.getElementById('vitalPulse'), entry.vitalPulse);
        this.setInputValue(document.getElementById('vitalWeight'), entry.vitalWeight);
        this.setInputValue(document.getElementById('labCreatinine'), entry.creatinine);
        this.setInputValue(this.elements.gfr, entry.gfr);
        this.setInputValue(document.getElementById('labALT'), entry.alt);
        this.setInputValue(document.getElementById('labHgb'), entry.hgb);
        this.setInputValue(document.getElementById('labTSH'), entry.tsh);
        this.setInputValue(document.getElementById('labVitD'), entry.vitd);
        this.setInputValue(document.getElementById('labVitB12'), entry.vitb12);
        this.setInputValue(document.getElementById('labFerritin'), entry.ferritin);

        this.setInputValue(this.elements.date, entry.date);
        this.setInputValue(this.elements.notes, entry.notes || '');

        this.setInputValue(this.elements.checkupEye, entry.checkups?.eye || '');
        this.setInputValue(this.elements.checkupFoot, entry.checkups?.foot || '');
        this.setInputValue(this.elements.checkupCardio, entry.checkups?.cardio || '');
        this.setInputValue(this.elements.checkupDental, entry.checkups?.dental || '');

        this.setCheckValue(this.elements.vacFlu, entry.vaccinations?.flu);
        this.setCheckValue(this.elements.vacPneumonia, entry.vaccinations?.pneumonia);
        this.setCheckValue(this.elements.vacTetanus, entry.vaccinations?.tetanus);
        this.setCheckValue(this.elements.vacHepB, entry.vaccinations?.hepb);

        if (this.elements.saveBtn) {
            const isEn = window.GLKOAITestLanguage?.currentLang === 'en';
            this.elements.saveBtn.innerHTML = `<i class="ph-bold ph-floppy-disk"></i> ${isEn ? 'Update' : 'Güncelle'}`;
            this.elements.saveBtn.classList.add('bg-emerald-600');
        }
    },

    clearForm() {
        Object.values(this.elements).forEach(el => {
            if (!el) return;
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                if (el.type === 'checkbox') {
                    el.checked = false;
                } else if (el.type !== 'hidden') {
                    el.value = '';
                }
            }
        });
        // Tahlil tarihi kutusuna bugünün tarihini ata
        if (this.elements.date) {
            const today = new Date();
            const yyyy = today.getFullYear();
            const mm = String(today.getMonth() + 1).padStart(2, '0');
            const dd = String(today.getDate()).padStart(2, '0');
            this.elements.date.value = `${yyyy}-${mm}-${dd}`;
        }
        if (this.elements.entryId) this.elements.entryId.value = '';
        this.editingId = null;
        if (this.elements.saveBtn) {
            const isEn = window.GLKOAITestLanguage?.currentLang === 'en';
            this.elements.saveBtn.innerHTML = `<i class="ph-bold ph-floppy-disk"></i> ${isEn ? 'Save' : 'Kaydet'}`;
            this.elements.saveBtn.classList.remove('bg-emerald-600');
        }
    },

    sortEntries() {
        this.entries.sort((a, b) => {
            if (b.dateStamp !== a.dateStamp) return b.dateStamp - a.dateStamp;
            return (b.createdAt || 0) - (a.createdAt || 0);
        });
    },

    renderList() {
        if (!this.elements.list) return;
        this.sortEntries();
        this.elements.list.innerHTML = '';

        const isEn = window.GLKOAITestLanguage?.currentLang === 'en';
        const hasEntries = this.entries.length > 0;
        if (this.elements.empty) this.elements.empty.classList.toggle('hidden', hasEntries);
        if (this.elements.count) this.elements.count.textContent = hasEntries ? (isEn ? `${this.entries.length} ${this.entries.length === 1 ? 'record' : 'records'}` : `${this.entries.length} kayıt`) : '';

        if (!hasEntries) return;

        this.entries.forEach(entry => {
            const details = document.createElement('details');
            details.className = 'lab-history-card border border-slate-700/60 rounded-2xl bg-slate-900/50 p-0 space-y-0 shadow-md shadow-slate-900/20';
            details.dataset.id = entry.id;

            const summary = document.createElement('summary');
            summary.className = 'flex flex-wrap items-start justify-between gap-3 p-4 cursor-pointer select-none';
            summary.innerHTML = `
                <div>
                    <div class="text-sm font-black text-blue-200 tracking-wide">${entry.date ? this.formatDate(entry.date) : (isEn ? 'Date not specified' : 'Tarih belirtilmedi')}</div>
                    ${entry.notes ? `<p class="text-[11px] text-slate-400 mt-1 leading-snug">${escapeHtml(entry.notes)}</p>` : ''}
                </div>
                <div class="flex items-center gap-2">
                    <button type="button" data-action="edit" class="lab-card-btn text-emerald-300 hover:text-emerald-200"><i class="ph-bold ph-pencil"></i></button>
                    <button type="button" data-action="delete" class="lab-card-btn text-red-300 hover:text-red-200"><i class="ph-bold ph-trash"></i></button>
                </div>
            `;
            details.appendChild(summary);

            // Tüm başlıkları ve değerleriyle metrics listesi
            const metrics = [
                { label: 'Lab.Glu(mg/.)', value: entry.glucose },
                { label: 'HbA1c', value: entry.a1c, suffix: '%' },
                { label: 'Lab.İns(Aç)', value: entry.insulin },
                { label: 'LDL', value: entry.ldl },
                { label: 'HDL', value: entry.hdl },
                { label: 'Trigliserid', value: entry.trig },
                { label: 'Kolesterol-T', value: entry.cholesterol },
                { label: 'Tansiyon (S/D)', value: entry.vitalBP },
                { label: 'Nabız', value: entry.vitalPulse },
                { label: 'Kilo (kg)', value: entry.vitalWeight },
                { label: 'Kreatin', value: entry.creatinine },
                { label: 'eGFR', value: entry.gfr },
                { label: 'ALT', value: entry.alt },
                { label: 'Hgb', value: entry.hgb },
                { label: 'TSH', value: entry.tsh },
                { label: 'Vit D', value: entry.vitd },
                { label: 'Vit B12', value: entry.vitb12 },
                { label: 'Ferritin', value: entry.ferritin }
            ];

            const metricsHtml = metrics
                .filter(metric => metric.value !== null && metric.value !== undefined && metric.value !== '')
                .map(metric => `<div class="lab-metric"><span>${metric.label}</span><strong>${metric.value}${metric.suffix || ''}</strong></div>`)
                .join('');

            const checkupLines = [];
            if (entry.checkups?.eye) checkupLines.push(`<span>Göz: ${this.formatDate(entry.checkups.eye)}</span>`);
            if (entry.checkups?.cardio) checkupLines.push(`<span>Kardiyoloji: ${this.formatDate(entry.checkups.cardio)}</span>`);
            if (entry.checkups?.foot) checkupLines.push(`<span>Dahiliye: ${this.formatDate(entry.checkups.foot)}</span>`);
            if (entry.checkups?.dental) checkupLines.push(`<span>Diş: ${this.formatDate(entry.checkups.dental)}</span>`);

            const vaccineBadges = [];
            if (entry.vaccinations?.flu) vaccineBadges.push('Grip');
            if (entry.vaccinations?.pneumonia) vaccineBadges.push('Pnömokok');
            if (entry.vaccinations?.tetanus) vaccineBadges.push('Tetanoz');
            if (entry.vaccinations?.hepb) vaccineBadges.push('Hep-B');

            const detailsBody = document.createElement('div');
            detailsBody.className = 'p-4 pt-0';
            detailsBody.innerHTML = `
                ${metricsHtml ? `<div class="lab-metric-grid">${metricsHtml}</div>` : ''}
                ${checkupLines.length ? `<div class="lab-meta-row">${checkupLines.join('')}</div>` : ''}
                ${vaccineBadges.length ? `<div class="lab-vaccine-row">${vaccineBadges.map(name => `<span>${name}</span>`).join('')}</div>` : ''}
            `;
            details.appendChild(detailsBody);

            this.elements.list.appendChild(details);
        });
    },

    setInputValue(el, value) {
        if (!el) return;
        if (el.type === 'checkbox') {
            el.checked = !!value;
        } else if (el.type === 'range' && el.id === 'sleepHours') {
            el.value = value ?? '';
            const shv = document.getElementById('sleepHoursValue');
            if (shv) shv.textContent = value;
        } else {
            el.value = value ?? '';
        }
    },

    setCheckValue(el, value) {
        if (!el) return;
        el.checked = !!value;
    },

    toTimestamp(dateStr) {
        if (!dateStr) return 0;
        const parsed = new Date(dateStr);
        const stamp = parsed.getTime();
        return Number.isNaN(stamp) ? 0 : stamp;
    },

    formatDate(value) {
        if (!value) return '-';
        const parsed = new Date(value);
        if (Number.isNaN(parsed.getTime())) return value;
        return parsed.toLocaleDateString('tr-TR');
    },

    hydrate(entries = []) {
        if (!Array.isArray(entries)) entries = [];
        this.entries = entries.map(item => ({
            id: item.id || `lab-${Date.now()}-${Math.random().toString(16).slice(2)}`,
            createdAt: item.createdAt || Date.now(),
            date: item.date || '',
            dateStamp: item.dateStamp || this.toTimestamp(item.date || ''),
            notes: item.notes || '',
            glucose: this.asNumber(item.glucose),
            a1c: this.asNumber(item.a1c),
            insulin: this.asNumber(item.insulin),
            ldl: this.asNumber(item.ldl),
            hdl: this.asNumber(item.hdl),
            trig: this.asNumber(item.trig),
            cholesterol: this.asNumber(item.cholesterol),
            vitalBP: item.vitalBP || '',
            vitalPulse: this.asNumber(item.vitalPulse),
            vitalWeight: this.asNumber(item.vitalWeight),
            creatinine: this.asNumber(item.creatinine),
            gfr: this.asNumber(item.gfr),
            alt: this.asNumber(item.alt),
            hgb: this.asNumber(item.hgb),
            tsh: this.asNumber(item.tsh),
            vitd: this.asNumber(item.vitd),
            vitb12: this.asNumber(item.vitb12),
            ferritin: this.asNumber(item.ferritin),
            checkups: {
                eye: item.checkups?.eye || '',
                foot: item.checkups?.foot || '',
                cardio: item.checkups?.cardio || '',
                dental: item.checkups?.dental || ''
            },
            vaccinations: {
                flu: !!item.vaccinations?.flu,
                pneumonia: !!item.vaccinations?.pneumonia,
                tetanus: !!item.vaccinations?.tetanus,
                hepb: !!item.vaccinations?.hepb
            }
        }));
        this.renderList();
    },

    hydrateFromLegacy(legacy = {}) {
        const fallback = [];
        if (legacy.labs || legacy.screenings || legacy.vaccinations) {
            fallback.push({
                id: `lab-${Date.now()}`,
                createdAt: Date.now(),
                date: legacy.labs?.date || '',
                dateStamp: this.toTimestamp(legacy.labs?.date || ''),
                notes: legacy.labs?.notes || '',
                a1c: this.asNumber(legacy.labs?.a1c),
                ldl: this.asNumber(legacy.labs?.ldl),
                hdl: this.asNumber(legacy.labs?.hdl),
                trig: this.asNumber(legacy.labs?.trig),
                cholesterol: this.asNumber(legacy.labs?.cholesterol ?? legacy.labs?.creatinine),
                gfr: this.asNumber(legacy.labs?.gfr),
                checkups: {
                    eye: legacy.screenings?.eye || '',
                    foot: legacy.screenings?.foot || '',
                    cardio: legacy.screenings?.cardio || '',
                    dental: legacy.screenings?.dental || ''
                },
                vaccinations: {
                    flu: !!legacy.vaccinations?.flu,
                    pneumonia: !!legacy.vaccinations?.pneumonia,
                    tetanus: !!legacy.vaccinations?.tetanus,
                    hepb: !!legacy.vaccinations?.hepb
                }
            });
        }
        this.hydrate(fallback);
    },

    asNumber(value) {
        if (value === null || value === undefined || value === '') return null;
        const num = Number(value);
        return Number.isFinite(num) ? num : null;
    },

    getEntries() {
        return this.entries.map(item => ({ ...item }));
    }
};

// ==========================================
// 4. ANAMNEZ YÖNETİMİ
// ==========================================
const AnamnezManager = {
    getFormData() {
        const getVal = (id) => document.getElementById(id)?.value || '';
        const getCheck = (id) => document.getElementById(id)?.checked || false;

        const data = {
            cancerTypes: CancerHistoryManager.types, // Global kanser verisini dahil et
            // Ana öykü
            anamnezMain: getVal('anamnezMain'),
            
            // Mevcut alanlar
            famDiabetes: getVal('famDiabetes'),
            famCancer: getVal('famCancer'),
            smoking: getVal('smoking'),
            smokingDuration: getVal('smokingDuration'),
            smokingAmount: getVal('smokingAmount'),
            alcohol: {
                type: getVal('alcohol'),
                frequency: getVal('alcoholFrequency'),
                intensity: getVal('alcoholIntensity'),
                weeklyDays: getVal('alcoholWeeklyDays'),
                fixedAmount: getVal('alcoholFixedAmount'),
                routineYears: getVal('alcoholRoutineYears'),
                start: getVal('alcoholStart'),
                end: getVal('alcoholEnd'),
                amount: getVal('alcoholAmount'),
                doubleYears: getVal('alcoholDoubleYears'),
                intermittent: getCheck('alcoholIntermittent'),
                frequentDays: getVal('frequentDays'),
                minAmount: getVal('minAmount'),
                maxAmount: getVal('maxAmount'),
                consumptionTime: getVal('consumptionTime')
            },
            physicalActivity: getVal('physicalActivity'),
            sleepHours: getVal('sleepHours'),
            // YENİ: Vücut Kompozisyonu
            bodyFat: getVal('profBodyFat'),
            muscleMass: getVal('profMuscleMass'),
            bmr: getVal('profBMR'),
            
            stressLevel: getVal('stressLevel'),
            comorbidities: getVal('comorbidities'),
            otherMeds: getVal('otherMeds'),
            allergies: getVal('allergies'),
            surgeryHistory: getVal('surgeryHistory'),
            gynecologicalHistory: getVal('gynecologicalHistory'),
            
            // YENİ: Travma ve kaza öyküsü
            trauma: {
                date: getVal('traumaDate'),
                type: getVal('traumaType'),
                disabilityRate: parseInt(getVal('disabilityRate')) || 0,
                fractures: {
                    femur: getCheck('fractureFemur'),
                    hip: getCheck('fractureHip'),
                    coccyx: getCheck('fractureCoccyx'),
                    foot: getCheck('fractureFoot'),
                    arm: getCheck('fractureArm'),
                    shoulder: getCheck('fractureShoulder'),
                    vertebrae: getCheck('fractureVertebrae'),
                    ribs: getCheck('fractureRibs')
                },
                injuries: {
                    lung: getCheck('injuryLung'),
                    spleen: getCheck('injurySpleen'),
                    liver: getCheck('injuryLiver'),
                    other: getCheck('injuryOther')
                },
                implantDetails: getVal('implantDetails')
            },
            
            // YENİ: Yoğun bakım öyküsü
            intensiveCare: {
                icuDays: parseInt(getVal('icuDays')) || 0,
                hospitalDays: parseInt(getVal('hospitalDays')) || 0,
                notes: getVal('icuNotes')
            },
            
            // YENİ: Detaylı sigara öyküsü
            smokingDetails: {
                start: getVal('smokingStart'),
                end: getVal('smokingEnd'),
                amount: parseInt(getVal('smokingAmount')) || 0,
                packYears: getVal('smokingPackYears'),
                intermittent: getCheck('smokingIntermittent')
            },
            
            // YENİ: Ailede kanser öyküsü
            familyCancer: {
                type: getVal('familyCancerType'),
                relation: getVal('familyCancerRelation'),
                age: parseInt(getVal('familyCancerAge')) || 0
            },
            
            // YENİ: İnsülin direnci
            insulinResistance: {
                homair: parseFloat(getVal('homairValue')) || 0,
                date: getVal('homairDate'),
                symptoms: {
                    weightGain: getCheck('irWeightGain'),
                    fatigue: getCheck('irFatigue'),
                    acanthosis: getCheck('irAcanthosis'),
                    pcos: getCheck('irPcos')
                }
            },
            
            // YENİ: Detaylı tansiyon öyküsü
            hypertensionDetails: {
                date: getVal('hypertensionDate'),
                maxReading: getVal('hypertensionMax'),
                type: getVal('hypertensionType'),
                targetOrganDamage: {
                    heart: getCheck('targetHeart'),
                    kidney: getCheck('targetKidney'),
                    eye: getCheck('targetEye'),
                    brain: getCheck('targetBrain')
                }
            },
            
            // YENİ: Nörolojik durum
            neurological: {
                symptoms: {
                    pain: getCheck('neuroPain'),
                    numbness: getCheck('neuroNumbness'),
                    weakness: getCheck('neuroWeakness'),
                    balance: getCheck('neuroBalance')
                },
                notes: getVal('neuroNotes')
            },
            
            // YENİ: Kan sulandırıcı kullanımı
            anticoagulant: {
                start: getVal('anticoagulantStart'),
                reason: getVal('anticoagulantReason')
            },
            
            // YENİ: Laboratuvar geçmişi
            labHistory: LabHistoryManager.getEntries()
        };
        
        return data;
    },

    loadForm() {
        const setVal = (id, val) => {
            const el = document.getElementById(id);
            if (!el) return;
            if (val === null || val === undefined) { el.value = ''; return; }

            // Ön doğrulama: input türüne göre uygun format/arayüzleme yap
            const t = el.type;
            let out = '';
            try {
                const sval = String(val);
                // Eğer gelen değer YYYY-MM veya YYYY-MM-DD formuna benziyorsa
                // ama element tipiyle uyuşmuyorsa sessizce devam et (log kaldırıldı).
                // (Önceden burada uyarı veriliyordu.)
                if (t === 'date') {
                    const s = String(val);
                    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
                        // min/max kontrolü (lexicographic karşılaştırma ISO tarihler için geçerli)
                        if (el.min && s < el.min) { out = ''; }
                        else if (el.max && s > el.max) { out = ''; }
                        else out = s;
                    } else {
                        out = '';
                    }
                } else if (t === 'month') {
                    let s = String(val);
                    if (/^\d{4}-\d{2}$/.test(s)) out = s;
                    else {
                        const m = s.match(/^(\d{4})-(\d{2})/);
                        out = m ? (m[1] + '-' + m[2]) : '';
                    }
                } else if (t === 'number') {
                    const n = Number(val);
                    if (Number.isFinite(n)) {
                        if (el.min !== undefined && el.min !== '' && n < Number(el.min)) out = '';
                        else if (el.max !== undefined && el.max !== '' && n > Number(el.max)) out = '';
                        else out = String(n);
                    } else out = '';
                } else {
                    out = String(val);
                }

                // Nihai atama - tarayıcı hata fırlatırsa catch bloğu yakalar
                el.value = out;
            } catch (err) {
                // Çok nadir: yine de atama başarısız olursa boş bırak ve küçük log
                try { el.value = ''; } catch (e) {}
            }
        };
        const setCheck = (id, val) => { const el = document.getElementById(id); if (el) el.checked = !!val; };

        // Yardımcı dönüşümler: tarih/ay ve sayı benzeri değerleri güvenli forma sok
        const coerceDateValue = (v) => {
            if (v === null || v === undefined || v === '') return '';
            const s = String(v).trim();
            if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
            if (/^\d{4}-\d{2}$/.test(s)) return s + '-01';
            if (/^\d{4}$/.test(s)) return s + '-01-01';
            return '';
        };

        const coerceNumberLike = (v) => {
            if (v === null || v === undefined || v === '') return '';
            const s = String(v).trim();
            const m = s.match(/^(\d{4})/);
            if (m) return m[1];
            const n = Number(s);
            return Number.isFinite(n) ? String(parseInt(n,10)) : '';
        };

        const profile = DataManager.getProfile();
        
        // Kanser türlerini yükle
        CancerHistoryManager.load();

        if (!profile.medicalHistory) return;
        
        const data = profile.medicalHistory;
        
        setVal('anamnezMain', data.anamnezMain);
        
        // Mevcut yükleme kodları
        setVal('famDiabetes', data.famDiabetes || 'yok');
        setVal('famCancer', data.famCancer || 'yok');
        setVal('smoking', data.smoking);
        setVal('smokingDuration', data.smokingDuration);
        setVal('smokingAmount', data.smokingAmount);
        setVal('alcohol', data.alcohol?.type || data.alcohol);
        if (data.alcohol && typeof data.alcohol === 'object') {
            setVal('alcoholFrequency', data.alcohol.frequency);
            setVal('alcoholIntensity', data.alcohol.intensity);
            setVal('alcoholWeeklyDays', data.alcohol.weeklyDays);
            setVal('alcoholFixedAmount', data.alcohol.fixedAmount);
            setVal('alcoholRoutineYears', data.alcohol.routineYears);
            setVal('alcoholStart', coerceNumberLike(data.alcohol.start));
            setVal('alcoholEnd', coerceNumberLike(data.alcohol.end));
            setVal('alcoholAmount', data.alcohol.amount);
            setVal('alcoholDoubleYears', data.alcohol.doubleYears);
            setCheck('alcoholIntermittent', data.alcohol.intermittent);
            setVal('frequentDays', data.alcohol.frequentDays);
            setVal('minAmount', data.alcohol.minAmount);
            setVal('maxAmount', data.alcohol.maxAmount);
            setVal('consumptionTime', data.alcohol.consumptionTime);
        }
        setVal('physicalActivity', data.physicalActivity);
        const shSlider = document.getElementById('sleepHours');
        const shv = document.getElementById('sleepHoursValue');
        if (shSlider && data.sleepHours) {
            shSlider.value = data.sleepHours;
            if (shv) shv.textContent = data.sleepHours;
            // programatik olarak tetikliyoruz
            shSlider.dispatchEvent(new Event('input'));
        }
        setVal('profBodyFat', data.bodyFat);
        setVal('profMuscleMass', data.muscleMass);
        setVal('profBMR', data.bmr);

        if (data.stressLevel) {
            setVal('stressLevel', data.stressLevel);
            const slv = document.getElementById('stressLevelValue'); if(slv) slv.textContent = data.stressLevel;
        }
        setVal('comorbidities', data.comorbidities);
        setVal('otherMeds', data.otherMeds);
        setVal('allergies', data.allergies);
        setVal('surgeryHistory', data.surgeryHistory);
        if (data.gynecologicalHistory) {
            setVal('gynecologicalHistory', data.gynecologicalHistory);
            const gs = document.getElementById('gynecologicalSection'); if(gs) gs.classList.remove('hidden');
        }
        
        // YENİ: Travma ve kaza öyküsü
        if (data.trauma) {
            setVal('traumaDate', coerceDateValue(data.trauma.date));
            setVal('traumaType', data.trauma.type);
            setVal('disabilityRate', data.trauma.disabilityRate);
            if (data.trauma.fractures) {
                setCheck('fractureFemur', data.trauma.fractures.femur);
                setCheck('fractureHip', data.trauma.fractures.hip);
                setCheck('fractureCoccyx', data.trauma.fractures.coccyx);
                setCheck('fractureFoot', data.trauma.fractures.foot);
                setCheck('fractureArm', data.trauma.fractures.arm);
                setCheck('fractureShoulder', data.trauma.fractures.shoulder);
                setCheck('fractureVertebrae', data.trauma.fractures.vertebrae);
                setCheck('fractureRibs', data.trauma.fractures.ribs);
            }
            if (data.trauma.injuries) {
                setCheck('injuryLung', data.trauma.injuries.lung);
                setCheck('injurySpleen', data.trauma.injuries.spleen);
                setCheck('injuryLiver', data.trauma.injuries.liver);
                setCheck('injuryOther', data.trauma.injuries.other);
            }
            setVal('implantDetails', data.trauma.implantDetails);
        }
        
        // YENİ: Yoğun bakım öyküsü
        if (data.intensiveCare) {
            setVal('icuDays', data.intensiveCare.icuDays);
            setVal('hospitalDays', data.intensiveCare.hospitalDays);
            setVal('icuNotes', data.intensiveCare.notes);
        }
        
        // YENİ: Detaylı sigara öyküsü
        if (data.smokingDetails) {
            setVal('smokingStart', coerceNumberLike(data.smokingDetails.start));
            setVal('smokingEnd', coerceNumberLike(data.smokingDetails.end));
            setVal('smokingAmount', data.smokingDetails.amount);
            setVal('smokingPackYears', data.smokingDetails.packYears);
            setCheck('smokingIntermittent', data.smokingDetails.intermittent);
        }
        
        // YENİ: Ailede kanser öyküsü
        if (data.familyCancer) {
            setVal('familyCancerType', data.familyCancer.type);
            setVal('familyCancerRelation', data.familyCancer.relation);
            setVal('familyCancerAge', data.familyCancer.age);
        }
        
        // YENİ: İnsülin direnci
        if (data.insulinResistance) {
            setVal('homairValue', data.insulinResistance.homair);
            setVal('homairDate', coerceDateValue(data.insulinResistance.date));
            if (data.insulinResistance.symptoms) {
                setCheck('irWeightGain', data.insulinResistance.symptoms.weightGain);
                setCheck('irFatigue', data.insulinResistance.symptoms.fatigue);
                setCheck('irAcanthosis', data.insulinResistance.symptoms.acanthosis);
                setCheck('irPcos', data.insulinResistance.symptoms.pcos);
            }
        }
        
        // YENİ: Detaylı tansiyon öyküsü
        if (data.hypertensionDetails) {
            setVal('hypertensionDate', coerceDateValue(data.hypertensionDetails.date));
            setVal('hypertensionMax', data.hypertensionDetails.maxReading);
            setVal('hypertensionType', data.hypertensionDetails.type);
            if (data.hypertensionDetails.targetOrganDamage) {
                setCheck('targetHeart', data.hypertensionDetails.targetOrganDamage.heart);
                setCheck('targetKidney', data.hypertensionDetails.targetOrganDamage.kidney);
                setCheck('targetEye', data.hypertensionDetails.targetOrganDamage.eye);
                setCheck('targetBrain', data.hypertensionDetails.targetOrganDamage.brain);
            }
        }
        
        // YENİ: Nörolojik durum
        if (data.neurological) {
            if (data.neurological.symptoms) {
                setCheck('neuroPain', data.neurological.symptoms.pain);
                setCheck('neuroNumbness', data.neurological.symptoms.numbness);
                setCheck('neuroWeakness', data.neurological.symptoms.weakness);
                setCheck('neuroBalance', data.neurological.symptoms.balance);
            }
            setVal('neuroNotes', data.neurological.notes);
        }
        
        // YENİ: Kan sulandırıcı kullanımı
        if (data.anticoagulant) {
            setVal('anticoagulantStart', data.anticoagulant.start);
            setVal('anticoagulantReason', data.anticoagulant.reason);
        }

        if (typeof LabHistoryManager !== 'undefined') {
            if (Array.isArray(data.labHistory) && data.labHistory.length > 0) {
                LabHistoryManager.hydrate(data.labHistory);
            } else if (data.labs || data.screenings || data.vaccinations) {
                LabHistoryManager.hydrateFromLegacy({
                    labs: data.labs,
                    screenings: data.screenings,
                    vaccinations: data.vaccinations
                });
            } else {
                LabHistoryManager.hydrate([]);
            }
            LabHistoryManager.clearForm();
        }
        
        // Alkol detaylarını göster
        toggleAlcoholDetails();
        
        // Sigara detaylarını göster
        toggleSmokingDetails();
        toggleAlcoholDetails();
    }
};

// ==========================================
// 5. YARDIMCI UI FONKSİYONLARI
// ==========================================
function setText(id, text) { const el = document.getElementById(id); if (el) el.textContent = text; }

// PAKET-YIL HESAPLAMA FONKSİYONU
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
    
    // Ay farkını hesapla
    const months = (endDate.getFullYear() - startDate.getFullYear()) * 12 + 
                   (endDate.getMonth() - startDate.getMonth());
    
    if (months <= 0) return;
    
    const years = months / 12;
    const packYears = (amount * years) / 20; // 1 paket = 20 sigara
    
    resultEl.value = packYears.toFixed(1);
}

// Alkol risk analizi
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

// Sigara alanları değişince paket-yılı hesapla
document.addEventListener('DOMContentLoaded', () => {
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

function toggleDetails(id) {
    const el = document.getElementById(id); if (!el) return;
    const isOpen = el.classList.toggle('details-open');
    if (isOpen && el.parentElement) setTimeout(() => alignOpenedSection(el.parentElement), 100);
}

function alignOpenedSection(section) {
    if (!section || !section.isConnected) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const behavior = reduced ? 'auto' : 'smooth';
    const modal = section.closest('dialog, [role="dialog"], #profileOverlay, #guideOverlay');
    let parent = section.parentElement;
    while (parent && parent !== document.body && parent !== document.documentElement) {
        const overflow = getComputedStyle(parent).overflowY;
        if ((overflow === 'auto' || overflow === 'scroll') && parent.scrollHeight > parent.clientHeight + 1) {
            const top = Math.max(0, parent.scrollTop + section.getBoundingClientRect().top - parent.getBoundingClientRect().top - 10);
            parent.scrollTo({ top, behavior });
            return;
        }
        if (parent === modal) break;
        parent = parent.parentElement;
    }
    if (modal) return;
    const sticky = document.getElementById(mainCurrentView === 'history' ? 'historyControls' : 'stickyHeader');
    const rect = sticky?.getBoundingClientRect();
    const stickyStyle = sticky && rect ? getComputedStyle(sticky) : null;
    const headerOffset=document.getElementById('appHeader')?.getBoundingClientRect().bottom||0;
    const offset = rect && stickyStyle && ['sticky', 'fixed'].includes(stickyStyle.position) && rect.height > 0 && rect.top <= headerOffset+1 && rect.bottom > 0 ? Math.max(rect.bottom,headerOffset) : Math.max(0,headerOffset);
    window.scrollTo({ top: Math.max(0, section.getBoundingClientRect().top + window.scrollY - offset - 10), behavior });
}

document.addEventListener('click', event => {
    if (!event.isTrusted || !(event.target instanceof Element)) return;
    const summary = event.target.closest('summary');
    const section = summary?.parentElement;
    if (!summary || !section || section.tagName !== 'DETAILS' || section.open) return;
    const interactive = event.target.closest('button, a, input, select, textarea');
    if (interactive && summary.contains(interactive)) return;
    setTimeout(() => { if (section.isConnected && section.open) alignOpenedSection(section); }, 120);
}, true);

function closeExpandedSections(container) {
    if (!container) return;
    Array.from(container.querySelectorAll('details[open]')).reverse().forEach(section => section.removeAttribute('open'));
    if (container.tagName === 'DETAILS' && container.open) container.removeAttribute('open');
}

function toggleSmartSection(id, event) {
    if (event) event.preventDefault();
    if(event?.target?.closest('[data-tracking-toggle]'))return;
    const target = document.getElementById(id);
    const allIds = ['glucoseDetails', 'bpDetails', 'nutDetails', 'activityDetails', 'statusDetails', 'sleepDetails', 'medicationDetails','waterTrackingDetails','bodyDetails'];
    if (target.hasAttribute('open')) { closeExpandedSections(target); return; }
    allIds.forEach(oid => { if (oid !== id) closeExpandedSections(document.getElementById(oid)); });
    target.setAttribute('open', '');
    const bodyEl = target.querySelector(':scope > :not(summary)');
    if (bodyEl) window.GLKTransition?.enter(bodyEl);
    if (id === 'bpDetails') renderHomeBpTarget();
}

function renderHomeBpTarget() {
    const card = document.getElementById('bpHomeTargetCard');
    const button = document.getElementById('bpHomeTargetOpen');
    if (!card || !button) return;
    const answers = DataManager.getProfile()?.clinicalWizard?.topics?.hypertension?.answers || {};
    const value = typeof answers.bpHomeTarget === 'string' ? answers.bpHomeTarget.trim() : '';
    const show = answers.bpHomeTargetKnown === 'yes' && !!value && ['current', 'past'].includes(answers.status);
    card.hidden = !show;
    button.hidden = !show;
    if (!show) { const dialog = document.getElementById('bpHomeTargetDialog'); if (dialog?.open) dialog.close(); return; }
    const en = window.GLKOAITestLanguage?.currentLang === 'en';
    document.getElementById('bpHomeTargetLabel').textContent = en ? 'YOUR RECORDED CLINICIAN NOTE' : 'KAYDETTİĞİN UZMAN NOTU';
    const pairs = [...value.matchAll(/(?<![\d])(\d{2,3})\s*\/\s*(\d{2,3})(?![\d])/g)];
    const values = document.getElementById('bpHomeTargetValues');
    const original = document.getElementById('bpHomeTargetValue');
    values.hidden = pairs.length !== 1;
    if (pairs.length === 1) {
        document.getElementById('bpHomeTargetSystolic').textContent = pairs[0][1];
        document.getElementById('bpHomeTargetDiastolic').textContent = pairs[0][2];
    }
    original.hidden = false;
    original.textContent = value;
}
window.renderHomeBpTarget = renderHomeBpTarget;

// 6. ANA UI DEĞİŞKENLERİ VE FONKSİYONLARI
let selectedCategory = '', selectedActivity = '', selectedActivityMood = '', activeFilters = new Set(['glucose', 'pressure', 'nutrition', 'activity', 'symptom', 'medication', 'sleep', 'body']), historyViewMode = 1, currentMedicationIndex = -1;

function setCategory(btn, cat) {
    document.querySelectorAll('.cat-btn').forEach(b => { b.classList.remove('btn-active-cat', 'border-blue-500', 'bg-blue-900/20'); b.classList.add('border-slate-600', 'bg-slate-800'); });
    if (selectedCategory === cat) { selectedCategory = ''; document.getElementById('alarmSection')?.classList.add('hidden'); } 
    else { selectedCategory = cat; btn.classList.remove('border-slate-600', 'bg-slate-800'); btn.classList.add('btn-active-cat'); }
    updateSaveButtonVisibility();
}

function applyMainMedVisual(btn, shouldActivate) {
    if (!btn) return false;
    const isActive = btn.classList.contains('btn-active-med');
    if (isActive === shouldActivate) return false;
    const activeColor = btn.dataset.color || getMedColor(btn.dataset.name || '');
    const baseBorder = btn.dataset.baseBorder || '#334155';
    if (shouldActivate) {
        btn.classList.add('btn-active-med');
        btn.classList.remove('bg-slate-800');
        btn.style.borderColor = activeColor;
        btn.style.boxShadow = `0 0 15px ${activeColor}40`;
    } else {
        btn.classList.remove('btn-active-med');
        if (!btn.classList.contains('bg-slate-800')) btn.classList.add('bg-slate-800');
        btn.style.borderColor = baseBorder;
        btn.style.boxShadow = 'none';
    }
    return true;
}

function applySecondaryMedVisual(btn, shouldActivate) {
    if (!btn) return false;
    const isActive = btn.classList.contains('active');
    if (isActive === shouldActivate) return false;
    const color = btn.dataset.color || getMedColor(btn.dataset.name || '');
    if (shouldActivate) {
        btn.classList.add('active');
        btn.classList.remove('border-slate-700/50', 'bg-slate-800/40');
        btn.style.borderColor = color;
        btn.style.backgroundColor = color + '33';
        btn.style.boxShadow = `0 0 15px ${color}40`;
    } else {
        btn.classList.remove('active');
        if (!btn.classList.contains('border-slate-700/50')) btn.classList.add('border-slate-700/50');
        if (!btn.classList.contains('bg-slate-800/40')) btn.classList.add('bg-slate-800/40');
        btn.style.borderColor = '';
        btn.style.backgroundColor = '';
        btn.style.boxShadow = '';
    }
    return true;
}

function setMedicationSelection(name, shouldActivate) {
    if (!name) return;
    const targetKey = normalizeMedName(name);
    if (!targetKey) return;
    let hasChanged = false;
    document.querySelectorAll('.med-btn, .glucose-med-btn, .bp-med-btn, .nutrition-med-btn, .symptom-med-btn').forEach(btn => {
        if (!btn || !btn.dataset || !btn.dataset.name) return;
        if (normalizeMedName(btn.dataset.name) !== targetKey) return;
        if (btn.classList.contains('med-btn')) {
            if (applyMainMedVisual(btn, shouldActivate)) hasChanged = true;
        } else if (applySecondaryMedVisual(btn, shouldActivate)) {
            hasChanged = true;
        }
    });
    if (hasChanged) {
        updateHeaderDots();
        updateSaveButtonVisibility();
    }
}

// GLİKOZ EKRANI İLAÇ SEÇİMİ
function toggleGlucoseMed(btn) {
    if (!btn) return;
    const shouldActivate = !btn.classList.contains('active');
    setMedicationSelection(btn.dataset.name, shouldActivate);
}

// TANSİYON EKRANI İLAÇ SEÇİMİ
function toggleBpMed(btn) {
    if (!btn) return;
    const shouldActivate = !btn.classList.contains('active');
    setMedicationSelection(btn.dataset.name, shouldActivate);
}

// BESLENME EKRANI İLAÇ SEÇİMİ
function toggleNutritionMed(btn) {
    if (!btn) return;
    const shouldActivate = !btn.classList.contains('active');
    setMedicationSelection(btn.dataset.name, shouldActivate);
}

function setActivity(btn, actName) {
    document.querySelectorAll('.act-btn').forEach(b => { 
        b.classList.remove('btn-active-act', 'border-[#edb015]', 'bg-[#edb015]/20'); 
        b.classList.add('bg-slate-800', 'border-slate-600'); 
    });
    
    if (selectedActivity === actName) { 
        selectedActivity = ''; 
        selectedActivityMood = '';
        applyActivityMoodSelection('');
    } else { 
        selectedActivity = actName; 
        btn.classList.remove('bg-slate-800', 'border-slate-600'); 
        btn.classList.add('btn-active-act', 'border-[#edb015]', 'bg-[#edb015]/20'); 
        selectedActivityMood = '';
        applyActivityMoodSelection('');
    }
    window.ActivityEnergy?.preview();
    updateSaveButtonVisibility();
}

function applyActivityMoodSelection(moodKey) {
    const buttons = document.querySelectorAll('.act-mood-btn');
    buttons.forEach(button => {
        const highlightBorder = button.dataset.highlightBorder;
        const highlightBg = button.dataset.highlightBg;
        const highlightText = button.dataset.highlightText;

        if (highlightBorder) button.classList.remove(highlightBorder);
        if (highlightBg) button.classList.remove(highlightBg);
        if (highlightText) button.classList.remove(highlightText);

        if (!button.classList.contains('bg-slate-800')) button.classList.add('bg-slate-800');
        if (!button.classList.contains('border-slate-600')) button.classList.add('border-slate-600');
        button.classList.remove('border-emerald-500', 'border-amber-500', 'border-rose-500');
        if (!button.classList.contains('text-white')) button.classList.add('text-white');
        button.classList.remove('text-emerald-200', 'text-amber-200', 'text-rose-200');
    });

    if (!moodKey) return;

    const activeBtn = Array.from(buttons).find(btn => btn.dataset.mood === moodKey);
    if (!activeBtn) return;

    const highlightBorder = activeBtn.dataset.highlightBorder;
    const highlightBg = activeBtn.dataset.highlightBg;
    const highlightText = activeBtn.dataset.highlightText;

    activeBtn.classList.remove('bg-slate-800', 'border-slate-600', 'text-white');
    if (highlightBorder) activeBtn.classList.add(highlightBorder);
    if (highlightBg) activeBtn.classList.add(highlightBg);
    if (highlightText) activeBtn.classList.add(highlightText);
}

function setActivityMood(btn, moodKey) {
    if (!btn) return;
    if (selectedActivityMood === moodKey) {
        selectedActivityMood = '';
        applyActivityMoodSelection('');
    } else {
        selectedActivityMood = moodKey;
        applyActivityMoodSelection(moodKey);
    }
    updateSaveButtonVisibility();
}

// AKTİVİTE YÖNETİMİ
function renderActivityButtons() {
    const container = document.getElementById('activityButtons');
    if (!container) return;
    
    let activities = safeParseStorage('activityList', []);
    if (!Array.isArray(activities) || localStorage.getItem('activityList') === null) {
        activities = ['Pedal', 'Yürüyüş'];
        localStorage.setItem('activityList', JSON.stringify(activities));
    }
    
    container.innerHTML = '';
    
    activities.forEach(act => {
        const row = document.createElement('div');
        row.className = 'activity-choice-row';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'act-btn w-full bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white p-2 rounded-xl flex items-center justify-start gap-3 group transition text-left select-none touch-none';
        let longPressed = false;
        btn.onclick = function(event) { if (longPressed) { event.preventDefault(); longPressed = false; return; } setActivity(this, act); };
        
        // İkon belirleme
        let icon = 'ph-person-simple-run';
        const lower = act.toLowerCase();
        if(lower.includes('pedal') || lower.includes('bisiklet')) icon = 'ph-bicycle';
        else if(lower.includes('yürü')) icon = 'ph-footprints';
        else if(lower.includes('yüz')) icon = 'ph-waves';
        else if(lower.includes('ağırlık') || lower.includes('fitness') || lower.includes('egzersiz')) icon = 'ph-barbell';
        else if(lower.includes('yoga')) icon = 'ph-person-simple-tai-chi';
        else if(lower.includes('araba') || lower.includes('sürüş')) icon = 'ph-car';
        
        icon = window.ActivityCatalog?.[window.ActivityEnergy?.category(act)]?.icon || icon;
        btn.innerHTML = `
            <div class="w-8 h-8 rounded-lg bg-[#edb015]/15 flex items-center justify-center text-[#edb015] group-hover:scale-110 transition shrink-0">
                <i class="ph-fill ${icon} text-lg"></i>
            </div>
            <div class="text-xs font-bold activity-display"></div>
        `;
        
        const resolveActivityLabels = (rawAct) => {
            const catalog = window.ActivityCatalog || {};
            const norm = String(rawAct || '').trim().toLocaleLowerCase('tr');
            let matchedItem = null;
            for (const item of Object.values(catalog)) {
                if (!item) continue;
                const trNorm = String(item.tr || '').trim().toLocaleLowerCase('tr');
                const enNorm = String(item.en || '').trim().toLocaleLowerCase('en');
                if (trNorm === norm || enNorm === String(rawAct || '').trim().toLowerCase()) {
                    matchedItem = item;
                    break;
                }
            }
            if (!matchedItem && typeof window.ActivityEnergy?.category === 'function') {
                const catId = window.ActivityEnergy.category(rawAct);
                if (catId && catalog[catId]) {
                    const candidate = catalog[catId];
                    const candTr = String(candidate.tr || '').trim().toLocaleLowerCase('tr');
                    const candEn = String(candidate.en || '').trim().toLowerCase();
                    if (candTr === norm || candEn === String(rawAct || '').trim().toLowerCase()) {
                        matchedItem = candidate;
                    }
                }
            }
            const trLabel = matchedItem?.tr || rawAct;
            const enLabel = matchedItem?.en || (typeof window.GLKOAITestLanguage?.translateStaticToEnglish === 'function' ? window.GLKOAITestLanguage.translateStaticToEnglish(rawAct) : rawAct);
            return { trLabel, enLabel };
        };
        const { trLabel, enLabel } = resolveActivityLabels(act);
        const activityLabel = btn.querySelector('.activity-display');
        if (activityLabel) {
            activityLabel.dataset.testTr = trLabel;
            activityLabel.dataset.testEn = enLabel;
            activityLabel.textContent = window.GLKOAITestLanguage?.currentLang === 'en' ? enLabel : trLabel;
            btn.title = activityLabel.textContent;
        }

        // Uzun basma ile silme
        let pressTimer;
        const startPress = (e) => { if (e.button !== 0) return; longPressed = false; btn.style.transform = "scale(0.95)"; pressTimer = setTimeout(() => { longPressed = true; if (navigator.vibrate) navigator.vibrate(50); deleteActivity(act); btn.style.transform = "scale(1)"; }, 800); };
        const cancelPress = () => { clearTimeout(pressTimer); btn.style.transform = "scale(1)"; };
        btn.addEventListener('pointerdown', startPress); btn.addEventListener('pointerup', cancelPress); btn.addEventListener('pointerleave', cancelPress);
        btn.addEventListener('pointercancel', cancelPress);
        
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'activity-remove-button';
        const removeLabelTr = 'Aktiviteyi sil: ' + trLabel;
        const removeLabelEn = 'Delete activity: ' + enLabel;
        const removeLabel = window.GLKOAITestLanguage?.currentLang === 'en' ? removeLabelEn : removeLabelTr;
        remove.title = removeLabel;
        remove.dataset.testTitleTr = removeLabelTr; remove.dataset.testTitleEn = removeLabelEn;
        remove.dataset.testAriaLabelTr = removeLabelTr; remove.dataset.testAriaLabelEn = removeLabelEn;
        remove.setAttribute('aria-label', removeLabel);
        remove.innerHTML = '<i class="ph-bold ph-trash" aria-hidden="true"></i>';
        remove.addEventListener('click', event => { event.stopPropagation(); deleteActivity(act); });
        row.append(btn, remove);
        container.appendChild(row);
    });
}

function openActivityModal(openerElement = null) {
    const modal = document.getElementById('activityModal');
    if (!modal) return;
    const active = document.activeElement;
    modal.__activityReturnFocus = openerElement?.isConnected ? openerElement : active && active !== document.body ? active : document.querySelector('.activity-add-inline');
    modal.setAttribute('aria-hidden', 'false');
    modal.style.display = 'flex';
    modal.onkeydown = event => {
        const childDialog = event.target?.closest?.('dialog[open]');
        if (childDialog && modal.contains(childDialog)) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            closeModal('activityModal');
            return;
        }
        if (event.key !== 'Tab') return;
        const controls = [...modal.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')]
            .filter(control => control.getClientRects().length && control.getAttribute('aria-hidden') !== 'true');
        if (!controls.length) {
            event.preventDefault();
            modal.focus();
            return;
        }
        const first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && (document.activeElement === first || !controls.includes(document.activeElement))) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && (document.activeElement === last || !controls.includes(document.activeElement))) {
            event.preventDefault();
            first.focus();
        }
    };
    window.ActivityEnergy?.prepareAdd();
    document.getElementById('newActivityInput').focus();
}

function saveNewActivity() {
    const input = document.getElementById('newActivityInput');
    const type = window.ActivityEnergy.typeForSave();
    if (!type) return;
    const definition = window.ActivityCatalog?.[type];
    const isEn = window.GLKOAITestLanguage?.currentLang === 'en';
    const val = input.value.trim() || (isEn ? definition?.en : definition?.tr) || '';
    if (!val) { showToast(isEn ? 'Select an activity type.' : 'Aktivite türünü seç.', 'warn'); return; }
    try {
        window.ActivityEnergy.saveType(val, type);
        let list = safeParseStorage('activityList', []);
        if (!list.includes(val)) { list.push(val); localStorage.setItem('activityList', JSON.stringify(list)); }
        renderActivityButtons(); input.value = ''; closeModal('activityModal');
        window.ActivityEnergy.preview();
    } catch (error) { showToast(error.message || (isEn ? 'Could not save activity.' : 'Aktivite kaydedilemedi.'), 'warn'); }
}

function deleteActivity(name) {
    UIEnhancer.showConfirm(`"${name}" aktivitesi silinsin mi?`, () => {
        let list = safeParseStorage('activityList', []);
        list = list.filter(i => i !== name);
        localStorage.setItem('activityList', JSON.stringify(list));
        if (selectedActivity === name) {
            selectedActivity = ''; selectedActivityMood = '';
            applyActivityMoodSelection('');
            window.ActivityEnergy?.preview();
            updateSaveButtonVisibility();
        }
        renderActivityButtons();
        showToast('Aktivite silindi', 'success');
    });
}

const symptomSeveritySelection = new Map();
let activeSymptomButton = null;
function symptomButtonName(button) { const label=button.querySelector('span'); return (label?.dataset.symptomOriginal || label?.textContent || '').trim(); }
function renderSymptomSeverity() {
    const en=window.GLKOAITestLanguage?.currentLang==='en',labels={mild:en?'Mild':'Hafif',moderate:en?'Moderate':'Orta',severe:en?'Severe':'Şiddetli'};
    const buttons=Array.from(document.querySelectorAll('.sym-btn')), selected=buttons.filter(button=>button.classList.contains('btn-active-sym')).map(symptomButtonName);
    for(const name of symptomSeveritySelection.keys()) if(!selected.includes(name)) symptomSeveritySelection.delete(name);
    for(const button of buttons){const existing=button.querySelector('[data-severity-badge]');if(existing)existing.remove();const level=symptomSeveritySelection.get(symptomButtonName(button));if(button.classList.contains('btn-active-sym')&&labels[level]){const badge=document.createElement('span');badge.dataset.severityBadge='';badge.className='symptom-level-badge';badge.textContent=labels[level];button.appendChild(badge)}}
}
function paintSymptomSeverityDialog() {
    if(!activeSymptomButton)return;const name=symptomButtonName(activeSymptomButton),en=window.GLKOAITestLanguage?.currentLang==='en',heading=document.getElementById('symptomSeverityTitle'),area=document.getElementById('symptomSeverityOptions');
    if(!heading||!area)return;const text=activeSymptomButton.querySelector('span');heading.textContent=(en?text?.dataset.testEn:text?.dataset.testTr)||text?.textContent||name;area.replaceChildren();
    const options=[['mild','Hafif','Mild','ph-smiley-blank','#34d399'],['moderate','Orta','Moderate','ph-smiley-meh','#edb015'],['severe','Şiddetli','Severe','ph-smiley-nervous','#fb7185']];
    for(const [value,tr,eng,icon,color] of options){const button=document.createElement('button');button.type='button';button.className='symptom-dialog-option';button.style.color=color;button.style.borderColor=color;const active=symptomSeveritySelection.get(name)===value;button.style.background=active?color+'33':'#172338';button.setAttribute('aria-pressed',String(active));const glyph=document.createElement('i');glyph.className='ph-fill '+icon;glyph.setAttribute('aria-hidden','true');const label=document.createElement('span');label.textContent=en?eng:tr;button.append(glyph,label);button.addEventListener('click',()=>{if(symptomSeveritySelection.get(name)===value)symptomSeveritySelection.delete(name);else symptomSeveritySelection.set(name,value);paintSymptomSeverityDialog();renderSymptomSeverity()});area.appendChild(button)}
}
function openSymptomSeverity(button) {
    activeSymptomButton=button;paintSymptomSeverityDialog();const dialog=document.getElementById('symptomSeverityDialog');if(dialog&&!dialog.open)dialog.showModal();
}
function closeSymptomSeverity(){const dialog=document.getElementById('symptomSeverityDialog');if(dialog?.open)dialog.close();activeSymptomButton=null;}
function removeSymptomSelection(){const button=activeSymptomButton;closeSymptomSeverity();if(button?.classList.contains('btn-active-sym'))toggleTag(button,'sym',false);}
function toggleTag(el, type, openSeverity = true) {
    const activeClass=type==='diet'?'btn-active-food':'btn-active-sym';
    if(type==='sym'&&openSeverity&&el.classList.contains(activeClass)){openSymptomSeverity(el);return;}
    if(el.classList.contains(activeClass)){el.classList.remove(activeClass);el.classList.add('text-slate-300','bg-slate-900','border-slate-700');}else{el.classList.add(activeClass);el.classList.remove('text-slate-300','bg-slate-900','border-slate-700');}
    if(type==='sym'){renderSymptomSeverity();if(openSeverity&&el.classList.contains(activeClass))openSymptomSeverity(el);}
    updateSaveButtonVisibility();
}
function alignHistoryControls() {
    const controls = document.getElementById('historyControls');
    if (!controls || mainCurrentView !== 'history') return;
    const top = controls.getBoundingClientRect().top;
    if (top > 1) window.scrollTo({ top: Math.max(0, window.scrollY + top), behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
function toggleFilter(type) { if (activeFilters.has(type)) activeFilters.delete(type); else activeFilters.add(type); updateFilterButtons(); renderList(); }
function updateFilterButtons() {
    const controls = { glucose: ['Gluc', 'gluc'], pressure: ['Bp', 'bp'], nutrition: ['Nut', 'nut'], activity: ['Act', 'act'], symptom: ['Sym', 'sym'], medication: ['Med', 'med'], sleep: ['Sleep', 'sleep'], body: ['Body', 'body'] };
    Object.entries(controls).forEach(([type, [id, style]]) => {
        const button = document.getElementById('btnFilter' + id); if (!button) return;
        const active = activeFilters.has(type);
        button.classList.toggle('filter-btn-active', active); button.classList.toggle('filter-' + style, active);
        button.setAttribute('aria-pressed', String(active));
    });
}
function historyRecordMatchesFilters(item, filters) {
    if (!item || !filters || !filters.size) return false;
    if (item.type === 'sleep') return filters.has('sleep');
    if(window.BodyTracker?.isBody(item))return filters.has('body');
    const type = item.type;
    const glucose = type !== 'pressure' && type !== 'activity' && type !== 'nutrition_only' && type !== 'symptom_only' && type !== 'medication_only' && (Number(item.val || item.glucoseVal) > 0 || !!item.category);
    const pressure = type === 'pressure' || (Number(item.sys || item.bpSys) > 0 && Number(item.dia || item.bpDia) > 0);
    const nutrition = type === 'nutrition_only' || (Array.isArray(item.diets) && item.diets.length > 0);
    const activity = type === 'activity' || Number(item.actDuration || item.duration) > 0;
    const symptom = type === 'symptom_only' || (Array.isArray(item.symptoms) && item.symptoms.length > 0);
    const medication = type === 'medication_only' || (typeof item.drugs === 'string' && item.drugs.trim().length > 0);
    return (glucose && filters.has('glucose')) || (pressure && filters.has('pressure')) || (nutrition && filters.has('nutrition')) || (activity && filters.has('activity')) || (symptom && filters.has('symptom')) || (medication && filters.has('medication'));
}

// --- İLAÇ RENKLERİ ---
function stringToColor(str) {
    if (!str) return '#94a3b8';
    let lower = str.toLocaleLowerCase('tr');
    const normalized = lower.replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ı/g, 'i').replace(/i̇/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c');
    if(normalized.includes('glifor') || normalized.includes('metformin') || normalized.includes('diaformin') || normalized.includes('matofin') || normalized.includes('jardiance')) return '#10b981';
    if(normalized.includes('tansiyon') || normalized.includes('delix') || normalized.includes('beloc') || normalized.includes('vasoxen')) return '#ef4444';
    if(normalized.includes('aspirin') || normalized.includes('ecopirin') || normalized.includes('coraspin')) return '#eab308';
    const palette = ['#3b82f6', '#8b5cf6', '#d946ef', '#f97316', '#06b6d4', '#84cc16'];
    let hash = 0; for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
    return palette[Math.abs(hash) % palette.length];
}

// ==========================================
// İLAÇ İSİM NORMALİZASYON FONKSİYONU (YENİ)
// ==========================================
function normalizeMedName(name) {
  if (!name || typeof name !== 'string') return '';
  
  return name
    .toLocaleLowerCase('tr-TR')
    .replace(/\s*[-–]\s*\(.*?\)\s*/g, ' ')      // "- (AÇ)" gibi parantezli kısımları kaldır
    .replace(/\s*\(\s*(aç|tok|sabah|akşam|gece|acik|açık)\s*\)\s*/gi, ' ')  // Zaman belirten parantezler
    .replace(/\s*\d+\s*(mg|ml|gr|mg\/ml|tablet|hap|kapsül|cc|mcg)\s*/gi, ' ')  // Dozaj bilgilerini kaldır
    .replace(/\s+/g, ' ')                     // Çoklu boşlukları tek boşluk yap
    .trim()
    .normalize('NFKD')                        // Unicode normalizasyonu
    .replace(/[^\wçğıöşü]/gi, '')             // Özel karakterleri ve boşlukları kaldır
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/i̇/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .trim();
}

// ==========================================
// İLAÇ MİGRASYON FONKSİYONU (YENİ)
// ==========================================
function migrateMedications() {
  try {
    const profile = safeGetProfile();
    if (!profile?.medications?.length) return;
    
    const uniqueMeds = new Map();
    let hasChanges = false;
    
    // Mevcut listeyi tara ve birleştir
    for (const med of profile.medications) {
        if (!med?.name) continue;

        const normalizedKey = normalizeMedName(med.name);
        if (!normalizedKey) continue;

        if (uniqueMeds.has(normalizedKey)) {
            // Eşleşme bulundu: Mevcut kayıtla birleştir
            const existing = uniqueMeds.get(normalizedKey);
            
            // 1. Aliasları birleştir (Takma adlar)
            const combinedAliases = new Set([
                ...(existing.aliases || []),
                ...(med.aliases || []),
                existing.name,
                med.name,
                normalizedKey
            ]);
            existing.aliases = Array.from(combinedAliases).filter(a => a && a.trim().length > 0);

            // 2. Eksik bilgileri tamamla (Renk, Doz)
            if (!existing.dose && med.dose) existing.dose = med.dose;
            if (!existing.strengthText && med.strengthText) existing.strengthText = med.strengthText;
            if (!existing.wizardSourceId && med.wizardSourceId) existing.wizardSourceId = med.wizardSourceId;
            if (!existing.color && med.color) existing.color = med.color;
            
            // 3. Kategori bayraklarını birleştir (OR mantığı)
            existing.isDiabetesMed = existing.isDiabetesMed || med.isDiabetesMed;
            existing.isGlucoseMed = existing.isGlucoseMed || med.isGlucoseMed;
            existing.isBpMed = existing.isBpMed || med.isBpMed;
            existing.isAnticoagulantMed = existing.isAnticoagulantMed || med.isAnticoagulantMed;
            existing.isOtherMed = existing.isOtherMed || med.isOtherMed;

            hasChanges = true;
        } else {
            // Yeni kayıt olarak ekle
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
    
    // Değişiklik varsa kaydet
    if (hasChanges || uniqueMeds.size !== profile.medications.length) {
        profile.medications = Array.from(uniqueMeds.values());
        safeSaveProfile(profile);
        return true;
    }
  } catch (e) { /* Migration error - no logging */ }
}

// ==========================================
// YEMEK KÜTÜPHANESİ MİGRASYONU (YENİ)
// ==========================================
function migrateFoodLibrary() {
    if (typeof YEMEK_VERITABANI === 'undefined' || !FoodLibraryManager.library) return;
    
    let hasChanges = false;
    const uniqueFoods = new Map();

    // Mevcut kütüphaneyi tara
    FoodLibraryManager.library.forEach(item => {
        if (!item || !item.ad) return;
        
        let finalName = item.ad.trim();
        
        // 1. Veritabanından tam eşleşme (Case-insensitive) bul ve düzelt
        for (const root of YEMEK_VERITABANI.kokler) {
            const match = root.anahtarKelimeler.find(k => k.toLocaleLowerCase('tr') === finalName.toLocaleLowerCase('tr'));
            if (match) {
                // DB'deki yazım şeklini al (Örn: "tavuk sote" -> "Tavuk Sote")
                if (finalName !== match) {
                    finalName = match;
                    hasChanges = true;
                }
                // Kalori eksikse tamamla
                if (item.bazKalori === undefined && root.bazKalori !== undefined) {
                    item.bazKalori = root.bazKalori;
                    hasChanges = true;
                }
                break;
            }
        }

        // 2. Mükerrer kayıtları birleştir
        const key = finalName.toLocaleLowerCase('tr');
        if (uniqueFoods.has(key)) {
            const existing = uniqueFoods.get(key);
            existing.freq = (existing.freq || 0) + (item.freq || 0);
            // Kalori güncellemesi (Eğer mevcut olanda yoksa)
            if (existing.bazKalori === undefined && item.bazKalori !== undefined) existing.bazKalori = item.bazKalori;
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

// YENİ: Profilden kayıtlı rengi kontrol eden fonksiyon (akıllı normalizasyonlu)
function getMedColor(medName) {
  if (!medName || typeof medName !== 'string') {
    return '#94a3b8';
  }
  
  try {
    const profile = (typeof DataManager !== 'undefined') ? DataManager.getProfile() : safeGetProfile();
    
    if (profile?.medications?.length) {
      const searchLower = medName.trim().toLocaleLowerCase('tr-TR');
      const normalizedSearch = normalizeMedName(medName);

      // 1. Adım: İsim üzerinden tam eşleşme (Case insensitive)
      const nameMatch = profile.medications.find(med => 
        med && med.name && med.name.trim().toLocaleLowerCase('tr-TR') === searchLower
      );
      if (nameMatch?.color) return nameMatch.color;

      // 2. Adım: Normalize edilmiş isim üzerinden tam eşleşme
      if (normalizedSearch) {
          const normalizedNameMatch = profile.medications.find(med => 
            med && med.name && normalizeMedName(med.name) === normalizedSearch
          );
          if (normalizedNameMatch?.color) return normalizedNameMatch.color;
      }

      // 3. Adım: Aliases (Takma adlar) üzerinden kontrol
      // Hem ham alias hem de normalize edilmiş alias kontrolü
      const aliasMatch = profile.medications.find(med => {
          if (!med || !med.aliases || !Array.isArray(med.aliases)) return false;
          
          return med.aliases.some(alias => {
              if (!alias) return false;
              // Ham alias kontrolü
              if (alias.trim().toLocaleLowerCase('tr-TR') === searchLower) return true;
              // Normalize alias kontrolü
              if (normalizedSearch && normalizeMedName(alias) === normalizedSearch) return true;
              return false;
          });
      });
      
      if (aliasMatch?.color) return aliasMatch.color;
    }
  } catch (error) {
    // Error handling - no logging
  }
  
  // 4. Hiç eşleşme yoksa otomatik renk
  return stringToColor(medName);
}

// ==========================================
// KAYDET BUTONU GÖRÜNÜRLÜK YÖNETİMİ
// ==========================================
function updateSaveButtonVisibility() {
    window.DurationWheel?.refresh();
    updateMedicationSaveLabels();
    const symptomSave=document.querySelector('[data-independent-save="symptom"]');if(symptomSave)symptomSave.hidden=document.querySelectorAll('.sym-btn.btn-active-sym').length===0;
    const panel = document.getElementById('bottomActionPanel');
    if (!panel) return;
    if (!document.body.classList.contains('edit-mode-active')) { panel.classList.add('hidden'); return; }

    const glucoseVal = document.getElementById('glucoseValue')?.value;
    const bpSys = document.getElementById('bpSys')?.value;
    const bpDia = document.getElementById('bpDia')?.value;
    const actDur = document.getElementById('actDuration')?.value;
    const actGoal = document.getElementById('actGoal')?.value;
    const moodSelected = selectedActivityMood && selectedActivityMood.trim() !== '';
    
    const hasGlucose = glucoseVal && glucoseVal.trim() !== '';
    const hasBp = (bpSys && bpSys.trim() !== '') || (bpDia && bpDia.trim() !== '');
    const hasFood = (typeof FoodLibraryManager !== 'undefined' && FoodLibraryManager.selectedFoods && Object.keys(FoodLibraryManager.selectedFoods).length > 0);
    const hasActivity = (typeof selectedActivity !== 'undefined' && selectedActivity !== '') || (actDur && actDur.trim() !== '') || (actGoal && actGoal.trim() !== '') || moodSelected;
    const hasSymptoms = document.querySelectorAll('.sym-btn.btn-active-sym').length > 0;
    const hasMeds = document.querySelectorAll('.med-btn.btn-active-med, .glucose-med-btn.active, .bp-med-btn.active, .nutrition-med-btn.active, .symptom-med-btn.active').length > 0;
    const isEditMode = document.body.classList.contains('edit-mode-active');

    if (hasGlucose || hasBp || hasFood || hasActivity || hasSymptoms || hasMeds || isEditMode) panel.classList.remove('hidden');
    else panel.classList.add('hidden');
}

const WATER_UNIT_ML = 250;
let reportAverageRange = 7;
let reportAverageFontSyncTimer = null;
const avgNumberFormatter = new Intl.NumberFormat('tr-TR');

// Preserve existing glass convention while treating explicit millilitres as millilitres.
function waterCupsFor(name, unit, amount) {
    if (typeof name !== 'string' || !Number.isFinite(Number(amount)) || Number(amount) <= 0) return 0;
    const normalizedName = name.trim().toLocaleLowerCase('tr');
    if (normalizedName !== 'su' && normalizedName !== 'water' && !(typeof FoodLibraryManager !== 'undefined' && FoodLibraryManager.library.some(food => food.ad === name && food.foodIsWater === true))) return 0;
    const normalizedUnit = String(unit || '').trim().toLocaleLowerCase('tr');
    if (normalizedUnit === 'ml') return Number(amount) / WATER_UNIT_ML;
    if (['l', 'lt', 'litre', 'liter'].includes(normalizedUnit)) return (Number(amount) * 1000) / WATER_UNIT_ML;
    if (normalizedUnit === 'bardak' || normalizedUnit === 'glass') return Number(amount);
    return 0;
}

function computeDailyNutritionTotals(records) {
    const totals = { waterCups: 0, waterMl: 0, calories: 0, unknownCalories: 0 };
    if (!Array.isArray(records) || records.length === 0) return totals;

    records.forEach(record => {
        if (!record || !Array.isArray(record.diets)) return;
        record.diets.forEach(dietStr => {
            if (typeof dietStr !== 'string' || dietStr.trim() === '') return;
            const match = dietStr.match(/(.*) \(([\d\.,]+)\s+(.*)\)/);
            let name = dietStr.trim();
            let amount = 0;
            let unit = '';
            if (match) {
                name = match[1].trim();
                amount = parseFloat(match[2].replace(',', '.'));
                unit = match[3].trim();
            }

            const lowerName = name.toLocaleLowerCase('tr');
            const snap = Array.isArray(record.nutritionSnapshots) ? record.nutritionSnapshots.find(x=>x && x.name===name && x.unit===unit) : null;
            const lowerUnit = String(unit || '').trim().toLocaleLowerCase('tr');
            totals.waterCups += snap?.isWater === true
                ? (lowerUnit === 'ml' ? amount / WATER_UNIT_ML : (['l', 'lt', 'litre', 'liter'].includes(lowerUnit) ? (amount * 1000) / WATER_UNIT_ML : (['bardak', 'glass'].includes(lowerUnit) ? amount : 0)))
                : waterCupsFor(name, unit, amount);

            if (!match || !Number.isFinite(amount) || amount <= 0) return;
            if (snap && Object.prototype.hasOwnProperty.call(snap,'calories')) {
                const stored = snap.calories === null || !Number.isFinite(Number(snap.calories)) || Number(snap.calories)<0 ? null : foodCalories(Number(snap.calories),unit,amount);
                if (stored===null) totals.unknownCalories++; else totals.calories+=stored;
                return;
            }

            let refItem = null;
            if (typeof FoodLibraryManager !== 'undefined' && Array.isArray(FoodLibraryManager.library)) {
                refItem = FoodLibraryManager.library.find(entry => entry?.ad && entry.ad.toLocaleLowerCase('tr') === lowerName) || null;
            }
            if (!refItem && typeof FoodLibraryManager !== 'undefined' && typeof FoodLibraryManager.findInGlobalDB === 'function') {
                const lookup = FoodLibraryManager.findInGlobalDB(name);
                if (lookup && lookup.item) refItem = lookup.item;
            }
            if (!refItem && typeof YEMEK_VERITABANI !== 'undefined') {
                refItem = YEMEK_VERITABANI.kokler.find(f => f.anahtarKelimeler.some(kw => kw.toLocaleLowerCase('tr') === lowerName)) || null;
                if (!refItem) {
                    refItem = YEMEK_VERITABANI.kokler.find(f => f.anahtarKelimeler.some(kw => lowerName.includes(kw.toLocaleLowerCase('tr')))) || null;
                }
            }

            const value = foodCalories(refItem?.bazKalori, unit, amount);
            if (value === null) totals.unknownCalories++; else totals.calories += value;
        });
    });

    totals.waterMl = Math.round(totals.waterCups * WATER_UNIT_ML);
    return totals;
}

function initReportAverageControls() {
    const buttons = document.querySelectorAll('.avg-range-btn');
    if (!buttons.length) return;

    const applyActiveState = (activeRange) => {
        buttons.forEach(btn => {
            const val = parseInt(btn.dataset.averageRange, 10);
            if (Number.isFinite(val) && val === activeRange) {
                btn.classList.add('avg-range-active');
                btn.setAttribute('aria-pressed', 'true');
            } else {
                btn.classList.remove('avg-range-active');
                btn.setAttribute('aria-pressed', 'false');
            }
        });
    };

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const nextRange = parseInt(btn.dataset.averageRange, 10);
            if (!Number.isFinite(nextRange) || nextRange === reportAverageRange) return;
            reportAverageRange = nextRange;
            applyActiveState(reportAverageRange);
            updateReportAverageCards();
        });
    });

    applyActiveState(reportAverageRange);
    updateReportAverageCards();

    const reportSection = document.getElementById('reportSection');
    if (reportSection && typeof MutationObserver !== 'undefined') {
        const observer = new MutationObserver(mutations => {
            for (const mutation of mutations) {
                if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
                    if (!reportSection.classList.contains('hidden')) {
                        scheduleAverageFontSync();
                    }
                }
            }
        });
        observer.observe(reportSection, { attributes: true });
    }

    window.addEventListener('resize', scheduleAverageFontSync);
}

function updateReportAverageCards() {
    const waterEl = document.getElementById('avgWaterValue');
    const calEl = document.getElementById('avgCalorieValue');
    const activityEl = document.getElementById('avgActivityValue');
    const captionEl = document.getElementById('avgRangeCaption');
    if (!waterEl || !calEl || !activityEl || !captionEl) return;

    const isEn = window.GLKOAITestLanguage?.currentLang === 'en';
    const allData = DataManager.getAll();
    const hasData = Array.isArray(allData) && allData.length > 0;
    if (!hasData) {
        waterEl.textContent = '--';
        calEl.textContent = '--';
        activityEl.textContent = '--';
        captionEl.textContent = isEn ? `Last ${reportAverageRange} days - no data` : `Son ${reportAverageRange} gün - veri yok`;
        scheduleAverageFontSync();
        return;
    }

    const msPerDay = 24 * 60 * 60 * 1000;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startTime = today.getTime() - ((reportAverageRange - 1) * msPerDay);

    const dayBuckets = new Map();

    allData.forEach(item => {
        if (!item || typeof item.timestamp !== 'number') return;
        if (item.timestamp < startTime) return;

        let dayKey = item.dateStr;
        if (!dayKey) {
            const dt = new Date(item.timestamp);
            if (Number.isNaN(dt.getTime())) return;
            const dd = String(dt.getDate()).padStart(2, '0');
            const mm = String(dt.getMonth() + 1).padStart(2, '0');
            dayKey = `${dd}.${mm}.${dt.getFullYear()}`;
        }

        if (!dayBuckets.has(dayKey)) {
            dayBuckets.set(dayKey, { waterCups: 0, calories: 0, activityMinutes: 0 });
        }

        const bucket = dayBuckets.get(dayKey);

        if (Array.isArray(item.diets) && item.diets.length > 0) {
            const totals = computeDailyNutritionTotals([item]);
            bucket.waterCups += Number.isFinite(totals.waterCups) ? totals.waterCups : 0;
            bucket.calories += Number.isFinite(totals.calories) ? totals.calories : 0;
        }

        if (item.type === 'activity') {
            const duration = parseFloat(item.duration ?? item.actDuration);
            if (Number.isFinite(duration) && duration > 0) {
                bucket.activityMinutes += duration;
            }
        }
    });

    const dayCount = dayBuckets.size;
    if (dayCount === 0) {
        waterEl.textContent = '--';
        calEl.textContent = '--';
        activityEl.textContent = '--';
        captionEl.textContent = isEn ? `Last ${reportAverageRange} days - no data` : `Son ${reportAverageRange} gün - veri yok`;
        scheduleAverageFontSync();
        return;
    }

    let totalWaterMl = 0;
    let totalCalories = 0;
    let totalActivity = 0;

    dayBuckets.forEach(bucket => {
        totalWaterMl += bucket.waterCups * WATER_UNIT_ML;
        totalCalories += bucket.calories;
        totalActivity += bucket.activityMinutes;
    });

    const avgWaterMl = Math.round(totalWaterMl / dayCount);
    const avgCalories = Math.round(totalCalories / dayCount);
    const avgActivity = Math.round(totalActivity / dayCount);

    waterEl.textContent = `${avgNumberFormatter.format(Math.max(avgWaterMl, 0))} ${isEn ? 'ml/day' : 'ml/gün'}`;
    calEl.textContent = `${avgNumberFormatter.format(Math.max(avgCalories, 0))} ${isEn ? 'kcal/day' : 'kcal/gün'}`;
    activityEl.textContent = `${avgNumberFormatter.format(Math.max(avgActivity, 0))} ${isEn ? 'min/day' : 'dk/gün'}`;
    captionEl.textContent = isEn
        ? `Last ${reportAverageRange} days - ${dayCount} ${dayCount === 1 ? 'day' : 'days'} recorded`
        : `Son ${reportAverageRange} gün - ${dayCount} gün kayıt`;
    scheduleAverageFontSync();
}

function syncAverageCardFontSize() {
    const ids = ['avgWaterValue', 'avgCalorieValue', 'avgActivityValue'];
    const reference = document.getElementById('cvValue') || document.getElementById('recordStatus');
    let fontSize = '';
    let lineHeight = '';

    if (reference) {
        const computed = window.getComputedStyle(reference);
        if (computed) {
            if (computed.fontSize && parseFloat(computed.fontSize) > 0) fontSize = computed.fontSize;
            if (computed.lineHeight && computed.lineHeight !== 'normal') lineHeight = computed.lineHeight;
        }
    }

    if (!fontSize) fontSize = '1.125rem';
    if (!lineHeight) lineHeight = '1.35';

    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.style.fontSize = fontSize;
            el.style.lineHeight = lineHeight;
        }
    });
}

function scheduleAverageFontSync() {
    if (reportAverageFontSyncTimer) clearTimeout(reportAverageFontSyncTimer);
    reportAverageFontSyncTimer = setTimeout(syncAverageCardFontSize, 120);
}

function markBackupCompleted() {
    const now = Date.now();
    try {
        localStorage.setItem('lastBackupAt', String(now));
    } catch (err) {
        // Backup timestamp error - no logging
    }
}

function checkWeeklyBackupReminder(force = false) {
    try {
        const now = new Date();
        const todayKey = now.toISOString().split('T')[0];
        const msPerDay = 86400000;

        if (!force && now.getDay() !== 0) return;

        if (!force) {
            const lastPromptKey = localStorage.getItem('backupReminderLastPrompt');
            if (lastPromptKey === todayKey) return;
        }

        const lastBackupTs = parseInt(localStorage.getItem('lastBackupAt') || '0', 10);
        let shouldPrompt = force;

        if (!shouldPrompt) {
            if (!lastBackupTs) {
                shouldPrompt = true;
            } else if (Number.isFinite(lastBackupTs)) {
                const lastBackupDate = new Date(lastBackupTs);
                const lastBackupKey = Number.isNaN(lastBackupDate.getTime()) ? '' : lastBackupDate.toISOString().split('T')[0];
                if (lastBackupKey !== todayKey) {
                    const diffDays = (now.getTime() - lastBackupTs) / msPerDay;
                    if (diffDays >= 6) shouldPrompt = true;
                }
            }
        }

        if (!shouldPrompt) return;

        if (!force) localStorage.setItem('backupReminderLastPrompt', todayKey);

        UIEnhancer.showConfirm(
            'Verilerinizi haftalık olarak yedeklemenizi öneriyoruz. Şimdi bir kopya oluşturmak ister misiniz?',
            () => { DataManager.exportJSON(); },
            'Veri Yedekleme Zamanı',
            'Şimdi Yedekle',
            'bg-emerald-600'
        );
    } catch (err) {
        // Backup reminder error - no logging
    }
}

// --- MOBİL UYUMLU SU/KALORİ BARI (DÜZELTİLMİŞ) ---
let todaySummaryDisplayedDay = '';
function updateTodaySummaryClock(now = new Date()) {
    const clock = document.getElementById('todaySummaryClock');
    const dateLabel = document.getElementById('todaySummaryDate');
    const english = window.GLKOAITestLanguage?.currentLang === 'en';
    const dayKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    if (clock) clock.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const pageClock = document.getElementById('mainSectionClock');
    if (pageClock) pageClock.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    if (dateLabel) {
        const formatted = new Intl.DateTimeFormat(english ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }).format(now);
        dateLabel.textContent = english ? `${formatted} measurements` : `${formatted} ölçümleri`;
    }
    if (todaySummaryDisplayedDay && todaySummaryDisplayedDay !== dayKey) updateHeaderStats();
    todaySummaryDisplayedDay = dayKey;
}
document.addEventListener('DOMContentLoaded', () => {
    updateTodaySummaryClock();
    const schedule = () => setTimeout(() => { updateTodaySummaryClock(); schedule(); }, 60000 - (Date.now() % 60000));
    schedule();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) updateTodaySummaryClock(); });
}, { once: true });

function initTodaySummaryDetails() {
    const overlay = document.getElementById('todayDetailOverlay');
    const title = document.getElementById('todayDetailTitle');
    const content = document.getElementById('todayDetailContent');
    const close = document.getElementById('todayDetailClose');
    const rows = document.querySelectorAll('#todaySummary .today-summary-row:not(#todaySleepRow)');
    if (!overlay || !title || !content || !close) return;
    let opener = null;
    const hide = () => { overlay.style.display = 'none'; if (opener) opener.focus(); };
    const open = (row, index) => {
        opener = row;
        window.ProfilePage?.attachTrackingToggle(document.getElementById('todayDetailClose'), ({todayWaterRow:'water',todayCaloriesRow:'nutrition',todayActivityRow:'activity',todayGlucoseRow:'glucose',todayPressureRow:'pressure',todaySymptomsRow:'symptom',todayMedicationRow:'medication'})[row.id]);
        title.textContent = row.querySelector('[data-test-tr][data-test-en]')?.textContent || '';
        content.replaceChildren();
        const now = new Date();
        const key = `${String(now.getDate()).padStart(2, '0')}.${String(now.getMonth() + 1).padStart(2, '0')}.${now.getFullYear()}`;
        const records = DataManager.getAll().filter(item => item && item.dateStr === key).slice().sort((a, b) => (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0));
        const lines = [];
        let caloriesUnavailable = false;
        const english = window.GLKOAITestLanguage?.currentLang === 'en';
        if (index <= 2) {
            const totals = computeDailyNutritionTotals(records);
            const activity = records.reduce((sum, item) => { const value = Number(item.actDuration || item.duration || 0); return sum + (Number.isFinite(value) && value > 0 ? value : 0); }, 0);
            const total = index === 0 ? `${totals.waterMl} ml` : index === 1 ? `≈ ${Math.round(totals.calories)} kcal` : `${activity} ${english ? 'min' : 'dk'}`;
            lines.push(`${english ? 'Daily total' : 'Günlük toplam'}: ${total}`);
        }
        let entryCount = 0;
        records.forEach(item => {
            let entries = [];
            if (index === 0 || index === 1) entries = (Array.isArray(item.diets) ? item.diets : []).filter(value => typeof value === 'string' && (index === 1 || (() => { const match = value.match(/^(.*) \(([\d.,]+)\s+([^()]*)\)$/); return !!match && waterCupsFor(match[1].trim(), match[3].trim(), Number(match[2].replace(',', '.'))) > 0; })()));
            if (index === 2 && Number(item.actDuration || item.duration) > 0) entries = [`${item.actName || item.name || ''} · ${item.actDuration || item.duration} ${window.GLKOAITestLanguage?.currentLang === 'en' ? 'min' : 'dk'}\n${window.ActivityEnergy?.recordLabel(item)||''}`];
            if (index === 3 && Number(item.val || item.glucoseVal) > 0) entries = [`${item.val || item.glucoseVal} mg/dL`];
            if (index === 4 && Number(item.sys || item.bpSys) > 0 && Number(item.dia || item.bpDia) > 0) entries = [`${item.sys || item.bpSys}/${item.dia || item.bpDia}${Number(item.pulse || item.bpPulse) > 0 ? ` · ${english ? 'Pulse' : 'Nabız'}: ${item.pulse || item.bpPulse}` : ''}`];
            if (index === 5 && Array.isArray(item.symptoms)) entries = item.symptoms.filter(Boolean).map(value => window.GLKOAITestLanguage?.translate(value) || value);
            if (index === 6 && typeof item.drugs === 'string') entries = item.drugs.split(',').map(value => value.trim()).filter(Boolean);
            entries.forEach(value => {
                entryCount++;
                if (index === 1) {
                    const result = computeDailyNutritionTotals([{ diets: [value] }]);
                    const kcal = result.calories;
                    if (result.unknownCalories) caloriesUnavailable = true;
                    const amount = !result.unknownCalories ? `≈ ${Math.round(kcal)} kcal` : (window.GLKOAITestLanguage?.currentLang === 'en' ? 'calories unavailable' : 'kalori bilgisi yok');
                    lines.push(`${item.time || '—'} · ${displayFoodRecord(value)} · ${amount}`);
                } else lines.push(`${item.time || '—'} · ${value}`);
            });
        });
        if (index === 1 && caloriesUnavailable) lines.push(window.GLKOAITestLanguage?.currentLang === 'en' ? 'The total excludes foods with unavailable calorie information.' : 'Kalori bilgisi olmayan yiyecekler toplama dahil değildir.');
        if (!entryCount) lines.push(english ? 'No records today.' : 'Bugün kayıt yok.');
        const detailIcons = ['ph-drop', 'ph-fire', 'ph-person-simple-run', 'ph-drop', 'ph-heartbeat', 'ph-smiley-nervous', 'ph-pill'];
        lines.forEach(line => {
            const card = document.createElement('div');
            card.className = `today-detail-card today-detail-kind-${index}`;
            const icon = document.createElement('i');
            icon.className = `ph-fill ${detailIcons[index] || 'ph-info'} today-detail-icon${index === 4 ? ' today-detail-heart' : ''}`;
            icon.setAttribute('aria-hidden', 'true');
            const text = document.createElement('span');
            if (index === 2 && line.includes('\n')) {
                const [heading, ...notes] = line.split('\n');
                const primary = document.createElement('span'); primary.className='activity-detail-primary'; primary.textContent=heading;
                const secondary = document.createElement('small'); secondary.className='activity-detail-note'; secondary.textContent=notes.join(' ');
                text.append(primary, secondary);
            } else text.textContent = line;
            card.append(icon, text);
            content.appendChild(card);
        });
        overlay.style.display = 'flex'; close.focus();
    };
    window.openTodayModuleDetails = id => {const row=document.getElementById(id);const ids=['todayWaterRow','todayCaloriesRow','todayActivityRow','todayGlucoseRow','todayPressureRow','todaySymptomsRow','todayMedicationRow'];const index=ids.indexOf(id);if(row&&index>=0)open(row,index);};
    const detailRows = ['todayWaterRow', 'todayCaloriesRow', 'todayActivityRow', 'todayGlucoseRow', 'todayPressureRow', 'todaySymptomsRow', 'todayMedicationRow'];
    rows.forEach(row => {
        const index = detailRows.indexOf(row.id);
        if (index < 0) return;
        row.tabIndex = 0;
        row.setAttribute('role', 'button');
        row.setAttribute('aria-haspopup', 'dialog');
        row.addEventListener('click', () => open(row, index));
        row.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(row, index); } });
    });
    const waterAdd = document.getElementById('todayWaterAdd');
    if (waterAdd) { waterAdd.addEventListener('click', event => { event.stopPropagation(); FoodLibraryManager.openQuickWater(); }); waterAdd.addEventListener('keydown', event => event.stopPropagation()); }
    close.addEventListener('click', hide);
    overlay.addEventListener('click', event => { if (event.target === overlay) hide(); });
    overlay.addEventListener('keydown', event => { if (event.key === 'Escape') hide(); });
}
document.addEventListener('DOMContentLoaded', initTodaySummaryDetails, { once: true });

function renderHomeSummaryIcons(records) {
    const english = window.GLKOAITestLanguage?.currentLang === 'en';
    function render(id, entries) {
        const target = document.getElementById(id);
        if (!target) return;
        target.replaceChildren();
        target.classList.add('home-summary-icons');
        if (!entries.length) { target.textContent = '—'; return; }
        entries.forEach(entry => {
            const badge = document.createElement('span');
            badge.className = 'home-summary-icon';
            badge.title = entry.label;
            badge.setAttribute('aria-label', entry.label);
            badge.setAttribute('role', 'img');
            badge.style.color = entry.color;
            const icon = document.createElement('i');
            icon.className = 'ph-fill ' + entry.icon;
            icon.setAttribute('aria-hidden', 'true');
            badge.appendChild(icon);
            if (entry.text) { const text = document.createElement('span'); text.textContent = entry.text; badge.appendChild(text); }
            target.appendChild(badge);
        });
    }
    const meds = new Map(), symptoms = new Map(), activities = new Map();
    records.slice().sort((a,b) => Number(a.timestamp)-Number(b.timestamp)).forEach(item => {
        String(item.drugs || '').split(',').filter(raw => raw.trim()).forEach(raw => {
            const name = raw.replace(/\s*\([^)]*\)/g, '').replace(/\s*\[[^\]]*\]/g, '').trim();
            if (name) meds.set(normalizeMedName(name), { icon: 'ph-pill', color: getMedColor(name), label: name });
        });
        (Array.isArray(item.symptoms) ? item.symptoms : []).filter(Boolean).forEach(name => {
            const source = Array.from(document.querySelectorAll('.sym-btn')).find(button => {
                const label = button.querySelector('[data-symptom-original], [data-test-tr], span');
                return (label?.dataset.symptomOriginal || label?.dataset.testTr || label?.textContent) === name;
            });
            const glyph = Array.from(source?.querySelector('i')?.classList || []).find(value => value.startsWith('ph-') && !['ph-fill','ph-bold'].includes(value)) || 'ph-smiley-nervous';
            symptoms.set(name, { icon: glyph, color: '#c6a34a', label: window.GLKOAITestLanguage?.translate(name) || name });
        });
        const minutes = Number(item.actDuration || (item.type === 'activity' ? item.duration : 0));
        if (Number.isFinite(minutes) && minutes > 0) {
            const name = item.actName || item.name || (english ? 'Activity' : 'Aktivite');
            activities.set(name, (activities.get(name) || 0) + minutes);
        }
    });
    render('todaySummaryMedication', [...meds.values()]);
    render('todaySummarySymptoms', [...symptoms.values()]);
    render('todaySummaryActivity', [...activities].map(([name, minutes]) => {
        const lower = name.toLocaleLowerCase('tr');
        const icon = /pedal|bisiklet|cycl/.test(lower) ? 'ph-bicycle' : /yürü|walk/.test(lower) ? 'ph-footprints' : /yüz|swim/.test(lower) ? 'ph-waves' : /ağırlık|fitness|egzersiz|strength/.test(lower) ? 'ph-barbell' : /yoga/.test(lower) ? 'ph-person-simple-tai-chi' : 'ph-person-simple-run';
        return { icon, color: '#facc15', label: name };
    }));
}

const VISUAL_WATER_BAR_SCALE_ML = 2500;
const VISUAL_CALORIE_BAR_SCALE_KCAL = 2000;

function resolvePositiveTarget(...candidates) {
    for (const raw of candidates) {
        if (raw === undefined || raw === null || raw === '') continue;
        const normalized = typeof raw === 'string' ? raw.replace(',', '.').trim() : raw;
        const value = Number(normalized);
        if (Number.isFinite(value) && value > 0) return value;
    }
    return 0;
}

function getNutritionTargets(profile) {
    const p = profile && typeof profile === 'object' ? profile : {};
    const restrictions = p.clinicalWizard?.topics?.restrictions?.answers || {};
    const fluidPlanAmount = restrictions.fluidPlan === 'yes' ? restrictions.fluidAmount : 0;
    return {
        waterTarget: resolvePositiveTarget(p.waterTarget, restrictions.waterTarget, fluidPlanAmount),
        calorieTarget: resolvePositiveTarget(p.calorieTarget, restrictions.calorieTarget),
        exerciseTarget: resolvePositiveTarget(p.exerciseTarget, restrictions.exerciseTarget)
    };
}

function computeProgressBarPercent(amount, target, visualScale = 0) {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) return 0;
    const goal = Number(target);
    const scale = Number(visualScale);
    const denom = Number.isFinite(goal) && goal > 0 ? goal : (Number.isFinite(scale) && scale > 0 ? scale : 0);
    if (denom <= 0) return 100;
    const raw = (value / denom) * 100;
    if (!Number.isFinite(raw) || raw <= 0) return 0;
    return Math.max(4, Math.min(100, raw));
}

function updateHeaderStats() {
    window.DurationWheel?.refresh();
    const storedProfile = safeGetProfile();
    const { waterTarget: TARGET_WATER, calorieTarget: TARGET_CAL, exerciseTarget: activityTarget } = getNutritionTargets(storedProfile);
    const now = new Date();
    const todayKey = `${String(now.getDate()).padStart(2, '0')}.${String(now.getMonth() + 1).padStart(2, '0')}.${now.getFullYear()}`;
    const records = DataManager.getAll();
    const todayRecords = Array.isArray(records) ? records.filter(item => item && item.dateStr === todayKey) : [];
    const todayTotals = computeDailyNutritionTotals(todayRecords);
    const summaryWater = document.getElementById('todaySummaryWater');
    const summaryCalories = document.getElementById('todaySummaryCalories');
    if (summaryWater) summaryWater.textContent = TARGET_WATER > 0 ? `${todayTotals.waterMl} / ${TARGET_WATER} ml` : `${todayTotals.waterMl} ml`;
    if (summaryCalories) { summaryCalories.textContent = `≈ ${Math.round(todayTotals.calories)}${TARGET_CAL > 0 ? ' / ' + TARGET_CAL : ''} kcal${todayTotals.unknownCalories ? ' *' : ''}`; summaryCalories.title = todayTotals.unknownCalories ? (window.GLKOAITestLanguage?.currentLang === 'en' ? 'Some calorie values are unknown.' : 'Bazı yiyeceklerin kalorisi bilinmiyor.') : ''; }
    const setSummaryBar = (id, amount, target, visualScale = 0) => {
        const bar = document.getElementById(id);
        const percent = computeProgressBarPercent(amount, target, visualScale);
        if (bar) bar.style.width = `${Number.isFinite(percent) ? percent : 0}%`;
    };
    setSummaryBar('todaySummaryWaterBar', todayTotals.waterMl, TARGET_WATER, VISUAL_WATER_BAR_SCALE_ML);
    setSummaryBar('todaySummaryCaloriesBar', todayTotals.calories, TARGET_CAL, VISUAL_CALORIE_BAR_SCALE_KCAL);
    const summaryCalBar = document.getElementById('todaySummaryCaloriesBar');
    if (summaryCalBar) summaryCalBar.classList.toggle('is-exceeded', TARGET_CAL > 0 && todayTotals.calories > TARGET_CAL);
    const english = window.GLKOAITestLanguage?.currentLang === 'en';
    const putSummary = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
    const activityMinutes = todayRecords.reduce((sum, item) => { const value = Number(item.actDuration || item.duration || 0); return sum + (Number.isFinite(value) && value > 0 ? value : 0); }, 0);
    putSummary('todaySummaryActivity', `${activityMinutes}${activityTarget > 0 ? ` / ${activityTarget}` : ''} ${english ? 'min' : 'dk'}`);
    setSummaryBar('todaySummaryActivityBar', activityMinutes, activityTarget);
    const latest = predicate => todayRecords.filter(predicate).sort((a, b) => (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0))[0];
    const glucose = latest(item => Number(item.val || item.glucoseVal) > 0);
    const pressure = latest(item => Number(item.sys || item.bpSys) > 0 && Number(item.dia || item.bpDia) > 0);
    putSummary('todaySummaryGlucose', glucose ? `${glucose.val || glucose.glucoseVal} mg/dL${glucose.time ? ` · ${glucose.time}` : ''}` : '—');
    putSummary('todaySummaryPressure', pressure ? `${pressure.sys || pressure.bpSys}/${pressure.dia || pressure.bpDia}${pressure.time ? ` · ${pressure.time}` : ''}` : '—');
    const symptomRecord = latest(item => Array.isArray(item.symptoms) && item.symptoms.some(Boolean));
    const symptomNames = symptomRecord ? symptomRecord.symptoms.filter(Boolean).map(value => window.GLKOAITestLanguage?.translate(value) || value) : [];
    putSummary('todaySummarySymptoms', symptomNames.length ? `${symptomNames.join(', ')}${symptomRecord.time ? ` · ${symptomRecord.time}` : ''}` : '—');
    const medRecord = latest(item => typeof item.drugs === 'string' && item.drugs.trim());
    putSummary('todaySummaryMedication', medRecord ? `${medRecord.drugs.replace(/\s*\[.*?\]/g, '').trim()}${medRecord.time ? ` · ${medRecord.time}` : ''}` : '—');
    renderHomeSummaryIcons(todayRecords);
    const alertBox = document.getElementById('todayAlerts');
    const alertText = document.getElementById('todayCalorieAlert');
    const exceeded = Number(TARGET_CAL) > 0 && todayTotals.calories > Number(TARGET_CAL);
    if (alertBox) alertBox.classList.toggle('hidden', !exceeded);
    if (alertText) alertText.textContent = exceeded ? (english ? `Daily calorie target exceeded by ${Math.round(todayTotals.calories - TARGET_CAL)} kcal.` : `Günlük kalori hedefi ${Math.round(todayTotals.calories - TARGET_CAL)} kcal aşıldı.`) : '';
    
    const dateInput = document.getElementById('manualDate');
    let targetDateStr = '';
    if (dateInput && dateInput.value) { targetDateStr = dateInput.value.split('-').reverse().join('.'); } 
    else { const today = new Date(); const d = String(today.getDate()).padStart(2, '0'); const m = String(today.getMonth() + 1).padStart(2, '0'); const y = today.getFullYear(); targetDateStr = `${d}.${m}.${y}`; }

    let dailyWaterCups = 0; 
    let dailyCalories = 0; 

    // 1. KAYITLI VERİLERİ TOPLA
    const sugarData = DataManager.getAll();
    if (Array.isArray(sugarData)) {
        const editingId = document.body.classList.contains('edit-mode-active')
            ? String(document.getElementById('editingId')?.value || '')
            : '';
        const targetItems = sugarData.filter(i => i.dateStr === targetDateStr && !(editingId && String(i.id) === editingId));
        const storedTotals = computeDailyNutritionTotals(targetItems);
        dailyWaterCups += storedTotals.waterCups;
        dailyCalories += storedTotals.calories;
    }

    // 2. CANLI VERİLERİ TOPLA
    if (typeof FoodLibraryManager !== 'undefined' && FoodLibraryManager.selectedFoods) {
        Object.keys(FoodLibraryManager.selectedFoods).forEach(fname => {
            const item = FoodLibraryManager.selectedFoods[fname];
            if (item.count > 0) {
                dailyWaterCups += waterCupsFor(fname, item.unit, item.count);

                const refLib = FoodLibraryManager.library.find(i => i.ad === fname);
                const refDb = !refLib && FoodLibraryManager.findInGlobalDB ? FoodLibraryManager.findInGlobalDB(fname)?.item : null;
                const value = foodCalories((refLib || refDb)?.bazKalori, item.unit, item.count);
                if (value !== null) dailyCalories += value;
            }
        });
    }

    // Su Barı Güncelleme
    const currentWaterMl = Math.round(dailyWaterCups * WATER_UNIT_ML);
    const waterPct = computeProgressBarPercent(currentWaterMl, TARGET_WATER, VISUAL_WATER_BAR_SCALE_ML);

    const elWaterVal = document.getElementById('liveWaterVal');
    const elWaterBar = document.getElementById('liveWaterBar');
    
    if(elWaterVal && elWaterBar) {
        elWaterVal.innerText = TARGET_WATER > 0 ? `${currentWaterMl} / ${TARGET_WATER} ml` : `${currentWaterMl} ml`;
        elWaterBar.style.width = `${waterPct}%`;
        
        if (TARGET_WATER > 0 && currentWaterMl > 0 && currentWaterMl < (TARGET_WATER * 0.2)) {
            elWaterBar.className = 'h-full transition-all duration-700 ease-out bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]';
        } else {
            elWaterBar.className = 'h-full transition-all duration-700 ease-out bg-gradient-to-r from-cyan-400 to-blue-600 shadow-[0_0_10px_rgba(59,130,246,0.5)]';
        }
    }

    // Kalori Barı Güncelleme
    const calPct = computeProgressBarPercent(dailyCalories, TARGET_CAL, VISUAL_CALORIE_BAR_SCALE_KCAL);
    const elCalVal = document.getElementById('liveCalVal');
    const elCalBar = document.getElementById('liveCalBar');
    
    if(elCalVal && elCalBar) {
        elCalVal.innerText = TARGET_CAL > 0 ? `${Math.round(dailyCalories)} / ${TARGET_CAL} kcal` : `${Math.round(dailyCalories)} kcal`;
        elCalBar.style.width = `${calPct}%`;
        
        if (TARGET_CAL > 0 && dailyCalories > TARGET_CAL) { 
            elCalBar.className = 'h-full transition-all duration-700 ease-out bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]'; 
        } else { 
            elCalBar.className = 'h-full transition-all duration-700 ease-out bg-gradient-to-r from-orange-300 to-orange-600 shadow-[0_0_10px_rgba(249,115,22,0.5)]'; 
        }
    }
}

function updateHeaderDots() {
    const container = document.getElementById('headerMedDots'); 
    const wrapper = document.getElementById('headerMedWrapper');
    const countEl = document.getElementById('headerMedCount');
    if(!container) return;
    container.innerHTML = '';
    if(wrapper) wrapper.classList.add('hidden');
    if(countEl) {
        countEl.textContent = '0';
        countEl.classList.add('opacity-40');
    }
    const takenMeds = new Set();
    const allData = DataManager.getAll();
    const todayStr = new Date().toLocaleDateString('tr-TR');
    
    allData.forEach(d => {
        if(d.dateStr === todayStr && d.drugs) { 
            d.drugs.split(',').forEach(raw => { 
                let cleanName = raw.replace(/\s*\(.*?\)/g, '').replace(/\s*\[.*?\]/g, '').trim().replace(/\s*-\s*$/, ''); 
                if(cleanName.length > 1) takenMeds.add(cleanName); 
            }); 
        }
    });

    document.querySelectorAll('.med-btn.btn-active-med').forEach(btn => { 
        takenMeds.add(btn.dataset.name); 
    });
    
    if(takenMeds.size === 0) return;
    if(wrapper) wrapper.classList.remove('hidden');
    if(countEl) {
        countEl.textContent = takenMeds.size;
        countEl.classList.remove('opacity-40');
    }
    
        takenMeds.forEach(name => {
        const color = getMedColor(name); // DEĞİŞTİRİLDİ
        const dot = document.createElement('div');
        dot.className = 'w-2.5 h-2.5 rounded-full shadow-md border border-white/10 transition-transform hover:scale-150 cursor-help';
        dot.style.backgroundColor = color; 
        dot.style.boxShadow = `0 0 8px ${color}`; 
        dot.title = name;
        if(container.children.length > 0) {
            dot.style.marginLeft = '3px';
        }
        container.appendChild(dot);
    });
}

// 7. ANA LİSTELEME VE GEÇMİŞ
function updateViewModeIndicator() {
    const indicator = document.getElementById('viewModeIndicator');
    if (indicator && indicator.children.length === 3) {
        const dots = indicator.children;
        // Her mod için farklı aktif renk
        const activeColors = ['#94a3b8', '#60a5fa', '#34d399']; // slate-400, blue-400, emerald-400
        const inactiveColor = 'rgba(51, 65, 85, 0.5)'; // slate-700/50
        
        for (let i = 0; i < 3; i++) {
            if (i === historyViewMode) {
                dots[i].className = 'w-2 h-2 rounded-full shadow-sm transition-all';
                dots[i].style.backgroundColor = activeColors[historyViewMode];
            } else {
                dots[i].className = 'w-2 h-2 rounded-full transition-all';
                dots[i].style.backgroundColor = inactiveColor;
            }
        }
    }
}

function cycleHistoryView() { 
    historyViewMode = (historyViewMode + 1) % 3; 
    const eyeIcon = document.getElementById('eyeIcon');
    const btn = document.getElementById('viewToggleBtn');
    const filterBar = document.getElementById('filterBar');
    const commonClasses = "text-xl transition-transform duration-300 group-hover:scale-110";
    const baseBtnClasses = "flex-1 h-10 px-4 rounded-xl border-2 border-dashed font-bold transition flex items-center justify-center gap-2 uppercase text-[10px] tracking-wide group";

    if (btn) {
        if (historyViewMode === 0) { 
            btn.className = `${baseBtnClasses} border-slate-600 text-slate-400 hover:border-slate-500 hover:bg-slate-500/10`;
            btn.title = window.GLKOAITestLanguage?.currentLang === 'en' ? "View: Hidden" : "Görünüm: Gizli";
            if(eyeIcon) eyeIcon.className = `ph-fill ph-eye-slash ${commonClasses} text-slate-500`; 
            if(filterBar) { filterBar.style.opacity = '0.1'; filterBar.style.pointerEvents = 'none'; }
        } 
        else if (historyViewMode === 1) { 
            btn.className = `${baseBtnClasses} border-blue-500 text-blue-400 hover:bg-blue-500/10`;
            btn.title = window.GLKOAITestLanguage?.currentLang === 'en' ? "View: Summary (Daily)" : "Görünüm: Özet (Günlük)";
            if(eyeIcon) eyeIcon.className = `ph-fill ph-squares-four ${commonClasses} text-blue-400`; 
            if(filterBar) { filterBar.style.opacity = '1'; filterBar.style.pointerEvents = 'auto'; }
        } 
        else { 
            btn.className = `${baseBtnClasses} border-emerald-500 text-emerald-400 hover:bg-emerald-500/10`;
            btn.title = window.GLKOAITestLanguage?.currentLang === 'en' ? "View: Detailed" : "Görünüm: Detaylı";
            if(eyeIcon) eyeIcon.className = `ph-fill ph-list-dashes ${commonClasses} text-emerald-400`; 
            if(filterBar) { filterBar.style.opacity = '1'; filterBar.style.pointerEvents = 'auto'; }
        }
        
        updateViewModeIndicator();
    }
    renderList(); 
}

function confirmDeleteRecord(id) {
    UIEnhancer.showConfirm('Bu kayıt kalıcı olarak silinsin mi?', () => {
        DataManager.delete(id);
        renderList();
        showToast('Kayıt silindi', 'success');
    });
}

function renderList() {
    const list = document.getElementById('historyList'); 
    const filterVal = document.getElementById('filterSelect').value;
    let data = [...DataManager.getAll(), ...(window.SleepTracker?.historyRecords() || [])].sort((a,b) => b.timestamp-a.timestamp);
    if(filterVal !== 'all') { const d = new Date(); d.setDate(d.getDate() - parseInt(filterVal)); d.setHours(0,0,0,0); data = data.filter(item => item.timestamp >= d.getTime()); }
    const filteredData = data.filter(item => historyRecordMatchesFilters(item, activeFilters));
    
    // Listeyi çizmeden ÖNCE güncelle
    updateViewModeIndicator();
    updateHeaderStats();
    updateCharts();

    // Asistan Analizini Güncelle
    if(typeof AssistantManager !== 'undefined') AssistantManager.generateInsight();

    if (historyViewMode === 0) { list.classList.add('hidden'); return; }
    list.classList.remove('hidden');
    if (filteredData.length === 0) { const en = window.GLKOAITestLanguage?.currentLang === 'en'; const message = !activeFilters.size ? (en ? 'Select a filter to see records.' : 'Kayıtları görmek için filtre seçin.') : (en ? 'No matching records.' : 'Bu filtrelere uygun kayıt yok.'); list.innerHTML = `<div class="text-center text-slate-500 py-10 opacity-70" role="status"><i class="ph-fill ph-notebook text-4xl mb-2"></i><p>${message}</p></div>`; return; }

    const groups = {}; filteredData.forEach(item => { if (!groups[item.dateStr]) groups[item.dateStr] = []; groups[item.dateStr].push(item); });
    let html = '';
    const dayProfile = safeGetProfile();
    const { waterTarget: targetWater, calorieTarget: targetCal, exerciseTarget: profileExerciseTarget } = getNutritionTargets(dayProfile);
    
    // Tarihleri yeniden eskiye sırala
    const sortedDates = Object.keys(groups).sort((a, b) => {
        const da = a.split('.').reverse().join('-');
        const db = b.split('.').reverse().join('-');
        return new Date(db) - new Date(da);
    });

    sortedDates.forEach(date => {
        const items = groups[date];
        const allDayItems = data.filter(d => d.dateStr === date);
        const distinctMeds = new Set();
        allDayItems.forEach(i => { if(i.drugs) { i.drugs.split(',').forEach(raw => { let name = raw.replace(/\s*\(.*?\)/g, '').replace(/\s*\[.*?\]/g, '').trim().replace(/\s*-\s*$/, ''); if(name.length > 1) distinctMeds.add(name); }); } });
        const dailyTotals = computeDailyNutritionTotals(allDayItems);
        const dailyWaterCups = dailyTotals.waterCups;
        const totalMl = dailyTotals.waterMl;
        const totalCaloriesRaw = dailyTotals.calories;
        const totalCalories = Math.round(totalCaloriesRaw);
        const clampPct = (value) => Math.max(0, Math.min(100, value));
        const activityItems = allDayItems.filter(i => i.type === 'activity' || Number(i.actDuration) > 0);
        const toNumber = (value) => {
            if (typeof value === 'string') value = value.replace(',', '.');
            const num = Number.parseFloat(value);
            return Number.isFinite(num) ? num : 0;
        };
        const totalActivityDurationRaw = activityItems.reduce((sum, item) => sum + toNumber(item.duration ?? item.actDuration), 0);
        // Each entry stores the same daily goal: use the most recent saved goal once.
        const recentGoals = activityItems.filter(item => toNumber(item.goal ?? item.actGoal) > 0).slice().sort((a, b) => (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0));
        const totalActivityGoalRaw = recentGoals.length ? toNumber(recentGoals[0].goal ?? recentGoals[0].actGoal) : profileExerciseTarget;
        const activityPctRaw = totalActivityGoalRaw > 0 ? (totalActivityDurationRaw / totalActivityGoalRaw) * 100 : 0;
        const activityPct = Number.isFinite(activityPctRaw) ? clampPct(activityPctRaw) : 0;
        let activityBarColor = 'bg-gradient-to-r from-[#edb015] to-[#f6d067] shadow-[0_0_10px_rgba(237,176,21,0.5)]';
        if (totalActivityGoalRaw > 0) {
            if (totalActivityDurationRaw >= totalActivityGoalRaw) activityBarColor = 'bg-gradient-to-r from-[#edb015] to-[#f6d067] shadow-[0_0_12px_rgba(237,176,21,0.6)]';
            else if (activityPct < 50) activityBarColor = 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]';
        }
        const englishSummary = window.GLKOAITestLanguage?.currentLang === 'en';
        const minuteLabel = englishSummary ? 'min' : 'dk';
        const activityInfoText = totalActivityGoalRaw > 0 ? `${Math.round(totalActivityDurationRaw)} ${minuteLabel} | ${englishSummary ? 'Goal' : 'Hedef'} ${Math.round(totalActivityGoalRaw)} ${minuteLabel}` : `${Math.round(totalActivityDurationRaw)} ${minuteLabel}`;
        const showActivityBar = activeFilters.has('activity') && (totalActivityDurationRaw > 0 || activityItems.length > 0);
        const waterPct = computeProgressBarPercent(totalMl, targetWater, VISUAL_WATER_BAR_SCALE_ML);
        const calPct = computeProgressBarPercent(totalCaloriesRaw, targetCal, VISUAL_CALORIE_BAR_SCALE_KCAL);
        const waterBarColor = (targetWater > 0 && totalMl > 0 && waterPct < 20) ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-gradient-to-r from-cyan-400 to-blue-600 shadow-[0_0_10px_rgba(59,130,246,0.5)]';
        const calBarColor = (targetCal > 0 && totalCaloriesRaw > targetCal) ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-gradient-to-r from-orange-300 to-orange-600 shadow-[0_0_10px_rgba(249,115,22,0.5)]';
        const waterInfoText = targetWater ? `${englishSummary ? "Consumed" : "Tüketilen"} ${totalMl} ml | ${englishSummary ? "Goal" : "Hedef"} ${targetWater} ml` : `${englishSummary ? "Consumed" : "Tüketilen"} ${totalMl} ml`;
        const calInfoText = (targetCal ? `${englishSummary ? "Consumed" : "Tüketilen"} ${totalCalories} kcal | ${englishSummary ? "Goal" : "Hedef"} ${targetCal} kcal` : `${englishSummary ? "Consumed" : "Tüketilen"} ${totalCalories} kcal`) + (dailyTotals.unknownCalories ? ' *' : '');
        const showWaterBar = targetWater > 0 || totalMl > 0;
        const showCalBar = targetCal > 0 || totalCaloriesRaw > 0;
        const shouldShowBars = showWaterBar || showCalBar || showActivityBar;
        const activityBarHtml = showActivityBar ? `<div class="history-progress-track relative h-[18px] bg-slate-800 border border-slate-700 rounded-full overflow-hidden">
                    <div class="${activityBarColor} absolute inset-y-0 left-0 h-full transition-all duration-700 ease-out" style="width:${activityPct.toFixed(1)}%;"></div>
                    <div class="absolute inset-0 flex items-center justify-between px-3 text-[10px] font-bold pointer-events-none">
                        <span class="history-progress-label-activity text-[#f6d067] uppercase tracking-wide flex items-center gap-1"><i class="ph-fill ph-person-simple-run text-[11px]"></i> ${englishSummary ? "Activity" : "Aktivite"}</span>
                        <span class="history-progress-value text-slate-200 font-semibold normal-case whitespace-nowrap">${activityInfoText}</span>
                    </div>
                </div>` : '';
        const waterBarHtml = showWaterBar ? `<div class="history-progress-track relative h-[18px] bg-slate-800 border border-slate-700 rounded-full overflow-hidden">
                    <div class="${waterBarColor} absolute inset-y-0 left-0 h-full transition-all duration-700 ease-out" style="width:${waterPct.toFixed(1)}%;"></div>
                    <div class="absolute inset-0 flex items-center justify-between px-3 text-[10px] font-bold pointer-events-none">
                        <span class="history-progress-label-water text-cyan-200 uppercase tracking-wide">${englishSummary ? "Water" : "Su"}</span>
                        <span class="history-progress-value text-slate-200 font-semibold normal-case whitespace-nowrap">${waterInfoText}</span>
                    </div>
                </div>` : '';
        const calBarHtml = showCalBar ? `<div class="history-progress-track relative h-[18px] bg-slate-800 border border-slate-700 rounded-full overflow-hidden">
                    <div class="${calBarColor} absolute inset-y-0 left-0 h-full transition-all duration-700 ease-out" style="width:${calPct.toFixed(1)}%;"></div>
                    <div class="absolute inset-0 flex items-center justify-between px-3 text-[10px] font-bold pointer-events-none">
                        <span class="history-progress-label-calories text-orange-200 uppercase tracking-wide">${englishSummary ? "Calories" : "Kalori"}</span>
                        <span class="history-progress-value text-slate-200 font-semibold normal-case whitespace-nowrap">${calInfoText}</span>
                    </div>
                </div>` : '';
        const barsHtml = shouldShowBars ? `<div class="mt-3 flex flex-col gap-2">
            ${activityBarHtml}
            ${waterBarHtml}
            ${calBarHtml}
            </div>` : '';
        
        let dotsHtml = '';
         if(activeFilters.has('medication') && distinctMeds.size > 0) { 
        dotsHtml += `<div class="flex items-center gap-1.5 mr-3 bg-slate-800 border border-slate-700 px-2 py-1.5 rounded-xl shadow-sm">`; 
        dotsHtml += `<span class="text-[9px] font-bold text-slate-500 uppercase tracking-wide">${englishSummary ? "MEDICATIONS" : "İLAÇLAR"}</span><i class="ph-bold ph-caret-right text-slate-600 text-[10px]"></i>`;
        distinctMeds.forEach(name => { 
            const color = getMedColor(name); // DEĞİŞTİRİLDİ
            dotsHtml += `<div class="w-2.5 h-2.5 rounded-full transition-transform hover:scale-150" style="background-color: ${color}; box-shadow: 0 0 8px ${color};" title="${name}"></div>`; 
        }); 
        dotsHtml += `</div>`; 
    }

        const countMatching = type => activeFilters.has(type) ? items.filter(item => historyRecordMatchesFilters(item, new Set([type]))).length : 0;
        const cS = countMatching('symptom');
        const cG = countMatching('glucose');
        const cB = countMatching('pressure');
        const cN = countMatching('nutrition');
        const cA = countMatching('activity');
        const cM = countMatching('medication');
        const cSleep = countMatching('sleep');
        const cBody = countMatching('body');
        const isOpen = (historyViewMode === 2 || (historyViewMode === 1 && date === new Date().toLocaleDateString('tr-TR'))) ? 'open' : '';

        html += `<details class="group mb-4" ${isOpen}>
            <summary class="block bg-slate-900 p-3 rounded-2xl border border-slate-800 cursor-pointer select-none mb-2 hover:bg-slate-800 transition">
                <div class="flex justify-between items-center">
                    <span class="flex flex-col leading-tight">
                        <span class="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2"><i class="ph-fill ph-calendar-blank"></i> ${getHumanDate(date)}</span>
                        <span class="text-[10px] font-bold text-slate-600 ml-6 mt-0.5">${getWeekdayLabel(date)}</span>
                    </span>
                    <div class="flex items-center gap-2 md:gap-3">
                        <div class="history-count-icons" style="--history-count-columns:${Math.max(1,Math.ceil([cSleep,cG,cB,cN,cA,cS,cM,cBody].filter(Boolean).length/2))}">
                            ${cSleep ? `<span class="history-sleep-count"><i class="ph-fill ph-moon-stars" aria-hidden="true"></i> ${cSleep}</span>` : ''}
                            ${cG ? `<span class="text-teal-400 text-[10px] font-bold bg-teal-900/20 px-1.5 py-0.5 rounded border border-teal-500/20"><i class="ph-fill ph-drop"></i> ${cG}</span>`:''}
                            ${cB ? `<span class="text-rose-400 text-[10px] font-bold bg-rose-900/20 px-1.5 py-0.5 rounded border border-rose-500/20"><i class="ph-fill ph-heartbeat"></i> ${cB}</span>`:''}
                            ${cN ? `<span class="text-orange-400 text-[10px] font-bold bg-orange-900/20 px-1.5 py-0.5 rounded border border-orange-500/20"><i class="ph-fill ph-carrot"></i> ${cN}</span>`:''}
                            ${cA ? `<span class="text-[#facc15] text-[10px] font-bold bg-[#facc15]/15 px-1.5 py-0.5 rounded border border-[#facc15]/20"><i class="ph-fill ph-person-simple-run"></i> ${cA}</span>`:''}
                            ${cS ? `<span class="text-[#c6a34a] text-[10px] font-bold bg-[#c6a34a]/20 px-1.5 py-0.5 rounded border border-[#c6a34a]/20"><i class="ph-fill ph-smiley-nervous"></i> ${cS}</span>`:''}
                            ${cBody ? `<span class="history-body-count" aria-label="${window.GLKOAITestLanguage?.currentLang === 'en' ? 'Weight/Waist' : 'Kilo/Bel'}: ${cBody}"><i class="ph-fill ph-scales" aria-hidden="true"></i> ${cBody}</span>` : ''}
                            ${cM ? `<span class="text-violet-400 text-[10px] font-bold bg-violet-900/20 px-1.5 py-0.5 rounded border border-violet-500/20"><i class="ph-fill ph-pill"></i> ${cM}</span>`:''}
                        </div>
                        <i class="ph-bold ph-caret-down arrow-icon text-slate-500 transition-transform group-open:rotate-180"></i>
                    </div>
                </div>
                ${(barsHtml || dotsHtml) ? `<div class="history-full-day-label">${window.GLKOAITestLanguage?.currentLang === 'en' ? 'FULL DAY SUMMARY' : 'GÜNÜN TAMAMI'}</div>` : ''}
                ${barsHtml}
                ${dotsHtml ? `<div class="mt-2 pt-2 border-t border-slate-800">${dotsHtml.replace('mr-3', '')}</div>` : ''}
            </summary>
            <div class="space-y-2">${items.map(i => createMeasurementCard(i, false)).join('')}</div>
        </details>`;
    });
    list.innerHTML = html; 
}

function createMeasurementCard(item, isHero) {
    if(window.BodyTracker?.isBody(item))return window.BodyTracker.cardHTML(item);
    if (item.type === 'sleep') return window.SleepTracker.historyCardHTML(item.sleepEntry);
    const display = value => window.GLKOAITestLanguage ? window.GLKOAITestLanguage.translate(value) : value;
    const displayDiet = value => {
        const m = typeof value === 'string' && value.match(/^(.*) \(([\d.,]+)\s+([^()]*)\)$/);
        return m ? displayFoodRecord(value) : display(value);
    };
    let dietHtml = '';
    const dietSimple = item.diets ? item.diets.map(d => escapeHtml(displayDiet(d))).join(', ') : '';
    if (item.diets && item.diets.length > 0) {
        dietHtml = `<div class="flex flex-col gap-1 mt-1">`;
        let totalCal = 0;
        item.diets.forEach(d => {
            const m = d.match(/(.*) \(([\d\.,]+)\s+(.*)\)/);
            if(m) {
                const rawName = m[1].trim();
                let amount = parseFloat(m[2].replace(',', '.'));
                if (Number.isNaN(amount)) amount = 0;
                const rawUnit = m[3].trim();
                const lowerUnit = rawUnit.toLocaleLowerCase('tr');
                const lowerName = rawName.toLocaleLowerCase('tr');
                const catalogFood = typeof FoodLibraryManager !== 'undefined' ? FoodLibraryManager.library.find(food => String(food.ad || '').toLocaleLowerCase('tr') === lowerName) : null;
                const displayName = escapeHtml(displayedFoodName(catalogFood) || display(rawName));
                const unitLabel = escapeHtml(display(rawUnit));
                const displayAmount = Number.isInteger(amount) ? amount : parseFloat(amount.toFixed(1));
                let displayUnit = `${displayAmount} ${unitLabel}`;
                if ((lowerName === 'su' || lowerName === 'water') && lowerUnit === 'bardak') { const mlVal = Math.round(amount * 250); displayUnit = `${displayAmount} ${unitLabel} <span class="text-cyan-400 font-bold ml-1">(${mlVal}ml)</span>`; }
                let refItem = null;
                if (typeof FoodLibraryManager !== 'undefined' && Array.isArray(FoodLibraryManager.library)) { refItem = FoodLibraryManager.library.find(i => (i.ad || '').toLocaleLowerCase('tr') === lowerName) || null; }
                if (!refItem && typeof FoodLibraryManager !== 'undefined' && typeof FoodLibraryManager.findInGlobalDB === 'function') { const lookup = FoodLibraryManager.findInGlobalDB(rawName); if (lookup && lookup.item) refItem = lookup.item; }
                if (!refItem && typeof YEMEK_VERITABANI !== 'undefined') {
                    refItem = YEMEK_VERITABANI.kokler.find(f => f.anahtarKelimeler.some(kw => kw.toLocaleLowerCase('tr') === lowerName)) || null;
                    if (!refItem) refItem = YEMEK_VERITABANI.kokler.find(f => f.anahtarKelimeler.some(kw => lowerName.includes(kw.toLocaleLowerCase('tr')))) || null;
                }
                const foodResult = computeDailyNutritionTotals([{ diets: [d] }]);
                let cal = foodResult.calories;
                if (cal < 0.01) cal = 0;
                const bandInfo = (typeof FoodLibraryManager !== 'undefined' && typeof FoodLibraryManager.resolveCalorieBand === 'function') ? FoodLibraryManager.resolveCalorieBand(cal) : { key: 'none', bg: 'transparent', border: 'rgba(71, 85, 105, 0.4)', accent: '#34d399', accentBg: 'rgba(16, 185, 129, 0.18)' };
                const colorMap = {
                    sub100: 'rgb(0, 255, 200)',
                    sub200: '#fff5ba',
                    sub300: '#ff5757',
                    none: '#4be4ff'
                };
                const calorieColor = colorMap[bandInfo.key] || '#00f7ff';
                const badgeClass = bandInfo.key === 'sub100' ? 'calorie-band-low' : bandInfo.key === 'sub200' ? 'calorie-band-mid' : bandInfo.key === 'sub300' ? 'calorie-band-high' : 'calorie-band-low';
                const kcalBadge = foodResult.unknownCalories ? `<span class="calorie-pill">${escapeHtml(localizedPlaceholder('Kalori bilinmiyor', 'Calories unknown'))}</span>` : `<span class="calorie-pill ${badgeClass}" style="color:${calorieColor}">➦ ≈ ${Math.round(cal)} KCAL</span>`;
                totalCal += cal;
                dietHtml += `<div class="flex justify-between items-center gap-2 calorie-row" data-calorie-band="${bandInfo.key}"><span class="text-slate-300 font-medium">${escapeMedicationText(displayName)}</span><div class="text-right flex items-center justify-end gap-2"><span class="text-slate-500 text-[10px]">${displayUnit}</span>${kcalBadge}</div></div>`;
            } else dietHtml += `<div class="text-slate-300 text-xs">${escapeHtml(displayDiet(d))}</div>`;
        });
        if(totalCal>0) {
            dietHtml += `<div class="flex justify-between items-center mt-2 pt-2 border-t border-slate-600 total-energy-row"><span class="text-blue-400 font-black text-[10px] uppercase">${display('TOPLAM ENERJİ')}</span><span class="total-energy-pill" style="color:#7bbfff;">≈ ${Math.round(totalCal)} KCAL</span></div>`;
        }
        dietHtml += `</div>`;
    }

    const sym = item.symptoms ? item.symptoms.map(value => { const sev=item.symptomSeverities?.[value], tr={mild:'Hafif',moderate:'Orta',severe:'Şiddetli'}[sev], en={mild:'Mild',moderate:'Moderate',severe:'Severe'}[sev], level=window.GLKOAITestLanguage?.currentLang==='en'?en:tr; return escapeHtml(display(value))+(level?' · '+escapeHtml(level):''); }).join(', ') : '';
    const meds = item.drugs ? escapeHtml(item.drugs) : '';
    const uniqueId = `detail-${isHero ? 'hero' : 'list'}-${item.id}`;
    const detailBtn = `<button onclick="event.stopPropagation(); editItem(${item.id})" class="text-slate-500 hover:text-blue-400 transition ml-2"><i class="ph-fill ph-pencil-simple text-xl"></i></button><button onclick="event.stopPropagation(); confirmDeleteRecord(${item.id})" class="text-slate-500 hover:text-red-400 transition ml-2"><i class="ph-fill ph-trash text-xl"></i></button>`;
    const footer = `<div id="${uniqueId}" class="details-wrapper border-t border-slate-700/0 transition-colors"><div class="details-inner"><div class="p-3 bg-slate-900/50 text-xs text-slate-400 space-y-2">${dietHtml ? `<div>${dietHtml}</div>` : ''}${sym?`<div class="flex gap-2 items-center text-orange-300 bg-orange-900/20 p-2 rounded-lg"><i class="ph-fill ph-warning"></i> ${sym}</div>`:''}${meds?`<div class="flex gap-2 items-center text-blue-300 bg-blue-900/20 p-2 rounded-lg"><i class="ph-fill ph-pill"></i> ${meds}</div>`:''}</div></div></div>`;
    const heroHeader = isHero ? `<div class="hero-header" style="justify-content: flex-start; gap: 10px;"><span class="hero-title">${display('SON ÖLÇÜM')}</span><span class="hero-date font-bold text-white text-[11px]">${item.dateStr} ${item.time} <span class="text-slate-400">${getWeekdayLabel(item.dateStr)}</span></span></div>` : '';


// Badge fonksiyonunun içini şöyle değiştirin:
    const badge = (c,t, item) => {
            let dotsHtml = '';
            if (item.drugs) {
                const distinctMeds = new Set(); 
                item.drugs.split(',').forEach(raw => { 
                    let name = raw.replace(/\s*\(.*?\)/g, '').replace(/\s*\[.*?\]/g, '').trim().replace(/\s*-\s*$/, ''); 
                    if(name.length > 1) distinctMeds.add(name); 
            });
            if (distinctMeds.size > 0) { 
            dotsHtml += `<div class="flex items-center gap-1.5 mr-2">`; 
            distinctMeds.forEach(name => { 
                const color = getMedColor(name); // DEĞİŞTİRİLDİ
                dotsHtml += `<div class="w-2.5 h-2.5 rounded-full" style="background-color: ${color}; box-shadow: 0 0 6px ${color};" title="${name}"></div>`; 
            }); 
            dotsHtml += `</div>`; 
        }
    }
        return `<div class="absolute top-0 right-0 px-3 py-1 bg-black/60 backdrop-blur-sm border-l border-b border-white/10 rounded-bl-xl shadow-lg flex items-center ${c}">${dotsHtml}<span class="text-[9px] font-black">${display(t)}</span></div>`;
    };

    if (item.type === 'medication_only') return `<div class="bg-slate-800/50 border border-slate-700/50 border-l-4 border-l-violet-500 rounded-2xl overflow-hidden relative">${heroHeader}<div class="flex justify-between items-center p-3 cursor-pointer" onclick="toggleDetails('${uniqueId}')"><div class="flex items-center gap-3"><i class="ph-fill ph-pill text-3xl text-violet-400"></i><div><span class="font-bold text-white block">${escapeHtml(item.time || '')}</span><span class="text-xs text-violet-300">${display('İLAÇ')}</span></div></div><div class="flex-1 px-4 text-xs text-slate-300">${escapeHtml(item.drugs || '')}</div>${detailBtn}</div>${footer}</div>`;
    if (item.type === 'nutrition_only') return `<div class="${isHero?'bg-slate-800 border-l-4 border-l-orange-500 shadow-2xl rounded-3xl':'bg-slate-800/50 border border-slate-700/50 border-l-4 border-l-orange-500 rounded-2xl'} overflow-hidden relative">${badge('text-orange-400', 'BESLENME', item)}${heroHeader}<div class="flex justify-between items-center ${isHero?'p-5':'p-3'} cursor-pointer" onclick="toggleDetails('${uniqueId}')"><div class="flex items-center gap-4"><div class="w-12 h-12 flex items-center justify-center"><i class="ph-fill ph-carrot text-3xl text-orange-500"></i></div><div><span class="font-bold text-white tabular-nums block">${item.time}</span><span class="text-[10px] text-orange-500 uppercase tracking-wide">${display('BESLENME')}</span></div></div><div class="flex-1 px-4 text-[10px] text-slate-400 uppercase font-bold truncate">${dietSimple}</div><div class="flex items-center">${detailBtn}</div></div>${footer}</div>`;
    if (item.type === 'activity') {
        const activityGoalRaw = (item.goal ?? item.actGoal ?? null);
        const hasGoal = activityGoalRaw !== null && activityGoalRaw !== '';
        const moodKey = item.mood || item.actMood || '';
        const moodMeta = {
            happy: { icon: 'ph-smiley', label: 'Rahat', color: 'text-emerald-200', bg: 'bg-emerald-500/15 border-emerald-500/20' },
            neutral: { icon: 'ph-smiley-meh', label: 'İdeal', color: 'text-[#edb015]', bg: 'bg-[#edb015]/15 border-[#edb015]/30' },
            tired: { icon: 'ph-smiley-nervous', label: 'Yorucu', color: 'text-rose-200', bg: 'bg-rose-500/15 border-rose-500/30' }
        }[moodKey] || null;
        const formatMinutes = (value) => {
            if (value === undefined || value === null || value === '') return '';
            const num = Number.parseFloat(value);
            if (Number.isFinite(num)) return Math.round(num);
            return value;
        };
        const moodIconHtml = moodMeta ? `<div class="w-10 h-10 rounded-xl flex items-center justify-center ${moodMeta.bg} shadow-inner" title="${display(moodMeta.label)}"><i class="ph-fill ${moodMeta.icon} text-2xl ${moodMeta.color}"></i></div>` : '';
        const durationValue = formatMinutes(item.duration);
        const goalValue = hasGoal ? formatMinutes(activityGoalRaw) : '';
        const durationLabel = durationValue !== '' ? `${durationValue} ${window.GLKOAITestLanguage?.currentLang === 'en' ? 'min' : 'dk'}` : '';
        const goalLabel = hasGoal && goalValue !== '' ? ` - ${window.GLKOAITestLanguage?.currentLang === 'en' ? 'goal' : 'hedef'} ${goalValue} ${window.GLKOAITestLanguage?.currentLang === 'en' ? 'min' : 'dk'}` : '';
        const durationGoalHtml = `<div class="text-xs text-[#edb015] font-bold">${durationLabel}${goalLabel}</div>`;
        return `<div class="${isHero?'bg-slate-800 border-l-4 border-l-[#facc15] shadow-2xl rounded-3xl':'bg-slate-800/50 border border-slate-700/50 border-l-4 border-l-[#facc15] rounded-2xl'} overflow-hidden relative">${badge('text-[#facc15]', 'AKTİVİTE', item)}${heroHeader}<div class="flex justify-between items-center ${isHero?'p-5':'p-3'} cursor-pointer" onclick="toggleDetails('${uniqueId}')"><div class="flex items-center gap-4"><div class="w-12 h-12 flex items-center justify-center"><i class="ph-fill ph-person-simple-run text-3xl text-[#facc15]"></i></div><div><span class="font-bold text-white tabular-nums block">${item.time}</span><span class="text-[10px] text-[#facc15] uppercase tracking-wide">${display('AKTİVİTE')}</span></div></div><div class="text-center flex flex-col items-center gap-1"><div class="flex items-center gap-2"><div class="text-lg font-black text-white uppercase">${escapeHtml(display(item.name))}</div>${moodIconHtml}</div>${durationGoalHtml}<span class="activity-energy-record">${escapeHtml(window.ActivityEnergy?.recordLabel(item)||'')}</span></div><div class="flex items-center">${detailBtn}</div></div>${footer}</div>`;
    }
    if (item.type === 'symptom_only') return `<div class="${isHero?'bg-slate-800 border-l-4 border-l-[#c6a34a] shadow-2xl rounded-3xl':'bg-slate-800/50 border border-slate-700/50 border-l-4 border-l-[#c6a34a] rounded-2xl'} overflow-hidden relative">${badge('text-[#c6a34a]', 'BELİRTİ', item)}${heroHeader}<div class="flex justify-between items-center ${isHero?'p-5':'p-3'} cursor-pointer" onclick="toggleDetails('${uniqueId}')"><div class="flex items-center gap-4"><div class="w-12 h-12 flex items-center justify-center"><i class="ph-fill ph-smiley-nervous text-3xl text-[#c6a34a]"></i></div><div><span class="font-bold text-white tabular-nums block">${item.time}</span><span class="text-[10px] text-[#c6a34a] uppercase tracking-wide">${display('DURUM')}</span></div></div><div class="flex-1 px-4 text-[10px] text-slate-400 uppercase font-bold truncate">${sym}</div><div class="flex items-center">${detailBtn}</div></div>${footer}</div>`;
    if (item.type === 'pressure') {
        const sc='text-rose-300',st='TANSİYON',pc='text-rose-300',pa='',sysColor='text-white',diaColor='text-white',pulseColor='text-white';
        return `<div class="${isHero?'bg-slate-800 border-l-4 border-l-red-500 shadow-2xl rounded-3xl':'bg-slate-800/50 border border-slate-700/50 border-l-4 border-l-red-500 rounded-2xl'} overflow-hidden relative">${badge(sc,st, item)}${heroHeader}<div class="flex justify-between items-center ${isHero?'p-5':'p-3'} cursor-pointer" onclick="toggleDetails('${uniqueId}')"><div class="flex items-center gap-4"><div class="w-12 h-12 flex items-center justify-center"><i class="ph-fill ph-heartbeat text-3xl text-red-500"></i></div><div><span class="font-bold text-white tabular-nums block">${item.time}</span><span class="text-[10px] text-red-300 uppercase tracking-wide">${display('TANSİYON')}</span></div></div><div class="flex items-center gap-3"><div class="text-center"><span class="text-2xl font-black tabular-nums"><span class="${sysColor}">${item.sys}</span>/<span class="${diaColor}">${item.dia}</span></span></div>${item.pulse?`<div class="flex flex-col items-center"><i class="ph-fill ph-heart ${pc} text-xs ${pa}"></i><span class="text-xs font-bold tabular-nums ${pulseColor}">${item.pulse}</span></div>`:''}</div><div class="flex items-center">${detailBtn}</div></div>${footer}</div>`;
    }
    const col='text-white',stat='GLİKOZ';
    const cat = AppConfig.CATEGORIES[item.category];
    return `<div class="${isHero?'bg-slate-800 border-l-4 border-l-emerald-500 shadow-2xl rounded-3xl':'bg-slate-800/50 border border-slate-700/50 border-l-4 border-l-emerald-500 rounded-2xl'} overflow-hidden relative">${badge(col,stat, item)}${heroHeader}<div class="flex justify-between items-center ${isHero?'p-5':'p-3'} cursor-pointer" onclick="toggleDetails('${uniqueId}')"><div class="flex items-center gap-4"><div class="w-12 h-12 flex items-center justify-center"><i class="ph-fill ph-drop text-3xl text-teal-400"></i></div><div><span class="font-bold text-white tabular-nums block">${item.time}</span><span class="text-[10px] text-slate-500 uppercase tracking-wide">${cat?cat.label:'-'}</span></div></div><div class="text-3xl font-black ${col} tabular-nums">${item.val}</div><div class="flex items-center">${detailBtn}</div></div>${footer}</div>`;
}

// 8. KAYIT VE FORM İŞLEMLERİ
function getFormData(medicationScope = null) {
    const d = document.getElementById('manualDate').value;
    const t = document.getElementById('manualTime').value;

    if (!d || !t) {
        throw new Error('Geçerli bir tarih ve saat seçiniz');
    }

    const tsDate = new Date(`${d}T${t}`);
    const ts = tsDate.getTime();
    if (!Number.isFinite(ts)) {
        throw new Error('Geçerli bir tarih ve saat seçiniz');
    }
    
    // İlaçları topla (Hem ana listeden hem glikoz ekranından)
    const medsMap = new Map();
    const addMed = (el) => {
        const name = el.dataset.name;
        const strength = (el.dataset.strength || (el.dataset.dose ? el.dataset.dose+' mg' : '')).replace(/,/g,'.');
        // Aynı ürün birden fazla alanda seçilse bile tek kayıt oluşur.
        const key = normalizeMedName(name);
        const entry = `${name}${strength?` (${strength})`:''} [${t}]`;
        
        // Eğer ilaç zaten listede varsa ve yeni gelen doz bilgisi içeriyorsa, onu tercih et
        if (medsMap.has(key)) {
            const existing = medsMap.get(key);
            if (!existing.includes(' (') && strength) {
                medsMap.set(key, entry);
            }
        } else {
            medsMap.set(key, entry);
        }
    };
    if (medicationScope === 'glucose') document.querySelectorAll('.glucose-med-btn.active').forEach(addMed);
    else if (medicationScope === 'pressure') document.querySelectorAll('.bp-med-btn.active').forEach(addMed);
    else if (medicationScope === 'symptom') document.querySelectorAll('.symptom-med-btn.active').forEach(addMed);
    else {
        document.querySelectorAll('.med-btn.btn-active-med').forEach(addMed);
        document.querySelectorAll('.glucose-med-btn.active').forEach(addMed);
        document.querySelectorAll('.bp-med-btn.active').forEach(addMed);
        document.querySelectorAll('.nutrition-med-btn.active').forEach(addMed);
        document.querySelectorAll('.symptom-med-btn.active').forEach(addMed);
    }
    const meds = Array.from(medsMap.values());

    const syms = []; document.querySelectorAll('.sym-btn.btn-active-sym').forEach(e=>{ const s=e.querySelector('span'); syms.push(s ? (s.dataset.symptomOriginal || s.textContent) : e.textContent.trim()); });
    const diets = FoodLibraryManager.getSelectedTags();
    let actName = selectedActivity;
    const actGoalInput = document.getElementById('actGoal')?.value || '';
    let actGoal = null;
    if (actGoalInput.trim() !== '') {
        const parsedGoal = parseInt(actGoalInput, 10);
        if (!Number.isNaN(parsedGoal)) actGoal = parsedGoal;
    }
    return { editId: document.getElementById('editingId').value, dateStr: d.split('-').reverse().join('.'), time: t, timestamp: ts, symptoms: syms, symptomSeverities: Object.fromEntries(syms.filter(name=>symptomSeveritySelection.has(name)).map(name=>[name,symptomSeveritySelection.get(name)])), drugs: meds.join(', '), diets: diets, bpSys: document.getElementById('bpSys').value, bpDia: document.getElementById('bpDia').value, bpPulse: document.getElementById('bpPulse').value, glucoseVal: parseInt(document.getElementById('glucoseValue').value), actDuration: document.getElementById('actDuration').value, actName: actName, actGoal: actGoal, actMood: selectedActivityMood, activityWeightKg: (()=>{const old=DataManager.getItem(document.getElementById('editingId').value);return old?.activityEnergy?.weightKg ?? (Number(DataManager.getProfile().weight)||null);})(), actTempo: document.getElementById('actTempo')?.value || '', activityEnergy: (()=>{const tempo=document.getElementById('actTempo')?.value||'';const old=DataManager.getItem(document.getElementById('editingId').value)?.activityEnergy;if(old&&old.activity===actName&&old.minutes===Number(document.getElementById('actDuration').value)&&old.tempo===tempo&&old.activityType===window.ActivityEnergy?.category(actName))return old;return window.ActivityEnergy?.estimate(actName,document.getElementById('actDuration').value,tempo,DataManager.getProfile().weight)||null;})(), nutritionSnapshots: Object.entries(FoodLibraryManager.selectedFoods).filter(([_,selection])=>selection.count>0).map(([name,selection])=>{const previous=DataManager.getItem(document.getElementById('editingId').value)?.nutritionSnapshots?.find(x=>x?.name===name&&x.unit===selection.unit);if(previous)return {...previous,amount:Number(selection.count)};const food=FoodLibraryManager.library.find(x=>x.ad===name);return food?FoodNutrients.snapshot(food,selection.count):null;}).filter(Boolean) };
}

// Create a single independent entry without copying unrelated form fields.
function buildIndependentEntry(kind, form, choices, id) {
    if (!form || !choices || !form.dateStr || !form.time || !Number.isFinite(form.timestamp)) throw new Error('Geçerli bir tarih ve saat seçiniz');
    const base = { id, dateStr: form.dateStr, time: form.time, timestamp: form.timestamp };
    if (kind === 'glucose') {
        const value = Number(form.glucoseVal);
        if (!Number.isFinite(value) || value <= 0 || !choices.category) throw new Error('Kan şekeri ve ölçüm türünü seçiniz');
        return { ...base, val: value, glucoseVal: value, category: choices.category };
    }
    if (kind === 'pressure') {
        const sys = Number(form.bpSys), dia = Number(form.bpDia), pulse = form.bpPulse === '' ? null : Number(form.bpPulse);
        if (!Number.isFinite(sys) || sys <= 0 || !Number.isFinite(dia) || dia <= 0 || (pulse !== null && (!Number.isFinite(pulse) || pulse <= 0))) throw new Error('Geçerli tansiyon değerleri giriniz');
        return { ...base, type: 'pressure', sys, dia, pulse, bpSys: sys, bpDia: dia, bpPulse: pulse };
    }
    if (kind === 'nutrition') {
        if (!Array.isArray(form.diets) || !form.diets.length) throw new Error('Yemek veya içecek seçiniz');
        return { ...base, type: 'nutrition_only', diets: form.diets.slice(), nutritionSnapshots:Array.isArray(form.nutritionSnapshots)?form.nutritionSnapshots:[] };
    }
    if (kind === 'activity') {
        const duration = Number(form.actDuration);
        if (!choices.activity || !Number.isFinite(duration) || duration <= 0 || !choices.mood) throw new Error('Aktivite, süre ve hissiyat seçiniz');
        return { ...base, type: 'activity', name: choices.activity, duration, goal: form.actGoal, mood: choices.mood, actTempo: form.actTempo || '', activityEnergy: form.activityEnergy || null, activityWeightKg: form.activityEnergy?.weightKg || form.activityWeightKg || null, actName: choices.activity, actDuration: duration, actGoal: form.actGoal, actMood: choices.mood };
    }
    if (kind === 'symptom') {
        if (!Array.isArray(form.symptoms) || !form.symptoms.length) throw new Error('Belirti seçiniz');
        return { ...base, type: 'symptom_only', symptoms: form.symptoms.slice(), symptomSeverities: {...(form.symptomSeverities||{})} };
    }
    if (kind === 'medication') {
        if (typeof form.drugs !== 'string' || !form.drugs.trim()) throw new Error('İlaç seçiniz');
        return { ...base, type: 'medication_only', drugs: form.drugs };
    }
    throw new Error('Bilinmeyen kayıt türü');
}

function saveIndependentEntry(kind, medicationScope = null) {
    if (document.body.classList.contains('edit-mode-active')) return;
    const english = window.GLKOAITestLanguage?.currentLang === 'en';
    let entry;
    try {
        const form = getFormData(medicationScope);
        if (mainCurrentView === 'measurements' || mainCurrentView === 'lifestyle') {
            const now = new Date();
            form.dateStr = `${String(now.getDate()).padStart(2, '0')}.${String(now.getMonth() + 1).padStart(2, '0')}.${now.getFullYear()}`;
            form.time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
            form.timestamp = now.getTime();
            if (kind === 'medication' && form.drugs) form.drugs = form.drugs.replace(/\[\d{2}:\d{2}\]/g, `[${form.time}]`);
        }
        let id = Date.now();
        while (DataManager.getItem(id)) id++;
        entry = buildIndependentEntry(kind, form, { category: selectedCategory, activity: selectedActivity, mood: selectedActivityMood }, id);
        if (kind === 'glucose' && entry.category === 'pre_meal') entry.postMealReminderAt = entry.timestamp + 2 * 60 * 60 * 1000;
    } catch (error) {
        showToast(english ? 'Check the required fields for this entry.' : error.message, 'error');
        return;
    }
    if (kind === 'medication' && window.MedicationModule?.duplicate(entry)) { showToast(english ? 'This medicine is already recorded in this minute.' : 'Bu ilaç aynı dakika için zaten kayıtlı.', 'warn'); return; }
    const previous = DataManager.getAll().slice();
    try { DataManager.addOrUpdate(entry); }
    catch (error) {
        DataManager._data = previous;
        showToast(english ? 'Could not save the entry.' : 'Kayıt kaydedilemedi.', 'error');
        return;
    }
    try {
        if (kind === 'glucose') {
            document.getElementById('glucoseValue').value = '';
            selectedCategory = '';
            document.querySelectorAll('.cat-btn').forEach(button => { button.classList.remove('btn-active-cat', 'border-blue-500', 'bg-blue-900/20'); button.classList.add('border-slate-600', 'bg-slate-800'); });
            document.getElementById('alarmSection')?.classList.add('hidden');
        } else if (kind === 'pressure') {
            ['bpSys', 'bpDia', 'bpPulse'].forEach(id => { const field = document.getElementById(id); if (field) field.value = ''; });
        } else if (kind === 'nutrition') {
            try {
                Object.keys(FoodLibraryManager.selectedFoods).forEach(name => { const food = FoodLibraryManager.library.find(item => item.ad === name); if (food && FoodLibraryManager.selectedFoods[name].count > 0) food.freq = (Number(food.freq) || 0) + 1; });
                FoodLibraryManager.saveLib();
            } catch (error) { console.error('Food frequency could not be saved:', error); }
            const unmarkedMealMeds = window.CentralMedTracker?.getUnmarkedMealMedsForCurrentSlot?.() || [];
            FoodLibraryManager.selectedFoods = {};
            FoodLibraryManager.closePanel();
            FoodLibraryManager.renderGrid();
            window.CentralMedTracker?.advanceMealSlot();
            if (unmarkedMealMeds.length > 0) {
                window.CentralMedTracker?.showMealSaveMedReminder?.(unmarkedMealMeds);
            }
        } else if (kind === 'activity') {
            selectedActivity = ''; selectedActivityMood = '';
            const tempo=document.getElementById('actTempo');if(tempo)tempo.value='';window.ActivityEnergy?.preview();
            const duration = document.getElementById('actDuration'); if (duration) duration.value = '';
            document.querySelectorAll('.act-btn').forEach(button => { button.classList.remove('btn-active-act', 'border-[#edb015]', 'bg-[#edb015]/20'); button.classList.add('bg-slate-800', 'border-slate-600'); });
            applyActivityMoodSelection('');
        } else if (kind === 'symptom') {
            document.querySelectorAll('.sym-btn.btn-active-sym').forEach(button => toggleTag(button, 'sym', false));
        } else if (kind === 'medication') {
            const selectedScope=medicationScope==='glucose'?'.glucose-med-btn.active':medicationScope==='pressure'?'.bp-med-btn.active':medicationScope==='symptom'?'.symptom-med-btn.active':'.med-btn.btn-active-med, .glucose-med-btn.active, .bp-med-btn.active, .nutrition-med-btn.active, .symptom-med-btn.active';
            document.querySelectorAll(selectedScope).forEach(button => setMedicationSelection(button.dataset.name, false));
        }
        renderList(); updateHeaderStats(); updateHeaderDots(); updateSaveButtonVisibility(); schedulePostMealReminder();
    } catch (error) { console.error('Saved entry refresh failed:', error); }
    showToast(entry.postMealReminderAt ? (english ? 'Saved. Reminder in 2 hours.' : 'Kaydedildi. 2 saat sonra hatırlatma.') : (english ? 'Saved.' : 'Kaydedildi.'), 'success');
}

const reminderCategories = {
    glucose: { color: '#2dd4bf', tr: 'Kan şekeri ölçümü', en: 'Blood glucose measurement' },
    pressure: { color: '#fb7185', tr: 'Tansiyon ölçümü', en: 'Blood pressure measurement' },
    nutrition: { color: '#fb923c', tr: 'Yemek', en: 'Meal' },
    water: { color: '#22d3ee', tr: 'Su içme', en: 'Drink water' },
    activity: { color: '#facc15', tr: 'Aktivite', en: 'Activity' },
    symptom: { color: '#c6a34a', tr: 'Hissiyat / belirti', en: 'Feeling / symptom' },
    medication: { color: '#a78bfa', tr: 'İlaç', en: 'Medication' }
};
function reminderCategoryColor(category) { return reminderCategories[category]?.color || ''; }
function reminderLabel(item) { if(item.standardReminder)return window.GLKOAITestLanguage?.currentLang==='en'?item.labelEn:item.label;const info = reminderCategories[item.category]; return item.defaultCategoryLabel && info ? (window.GLKOAITestLanguage?.currentLang === 'en' ? info.en : info.tr) : item.label; }
function initSectionReminderButtons() {
    const targets = [['glucoseDetails','glucose'], ['bpDetails','pressure'], ['nutDetails','nutrition'], ['activityDetails','activity'], ['statusDetails','symptom']];
    targets.forEach(([id, category]) => {
        const section = document.getElementById(id), summary = section?.querySelector(':scope > summary');
        if (!summary || section.querySelector(':scope > .section-reminder-bell')) return;
        const button = document.createElement('button'); button.type = 'button'; button.className = 'section-reminder-bell';
        button.style.setProperty('--reminder-color', reminderCategoryColor(category));
        button.dataset.testTitleTr = `${reminderCategories[category].tr} hatırlatması ekle`; button.dataset.testTitleEn = `Add ${reminderCategories[category].en.toLowerCase()} reminder`; button.dataset.testAriaLabelTr = button.dataset.testTitleTr; button.dataset.testAriaLabelEn = button.dataset.testTitleEn;
        const english = window.GLKOAITestLanguage?.currentLang === 'en'; button.title = english ? button.dataset.testTitleEn : button.dataset.testTitleTr; button.setAttribute('aria-label', button.title);
        button.innerHTML = '<i class="ph-bold ph-bell-ringing" aria-hidden="true"></i>'; button.addEventListener('click', () => openSectionReminder(category));
        section.classList.add('has-section-reminder'); summary.after(button);
    });
    const nutrition = document.getElementById('nutDetails');
    const foodTitle = document.getElementById('foodSelectHeading');
    if (foodTitle && !nutrition.querySelector('.section-water-bell')) {
        const heading = document.createElement('div'); heading.className = 'section-water-heading glk-orange-divider glk-orange-divider--heading'; foodTitle.before(heading); heading.appendChild(foodTitle);
        const button = document.createElement('button'); button.type = 'button'; button.className = 'section-reminder-bell section-water-bell'; button.style.setProperty('--reminder-color', reminderCategoryColor('water'));
        button.dataset.testTitleTr = 'Su hatırlatması ekle'; button.dataset.testTitleEn = 'Add water reminder'; button.dataset.testAriaLabelTr = button.dataset.testTitleTr; button.dataset.testAriaLabelEn = button.dataset.testTitleEn; button.title = window.GLKOAITestLanguage?.currentLang === 'en' ? button.dataset.testTitleEn : button.dataset.testTitleTr; button.setAttribute('aria-label', button.title);
        button.innerHTML = '<i class="ph-bold ph-bell-ringing" aria-hidden="true"></i>'; button.addEventListener('click', () => openSectionReminder('water')); heading.appendChild(button);
    }
    const med = document.getElementById('nutritionMedsSection');
    if (med && !med.querySelector('.section-medication-bell')) {
        const button = document.createElement('button'); button.type = 'button'; button.className = 'section-reminder-bell section-medication-bell'; button.style.setProperty('--reminder-color', reminderCategoryColor('medication'));
        button.dataset.testTitleTr = 'İlaç hatırlatması ekle'; button.dataset.testTitleEn = 'Add medication reminder'; button.dataset.testAriaLabelTr = button.dataset.testTitleTr; button.dataset.testAriaLabelEn = button.dataset.testTitleEn; button.title = window.GLKOAITestLanguage?.currentLang === 'en' ? button.dataset.testTitleEn : button.dataset.testTitleTr; button.setAttribute('aria-label', button.title);
        button.innerHTML = '<i class="ph-bold ph-bell-ringing" aria-hidden="true"></i>'; button.addEventListener('click', () => openSectionReminder('medication')); med.classList.add('has-section-reminder'); med.prepend(button);
    }
}
function setReminderScheduleChoice(id, value) {
    if (!['once', 'repeat'].includes(value)) return;
    const field = document.getElementById(id);
    if (!field) return;
    field.value = value;
    if (id === 'sectionReminderType') updateSectionReminderFields();
    else if (id === 'reminderScheduleType') updateReminderFormType();
}
function updateSectionReminderFields() {
    const repeat = document.getElementById('sectionReminderType').value === 'repeat';
    document.getElementById('sectionReminderOnce').hidden = repeat; document.getElementById('sectionReminderRepeat').hidden = !repeat;
}
let sectionReminderCategory = '';
function populateActivityReminderChoices(category, { preserveSelection = false } = {}) {
    const wrapper = document.getElementById('sectionReminderActivityChoice');
    const select = document.getElementById('sectionReminderActivity');
    wrapper.hidden = category !== 'activity';
    const previousSelection = preserveSelection ? select.value : '';
    select.replaceChildren();
    if (wrapper.hidden) return;
    const english = window.GLKOAITestLanguage?.currentLang === 'en';
    const list = [...new Set(safeParseStorage('activityList', []).filter(name => typeof name === 'string' && name.trim()))];
    const prompt = document.createElement('option'); prompt.value = '';
    prompt.textContent = list.length ? (english ? 'Choose an activity' : 'Aktivite seç') : (english ? 'No activities defined' : 'Tanımlı aktivite yok');
    select.appendChild(prompt);
    list.forEach(name => { const option = document.createElement('option'); option.value = name; option.textContent = name; select.appendChild(option); });
    select.disabled = !list.length;
    if (previousSelection && list.includes(previousSelection)) select.value = previousSelection;
    else if (selectedActivity && list.includes(selectedActivity)) select.value = selectedActivity;
    select.onchange = () => { if (select.value) document.getElementById('sectionReminderName').value = select.value; };
    select.profileChoiceRefresh?.();
}
function refreshSectionReminderLanguage() {
    const dialog = document.getElementById('sectionReminderDialog');
    if (!dialog?.open || !reminderCategories[sectionReminderCategory]) return;
    const english = window.GLKOAITestLanguage?.currentLang === 'en';
    const info = reminderCategories[sectionReminderCategory];
    document.getElementById('sectionReminderTitle').textContent = english ? `${info.en} reminder` : `${info.tr} hatırlatması`;
    if (sectionReminderCategory === 'activity') populateActivityReminderChoices('activity', { preserveSelection: true });
}
window.refreshSectionReminderLanguage = refreshSectionReminderLanguage;
function openSectionReminder(category) {
    if (!reminderCategories[category]) return;
    window.MedicationEditor?.resetReminder();
    sectionReminderCategory = category;
    const english = window.GLKOAITestLanguage?.currentLang === 'en';
    const info = reminderCategories[category];
    const form = document.getElementById('sectionReminderForm'); form.reset(); document.getElementById('sectionReminderType').value = 'once'; updateSectionReminderFields();
    document.getElementById('sectionReminderTitle').textContent = english ? `${info.en} reminder` : `${info.tr} hatırlatması`;
    document.getElementById('sectionReminderName').value = category === 'activity' && selectedActivity ? selectedActivity : (english ? info.en : info.tr);
    populateActivityReminderChoices(category);
    const at = new Date(Date.now() + 3600000), pad = n => String(n).padStart(2,'0');
    document.getElementById('sectionReminderDate').value = `${at.getFullYear()}-${pad(at.getMonth()+1)}-${pad(at.getDate())}T${pad(at.getHours())}:${pad(at.getMinutes())}`;
    document.getElementById('sectionReminderTime').value = `${pad(at.getHours())}:${pad(at.getMinutes())}`;
    const dialog = document.getElementById('sectionReminderDialog'); dialog.style.setProperty('--reminder-color', info.color); dialog.showModal();
}
function saveSectionReminder(form) {
    const english = window.GLKOAITestLanguage?.currentLang === 'en', category = sectionReminderCategory;
    if (!reminderCategories[category]) return;
    const label = document.getElementById('sectionReminderName').value.trim();
    if (!label) { showToast(english ? 'Enter a reminder name.' : 'Hatırlatma adını girin.', 'warn'); return; }
    let id = Date.now(); while (AssistantManager.data.some(item => item.id === id)) id++;
    let item;
    if (document.getElementById('sectionReminderType').value === 'repeat') {
        const time = document.getElementById('sectionReminderTime').value;
        const days = Array.from(form.querySelectorAll('input[name="sectionReminderDay"]:checked')).map(input => Number(input.value));
        const match = /^(\d{2}):(\d{2})$/.exec(time);
        if (!match || Number(match[1]) > 23 || Number(match[2]) > 59 || !days.length) { showToast(english ? 'Select a time and at least one day.' : 'Saat ve en az bir gün seçin.', 'warn'); return; }
        item = { id, type: 'alarm', time, label, category, active: true, days };
    } else {
        const raw = document.getElementById('sectionReminderDate').value, dueAt = raw ? new Date(raw).getTime() : NaN;
        if (!Number.isFinite(dueAt) || dueAt <= Date.now()) { showToast(english ? 'Choose a future date and time.' : 'Gelecekte bir tarih ve saat seçin.', 'warn'); return; }
        item = { id, type: 'one_time', label, category, dueAt, dismissed: false };
    }
    const info = reminderCategories[category]; item.defaultCategoryLabel = label === (english ? info.en : info.tr);
    let additions;
    try { additions = window.MedicationEditor?.reminderEntries(item) || [item]; }
    catch(error) { showToast(error.message, 'warn'); return; }
    const previous = AssistantManager.data.slice();
    const ids = new Set(previous.map(entry=>entry.id));
    additions = additions.filter(entry => !entry.sourceMedication || !previous.some(old => old.sourceMedication === entry.sourceMedication && old.type === entry.type && old.time === entry.time && old.dueAt === entry.dueAt && JSON.stringify(old.days || []) === JSON.stringify(entry.days || []) && old.active !== false));
    if (!additions.length) { showToast(english ? 'These reminders already exist.' : 'Bu hatırlatmalar zaten var.', 'warn'); return; }
    additions.forEach(entry => { while(ids.has(entry.id)) entry.id++; ids.add(entry.id); AssistantManager.data.push(entry); });
    try { AssistantManager.save(); } catch (_) { AssistantManager.data = previous; showToast(english ? 'Could not save reminder.' : 'Hatırlatma kaydedilemedi.', 'error'); return; }
    document.getElementById('sectionReminderDialog').close();
    try { AssistantManager.render(); schedulePostMealReminder(); } catch (error) { console.error('Reminder saved but refresh failed:', error); }
    showToast(english ? 'Reminder saved.' : 'Hatırlatma kaydedildi.', 'success');
}
document.addEventListener('DOMContentLoaded', initSectionReminderButtons, { once: true });

let postMealReminderTimer = null;
const notifiedPostMealReminderIds = new Set();
function hasDuePostMealReminder(now = Date.now()) {
    return DataManager.getAll().some(item => item && Number.isFinite(item.postMealReminderAt) && item.postMealReminderAt <= now && !item.postMealReminderDismissed);
}
function enableReminderSwipe(card, canDismiss, dismiss) {
    let startX = null, startY = null, pointerId = null, dragging = false;
    const reset = () => { card.classList.remove('is-dragging'); card.style.transform = ''; startX = null; startY = null; pointerId = null; dragging = false; };
    card.addEventListener('pointerdown', event => {
        if (event.button !== undefined && event.button !== 0) return;
        if (event.target.closest?.('button, input, select, textarea, [contenteditable="true"]')) return;
        startX = event.clientX; startY = event.clientY; pointerId = event.pointerId;
        try { card.setPointerCapture(pointerId); } catch (_) {}
    });
    card.addEventListener('pointermove', event => {
        if (startX === null || event.pointerId !== pointerId) return;
        const dx = event.clientX - startX, dy = event.clientY - startY;
        if (!dragging && Math.abs(dx) < 6) return;
        if (!dragging && Math.abs(dy) > Math.abs(dx)) { reset(); return; }
        dragging = true; card.classList.add('is-dragging');
        const distance = canDismiss() ? dx : Math.max(-60, Math.min(60, dx * 0.4));
        card.style.transform = `translateX(${distance}px)`;
    });
    card.addEventListener('pointerup', event => {
        if (startX === null || event.pointerId !== pointerId) return;
        const dx = event.clientX - startX;
        const shouldDismiss = dragging && Math.abs(dx) >= 60 && canDismiss();
        card.classList.remove('is-dragging');
        if (shouldDismiss) { card.style.transform = `translateX(${dx > 0 ? '110%' : '-110%'})`; setTimeout(() => { if (canDismiss()) dismiss(); else reset(); }, 220); }
        else reset();
        startX = null; startY = null; pointerId = null; dragging = false;
    });
    card.addEventListener('pointercancel', reset);
    card.addEventListener('lostpointercapture', () => { if (startX !== null) reset(); });
}
function nextRecurringOccurrence(item, after) {
    if(item?.standardReminder&&window.StandardBodyReminders)return window.StandardBodyReminders.next(item,after);
    if (!item || item.active === false || !Array.isArray(item.days) || !item.days.length || !/^\d{2}:\d{2}$/.test(item.time || '')) return null;
    const [hour, minute] = item.time.split(':').map(Number);
    if (hour > 23 || minute > 59) return null;
    const first = new Date(after); first.setHours(0, 0, 0, 0);
    for (let offset = 0; offset <= 7; offset++) {
        const candidate = new Date(first); candidate.setDate(first.getDate() + offset); candidate.setHours(hour, minute, 0, 0);
        if (candidate.getHours() === hour && candidate.getMinutes() === minute && item.days.includes(candidate.getDay()) && candidate.getTime() > after) return candidate.getTime();
    }
    return null;
}
function validNoteTimestamp(value) { return Number.isFinite(value) && Number.isFinite(new Date(value).getTime()); }
function noteReminderExpired(item, now) {
    return item.durationType === 'timed' && Number.isFinite(item.notifyAt) && Number.isFinite(item.durationMinutes) && now >= item.notifyAt + item.durationMinutes * 60000;
}
function schedulePostMealReminder() {
    if (postMealReminderTimer) clearTimeout(postMealReminderTimer);
    const now = Date.now();
    const reminders = DataManager.getAll().filter(item => item && Number.isFinite(item.postMealReminderAt) && !item.postMealReminderDismissed && !window.ProfilePage?.reminderPaused('glucose')).map(item => ({ source: 'measurement', item, dueAt: item.postMealReminderAt }));
    let recurringChanged = false, catchUpPending = false;
    const changed = [];
    const recurring = AssistantManager.data.filter(item => item.type === 'alarm' && item.active !== false && !window.ProfilePage?.reminderPaused(item.category));
    recurring.forEach(item => {
        const previous = { item, nextOccurrenceAt: item.nextOccurrenceAt, pendingOccurrences: item.pendingOccurrences };
        let next = item.nextOccurrenceAt;
        if (!Number.isFinite(next)) next = nextRecurringOccurrence(item, now);
        const pending = Array.isArray(item.pendingOccurrences) ? item.pendingOccurrences.filter(Number.isFinite) : [];
        let steps = 0;
        while (Number.isFinite(next) && next <= now && steps < 366) {
            if (!pending.includes(next)) pending.push(next);
            const following = nextRecurringOccurrence(item, next);
            if (following === null || following <= next) { next = null; break; }
            next = following; steps++;
        }
        if (Number.isFinite(next) && next <= now) catchUpPending = true;
        if (next !== item.nextOccurrenceAt || pending.length !== (item.pendingOccurrences?.length || 0)) {
            changed.push(previous); item.nextOccurrenceAt = next; item.pendingOccurrences = pending; recurringChanged = true;
        }
    });
    if (recurringChanged) {
        try { AssistantManager.save(); }
        catch (_) {
            changed.forEach(old => { if (old.nextOccurrenceAt === undefined) delete old.item.nextOccurrenceAt; else old.item.nextOccurrenceAt = old.nextOccurrenceAt; if (old.pendingOccurrences === undefined) delete old.item.pendingOccurrences; else old.item.pendingOccurrences = old.pendingOccurrences; });
            showToast(window.GLKOAITestLanguage?.currentLang === 'en' ? 'Could not schedule reminders.' : 'Hatırlatmalar planlanamadı.', 'error');
        }
    }
    recurring.forEach(item => {
        (Array.isArray(item.pendingOccurrences) ? item.pendingOccurrences : []).filter(Number.isFinite).forEach(dueAt => reminders.push({ source: 'recurring', item, dueAt }));
        if (Number.isFinite(item.nextOccurrenceAt) && !(Array.isArray(item.pendingOccurrences) && item.pendingOccurrences.includes(item.nextOccurrenceAt))) reminders.push({ source: 'recurring', item, dueAt: item.nextOccurrenceAt });
    });
    AssistantManager.data.filter(item => item.type === 'one_time' && Number.isFinite(item.dueAt) && !item.dismissed && !window.ProfilePage?.reminderPaused(item.category)).forEach(item => reminders.push({ source: 'one_time', item, dueAt: item.dueAt }));
    AssistantManager.data.filter(item => item.type === 'note' && item.notify && validNoteTimestamp(item.notifyAt) && !item.notificationDismissed).forEach(item => reminders.push({ source: 'note', item, dueAt: item.notifyAt }));
    const dueTimedMeds = window.CentralMedTracker?.getDueTimedMeds?.(new Date(now)) || [];
    dueTimedMeds.forEach(({ med, info }) => {
        reminders.push({
            source: 'timed_med',
            item: { id: `timed-med-${normalizeMedName(med.name)}`, category: 'medication', med, info },
            dueAt: info.dueAtTimestamp || now
        });
    });
    reminders.sort((a, b) => {
        const aDue = a.source === 'note' ? noteReminderExpired(a.item, now) : a.dueAt <= now, bDue = b.source === 'note' ? noteReminderExpired(b.item, now) : b.dueAt <= now;
        if (aDue !== bDue) return aDue ? 1 : -1;
        return aDue ? b.dueAt - a.dueAt : a.dueAt - b.dueAt;
    });
    const english = window.GLKOAITestLanguage?.currentLang === 'en';
    const near = reminders.filter(reminder => reminder.dueAt <= now + 24 * 60 * 60 * 1000);
    const badge = document.getElementById('reminderBellBadge');
    const bell = document.getElementById('btnReminderBell');
    if (badge) { badge.hidden = near.length === 0; badge.textContent = near.length > 99 ? '99+' : String(near.length); badge.classList.toggle('is-due', near.some(reminder => reminder.source === 'note' ? noteReminderExpired(reminder.item, now) : reminder.dueAt <= now)); }
    if (bell) bell.setAttribute('aria-label', english ? `Reminders, ${near.length} due or within 24 hours` : `Hatırlatıcılar, zamanı gelen veya 24 saat içindeki ${near.length} hatırlatma`);
    const list = document.getElementById('homeReminderList');
    if (!list) return;
    list.replaceChildren();
    const endToday = new Date(now); endToday.setHours(23, 59, 59, 999);
    const visibleReminders = reminders.filter(reminder => (reminder.source !== 'note' || reminder.dueAt <= now) && (reminder.item.category !== 'activity' || reminder.dueAt <= endToday.getTime()));
    list.hidden = visibleReminders.length === 0;
    list.style.display = mainCurrentView === 'home' && visibleReminders.length ? '' : 'none';
    let dueToastShown = false;
    visibleReminders.forEach(reminder => {
        const { item, dueAt, source } = reminder;
        if (source === 'timed_med') {
            const { med, info } = item;
            const fullTitle = window.CentralMedTracker?.formatMedFullTitle?.(med) || med.name;
            const card = document.createElement('div');
            card.className = 'home-reminder-card home-reminder-card--timed-med is-due';
            card.style.setProperty('--reminder-color', med.color || '#a78bfa');
            card.dataset.timedMed = med.name;
            const icon = document.createElement('i'); icon.className = 'ph-fill ph-pill home-reminder-icon'; icon.setAttribute('aria-hidden', 'true');
            const body = document.createElement('div'); body.className = 'home-reminder-body';
            const label = document.createElement('div'); label.className = 'home-reminder-title'; label.textContent = fullTitle;
            const warning = document.createElement('div'); warning.className = 'home-reminder-overdue-label';
            warning.innerHTML = `<i class="ph-bold ph-clock" aria-hidden="true"></i><span>${escapeMedicationText(info.earliestDueTime)} · ${english ? 'Waiting to be taken' : 'Alım bekliyor'}</span>`;
            body.append(label, warning);
            const actions = document.createElement('div'); actions.className = 'home-reminder-med-actions';
            const badgeChip = document.createElement('span'); badgeChip.className = 'med-dose-badge is-due home-reminder-med-badge'; badgeChip.textContent = info.label;
            const takeBtn = document.createElement('button'); takeBtn.type = 'button'; takeBtn.className = 'home-reminder-dismiss home-reminder-take-btn';
            takeBtn.textContent = english ? 'Mark taken' : 'İçtim';
            takeBtn.addEventListener('click', () => window.CentralMedTracker?.recordTake(med.name, { context: 'reminder' }));
            actions.append(badgeChip, takeBtn);
            card.append(icon, body, actions);
            list.appendChild(card);
            return;
        }
        const arrived = dueAt <= now;
        const due = source === 'note' ? noteReminderExpired(item, now) : arrived;
        const remaining = Math.max(0, Math.ceil((dueAt - now) / 60000));
        const at = new Date(dueAt);
        const time = `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
        const isToday = at.toDateString() === new Date(now).toDateString();
        const when = isToday ? time : `${new Intl.DateTimeFormat(english ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short' }).format(at)} ${time}`;
        const card = document.createElement('div');
        card.className = `home-reminder-card${due ? ' is-due' : ''}`;
        const categoryColor = source === 'note' ? '#a78bfa' : reminderCategoryColor(source === 'measurement' ? 'glucose' : item.category); if (categoryColor) card.style.setProperty('--reminder-color', categoryColor);
        const icon = document.createElement('i'); icon.className = 'ph-bold ph-bell-ringing home-reminder-icon'; icon.setAttribute('aria-hidden', 'true');
        const body = document.createElement('div'); body.className = 'home-reminder-body';
        const label = document.createElement('div'); label.className = `home-reminder-title${source === 'note' ? ' note-reminder-title' : ''}`; label.textContent = source === 'note' ? item.text : source === 'measurement' ? (english ? 'Post-meal glucose measurement' : 'Yemek sonrası kan şekeri ölçümü') : (['Yeni Hatırlatma', 'Sabah İlacı'].includes(item.label) ? (window.GLKOAITestLanguage?.translate(item.label) || item.label) : reminderLabel(item));
        const status = document.createElement('div'); status.className = 'home-reminder-status';
        const isBodyStd = source === 'recurring' && (item.standardReminder === 'weight' || item.standardReminder === 'waist');
        if (isBodyStd && typeof window.formatBodyMeasurementCountdown === 'function') {
            const cd = window.formatBodyMeasurementCountdown(dueAt, now, english);
            status.textContent = cd.state === 'due' ? cd.text : `${when} · ${cd.text}`;
            status.classList.add('body-countdown-singleline');
        } else {
            const duration = remaining >= 60 ? `${Math.floor(remaining / 60)} ${english ? 'h' : 'sa'} ${String(remaining % 60).padStart(2, '0')} ${english ? 'min' : 'dk'}` : `${String(remaining).padStart(2, '0')} ${english ? 'min' : 'dk'}`;
            status.textContent = source === 'note' ? (due ? (english ? `Expired: ${when}` : `${when} · Süresi doldu`) : (english ? `Note reminder · ${when}` : `Not bildirimi · ${when}`)) : due ? (english ? `Due: ${when}` : `${when} · Zamanı geldi`) : (english ? `${when} · ${duration} remaining` : `${when} · ${duration} kaldı`);
        }
        body.appendChild(label);
        if (due) {
            const warning = document.createElement('div'); warning.className = 'home-reminder-overdue-label';
            const warningIcon = document.createElement('i'); warningIcon.className = 'ph-bold ph-warning-circle'; warningIcon.setAttribute('aria-hidden', 'true');
            const warningText = document.createElement('span'); warningText.textContent = isBodyStd ? (english ? 'Time to measure' : 'Ölçüm zamanı') : (english ? 'Overdue' : 'Süresi geçti');
            warning.append(warningIcon, warningText); body.appendChild(warning);
        }
        body.appendChild(status); card.append(icon, body);
        const dismiss = () => {
                if (Date.now() < dueAt) return;
                if (source === 'note') {
                    const current = AssistantManager.data.find(value => value.type === 'note' && value.id === item.id);
                    if (!current || current.notifyAt !== dueAt || current.notificationDismissed) { schedulePostMealReminder(); return; }
                    const previous = current.notificationDismissed; current.notificationDismissed = true;
                    try { AssistantManager.save(); } catch (_) { current.notificationDismissed = previous; showToast(english ? 'Could not dismiss reminder.' : 'Bildirim kapatılamadı.', 'error'); return; }
                    schedulePostMealReminder(); return;
                }
                if (source === 'recurring') {
                    const current = AssistantManager.data.find(value => value.type === 'alarm' && value.id === item.id);
                    if (!current || !Array.isArray(current.pendingOccurrences) || !current.pendingOccurrences.includes(dueAt)) { schedulePostMealReminder(); return; }
                    const previous = current.pendingOccurrences;
                    current.pendingOccurrences = previous.filter(value => value !== dueAt);
                    try { AssistantManager.save(); } catch (_) { current.pendingOccurrences = previous; showToast(english ? 'Could not dismiss reminder.' : 'Hatırlatma kapatılamadı.', 'error'); return; }
                    schedulePostMealReminder(); return;
                }
                if (source === 'one_time') {
                    const current = AssistantManager.data.find(value => value.type === 'one_time' && value.id === item.id);
                    if (!current || current.dueAt !== dueAt) { schedulePostMealReminder(); return; }
                    const oldValue = current.dismissed; current.dismissed = true;
                    try { AssistantManager.save(); } catch (_) { current.dismissed = oldValue; showToast(english ? 'Could not dismiss reminder.' : 'Hatırlatma kapatılamadı.', 'error'); return; }
                    schedulePostMealReminder(); return;
                }
                const current = DataManager.getItem(item.id);
                if (!current || current.postMealReminderAt !== dueAt) { schedulePostMealReminder(); return; }
                const previous = DataManager.getAll().slice();
                try { DataManager.addOrUpdate({ ...current, postMealReminderDismissed: true }); } catch (_) { DataManager._data = previous; showToast(english ? 'Could not dismiss reminder.' : 'Hatırlatma kapatılamadı.', 'error'); return; }
                schedulePostMealReminder();
            };
        enableReminderSwipe(card, () => Date.now() >= dueAt, dismiss);
        if (due || (source === 'note' && arrived)) {
            const button = document.createElement('button'); button.type = 'button'; button.className = 'home-reminder-dismiss'; button.textContent = source === 'note' ? (english ? 'Read' : 'Okudum') : (english ? 'Dismiss' : 'Kapat'); button.addEventListener('click', dismiss); card.appendChild(button);
            const notificationKey = `${source}:${item.id}:${dueAt}`;
            if (!notifiedPostMealReminderIds.has(notificationKey)) { notifiedPostMealReminderIds.add(notificationKey); if (!dueToastShown) { dueToastShown = true; showToast(source !== 'measurement' ? (english ? 'Reminder is due.' : 'Hatırlatmanın zamanı geldi.') : (english ? 'Post-meal glucose reminder is due.' : 'Yemek sonrası ölçüm hatırlatmasının zamanı geldi.'), 'warn'); } }
        }
        list.appendChild(card);
    });
    const transitionTimes = reminders.flatMap(reminder => {
        const result = reminder.dueAt > now ? [reminder.dueAt] : [];
        if (reminder.source === 'note' && reminder.item.durationType === 'timed' && Number.isFinite(reminder.item.durationMinutes)) { const end = reminder.dueAt + reminder.item.durationMinutes * 60000; if (end > now) result.push(end); }
        return result;
    });
    const nextTimedMedAt = window.CentralMedTracker?.getNextTimedMedTimestamp?.(new Date(now));
    if (Number.isFinite(nextTimedMedAt) && nextTimedMedAt > now) transitionTimes.push(nextTimedMedAt);
    const nextTransition = transitionTimes.length ? Math.min(...transitionTimes) : null;
    if (catchUpPending) postMealReminderTimer = setTimeout(schedulePostMealReminder, 1000);
    else if (nextTransition !== null) postMealReminderTimer = setTimeout(schedulePostMealReminder, Math.min(nextTransition - now + 20, 60000));
    renderOneTimeReminders();
    syncRecurringReminderDueStyles();
}

function updateReminderFormType() {
    const repeating = document.getElementById('reminderScheduleType')?.value === 'repeat';
    const single = document.getElementById('singleReminderFields');
    const recurring = document.getElementById('recurringReminderFields');
    if (single) single.hidden = repeating;
    if (recurring) recurring.hidden = !repeating;
}
function syncRecurringReminderDueStyles() {
    const container = document.getElementById('reminderCardsArea');
    if (!container) return;
    const english = window.GLKOAITestLanguage?.currentLang === 'en';
    container.querySelectorAll('[data-reminder-alarm-id]').forEach(card => {
        const item = AssistantManager.data.find(entry => entry.type === 'alarm' && String(entry.id) === card.dataset.reminderAlarmId);
        const pending = item?.active === false ? 0 : (Array.isArray(item?.pendingOccurrences) ? item.pendingOccurrences.filter(value => Number.isFinite(value) && value <= Date.now()).length : 0);
        const overdue = pending > 0 || (item?.active !== false && Number.isFinite(item?.nextOccurrenceAt) && item.nextOccurrenceAt <= Date.now());
        card.classList.toggle('is-due', overdue);
        const badge = card.querySelector('.reminder-overdue-count');
        if (badge) { badge.hidden = !overdue; badge.textContent = english ? `Overdue: ${pending || 1}` : `Süresi geçen: ${pending || 1}`; }
    });
}
function refreshReminderEmptyState() {
    const empty = document.getElementById('reminderListEmpty');
    if (!empty) return;
    const hasMeasurement = DataManager.getAll().some(item => item && Number.isFinite(item.postMealReminderAt));
    const hasManual = AssistantManager.data.some(item => item && (item.type === 'one_time' || item.type === 'alarm' || (item.type === 'note' && item.notify && validNoteTimestamp(item.notifyAt))));
    const hasDueTimedMeds = (window.CentralMedTracker?.getDueTimedMeds?.() || []).length > 0;
    empty.hidden = hasMeasurement || hasManual || hasDueTimedMeds;
}
function renderOneTimeReminders(force = false) {
    const container = document.getElementById('oneTimeRemindersArea');
    if (!container || (!force && container.querySelector('.reminder-editing'))) return;
    const english = window.GLKOAITestLanguage?.currentLang === 'en';
    const items = DataManager.getAll().filter(item => item && Number.isFinite(item.postMealReminderAt)).map(item => ({ source: 'measurement', item, dueAt: item.postMealReminderAt }));
    AssistantManager.data.filter(item => item && item.type === 'one_time' && Number.isFinite(item.dueAt)).forEach(item => items.push({ source: 'one_time', item, dueAt: item.dueAt }));
    AssistantManager.data.filter(item => item && item.type === 'note' && item.notify && validNoteTimestamp(item.notifyAt)).forEach(item => items.push({ source: 'note', item, dueAt: item.notifyAt }));
    items.sort((a, b) => a.dueAt - b.dueAt);
    container.replaceChildren();
    const dueTimedMeds = window.CentralMedTracker?.getDueTimedMeds?.() || [];
    dueTimedMeds.forEach(({ med, info }) => {
        const fullTitle = window.CentralMedTracker?.formatMedFullTitle?.(med) || med.name;
        const card = document.createElement('div');
        card.className = 'one-time-reminder one-time-reminder--timed-med is-due';
        card.style.setProperty('--reminder-color', med.color || '#a78bfa');
        const heading = document.createElement('div');
        heading.className = 'one-time-reminder-heading';
        const label = document.createElement('span');
        label.className = 'one-time-reminder-label';
        label.textContent = fullTitle;
        const badgeChip = document.createElement('span');
        badgeChip.className = 'med-dose-badge is-due home-reminder-med-badge';
        badgeChip.textContent = info.label;
        const takeBtn = document.createElement('button');
        takeBtn.type = 'button';
        takeBtn.className = 'home-reminder-dismiss home-reminder-take-btn';
        takeBtn.textContent = english ? 'Mark taken' : 'İçtim';
        takeBtn.addEventListener('click', () => window.CentralMedTracker?.recordTake(med.name, { context: 'reminder' }));
        heading.append(label, badgeChip, takeBtn);
        const desc = document.createElement('p');
        desc.className = 'one-time-reminder-date';
        desc.textContent = `${info.earliestDueTime} · ${english ? 'Scheduled daily dose pending' : 'Saatli günlük doz bekliyor'}`;
        card.append(heading, desc);
        container.appendChild(card);
    });
    items.forEach(({ source, item, dueAt }) => {
        if (source === 'note') {
            const now = Date.now(), expired = noteReminderExpired(item, now);
            const card = document.createElement('div'); card.className = `one-time-reminder${expired && !item.notificationDismissed ? ' is-due' : ''}`; card.style.setProperty('--reminder-color', '#a78bfa');
            const heading = document.createElement('div'); heading.className = 'one-time-reminder-heading';
            const label = document.createElement('span'); label.className = 'one-time-reminder-label note-reminder-title'; label.textContent = item.text;
            const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'one-time-reminder-action'; edit.setAttribute('aria-label', english ? 'Edit note' : 'Notu düzenle'); edit.innerHTML = '<i class="ph-bold ph-pencil" aria-hidden="true"></i>'; edit.addEventListener('click', () => openNoteEditor(item.id));
            const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'one-time-reminder-action'; remove.setAttribute('aria-label', english ? 'Remove reminder' : 'Bildirimi kaldır'); remove.innerHTML = '<i class="ph-bold ph-trash" aria-hidden="true"></i>';
            const removeReminder = () => {
                const current = AssistantManager.data.find(value => value.type === 'note' && value.id === item.id);
                if (!current) return;
                const previous = current.notify; current.notify = false;
                try { AssistantManager.save(); } catch (_) { current.notify = previous; showToast(english ? 'Could not remove reminder.' : 'Bildirim kaldırılamadı.', 'error'); return; }
                AssistantManager.render(); schedulePostMealReminder();
            };
            remove.addEventListener('click', () => UIEnhancer.showConfirm(english ? 'Remove the reminder? The note will be kept.' : 'Bildirim kaldırılsın mı? Not korunacak.', removeReminder));
            heading.append(label, edit, remove); card.appendChild(heading);
            const date = document.createElement('p'); date.className = 'one-time-reminder-date';
            const when = new Intl.DateTimeFormat(english ? 'en-GB' : 'tr-TR', {dateStyle:'medium', timeStyle:'short'}).format(new Date(dueAt));
            const state = item.notificationDismissed ? (english ? 'read' : 'okundu') : expired ? (english ? 'overdue' : 'süresi geçti') : dueAt <= now ? (english ? 'active' : 'gösteriliyor') : (english ? 'pending' : 'bekliyor');
            date.textContent = `${when} · ${state}`; card.appendChild(date);
            enableReminderSwipe(card, () => expired && !item.notificationDismissed, () => { card.style.transform = ''; removeReminder(); });
            container.appendChild(card); return;
        }
        const card = document.createElement('div'); card.className = 'one-time-reminder';
        const categoryColor = reminderCategoryColor(source === 'measurement' ? 'glucose' : item.category); if (categoryColor) card.style.setProperty('--reminder-color', categoryColor);
        const heading = document.createElement('div'); heading.className = 'one-time-reminder-heading';
        const label = document.createElement('span'); label.className = 'one-time-reminder-label'; label.textContent = source === 'measurement' ? (english ? 'Post-meal glucose measurement' : 'Yemek sonrası kan şekeri ölçümü') : reminderLabel(item);
        const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'one-time-reminder-action'; edit.setAttribute('aria-label', english ? 'Edit reminder' : 'Hatırlatmayı düzenle'); edit.innerHTML = '<i class="ph-bold ph-pencil" aria-hidden="true"></i>';
        const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'one-time-reminder-action'; remove.setAttribute('aria-label', english ? 'Delete reminder' : 'Hatırlatmayı sil'); remove.innerHTML = '<i class="ph-bold ph-trash" aria-hidden="true"></i>';
        heading.append(label, edit, remove); card.appendChild(heading);
        const at = new Date(dueAt), dismissed = source === 'measurement' ? item.postMealReminderDismissed : item.dismissed;
        if (dueAt <= Date.now()) card.classList.add('is-due');
        const display = document.createElement('p'); display.className = 'one-time-reminder-date';
        const dateText = new Intl.DateTimeFormat(english ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(at);
        display.textContent = `${dateText} · ${dismissed ? (english ? 'dismissed' : 'kapatıldı') : (dueAt <= Date.now() ? (english ? 'due' : 'zamanı geldi') : (english ? 'pending' : 'bekliyor'))}`; card.appendChild(display);
        const editor = document.createElement('div'); editor.className = 'one-time-reminder-editor'; editor.hidden = true;
        let nameInput = null;
        if (source === 'one_time') { nameInput = document.createElement('input'); nameInput.type = 'text'; nameInput.maxLength = 100; nameInput.value = reminderLabel(item); nameInput.setAttribute('aria-label', english ? 'Reminder name' : 'Hatırlatma adı'); editor.appendChild(nameInput); }
        const input = document.createElement('input'); input.type = 'datetime-local'; input.setAttribute('aria-label', english ? 'Reminder date and time' : 'Hatırlatma tarihi ve saati');
        input.value = `${at.getFullYear()}-${String(at.getMonth()+1).padStart(2,'0')}-${String(at.getDate()).padStart(2,'0')}T${String(at.getHours()).padStart(2,'0')}:${String(at.getMinutes()).padStart(2,'0')}`;
        const save = document.createElement('button'); save.type = 'button'; save.textContent = english ? 'Save' : 'Kaydet';
        const cancel = document.createElement('button'); cancel.type = 'button'; cancel.textContent = english ? 'Cancel' : 'İptal';
        editor.append(input, save, cancel); card.appendChild(editor);
        edit.addEventListener('click', () => { card.classList.add('reminder-editing'); editor.hidden = false; (nameInput || input).focus(); });
        cancel.addEventListener('click', () => { card.classList.remove('reminder-editing'); editor.hidden = true; });
        const currentItem = () => source === 'measurement' ? DataManager.getItem(item.id) : AssistantManager.data.find(value => value.type === 'one_time' && value.id === item.id);
        const currentDue = value => source === 'measurement' ? value.postMealReminderAt : value.dueAt;
        save.addEventListener('click', () => {
            const value = new Date(input.value).getTime(), newName = nameInput ? nameInput.value.trim() : '';
            if (!input.value || !Number.isFinite(value) || (nameInput && !newName)) { showToast(english ? 'Enter a name and valid date and time.' : 'Ad ve geçerli tarih ve saat girin.', 'error'); return; }
            const current = currentItem();
            if (!current || currentDue(current) !== dueAt) { showToast(english ? 'Reminder has changed. Please review it again.' : 'Hatırlatma değişti. Lütfen tekrar kontrol edin.', 'warn'); renderOneTimeReminders(true); return; }
            if (source === 'measurement') {
                const previous = DataManager.getAll().slice();
                try { DataManager.addOrUpdate({ ...current, postMealReminderAt: value, postMealReminderDismissed: false }); }
                catch (_) { DataManager._data = previous; showToast(english ? 'Could not save reminder.' : 'Hatırlatma kaydedilemedi.', 'error'); return; }
            } else {
                const previous = AssistantManager.data.slice();
                AssistantManager.data = AssistantManager.data.map(entry => entry === current ? { ...current, label: newName, defaultCategoryLabel: current.defaultCategoryLabel && newName === reminderLabel(current), dueAt: value, dismissed: false } : entry);
                try { AssistantManager.save(); } catch (_) { AssistantManager.data = previous; showToast(english ? 'Could not save reminder.' : 'Hatırlatma kaydedilemedi.', 'error'); return; }
            }
            notifiedPostMealReminderIds.delete(`${source}:${item.id}:${dueAt}`); schedulePostMealReminder(); renderOneTimeReminders(true);
        });
        const deleteReminder = () => {
            const current = currentItem();
            if (!current || currentDue(current) !== dueAt) { renderOneTimeReminders(true); return; }
            if (source === 'measurement') {
                const updated = { ...current }; delete updated.postMealReminderAt; delete updated.postMealReminderDismissed;
                const previous = DataManager.getAll().slice();
                try { DataManager.addOrUpdate(updated); } catch (_) { DataManager._data = previous; showToast(english ? 'Could not delete reminder.' : 'Hatırlatma silinemedi.', 'error'); return; }
            } else {
                const previous = AssistantManager.data.slice(); AssistantManager.data = AssistantManager.data.filter(value => value !== current);
                try { AssistantManager.save(); } catch (_) { AssistantManager.data = previous; showToast(english ? 'Could not delete reminder.' : 'Hatırlatma silinemedi.', 'error'); return; }
            }
            notifiedPostMealReminderIds.delete(`${source}:${item.id}:${dueAt}`); schedulePostMealReminder(); renderOneTimeReminders(true);
        };
        remove.addEventListener('click', () => UIEnhancer.showConfirm(source === 'measurement' ? (english ? 'Delete this reminder? The measurement will be kept.' : 'Bu hatırlatma silinsin mi? Ölçüm kaydı korunacak.') : (english ? 'Delete this reminder?' : 'Bu hatırlatma silinsin mi?'), deleteReminder));
        enableReminderSwipe(card, () => Date.now() >= dueAt && !card.classList.contains('reminder-editing'), () => { card.style.transform = ''; deleteReminder(); });
        container.appendChild(card);
    });
    refreshReminderEmptyState();
}

function initIndependentSaveButtons() {
    const configs = [
        ['glucoseDetails', 'glucose', 'Kan şekerini kaydet', 'Save blood glucose'],
        ['bpDetails', 'pressure', 'Tansiyonu kaydet', 'Save blood pressure'],
        ['nutDetails', 'nutrition', 'Öğünü Kaydet', 'Save meal'],
        ['activityDetails', 'activity', 'Aktiviteyi kaydet', 'Save activity'],
        ['statusDetails', 'symptom', 'Belirtileri kaydet', 'Save symptoms']
    ];
    configs.forEach(([sectionId, kind, trText, enText]) => {
        const section = document.getElementById(sectionId);
        if (!section || section.querySelector(`[data-independent-save="${kind}"]`)) return;
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'independent-save-button';
        button.dataset.independentSave = kind;
        if(kind==='symptom') button.hidden=document.querySelectorAll('.sym-btn.btn-active-sym').length===0;
        button.dataset.testTr = trText; button.dataset.testEn = enText;
        button.textContent = window.GLKOAITestLanguage?.currentLang === 'en' ? enText : trText;
        button.addEventListener('click', () => saveIndependentEntry(kind));
        const medsContainer = document.getElementById('nutritionMedsContainer');
        const medsSection = document.getElementById('nutritionMedsSection');
        if (kind === 'glucose' && document.getElementById('glucoseMedsSection')) {
            document.getElementById('glucoseMedsSection').before(button);
        } else if (kind === 'pressure' && document.getElementById('bpMedsSection')) {
            document.getElementById('bpMedsSection').before(button);
        } else if (kind === 'symptom' && document.getElementById('symptomMedsSection')) {
            document.getElementById('symptomMedsSection').before(button);
        } else if (kind === 'nutrition' && medsContainer && medsContainer.parentElement) {
            button.classList.add('independent-save-inline');
            if (medsSection) medsSection.before(button);
            else medsContainer.after(button);
        } else section.appendChild(button);
    });
    syncNutritionMedicationSaveVisibility();
}

let mainCurrentView = 'home';
function updateMainSectionHeading() {
    const labels = { measurements: ['ÖLÇÜMLER', 'MEASUREMENTS'], lifestyle: ['YEMEK & SPOR', 'FOOD & EXERCISE'], history: ['KAYITLAR', 'RECORDS'], reminders: ['HATIRLATICILAR', 'REMINDERS'] };
    const heading = document.getElementById('mainSectionHeading');
    const title = document.getElementById('mainSectionTitle');
    const label = labels[mainCurrentView];
    if (heading) heading.style.display = label ? 'flex' : 'none';
    if (title && label) title.textContent = label[window.GLKOAITestLanguage?.currentLang === 'en' ? 1 : 0];
}
function setMainView(view, scroll = true) {
    const valid = ['home', 'measurements', 'lifestyle', 'history', 'reminders', 'edit', 'analysis'];
    if (!valid.includes(view)) return;
    const previousView = mainCurrentView;
    if (previousView !== view && window.SleepTracker) window.SleepTracker.hideConcerns();
    if (previousView !== view) {
        const containers = {
            measurements: ['glucoseContainer', 'bpContainer', 'statusContainer', 'sleepTracker', 'medicationModule'],
            lifestyle: ['nutritionContainer', 'activityContainer', 'bodyContainer', 'waterTrackingPanel'],
            reminders: ['assistantContainer'],
            edit: ['glucoseContainer', 'bpContainer', 'statusContainer', 'nutritionContainer', 'activityContainer', 'sleepTracker', 'medicationModule'],
            history: ['historySection']
        };
        (containers[previousView] || []).forEach(id => closeExpandedSections(document.getElementById(id)));
    }
    if (previousView !== view) {
        try { window.LabPreviewRegistry?.revokeAll(); } catch (_) {}
    }
    mainCurrentView = view;
    updateMainSectionHeading();
    const setVisible = (id, visible) => {
        const el = document.getElementById(id);
        if (!el) return;
        const wasHidden = el.style.display === 'none';
        el.style.display = visible ? '' : 'none';
        if (visible && (previousView !== view || wasHidden)) window.GLKTransition?.enter(el);
    };
    setVisible('todaySummary', view === 'home');
    setVisible('sleepTracker', view === 'measurements' || view === 'edit');
    setVisible('medicationModule', view === 'measurements');
    if (view === 'measurements') window.MedicationModule?.render();
    const reminderList = document.getElementById('homeReminderList');
    if (reminderList) {
        const showRem = view === 'home' && !reminderList.hidden;
        reminderList.style.display = showRem ? '' : 'none';
        if (showRem && previousView !== view) window.GLKTransition?.enter(reminderList);
    }
    setVisible('inputForm', ['measurements', 'lifestyle', 'reminders', 'edit'].includes(view));
    setVisible('stickyHeader', view === 'edit');
    setVisible('glucoseContainer', view === 'measurements' || view === 'edit');
    setVisible('bpContainer', view === 'measurements' || view === 'edit');
    setVisible('statusContainer', view === 'measurements' || view === 'edit');
    setVisible('nutritionContainer', view === 'lifestyle' || view === 'edit');
    setVisible('activityContainer', view === 'lifestyle' || view === 'edit');
    setVisible('bodyContainer', view === 'lifestyle');
    setVisible('assistantContainer', view === 'reminders');
    setVisible('historySection', view === 'history');
    if (view === 'history' && previousView !== view) renderList();
    if (view === 'home' || view === 'edit') updateHeaderStats();
    const report = document.getElementById('reportSection');
    if (report) {
        report.classList.toggle('hidden', view !== 'analysis');
        if (view === 'analysis') window.GLKTransition?.enter(report);
    }
    if(view === 'analysis')window.HealthReport?.renderDashboard();
    const activeNavView = view === 'analysis' ? 'history' : view;
    document.querySelectorAll('[data-main-view]').forEach(button => {
        if (button.dataset.mainView === activeNavView) button.setAttribute('aria-current', 'page');
        else button.removeAttribute('aria-current');
    });
    window.ProfilePage?.applyModules(view);
    if (scroll) window.scrollTo({ top: 0, behavior: 'auto' });
}
function initMainNavigation() {
    const historyControls = document.getElementById('historyControls');
    historyControls?.addEventListener('click', event => {
        // Let the native date-range selector stay open; align after selection instead.
        if (event.target.closest('select')) return;
        requestAnimationFrame(alignHistoryControls);
    });
    document.getElementById('filterSelect')?.addEventListener('change', () => requestAnimationFrame(alignHistoryControls));
    document.querySelectorAll('[data-main-view]').forEach(button => button.addEventListener('click', () => setMainView(button.dataset.mainView)));
    const bell = document.getElementById('btnReminderBell');
    if (bell) bell.addEventListener('click', () => setMainView('reminders'));
    setMainView('home', false);
}
document.addEventListener('DOMContentLoaded', initMainNavigation, { once: true });
function syncNutritionMedicationSaveVisibility() {
    const legacyButton = document.querySelector('#nutDetails [data-independent-save="medication"]');
    if (legacyButton) legacyButton.hidden = true;
    const meds = DataManager.getProfile()?.medications;
    const hasMeds = Array.isArray(meds) && meds.some(med => typeof med?.name === 'string' && med.name.trim() && window.CentralMedTracker?.shouldShowInContext(med, 'nutrition'));
    document.getElementById('nutritionMedsSection')?.classList.toggle('hidden', !hasMeds);
}
document.addEventListener('DOMContentLoaded', initIndependentSaveButtons, { once: true });

function validateAndSave() {
    const saveBtn = document.getElementById('saveButton');
    const isEdit = document.body.classList.contains('edit-mode-active');

    const isEn = window.GLKOAITestLanguage?.currentLang === 'en';
    if(saveBtn) { saveBtn.disabled = true; saveBtn.innerHTML = `<i class="ph-bold ph-spinner animate-spin"></i> ${isEn ? 'SAVING...' : 'KAYDEDİLİYOR...'}`; }
    
    const resetBtn = () => {
        if(saveBtn) {
            const enNow = window.GLKOAITestLanguage?.currentLang === 'en';
            saveBtn.disabled = false;
            saveBtn.innerHTML = `<i class="ph-bold ph-check"></i> <span id="saveBtnText" data-test-tr="${isEdit ? 'GÜNCELLE' : 'KAYDET'}" data-test-en="${isEdit ? 'UPDATE' : 'SAVE'}">${isEdit ? (enNow ? 'UPDATE' : 'GÜNCELLE') : (enNow ? 'SAVE' : 'KAYDET')}</span>`;
        }
    };

    try {
        const f = getFormData();
        const previousEntry = f.editId ? DataManager.getItem(f.editId) : null;
        if (previousEntry && Number.isFinite(previousEntry.postMealReminderAt) && selectedCategory === 'pre_meal') {
            const sameTime = Number(previousEntry.timestamp) === Number(f.timestamp);
            f.postMealReminderAt = sameTime ? previousEntry.postMealReminderAt : f.timestamp + 2 * 60 * 60 * 1000;
            f.postMealReminderDismissed = sameTime && previousEntry.postMealReminderDismissed === true;
        }
        const updateFoodFrequency = () => {
            try {
                let changed = false;
                Object.keys(FoodLibraryManager.selectedFoods).forEach(name => {
                    if (FoodLibraryManager.selectedFoods[name].count > 0) {
                        const food = FoodLibraryManager.library.find(item => item.ad === name);
                        if (food) { food.freq = (food.freq || 0) + 1; changed = true; }
                    }
                });
                if (changed) FoodLibraryManager.saveLib();
            } catch (error) { console.error('Yemek sıklığı güncellenemedi:', error); }
        };
        // Öğünler yalnızca seçildikleri kayda yazılır; önceki öğünün kopyalanması günlük toplamı iki kez artırabilir.
        if(selectedActivity && f.actDuration) {
            if(!selectedActivityMood || selectedActivityMood.trim() === '') {
                showToast('Lütfen hissiyat seçiniz', 'warn');
                resetBtn();
                return;
            }
            DataManager.addOrUpdate({
                id: f.editId || Date.now(),
                type: 'activity',
                name: f.actName,
                duration: f.actDuration,
                goal: f.actGoal,
                mood: f.actMood,
                ...f
            });
            updateFoodFrequency();
            reload();
            return;
        }
        if(f.bpSys && f.bpDia) { DataManager.addOrUpdate({id:f.editId||Date.now(), type:'pressure', sys:f.bpSys, dia:f.bpDia, pulse:f.bpPulse, ...f}); updateFoodFrequency(); reload(); return; }
        
        if(!f.glucoseVal || isNaN(f.glucoseVal)) { 
            if(f.diets.length>0) { DataManager.addOrUpdate({id:f.editId||Date.now(), type:'nutrition_only', ...f}); updateFoodFrequency(); reload(); return; } 
            if(f.symptoms.length>0) { DataManager.addOrUpdate({id:f.editId||Date.now(), type:'symptom_only', ...f}); updateFoodFrequency(); reload(); return; }
            if(f.drugs) { DataManager.addOrUpdate({id:f.editId||Date.now(), type:'medication_only', ...f}); reload(); return; }
            showToast('Veri Giriniz', 'error'); 
            resetBtn();
            return; 
        }
        if(!selectedCategory) { 
            showToast('Kategori Seçiniz', 'warn'); 
            resetBtn();
            return; 
        }
        DataManager.addOrUpdate({id:f.editId||Date.now(), val:f.glucoseVal, category:selectedCategory, ...f});
        updateFoodFrequency();
        reload();
    } catch (e) {
        showToast('Kayıt hatası: ' + e.message, 'error');
        resetBtn();
    }
}

function reload() { 
    // OFFLINE DESTEĞİ: İnternet yoksa sayfayı yenileme, UI'ı temizle (Soft Reload)
    if (!navigator.onLine) {
        showToast('Kaydedildi (çevrimdışı).', 'success');
        
        // 1. Form Alanlarını Temizle
        const inputs = ['glucoseValue', 'bpSys', 'bpDia', 'bpPulse', 'actDuration', 'actGoal'];
        inputs.forEach(id => { const el = document.getElementById(id); if(el) el.value = ''; });
        
        // 2. Kategori ve Aktivite Seçimlerini Sıfırla
        selectedCategory = '';
        selectedActivity = '';
        selectedActivityMood = '';
        document.querySelectorAll('.cat-btn, .act-btn').forEach(b => {
            b.classList.remove('btn-active-cat', 'btn-active-act', 'border-blue-500', 'bg-blue-900/20', 'border-[#edb015]', 'bg-[#edb015]/20');
            b.classList.add('border-slate-600', 'bg-slate-800');
        });
        applyActivityMoodSelection('');
        
        // 3. İlaç ve Belirti Seçimlerini Sıfırla
        document.querySelectorAll('.med-btn').forEach(b => {
            b.classList.remove('btn-active-med');
            b.classList.add('bg-slate-800');
            const baseBorder = b.dataset.baseBorder || '#334155';
            b.style.borderColor = baseBorder;
            b.style.boxShadow = 'none';
        });
        document.querySelectorAll('.glucose-med-btn, .bp-med-btn, .nutrition-med-btn, .symptom-med-btn').forEach(b => {
            b.classList.remove('active');
            b.classList.add('border-slate-700/50', 'bg-slate-800/40');
            b.style.borderColor = '';
            b.style.backgroundColor = '';
            b.style.boxShadow = '';
        });
        document.querySelectorAll('.sym-btn').forEach(b => {
            b.classList.remove('btn-active-sym');
            b.classList.add('text-slate-300', 'bg-slate-900', 'border-slate-700');
        });

        symptomSeveritySelection.clear(); renderSymptomSeverity();

        // 4. Yemek Seçimlerini Sıfırla
        if(typeof FoodLibraryManager !== 'undefined') {
            FoodLibraryManager.selectedFoods = {};
            FoodLibraryManager.closePanel();
            FoodLibraryManager.renderGrid();
        }

        // 5. Edit Modunu ve Panelleri Kapat
        document.body.classList.remove('edit-mode-active');
        document.getElementById('editingId').value = '';
        document.getElementById('editModeAlert').classList.add('hidden');
        document.getElementById('cancelEditBtn').classList.add('hidden');
        document.getElementById('resetBtnMain').classList.remove('hidden');
        document.querySelectorAll('details').forEach(d => d.removeAttribute('open'));
        
        // 6. Listeleri ve Grafikleri Güncelle
        renderList();
        updateHeaderStats();
        updateHeaderDots();
        updateSaveButtonVisibility();
        
        // 7. Kaydet Butonunu Normale Döndür
        const saveBtn = document.getElementById('saveButton');
        if(saveBtn) {
            const enNow = window.GLKOAITestLanguage?.currentLang === 'en';
            saveBtn.disabled = false;
            saveBtn.innerHTML = `<i class="ph-bold ph-check"></i> <span id="saveBtnText" data-test-tr="KAYDET" data-test-en="SAVE">${enNow ? 'SAVE' : 'KAYDET'}</span>`;
        }
        
        // Saat kontrolünü sıfırla ve saati güncelle
        isTimeManuallySet = false;
        const now = new Date();
        const tInput = document.getElementById('manualTime');
        if(tInput) tInput.value = now.toTimeString().slice(0,5);

        return;
    }

    // ONLINE İSE NORMAL YENİLEME
    // Reload öncesi tüm pending DOM operations'ı cancel et - Violation önlemek için
    if (reportAverageFontSyncTimer) clearTimeout(reportAverageFontSyncTimer);
    if (FoodLibraryManager?.searchTimer) clearTimeout(FoodLibraryManager.searchTimer);
    
    
    if (isMobile()) {
        setTimeout(() => {
            const nextUrl = new URL(window.location.href);
            nextUrl.hash = '';
            nextUrl.searchParams.set('t', String(Date.now()));
            window.location.href = nextUrl.href;
        }, 500);
    } else {
        setTimeout(() => location.reload(), 500);
    }
}

function editItem(id) {
    if(window.BodyTracker?.isBody(DataManager.getItem(id))){window.BodyTracker.edit(id);return;}
    const item = DataManager.getItem(id); if(!item) return;
    setMainView('edit', false);
    document.body.classList.add('edit-mode-active'); document.getElementById('editingId').value=item.id;
    const isEn = window.GLKOAITestLanguage?.currentLang === 'en';
    document.getElementById('editModeAlert').classList.remove('hidden');
    const saveBtnTextEl = document.getElementById('saveBtnText');
    if (saveBtnTextEl) {
        saveBtnTextEl.dataset.testTr = 'GÜNCELLE';
        saveBtnTextEl.dataset.testEn = 'UPDATE';
        saveBtnTextEl.textContent = isEn ? 'UPDATE' : 'GÜNCELLE';
    }
    document.getElementById('cancelEditBtn').classList.remove('hidden'); document.getElementById('resetBtnMain').classList.add('hidden');
    const [d,m,y] = item.dateStr.split('.'); document.getElementById('manualDate').value=`${y}-${m}-${d}`; document.getElementById('manualTime').value=item.time;
    document.querySelectorAll('details').forEach(d=>d.open=false);
    document.querySelectorAll('[data-edit-symptom-temporary]').forEach(button => button.remove());
    document.querySelectorAll('.sym-btn.btn-active-sym').forEach(button => toggleTag(button, 'sym', false));
    if (Array.isArray(item.symptoms)) {
        item.symptoms.filter(value => typeof value === 'string' && value.trim()).forEach(value => {
            let button = Array.from(document.querySelectorAll('.sym-btn')).find(candidate => {
                const label = candidate.querySelector('span');
                return (label?.dataset.symptomOriginal || label?.textContent || '').trim() === value.trim();
            });
            if (!button) {
                const area = document.getElementById('customSymptomsArea');
                if (!area) return;
                button = document.createElement('button');
                button.type = 'button';
                button.className = 'sym-btn w-full p-2 rounded-xl border border-slate-700 bg-slate-800 text-left';
                button.setAttribute('data-edit-symptom-temporary', '');
                const label = document.createElement('span');
                label.dataset.symptomOriginal = value;
                label.textContent = value;
                button.appendChild(label);
                button.addEventListener('click', () => toggleTag(button, 'sym'));
                area.appendChild(button);
            }
            if (!button.classList.contains('btn-active-sym')) toggleTag(button, 'sym', false);
        });
    }

    symptomSeveritySelection.clear();
    if(item.symptomSeverities && typeof item.symptomSeverities === 'object') for(const [name,value] of Object.entries(item.symptomSeverities)) if((item.symptoms||[]).includes(name) && ['mild','moderate','severe'].includes(value)) symptomSeveritySelection.set(name,value);
    renderSymptomSeverity();

    // İlaç butonlarını sıfırla
    document.querySelectorAll('.med-btn').forEach(b => {
        b.classList.remove('btn-active-med');
        b.classList.add('bg-slate-800');
        const baseBorder = b.dataset.baseBorder || '#334155';
        b.style.borderColor = baseBorder;
        b.style.boxShadow = 'none';
    });
    document.querySelectorAll('.glucose-med-btn, .bp-med-btn, .nutrition-med-btn, .symptom-med-btn').forEach(b => {
        b.classList.remove('active');
        b.classList.add('border-slate-700/50', 'bg-slate-800/40');
        b.style.borderColor = '';
        b.style.backgroundColor = '';
        b.style.boxShadow = '';
    });

    if(item.type==='pressure') { document.getElementById('bpSys').value=item.sys; document.getElementById('bpDia').value=item.dia; document.getElementById('bpPulse').value=item.pulse||''; document.getElementById('bpDetails').open=true; }
    else if(item.type==='activity') {
        document.getElementById('activityDetails').open = true;
        const tempoEl = document.getElementById('actTempo');if(tempoEl)tempoEl.value=item.actTempo||'';
        const durationEl = document.getElementById('actDuration');
        if (durationEl) durationEl.value = item.duration || '';
        const goalEl = document.getElementById('actGoal');
        if (goalEl) {
            const storedGoal = (item.goal ?? item.actGoal);
            goalEl.value = (storedGoal !== undefined && storedGoal !== null) ? storedGoal : '';
        }
        renderActivityButtons();
        const moodKey = item.mood || item.actMood || '';
        setTimeout(() => {
            document.querySelectorAll('.act-btn').forEach(b => { if(b.textContent.includes(item.name)) setActivity(b, item.name); });
            window.ActivityEnergy?.preview();
            if (moodKey) {
                selectedActivityMood = moodKey;
                applyActivityMoodSelection(moodKey);
            }
        }, 100);
    }
    else if(item.type==='nutrition_only') { document.getElementById('nutDetails').open=true; }
    else if(item.type==='symptom_only') { document.getElementById('statusDetails').open=true; }
    else if(item.type==='medication_only') { document.getElementById('nutDetails').open=true; }
    else { document.getElementById('glucoseDetails').open=true; document.getElementById('glucoseValue').value=item.val; handleInputTheme(item.val); setCategory(document.getElementById('btn-cat-'+item.category), item.category); }
    if(item.diets && item.diets.length > 0) { document.getElementById('nutDetails').open=true; FoodLibraryManager.loadSelectionsFromEdit(item.diets); }
    
    // Kayıtlı ilaçları geri yükle
    if (item.drugs) {
        const drugList = item.drugs.split(',').map(d => {
            const match = d.match(/^([^\(\[]+)/);
            return match ? match[1].trim() : '';
        }).filter(n => n);

        const normalizedSet = new Set();
        drugList.forEach(name => {
            const normalized = normalizeMedName(name);
            if (!normalized || normalizedSet.has(normalized)) return;
            normalizedSet.add(normalized);
            setMedicationSelection(name, true);
        });
    }

    window.scrollTo({top:0, behavior:'smooth'});
    updateSaveButtonVisibility();
}

function handleInputTheme(v) {const el=document.getElementById('glucoseValue');if(el)el.style.color='#f8fafc';updateSaveButtonVisibility();}

function handleBpTheme() {for(const id of ['bpSys','bpDia','bpPulse']){const el=document.getElementById(id);if(el){el.classList.remove('bp-input-normal','bp-input-high','bp-input-low','bp-input-tachycardia','bp-input-bradycardia');el.style.color='#f8fafc';}}}

function updateCharts() {
    if(document.getElementById('diaryDashboard')){window.HealthReport?.renderDashboard();return;}

    const fVal = document.getElementById('filterSelect').value;
    const stats = DataManager.getStats(fVal === 'all' ? 'all' : parseInt(fVal));
    setText('gmiValue', stats.glikoz.count ? `${Math.round(stats.glikoz.avg)} mg/dL (${stats.glikoz.count})` : 'Veri yok');
    setText('cvValue', stats.glikoz.cv === '-' ? '-%' : "%" + stats.glikoz.cv);
    setText('recordStatus', stats.subsetCount);
    if (stats.bp.avgSys > 0) { setText('bpAvgDisplay', `${stats.bp.avgSys}/${stats.bp.avgDia}`);setText('bpPulseDisplay', `${window.GLKOAITestLanguage?.currentLang==='en'?'Pulse':'Nabız'}: ${stats.bp.avgPulse}`);setText('bpPpDisplay', `${stats.bp.avgPP}`); }
    else {setText('bpAvgDisplay','--/--');setText('bpPulseDisplay','--');setText('bpPpDisplay','--');}

    updateReportAverageCards();

    const ctx = document.getElementById('trendChart');
    if (ctx) {
        if (window.myChart) window.myChart.destroy();
        if(stats.chartData.gluc.length === 0 && stats.chartData.sys.length === 0) return;
        try {
            const toggleTooltip = (chart, enabled) => {
                if (!chart?.options?.plugins?.tooltip) return;
                if (chart.options.plugins.tooltip.enabled === enabled) return;
                chart.options.plugins.tooltip.enabled = enabled;
                if (!enabled && chart.tooltip) {
                    chart.tooltip.setActiveElements([], { x: 0, y: 0 });
                }
                chart.update('none');
            };

            window.myChart = new Chart(ctx, {
                type: 'line',
                data: {
                    datasets: [
                        { 
                            label: 'Glikoz', data: stats.chartData.gluc, borderColor: '#3b82f6', 
                            backgroundColor: (context) => { const ctx = context.chart.ctx; const gradient = ctx.createLinearGradient(0, 0, 0, 200); gradient.addColorStop(0, 'rgba(59, 130, 246, 0.4)'); gradient.addColorStop(1, 'rgba(59, 130, 246, 0.0)'); return gradient; },
                            borderWidth: 3, tension: 0.4, pointRadius: 3, pointBackgroundColor: '#1e293b', pointBorderColor: '#3b82f6', pointBorderWidth: 2, fill: true, spanGaps: true
                        },
                        { label: 'Tansiyon (Sys)', data: stats.chartData.sys, borderColor: '#ef4444', borderWidth: 2, tension: 0.4, pointRadius: 3, spanGaps: true }, 
                        { label: 'Tansiyon (Dia)', data: stats.chartData.dia, borderColor: '#fca5a5', borderWidth: 2, tension: 0.4, pointRadius: 3, spanGaps: true }
                    ]
                },
                options: { 
                    responsive: true, 
                    maintainAspectRatio: false, 
                    interaction: { mode: 'nearest', axis: 'x', intersect: false }, 
                    scales: { 
                        x: { type: 'time', time: { unit: 'day', displayFormats: { day: 'dd.MM', hour: 'HH:mm' }, tooltipFormat: 'dd.MM.yyyy HH:mm' }, display: true, grid: { color: '#334155', tickLength: 5 }, ticks: { color: '#94a3b8', font: {size: 10}, maxRotation: 0, autoSkip: true } }, 
                        y: { grid: { color: '#334155', tickLength: 0 }, ticks: { color: '#94a3b8', font: {size: 10} }, beginAtZero: false } 
                    }, 
                    plugins: { 
                        legend: { display: false },
                        zoom: {
                            pan: {
                                enabled: true,
                                mode: 'x',
                                onPanStart: ({ chart }) => toggleTooltip(chart, false),
                                onPanComplete: ({ chart }) => toggleTooltip(chart, true),
                                onPanRejected: ({ chart }) => toggleTooltip(chart, true)
                            },
                            zoom: {
                                wheel: { enabled: true },
                                pinch: { enabled: true },
                                mode: 'x',
                                onZoomStart: ({ chart }) => toggleTooltip(chart, false),
                                onZoomComplete: ({ chart }) => toggleTooltip(chart, true),
                                onZoomRejected: ({ chart }) => toggleTooltip(chart, true)
                            }
                        }
                    } 
                }
            });
        } catch (err) { /* Chart error - no logging */ }
    }
}

// 9. PROFİL YÖNETİMİ
// Profil dışındaki ölçüm kayıtları ve listeler korunur.
function clearClinicalProfile() {
    const en = window.GLKOAITestLanguage?.currentLang === 'en';
    const message = en ? 'Clear the entire clinical profile? This removes wizard answers, personal details, profile medication list and targets. Measurement records and food lists remain. Export a backup first. Continue?' : 'Klinik profilin tamamı silinsin mi? Sihirbaz cevapları, kişisel bilgiler, profil ilaç listesi ve hedefler silinir. Ölçüm kayıtları ve yemek listeleri korunur. Önce veri yedeği almanız önerilir. Devam edilsin mi?';
    UIEnhancer.showConfirm(message, () => {
        try { localStorage.removeItem('userProfile'); DataManager._profile = {}; location.reload(); }
        catch (e) { showToast(en ? 'Profile could not be cleared.' : 'Profil temizlenemedi.', 'error'); }
    }, en ? 'Clear clinical profile?' : 'Klinik profili temizle', en ? 'Clear profile' : 'Profili temizle');
}

function loadProfile() {
    const p = DataManager.getProfile() || {};
    const welcome = document.getElementById('welcomeUser');
    if (welcome && p.name) welcome.textContent = p.name;
    if (p.exerciseTarget) applyExerciseTargetToActivityGoal(p.exerciseTarget);
    calcAge(false);
}

// The displayed range always comes from the profile, never an inferred clinical target.
function calcAge() {translateProfileReadouts();}

function translateProfileReadouts() {
 const target=document.getElementById('targetDisplay');if(!target)return;
 const english=window.GLKOAITestLanguage?.currentLang==='en';
 target.textContent=english?'Personal measurement diary · no clinical classification':'Kişisel ölçüm günlüğü · klinik sınıflandırma yapılmaz';
 target.className='mt-3 text-xs text-slate-300 text-center';target.onclick=null;
}

function generateDoctorReport(includeDailyLogs = true) {
    const english = window.GLKOAITestLanguage?.currentLang === 'en';
    const reportTranslations = {
        "| GLKOAI | Akıllı Sağlık Asistanı ": "| GLKOAI | Smart Health Assistant ",
        "KİŞİSEL KAYIT ÖZETİ": "PERSONAL HEALTH RECORD SUMMARY", "Tarih: ": "Date: ",
        "[ GENEL BİLGİLER ]": "[ GENERAL INFORMATION ]", "Ad Soyad: ": "Full name: ", "Belirtilmemiş": "Not provided",
        "Doğum Tarihi: ": "Date of birth: ", "Yaş": "years old", "Cinsiyet: ": "Sex: ", "Kadın": "Female", "Erkek": "Male", "Diğer": "Other",
        "Boy: ": "Height: ", "Kilo: ": "Weight: ", "Vücut Kitle İndeksi (BMI): ": "Body mass index (BMI): ", "Bel Çevresi: ": "Waist circumference: ",
        "Bazal Metabolizma (BMR): ": "Basal metabolic rate (BMR): ", "Vücut Yağ Oranı: ": "Body fat: ", "Kas Kütlesi: ": "Muscle mass: ",
        "Aktivite Düzeyi: ": "Activity level: ", "Hareketsiz": "Sedentary", "Hafif Aktif": "Lightly active", "Orta Aktif": "Moderately active", "Çok Aktif": "Very active",
        "[ KLİNİK ÖYKÜ ]": "[ CLINICAL HISTORY ]", "Başvuru Nedeni: ": "Reason for visit: ", "Diyabet Tanısı: ": "Diabetes diagnosis: ", "(Tanı: ": "(Diagnosed: ",
        "Hipertansiyon: Mevcut": "Hypertension: Present", "Tanı: ": "Diagnosis: ", "Öykü Detayı:": "History details:",
        "* Kan Sulandırıcı Nedeni: ": "* Reason for blood thinner: ", "Diyabet": "Diabetes", "Tansiyon": "Blood pressure", "Kan Sulandırıcı": "Blood thinner",
        "Sigara: ": "Smoking: ", "Alkol: ": "Alcohol: ", "Uyku: ": "Sleep: ", " saat/gün": " hours/day", "Stres Seviyesi: ": "Stress level: ",
        " adet/gün": " per day", " Paket-Yıl": " pack-years", "[ YAŞAM TARZI & ALIŞKANLIKLAR ]": "[ LIFESTYLE & HABITS ]", "[ AİLE ÖYKÜSÜ ]": "[ FAMILY HISTORY ]",
        "Kanser": "Cancer", "Kanser: ": "Cancer: ", "Diyabet: ": "Diabetes: ", "var": "Present", "yok": "None", "* Kanser Detay: ": "* Cancer details: ", "Anne Tarafı Kanser: ": "Cancer on mother's side: ", "Baba Tarafı Kanser: ": "Cancer on father's side: ",
        "[ KLİNİK DETAYLAR ]": "[ CLINICAL DETAILS ]", "TRAVMA: ": "TRAUMA: ", "Tarih yok": "No date", "- Kırıklar: ": "- Fractures: ", "- İmplant: ": "- Implant: ", "- Engellilik: ": "- Disability: ",
        "LABORATUVAR (": "LABORATORY (", "- Trigliserid: ": "- Triglycerides: ", "- Kolesterol (Toplam): ": "- Cholesterol (total): ", "- Not: ": "- Notes: ", "- Toplam kayıt: ": "- Total entries: ",
        "TARAMALAR (Güncel)": "SCREENINGS (Current)", "- Göz: ": "- Eye: ", "- Kardiyoloji: ": "- Cardiology: ", "- Dahiliye: ": "- Internal medicine: ", "- Diş: ": "- Dental: ",
        "AŞILAR: ": "VACCINATIONS: ", "Grip": "Influenza", "Pnömokok": "Pneumococcal", "Tetanoz": "Tetanus", "Hepatit-B": "Hepatitis B",
        "TARAMALAR (Son Tarihler)": "SCREENINGS (Latest dates)", "AŞI DURUMU: ": "VACCINATION STATUS: ", "ALERJİLER: ": "ALLERGIES: ", "CERRAHİ ÖYKÜ: ": "SURGICAL HISTORY: ", "EK HASTALIKLAR: ": "OTHER CONDITIONS: ",
        "SON 30 GÜNLÜK KAYIT ÖZETİ": "LAST 30 DAYS — RECORD SUMMARY", "• Ortalama Şeker: ": "• Average glucose: ", "• Girilen glikoz ölçümleri ortalaması: ": "• Average of recorded glucose measurements: ",
        " ölçüm; laboratuvar HbA1c değildir": " measurements; not laboratory HbA1c", "• Glikoz ölçümü: Veri yok": "• Blood glucose measurement: No data", "• Varyasyon (CV): ": "• Variation (CV): ", "• Toplam Kayıt: ": "• Total records: ",
        "[ TANSİYON KAYITLARI ]": "[ BLOOD PRESSURE RECORDS ]", "• Ortalama: ": "• Average: ", "• Ortalama Nabız: ": "• Average pulse: ", "• Nabız Basıncı: ": "• Pulse pressure: ",
        "[ GÜNLÜK SEYİR VE BESLENME ÖZETİ (Son 30 Gün) ]": "[ DAILY MEASUREMENTS AND NUTRITION SUMMARY (Last 30 Days) ]", "• Şeker: ": "• Glucose: ", "• Tansiyon: ": "• Blood pressure: ", "• Beslenme Toplam Kalori : ": "• Total nutrition calories: ", " (eksik: kalori bilgisi yok)": " (incomplete: calories unknown)"
    };
    const reportLabel = value => english ? (reportTranslations[value] ?? window.GLKOAITestLanguage?.translate(value) ?? value) : value;
    const reportValues = {
        female: ['Kadın', 'Female'], kadın: ['Kadın', 'Female'], male: ['Erkek', 'Male'], erkek: ['Erkek', 'Male'], other: ['Diğer', 'Other'], diğer: ['Diğer', 'Other'],
        current: ['Şu anda kullanıyor', 'Currently uses'], past: ['Bıraktı', 'Quit'], occasional: ['Ara sıra', 'Occasionally'], occasionally: ['Ara sıra', 'Occasionally'], never: ['Hiç kullanmadı', 'Never used'], decline: ['Belirtmek istemiyor', 'Prefers not to say'], daily: ['Günlük', 'Daily'],
        femur: ['Uyluk kemiği', 'Femur'], hip: ['Kalça', 'Hip'], coccyx: ['Kuyruk sokumu', 'Coccyx'], foot: ['Ayak', 'Foot'], arm: ['Kol', 'Arm'], shoulder: ['Omuz', 'Shoulder'], vertebrae: ['Omur', 'Vertebrae'], ribs: ['Kaburga', 'Ribs'],
        social: ['Sosyal', 'Social'], frequent: ['Sık sık', 'Frequently'], var: ['Var', 'Present'], yok: ['Yok', 'None'],
        mother: ['Anne', 'Mother'], father: ['Baba', 'Father'], 'type 1': ['Tip 1', 'Type 1'], 'type 2': ['Tip 2', 'Type 2'], 'tip 1': ['Tip 1', 'Type 1'], 'tip 2': ['Tip 2', 'Type 2']
    };
    const reportValue = value => {
        const raw = String(value ?? '').trim();
        const labels = reportValues[raw.toLocaleLowerCase('tr')];
        return labels ? labels[english ? 1 : 0] : reportLabel(raw);
    };
    const formatReportDate = value => {
        const raw = String(value ?? '').trim();
        if (!raw) return '-';
        const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
        const local = /^(\d{1,2})[./](\d{1,2})[./](\d{4})$/.exec(raw);
        if (!english) return iso ? `${iso[3]}.${iso[2]}.${iso[1]}` : raw;
        const match = iso ? [null, iso[3], iso[2], iso[1]] : local;
        if (!match) return raw;
        const date = new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]), 12);
        return Number.isNaN(date.getTime()) ? raw : date.toLocaleDateString('en-GB');
    };
    const profile = DataManager.getProfile();
    const anamnez = profile.medicalHistory || {};
    const today = new Date().toLocaleDateString(english ? 'en-GB' : 'tr-TR');
    
    // Yardımcı: Değer varsa sonuna birim ekle, yoksa null dön
    const valOr = (v, suffix='') => v ? `${v}${suffix}` : null;
    
    let r = `${reportLabel("| GLKOAI | Akıllı Sağlık Asistanı ")}\n`; 
    r += `${reportLabel("KİŞİSEL KAYIT ÖZETİ")}\n`;
    r += `${reportLabel("Tarih: ")}${today}\n`;
    r += `================================================\n\n`;

    // 1. GENEL BİLGİLER
    r += `${reportLabel("[ GENEL BİLGİLER ]")}\n`;
    r += `${reportLabel("Ad Soyad: ")}${profile.name || reportLabel('Belirtilmemiş')}\n`;
    
    let ageInfo = '';
    if(profile.birth) {
        const ageDifMs = Date.now() - new Date(profile.birth).getTime();
        const age = Math.abs(new Date(ageDifMs).getUTCFullYear() - 1970);
        ageInfo = ` (${age} ${english ? 'years old' : 'Yaş'})`;
    }
    r += `${reportLabel("Doğum Tarihi: ")}${profile.birth ? formatReportDate(profile.birth) + ageInfo : '-'}\n`;
    r += `${reportLabel("Cinsiyet: ")}${reportValue(profile.gender) || '-'}\n`;
    
    // BMI Hesapla
    let bmi = '';
    if(profile.weight && profile.height) {
        const hM = profile.height/100;
        const bmiVal = (profile.weight / (hM*hM)).toFixed(1);
        bmi = `${bmiVal} (kg/m²)`;
    }
    
    r += `${reportLabel("Boy: ")}${valOr(profile.height, ' cm') || '-'}\n`;
    r += `${reportLabel("Kilo: ")}${valOr(profile.weight, ' kg') || '-'}\n`;
    r += `${reportLabel("Vücut Kitle İndeksi (BMI): ")}${bmi || '-'}\n`;
    r += `${reportLabel("Bel Çevresi: ")}${valOr(profile.waist, ' cm') || '-'}\n`;
    
    // BMR Mantığı: Kullanıcı girdisi varsa onu kullan, yoksa hesapla
    let bmrVal = anamnez.bmr;
    if(!bmrVal && profile.weight && profile.height && profile.birth && ['erkek','kadın'].includes(profile.gender)) {
        const ageDifMs = Date.now() - new Date(profile.birth).getTime();
        const age = Math.abs(new Date(ageDifMs).getUTCFullYear() - 1970);
        let baseBmr = (10 * profile.weight) + (6.25 * profile.height) - (5 * age);
        bmrVal = (profile.gender === 'kadın') ? (baseBmr - 161) : (baseBmr + 5);
        bmrVal = Math.round(bmrVal);
    }
    if(bmrVal) r += `${reportLabel("Bazal Metabolizma (BMR): ")}${bmrVal} kcal\n`;
    
    if(anamnez.bodyFat) r += `${reportLabel("Vücut Yağ Oranı: ")}%${anamnez.bodyFat}\n`;
    if(anamnez.muscleMass) r += `${reportLabel("Kas Kütlesi: ")}${anamnez.muscleMass} kg\n`;
    
    const activityMap = english ? { 'sedentary': 'Sedentary', 'light': 'Lightly active', 'moderate': 'Moderately active', 'heavy': 'Very active' } : { 'sedentary': 'Hareketsiz', 'light': 'Hafif Aktif', 'moderate': 'Orta Aktif', 'heavy': 'Çok Aktif' };
    if(profile.lifestyleType) r += `${reportLabel("Aktivite Düzeyi: ")}${activityMap[profile.lifestyleType] || profile.lifestyleType}\n`;
    
    r += `\n`;

    // 2. KLİNİK ÖZET & ANAMNEZ
    r += `${reportLabel("[ KLİNİK ÖYKÜ ]")}\n`;
    if(anamnez.anamnezMain) r += `${reportLabel("Başvuru Nedeni: ")}${anamnez.anamnezMain}\n`;
    if(profile.diabetesType) r += `${reportLabel("Diyabet Tanısı: ")}${reportValue(profile.diabetesType)} (${reportLabel('Tanı: ')}${profile.diagYear || '?'})\n`;
    if(anamnez.hypertensionDetails?.date || anamnez.comorbHypertension) r += `${reportLabel("Hipertansiyon: Mevcut")}\n`;
    
    if(anamnez.freeText) {
        r += `\n${reportLabel("Öykü Detayı:")}\n${anamnez.freeText}\n`;
    }
    r += `\n`;

    // Sihirbaz cevapları kullanıcı beyanıdır; eski profil alanlarını değiştirmez.
    const wizardSummary = window.ClinicalProfileWizard?.reportText(profile, window.GLKOAITestLanguage?.currentLang === 'en');
    if (wizardSummary) r += `\n${window.GLKOAITestLanguage?.currentLang === 'en' ? '[ PROFILE WIZARD — USER REPORTED ]' : '[ PROFİL SİHİRBAZI — KULLANICI BEYANI ]'}\n${wizardSummary}\n\n`;

    // 3. İLAÇLAR
    if(profile.medications && profile.medications.length > 0) {
        r += `${window.GLKOAITestLanguage?.currentLang === 'en' ? '[ CURRENT MEDICINES AND SUPPLEMENTS ]' : '[ KULLANILAN İLAÇ VE TAKVİYELER ]'}\n`;
        profile.medications.forEach(m => {
            let line = `- ${m.name}`;
            if(formatMedicationStrength(m)) line += ` (${formatMedicationStrength(m)})`;
            // Kullanım nedeni çıkarımı
            const reasons = [];
            if(m.isDiabetesMed) reasons.push(reportLabel('Diyabet'));
            if(m.isBpMed) reasons.push(reportLabel('Tansiyon'));
            if(m.isAnticoagulantMed) reasons.push(reportLabel('Kan Sulandırıcı'));
            if(reasons.length > 0) line += ` [${reasons.join(', ')}]`;
            r += `${line}\n`;
        });
        if(anamnez.anticoagulant?.reason) r += `${reportLabel("* Kan Sulandırıcı Nedeni: ")}${anamnez.anticoagulant.reason}\n`;
        r += `\n`;
    }

    // 4. ALIŞKANLIKLAR & YAŞAM TARZI
    const habits = [];
    if(anamnez.smoking && anamnez.smoking !== 'hic') {
        let s = `${reportLabel('Sigara: ')}${reportValue(anamnez.smoking)}`;
        if(anamnez.smokingAmount) s += ` (${anamnez.smokingAmount}${reportLabel(' adet/gün')})`;
        if(anamnez.smokingDetails?.packYears) s += ` | ${anamnez.smokingDetails.packYears}${reportLabel(' Paket-Yıl')}`;
        habits.push(s);
    }
    if(anamnez.alcohol && anamnez.alcohol !== 'icmiyor') {
        habits.push(`${reportLabel('Alkol: ')}${reportValue(anamnez.alcohol)}`);
    }
    if(anamnez.sleepHours) habits.push(`${reportLabel('Uyku: ')}${anamnez.sleepHours}${reportLabel(' saat/gün')}`);
    if(anamnez.stressLevel) habits.push(`${reportLabel('Stres Seviyesi: ')}${anamnez.stressLevel}/10`);
    
    if(habits.length > 0) {
        r += `${reportLabel("[ YAŞAM TARZI & ALIŞKANLIKLAR ]")}\n`;
        r += habits.join('\n') + `\n\n`;
    }

    // 5. AİLE ÖYKÜSÜ
    const fam = [];
    if(anamnez.famDiabetes && anamnez.famDiabetes !== 'yok') fam.push(`${reportLabel('Diyabet: ')}${reportValue(anamnez.famDiabetes)}`);
    if(anamnez.famHypertension && anamnez.famHypertension !== 'yok') fam.push(`${reportLabel('Tansiyon: ')}${reportValue(anamnez.famHypertension)}`);
    if(anamnez.famCancer && anamnez.famCancer !== 'yok') fam.push(`${reportLabel('Kanser: ')}${reportValue(anamnez.famCancer)}`);
    if(anamnez.familyCancer?.type) fam.push(`${reportLabel('* Kanser Detay: ')}${anamnez.familyCancer.type} (${reportValue(anamnez.familyCancer.relation)})`);
    
    // YENİ: Detaylı Kanser Öyküsü
    if (anamnez.cancerTypes) {
        if (anamnez.cancerTypes.mother && anamnez.cancerTypes.mother.length > 0) {
            const types = anamnez.cancerTypes.mother.map(i => i.type).join(', ');
            fam.push(`${reportLabel('Anne Tarafı Kanser: ')}${types}`);
        }
        if (anamnez.cancerTypes.father && anamnez.cancerTypes.father.length > 0) {
            const types = anamnez.cancerTypes.father.map(i => i.type).join(', ');
            fam.push(`${reportLabel('Baba Tarafı Kanser: ')}${types}`);
        }
    }

    if(fam.length > 0) {
        r += `${reportLabel("[ AİLE ÖYKÜSÜ ]")}\n`;
        r += fam.join('\n') + `\n\n`;
    }

    // 6. KLİNİK DETAYLAR (Varsa)
    let hasClinical = false;
    let cReport = `${reportLabel("[ KLİNİK DETAYLAR ]")}\n`;
    
    // Travma
    if(anamnez.trauma && (anamnez.trauma.type || anamnez.trauma.date)) {
        hasClinical = true;
        cReport += `${reportLabel("TRAVMA: ")}${anamnez.trauma.type || 'Belirtilmemiş'} (${formatReportDate(anamnez.trauma.date) || reportLabel('Tarih yok')})\n`;
        const fracs = [];
        if(anamnez.trauma.fractures) {
            for(const [k,v] of Object.entries(anamnez.trauma.fractures)) { if(v) fracs.push(reportValue(k)); }
        }
        if(fracs.length) cReport += `${reportLabel("- Kırıklar: ")}${fracs.join(', ')}\n`;
        if(anamnez.trauma.implantDetails) cReport += `${reportLabel("- İmplant: ")}${anamnez.trauma.implantDetails}\n`;
        if(anamnez.trauma.disabilityRate) cReport += `${reportLabel("- Engellilik: ")}%${anamnez.trauma.disabilityRate}\n`;
        cReport += `\n`;
    }

    const labHistory = Array.isArray(anamnez.labHistory) ? [...anamnez.labHistory] : [];
    labHistory.sort((a, b) => {
        const dateDiff = (b.dateStamp || 0) - (a.dateStamp || 0);
        if (dateDiff !== 0) return dateDiff;
        return (b.createdAt || 0) - (a.createdAt || 0);
    });

    const fmtDate = (value) => {
        if (!value) return '-';
        const parsed = new Date(value);
        return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString('tr-TR');
    };

    const latestLab = labHistory[0];
    const legacyLab = anamnez.labs;
    const legacyScreenings = anamnez.screenings;
    const legacyVacc = anamnez.vaccinations;

    if (latestLab) {
        hasClinical = true;
        cReport += `${reportLabel("LABORATUVAR (")}${formatReportDate(fmtDate(latestLab.date))})\n`;
        if (latestLab.a1c !== null && latestLab.a1c !== undefined) cReport += `- HbA1c: %${latestLab.a1c}\n`;
        if (latestLab.ldl !== null && latestLab.ldl !== undefined) cReport += `- LDL: ${latestLab.ldl}\n`;
        if (latestLab.hdl !== null && latestLab.hdl !== undefined) cReport += `- HDL: ${latestLab.hdl}\n`;
        if (latestLab.trig !== null && latestLab.trig !== undefined) cReport += `${reportLabel("- Trigliserid: ")}${latestLab.trig}\n`;
        if (latestLab.cholesterol !== null && latestLab.cholesterol !== undefined) cReport += `${reportLabel("- Kolesterol (Toplam): ")}${latestLab.cholesterol}\n`;
        if (latestLab.gfr !== null && latestLab.gfr !== undefined) cReport += `- eGFR: ${latestLab.gfr}\n`;
        if (latestLab.notes) cReport += `${reportLabel("- Not: ")}${latestLab.notes}\n`;
        if (labHistory.length > 1) cReport += `${reportLabel("- Toplam kayıt: ")}${labHistory.length}\n`;
        cReport += `\n`;

        const checkups = latestLab.checkups || {};
        if (checkups.eye || checkups.cardio || checkups.foot || checkups.dental) {
            cReport += `${reportLabel("TARAMALAR (Güncel)")}\n`;
            if (checkups.eye) cReport += `${reportLabel("- Göz: ")}${formatReportDate(fmtDate(checkups.eye))}\n`;
            if (checkups.cardio) cReport += `${reportLabel("- Kardiyoloji: ")}${formatReportDate(fmtDate(checkups.cardio))}\n`;
            if (checkups.foot) cReport += `${reportLabel("- Dahiliye: ")}${formatReportDate(fmtDate(checkups.foot))}\n`;
            if (checkups.dental) cReport += `${reportLabel("- Diş: ")}${formatReportDate(fmtDate(checkups.dental))}\n`;
            cReport += `\n`;
        }

        const vaccinations = latestLab.vaccinations || {};
        const vaccineList = [];
        if (vaccinations.flu) vaccineList.push(reportLabel('Grip'));
        if (vaccinations.pneumonia) vaccineList.push(reportLabel('Pnömokok'));
        if (vaccinations.tetanus) vaccineList.push(reportLabel('Tetanoz'));
        if (vaccinations.hepb) vaccineList.push(reportLabel('Hepatit-B'));
        if (vaccineList.length) {
            cReport += `${reportLabel("AŞILAR: ")}${vaccineList.join(', ')}\n\n`;
        }
    } else if (legacyLab && (legacyLab.a1c || legacyLab.cholesterol || legacyLab.creatinine || legacyLab.ldl || legacyLab.gfr)) {
        hasClinical = true;
        cReport += `${reportLabel("LABORATUVAR (")}${formatReportDate(legacyLab.date)})\n`;
        if (legacyLab.a1c) cReport += `- HbA1c: %${legacyLab.a1c}\n`;
        if (legacyLab.ldl) cReport += `- LDL: ${legacyLab.ldl}\n`;
        if (legacyLab.hdl) cReport += `- HDL: ${legacyLab.hdl}\n`;
        if (legacyLab.trig) cReport += `${reportLabel("- Trigliserid: ")}${legacyLab.trig}\n`;
        const legacyChol = legacyLab.cholesterol ?? legacyLab.creatinine;
        if (legacyChol) cReport += `${reportLabel("- Kolesterol (Toplam): ")}${legacyChol}\n`;
        if (legacyLab.gfr) cReport += `- eGFR: ${legacyLab.gfr}\n`;
        cReport += `\n`;
    }

    if (!latestLab && legacyScreenings && (legacyScreenings.eye || legacyScreenings.cardio || legacyScreenings.foot)) {
        hasClinical = true;
        cReport += `${reportLabel("TARAMALAR (Son Tarihler)")}\n`;
        if (legacyScreenings.eye) cReport += `${reportLabel("- Göz: ")}${formatReportDate(fmtDate(legacyScreenings.eye))}\n`;
        if (legacyScreenings.cardio) cReport += `${reportLabel("- Kardiyoloji: ")}${formatReportDate(fmtDate(legacyScreenings.cardio))}\n`;
        if (legacyScreenings.foot) cReport += `${reportLabel("- Dahiliye: ")}${formatReportDate(fmtDate(legacyScreenings.foot))}\n`;
        if (legacyScreenings.dental) cReport += `${reportLabel("- Diş: ")}${formatReportDate(fmtDate(legacyScreenings.dental))}\n`;
        cReport += `\n`;
    }

    if (!latestLab && legacyVacc) {
        const vaccines = [];
        if (legacyVacc.flu) vaccines.push(reportLabel('Grip'));
        if (legacyVacc.pneumonia) vaccines.push(reportLabel('Pnömokok'));
        if (legacyVacc.tetanus) vaccines.push(reportLabel('Tetanoz'));
        if (legacyVacc.hepb) vaccines.push(reportLabel('Hepatit-B'));
        if (vaccines.length) {
            hasClinical = true;
            cReport += `${reportLabel("AŞI DURUMU: ")}${vaccines.join(', ')}\n\n`;
        }
    }

    // Diğer
    if(anamnez.allergies) { hasClinical = true; cReport += `${reportLabel("ALERJİLER: ")}${anamnez.allergies}\n`; }
    if(anamnez.surgeryHistory) { hasClinical = true; cReport += `${reportLabel("CERRAHİ ÖYKÜ: ")}${anamnez.surgeryHistory}\n`; }
    if(anamnez.comorbidities) { hasClinical = true; cReport += `${reportLabel("EK HASTALIKLAR: ")}${anamnez.comorbidities}\n`; }

    if(hasClinical) r += cReport;

    // 7. SON 30 GÜNLÜK ORTALAMALAR (YENİ)
    const stats = DataManager.getStats(30);
    r += `------------------------------------------------\n`;
    r += `${reportLabel("SON 30 GÜNLÜK KAYIT ÖZETİ")}\n`;
    r += `${reportLabel("• Ortalama Şeker: ")}${Math.round(stats.glikoz.avg)} mg/dL\n`;
    r += stats.glikoz.count ? `${reportLabel("• Girilen glikoz ölçümleri ortalaması: ")}${Math.round(stats.glikoz.avg)} mg/dL (${stats.glikoz.count}${reportLabel(" ölçüm; laboratuvar HbA1c değildir")})\n` : `${reportLabel('• Glikoz ölçümü: Veri yok')}\n`;
    r += `${reportLabel("• Varyasyon (CV): ")}%${stats.glikoz.cv}\n`;
    r += `${reportLabel("• Toplam Kayıt: ")}${stats.subsetCount}\n`;
    
    if (stats.bp.avgSys > 0) {
        r += `\n${reportLabel("[ TANSİYON KAYITLARI ]")}\n`;
        r += `${reportLabel("• Ortalama: ")}${stats.bp.avgSys}/${stats.bp.avgDia} mmHg\n`;
        r += `${reportLabel("• Ortalama Nabız: ")}${stats.bp.avgPulse} bpm\n`;
        r += `${reportLabel("• Nabız Basıncı: ")}${stats.bp.avgPP} mmHg\n`;
    }
    r += `================================================\n`;

    // 8. GÜNLÜK SEYİR VE BESLENME ÖZETİ (YENİ)
    if (includeDailyLogs) {
    r += `\n${reportLabel("[ GÜNLÜK SEYİR VE BESLENME ÖZETİ (Son 30 Gün) ]")}\n`;
    
    const history = DataManager.getAll();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const dailyGroups = {};
    
    history.forEach(h => {
        let recDate = new Date(h.timestamp);
        if (isNaN(recDate.getTime())) { const parts = h.dateStr.split('.'); recDate = new Date(parts[2], parts[1]-1, parts[0]); }
        
        if (recDate >= thirtyDaysAgo) {
            if (!dailyGroups[h.dateStr]) dailyGroups[h.dateStr] = { gluc: [], bp: [], foods: [] };
            
            if (h.val !== undefined && h.val !== null && (!h.type || (h.type !== 'pressure' && h.type !== 'activity' && h.type !== 'nutrition_only'))) {
                dailyGroups[h.dateStr].gluc.push({val: h.val, time: h.time});
            }
            if (h.type === 'pressure') {
                dailyGroups[h.dateStr].bp.push({s: parseInt(h.sys), d: parseInt(h.dia), p: h.pulse, time: h.time});
            }
            if (h.diets && h.diets.length > 0) dailyGroups[h.dateStr].foods.push(...h.diets);
        }
    });

    const sortedDates = Object.keys(dailyGroups).sort((a,b) => {
        const da = a.split('.').reverse().join('-');
        const db = b.split('.').reverse().join('-');
        return new Date(db) - new Date(da);
    });

    sortedDates.forEach(date => {
        const d = dailyGroups[date];
        if (d.gluc.length === 0 && d.bp.length === 0 && d.foods.length === 0) return;

        r += `\n--- ${formatReportDate(date)} ---\n`;
        
        // Zaman sıralaması
        d.gluc.sort((a,b) => a.time.localeCompare(b.time));
        d.bp.sort((a,b) => a.time.localeCompare(b.time));

        if (d.gluc.length > 0) {
            const glucStr = d.gluc.map(g => {
                return `${g.val} (${g.time})`;
            }).join(', ');
            r += `${reportLabel("• Şeker: ")}${glucStr}\n`;
        }
        if (d.bp.length > 0) {
            const bpStr = d.bp.map(b => {
                const pStr = b.p ? ` ${english ? 'Pulse' : 'Nbz'}:${b.p}` : '';
                return `${b.s}/${b.d}${pStr} (${b.time})`;
            }).join(', ');
            r += `${reportLabel("• Tansiyon: ")}${bpStr}\n`;
        }
        if (d.foods.length > 0) {
            let dailyCal = computeDailyNutritionTotals([{ diets: d.foods }]).calories;
            const cleanFoods = d.foods.map(f => displayFoodRecord(f).replace(/\s*\(.*?\)/g, '').trim()).filter(f => f);
            const uniqueFoods = [...new Set(cleanFoods)];
            if (uniqueFoods.length > 0) { const incomplete = computeDailyNutritionTotals([{ diets: d.foods }]).unknownCalories; r += `${reportLabel("• Beslenme Toplam Kalori : ")}${Math.round(dailyCal)}${incomplete ? reportLabel(' (eksik: kalori bilgisi yok)') : ''} - ${uniqueFoods.join(', ')}\n`; }
        }
    });
    }

    return r;
}

// YENİ: PDF İNDİRME FONKSİYONU
async function downloadDoctorReportPDF() {
    const english = window.GLKOAITestLanguage?.currentLang === 'en';
    const report = generateDoctorReport();
    
    if (typeof pdfMake === 'undefined') {
        showToast(english ? 'The PDF module could not be loaded. Check your internet connection.' : 'PDF modülü yüklenemedi. İnternet bağlantınızı kontrol edin.', 'error');
        return;
    }
    
    showToast(english ? 'Preparing the report. Please wait…' : 'Rapor hazırlanıyor, lütfen bekleyin…', 'info');

    // Grafik yakalama hazırlığı
    const reportSection = document.getElementById('reportSection');
    const wasHidden = !!reportSection?.classList.contains('hidden');
    let chartData = [];

    if (wasHidden && reportSection) {
        // Geçerli analiz grafiklerini kullanıcı ekranına taşımadan oluştur.
        reportSection.style.position = 'absolute';
        reportSection.style.left = '-9999px';
        reportSection.style.width = '600px';
        reportSection.classList.remove('hidden');
        window.HealthReport?.renderDashboard();
        updateCharts();
        await new Promise(resolve => setTimeout(resolve, 500));
    }

    const dashboard = document.getElementById('diaryDashboard');
    if (dashboard) {
        chartData = [...dashboard.querySelectorAll('article.dr-chart')].map(card => {
            const graph = card.querySelector('svg[role="img"]');
            if (!graph) return null;
            const svg = new XMLSerializer().serializeToString(graph);
            return {
                title: card.querySelector('h3')?.textContent?.trim() || '',
                legend: [...(card.querySelector('.dr-legend')?.querySelectorAll(':scope > span') || [])].map(item => item.textContent.trim()).filter(Boolean).join(' · '),
                svg
            };
        }).filter(Boolean);
    }

    if (wasHidden && reportSection) {
        reportSection.classList.add('hidden');
        reportSection.style.position = '';
        reportSection.style.left = '';
        reportSection.style.width = '';
    }

    const splitKey = english ? "\n[ DAILY MEASUREMENTS AND NUTRITION SUMMARY (Last 30 Days) ]\n" : "\n[ GÜNLÜK SEYİR VE BESLENME ÖZETİ (Son 30 Gün) ]\n";
    const parts = report.split(splitKey);
    
    const docContent = [];
    
    // 1. Bölüm: Genel Bilgiler ve İstatistikler
    if(parts.length > 0) docContent.push({ text: parts[0], fontSize: 10, preserveLeadingSpaces: true });

    if (chartData.length) {
        docContent.push({ text: english ? '\nRECORDED TRENDS' : '\nKAYITLI EĞİLİMLER', style: 'header', fontSize: 12, bold: true, margin: [0, 10, 0, 5] });
        chartData.forEach(chart => {
            const stack = [{ text: chart.title, fontSize: 10, bold: true, margin: [0, 8, 0, 3] }];
            if (chart.legend) stack.push({ text: chart.legend, fontSize: 8, color: '#555', margin: [0, 0, 0, 2] });
            stack.push({ svg: chart.svg, width: 500, margin: [0, 0, 0, 8] });
            docContent.push({ unbreakable: true, stack });
        });
    }
    
    // 2. Bölüm: Günlük Seyir Listesi (Grafikten Sonra)
    if(parts.length > 1) {
        docContent.push({ text: splitKey + parts[1], fontSize: 10, preserveLeadingSpaces: true });
    }

    const docDefinition = {
        pageMargins: [40, 40, 40, 48],
        content: docContent,
        footer: (currentPage, pageCount) => ({
            text: `${english ? 'Health Tracking Assistant' : 'Sağlık Takip Asistanı'} · ${currentPage} / ${pageCount}`,
            alignment: 'center', fontSize: 8, color: '#64748b', margin: [40, 0, 40, 18]
        }),
        styles: {
            header: {
                fontSize: 18,
                bold: true
            }
        }
    };

    pdfMake.createPdf(docDefinition).download(`${english ? 'Health_Report' : 'Doktor_Raporu'}_${new Date().toLocaleDateString(english ? 'en-GB' : 'tr-TR')}.pdf`);
    showToast(english ? 'Downloading the PDF report…' : 'PDF raporu indiriliyor…', 'success');
}

// 10. MODAL İŞLEMLERİ
// Ürün gücü kutudaki değer; kullanım miktarı ayrı bir bilgidir.
function formatMedicationStrength(m) {
    const text = String(m?.strengthText || '').trim();
    if (text) return text;
    const raw = String(m?.dose || '').trim();
    if (!raw) return '';
    return /^[0-9]+(?:[.,][0-9]+)?(?:\s*\/\s*[0-9]+(?:[.,][0-9]+)?)*$/.test(raw) ? raw + ' mg' : raw;
}
function normalizeMedicationStrength(value) {
    const raw=String(value||'').trim();
    if(!raw)return {strengthText:'',dose:''};
    const strengthText=/^[0-9]+(?:[.,][0-9]+)?(?:\s*\/\s*[0-9]+(?:[.,][0-9]+)?)*$/.test(raw)?raw+' mg':raw;
    const match=strengthText.match(/^([0-9]+(?:[.,][0-9]+)?(?:\s*\/\s*[0-9]+(?:[.,][0-9]+)?)*)\s*mg$/i);
    return {strengthText,dose:match?match[1].replace(/\s/g,''):''};
}
function escapeMedicationText(value) { return String(value||'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])); }
function syncProfileProductToWizard(profile,product) {
    if(!product?.wizardSourceId)return;
    const entry=profile.clinicalWizard?.topics?.medications?.entries?.find(item=>item.id===product.wizardSourceId);
    if(!entry)return;
    entry.answers={...(entry.answers||{}),name:product.name,strength:formatMedicationStrength(product)};
    entry.updatedAt=new Date().toISOString();
}
function openMedModal(med = null, isFromDiabetes = false, isFromBp = false, isFromAnticoagulant = false, isFromOther = false) {
    editingMedName = '';
    const originalNameInput = document.getElementById('medOriginalName');
    if (originalNameInput) originalNameInput.value = '';
    
    // Diyabet ilacı olup olmadığını takip et
    const isDiabetesInput = document.getElementById('medIsDiabetes');
    if (isDiabetesInput) {
        isDiabetesInput.value = med ? (med.isDiabetesMed || false) : isFromDiabetes;
    }

    // Tansiyon ilacı olup olmadığını takip et
    const isBpInput = document.getElementById('medIsBp');
    if (isBpInput) {
        isBpInput.value = med ? (med.isBpMed || false) : isFromBp;
    }

    // Antikoagülan ilacı olup olmadığını takip et
    const isAnticoagulantInput = document.getElementById('medIsAnticoagulant');
    if (isAnticoagulantInput) {
        isAnticoagulantInput.value = med ? (med.isAnticoagulantMed || false) : isFromAnticoagulant;
    }

    // Diğer ilaç olup olmadığını takip et
    const isOtherInput = document.getElementById('medIsOther');
    if (isOtherInput) {
        isOtherInput.value = med ? (med.isOtherMed || false) : isFromOther;
    }

    const normalButtons = document.getElementById('medButtonsNormal');
    const editButtons = document.getElementById('medButtonsEdit');
    
    if (med) {
        // Düzenleme modu
        document.getElementById('medInputName').value = med.name;
        document.getElementById('medInputDose').value = formatMedicationStrength(med);
        document.getElementById('medInputColor').value = med.color || '';
        editingMedName = med.name;
        if (originalNameInput) originalNameInput.value = med.name;
        
        // Renk seçicisini ayarla
        selectMedColor(med.color || '#3b82f6');
        
        const isEn = window.GLKOAITestLanguage?.currentLang === 'en';
        document.getElementById('medModalTitle').textContent = isEn ? 'Edit medication' : 'İlacı Düzenle';
        if(normalButtons) normalButtons.classList.add('hidden');
        if(editButtons) editButtons.classList.remove('hidden');
    } else {
        // Yeni ekleme modu
        document.getElementById('medInputName').value = '';
        document.getElementById('medInputDose').value = '';
        document.getElementById('medInputColor').value = '';
        selectMedColor('#3b82f6'); // Varsayılan renk
        const isEn = window.GLKOAITestLanguage?.currentLang === 'en';
        document.getElementById('medModalTitle').textContent = isEn ? 'Add medication' : 'İlaç Ekle';
        if(normalButtons) normalButtons.classList.remove('hidden');
        if(editButtons) editButtons.classList.add('hidden');
    }
    
    const m = document.getElementById('medicationModal');
    if(m) {
        m.style.display = 'flex';
        setTimeout(() => document.getElementById('medInputName').focus(), 100);
    }
}

function saveMed() {
  const originalName = editingMedName;
  const name = document.getElementById('medInputName').value.trim();
  const strength = normalizeMedicationStrength(document.getElementById('medInputDose').value);
  const dose = strength.dose;
  
  // DEĞİŞTİRİLDİ: medInputColor elementinin varlığını kontrol et
  const medInputColorEl = document.getElementById('medInputColor');
  let color = selectedMedColor || getMedColor(name); // Varsayılan
  
  if (medInputColorEl && medInputColorEl.value) {
    color = medInputColorEl.value;
  }
  
  const isDiabetesMed = document.getElementById('medIsDiabetes')?.value === 'true';
  const isBpMed = document.getElementById('medIsBp')?.value === 'true';
  const isAnticoagulantMed = document.getElementById('medIsAnticoagulant')?.value === 'true';
  const isOtherMed = document.getElementById('medIsOther')?.value === 'true';
  
  if (!name) {
    showToast('İlaç adı boş olamaz', 'warn');
    return;
  }
  if (name.includes(',')) {
    showToast(window.GLKOAITestLanguage?.currentLang === 'en' ? 'Do not use commas in product names.' : 'Ürün adında virgül kullanmayın.', 'warn');
    return;
  }
  
  const p = DataManager.getProfile();
  if (!p.medications) p.medications = [];
  
  // Normalize edilmiş isimleri al
  const normalizedNewName = normalizeMedName(name);
  const normalizedOriginalName = originalName ? normalizeMedName(originalName) : '';
  
  if (originalName && normalizedOriginalName) {
    // DÜZENLEME MODU
    // Eski ilacı bul (normalize edilmiş isimle)
    const oldIndex = p.medications.findIndex(m => 
      m.name && normalizeMedName(m.name) === normalizedOriginalName
    );
    
    if (oldIndex > -1) {
      // Yeni isimle başka bir ilaç var mı? (kendisi hariç)
      const existingIndex = p.medications.findIndex((m, idx) => 
        idx !== oldIndex && m.name && normalizeMedName(m.name) === normalizedNewName
      );
      
      if (existingIndex > -1) {
        showToast('Bu isimde başka bir ilaç zaten var', 'error');
        return;
      }
      
      // İlacı güncelle
      p.medications[oldIndex] = { 
        ...p.medications[oldIndex],
        name, 
        ...strength, 
        color,
        isDiabetesMed,
        isBpMed,
        isAnticoagulantMed,
        isOtherMed,
        // Benzersiz alias listesi oluştur
        aliases: [...new Set([
            ...(p.medications[oldIndex].aliases || []), 
            originalName, 
            name, 
            normalizeMedName(originalName), 
            normalizeMedName(name)
        ].filter(a => a && a.trim()))]
      };
      
      syncProfileProductToWizard(p,p.medications[oldIndex]);
      showToast(window.GLKOAITestLanguage?.currentLang === 'en' ? `Medication "${originalName}" updated` : `"${originalName}" ilacı güncellendi`, 'success');
    } else {
      showToast('Düzenlenecek ilaç bulunamadı', 'error');
      return;
    }
  } else {
    // YENİ EKLEME MODU
    // Aynı normalizasyona sahip ilaç var mı?
    const existingIndex = p.medications.findIndex(m => 
      m.name && normalizeMedName(m.name) === normalizedNewName
    );
    
    if (existingIndex > -1) {
      const previousStrength=formatMedicationStrength(p.medications[existingIndex]);
      if(previousStrength && strength.strengthText && previousStrength.replace(/\s/g,'').toLocaleLowerCase('tr')!==strength.strengthText.replace(/\s/g,'').toLocaleLowerCase('tr')) { showToast(window.GLKOAITestLanguage?.currentLang === 'en' ? 'A product with this name and a different strength exists. Use a distinct name.' : 'Bu adla farklı güçte ürün var. Ayırt edici bir ad kullanın.', 'warn'); return; }
      // Aynı ürünün seçilen kategorilerini birleştir.
      p.medications[existingIndex] = { ...p.medications[existingIndex], name, ...strength, color, isDiabetesMed: p.medications[existingIndex].isDiabetesMed || isDiabetesMed, isBpMed: p.medications[existingIndex].isBpMed || isBpMed, isAnticoagulantMed: p.medications[existingIndex].isAnticoagulantMed || isAnticoagulantMed, isOtherMed: p.medications[existingIndex].isOtherMed || isOtherMed };
      syncProfileProductToWizard(p,p.medications[existingIndex]);
      showToast('İlaç güncellendi', 'success');
    } else {
      // Yeni ilaç ekle
      p.medications.push({ name, ...strength, color, isDiabetesMed, isBpMed, isAnticoagulantMed, isOtherMed });
      showToast('İlaç eklendi', 'success');
    }
  }
  
  DataManager.saveProfile(p);
  renderMainPageMeds();
  renderProfileMeds();
  renderProfileBpMeds();
  renderProfileAnticoagulantMeds();
  renderProfileOtherMeds();
  closeModal('medicationModal');
  
  // Geçmiş kayıtları yeniden render et (renkler güncellenecek)
  setTimeout(() => {
    renderList();
    updateHeaderDots();
  }, 100);
}

function deleteMed() {
    if (!editingMedName) return;
    
    const isEn = window.GLKOAITestLanguage?.currentLang === 'en';
    UIEnhancer.showConfirm(isEn ? `Remove "${editingMedName}" from your profile list and wizard? Previous intake records will be preserved.` : `"${editingMedName}" ürününü profil listesinden ve sihirbazdan kaldırmak istiyor musunuz? Önceki alım kayıtları korunur.`, () => {
        const p = DataManager.getProfile();
        if (!p.medications) return;
        
        // Ürünün profil ve sihirbaz kaydını kaldır; geçmiş alım kayıtları korunur.
        const removed=p.medications.filter(m => normalizeMedName(m.name) === normalizeMedName(editingMedName));
        const sourceIds=new Set(removed.map(m=>m.wizardSourceId).filter(Boolean));
        p.medications = p.medications.filter(m => normalizeMedName(m.name) !== normalizeMedName(editingMedName));
        const wizardMeds=p.clinicalWizard?.topics?.medications;
        if(wizardMeds?.entries)wizardMeds.entries=wizardMeds.entries.filter(entry=>!sourceIds.has(entry.id));
        DataManager.saveProfile(p);
        renderMainPageMeds();
        renderProfileMeds();
        renderProfileBpMeds();
        renderProfileAnticoagulantMeds();
        renderProfileOtherMeds();
        closeModal('medicationModal');
        showToast('İlaç silindi', 'success');
    });
}

// İlaç renklerini düzenlemek için yeni fonksiyonlar
function openMedColorEditor() {
    const profile = DataManager.getProfile();
    const meds = profile.medications || [];
    
    let editorHtml = `
        <div id="medColorEditor" class="fixed inset-0 bg-black/90 flex items-center justify-center z-[130] p-4">
            <div class="bg-slate-800 border border-blue-500/50 p-6 rounded-3xl max-w-md w-full max-h-[80vh] overflow-y-auto">
                <div class="flex justify-between items-center mb-4 glk-orange-divider glk-orange-divider--heading">
                    <h3 class="text-lg font-black text-white" data-test-tr="İlaç Renklerini Düzenle" data-test-en="Edit medication colors">İlaç Renklerini Düzenle</h3>
                    <button onclick="closeModal('medColorEditor')" class="text-slate-400 hover:text-white" aria-label="Kapat" data-test-aria-label-tr="Kapat" data-test-aria-label-en="Close">
                        <i class="ph-bold ph-x text-xl"></i>
                    </button>
                </div>
                <div class="space-y-3">
    `;
    
    meds.forEach((med, index) => {
        const currentColor = getMedColor(med.name); // stringToColor yerine getMedColor
        editorHtml += `
            <div class="flex items-center gap-3 p-3 bg-slate-900/50 rounded-xl">
                <div class="flex-1">
                    <div class="text-sm font-bold text-white">${med.name}</div>
                    ${formatMedicationStrength(med) ? `<div class="text-xs text-slate-400">${escapeMedicationText(formatMedicationStrength(med))}</div>` : ''}
                </div>
                <div class="flex items-center gap-2">
                    <div class="w-6 h-6 rounded-full border border-white/20" style="background-color: ${currentColor};" id="medColor-${index}"></div>
                    <select id="medColorChoice-${index}" aria-label="İlaç rengi" data-test-aria-label-tr="İlaç rengi" data-test-aria-label-en="Medication color" onchange="updateMedColor(${index}, this.value)" class="bg-slate-900 text-white text-xs p-1 rounded border border-slate-700">
                        ${[['','Otomatik','Automatic'],['#10b981','Yeşil','Green'],['#ef4444','Kırmızı','Red'],['#eab308','Sarı','Yellow'],['#3b82f6','Mavi','Blue'],['#8b5cf6','Mor','Purple'],['#d946ef','Pembe','Pink'],['#f97316','Turuncu','Orange'],['#06b6d4','Camgöbeği','Cyan'],['#84cc16','Açık Yeşil','Light green']].map(([value,tr,en])=>`<option value="${value}" ${med.color===value?'selected':''} data-test-tr="${tr}" data-test-en="${en}">${window.GLKOAITestLanguage?.currentLang==='en'?en:tr}</option>`).join('')} 
                    </select>
                </div>
            </div>
        `;
    });
    
    editorHtml += `
                </div>
                <div class="mt-6 flex gap-2 glk-orange-divider-actions">
                    <button onclick="resetAllMedColors()" class="flex-1 py-3 rounded-xl border border-orange-600 text-orange-300 font-bold hover:bg-orange-900/20" data-test-tr="Otomatik Yap" data-test-en="Set to automatic">Otomatik Yap</button>
                    <button onclick="closeModal('medColorEditor')" class="flex-1 py-3 rounded-xl border border-slate-600 text-slate-300 font-bold hover:bg-slate-700 glk-orange-divider glk-orange-divider--corner-br" data-test-tr="Kapat" data-test-en="Close">Kapat</button>
                </div>
            </div>
        </div>
    `;

    const container = document.createElement('div');
    container.innerHTML = editorHtml;
    document.body.appendChild(container);
    const editor=container.querySelector('#medColorEditor');
    container.querySelectorAll('select[id^="medColorChoice-"]').forEach(select=>window.ProfileInputs?.enhanceChoice(select,{theme:'medication',host:editor}));
}

// Güncellenmiş updateMedColor fonksiyonu (mobil uyumlu)
function updateMedColor(index, color) {
    try {
        const profile = safeGetProfile();
        if (profile.medications && profile.medications[index]) {
            profile.medications[index].color = color;
            DataManager.saveProfile(profile);
            
            // Mobilde hemen render yap
            if (isMobile()) {
                // Renk ön izlemesini güncelle
                const preview = document.getElementById(`medColor-${index}`);
                if (preview) {
                    preview.style.backgroundColor = color || getMedColor(profile.medications[index].name);
                }
                
                // Tüm sayfayı güncelle
                renderMainPageMeds();
                renderList();
                updateHeaderDots();
                updateCharts();
                
                // Kullanıcıya geri bildirim
                showToast('İlaç rengi güncellendi', 'success');
            } else {
                // PC'de normal güncelleme
                renderMainPageMeds();
                
                // Renk ön izlemesini güncelle
                const preview = document.getElementById(`medColor-${index}`);
                if (preview) {
                    preview.style.backgroundColor = color || getMedColor(profile.medications[index].name);
                }
            }
        }
    } catch (error) {
        showToast('Renk güncellenirken hata oluştu', 'error');
    }
}

function resetAllMedColors() {
    const profile = DataManager.getProfile();
    if (profile.medications) {
        profile.medications.forEach(med => {
            delete med.color;
        });
        DataManager.saveProfile(profile);
        renderMainPageMeds();
        closeModal('medColorEditor');
        showToast('Tüm ilaç renkleri sıfırlandı', 'success');
    }
}

// Renk seçme fonksiyonu
function selectMedColor(color, btnEl = null) {
    selectedMedColor = color;
    const preview = document.getElementById('selectedColorPreview');
    const hexLabel = document.getElementById('selectedColorHex');
    const colorInput = document.getElementById('medInputColor');
    
    if(preview) preview.style.backgroundColor = color;
    if(hexLabel) hexLabel.textContent = color;
    if(colorInput) {
        colorInput.value = color;
    }
    
    // Tüm renk butonlarından border'ı kaldır
    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.classList.remove('border-white', 'scale-110');
        btn.classList.add('border-transparent');
    });
    
    // Eğer buton elemanı gönderildiyse onu vurgula
    if (btnEl) {
        btnEl.classList.remove('border-transparent');
        btnEl.classList.add('border-white', 'scale-110');
    }
}

function openSymptomModal() {
    document.getElementById('symptomModal').style.display = 'flex';
    document.getElementById('newSymptomInput').focus();
    
}
function saveCustomSymptom() {
    const input = document.getElementById('newSymptomInput'); const val = input.value.trim(); if (!val) return;
    let list = safeParseStorage('customSymptoms', []); if(!list.includes(val)) { list.push(val); localStorage.setItem('customSymptoms', JSON.stringify(list)); }
    renderCustomSymptoms(); input.value = ''; closeModal('symptomModal');
}

function renderCustomSymptoms() {
    const container = document.getElementById('customSymptomsArea'); if (!container) return; container.innerHTML = ''; 
    const list = safeParseStorage('customSymptoms', []);
    list.forEach(text => {
        const btn = document.createElement('button');
        btn.className = 'sym-btn w-full group p-2 rounded-xl border border-slate-700 bg-slate-800 transition flex flex-row items-center justify-start gap-3 hover:bg-slate-700 select-none touch-none';

        const icon = document.createElement('i');
        icon.className = 'ph-fill ph-star text-2xl text-[#c1a981] group-hover:scale-110 transition shrink-0 pointer-events-none';
        btn.appendChild(icon);

        const label = document.createElement('span');
        label.className = 'text-xs font-bold text-slate-300 pointer-events-none';
        label.textContent = text;
        btn.appendChild(label);

        let pressTimer;
        const startPress = (e) => { if (e.type === 'mousedown' && e.button !== 0) return; btn.style.transform = "scale(0.95)"; pressTimer = setTimeout(() => { if (navigator.vibrate) navigator.vibrate(50); 
            UIEnhancer.showConfirm(`"${text}" silinsin mi?`, () => { const newList = list.filter(i => i !== text); localStorage.setItem('customSymptoms', JSON.stringify(newList)); renderCustomSymptoms(); showToast('Belirti silindi', 'success'); });
            btn.style.transform = "scale(1)"; }, 800); };
        const cancelPress = () => { clearTimeout(pressTimer); btn.style.transform = "scale(1)"; };
        btn.addEventListener('pointerdown', startPress); btn.addEventListener('pointerup', cancelPress); btn.addEventListener('pointerleave', cancelPress);
        btn.onclick = function() { toggleTag(this, 'sym'); }; container.appendChild(btn);
    });
}

function renderMainPageMeds() {
    const medsListDiv = document.getElementById('medsList');
    if (!medsListDiv) return;
    medsListDiv.innerHTML = '';
    const profile = DataManager.getProfile();
    const meds = (profile.medications || []).filter(m => m?.name);
    const section = document.getElementById('medsSection');
    if (section) section.classList.toggle('hidden', meds.length === 0);
    medsListDiv.className = 'med-unified-list';
    meds.forEach(m => medsListDiv.appendChild(CentralMedTracker.createUnifiedCard(m, 'home', 'home-med-card')));
    updateHeaderDots();
    renderGlucoseEntryMeds();
    renderBpEntryMeds();
    renderNutritionMeds();
    renderActivityMeds();
    renderSymptomMeds();
    renderActivityButtons();
}

const CentralMedTracker = (() => {
    let currentMealSlotId = 1;
    let openControlDrawerKey = null;
    let pendingMealSavePromptKeys = [];
    const drawerDraftByKey = new Map();
    const say = (tr, en) => window.GLKOAITestLanguage?.currentLang === 'en' ? en : tr;
    const VALID_TIMINGS = ['once_daily', 'with_meal', 'before_meal', 'after_meal', 'any', 'morning_single', 'evening', 'with_activity', 'as_needed'];

    function isMealScopedMed(med) {
        return ['with_meal', 'before_meal', 'after_meal'].includes(med?.usageTiming);
    }
    function isSingleDoseMed(med) {
        if (!med) return false;
        if (isMealScopedMed(med)) return false;
        if (med.usageTiming === 'once_daily' || med.usageTiming === 'morning_single') return true;
        if (med.frequency === 'needed' || med.frequency === 'occasional' || med.usageTiming === 'as_needed') return false;
        return getTargetCount(med) === 1;
    }
    function getEditableTimingValue(med) {
        const raw = med?.usageTiming || '';
        if (['once_daily', 'with_meal', 'before_meal', 'after_meal', 'with_activity', 'as_needed'].includes(raw)) return raw;
        if (isSingleDoseMed(med)) return 'once_daily';
        return 'once_daily';
    }
    function formatMedFullTitle(med) {
        const name = String(med?.name || '').trim();
        const rawStrength = formatMedicationStrength(med);
        if (!rawStrength) return name;
        const strength = rawStrength.replace(/(\d)\s+(mg|mcg|ug|iu|ml|g|gr|tab|tb|kapsül|damla)\b/gi, '$1\u00A0$2');
        const normName = name.toLocaleLowerCase('tr').replace(/\s+/g, '');
        const normStr = strength.toLocaleLowerCase('tr').replace(/\s+/g, '');
        if (normName.includes(normStr)) return name;
        return `${name} ${strength}`;
    }
    function getTodayDateStr() {
        const now = new Date();
        return `${String(now.getDate()).padStart(2, '0')}.${String(now.getMonth() + 1).padStart(2, '0')}.${now.getFullYear()}`;
    }
    function getNowTimeStr() {
        const now = new Date();
        return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    }
    function getMedScheduledTimes(med) {
        if (!med) return [];
        const list = Array.isArray(med.intakeTimes) && med.intakeTimes.length
            ? med.intakeTimes
            : (String(med.time || '').match(/\b(?:[01]\d|2[0-3]):[0-5]\d\b/g) || []);
        return [...new Set(list.filter(t => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(t || ''))))].sort();
    }
    function isScheduledToday(med, now = new Date()) {
        if (!med) return false;
        if (med.frequency === 'needed' || med.frequency === 'occasional' || med.usageTiming === 'as_needed') return false;
        if (med.frequency === 'days') {
            const days = Array.isArray(med.scheduleDays) ? med.scheduleDays : [];
            return days.includes(now.getDay());
        }
        return true;
    }
    function advanceMealSlot() {
        currentMealSlotId += 1;
        refreshAll();
    }
    function getTargetCount(med) {
        if (!med) return 1;
        if (med.usageTiming === 'once_daily' || med.usageTiming === 'morning_single') return 1;
        if (med.dailyTarget === 0) return 0;
        const explicitTarget = Number(med.dailyTarget);
        if (Number.isInteger(explicitTarget) && explicitTarget >= 1 && explicitTarget <= 12) return explicitTarget;
        if (med.frequency === 'needed' || med.frequency === 'occasional' || med.usageTiming === 'as_needed') return 0;
        const times = getMedScheduledTimes(med);
        if (isMealScopedMed(med)) {
            if (times.length > 0) return times.length;
            const legacyDoseCount = Number(med.doseCount);
            if (Number.isInteger(legacyDoseCount) && legacyDoseCount >= 1 && legacyDoseCount <= 12) return legacyDoseCount;
            return 0;
        }
        if (times.length > 0) return times.length;
        const legacyDoseCount = Number(med.doseCount);
        if (Number.isInteger(legacyDoseCount) && legacyDoseCount >= 1 && legacyDoseCount <= 12) return legacyDoseCount;
        return 1;
    }
    function recordContainsMed(record, targetKey) {
        if (!record || !targetKey) return false;
        if (Array.isArray(record.medicationIntakes) && record.medicationIntakes.length) {
            return record.medicationIntakes.some(m => normalizeMedName(m?.name || '') === targetKey);
        }
        if (typeof record.drugs === 'string' && record.drugs.trim()) {
            return record.drugs.split(',').some(raw => {
                const cleanName = raw.replace(/\s*\([^)]*\)/g, '').replace(/\s*\[[^\]]*\]/g, '').trim();
                return normalizeMedName(cleanName) === targetKey;
            });
        }
        return false;
    }
    function getTodayIntakes(medName) {
        const targetKey = normalizeMedName(medName);
        if (!targetKey) return { count: 0, latestRecord: null, records: [] };
        const todayStr = getTodayDateStr();
        const records = (DataManager.getAll() || [])
            .filter(item => item && item.dateStr === todayStr && recordContainsMed(item, targetKey))
            .sort((a, b) => Number(b.timestamp || 0) - Number(a.timestamp || 0));
        return { count: records.length, latestRecord: records[0] || null, records };
    }
    function getTimedDueInfo(med, now = new Date()) {
        const empty = { isDue: false, dueTimes: [], earliestDueTime: '', dueAtTimestamp: null, nextUpcomingTimestamp: null };
        if (!med || isMealScopedMed(med) || !isScheduledToday(med, now)) return empty;
        const times = getMedScheduledTimes(med);
        if (!times.length) return empty;
        const nowMs = now.getTime();
        const dueTimes = [];
        let earliestDueTs = null;
        let nextUpcomingTs = null;
        for (const hhmm of times) {
            const [hh, mm] = hhmm.split(':').map(Number);
            const slotDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
            const ts = slotDate.getTime();
            if (ts <= nowMs) {
                dueTimes.push(hhmm);
                if (earliestDueTs === null || ts < earliestDueTs) earliestDueTs = ts;
            } else if (nextUpcomingTs === null || ts < nextUpcomingTs) {
                nextUpcomingTs = ts;
            }
        }
        const target = getTargetCount(med);
        const taken = getTodayIntakes(med.name).count;
        const neededNow = Math.min(dueTimes.length, target > 0 ? target : dueTimes.length);
        const isDue = dueTimes.length > 0 && taken < neededNow;
        const label = target > 0 ? `${taken}/${target}` : String(taken);
        return {
            isDue,
            dueTimes,
            earliestDueTime: dueTimes[0] || '',
            dueAtTimestamp: earliestDueTs,
            nextUpcomingTimestamp: nextUpcomingTs,
            taken,
            target,
            label
        };
    }
    function getDueTimedMeds(now = new Date()) {
        if (window.ProfilePage?.reminderPaused?.('medication')) return [];
        const meds = (DataManager.getProfile()?.medications || []).filter(m => m?.name);
        const seen = new Set();
        const due = [];
        for (const med of meds) {
            const k = normalizeMedName(med.name);
            if (!k || seen.has(k)) continue;
            seen.add(k);
            const info = getTimedDueInfo(med, now);
            if (info.isDue) due.push({ med, info });
        }
        return due;
    }
    function getNextTimedMedTimestamp(now = new Date()) {
        if (window.ProfilePage?.reminderPaused?.('medication')) return null;
        const meds = (DataManager.getProfile()?.medications || []).filter(m => m?.name);
        let earliest = null;
        for (const med of meds) {
            const info = getTimedDueInfo(med, now);
            if (Number.isFinite(info.nextUpcomingTimestamp)) {
                if (earliest === null || info.nextUpcomingTimestamp < earliest) earliest = info.nextUpcomingTimestamp;
            }
        }
        return earliest;
    }
    function getUnmarkedMealMedsForCurrentSlot() {
        const meds = (DataManager.getProfile()?.medications || []).filter(m => m?.name && isMealScopedMed(m));
        const seen = new Set();
        const unmarked = [];
        for (const med of meds) {
            const k = normalizeMedName(med.name);
            if (!k || seen.has(k)) continue;
            seen.add(k);
            const target = getTargetCount(med);
            const info = getTodayIntakes(med.name);
            if (target > 0 && info.count >= target) continue;
            const markedThisSlot = info.records.some(rec => rec.mealSlotId === currentMealSlotId);
            if (!markedThisSlot) unmarked.push(med);
        }
        return unmarked;
    }
    function showMealSaveMedReminder(meds = []) {
        const keys = [...new Set(meds.map(m => normalizeMedName(m?.name || '')).filter(Boolean))];
        pendingMealSavePromptKeys = keys;
        const details = document.getElementById('nutritionMedsDetails');
        if (details && keys.length) details.open = true;
        renderNutritionMeds();
        const banner = document.getElementById('mealMedReminderBanner');
        if (banner) banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    function dismissMealSaveMedReminder() {
        pendingMealSavePromptKeys = [];
        renderNutritionMeds();
    }
    function getBadgeState(med, context = '') {
        const target = getTargetCount(med);
        const info = getTodayIntakes(med?.name || '');
        const taken = info.count;
        const singleDose = isSingleDoseMed(med);
        const label = target > 0 ? `${taken}/${target}` : String(taken);
        const isTaken = taken > 0;
        const isComplete = target > 0 ? taken >= target : taken > 0;
        const isLockedDone = singleDose && taken >= 1;
        const dueInfo = getTimedDueInfo(med);
        return {
            taken,
            target,
            label,
            isTaken,
            isComplete,
            isSingleDose: singleDose,
            isLockedDone,
            visuallyActive: isTaken,
            isDue: dueInfo.isDue,
            dueInfo,
            latestRecord: info.latestRecord,
            records: info.records
        };
    }
    function shouldShowInContext(med, context) {
        if (!med || !med.name) return false;
        const areas = Array.isArray(med.displayAreas) ? med.displayAreas : null;
        const timing = med.usageTiming || 'any';
        const kind = med.productKind || med.productType || '';
        if (context === 'glucose') {
            if (areas) return areas.includes('glucose') || med.isDiabetesMed === true || med.isGlucoseMed === true;
            return med.isDiabetesMed === true || med.isGlucoseMed === true || isMealScopedMed(med);
        }
        if (context === 'pressure') {
            if (areas) return areas.includes('pressure') || med.isBpMed === true;
            return med.isBpMed === true;
        }
        if (context === 'nutrition') {
            if (isMealScopedMed(med)) return true;
            return !areas || areas.includes('nutrition');
        }
        if (context === 'activity') {
            return kind === 'sports' || timing === 'with_activity' || (Array.isArray(areas) && areas.includes('activity'));
        }
        if (context === 'symptom') {
            if (timing === 'as_needed') return true;
            return !areas || areas.includes('symptom');
        }
        return true;
    }
    function sortForContext(meds, context) {
        return meds.slice().sort((a, b) => {
            if (context === 'nutrition') {
                const aMeal = isMealScopedMed(a) ? 0 : 1;
                const bMeal = isMealScopedMed(b) ? 0 : 1;
                if (aMeal !== bMeal) return aMeal - bMeal;
            }
            if (context === 'activity') {
                const aSport = (a.productKind === 'sports' || a.usageTiming === 'with_activity') ? 0 : 1;
                const bSport = (b.productKind === 'sports' || b.usageTiming === 'with_activity') ? 0 : 1;
                if (aSport !== bSport) return aSport - bSport;
            }
            return String(a.name || '').localeCompare(String(b.name || ''), 'tr');
        });
    }
    function timingShortTag(med) {
        switch (med?.usageTiming) {
            case 'once_daily':
            case 'morning_single':
                return say('Günde 1 / Tek Doz', 'Once daily (1x)');
            case 'with_meal':
                return say('Öğünle', 'With meal');
            case 'before_meal':
                return say('Öğün Öncesi', 'Before meal');
            case 'after_meal':
                return say('Öğün Sonrası', 'After meal');
            case 'with_activity': return say('Aktiviteyle', 'With activity');
            case 'evening': return say('Akşam', 'Evening');
            case 'as_needed': return say('Gerektiğinde', 'As needed');
            default: {
                const times = getMedScheduledTimes(med);
                return times.length ? times.slice(0, 2).join(', ') : '';
            }
        }
    }
    function showUndoToast() {
        const bar = document.getElementById('medUndoToast');
        if (bar) bar.remove();
    }
    function refreshAll() {
        try {
            const staleToast = document.getElementById('medUndoToast');
            if (staleToast) staleToast.remove();
            if (typeof renderGlucoseEntryMeds === 'function') renderGlucoseEntryMeds();
            if (typeof renderBpEntryMeds === 'function') renderBpEntryMeds();
            if (typeof renderNutritionMeds === 'function') renderNutritionMeds();
            if (typeof renderActivityMeds === 'function') renderActivityMeds();
            if (typeof renderSymptomMeds === 'function') renderSymptomMeds();
            if (typeof renderMainPageMeds === 'function') renderMainPageMeds();
            window.MedicationModule?.render();
            window.ProfilePage?.refreshProducts?.();
            if (typeof renderList === 'function') renderList();
            if (typeof updateHeaderStats === 'function') updateHeaderStats();
            if (typeof updateHeaderDots === 'function') updateHeaderDots();
            if (typeof schedulePostMealReminder === 'function') schedulePostMealReminder();
        } catch (err) {
            console.error('CentralMedTracker refresh error:', err);
        }
    }
    function buildDrugsLabel(med, { strength, amount, time }) {
        const safeStrength = strength ? ` (${strength})` : '';
        const safeAmount = amount ? ` (${String(amount).replace(/[,()[\]]/g, ' ')})` : '';
        return `${med.name}${safeStrength}${safeAmount} [${time}]`;
    }
    function updateMedTiming(medName, usageTiming, dailyTargetRaw = '') {
        const targetKey = normalizeMedName(medName);
        if (!targetKey) return false;
        const before = DataManager.getProfile();
        const profile = JSON.parse(JSON.stringify(before));
        const meds = Array.isArray(profile.medications) ? profile.medications : [];
        let index = meds.findIndex(m => normalizeMedName(m?.name) === targetKey);
        if (index < 0) {
            const fromProfile = window.ProfilePage?.profileProducts?.(profile)?.find(m => normalizeMedName(m?.name) === targetKey);
            if (!fromProfile) return false;
            meds.push({ ...fromProfile });
            index = meds.length - 1;
        }
        const prev = meds[index];
        const nextTiming = VALID_TIMINGS.includes(usageTiming) ? usageTiming : 'once_daily';
        const mealScoped = ['with_meal', 'before_meal', 'after_meal'].includes(nextTiming);

        let nextTarget = null;
        if (nextTiming === 'once_daily' || nextTiming === 'morning_single') {
            nextTarget = 1;
        } else if (nextTiming === 'as_needed') {
            nextTarget = 0;
        } else if (dailyTargetRaw !== '' && dailyTargetRaw !== null && dailyTargetRaw !== undefined) {
            const parsed = Number(dailyTargetRaw);
            if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 12) nextTarget = parsed;
            else if (parsed === 0) nextTarget = 0;
        } else if (mealScoped) {
            nextTarget = 0;
        }

        const updatedMed = {
            ...prev,
            usageTiming: nextTiming,
            dailyTarget: nextTarget
        };
        delete updatedMed._profilePending;

        if (nextTiming === 'once_daily' || nextTiming === 'morning_single') {
            updatedMed.doseCount = 1;
            if (Array.isArray(updatedMed.intakeTimes) && updatedMed.intakeTimes.length > 1) {
                updatedMed.intakeTimes = [updatedMed.intakeTimes[0]];
                updatedMed.time = updatedMed.intakeTimes[0];
            }
        } else if (mealScoped) {
            const areas = Array.isArray(updatedMed.displayAreas) ? updatedMed.displayAreas.slice() : ['nutrition', 'symptom'];
            if (!areas.includes('nutrition')) areas.push('nutrition');
            updatedMed.displayAreas = areas;
            if (nextTarget && nextTarget >= 1) updatedMed.doseCount = nextTarget;
            else delete updatedMed.doseCount;
        } else if (nextTiming === 'with_activity') {
            const areas = Array.isArray(updatedMed.displayAreas) ? updatedMed.displayAreas.slice() : ['nutrition', 'activity'];
            if (!areas.includes('activity')) areas.push('activity');
            updatedMed.displayAreas = areas;
        }

        meds[index] = updatedMed;
        profile.medications = meds;
        DataManager.saveProfile(profile);
        window.ProfilePage?.productSaved?.(updatedMed, null);
        refreshAll();
        return true;
    }
    function recordTake(medName, opts = {}) {
        if (document.body.classList.contains('edit-mode-active')) {
            showToast(say('Önce kayıt düzenlemesini tamamla.', 'Finish editing the record first.'), 'warn');
            return null;
        }
        const profile = DataManager.getProfile();
        const targetKey = normalizeMedName(medName);
        const med = (profile.medications || []).find(m => normalizeMedName(m?.name) === targetKey);
        if (!med) return null;
        // Single-dose (once-daily) products cap at 1/1; undo is strictly via pencil menu (↻).
        if (isSingleDoseMed(med)) {
            const todayInfo = getTodayIntakes(med.name);
            if (todayInfo.count >= 1) {
                return null;
            }
        }
        const dateStr = opts.dateStr || getTodayDateStr();
        const time = opts.time || getNowTimeStr();
        const timestamp = Number.isFinite(opts.timestamp) ? opts.timestamp : Date.now();
        const strength = formatMedicationStrength(med);
        const amount = String(opts.amount || med.intakeAmount || '').trim();
        const drugs = buildDrugsLabel(med, { strength, amount, time });
        let id = Date.now();
        while (DataManager.getItem(id)) id++;
        const entry = buildIndependentEntry('medication', { dateStr, time, timestamp, drugs }, {}, id);
        entry.medicationIntakes = [{ name: med.name, strength, amount }];
        if (opts.context === 'nutrition' || isMealScopedMed(med)) {
            entry.mealSlotId = currentMealSlotId;
        }
        const previous = DataManager.getAll().slice();
        try {
            DataManager.addOrUpdate(entry);
        } catch (err) {
            DataManager._data = previous;
            showToast(say('İlaç kaydı oluşturulamadı.', 'Could not save medicine intake.'), 'error');
            return null;
        }
        if (pendingMealSavePromptKeys.includes(targetKey)) {
            pendingMealSavePromptKeys = pendingMealSavePromptKeys.filter(k => k !== targetKey);
        }
        refreshAll();
        return entry;
    }
    function undoLastTake(medName, specificRecordId = null) {
        const targetKey = normalizeMedName(medName);
        if (!targetKey) return false;
        const info = getTodayIntakes(medName);
        const target = specificRecordId != null ? (DataManager.getItem(specificRecordId) || info.latestRecord) : info.latestRecord;
        if (!target) return false;
        const isStandaloneSingle = target.type === 'medication_only' && (
            (Array.isArray(target.medicationIntakes) && target.medicationIntakes.length <= 1) ||
            (!Array.isArray(target.medicationIntakes) && String(target.drugs || '').split(',').length <= 1)
        );
        if (isStandaloneSingle) {
            DataManager.delete(target.id);
        } else {
            const updated = { ...target };
            if (Array.isArray(updated.medicationIntakes)) {
                updated.medicationIntakes = updated.medicationIntakes.filter(m => normalizeMedName(m?.name || '') !== targetKey);
            }
            if (typeof updated.drugs === 'string') {
                const kept = updated.drugs.split(',').map(s => s.trim()).filter(raw => {
                    const cleanName = raw.replace(/\s*\([^)]*\)/g, '').replace(/\s*\[[^\]]*\]/g, '').trim();
                    return cleanName && normalizeMedName(cleanName) !== targetKey;
                });
                updated.drugs = kept.join(', ');
            }
            if (updated.type === 'medication_only' && !updated.drugs && (!updated.medicationIntakes || !updated.medicationIntakes.length)) {
                DataManager.delete(target.id);
            } else {
                DataManager.addOrUpdate(updated);
            }
        }
        refreshAll();
        return true;
    }
    function toggleCard(medName, opts = {}) {
        return recordTake(medName, opts);
    }
    function getProductIconClass(med) {
        const kind = med?.productKind || med?.productType || '';
        if (kind === 'sports') return 'ph-fill ph-lightning';
        if (kind === 'vitamin') return 'ph-fill ph-sun';
        return 'ph-fill ph-pill';
    }
    function createUnifiedCard(med, context = 'general', extraClass = '', opts = {}) {
        const color = med.color || getMedColor(med.name);
        const state = getBadgeState(med, context);
        const medKey = normalizeMedName(med.name);
        const drawerId = `${context}:${medKey}`;
        const isDrawerOpen = openControlDrawerKey === drawerId;
        const fullTitle = formatMedFullTitle(med);
        const iconClass = getProductIconClass(med);

        let subNote = '';
        if (state.isDue) {
            subNote = `${state.dueInfo.earliestDueTime} · ${say('Hatırlatma bekliyor', 'Reminder due')}`;
        } else if (opts.profilePending) {
            subNote = say('Bilgileri kontrol et', 'Review details');
        }

        const item = document.createElement('div');
        item.className = [
            'med-unified-card',
            'med-quick-card',
            state.visuallyActive ? 'med-card--taken' : 'med-card--pending',
            state.isComplete ? 'med-card--complete' : '',
            state.isLockedDone ? 'med-card--locked-done' : '',
            state.isDue ? 'med-card--due' : '',
            isDrawerOpen ? 'is-drawer-open' : '',
            extraClass
        ].filter(Boolean).join(' ');
        item.style.setProperty('--med-color', color);
        item.dataset.name = med.name;
        item.dataset.context = context;

        const row = document.createElement('div');
        row.className = 'med-unified-row';

        const mainBtn = document.createElement('button');
        mainBtn.type = 'button';
        mainBtn.className = 'med-unified-main';
        mainBtn.setAttribute('aria-pressed', String(state.visuallyActive));
        mainBtn.setAttribute(
            'aria-label',
            state.isLockedDone
                ? `${fullTitle} (${state.label}) — ${say('Bugün tamamlandı, geri almak için kalem menüsünü kullan', 'Completed today, use pencil menu to undo')}`
                : `${fullTitle} (${state.label}) — ${say('Alındı işaretle (+1)', 'Mark taken (+1)')}`
        );

        const badgeClass = state.isComplete ? 'is-complete' : state.isTaken ? 'is-partial' : state.isDue ? 'is-due' : 'is-pending';
        mainBtn.innerHTML = `
            <i class="${iconClass} med-unified-icon" aria-hidden="true"></i>
            <span class="med-unified-info">
                <strong class="med-unified-title">${escapeMedicationText(fullTitle)}</strong>
                ${subNote ? `<small class="med-unified-sub ${state.isDue ? 'is-due' : ''}">${escapeMedicationText(subNote)}</small>` : ''}
            </span>
            <span class="med-dose-badge med-unified-badge ${badgeClass}" title="${escapeMedicationText(state.target > 0 ? say(`Bugün ${state.taken} / ${state.target} doz`, `${state.taken} of ${state.target} doses today`) : say(`Bugün ${state.taken} kez`, `${state.taken} taken today`))}">${escapeMedicationText(state.label)}</span>
        `;
        mainBtn.addEventListener('click', () => {
            if (state.isLockedDone) return;
            if (typeof opts.onTake === 'function') {
                opts.onTake(med);
            } else {
                recordTake(med.name, { context });
            }
        });

        const pencilBtn = document.createElement('button');
        pencilBtn.type = 'button';
        pencilBtn.className = `med-unified-pencil ${isDrawerOpen ? 'is-open' : ''}`.trim();
        pencilBtn.setAttribute('aria-expanded', String(isDrawerOpen));
        pencilBtn.setAttribute('aria-label', `${med.name}: ${say('Kontrolleri aç / kapat', 'Toggle controls')}`);
        pencilBtn.title = say('Düzenle / Kontroller', 'Edit / Controls');
        pencilBtn.innerHTML = '<i class="ph-bold ph-pencil-simple" aria-hidden="true"></i>';
        pencilBtn.addEventListener('click', e => {
            e.stopPropagation();
            if (isDrawerOpen) {
                drawerDraftByKey.delete(drawerId);
                openControlDrawerKey = null;
            } else {
                openControlDrawerKey = drawerId;
            }
            refreshAll();
        });

        row.append(mainBtn, pencilBtn);
        item.appendChild(row);

        if (isDrawerOpen) {
            const drawer = document.createElement('div');
            drawer.className = 'med-unified-drawer';
            drawer.setAttribute('role', 'group');
            drawer.setAttribute('aria-label', `${med.name} ${say('kontrolleri', 'controls')}`);

            const initialTiming = getEditableTimingValue(med);
            const initialTarget = (med.dailyTarget === 0) ? 0 : (state.target >= 1 ? state.target : 0);
            const draft = drawerDraftByKey.get(drawerId) || { timing: initialTiming, target: initialTarget };
            drawerDraftByKey.set(drawerId, draft);

            const timingRow = document.createElement('div');
            timingRow.className = 'med-drawer-timing-row';

            const timingSelect = document.createElement('select');
            timingSelect.className = 'med-drawer-timing-select';
            timingSelect.setAttribute('aria-label', `${med.name}: ${say('Kullanım zamanlaması', 'Usage timing')}`);
            const timingOptions = [
                ['once_daily', say('Günde 1 / Tek Doz', 'Once daily (1x)')],
                ['with_meal', say('Öğünle', 'With meal')],
                ['before_meal', say('Öğün Öncesi', 'Before meal')],
                ['after_meal', say('Öğün Sonrası', 'After meal')],
                ['with_activity', say('Aktiviteyle', 'With activity')],
                ['as_needed', say('Gerektiğinde', 'As needed')]
            ];
            timingOptions.forEach(([val, lbl]) => {
                const opt = document.createElement('option');
                opt.value = val;
                opt.textContent = lbl;
                if (draft.timing === val) opt.selected = true;
                timingSelect.appendChild(opt);
            });

            const targetSelect = document.createElement('select');
            targetSelect.className = 'med-drawer-target-select';
            targetSelect.setAttribute('aria-label', `${med.name}: ${say('Günlük hedef adedi', 'Daily target doses')}`);
            const targetOptions = [
                ['0', say('Serbest', 'Free')],
                ['1', say('1 doz', '1 dose')],
                ['2', say('2 doz', '2 doses')],
                ['3', say('3 doz', '3 doses')],
                ['4', say('4 doz', '4 doses')],
                ['5', say('5 doz', '5 doses')],
                ['6', say('6 doz', '6 doses')]
            ];
            targetOptions.forEach(([val, lbl]) => {
                const opt = document.createElement('option');
                opt.value = val;
                opt.textContent = lbl;
                if (String(draft.target) === val) opt.selected = true;
                targetSelect.appendChild(opt);
            });

            const syncTargetVisibility = () => {
                const t = timingSelect.value;
                const hideTarget = t === 'once_daily' || t === 'as_needed';
                targetSelect.hidden = hideTarget;
                targetSelect.disabled = hideTarget;
            };
            syncTargetVisibility();

            timingSelect.addEventListener('click', e => e.stopPropagation());
            timingSelect.addEventListener('change', e => {
                e.stopPropagation();
                draft.timing = timingSelect.value;
                if (draft.timing === 'once_daily') {
                    draft.target = 1;
                } else if (['with_meal', 'before_meal', 'after_meal'].includes(draft.timing) && draft.target === 1 && initialTiming === 'once_daily') {
                    draft.target = 3;
                    targetSelect.value = '3';
                }
                syncTargetVisibility();
            });
            targetSelect.addEventListener('click', e => e.stopPropagation());
            targetSelect.addEventListener('change', e => {
                e.stopPropagation();
                draft.target = Number(targetSelect.value) || 0;
            });

            timingRow.append(timingSelect, targetSelect);

            const actionsRow = document.createElement('div');
            actionsRow.className = 'med-drawer-actions';

            const undoBtn = document.createElement('button');
            undoBtn.type = 'button';
            undoBtn.className = 'med-drawer-btn med-drawer-btn--undo';
            undoBtn.disabled = !state.isTaken;
            undoBtn.setAttribute('aria-label', `${med.name}: ${say('Son alımı geri al', 'Undo last intake')}`);
            undoBtn.title = say('Son alımı geri al', 'Undo last intake');
            undoBtn.innerHTML = '<i class="ph-bold ph-arrow-counter-clockwise" aria-hidden="true"></i>';
            undoBtn.addEventListener('click', e => {
                e.stopPropagation();
                if (state.isTaken) undoLastTake(med.name);
            });

            const editBtn = document.createElement('button');
            editBtn.type = 'button';
            editBtn.className = 'med-drawer-btn med-drawer-btn--edit';
            editBtn.setAttribute('aria-label', `${med.name}: ${say('İlacı düzenle', 'Edit product')}`);
            editBtn.title = say('Düzenle', 'Edit');
            editBtn.innerHTML = '<i class="ph-bold ph-sliders-horizontal" aria-hidden="true"></i>';
            editBtn.addEventListener('click', e => {
                e.stopPropagation();
                window.MedicationEditor?.open(med);
            });

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'med-drawer-btn med-drawer-btn--delete';
            delBtn.setAttribute('aria-label', `${med.name}: ${say('Sil', 'Delete')}`);
            delBtn.title = say('Sil', 'Delete');
            delBtn.innerHTML = '<i class="ph-bold ph-trash" aria-hidden="true"></i>';
            delBtn.addEventListener('click', e => {
                e.stopPropagation();
                drawerDraftByKey.delete(drawerId);
                openControlDrawerKey = null;
                window.MedicationEditor?.remove(med.name);
            });

            const bellBtn = document.createElement('button');
            bellBtn.type = 'button';
            bellBtn.className = 'med-drawer-btn med-drawer-btn--bell';
            bellBtn.setAttribute('aria-label', `${med.name}: ${say('Saat / hatırlatma ayarı', 'Time / reminder setting')}`);
            bellBtn.title = say('Saat / hatırlatma', 'Time / reminder');
            bellBtn.innerHTML = '<i class="ph-bold ph-bell-ringing" aria-hidden="true"></i>';
            bellBtn.addEventListener('click', e => {
                e.stopPropagation();
                window.MedicationEditor?.remind(med);
            });

            const icsBtn = document.createElement('button');
            icsBtn.type = 'button';
            icsBtn.className = 'med-drawer-btn med-drawer-btn--ics';
            icsBtn.setAttribute('aria-label', `${med.name}: ${say('Takvime ekle (.ics)', 'Add to calendar (.ics)')}`);
            icsBtn.title = say('Takvime ekle (.ics)', 'Add to calendar (.ics)');
            icsBtn.innerHTML = '<i class="ph-bold ph-calendar-plus" aria-hidden="true"></i>';
            icsBtn.addEventListener('click', e => {
                e.stopPropagation();
                const times = getScheduledTimes(med);
                const firstTime = times[0] || '09:00';
                const [hh, mm] = firstTime.split(':').map(Number);
                const now = new Date();
                const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), Number.isFinite(hh) ? hh : 9, Number.isFinite(mm) ? mm : 0, 0);
                if (start.getTime() < now.getTime()) start.setDate(start.getDate() + 1);
                const end = new Date(start.getTime() + 15 * 60000);
                const fmt = d => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}00`;
                const escIcs = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
                const dayCodes = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
                const rrule = med.frequency === 'days' && Array.isArray(med.scheduleDays) && med.scheduleDays.length
                    ? `RRULE:FREQ=WEEKLY;BYDAY=${med.scheduleDays.map(d => dayCodes[Number(d)]).filter(Boolean).join(',')}`
                    : 'RRULE:FREQ=DAILY';
                const summary = escIcs(formatMedFullTitle(med));
                const desc = escIcs([med.intakeAmount, timingShortTag(med)].filter(Boolean).join(' · ') || 'GLK AI');
                const ics = [
                    'BEGIN:VCALENDAR',
                    'VERSION:2.0',
                    'PRODID:-//GLK AI//Medication Reminder//TR',
                    'BEGIN:VEVENT',
                    `UID:glkai-med-${Date.now()}@glkai.local`,
                    `DTSTAMP:${fmt(new Date())}Z`,
                    `DTSTART:${fmt(start)}`,
                    `DTEND:${fmt(end)}`,
                    rrule,
                    `SUMMARY:${summary}`,
                    `DESCRIPTION:${desc}`,
                    'BEGIN:VALARM',
                    'TRIGGER:-PT5M',
                    'ACTION:DISPLAY',
                    `DESCRIPTION:${summary}`,
                    'END:VALARM',
                    'END:VEVENT',
                    'END:VCALENDAR'
                ].join('\r\n');
                const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${String(med.name || 'ilac').replace(/[^a-zA-Z0-9_-]+/g, '_')}.ics`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 5000);
            });

            const confirmBtn = document.createElement('button');
            confirmBtn.type = 'button';
            confirmBtn.className = 'med-drawer-btn med-drawer-btn--confirm';
            confirmBtn.setAttribute('aria-label', `${med.name}: ${say('Ayarları kaydet ve kapat', 'Save settings and close')}`);
            confirmBtn.title = say('Kaydet ve kapat', 'Save and close');
            confirmBtn.innerHTML = '<i class="ph-bold ph-check" aria-hidden="true"></i>';
            confirmBtn.addEventListener('click', e => {
                e.stopPropagation();
                const chosenTiming = timingSelect.value;
                const chosenTarget = (chosenTiming === 'once_daily') ? 1 : (chosenTiming === 'as_needed' ? 0 : Number(targetSelect.value));
                drawerDraftByKey.delete(drawerId);
                openControlDrawerKey = null;
                const changed = chosenTiming !== initialTiming || (chosenTiming !== 'once_daily' && chosenTarget !== initialTarget) || (chosenTiming === 'once_daily' && med.usageTiming !== 'once_daily');
                if (changed) {
                    updateMedTiming(med.name, chosenTiming, chosenTarget);
                } else {
                    refreshAll();
                }
            });

            actionsRow.append(undoBtn, editBtn, delBtn, bellBtn, icsBtn, confirmBtn);
            drawer.append(timingRow, actionsRow);
            window.GLKTransition?.enter(drawer);
            item.appendChild(drawer);
        }

        return item;
    }
    function buildMealSaveReminderBanner(userMeds) {
        if (!pendingMealSavePromptKeys.length) return null;
        const medsToPrompt = pendingMealSavePromptKeys
            .map(k => userMeds.find(m => normalizeMedName(m.name) === k))
            .filter(m => {
                if (!m) return false;
                const st = getBadgeState(m, 'nutrition');
                return st.target === 0 || st.taken < st.target;
            });
        if (!medsToPrompt.length) {
            pendingMealSavePromptKeys = [];
            return null;
        }
        const banner = document.createElement('div');
        banner.id = 'mealMedReminderBanner';
        banner.className = 'meal-med-reminder-banner';
        banner.setAttribute('role', 'alert');

        const head = document.createElement('div');
        head.className = 'meal-med-reminder-head';
        head.innerHTML = `
            <span class="meal-med-reminder-msg">
                <i class="ph-bold ph-bell-ringing" aria-hidden="true"></i>
                <span>${escapeMedicationText(say('Öğüne bağlı ilacını içtiysen tek dokunuşla işaretle:', 'If you took your meal medicine, tap to mark it:'))}</span>
            </span>
        `;
        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'meal-med-reminder-close';
        closeBtn.setAttribute('aria-label', say('Hatırlatmayı kapat', 'Dismiss reminder'));
        closeBtn.textContent = say('Kapat', 'Dismiss');
        closeBtn.addEventListener('click', dismissMealSaveMedReminder);
        head.appendChild(closeBtn);

        const list = document.createElement('div');
        list.className = 'meal-med-reminder-actions';
        medsToPrompt.forEach(med => {
            const st = getBadgeState(med, 'nutrition');
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'meal-med-reminder-chip';
            chip.dataset.medName = med.name;
            chip.innerHTML = `
                <i class="ph-fill ph-pill" aria-hidden="true"></i>
                <span class="meal-med-reminder-chip-name">${escapeMedicationText(formatMedFullTitle(med))}</span>
                <span class="meal-med-reminder-chip-count">${escapeMedicationText(st.label)}</span>
            `;
            chip.addEventListener('click', () => recordTake(med.name, { context: 'nutrition' }));
            list.appendChild(chip);
        });

        banner.append(head, list);
        return banner;
    }

    return {
        isMealScopedMed,
        isSingleDoseMed,
        formatMedFullTitle,
        getTodayDateStr,
        getMedScheduledTimes,
        isScheduledToday,
        getTimedDueInfo,
        getDueTimedMeds,
        getNextTimedMedTimestamp,
        getUnmarkedMealMedsForCurrentSlot,
        showMealSaveMedReminder,
        dismissMealSaveMedReminder,
        buildMealSaveReminderBanner,
        getTargetCount,
        getTodayIntakes,
        getBadgeState,
        shouldShowInContext,
        sortForContext,
        timingShortTag,
        updateMedTiming,
        recordTake,
        undoLastTake,
        toggleCard,
        advanceMealSlot,
        createUnifiedCard,
        refreshAll,
        showUndoToast
    };
})();
window.CentralMedTracker = CentralMedTracker;

function updateMedicationSaveLabels() {
    for (const id of ['glucoseMedicationSave', 'pressureMedicationSave', 'symptomMedicationSave']) {
        const el = document.getElementById(id);
        if (el) el.hidden = true;
    }
}

function syncMeasurementMedicationAction(container, scope, hasMeds) {
    const id = scope === 'glucose' ? 'glucoseMedicationSave' : 'pressureMedicationSave';
    const existing = document.getElementById(id);
    if (existing) existing.remove();
}

function renderGlucoseEntryMeds() {
    const container = document.getElementById('glucoseMedsContainer');
    const section = document.getElementById('glucoseMedsSection');
    if (!container) return;
    container.innerHTML = '';
    const profile = DataManager.getProfile();
    const diabetesMeds = CentralMedTracker.sortForContext(
        (profile.medications || []).filter(m => CentralMedTracker.shouldShowInContext(m, 'glucose')),
        'glucose'
    );
    syncMeasurementMedicationAction(container, 'glucose', false);
    if (diabetesMeds.length === 0) {
        container.classList.add('hidden');
        if (section) section.classList.add('hidden');
        return;
    }
    if (section) section.classList.remove('hidden');
    container.classList.remove('hidden');
    container.className = 'med-unified-list mt-2 pt-2';
    let takenTotal = 0, targetTotal = 0;
    diabetesMeds.forEach(m => {
        const st = CentralMedTracker.getBadgeState(m, 'glucose');
        takenTotal += st.taken;
        targetTotal += st.target;
        container.appendChild(CentralMedTracker.createUnifiedCard(m, 'glucose', 'glucose-med-card'));
    });
    const summaryLabel = document.querySelector('#glucoseMedsDetails > summary > span');
    if (summaryLabel) {
        const en = window.GLKOAITestLanguage?.currentLang === 'en';
        const baseTr = 'İLAÇLARIM';
        const baseEn = 'MY MEDICINES';
        const suffix = targetTotal > 0 ? ` (${takenTotal}/${targetTotal})` : (takenTotal > 0 ? ` (${takenTotal})` : '');
        summaryLabel.dataset.testTr = baseTr + suffix;
        summaryLabel.dataset.testEn = baseEn + suffix;
        summaryLabel.textContent = (en ? baseEn : baseTr) + suffix;
    }
}

function renderBpEntryMeds() {
    const container = document.getElementById('bpMedsContainer');
    const section = document.getElementById('bpMedsSection');
    if (!container) return;
    container.innerHTML = '';
    const profile = DataManager.getProfile();
    const bpMeds = CentralMedTracker.sortForContext(
        (profile.medications || []).filter(m => CentralMedTracker.shouldShowInContext(m, 'pressure')),
        'pressure'
    );
    syncMeasurementMedicationAction(container, 'pressure', false);
    if (bpMeds.length === 0) {
        container.classList.add('hidden');
        if (section) section.classList.add('hidden');
        return;
    }
    if (section) section.classList.remove('hidden');
    container.classList.remove('hidden');
    container.className = 'med-unified-list mt-2 pt-2';
    let takenTotal = 0, targetTotal = 0;
    bpMeds.forEach(m => {
        const st = CentralMedTracker.getBadgeState(m, 'pressure');
        takenTotal += st.taken;
        targetTotal += st.target;
        container.appendChild(CentralMedTracker.createUnifiedCard(m, 'pressure', 'bp-med-card'));
    });
    const summaryLabel = document.querySelector('#bpMedsDetails > summary > span');
    if (summaryLabel) {
        const en = window.GLKOAITestLanguage?.currentLang === 'en';
        const baseTr = 'İLAÇLARIM';
        const baseEn = 'MY MEDICINES';
        const suffix = targetTotal > 0 ? ` (${takenTotal}/${targetTotal})` : (takenTotal > 0 ? ` (${takenTotal})` : '');
        summaryLabel.dataset.testTr = baseTr + suffix;
        summaryLabel.dataset.testEn = baseEn + suffix;
        summaryLabel.textContent = (en ? baseEn : baseTr) + suffix;
    }
}

function showNutritionMedicationHint() {
    // Handled contextually via CentralMedTracker meal-save reminder only when meal-linked med is unmarked
}

function renderNutritionMeds() {
    const container = document.getElementById('nutritionMedsContainer');
    const section = document.getElementById('nutritionMedsSection');
    if (!container) return;
    container.innerHTML = '';
    const profile = DataManager.getProfile();
    const userMeds = CentralMedTracker.sortForContext(
        (profile.medications || []).filter(m => CentralMedTracker.shouldShowInContext(m, 'nutrition')),
        'nutrition'
    );
    syncNutritionMedicationSaveVisibility();
    if (userMeds.length === 0) {
        container.classList.add('hidden');
        if (section) section.classList.add('hidden');
        return;
    }
    if (section) section.classList.remove('hidden');
    container.classList.remove('hidden');
    container.className = 'med-unified-list nutrition-meds-list mt-2 pt-2';

    const reminderBanner = CentralMedTracker.buildMealSaveReminderBanner(userMeds);
    if (reminderBanner) container.appendChild(reminderBanner);

    let takenTotal = 0, targetTotal = 0;
    userMeds.forEach(med => {
        const st = CentralMedTracker.getBadgeState(med, 'nutrition');
        takenTotal += st.taken;
        targetTotal += st.target;
        container.appendChild(CentralMedTracker.createUnifiedCard(med, 'nutrition', 'nutrition-med-card'));
    });
    const summaryLabel = document.querySelector('#nutritionMedsDetails > summary > span');
    if (summaryLabel) {
        const en = window.GLKOAITestLanguage?.currentLang === 'en';
        const baseTr = 'ÖĞÜN İLAÇLARI';
        const baseEn = 'MEAL MEDICINES';
        const suffix = targetTotal > 0 ? ` (${takenTotal}/${targetTotal})` : (takenTotal > 0 ? ` (${takenTotal})` : '');
        summaryLabel.dataset.testTr = baseTr + suffix;
        summaryLabel.dataset.testEn = baseEn + suffix;
        summaryLabel.textContent = (en ? baseEn : baseTr) + suffix;
    }
}

function renderActivityMeds() {
    const container = document.getElementById('activityMedsContainer');
    const section = document.getElementById('activityMedsSection');
    if (!container) return;
    container.innerHTML = '';
    const profile = DataManager.getProfile();
    const actMeds = CentralMedTracker.sortForContext(
        (profile.medications || []).filter(m => CentralMedTracker.shouldShowInContext(m, 'activity')),
        'activity'
    );
    if (actMeds.length === 0) {
        container.classList.add('hidden');
        if (section) section.classList.add('hidden');
        return;
    }
    if (section) section.classList.remove('hidden');
    container.classList.remove('hidden');
    container.className = 'med-unified-list mt-2 pt-2';
    let takenTotal = 0, targetTotal = 0;
    actMeds.forEach(med => {
        const st = CentralMedTracker.getBadgeState(med, 'activity');
        takenTotal += st.taken;
        targetTotal += st.target;
        container.appendChild(CentralMedTracker.createUnifiedCard(med, 'activity', 'activity-med-card'));
    });
    const summaryLabel = document.querySelector('#activityMedsDetails > summary > span');
    if (summaryLabel) {
        const en = window.GLKOAITestLanguage?.currentLang === 'en';
        const baseTr = 'AKTİVİTE TAKVİYELERİ';
        const baseEn = 'ACTIVITY SUPPLEMENTS';
        const suffix = targetTotal > 0 ? ` (${takenTotal}/${targetTotal})` : (takenTotal > 0 ? ` (${takenTotal})` : '');
        summaryLabel.dataset.testTr = baseTr + suffix;
        summaryLabel.dataset.testEn = baseEn + suffix;
        summaryLabel.textContent = (en ? baseEn : baseTr) + suffix;
    }
}

window.openPrivacyModal = function openPrivacyModal() {
    const trigger = document.getElementById('btnOpenPrivacy');
    if (window.MenuNavStack?.isMainMenuOpen()) {
        window.MenuNavStack.enterFromMenu('privacyDialog', trigger);
    } else {
        const menu = document.getElementById('mainMenuOverlay');
        if (menu) menu.style.display = 'none';
    }
    const dialog = document.getElementById('privacyDialog');
    if (!dialog) return;
    if (!dialog.dataset.menuNavBound) {
        dialog.dataset.menuNavBound = '1';
        dialog.addEventListener('close', () => {
            window.MenuNavStack?.returnFromChild('privacyDialog');
        });
        dialog.addEventListener('click', (e) => {
            if (e.target === dialog) dialog.close();
        });
    }
    const isEn = window.GLKOAITestLanguage?.currentLang === 'en';
    const trBlock = dialog.querySelector('.privacy-lang-tr');
    const enBlock = dialog.querySelector('.privacy-lang-en');
    if (trBlock) trBlock.hidden = isEn;
    if (enBlock) enBlock.hidden = !isEn;
    const title = document.getElementById('privacyDialogTitle');
    if (title) {
        const span = title.querySelector('span');
        if (span) span.textContent = isEn ? 'Use and Privacy' : 'Kullanım ve Gizlilik';
        else title.textContent = isEn ? 'Use and Privacy' : 'Kullanım ve Gizlilik';
    }
    if (!dialog.open) dialog.showModal();
};

function renderSymptomMeds() {
    const container = document.getElementById('symptomMedsContainer');
    const section = document.getElementById('symptomMedsSection');
    if (!container || !section) return;
    const meds = CentralMedTracker.sortForContext(
        (DataManager.getProfile()?.medications || []).filter(m => CentralMedTracker.shouldShowInContext(m, 'symptom')),
        'symptom'
    );
    section.classList.toggle('hidden', meds.length === 0);
    container.classList.toggle('hidden', meds.length === 0);
    container.replaceChildren();
    container.className = 'med-unified-list mt-2 pt-2';
    meds.forEach(med => container.appendChild(CentralMedTracker.createUnifiedCard(med, 'symptom', 'symptom-med-card')));
    updateMedicationSaveLabels();
}

function renderProfileMeds() {
    const listDiv = document.getElementById('profileMedsList');
    if (!listDiv) return;
    
    listDiv.innerHTML = '';
    const profile = DataManager.getProfile();
    const meds = (profile.medications || []).filter(m => m.isDiabetesMed === true);
    
    if (meds.length === 0) {
        const isEn = window.GLKOAITestLanguage?.currentLang === 'en';
        listDiv.innerHTML = `<div class="text-[10px] text-slate-600 italic py-2">${isEn ? 'No medications added yet.' : 'Henüz ilaç eklenmemiş.'}</div>`;
        return;
    }
    
    meds.forEach((m) => {
        const color = m.color || getMedColor(m.name);
        const div = document.createElement('div');
        div.className = 'flex items-center justify-between bg-slate-800/40 p-2 rounded-xl border border-slate-700/50 group hover:border-emerald-500/30 transition-all';
        
        const infoDiv = document.createElement('div');
        infoDiv.className = 'flex items-center gap-3';
        infoDiv.innerHTML = `
            <div class="w-1.5 h-6 rounded-full" style="background-color: ${color}; box-shadow: 0 0 8px ${color}40"></div>
            <div class="flex flex-col leading-tight">
                <span class="text-[11px] font-bold text-white">${escapeMedicationText(m.name)}</span>
                ${formatMedicationStrength(m) ? `<span class="text-[9px] text-slate-500 font-medium">${escapeMedicationText(formatMedicationStrength(m))}</span>` : ''}
            </div>
        `;
        
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'flex items-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity';
        
        const editBtn = document.createElement('button');
        editBtn.className = 'p-1 text-blue-400 hover:bg-blue-400/10 rounded-lg transition';
        editBtn.innerHTML = '<i class="ph-fill ph-pencil-simple text-sm"></i>';
        editBtn.onclick = () => openMedModal(m);
        
        const delBtn = document.createElement('button');
        delBtn.className = 'p-1 text-red-400 hover:bg-red-400/10 rounded-lg transition';
        delBtn.innerHTML = '<i class="ph-fill ph-trash text-sm"></i>';
        delBtn.onclick = () => { editingMedName = m.name; deleteMed(); };
        
        actionsDiv.appendChild(editBtn);
        actionsDiv.appendChild(delBtn);
        div.appendChild(infoDiv);
        div.appendChild(actionsDiv);
        listDiv.appendChild(div);
    });
}

function renderProfileBpMeds() {
    const listDiv = document.getElementById('profileBpMedsList');
    if (!listDiv) return;
    
    listDiv.innerHTML = '';
    const profile = DataManager.getProfile();
    const meds = (profile.medications || []).filter(m => m.isBpMed === true);
    
    if (meds.length === 0) {
        const isEn = window.GLKOAITestLanguage?.currentLang === 'en';
        listDiv.innerHTML = `<div class="text-[10px] text-slate-600 italic py-2">${isEn ? 'No medications added yet.' : 'Henüz ilaç eklenmemiş.'}</div>`;
        return;
    }
    
    meds.forEach((m) => {
        const color = m.color || getMedColor(m.name);
        const div = document.createElement('div');
        div.className = 'flex items-center justify-between bg-slate-800/40 p-2 rounded-xl border border-slate-700/50 group hover:border-emerald-500/30 transition-all';
        
        const infoDiv = document.createElement('div');
        infoDiv.className = 'flex items-center gap-3';
        infoDiv.innerHTML = `
            <div class="w-1.5 h-6 rounded-full" style="background-color: ${color}; box-shadow: 0 0 8px ${color}40"></div>
            <div class="flex flex-col leading-tight">
                <span class="text-[11px] font-bold text-white">${escapeMedicationText(m.name)}</span>
                ${formatMedicationStrength(m) ? `<span class="text-[9px] text-slate-500 font-medium">${escapeMedicationText(formatMedicationStrength(m))}</span>` : ''}
            </div>
        `;
        
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'flex items-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity';
        
        const editBtn = document.createElement('button');
        editBtn.className = 'p-1 text-blue-400 hover:bg-blue-400/10 rounded-lg transition';
        editBtn.innerHTML = '<i class="ph-fill ph-pencil-simple text-sm"></i>';
        editBtn.onclick = () => openMedModal(m);
        
        const delBtn = document.createElement('button');
        delBtn.className = 'p-1 text-red-400 hover:bg-red-400/10 rounded-lg transition';
        delBtn.innerHTML = '<i class="ph-fill ph-trash text-sm"></i>';
        delBtn.onclick = () => { editingMedName = m.name; deleteMed(); };
        
        actionsDiv.appendChild(editBtn);
        actionsDiv.appendChild(delBtn);
        div.appendChild(infoDiv);
        div.appendChild(actionsDiv);
        listDiv.appendChild(div);
    });
}

function renderProfileAnticoagulantMeds() {
    const listDiv = document.getElementById('profileAnticoagulantMedsList');
    if (!listDiv) return;
    
    listDiv.innerHTML = '';
    const profile = DataManager.getProfile();
    const meds = (profile.medications || []).filter(m => m.isAnticoagulantMed === true);
    
    if (meds.length === 0) {
        const isEn = window.GLKOAITestLanguage?.currentLang === 'en';
        listDiv.innerHTML = `<div class="text-[10px] text-slate-600 italic py-2">${isEn ? 'No medications added yet.' : 'Henüz ilaç eklenmemiş.'}</div>`;
        return;
    }
    
    meds.forEach((m) => {
        const color = m.color || getMedColor(m.name);
        const div = document.createElement('div');
        div.className = 'flex items-center justify-between bg-slate-800/40 p-2 rounded-xl border border-slate-700/50 group hover:border-emerald-500/30 transition-all';
        
        const infoDiv = document.createElement('div');
        infoDiv.className = 'flex items-center gap-3';
        infoDiv.innerHTML = `
            <div class="w-1.5 h-6 rounded-full" style="background-color: ${color}; box-shadow: 0 0 8px ${color}40"></div>
            <div class="flex flex-col leading-tight">
                <span class="text-[11px] font-bold text-white">${escapeMedicationText(m.name)}</span>
                ${formatMedicationStrength(m) ? `<span class="text-[9px] text-slate-500 font-medium">${escapeMedicationText(formatMedicationStrength(m))}</span>` : ''}
            </div>
        `;
        
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'flex items-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity';
        
        const editBtn = document.createElement('button');
        editBtn.className = 'p-1 text-blue-400 hover:bg-blue-400/10 rounded-lg transition';
        editBtn.innerHTML = '<i class="ph-fill ph-pencil-simple text-sm"></i>';
        editBtn.onclick = () => openMedModal(m);
        
        const delBtn = document.createElement('button');
        delBtn.className = 'p-1 text-red-400 hover:bg-red-400/10 rounded-lg transition';
        delBtn.innerHTML = '<i class="ph-fill ph-trash text-sm"></i>';
        delBtn.onclick = () => { editingMedName = m.name; deleteMed(); };
        
        actionsDiv.appendChild(editBtn);
        actionsDiv.appendChild(delBtn);
        div.appendChild(infoDiv);
        div.appendChild(actionsDiv);
        listDiv.appendChild(div);
    });
}

function renderProfileOtherMeds() {
    const listDiv = document.getElementById('profileOtherMedsList');
    if (!listDiv) return;
    
    listDiv.innerHTML = '';
    const profile = DataManager.getProfile();
    // Diğer ilaçlar VEYA sınıflandırılmamış ilaçlar (kategorisi olmayanlar burada görünsün)
    const meds = (profile.medications || []).filter(m => m.isOtherMed === true || (!m.isDiabetesMed && !m.isBpMed && !m.isAnticoagulantMed));
    
    if (meds.length === 0) {
        const isEn = window.GLKOAITestLanguage?.currentLang === 'en';
        listDiv.innerHTML = `<div class="text-[10px] text-slate-600 italic py-2">${isEn ? 'No medications added yet.' : 'Henüz ilaç eklenmemiş.'}</div>`;
        return;
    }
    
    meds.forEach((m) => {
        const color = m.color || getMedColor(m.name);
        const div = document.createElement('div');
        div.className = 'flex items-center justify-between bg-slate-800/40 p-2 rounded-xl border border-slate-700/50 group hover:border-yellow-500/30 transition-all';
        
        const infoDiv = document.createElement('div');
        infoDiv.className = 'flex items-center gap-3';
        infoDiv.innerHTML = `
            <div class="w-1.5 h-6 rounded-full" style="background-color: ${color}; box-shadow: 0 0 8px ${color}40"></div>
            <div class="flex flex-col leading-tight">
                <span class="text-[11px] font-bold text-white">${escapeMedicationText(m.name)}</span>
                ${formatMedicationStrength(m) ? `<span class="text-[9px] text-slate-500 font-medium">${escapeMedicationText(formatMedicationStrength(m))}</span>` : ''}
            </div>
        `;
        
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'flex items-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity';
        
        const editBtn = document.createElement('button');
        editBtn.className = 'p-1 text-blue-400 hover:bg-blue-400/10 rounded-lg transition';
        editBtn.innerHTML = '<i class="ph-fill ph-pencil-simple text-sm"></i>';
        editBtn.onclick = () => openMedModal(m);
        
        const delBtn = document.createElement('button');
        delBtn.className = 'p-1 text-red-400 hover:bg-red-400/10 rounded-lg transition';
        delBtn.onclick = () => { editingMedName = m.name; deleteMed(); };
        delBtn.innerHTML = '<i class="ph-fill ph-trash text-sm"></i>';
        
        actionsDiv.appendChild(editBtn);
        actionsDiv.appendChild(delBtn);
        div.appendChild(infoDiv);
        div.appendChild(actionsDiv);
        listDiv.appendChild(div);
    });
}

function setCalendarAlarm() {
    const now = new Date();
    const startTime = new Date(now.getTime() + 2 * 60 * 60 * 1000); 
    const endTime = new Date(startTime.getTime() + 15 * 60 * 1000);
    const toISO = (d) => d.toISOString().replace(/[-:.]/g, ''); 
    const event = { title: 'Kan Şekeri Kontrolü', description: 'Yemekten 2 saat sonraki tokluk kan şekerinizi ölçmeyi unutmayın.', start: toISO(startTime), end: toISO(endTime) };
    const googleCalendarUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${event.start}/${event.end}&details=${encodeURIComponent(event.description)}`;
    window.open(googleCalendarUrl, '_blank');
    showToast('Takvim etkinliği oluşturuluyor...', 'success');
}

function confirmResetFoodLibrary(evt) {
    if (evt && typeof evt.stopPropagation === 'function') evt.stopPropagation();
    const english = window.GLKOAITestLanguage?.currentLang === 'en';
    UIEnhancer.showConfirm(
        english ? 'All food lists and personal foods will be removed from view. Past records will be kept. Continue?' : 'Tüm gıda listeleri ve kişisel yiyecekler görünümden kaldırılacak. Geçmiş kayıtlar korunacak. Devam edilsin mi?',
        () => resetFoodLibrary(),
        english ? 'Clear food list' : 'Yemek listesini temizle',
        english ? 'Clear' : 'Temizle',
        'bg-red-600'
    );
}

function resetFoodLibrary() {
    const english = window.GLKOAITestLanguage?.currentLang === 'en';
    const archived = FoodLibraryManager.library.map(item => ({ ...item, foodListArchived: true }));
    const keys = ['customFoodLibrary', 'foodListSelection', 'foodListActive', 'customCuisineLists'];
    const previous = keys.map(key => localStorage.getItem(key));
    try {
        localStorage.setItem('customFoodLibrary', JSON.stringify(archived));
        localStorage.setItem('foodListSelection', '[]');
        localStorage.setItem('customCuisineLists', '[]');
        localStorage.setItem('foodListActive', JSON.stringify(['__manual__']));
    } catch (_) {
        keys.forEach((key, index) => { try { if (previous[index] === null) localStorage.removeItem(key); else localStorage.setItem(key, previous[index]); } catch (_) {} });
        showToast(english ? 'Could not clear the list.' : 'Liste temizlenemedi.', 'error');
        return;
    }
    FoodLibraryManager.library = archived;
    FoodLibraryManager.selectedFoods = {};
    FoodLibraryManager.editingItem = null;
    FoodLibraryManager.renderGrid();
    if (typeof FoodLists !== 'undefined') FoodLists.renderManager();
    const importArea = document.getElementById('jsonImportArea');
    if (importArea) importArea.value = '';
    showToast(english ? 'Food list cleared.' : 'Yemek listesi temizlendi.', 'success');
}

// ==========================================
// 11. YENİ MODÜL: TAKİP ASİSTANI YÖNETİCİSİ (AKILLI KARTLAR)
// ==========================================
const AssistantManager = {
    data: [],
    editingAlarmId: null,
    activeTimeEditId: null,
    activeTimeOriginalTime: null,
    
    // Gün Tanımları (Pazartesi'den Pazar'a)
    dayMap: [
        { label: 'Pzt', val: 1, ics: 'MO' },
        { label: 'Sal', val: 2, ics: 'TU' },
        { label: 'Çar', val: 3, ics: 'WE' },
        { label: 'Per', val: 4, ics: 'TH' },
        { label: 'Cum', val: 5, ics: 'FR' },
        { label: 'Cmt', val: 6, ics: 'SA' },
        { label: 'Paz', val: 0, ics: 'SU' }
    ],

    init() {
        const storedRaw = localStorage.getItem('assistantData');
        if (storedRaw) {
            this.data = safeParseStorage('assistantData', []);
            // Eski verilerde 'days' yoksa varsayılan olarak her günü ekle
            this.data.forEach(item => {
                if (item.type === 'alarm' && !item.days) {
                    item.days = [0, 1, 2, 3, 4, 5, 6]; 
                }
            });
        } else { 
            this.data = [];
            this.save(); 
        }
        this.render();
    },
    save() { localStorage.setItem('assistantData', JSON.stringify(this.data)); },
    toggleAlarmEditor(id) { this.editingAlarmId = this.editingAlarmId === id ? null : id; this.render(); },
    beginTimeEdit(id) {
        this.activeTimeEditId = id;
        const item = this.data.find(x => x.id === id);
        this.activeTimeOriginalTime = item ? item.time : null;
    },
    handleTimeKey(id, event, inputEl) {
        if (event.key === 'Enter') {
            event.preventDefault();
            if (inputEl && typeof inputEl.blur === 'function') inputEl.blur();
        }
    },
    finalizeTimeEdit(id, value) {
        const item = this.data.find(x => x.id === id);
        const originalTime = this.activeTimeOriginalTime ?? (item ? item.time : null);
        this.activeTimeEditId = null;
        this.activeTimeOriginalTime = null;
        if (!item) return;

        const isValid = typeof value === 'string' && /^\d{2}:\d{2}$/.test(value);
        const finalValue = isValid ? value : originalTime;

        if (!finalValue) {
            this.render();
            return;
        }

        const dataNeedsUpdate = item.time !== finalValue;
        if (dataNeedsUpdate) {
            item.time = finalValue;
        }

        const timeChanged = originalTime !== finalValue;

        if (!timeChanged) {
            if (dataNeedsUpdate) this.save();
            if (!isValid) this.render();
            return;
        }

        this.rescheduleAlarm(item, true);
    },
    rescheduleAlarm(item, notify = true) {
        if (!item) return;
        item.nextOccurrenceAt = nextRecurringOccurrence(item, Date.now());
        const previousIndex = this.data.findIndex(x => x.id === item.id);
        this.data = this.data.filter(x => x.id !== item.id);
        const insertPosition = this.findAlarmPosition(item.time);
        this.data.splice(insertPosition, 0, item);
        this.save();
        this.render();
        schedulePostMealReminder();
        if (notify) {
            showToast(`Alarm ${item.time} saatine taşındı`, 'info');
        }
    },
    // YENİ: Alarmları zaman sırasına göre sıralayan fonksiyon
    sortAlarms() {
        // Note'ları başta tut, alarmları zaman sırasına göre sırala
        const insights = this.data.filter(item => item.type === 'insight');
        const notes = this.data.filter(item => item.type === 'note').sort((a, b) => (Number(b.createdAt) || Number(b.id) || 0) - (Number(a.createdAt) || Number(a.id) || 0));
        const alarms = this.data.filter(item => item.type === 'alarm');
        
        // Alarmları zaman sırasına göre sırala (00:00 - 23:59)
        alarms.sort((a, b) => {
            const timeA = a.time.split(':').map(Number);
            const timeB = b.time.split(':').map(Number);
            
            if (timeA[0] !== timeB[0]) {
                return timeA[0] - timeB[0]; // Saatlere göre
            }
            return timeA[1] - timeB[1]; // Dakikalara göre
        });
        
        // Insight + Note'lar + sıralı alarmlar
        this.data = [...insights, ...notes, ...this.data.filter(item => !['insight', 'note', 'alarm'].includes(item.type)), ...alarms];
        this.save();
    },
    
    // YENİ: Alarm için doğru pozisyonu bulan fonksiyon
    findAlarmPosition(newTime) {
        const alarms = this.data.filter(item => item.type === 'alarm');
        const notesCount = this.data.filter(item => item.type === 'note').length;
        
        // Eğer alarm yoksa, note'lardan sonraki ilk pozisyon
        if (alarms.length === 0) return notesCount;
        
        // Yeni alarmın zamanını sayıya çevir
        const [newHour, newMinute] = newTime.split(':').map(Number);
        const newTimeInMinutes = newHour * 60 + newMinute;
        
        // Mevcut alarmları kontrol et
        for (let i = 0; i < alarms.length; i++) {
            const [hour, minute] = alarms[i].time.split(':').map(Number);
            const timeInMinutes = hour * 60 + minute;
            
            // Eğer yeni alarm daha erkense, bu pozisyona ekle
            if (newTimeInMinutes < timeInMinutes) {
                return notesCount + i;
            }
        }
        
        // En sona ekle
        return notesCount + alarms.length;
    },
    
    // Alarm kartı ekle (otomatik sıralamalı)
    createReminderFromForm(form) {
        if (document.getElementById('reminderScheduleType')?.value === 'repeat') return this.createRecurringReminder(form);
        const english = window.GLKOAITestLanguage?.currentLang === 'en';
        const label = document.getElementById('recurringReminderName')?.value.trim() || '';
        const input = document.getElementById('singleReminderDate');
        const dueAt = input?.value ? new Date(input.value).getTime() : NaN;
        if (!label || !Number.isFinite(dueAt) || dueAt <= Date.now()) {
            showToast(english ? 'Enter a name and a future date and time.' : 'Ad ve gelecekte bir tarih ve saat girin.', 'warn'); return;
        }
        let id = Date.now(); while (this.data.some(item => item.id === id)) id++;
        const previous = this.data.slice();
        this.data.push({ id, type: 'one_time', label, dueAt, dismissed: false });
        try { this.save(); } catch (_) { this.data = previous; showToast(english ? 'Could not save reminder.' : 'Hatırlatma kaydedilemedi.', 'error'); return; }
        form.reset(); document.getElementById('reminderScheduleType').value = 'once'; updateReminderFormType();
        const panel = document.getElementById('recurringReminderCreate'); if (panel) panel.open = false;
        this.render(); schedulePostMealReminder();
        showToast(english ? 'Reminder saved.' : 'Hatırlatma kaydedildi.', 'success');
    },
    createRecurringReminder(form) {
        const english = window.GLKOAITestLanguage?.currentLang === 'en';
        const nameInput = document.getElementById('recurringReminderName');
        const timeInput = document.getElementById('recurringReminderTime');
        const label = nameInput?.value.trim() || '';
        const time = timeInput?.value || '';
        const match = /^(\d{2}):(\d{2})$/.exec(time);
        const days = Array.from(form.querySelectorAll('input[name="reminderDay"]:checked')).map(input => Number(input.value)).filter(day => Number.isInteger(day) && day >= 0 && day <= 6);
        if (!label || !match || Number(match[1]) > 23 || Number(match[2]) > 59 || !days.length) {
            showToast(english ? 'Enter a name, time, and at least one day.' : 'Ad, saat ve en az bir gün seçin.', 'warn');
            return;
        }
        let id = Date.now(); while (this.data.some(item => item.id === id)) id++;
        const previous = this.data.slice();
        this.data.push({ id, type: 'alarm', time, label, active: true, days: Array.from(new Set(days)) });
        try { this.save(); }
        catch (_) { this.data = previous; showToast(english ? 'Could not save reminder.' : 'Hatırlatma kaydedilemedi.', 'error'); return; }
        form.reset(); document.getElementById('reminderScheduleType').value = 'once'; updateReminderFormType();
        const panel = document.getElementById('recurringReminderCreate'); if (panel) panel.open = false;
        try { this.render(); } catch (error) { console.error('Reminder saved but view refresh failed:', error); }
        schedulePostMealReminder();
        showToast(english ? 'Reminder saved.' : 'Hatırlatma kaydedildi.', 'success');
    },
    addAlarmCard() { 
        const now = new Date();
        const defaultTime = now.getHours().toString().padStart(2, '0') + ':' + 
                           now.getMinutes().toString().padStart(2, '0');
        
        const newAlarm = { 
            id: Date.now(), 
            type: 'alarm', 
            time: defaultTime, 
            label: 'Yeni Hatırlatma', 
            active: true,
            days: [0, 1, 2, 3, 4, 5, 6] // Varsayılan: Her gün
        };
        
        // Doğru pozisyonu bul
        const insertPosition = this.findAlarmPosition(defaultTime);
        
        // Dizideki doğru pozisyona ekle
        this.data.splice(insertPosition, 0, newAlarm);
        
        this.save(); 
        this.render();
        
        // Kullanıcıya bildirim göster
        showToast(`Alarm ${defaultTime} saatine eklendi`, 'success');
    },
    
    // Note (hedef) kartı ekle
    addNoteCard() { openNoteEditor(); },

    // YENİ: Gün Tıklama İşlevi
    toggleDay(alarmId, dayVal) {
        const item = this.data.find(i => i.id === alarmId);
        if (item && item.type === 'alarm') {
            if (!item.days) item.days = [];
            
            if (item.days.includes(dayVal)) {
                // Varsa çıkar (Eğer son kalan günse çıkarma, en az 1 gün seçili olmalı)
                if (item.days.length > 1) {
                    item.days = item.days.filter(d => d !== dayVal);
                } else {
                    showToast('En az bir gün seçili olmalıdır.', 'warn');
                    return;
                }
            } else {
                // Yoksa ekle
                item.days.push(dayVal);
            }
            item.nextOccurrenceAt = nextRecurringOccurrence(item, Date.now());
            this.save();
            this.render();
            schedulePostMealReminder();
        }
    },

    generateInsight() {
        const todayStr = new Date().toLocaleDateString('tr-TR');
        const allData = DataManager.getAll();
        
        // Şeker ve Tansiyon verilerini ayır
        const todayGluc = allData.filter(d => d.dateStr === todayStr && d.val && (!d.type || (d.type !== 'pressure' && d.type !== 'activity' && d.type !== 'nutrition_only')));
        const todayBp = allData.filter(d => d.dateStr === todayStr && d.type === 'pressure');
        
        this.data = this.data.filter(i => i.type !== 'insight');
        
        if (todayGluc.length === 0 && todayBp.length === 0) {
            this.save();
            this.render();
            return;
        }

        // --- 1. ŞEKER ANALİZİ ---
        if (todayGluc.length > 0) {
        const vals = todayGluc.map(d => d.val);
        const avg = Math.round(vals.reduce((a,b)=>a+b,0) / vals.length);
        
        const msg = `${vals.length} ölçüm: ${vals.join(', ')} mg/dL. Ortalama tekil değerleri gizleyebilir.`;
        const color = 'blue';
        const icon = 'ph-chart-line';

        const card = {
            id: 'auto-insight',
            type: 'insight',
            val: avg,
            text: msg,
            color: color,
            icon: icon,
            time: new Date().toTimeString().slice(0,5),
            unit: 'mg/dL',
            title: 'ŞEKER ANALİZİ'
        };
        
        this.data.unshift(card);
        }

        // --- 2. TANSİYON ANALİZİ ---
        if (todayBp.length > 0) {
            const sysVals = todayBp.map(d => parseInt(d.sys));
            const avgSys = Math.round(sysVals.reduce((a,b)=>a+b,0) / sysVals.length);
            
            const msg = `${todayBp.length} ölçüm: ${todayBp.map(d => `${d.sys}/${d.dia}`).join(', ')} mmHg.`;
            const color = 'blue';
            const icon = 'ph-heartbeat';

            this.data.unshift({
                id: 'auto-insight-bp',
                type: 'insight',
                val: avgSys,
                text: msg,
                color: color,
                icon: icon,
                time: new Date().toTimeString().slice(0,5),
                unit: 'mmHg',
                title: 'TANSİYON ANALİZİ'
            });
        }

        this.save();
        this.render();
    },

    // YENİ: Not yazarken render yapmadan sessizce kaydet (Focus kaybını önler)
    handleNoteInput(id, value, el) {
        const item = this.data.find(x => x.id === id);
        if (item) {
            item.text = value;
            this.save();
            // Karakter sayısını manuel güncelle
            const container = el.closest('.group');
            if (container) { const countEl = container.querySelector('.char-count'); if (countEl) countEl.textContent = value.length + localizedPlaceholder(' karakter', ' characters'); }
        }
    },

    deleteCard(id) { UIEnhancer.showConfirm('Bu kart silinsin mi?', () => { this.data = this.data.filter(x => x.id !== id); this.save(); this.render(); schedulePostMealReminder(); showToast('Kart silindi', 'success'); }); },
    updateCard(id, field, value) {
        const index = this.data.findIndex(x => x.id === id);
        if (index === -1) return;

        const item = this.data[index];
        if (item[field] === value) return;

        item[field] = value;
        if (item.type === 'alarm' && field === 'label') item.defaultCategoryLabel = false;

        if (item.type === 'alarm' && field === 'time') {
            if (this.activeTimeEditId === id) {
                this.save();
                return;
            }
            this.rescheduleAlarm(item);
            return;
        }

        this.save();
        if (item.type === 'alarm') schedulePostMealReminder();
    },
    render() {
        const container = document.getElementById('reminderCardsArea'); 
        if (!container) return; 
        container.innerHTML = '';
        const notesContainer = document.getElementById('notesCardsArea');
        const insightContainer = document.getElementById('analysisInsightCards');
        if (notesContainer) notesContainer.innerHTML = '';
        if (insightContainer) insightContainer.innerHTML = '';
        
        // Alarmları zaman sırasına göre sırala
        this.sortAlarms();
        
        this.data.forEach(item => {
            if (!['note', 'insight', 'alarm'].includes(item.type)) return;
            const div = document.createElement('div');
            const target = item.type === 'note' ? notesContainer : item.type === 'insight' ? insightContainer : container;
            if (!target) return;
            
            if(item.standardReminder&&window.StandardBodyReminders){div.innerHTML=window.StandardBodyReminders.card(item);target.appendChild(div);return;}
            if(item.type === 'insight') {
                const colorMap = {
                    'emerald': 'from-emerald-500/20 to-teal-500/20 border-emerald-500/30 text-emerald-400',
                    'orange': 'from-orange-500/20 to-amber-500/20 border-orange-500/30 text-orange-400',
                    'red': 'from-red-500/20 to-rose-500/20 border-red-500/30 text-red-400',
                    'amber': 'from-amber-500/20 to-yellow-500/20 border-amber-500/30 text-amber-400'
                };
                const theme = colorMap[item.color] || colorMap['emerald'];
                
                div.innerHTML = `
                    <div class="bg-gradient-to-br ${theme} rounded-xl border p-4 mb-3 relative overflow-hidden group animate-fade-in shadow-lg">
                        <div class="absolute top-0 right-0 p-3 opacity-10">
                            <i class="ph-fill ${item.icon} text-6xl"></i>
                        </div>
                        <div class="relative z-10">
                            <div class="flex justify-between items-start mb-2">
                                <div class="flex items-center gap-2">
                                    <div class="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center backdrop-blur-sm shadow-inner">
                                        <i class="ph-fill ${item.icon} text-lg"></i>
                                    </div>
                                    <div>
                                        <div class="text-[10px] font-black uppercase tracking-wider opacity-70">${window.GLKOAITestLanguage ? window.GLKOAITestLanguage.translate(item.title || 'GÜNLÜK ANALİZ') : (item.title || 'GÜNLÜK ANALİZ')}</div>
                                        <div class="text-xs font-bold opacity-90">${item.time}</div>
                                    </div>
                                </div>
                                <div class="text-2xl font-black tabular-nums drop-shadow-sm">${item.val}<span class="text-[10px] font-bold ml-1 opacity-60">${item.unit || 'mg/dL'}</span></div>
                            </div>
                            <p class="text-xs font-medium leading-relaxed opacity-90 pr-8">
                                ${window.GLKOAITestLanguage ? window.GLKOAITestLanguage.translate(item.text) : item.text}
                            </p>
                        </div>
                    </div>`;
            } else if(item.type === 'note') {
                const english = window.GLKOAITestLanguage?.currentLang === 'en';
                const created = Number(item.createdAt) || Number(item.id);
                const date = Number.isFinite(created) && created >= 946684800000 && created < 4102444800000 ? new Intl.DateTimeFormat(english ? 'en-GB' : 'tr-TR', {dateStyle:'medium', timeStyle:'short'}).format(new Date(created)) : (english ? 'Date unavailable' : 'Tarih bilinmiyor');
                const preview = item.text?.trim() || (english ? 'Empty note' : 'Boş not');
                const badge = item.notify ? (english ? ' · Reminder' : ' · Bildirim') : '';
                const reminderInfo = item.notify && validNoteTimestamp(item.notifyAt) ? `${new Intl.DateTimeFormat(english ? 'en-GB' : 'tr-TR', {dateStyle:'medium', timeStyle:'short'}).format(new Date(item.notifyAt))} · ${item.durationType === 'continuous' ? (english ? 'Continuous' : 'Sürekli') : `${Number(item.durationMinutes) || 0} ${english ? 'min' : 'dk'}`} · ${item.notificationDismissed ? (english ? 'Read' : 'Okundu') : (english ? 'Reminder on' : 'Bildirim açık')}` : (english ? 'Reminder off' : 'Bildirim kapalı');
                div.innerHTML = `<details class="note-saved-card"><summary><i class="ph-bold ph-notebook text-indigo-300" aria-hidden="true"></i><span class="note-saved-summary"><span class="note-saved-preview">${escapeHtml(preview)}</span><span class="note-saved-date">${escapeHtml(date + badge)}</span></span><i class="ph-bold ph-caret-down" aria-hidden="true"></i></summary><div class="note-saved-body"><p class="note-saved-text">${escapeHtml(item.text || '')}</p><p class="note-saved-date">${escapeHtml(reminderInfo)}</p><div class="note-saved-actions"><button type="button" class="note-edit" aria-label="${english ? 'Edit' : 'Düzenle'}"><i class="ph-bold ph-pencil" aria-hidden="true"></i></button><button type="button" class="note-delete" aria-label="${english ? 'Delete' : 'Sil'}"><i class="ph-bold ph-trash" aria-hidden="true"></i></button></div></div></details>`;
                div.querySelector('.note-edit').addEventListener('click', () => openNoteEditor(item.id));
                div.querySelector('.note-delete').addEventListener('click', () => this.deleteCard(item.id));
            } else {
                // === GÜNCELLENMİŞ ALARM KARTI (GÜN SEÇİMLİ) ===
                let daysHtml = '<div class="flex items-center justify-between mt-3 pt-2 border-t border-slate-700/30 gap-1">';
                this.dayMap.forEach(d => {
                    const isSelected = item.days && item.days.includes(d.val);
                    const btnClass = isSelected 
                        ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/40 border-violet-500' 
                        : 'bg-slate-900 text-slate-500 border-slate-700 hover:bg-slate-800';
                    daysHtml += `
                        <button onclick="AssistantManager.toggleDay(${item.id}, ${d.val})" 
                                class="flex-1 h-8 rounded-lg text-[9px] font-bold border transition-all ${btnClass}">
                            ${localizedPlaceholder(d.label, ({1:'Mon', 2:'Tue', 3:'Wed', 4:'Thu', 5:'Fri', 6:'Sat', 0:'Sun'})[d.val])}
                        </button>`;
                });
                daysHtml += '</div>';

                const defaultAlarmLabels = ['Yeni Hatırlatma', 'Sabah İlacı'];
                const alarmLabel = defaultAlarmLabels.includes(item.label) && window.GLKOAITestLanguage
                    ? window.GLKOAITestLanguage.translate(item.label) : reminderLabel(item);
                const dayNames = this.dayMap.every(day => item.days?.includes(day.val)) ? localizedPlaceholder('Her gün', 'Every day') : this.dayMap.filter(day => item.days?.includes(day.val)).map(day => localizedPlaceholder(day.label, ({1:'Mon', 2:'Tue', 3:'Wed', 4:'Thu', 5:'Fri', 6:'Sat', 0:'Sun'})[day.val])).join(', ');
                div.innerHTML = `
                    <div class="one-time-reminder" data-reminder-alarm-id="${escapeHtml(String(item.id))}" style="${reminderCategoryColor(item.category) ? `--reminder-color:${reminderCategoryColor(item.category)}` : ''}">
                        <div class="one-time-reminder-heading">
                            <span class="one-time-reminder-label">${escapeHtml(alarmLabel || '')}</span>
                            <button type="button" aria-label="Düzenle / Edit" onclick="AssistantManager.toggleAlarmEditor(${item.id})" class="one-time-reminder-action"><i class="ph-bold ph-pencil" aria-hidden="true"></i></button>
                            <button type="button" aria-label="Sil / Delete" onclick="AssistantManager.deleteCard(${item.id})" class="one-time-reminder-action"><i class="ph-bold ph-trash" aria-hidden="true"></i></button>
                        </div>
                        <p class="one-time-reminder-date">${escapeHtml(item.time || '')} · ${escapeHtml(dayNames)}</p>
                        <span class="reminder-overdue-count home-reminder-overdue-label" hidden></span>
                        <div class="one-time-reminder-editor" ${this.editingAlarmId === item.id ? '' : 'hidden'}>
                            <label class="text-xs text-slate-300 w-full">${localizedPlaceholder('Hatırlatma adı', 'Reminder name')}
                                <input type="text" value="${escapeHtml(item.label || '')}" onchange="AssistantManager.updateCard(${item.id}, 'label', this.value)" class="w-full mt-1">
                            </label>
                            <label class="text-xs text-slate-300 w-full">${localizedPlaceholder('Saat', 'Time')}
                                <input type="time" value="${escapeHtml(item.time || '')}" onfocus="AssistantManager.beginTimeEdit(${item.id})" onchange="AssistantManager.updateCard(${item.id}, 'time', this.value)" onblur="AssistantManager.finalizeTimeEdit(${item.id}, this.value)" onkeydown="AssistantManager.handleTimeKey(${item.id}, event, this)" class="w-full mt-1">
                            </label>
                            <div class="w-full">${daysHtml}</div>
                            <button type="button" onclick="AssistantManager.toggleAlarmEditor(${item.id})">${localizedPlaceholder('Bitti', 'Done')}</button>
                        </div>
                    </div>`;
            }
            
            const renderedCard = div.firstElementChild || div;
            target.appendChild(renderedCard);
            if (item.type === 'alarm') {
                const currentAlarm = () => this.data.find(value => value.type === 'alarm' && value.id === item.id);
                const dueOccurrences = () => (Array.isArray(currentAlarm()?.pendingOccurrences) ? currentAlarm().pendingOccurrences : []).filter(value => Number.isFinite(value) && value <= Date.now());
                enableReminderSwipe(renderedCard, () => this.editingAlarmId !== item.id && dueOccurrences().length > 0, () => {
                    renderedCard.style.transform = '';
                    const current = currentAlarm(), due = dueOccurrences();
                    if (!current || !due.length) { schedulePostMealReminder(); return; }
                    const previous = current.pendingOccurrences;
                    const index = previous.indexOf(Math.max(...due));
                    current.pendingOccurrences = previous.slice(); current.pendingOccurrences.splice(index, 1);
                    try { this.save(); } catch (_) { current.pendingOccurrences = previous; showToast(window.GLKOAITestLanguage?.currentLang === 'en' ? 'Could not dismiss reminder.' : 'Hatırlatma kapatılamadı.', 'error'); return; }
                    schedulePostMealReminder();
                });
            }
        });
        
        renderOneTimeReminders();
        syncRecurringReminderDueStyles();
    },
    exportToCalendar() {
        const english = window.GLKOAITestLanguage?.currentLang === 'en';
        const now = Date.now();
        const events = this.data.filter(item => item.type === 'alarm' && item.active !== false && item.days?.length && !window.ProfilePage?.reminderPaused(item.category))
            .map(item => ({ id: `alarm-${item.id}`, label: reminderLabel(item), at: item.nextOccurrenceAt > now ? item.nextOccurrenceAt : nextRecurringOccurrence(item, now), days: item.days }));
        this.data.filter(item => item.type === 'one_time' && !item.dismissed && item.dueAt > now && !window.ProfilePage?.reminderPaused(item.category))
            .forEach(item => events.push({ id: `once-${item.id}`, label: reminderLabel(item), at: item.dueAt }));
        DataManager.getAll().filter(item => item.postMealReminderAt > now && !item.postMealReminderDismissed)
            .forEach(item => events.push({ id: `glucose-${item.id}`, label: english ? 'Post-meal glucose measurement' : 'Yemek sonrası kan şekeri ölçümü', at: item.postMealReminderAt }));
        if (!events.length) { showToast(english ? 'No upcoming reminders to export.' : 'Aktarılacak yaklaşan hatırlatma yok.', 'warn'); return; }
        UIEnhancer.showConfirm(english ? `Download ${events.length} reminders as a calendar file? Open the downloaded file to import it into your calendar.` : `${events.length} hatırlatma takvim dosyası olarak indirilsin mi? İndirdiğiniz dosyayı açarak takviminize aktarabilirsiniz.`, () => {
            const escapeText = value => String(value || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
            const stamp = value => { const d = new Date(value), pad = n => String(n).padStart(2, '0'); return `${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`; };
            const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GLKOAI//Reminders//EN'];
            events.forEach(event => {
                if (!Number.isFinite(event.at)) return;
                const label = escapeText(event.label);
                lines.push('BEGIN:VEVENT', `UID:${event.id}@glkoai`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`, `DTSTART:${stamp(event.at)}`, 'DURATION:PT15M', `SUMMARY:${label}`);
                if (event.days) lines.push(`RRULE:FREQ=WEEKLY;BYDAY=${event.days.map(day => this.dayMap.find(d => d.val === day)?.ics).filter(Boolean).join(',')}`);
                lines.push('BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', `DESCRIPTION:${label}`, 'END:VALARM', 'END:VEVENT');
            });
            lines.push('END:VCALENDAR');
            const url = URL.createObjectURL(new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' }));
            const a = document.createElement('a'); a.href = url; a.download = 'GLKOAI_Takvim.ics'; document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        }, english ? 'Export to calendar' : 'Takvime aktar', english ? 'Download' : 'İndir', 'bg-violet-600');
    }
};

// Hydrate reminder data before deferred modules (notably body-tracker) can render or save.
AssistantManager.init();

// ==========================================
// 11.1 MARKDOWN VE HEDEF YÖNETİMİ (YENİ)
// ==========================================

let currentAiResponse = ''; // YENİ: Aktif analiz sonucunu tutar

// Markdown Sonuç Gösterici
function renderMarkdownResult(markdownText) {
    currentAiResponse = markdownText; // YENİ: İçeriği değişkene al
    const container = document.getElementById('aiResultContent');
    const modal = document.getElementById('aiResultModal');
    
    if (typeof marked === 'undefined') {
        showToast('Marked kütüphanesi yüklenemedi', 'error');
        return;
    }
    
    if (container && modal) {
        // Güvenilir bir temizleyici eklenene kadar yanıtı çalıştırılabilir HTML yerine metin olarak göster.
        container.textContent = markdownText;
        container.style.whiteSpace = 'pre-wrap';
        modal.style.display = 'flex';
    }
}

// YENİ: AI Geçmiş Yöneticisi
const AiHistoryManager = {
    key: 'aiAnalysisHistory',
    getAll() {
        return safeParseStorage(this.key, []);
    },
    save(content) {
        const list = this.getAll();
        // Aynı içerik zaten en başta varsa tekrar kaydetme
        if(list.length > 0 && list[0].content === content) {
            showToast('Bu analiz zaten kayıtlı', 'warn');
            return;
        }
        
        const newItem = {
            id: Date.now(),
            date: new Date().toLocaleDateString('tr-TR'),
            time: new Date().toLocaleTimeString('tr-TR', {hour: '2-digit', minute:'2-digit'}),
            content: content,
            preview: content.replace(/[#*`]/g, '').substring(0, 120) + '...'
        };
        list.unshift(newItem);
        localStorage.setItem(this.key, JSON.stringify(list));
        showToast('Analiz geçmişe kaydedildi', 'success');
    },
    delete(id) {
        UIEnhancer.showConfirm('Bu analiz kaydı silinsin mi?', () => {
            let list = this.getAll();
            list = list.filter(i => i.id !== id);
            localStorage.setItem(this.key, JSON.stringify(list));
            this.renderList();
            showToast('Analiz silindi', 'success');
        });
    },
    renderList() {
        const container = document.getElementById('aiHistoryList');
        if(!container) return;
        const list = this.getAll();
        
        if(list.length === 0) {
            const isEn = window.GLKOAITestLanguage?.currentLang === 'en';
            container.innerHTML = `<div class="text-center text-slate-500 py-10 flex flex-col items-center gap-2"><i class="ph-fill ph-clock-counter-clockwise text-4xl opacity-50"></i><p>${isEn ? 'No saved analyses yet.' : 'Henüz kayıtlı analiz yok.'}</p></div>`;
            return;
        }
        
        container.innerHTML = list.map(item => `
            <div class="bg-slate-800 p-4 rounded-xl border border-slate-700 hover:border-indigo-500/50 transition group relative cursor-pointer" onclick="renderMarkdownResult(AiHistoryManager.getContent(${item.id})); closeModal('aiHistoryModal');">
                <div class="flex justify-between items-start mb-2">
                    <div class="flex items-center gap-2">
                        <i class="ph-fill ph-calendar-blank text-indigo-400"></i>
                        <span class="text-xs font-bold text-slate-300">${item.date} <span class="opacity-50 font-normal">${item.time}</span></span>
                    </div>
                    <button onclick="event.stopPropagation(); AiHistoryManager.delete(${item.id})" class="text-slate-500 hover:text-red-400 p-1.5 hover:bg-slate-700 rounded-lg transition"><i class="ph-bold ph-trash"></i></button>
                </div>
                <div class="text-xs text-slate-400 leading-relaxed line-clamp-3">
                    ${escapeHtml(item.preview)}
                </div>
            </div>
        `).join('');
    },
    getContent(id) {
        const item = this.getAll().find(i => i.id === id);
        return item ? item.content : '';
    }
};

function saveCurrentAnalysis() {
    if(!currentAiResponse) {
        showToast('Kaydedilecek içerik yok', 'warn');
        return;
    }
    AiHistoryManager.save(currentAiResponse);
}

function openAiHistory() {
    const m = document.getElementById('aiHistoryModal');
    if(m) {
        m.style.display = 'flex';
        AiHistoryManager.renderList();
    }
}

// Hedef Modunu Döngüsel Değiştir (Sıkı -> Standart -> Esnek)
function cycleTargetMode() {window.ProfilePage?.open('settings');}

function noteLocalDateTime(timestamp) {
    const date = new Date(timestamp), pad = value => String(value).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
function updateNoteNotificationFields() {
    const enabled = document.getElementById('noteNotify').checked;
    document.getElementById('noteNotificationFields').hidden = !enabled;
    document.getElementById('noteDurationFields').hidden = !enabled || document.getElementById('noteDurationType').value !== 'timed';
}
let editingNoteId = null;
function openNoteEditor(id = null) {
    const dialog = document.getElementById('noteEditorDialog');
    const note = id === null ? null : AssistantManager.data.find(item => item.type === 'note' && item.id === id);
    if (!dialog || (id !== null && !note)) return;
    editingNoteId = note ? note.id : null;
    document.getElementById('noteText').value = note?.text || '';
    document.getElementById('noteNotify').checked = !!note?.notify;
    document.getElementById('noteNotifyAt').value = noteLocalDateTime(validNoteTimestamp(note?.notifyAt) ? note.notifyAt : Date.now());
    document.getElementById('noteDurationType').value = note?.durationType === 'continuous' ? 'continuous' : 'timed';
    document.getElementById('noteDurationMinutes').value = note?.durationMinutes || 60;
    document.getElementById('noteEditorError').hidden = true;
    updateNoteNotificationFields();
    if (!dialog.open) dialog.showModal();
}
function saveNoteEditor(event) {
    event.preventDefault();
    const english = window.GLKOAITestLanguage?.currentLang === 'en';
    const error = document.getElementById('noteEditorError');
    const text = document.getElementById('noteText').value.trim();
    const notify = document.getElementById('noteNotify').checked;
    const rawAt = document.getElementById('noteNotifyAt').value;
    const notifyAt = notify && rawAt ? new Date(rawAt).getTime() : null;
    const durationType = document.getElementById('noteDurationType').value === 'continuous' ? 'continuous' : 'timed';
    const durationMinutes = Number(document.getElementById('noteDurationMinutes').value);
    if (!text || (notify && !Number.isFinite(notifyAt)) || (notify && durationType === 'timed' && (!Number.isInteger(durationMinutes) || durationMinutes < 1 || durationMinutes > 43200))) {
        error.textContent = english ? 'Enter a note, a valid date and a duration between 1 and 43,200 minutes.' : 'Notu, geçerli tarih ve saati; süreli bildirim için 1–43.200 dakika arasında bir süre girin.';
        error.hidden = false; return;
    }
    const existing = editingNoteId === null ? null : AssistantManager.data.find(item => item.type === 'note' && item.id === editingNoteId);
    if (editingNoteId !== null && !existing) { error.textContent = english ? 'Note not found.' : 'Not bulunamadı.'; error.hidden = false; return; }
    let id = existing?.id || Date.now();
    while (!existing && AssistantManager.data.some(item => item.id === id)) id++;
    const changedSchedule = !existing || existing.notify !== notify || existing.notifyAt !== notifyAt || existing.durationType !== durationType || (durationType === 'timed' && existing.durationMinutes !== durationMinutes);
    const oldCreated = Number(existing?.createdAt) || Number(existing?.id);
    const createdAt = existing ? (oldCreated >= 946684800000 && oldCreated < 4102444800000 ? oldCreated : null) : Date.now();
    const updated = { ...(existing || {}), id, type: 'note', text, createdAt, notify, notifyAt, durationType, durationMinutes: durationType === 'timed' ? durationMinutes : null, notificationDismissed: changedSchedule ? false : !!existing?.notificationDismissed };
    const previous = AssistantManager.data.slice();
    AssistantManager.data = existing ? AssistantManager.data.map(item => item === existing ? updated : item) : [...AssistantManager.data, updated];
    try { AssistantManager.save(); } catch (_) { AssistantManager.data = previous; error.textContent = english ? 'Could not save note.' : 'Not kaydedilemedi.'; error.hidden = false; return; }
    document.getElementById('noteEditorDialog').close();
    AssistantManager.render(); schedulePostMealReminder();
    showToast(english ? 'Note saved.' : 'Not kaydedildi.', 'success');
}
document.addEventListener('DOMContentLoaded', () => document.getElementById('noteEditorForm')?.addEventListener('submit', saveNoteEditor));

// ==========================================
// 12. PENCERE VE YARDIMCI FONKSİYONLAR
// ==========================================
let selectedAiService = 'gemini';
function selectAI(service) {
    selectedAiService = service;
    document.querySelectorAll('#aiIconContainer .ai-btn').forEach(button => {
        const selected = button.id === 'btn-' + service;
        button.classList.toggle('active', selected);
        button.setAttribute('aria-pressed', String(selected));
    });
}

const AiWizard = {
    stage: 1,
    _updating: false,
    cardSelect: null,
    cardImport: null,
    wizardRoot: null,
    setStage(stage = 1) {
        const cardSelect = this.cardSelect || document.getElementById('aiCardSelect');
        const cardImport = this.cardImport || document.getElementById('aiCardImport');
        if (!cardSelect || !cardImport) return;

        this.cardSelect = cardSelect;
        this.cardImport = cardImport;
        this.wizardRoot = this.wizardRoot || (cardSelect.parentElement ? cardSelect.parentElement.closest('details') : null);

        const nextStage = stage === 2 ? 2 : 1;
        cardImport.hidden = nextStage === 1;
        if (this.stage === nextStage && ((nextStage === 1 && !cardSelect.hidden && !cardImport.open) || (nextStage === 2 && cardImport.open && cardSelect.hidden))) {
            return;
        }

        this.stage = nextStage;
        this._updating = true;

        if (this.stage === 1) {
            cardSelect.hidden = false;
            if (cardImport.open) cardImport.open = false;
        } else {
            cardSelect.hidden = true;
            cardImport.hidden = false;
            if (!cardImport.open) cardImport.open = true;
            setTimeout(() => {
                const textarea = document.getElementById('jsonImportArea');
                if (textarea) textarea.focus();
            }, 60);
        }

        this._updating = false;
    },
    collapse(includeRoot = false) {
        const cardSelect = this.cardSelect || document.getElementById('aiCardSelect');
        const cardImport = this.cardImport || document.getElementById('aiCardImport');
        if (!cardSelect || !cardImport) return;

        const wizardRoot = this.wizardRoot || (cardSelect.parentElement ? cardSelect.parentElement.closest('details') : null);
        this.cardSelect = cardSelect;
        this.cardImport = cardImport;
        this.wizardRoot = wizardRoot;

        this._updating = true;
        cardSelect.hidden = true;
        cardImport.hidden = true;
        if (cardImport.open) cardImport.open = false;
        if (includeRoot && wizardRoot && wizardRoot.open) wizardRoot.open = false;
        this._updating = false;
        this.stage = 1;
    },
    init() {
        const cardSelect = document.getElementById('aiCardSelect');
        const cardImport = document.getElementById('aiCardImport');
        if (!cardSelect || !cardImport) return;

        this.cardSelect = cardSelect;
        this.cardImport = cardImport;
        this.wizardRoot = cardSelect.parentElement ? cardSelect.parentElement.closest('details') : null;

        cardImport.addEventListener('toggle', () => {
            if (this._updating) return;
            this.setStage(cardImport.open ? 2 : 1);
        });

        if (this.wizardRoot) {
            this.wizardRoot.addEventListener('toggle', () => {
                if (this._updating) return;
                if (this.wizardRoot.open) {
                    this.setStage(1);
                } else {
                    this.collapse(false);
                }
            });
        }

        const nutritionDetails = document.getElementById('nutDetails');
        if (nutritionDetails) {
            nutritionDetails.addEventListener('toggle', () => {
                if (!nutritionDetails.open) {
                    this.collapse(true);
                }
            });
        }

        this.setStage(1);
    }
};
window.AiWizard = AiWizard;

// YENİ: Hızlı AI Başlatma Fonksiyonu
function startAiAnalysis(service) {
    selectAI(service);
    DataManager.prepareDataForAI();
}

function initCuisinePreference() {
    const select = document.getElementById('dietCuisine');
    if (!select) return;
    const choices = [
        ['turkey','Türk Mutfağı','Turkish Cuisine'],['uk','İngiliz Mutfağı','British Cuisine'],['germany','Alman Mutfağı','German Cuisine'],['france','Fransız Mutfağı','French Cuisine'],['italy','İtalyan Mutfağı','Italian Cuisine'],['india','Hint Mutfağı','Indian Cuisine'],['mexico','Meksika Mutfağı','Mexican Cuisine'],['japan','Japon Mutfağı','Japanese Cuisine'],['china','Çin Mutfağı','Chinese Cuisine'],['thailand','Tayland Mutfağı','Thai Cuisine'],
        ['spain','İspanyol Mutfağı','Spanish Cuisine'],['greece','Yunan Mutfağı','Greek Cuisine'],['korea','Kore Mutfağı','Korean Cuisine'],['vietnam','Vietnam Mutfağı','Vietnamese Cuisine'],['indonesia','Endonezya Mutfağı','Indonesian Cuisine'],['brazil','Brezilya Mutfağı','Brazilian Cuisine'],['lebanon','Lübnan Mutfağı','Lebanese Cuisine'],['morocco','Fas Mutfağı','Moroccan Cuisine'],['ethiopia','Etiyopya Mutfağı','Ethiopian Cuisine'],['uganda','Uganda Mutfağı','Ugandan Cuisine'],['georgia','Gürcü Mutfağı','Georgian Cuisine'],['portugal','Portekiz Mutfağı','Portuguese Cuisine']
    ];
    const ready = new Set(FoodLists.allCatalogs().filter(list=>list.group==='country').map(list=>list.id));
    choices.filter(([id])=>!ready.has(id)).forEach(([id,tr,en])=>appendWizardOption(select,id,tr,en));
    select.value = '';
    const customField = document.getElementById('dietCustomCuisine');
    const clearCuisineError = () => {
        document.getElementById('dietCustomCuisineError').hidden = true;
        customField.removeAttribute('aria-invalid');
    };
    const updateCuisineField = () => {
        document.getElementById('dietCustomCuisineFields').hidden = select.value !== 'custom';
        clearCuisineError();
    };
    select.addEventListener('change', () => {
        updateCuisineField();
        if (select.value === 'custom') return;
        try { localStorage.setItem('glkoaiCuisine', select.value); } catch (_) {}
    });
    customField.addEventListener('input', clearCuisineError);
    updateCuisineField();
}
document.addEventListener('DOMContentLoaded', initCuisinePreference);

function buildDietWizardPrompt() {
    const selector = document.getElementById('dietTypeSelector');
    const dietType = selector.value;
    const english = window.GLKOAITestLanguage?.currentLang === 'en';
    const dietOption = selector.selectedOptions[0];
    const profile = AppConfig.DIET_PROFILE_MAP[dietType];
    const custom = dietType === 'custom';
    const details = document.getElementById('dietCustomDetails');
    const customRules = custom ? details.value.trim() : '';
    if (custom && !customRules) {
        document.getElementById('dietCustomError').hidden = false;
        details.setAttribute('aria-invalid', 'true');
        details.focus();
        return null;
    }

    const customName = custom ? document.getElementById('dietCustomName').value.trim() : '';
    let label = custom ? (customName || (english ? 'My own diet' : 'Kendi diyetim')) :
        (dietOption?.dataset[english ? 'testEn' : 'testTr'] || (english ? 'General nutrition' : 'Genel beslenme'));
    let code = custom ? 'CUS' : (english && DIET_INTERNATIONAL_CODES[dietType]) || profile?.code || deriveDietCode(label);
    let key = custom ? 'custom_' + (FoodLibraryManager._slugifyGroupKey(label) || 'diet') : (!profile ? 'diet_' + dietType : '');
    const count = Number.parseInt(document.getElementById('dietItemCount').value, 10);
    const validCount = Number.isFinite(count) ? Math.min(Math.max(count, 3), 30) : 10;
    const cuisine = document.getElementById('dietCuisine');
    const customCuisine = document.getElementById('dietCustomCuisine');
    const cuisineName = cuisine.value === 'custom' ? customCuisine.value.trim() :
        ['','any'].includes(cuisine.value) ? '' : cuisine.selectedOptions[0]?.dataset[english ? 'testEn' : 'testTr'];
    if (cuisine.value === 'custom' && !cuisineName) {
        document.getElementById('dietCustomCuisineError').hidden = false;
        customCuisine.setAttribute('aria-invalid', 'true');
        customCuisine.focus();
        return null;
    }
    if (!dietType) {
        label = cuisineName || (english ? 'Cuisine food list' : 'Mutfak yemek listesi');
        code = deriveDietCode(label);
        key = 'cuisine_' + (FoodLibraryManager._slugifyGroupKey(cuisineName || 'any') || 'any');
    }
    const nutrients = {protein: 4, carbohydrate: 15, sugar: 2, fat: 5, salt: 0.3};
    const item = english ? {name: '...', unit: 'g', step: 10, baseCalories: 100, nutrients} :
        {ad: '...', birim: 'gr', katsayi: 50, bazKalori: 120, nutrients};
    const structure = JSON.stringify({lists: [{...(key ? {key} : {}), code, label, items: [item]}]});
    const englishFocus = {
        general: 'general home-style meals', breakfast: 'breakfast foods',
        low_gi: 'foods with a low glycemic index', diabetic: 'a general diabetes-friendly dietary pattern',
        dash: 'the DASH dietary pattern', mind: 'the MIND dietary pattern',
        akdeniz: 'the Mediterranean dietary pattern', keto: 'a ketogenic diet',
        low_carb: 'lower-carbohydrate meals', intermittent: 'a light intermittent fasting pattern',
        vegan: 'a vegan diet', gluten_free: 'a gluten-free diet',
        anti_inflam: 'an anti-inflammatory dietary pattern'
    };
    if (english) {
        const focus = !dietType ? 'the selected cuisine, without any additional dietary restriction' : custom ? 'the user-supplied diet rules or food list' : englishFocus[dietType] || label;
        return 'Prepare a one-day list of ' + validCount + ' different foods focused on ' + focus + '. ' +
            (cuisineName ? 'Cuisine preference: ' + JSON.stringify(cuisineName) + '. ' : '') +
            (custom ? 'User-supplied diet rules or food list: ' + JSON.stringify(customRules) + '. ' : '') +
            'Provide food examples. Do not prescribe treatment or invent clinical limits. ' +
            'Return only valid JSON with these exact property names and the specified list identity: ' + structure + '. ' +
            'Use English food names. Use "g" for foods and "ml" for drinks. Use a positive numeric step. ' +
            'Provide estimated calories in kcal per 100 g or 100 ml. Omit items whose calorie value is unknown, and use zero only when the item has zero energy. ' +
            'Give nutrients in grams per 100 g or 100 ml, using null for unknown values. Sugar is part of carbohydrate. Salt means grams of salt, not sodium. Do not invent sources.';
    }
    const focus = !dietType ? 'ek bir diyet kısıtı olmadan seçilen mutfak' : custom ? 'kullanıcının yazdığı diyet kuralları veya yiyecek listesi' :
        ((!cuisineName || cuisine.value !== 'turkish') && dietType === 'general' ? 'genel ev yemekleri' :
            cuisine.value !== 'turkish' && dietType === 'breakfast' ? 'kahvaltı' : profile?.prompt || label);
    return focus + ' odaklı, ' + validCount + ' farklı yiyecek içeren bir günlük liste hazırla. ' +
        (cuisineName ? 'Mutfak tercihi: ' + JSON.stringify(cuisineName) + '. ' : '') +
        (custom ? 'Kullanıcının diyet kuralları veya yiyecek listesi: ' + JSON.stringify(customRules) + '. ' : '') +
        'Yiyecek örnekleri ver. Tedavi önerme ve klinik sınırlar uydurma. ' +
        'Yanıtı yalnızca geçerli JSON olarak, aşağıdaki alan adları ve liste kimliğiyle ver: ' + structure + '. ' +
        'Yiyecek adlarını Türkçe yaz. Yiyecekler için "gr", içecekler için "ml" kullan. Katsayı pozitif sayı olsun. ' +
        'Kaloriyi 100 g veya 100 ml için yaklaşık kcal olarak ver. Kalorisi bilinmeyen yiyecekleri atla ve sıfırı yalnızca gerçekten enerji içermeyen ürünlerde kullan. ' +
        'Besin değerlerini 100 g veya 100 ml başına gram cinsinden yaz ve bilinmeyen değerler için null kullan. Şeker karbonhidratın içindedir. Tuz, sodyumu değil tuzu ifade eder. Kaynak uydurma.';
}

function generateAndCopyDiet() {
    const prompt = buildDietWizardPrompt();
    if (prompt === null) return;
    const field = document.getElementById('dietWizardPrompt'), fallback = document.getElementById('dietWizardFallback');
    field.value = prompt; fallback.hidden = false;
    // Start copying while the current document is focused, then reserve the tab
    // synchronously within the tap so mobile popup blockers do not reject it.
    const copying = FoodNutrients.copyPrompt(field);
    let popup = null;
    try { popup = window.open('about:blank', '_blank'); if (popup) popup.opener = null; } catch (_) {}
    Promise.resolve(copying).then(copied => {
        if (!copied) {
            if (popup) popup.close();
            field.focus(); field.select();
            showToast(window.GLKOAITestLanguage?.currentLang === 'en' ? 'Copy the selected prompt, then tap Open AI.' : 'Seçili istemi kopyala, ardından Yapay Zekâyı Aç düğmesine bas.', 'warn');
            return;
        }
        if (popup) {
            try {
                popup.location.replace(AppConfig.AI_LINKS[selectedAiService] || AppConfig.AI_LINKS.gemini);
                fallback.hidden = true; AiWizard.setStage(2); return;
            } catch (_) { try { popup.close(); } catch (_) {} }
        }
        showToast(window.GLKOAITestLanguage?.currentLang === 'en' ? 'Prompt copied. Tap Open AI.' : 'İstem kopyalandı. Yapay Zekâyı Aç düğmesine bas.', 'success');
    }).catch(() => {
        if (popup) popup.close();
        fallback.hidden = false; field.focus(); field.select();
        showToast(window.GLKOAITestLanguage?.currentLang === 'en' ? 'Copy the prompt manually and tap Open AI.' : 'İstemi elle kopyalayıp Yapay Zekâyı Aç düğmesine bas.', 'warn');
    });
}

function showAiModal(promptText, options = {}) {
    const defaultMsg = window.GLKOAITestLanguage?.currentLang === 'en' ? 'Text copied to clipboard.' : 'Metin panoya kopyalandı.';
    const { openAiTab = false, showPasteInstructions = false, successMessage = defaultMsg, onSuccess = null } = options;
    const modal = document.getElementById('aiPromptModal');
    if (modal) modal.style.display = 'none';

    const textArea = document.getElementById('aiPromptOutput');
    if (textArea) textArea.value = promptText;

    const fallbackCopy = () => {
        const tempArea = document.createElement('textarea');
        tempArea.value = promptText;
        tempArea.style.position = 'fixed';
        tempArea.style.top = '-9999px';
        document.body.appendChild(tempArea);
        tempArea.focus();
        tempArea.select();
        const succeeded = document.execCommand('copy');
        document.body.removeChild(tempArea);
        return succeeded;
    };

    const handleSuccess = () => {
        if (typeof onSuccess === 'function') {
            try { onSuccess(); } catch (callbackError) { /* Callback error - no logging */ }
        }
        if (successMessage) showToast(successMessage, 'success');
        if (openAiTab) {
            if (showPasteInstructions) {
                showAiPasteInstructions();
            } else {
                stepTwoOpen();
            }
        }
    };

    const handleFailure = (error) => {
        showToast('Prompt kopyalanamadı, lütfen manuel kopyalayın.', 'error');
        AiWizard.setStage(1);
        if (modal && textArea) { modal.style.display = 'flex'; textArea.focus(); textArea.select(); }
    };

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(promptText)
            .then(handleSuccess)
            .catch(err => {
                const fallbackSucceeded = fallbackCopy();
                if (fallbackSucceeded) handleSuccess();
                else handleFailure(err);
            });
    } else {
        const fallbackSucceeded = fallbackCopy();
        if (fallbackSucceeded) handleSuccess();
        else handleFailure(new Error('execCommand failed'));
    }
}

function showAiPasteInstructions() {
    const dialog = document.getElementById('aiPasteInstructions');
    if (!dialog) { stepTwoOpen(); return; }
    const english = window.GLKOAITestLanguage?.currentLang === 'en';
    document.getElementById('aiPasteTitle').textContent = english ? 'Prompt copied' : 'İstem kopyalandı';
    document.getElementById('aiPasteDescription').textContent = english
        ? 'On the AI page, paste the text into the message box and send it.'
        : 'Açılan yapay zekâ sayfasında metni mesaj kutusuna yapıştırıp gönderin.';
    document.getElementById('aiPasteComputer').textContent = english ? 'Computer: Ctrl+V' : 'Bilgisayar: Ctrl+V';
    document.getElementById('aiPastePhone').textContent = english ? 'Phone: touch and hold, then choose Paste.' : 'Telefon: Basılı tutup Yapıştır seçin.';
    document.getElementById('aiPasteOpen').textContent = english ? 'Open AI' : 'Yapay zekâyı aç';
    if (!dialog.open) dialog.showModal();
}

function openAiFromInstructions() {
    document.getElementById('aiPasteInstructions')?.close();
    stepTwoOpen();
}

function resetModalState(){
 const english=window.GLKOAITestLanguage?.currentLang==='en';const first=document.getElementById('btn-step-1'),second=document.getElementById('btn-step-2');
 if(first){first.disabled=false;first.style.display='';first.textContent=english?'COPY REVIEWED TEXT':'KONTROL ETTİĞİM METNİ KOPYALA';}
 if(second){second.disabled=true;second.className='w-full p-4 rounded-2xl bg-slate-800 text-slate-400 disabled:opacity-50';second.textContent=english?'OPEN EXTERNAL AI':'DIŞ YAPAY ZEKÂYI AÇ';}
 const hint=document.getElementById('step-hint');if(hint)hint.textContent=english?'Choose the information to include and review the text before copying. Opening a service does not send the text.':'Dahil edilecek bilgileri seçip kopyalamadan önce metni kontrol et. Hizmeti açmak metni göndermez.';
 const indicator=document.getElementById('step-indicator');if(indicator)indicator.textContent=english?'Review → Copy → Open':'Kontrol et → Kopyala → Aç';
}
function openDiarySharePreview(){
 const modal=document.getElementById('aiPromptModal');if(!modal)return;
 document.getElementById('shareMeasurements').checked=true;document.getElementById('shareDaily').checked=true;document.getElementById('shareProfile').checked=false;
 document.getElementById('diaryShareScope').hidden=false;
 resetModalState();updateDiarySharePreview();modal.style.display='flex';
}
function updateDiarySharePreview(){
 const output=document.getElementById('aiPromptOutput');if(!output)return;
 output.value=buildDiaryShareText(DataManager.getAll(),DataManager.getProfile(),{measurements:!!document.getElementById('shareMeasurements')?.checked,daily:!!document.getElementById('shareDaily')?.checked,profile:!!document.getElementById('shareProfile')?.checked},window.GLKOAITestLanguage?.currentLang==='en');
 resetModalState();
}
function stepOneCopy(){
 const field=document.getElementById('aiPromptOutput');if(!field)return;
 const english=window.GLKOAITestLanguage?.currentLang==='en';
 const success=()=>{const second=document.getElementById('btn-step-2');if(second)second.disabled=false;showToast(english?'Text copied. You decide whether to send it.':'Metin kopyalandı. Gönderip göndermemeye sen karar verirsin.','success');};
 const fallback=()=>{field.focus();field.select();try{if(document.execCommand('copy'))success();}catch(_){};};
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(field.value).then(success,fallback);else fallback();
}
function stepTwoOpen() { const url = AppConfig.AI_LINKS[selectedAiService] || AppConfig.AI_LINKS['gemini']; window.open(url, '_blank','noopener,noreferrer'); }

function showInfoModal(type) {
    const modal = document.getElementById('infoModal'); const title = document.getElementById('infoModalTitle'); const text = document.getElementById('infoModalText');
    modal.style.display = 'flex';
    const messages = {
        'a1c': {t: 'Girilen ölçümlerin ortalaması', b: 'Seçili dönemdeki geçerli glikoz ölçümlerinin aritmetik ortalaması ve sayısıdır. Laboratuvar HbA1c sonucu değildir.'},
        'cv': {t: window.GLKOAITestLanguage?.currentLang==='en'?'Recorded values':'Kayıtlı değerler', b: window.GLKOAITestLanguage?.currentLang==='en'?'Mathematical variability of entered readings. No target or clinical risk assessment.':'Girilen ölçümlerin matematiksel değişkenliğidir. Hedef veya klinik risk yorumu içermez.'},
        'count': {t: "Kayıt Sayısı", b: "Analize dâhil edilen toplam ölçüm sayısıdır. Daha fazla veri, yapay zekâ ve istatistiklerin daha doğru sonuç vermesini sağlar."},
        'avg': {t: "Ortalama Tansiyon", b: "Seçilen dönemdeki tüm tansiyon ölçümlerinizin ortalamasıdır. Genel tansiyon seyri hakkında fikir verir."},
        'pp': {t: window.GLKOAITestLanguage?.currentLang==='en'?'Recorded values':'Kayıtlı değerler', b: window.GLKOAITestLanguage?.currentLang==='en'?'Difference between mean entered systolic and diastolic readings. No clinical interpretation.':'Girilen sistolik ve diyastolik değerlerin ortalamaları arasındaki farktır. Klinik yorum yapılmaz.'},
    };
    const tr = value => window.GLKOAITestLanguage ? window.GLKOAITestLanguage.translate(value) : value;
    if(messages[type]) { title.innerText = tr(messages[type].t); text.textContent = tr(messages[type].b); }
    else { title.innerText = tr('Bilgi'); text.innerText = tr('Detaylar için kayıt geçmişine bakınız.'); }
}

function showChartInfo() {
    const modal = document.getElementById('infoModal');
    const title = document.getElementById('infoModalTitle');
    const text = document.getElementById('infoModalText');
    if (!modal || !title || !text) return;
    modal.style.display = 'flex';
    if (window.GLKOAITestLanguage?.currentLang === 'en') {
        title.innerText = 'Chart analysis';
        text.innerHTML = `<div class="space-y-2"><p>This chart shows your recent measurements:</p><ul class="list-disc list-inside text-xs text-slate-400 ml-1 space-y-1"><li><span class="text-blue-400 font-bold">Blue area:</span> Blood glucose level. A flat, horizontal line is ideal.</li><li><span class="text-red-400 font-bold">Red line:</span> Systolic blood pressure.</li><li><span class="text-red-300 font-bold">Pink line:</span> Diastolic blood pressure.</li></ul><p class="mt-2 text-xs italic text-slate-500">Sudden rises and falls may be related to food or stress.</p></div>`;
        return;
    }
    title.innerText = "Grafik Analizi";
    text.innerHTML = `
        <div class="space-y-2">
            <p>Bu grafik son ölçümlerinizin seyrini gösterir:</p>
            <ul class="list-disc list-inside text-xs text-slate-400 ml-1 space-y-1">
                <li><span class="text-blue-400 font-bold">Mavi Alan:</span> Kan şekeri seviyesi. Düz ve yatay olması idealdir.</li>
                <li><span class="text-red-400 font-bold">Kırmızı Çizgi:</span> Büyük tansiyon (Sistolik).</li>
                <li><span class="text-red-300 font-bold">Pembe Çizgi:</span> Küçük tansiyon (Diyastolik).</li>
            </ul>
            <p class="mt-2 text-xs italic text-slate-500">Grafikteki ani yükseliş ve düşüşler, beslenme veya stres kaynaklı olabilir.</p>
        </div>`;
}

function initChartLongPress() {
    const container = document.getElementById('chartContainer');
    if (!container) return;

    let pressTimer;

    const startPress = (e) => {
        if (e.type === 'mousedown' && e.button !== 0) return;
        
        pressTimer = setTimeout(() => {
            if (navigator.vibrate) navigator.vibrate(50);
            showChartInfo();
        }, 800);
    };

    const cancelPress = () => clearTimeout(pressTimer);

    container.addEventListener('pointerdown', startPress);
    container.addEventListener('pointerup', cancelPress);
    container.addEventListener('pointerleave', cancelPress);
    container.addEventListener('pointercancel', cancelPress);
}

function toggleSmokingDetails() {
    const smokingSelect = document.getElementById('smoking');
    const smokingDetails = document.getElementById('smokingDetails');
    
    if (!smokingSelect || !smokingDetails) return;

    if (smokingSelect.value === 'iciyor' || smokingSelect.value === 'birakti' || smokingSelect.value === 'aralikli') {
        smokingDetails.classList.remove('hidden');
        if (smokingSelect.value === 'iciyor') {
            const end = document.getElementById('smokingEnd');
            if (end) end.value = new Date().getFullYear();
        }
        // Hesaplamayı tetikle
        calculatePackYears();
    } else {
        smokingDetails.classList.add('hidden');
        const amount = document.getElementById('smokingAmount'); if(amount) amount.value = '';
        const start = document.getElementById('smokingStart'); if(start) start.value = '';
        const end = document.getElementById('smokingEnd'); if(end) end.value = '';
        const pack = document.getElementById('smokingPackYears'); if(pack) pack.value = '';
    }
}

function toggleAlcoholDetails() {
    const alcoholSelect = document.getElementById('alcohol');
    const alcoholDetails = document.getElementById('alcoholDetails');
    const socialAlcoholDetails = document.getElementById('socialAlcoholDetails');
    const regularAlcoholDetails = document.getElementById('regularAlcoholDetails');
    const frequentAlcoholDetails = document.getElementById('frequentAlcoholDetails');
    if (!alcoholSelect || !alcoholDetails || !socialAlcoholDetails || !regularAlcoholDetails || !frequentAlcoholDetails) return;
    
    if (alcoholSelect.value !== 'icmiyor' && alcoholSelect.value !== 'yok') {
        if (alcoholSelect.value === 'sosyal') {
            alcoholDetails.classList.add('hidden');
            socialAlcoholDetails.classList.remove('hidden');
            regularAlcoholDetails.classList.add('hidden');
            frequentAlcoholDetails.classList.add('hidden');
        } else if (alcoholSelect.value === 'duzenli') {
            alcoholDetails.classList.add('hidden');
            socialAlcoholDetails.classList.add('hidden');
            regularAlcoholDetails.classList.remove('hidden');
            frequentAlcoholDetails.classList.add('hidden');
            const end = document.getElementById('alcoholEnd');
            if (end) end.value = new Date().getFullYear();
            // Hesaplamayı tetikle
            calculateAlcoholUnits();
        } else if (alcoholSelect.value === 'sik') {
            alcoholDetails.classList.add('hidden');
            socialAlcoholDetails.classList.add('hidden');
            regularAlcoholDetails.classList.add('hidden');
            frequentAlcoholDetails.classList.remove('hidden');
        } else {
            alcoholDetails.classList.remove('hidden');
            socialAlcoholDetails.classList.add('hidden');
            regularAlcoholDetails.classList.add('hidden');
            frequentAlcoholDetails.classList.add('hidden');
            if (alcoholSelect.value === 'duzenli') {
                const end = document.getElementById('alcoholEnd');
                if (end) end.value = new Date().getFullYear();
            }
            // Hesaplamayı tetikle
            calculateAlcoholUnits();
        }
    } else {
        alcoholDetails.classList.add('hidden');
        socialAlcoholDetails.classList.add('hidden');
        regularAlcoholDetails.classList.add('hidden');
        frequentAlcoholDetails.classList.add('hidden');
        const amount = document.getElementById('alcoholAmount'); if(amount) amount.value = '';
        const start = document.getElementById('alcoholStart'); if(start) start.value = '';
        const end = document.getElementById('alcoholEnd'); if(end) end.value = '';
        const duble = document.getElementById('alcoholDoubleYears'); if(duble) duble.value = '';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        if (modalId === 'activityModal') {
            modal.setAttribute('aria-hidden', 'true');
            modal.onkeydown = null;
            const returnFocus = modal.__activityReturnFocus;
            modal.__activityReturnFocus = null;
            if (returnFocus?.isConnected) requestAnimationFrame(() => returnFocus.focus());
        }
        // Eğer medColorEditor ise, DOM'dan kaldır
        if (modalId === 'medColorEditor') {
            // parentElement'i kaldırmalıyız çünkü openMedColorEditor'da bir container div'i oluşturmuştuk.
            if(modal.parentElement) {
                setTimeout(() => modal.parentElement.remove(), 300);
            }
        }
    }
}

// Modal butonlarını kontrol et ve düzelt
function checkAndFixModalButtons() {
    const modal = document.getElementById('medicationModal');
    if (!modal) return;
    
    // Modal footer'ını bul veya oluştur
    let modalFooter = modal.querySelector('.modal-footer');
    if (!modalFooter) {
        // Modal footer yoksa, oluştur
        modalFooter = document.createElement('div');
        modalFooter.className = 'modal-footer';
        
        // Modal içeriğine footer'ı ekle
        const modalContent = modal.querySelector('div:last-child');
        if (modalContent) {
            modalContent.appendChild(modalFooter);
        }
    }
    
    // medButtonsEdit var mı kontrol et
    let editButtons = document.getElementById('medButtonsEdit');
    if (!editButtons) {
        // medButtonsEdit yoksa, oluştur
        editButtons = document.createElement('div');
        editButtons.id = 'medButtonsEdit';
        editButtons.className = 'hidden grid grid-cols-3 gap-3 mt-6';
        editButtons.innerHTML = `
            <button onclick="deleteMed()" class="py-3 rounded-xl bg-red-600 text-white font-bold hover:bg-red-500 flex items-center justify-center gap-2">
                <i class="ph-fill ph-trash"></i>
            </button>
            <button onclick="closeModal('medicationModal')" class="py-3 rounded-xl border border-slate-600 text-slate-300 font-bold hover:bg-slate-700">İptal</button>
            <button onclick="saveMed()" class="py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-500">Güncelle</button>
        `;
        modalFooter.appendChild(editButtons);
    }
    
    // medButtonsNormal var mı kontrol et
    let normalButtons = document.getElementById('medButtonsNormal');
    if (!normalButtons) {
        // medButtonsNormal yoksa, oluştur
        normalButtons = document.createElement('div');
        normalButtons.id = 'medButtonsNormal';
        normalButtons.className = 'grid grid-cols-2 gap-3 mt-6';
        normalButtons.innerHTML = `
            <button onclick="closeModal('medicationModal')" class="py-3 rounded-xl border border-slate-600 text-slate-300 font-bold hover:bg-slate-700">İptal</button>
            <button onclick="saveMed()" class="py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-500">Kaydet</button>
        `;
        modalFooter.appendChild(normalButtons);
    }
}

// ==========================================
// 13.5 KULLANIM REHBERİ YÖNETİCİSİ
// ==========================================
function openGuideModal() {
    const modal = document.getElementById('guideOverlay');
    if (modal) {
        modal.style.display = 'flex';
        window.GLKTransition?.enter(modal);
        renderGuide();
    }
}

function closeGuideModal() {
    const modal = document.getElementById('guideOverlay');
    if (modal) modal.style.display = 'none';
}

function renderGuide(activeChapterId) {
    const container = document.getElementById('guideContent');
    if (!container || typeof APP_GUIDE_DATA === 'undefined') return;

    const guideHeader = document.querySelector('#guideOverlay .guide-header');
    const guideEnglish = window.GLKOAITestLanguage?.currentLang === 'en';
    const chapters = (guideEnglish && typeof APP_GUIDE_CHAPTERS_EN !== 'undefined')
        ? APP_GUIDE_CHAPTERS_EN
        : (typeof APP_GUIDE_CHAPTERS !== 'undefined' ? APP_GUIDE_CHAPTERS : []);

    const guideItems = APP_GUIDE_DATA.map((item, index) => {
        if (guideEnglish && typeof APP_GUIDE_EN !== 'undefined') {
            const match = APP_GUIDE_EN.find(e => e.id === item.id) || APP_GUIDE_EN[index];
            if (match) return { ...item, ...match };
        }
        return item;
    });

    const storedChapter = activeChapterId || container.dataset.activeChapter || 'all';
    const validChapter = storedChapter === 'all' || chapters.some(c => c.id === storedChapter) ? storedChapter : 'all';
    container.dataset.activeChapter = validChapter;

    if (guideHeader) {
        const allLabel = guideEnglish ? 'All' : 'Tümü';
        const tabsHtml = [
            `<button type="button" class="guide-chapter-tab ${validChapter === 'all' ? 'is-active' : ''}" data-guide-chapter="all" aria-pressed="${validChapter === 'all'}">${allLabel}</button>`,
            ...chapters.map(ch => `
                <button type="button" class="guide-chapter-tab ${validChapter === ch.id ? 'is-active' : ''}" data-guide-chapter="${ch.id}" aria-pressed="${validChapter === ch.id}">
                    <span>${ch.tabLabel}</span>
                </button>
            `)
        ].join('');
        guideHeader.innerHTML = `<div class="guide-chapter-tabs" role="tablist" aria-label="${guideEnglish ? 'Guide sections' : 'Rehber bölümleri'}">${tabsHtml}</div>`;
        guideHeader.querySelectorAll('.guide-chapter-tab').forEach(btn => {
            btn.addEventListener('click', () => {
                renderGuide(btn.dataset.guideChapter);
                container.scrollTop = 0;
            });
        });
        const activeTabEl = guideHeader.querySelector('.guide-chapter-tab.is-active');
        if (activeTabEl) {
            requestAnimationFrame(() => {
                activeTabEl.scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' });
            });
        }
    }

    const visibleChapters = validChapter === 'all' ? chapters : chapters.filter(c => c.id === validChapter);
    const benefitHeading = guideEnglish ? 'What Does This Section Give You?' : 'Bu Bölüm Size Ne Kazandırır?';
    const stepsHeading = guideEnglish ? 'How to Use Step by Step?' : 'Adım Adım Nasıl Kullanılır?';
    const sceneLabel = guideEnglish ? 'Scene' : 'Bölüm';

    const renderSceneCard = (item, index) => `
        <details class="guide-scene-card" data-guide-id="${item.id}" data-guide-order="${index}">
            <summary class="guide-scene-summary">
                <div class="guide-scene-head">
                    <span class="guide-scene-num" aria-label="${sceneLabel} ${item.number}">${item.number}.</span>
                    <div class="guide-scene-title-wrap">
                        <h5 class="guide-scene-title">${item.title}</h5>
                        ${item.path ? `<p class="guide-scene-path">${item.path}</p>` : ''}
                    </div>
                </div>
                <i class="ph-bold ph-caret-down guide-scene-caret" aria-hidden="true"></i>
            </summary>
            <div class="guide-scene-body">
                <div class="guide-layer guide-layer--benefit">
                    <h6 class="guide-layer-heading">${benefitHeading}</h6>
                    <p class="guide-benefit-text">${item.benefit || item.desc || ''}</p>
                </div>
                <div class="guide-layer guide-layer--steps">
                    <h6 class="guide-layer-heading">${stepsHeading}</h6>
                    <ol class="guide-steps-list">
                        ${(item.steps || item.scenarios || []).map(step => `<li>${step}</li>`).join('')}
                    </ol>
                </div>
            </div>
        </details>
    `;

    let globalIdx = 0;
    container.innerHTML = visibleChapters.map(ch => {
        const chItems = guideItems.filter(it => it.chapterId === ch.id);
        return `
            <section class="guide-chapter-block" data-chapter-id="${ch.id}">
                <header class="guide-chapter-heading">
                    <div class="guide-chapter-icon"><i class="ph-fill ${ch.icon}" aria-hidden="true"></i></div>
                    <div class="guide-chapter-meta">
                        <h4 class="guide-chapter-title">${ch.title}</h4>
                        <p class="guide-chapter-sub">${ch.subtitle}</p>
                    </div>
                </header>
                <div class="guide-chapter-scenes">
                    ${chItems.map(it => renderSceneCard(it, globalIdx++)).join('')}
                </div>
            </section>
        `;
    }).join('');

    const allDetails = Array.from(container.querySelectorAll('details.guide-scene-card'));
    allDetails.forEach(panel => {
        panel.addEventListener('toggle', () => {
            if (!panel.open) return;
            allDetails.forEach(other => {
                if (other !== panel && other.open) other.open = false;
            });
            window.GLKTransition?.enter(panel.querySelector('.guide-scene-body'));
            requestAnimationFrame(() => {
                panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            });
        });
    });

    // Open the first scene automatically when viewing a specific chapter for zero-latency reading
    if (validChapter !== 'all' && allDetails.length > 0) {
        allDetails[0].open = true;
    }
}

// ==========================================
// 14. ONBOARDING (KARŞILAMA) YÖNETİCİSİ
// ==========================================
const OnboardingManager = {
    currentSlide: 0,
    slides: (typeof ONBOARDING_SLIDES !== 'undefined' && Array.isArray(ONBOARDING_SLIDES)) ? ONBOARDING_SLIDES : [],
    activeLanguage: null,
    interactionsBound: false,
    openedFromSettings: false,
    _videoRequestToken: 0,

    getSlides() {
        if ((!this.slides || !this.slides.length) && typeof ONBOARDING_SLIDES !== 'undefined' && Array.isArray(ONBOARDING_SLIDES)) {
            this.slides = ONBOARDING_SLIDES;
        }
        return this.slides || [];
    },

    getLanguage() {
        if (window.GLKOAITestLanguage?.currentLang === 'tr' || window.GLKOAITestLanguage?.currentLang === 'en') {
            return window.GLKOAITestLanguage.currentLang;
        }
        try {
            const saved = localStorage.getItem('glkoaiLanguageTest');
            if (saved === 'tr' || saved === 'en') return saved;
        } catch (_) {}
        const browserLanguage = String(navigator.language || '').toLowerCase().split(/[-_]/)[0];
        return browserLanguage === 'tr' ? 'tr' : 'en';
    },

    resolveMedia(source, lang) {
        if (!source) return '';
        if (typeof source === 'string') return source;
        return source[lang] || source.tr || source.en || '';
    },

    getFirstCardIndex() {
        const slides = this.getSlides();
        const idx = slides.findIndex(s => s && s.type !== 'video');
        return idx >= 0 ? idx : 0;
    },

    isOpen() {
        const modal = document.getElementById('onboardingModal');
        return !!(modal && modal.style.display === 'flex' && !modal.classList.contains('hidden'));
    },

    init() {
        this.bindInteractions();
        let hasSeen = false;
        try {
            hasSeen = localStorage.getItem('hasSeenOnboarding_v3') === 'true';
        } catch (_) {}
        if (!hasSeen) {
            this.openAt(0);
        }
    },

    openAt(slideIndex = 0) {
        const slides = this.getSlides();
        const modal = document.getElementById('onboardingModal');
        if (!modal || !slides.length) return;
        this.bindInteractions();
        const clamped = Math.max(0, Math.min(slideIndex, slides.length - 1));
        this.currentSlide = clamped;
        modal.classList.remove('hidden');
        modal.style.display = 'flex';
        this.renderSlide(clamped);
        setTimeout(() => this.preloadImages(), 350);
    },

    bindInteractions() {
        if (this.interactionsBound) return;
        const modal = document.getElementById('onboardingModal');
        const content = document.getElementById('onboardingContent');
        const prevBtn = document.getElementById('btnOnboardingPrev');
        const nextBtn = document.getElementById('btnOnboardingNext');
        if (!modal || !content) return;

        this.interactionsBound = true;

        if (prevBtn) {
            prevBtn.onclick = () => this.prevSlide();
        }
        if (nextBtn) {
            nextBtn.onclick = () => this.nextSlide();
        }

        // Kart adımlarında yatay kaydırma (swipe) desteği
        let touchStartX = 0;
        let touchStartY = 0;
        let touchTracking = false;

        content.addEventListener('touchstart', (e) => {
            if (!this.isOpen() || !e.touches || e.touches.length !== 1) return;
            const slide = this.getSlides()[this.currentSlide];
            if (!slide || slide.type === 'video') return;
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
            touchTracking = true;
        }, { passive: true });

        content.addEventListener('touchend', (e) => {
            if (!touchTracking || !e.changedTouches || !e.changedTouches.length) return;
            touchTracking = false;
            const slide = this.getSlides()[this.currentSlide];
            if (!slide || slide.type === 'video') return;
            const dx = e.changedTouches[0].clientX - touchStartX;
            const dy = e.changedTouches[0].clientY - touchStartY;
            if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy) * 1.2) return;
            const firstCardIdx = this.getFirstCardIndex();
            const lastIdx = this.getSlides().length - 1;
            if (dx < 0 && this.currentSlide < lastIdx) {
                this.nextSlide();
            } else if (dx > 0 && this.currentSlide > firstCardIdx) {
                this.prevSlide();
            }
        }, { passive: true });

        document.addEventListener('keydown', (e) => {
            if (!this.isOpen()) return;
            const slide = this.getSlides()[this.currentSlide];
            if (!slide || slide.type === 'video') return;
            const firstCardIdx = this.getFirstCardIndex();
            const lastIdx = this.getSlides().length - 1;
            if (e.key === 'ArrowRight' && this.currentSlide < lastIdx) {
                e.preventDefault();
                this.nextSlide();
            } else if (e.key === 'ArrowLeft' && this.currentSlide > firstCardIdx) {
                e.preventDefault();
                this.prevSlide();
            }
        });
    },

    cleanupVideo() {
        this._videoRequestToken++;
        const video = document.getElementById('introVideo');
        if (video) {
            try {
                video.pause();
                video.removeAttribute('src');
                video.load();
            } catch (_) {}
        }
    },

    toggleSound(btn) {
        const video = document.getElementById('introVideo');
        const icon = btn ? btn.querySelector('i') : document.getElementById('audioIcon');
        const isEn = this.getLanguage() === 'en';
        if (!video) return;
        video.muted = !video.muted;
        if (video.muted) {
            if (icon) icon.className = 'ph-fill ph-speaker-slash text-xl group-hover:scale-110 transition-transform';
            if (btn) btn.setAttribute('aria-label', isEn ? 'Unmute video' : 'Sesi aç');
            showToast(isEn ? 'Muted' : 'Sessiz Mod', 'info');
        } else {
            if (icon) icon.className = 'ph-fill ph-speaker-high text-xl group-hover:scale-110 transition-transform';
            if (btn) btn.setAttribute('aria-label', isEn ? 'Mute video' : 'Sesi kapat');
            video.volume = 1.0;
            showToast(isEn ? 'Sound on' : 'Ses Açıldı', 'success');
        }
    },

    goToSlide(index) {
        const slides = this.getSlides();
        if (!slides.length) return;
        const clamped = Math.max(0, Math.min(index, slides.length - 1));
        if (clamped !== 0) {
            this.cleanupVideo();
        }
        this.currentSlide = clamped;
        this.renderSlide(clamped);
    },

    goToFirstCard() {
        this.cleanupVideo();
        const firstCardIdx = this.getFirstCardIndex();
        this.currentSlide = firstCardIdx;
        this.renderSlide(firstCardIdx);
    },

    renderSlide(index) {
        const slides = this.getSlides();
        const slide = slides[index];
        const modal = document.getElementById('onboardingModal');
        const modalInner = modal ? modal.firstElementChild : null;
        const container = document.getElementById('onboardingContent');
        const footer = document.getElementById('onboardingFooter');
        if (!slide || !modal || !modalInner || !container) return;

        const lang = this.getLanguage();
        const introEnglish = lang === 'en';
        this.activeLanguage = lang;

        const videoSrc = this.resolveMedia(slide.video, lang);
        const imageSrc = this.resolveMedia(slide.image, lang);
        const isVideo = slide.type === 'video' || (!!videoSrc && /\.(mp4|webm)(\?.*)?$/i.test(videoSrc));

        modal.dataset.mode = isVideo ? 'video' : 'card';
        modal.dataset.step = String(slide.stepNumber || 0);
        modal.setAttribute('aria-label', introEnglish ? 'Introduction' : 'Tanıtım');

        if (isVideo) {
            this.cleanupVideo();
            const token = this._videoRequestToken;

            modalInner.className = 'onboarding-shell onboarding-shell--video bg-black w-full h-full max-w-none rounded-none shadow-none overflow-hidden relative flex flex-col';
            if (footer) footer.style.display = 'none';
            container.className = 'onboarding-content onboarding-content--video p-0 w-full h-full flex items-center justify-center bg-black relative';

            const skipLabel = introEnglish ? 'SKIP' : 'ATLA';
            const continueLabel = introEnglish ? 'CONTINUE' : 'DEVAM ET';
            const soundLabel = introEnglish ? 'Toggle sound' : 'Sesi aç veya kapat';
            const videoFallbackText = introEnglish
                ? 'The intro video could not be loaded. Tap Continue to proceed.'
                : 'Açılış videosu yüklenemedi. Devam etmek için Devam Et düğmesine dokunun.';

            container.innerHTML = `
                <div id="videoLoader" class="onboarding-video-loader absolute inset-0 flex flex-col items-center justify-center gap-3 z-0 pointer-events-none">
                    <i class="ph-bold ph-spinner animate-spin text-4xl text-orange-400" aria-hidden="true"></i>
                </div>
                <video id="introVideo"
                       src="${videoSrc}"
                       class="onboarding-intro-video w-full h-full object-contain relative z-10"
                       playsinline
                       webkit-playsinline
                       autoplay
                       muted
                       preload="metadata">
                </video>
                <div id="videoErrorOverlay" class="onboarding-video-error hidden absolute inset-0 bg-slate-950/90 flex-col items-center justify-center gap-5 px-6 text-center z-30">
                    <i class="ph-fill ph-play-circle text-5xl text-orange-400" aria-hidden="true"></i>
                    <p class="text-slate-200 text-sm leading-relaxed max-w-xs">${videoFallbackText}</p>
                    <button type="button" onclick="OnboardingManager.goToFirstCard()" class="onboarding-btn-primary px-6 py-3 rounded-2xl font-bold flex items-center justify-center gap-2">
                        <span>${continueLabel}</span>
                        <i class="ph-bold ph-arrow-right" aria-hidden="true"></i>
                    </button>
                </div>
                <button type="button" id="audioToggleBtn" onclick="OnboardingManager.toggleSound(this)" aria-label="${soundLabel}" class="onboarding-video-ctrl onboarding-video-ctrl--audio absolute top-6 left-5 text-white/90 hover:text-white z-40 bg-black/50 hover:bg-black/70 p-3 rounded-full backdrop-blur-md border border-white/20 transition-all flex items-center justify-center shadow-lg active:scale-95 group">
                    <i id="audioIcon" class="ph-fill ph-speaker-slash text-xl group-hover:scale-110 transition-transform" aria-hidden="true"></i>
                </button>
                <button type="button" id="skipVideoBtn" onclick="OnboardingManager.goToFirstCard()" class="onboarding-video-ctrl onboarding-video-ctrl--skip absolute top-6 right-5 text-white hover:text-white text-xs font-extrabold tracking-wider z-40 bg-black/55 hover:bg-black/75 px-5 py-2.5 rounded-full backdrop-blur-md border border-white/25 transition-all shadow-lg active:scale-95 flex items-center gap-1.5">
                    <span>${skipLabel}</span>
                    <i class="ph-bold ph-skip-forward text-sm" aria-hidden="true"></i>
                </button>
            `;

            const video = document.getElementById('introVideo');
            const loader = document.getElementById('videoLoader');
            const errorOverlay = document.getElementById('videoErrorOverlay');
            const btnIcon = document.getElementById('audioIcon');

            if (video) {
                const hideLoader = () => {
                    if (loader) loader.style.display = 'none';
                };
                video.addEventListener('loadeddata', hideLoader, { once: true });
                video.addEventListener('canplay', hideLoader, { once: true });

                // Açılış videosu bittiğinde doğrudan 1. bilgilendirme adımına (001.webp) geç
                video.addEventListener('ended', () => {
                    if (this._videoRequestToken !== token || !this.isOpen()) return;
                    this.goToFirstCard();
                }, { once: true });

                video.addEventListener('error', () => {
                    if (this._videoRequestToken !== token || !this.isOpen()) return;
                    hideLoader();
                    if (errorOverlay) {
                        errorOverlay.classList.remove('hidden');
                        errorOverlay.style.display = 'flex';
                    }
                }, { once: true });

                setTimeout(() => {
                    if (this._videoRequestToken !== token || !this.isOpen()) return;
                    const activeVideo = document.getElementById('introVideo');
                    if (!activeVideo) return;
                    activeVideo.muted = false;
                    activeVideo.volume = 1.0;
                    const playPromise = activeVideo.play();
                    if (playPromise && typeof playPromise.then === 'function') {
                        playPromise.then(() => {
                            if (this._videoRequestToken !== token) return;
                            if (btnIcon) btnIcon.className = 'ph-fill ph-speaker-high text-xl group-hover:scale-110 transition-transform';
                        }).catch(() => {
                            if (this._videoRequestToken !== token) return;
                            activeVideo.muted = true;
                            activeVideo.play().catch(() => {});
                            if (btnIcon) btnIcon.className = 'ph-fill ph-speaker-slash text-xl group-hover:scale-110 transition-transform';
                        });
                    }
                }, 80);
            }
            return;
        }

        // --- 5 ADIMLI BİLGİLENDİRME KARTI MODU (001 -> 005) ---
        this.cleanupVideo();
        const cardSlides = slides.filter(s => s && s.type !== 'video');
        const firstCardIdx = this.getFirstCardIndex();
        const cardPosition = Math.max(0, index - firstCardIdx);
        const totalCards = cardSlides.length || 5;
        const stepNumber = slide.stepNumber || (cardPosition + 1);
        const isFinalStep = !!slide.isFinalCta || index === slides.length - 1;

        modalInner.className = 'onboarding-shell onboarding-shell--card bg-slate-900 border border-slate-700 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden relative flex flex-col';
        if (footer) {
            footer.style.display = 'flex';
            footer.className = 'onboarding-footer border-t border-slate-700/70 flex flex-col gap-2.5 shrink-0';
        }
        container.className = `onboarding-content onboarding-content--card flex-1 min-h-0 flex flex-col items-center justify-between transition-all duration-300${isFinalStep ? ' onboarding-content--final' : ''}`;

        const titleText = (introEnglish && slide.enTitle) ? slide.enTitle : (slide.title || '');
        const descText = isFinalStep ? '' : ((introEnglish && slide.enDesc !== undefined) ? slide.enDesc : (slide.desc || ''));
        const privacyText = (introEnglish && slide.enPrivacyNote) ? slide.enPrivacyNote : (slide.privacyNote || '');
        const privacyHtml = privacyText
            ? privacyText.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map((line) => {
                const isParen = /^\(.*\)$/.test(line);
                return `<span class="${isParen ? 'onboarding-privacy-paren' : 'onboarding-privacy-line'}">${line}</span>`;
            }).join('')
            : '';
        const stepBadgeText = `${stepNumber} / ${totalCards}`;
        const replayVideoLabel = introEnglish ? 'Intro' : 'Video';

        container.innerHTML = `
            <div class="onboarding-card-topbar">
                <span class="onboarding-step-counter" aria-label="${introEnglish ? `Step ${stepNumber} of ${totalCards}` : `Adım ${stepNumber} / ${totalCards}`}">${stepBadgeText}</span>
                <button type="button" class="onboarding-video-replay-chip" onclick="OnboardingManager.goToSlide(0)" aria-label="${introEnglish ? 'Watch intro video again' : 'Açılış videosunu izle'}">
                    <i class="ph-fill ph-play-circle" aria-hidden="true"></i>
                    <span>${replayVideoLabel}</span>
                </button>
            </div>
            <div class="onboarding-visual-stage${isFinalStep ? ' onboarding-visual-stage--final' : ''}">
                <div class="onboarding-visual-glow" aria-hidden="true"></div>
                <img src="${imageSrc}" class="onboarding-step-image" alt="${titleText}" decoding="async">
            </div>
            <div class="onboarding-text-block${isFinalStep ? ' onboarding-text-block--final' : ''}">
                <h2 class="onboarding-card-title">${titleText}</h2>
                ${descText ? `<p class="onboarding-card-desc">${descText}</p>` : ''}
                ${privacyHtml ? `
                    <div class="onboarding-privacy-note" role="note">
                        <i class="ph-fill ph-shield-check" aria-hidden="true"></i>
                        <div class="onboarding-privacy-body">${privacyHtml}</div>
                    </div>
                ` : ''}
            </div>
        `;

        // Adım noktaları (sadece 1..5 bilgilendirme kartları)
        const dotsContainer = document.getElementById('onboardingDots');
        if (dotsContainer) {
            dotsContainer.innerHTML = cardSlides.map((card, i) => {
                const targetSlideIdx = firstCardIdx + i;
                const active = targetSlideIdx === index;
                const label = introEnglish ? `Step ${i + 1}` : `Adım ${i + 1}`;
                return `<button type="button" role="tab" aria-selected="${active}" aria-label="${label}" class="onboarding-dot${active ? ' is-active' : ''}" onclick="OnboardingManager.goToSlide(${targetSlideIdx})"></button>`;
            }).join('');
        }

        // Geri / İleri / BAŞLAYALIM butonları
        const prevBtn = document.getElementById('btnOnboardingPrev');
        if (prevBtn) {
            prevBtn.style.display = 'inline-flex';
            prevBtn.disabled = false;
            prevBtn.onclick = () => this.prevSlide();
            const prevLabel = index <= firstCardIdx
                ? (introEnglish ? 'VIDEO' : 'VİDEO')
                : (introEnglish ? 'BACK' : 'GERİ');
            const prevIcon = index <= firstCardIdx ? 'ph-play' : 'ph-arrow-left';
            prevBtn.innerHTML = `<i class="ph-bold ${prevIcon}" aria-hidden="true"></i><span>${prevLabel}</span>`;
        }

        const nextBtn = document.getElementById('btnOnboardingNext');
        if (nextBtn) {
            nextBtn.onclick = () => this.nextSlide();
            if (isFinalStep) {
                nextBtn.className = 'onboarding-btn-primary onboarding-btn-start glk-orange-divider glk-orange-divider--corner-br';
                nextBtn.innerHTML = `<span>${introEnglish ? "LET'S START" : 'BAŞLAYALIM'}</span><i class="ph-bold ph-arrow-right" aria-hidden="true"></i>`;
            } else {
                nextBtn.className = 'onboarding-btn-primary glk-orange-divider glk-orange-divider--corner-br';
                nextBtn.innerHTML = `<span>${introEnglish ? 'NEXT' : 'İLERİ'}</span><i class="ph-bold ph-arrow-right" aria-hidden="true"></i>`;
            }
        }
    },

    replayVideo() {
        this.goToSlide(0);
    },

    prevSlide() {
        if (this.currentSlide > 0) {
            this.goToSlide(this.currentSlide - 1);
        }
    },

    nextSlide() {
        const slides = this.getSlides();
        if (this.currentSlide < slides.length - 1) {
            this.goToSlide(this.currentSlide + 1);
        } else {
            this.finish();
        }
    },

    openProfileCompletion() {
        const tryOpen = (attempt = 0) => {
            if (window.ProfilePage && typeof window.ProfilePage.open === 'function') {
                window.ProfilePage.open('topic-basic');
                return;
            }
            if (attempt < 20) {
                setTimeout(() => tryOpen(attempt + 1), 80);
            }
        };
        tryOpen(0);
    },

    finish() {
        this.cleanupVideo();
        const modal = document.getElementById('onboardingModal');
        if (modal) {
            modal.style.display = 'none';
            modal.classList.add('hidden');
        }
        try {
            localStorage.setItem('hasSeenOnboarding_v3', 'true');
            localStorage.setItem('profileInitialVisit_v1', 'true');
        } catch (_) {}

        this.openedFromSettings = false;
        const settingsOverlay = document.getElementById('settingsOverlay');
        if (settingsOverlay) settingsOverlay.style.display = 'none';

        this.openProfileCompletion();
        const isEn = this.getLanguage() === 'en';
        showToast(isEn ? 'Welcome! 👋' : 'Hoş Geldiniz! 👋', 'success');
    },

    restart() {
        const settingsOverlay = document.getElementById('settingsOverlay');
        this.openedFromSettings = !!(settingsOverlay && settingsOverlay.style.display === 'flex');
        if (settingsOverlay) settingsOverlay.style.display = 'none';
        this.openAt(0);
    },

    refreshLanguage() {
        const nextLang = this.getLanguage();
        this.preloadImages(nextLang);
        if (this.isOpen() && this.activeLanguage !== nextLang) {
            this.renderSlide(this.currentSlide);
        }
    },

    preloadImages(langOverride) {
        const lang = langOverride || this.getLanguage();
        this.getSlides().forEach(slide => {
            if (!slide || slide.type === 'video' || !slide.image) return;
            const src = this.resolveMedia(slide.image, lang);
            if (src && !/\.(mp4|webm)(\?.*)?$/i.test(src)) {
                const img = new Image();
                img.decoding = 'async';
                img.src = src;
            }
        });
    }
};
window.OnboardingManager = OnboardingManager;

// ==========================================
// 15. KART SIRALAMA (SÜRÜKLE BIRAK)
// ==========================================
function normalizeTodaySummaryOrder(order){
    if(!Array.isArray(order))return order;
    const oldDefault=['todayWaterRow','todayCaloriesRow','todayActivityRow','todayGlucoseRow','todayPressureRow','todaySymptomsRow','todayMedicationRow','todaySleepRow'];
    if(order.length!==oldDefault.length||!order.every((id,index)=>id===oldDefault[index]))return order;
    const next=[...order];next.splice(next.indexOf('todaySleepRow'),1);next.splice(next.indexOf('todayActivityRow'),0,'todaySleepRow');return next;
}
// Shared card movement settings: home cards and patient-history cards behave alike.
function cardSortOptions(handle, onEnd, overrides = {}) {
    return { handle, animation: 200, ghostClass: 'opacity-50', onEnd, ...overrides };
}
function initSortableCards(containerId, storageKey) {
    const el = document.getElementById(containerId);
    if (!el) return;

    // Kayıtlı sırayı yükle
    const storedOrder = safeParseStorage(storageKey, []);
    const savedOrder=storageKey==='todaySummaryCardOrder'?normalizeTodaySummaryOrder(storedOrder):storedOrder;
    if(savedOrder!==storedOrder){try{localStorage.setItem(storageKey,JSON.stringify(savedOrder));}catch(_){}}
    if (Array.isArray(savedOrder)) {
        const cards = new Map(Array.from(el.children, card => [card.id, card]));
        savedOrder.forEach(id => {
            const item = cards.get(id);
            if (item) el.appendChild(item);
        });
    }

    // Sortable başlat
    if (typeof Sortable !== 'undefined') {
        Sortable.create(el, cardSortOptions('.drag-handle', function () {
            const order = Array.from(el.children).map(c => c.id);
            try { localStorage.setItem(storageKey, JSON.stringify(order)); } catch (_) {}
        }));
    }
}

// PERFORMANS DÜZELTMESİ: Tanıtımı video yüklenmesini beklemeden hemen başlat
document.addEventListener('DOMContentLoaded', () => {
    if(typeof OnboardingManager !== 'undefined') OnboardingManager.init();
});

// Global fonksiyon (HTML'den erişim için)
window.closeOnboarding = () => OnboardingManager.finish();

// ==========================================
// 13. BAŞLATMA VE BAĞLANTILAR
// ==========================================

window.onload = function() {
    const SW_VERSION = '20261208-66-534';
    try {
        // [UX] GLOBAL TİTREŞİM (Sadece mobil + kullanıcı etkileşimi + izin verilebilirse)
        let vibrateAvailable = false;
        let vibrateTested = false;
        
        document.addEventListener('pointerdown', (e) => {
            // İlk tıklamada vibrate capability'sini kontrol et
            if (!vibrateTested && navigator.vibrate) {
                vibrateTested = true;
                vibrateAvailable = true;
            }
            
            if (
                e.isTrusted &&
                isMobile() &&
                vibrateAvailable &&
                e.target.closest('button, a, input, select, summary, .clickable, .cat-btn, .act-btn, .food-item-btn')
            ) {
                try {
                    navigator.vibrate(15);
                } catch (err) {
                    vibrateAvailable = false; // Disable future attempts
                }
            }
        });

    const readPersistedVersion = () => {
        try {
            const cacheName = localStorage.getItem('lastCacheName') || '';
            const seq = parseInt(localStorage.getItem('lastBuildSeq') || '0', 10) || 0;
            return { cacheName, seq };
        } catch (_) { return { cacheName: '', seq: 0 }; }
    };

    const persistVersion = (cacheName, seq) => {
        try {
            localStorage.setItem('lastCacheName', cacheName);
            localStorage.setItem('lastBuildSeq', String(seq));
        } catch (_) {}
    };

    const computeBuildSeq = (cacheName) => {
        if (!cacheName) return 0;
        const parts = String(cacheName).split('-');
        const seqPart = parts[parts.length - 1];
        if (/^[0-9]{1,3}$/.test(seqPart)) return parseInt(seqPart, 10);
        return 1;
    };

    const formatCacheLabel = (cacheName, seq) => {
        const raw = String(cacheName || '').trim();
        const parts = raw.split('-');
        const pad = (n, len = 2) => String(n).padStart(len, '0');

        const datePart = parts.find((part) => /^[0-9]{8}$/.test(part)) || '';
        const majorPart = parts.find((part, idx) => idx > 0 && /^[0-9]{2,3}$/.test(part)) || '66';

        if (!datePart) return `${raw} V${majorPart}.${pad(seq || 0, 3)}`;
        const year = Number(datePart.slice(0, 4));
        const month = Number(datePart.slice(4, 6));
        const day = Number(datePart.slice(6, 8));
        if (!year || month < 1 || month > 12 || day < 1 || day > 31) {
            return `${raw} V${majorPart}.${pad(seq || 0, 3)}`;
        }
        const date = `${pad(year % 100)}.${pad(month)}.${pad(day)}`;
        return `${date} V${majorPart}.${pad(seq || 0, 3)}`;
    };

    const CURRENT_BUILD_SEQ = computeBuildSeq(`GLKOAI-${SW_VERSION}`);
    const updateFooterVersion = (cacheName) => {
        const footerEl = document.getElementById('footerVersion');
        if (footerEl && cacheName) {
            const seq = computeBuildSeq(cacheName);
            if (seq < CURRENT_BUILD_SEQ) return;
            const label = formatCacheLabel(cacheName, seq);
            footerEl.textContent = label;
            persistVersion(cacheName, seq);
        }
    };

    const applyStoredCacheName = () => {
        try {
            const { cacheName, seq } = readPersistedVersion();
            if (cacheName && seq) {
                const footerEl = document.getElementById('footerVersion');
                const label = formatCacheLabel(cacheName, seq);
                if (footerEl) footerEl.textContent = label;
            }
        } catch (_) {}
    };

    // Yerel dosya açılışında servis çalışanı etkin olamaz.
    if (location.protocol === 'file:') {
        const footerEl = document.getElementById('footerVersion');
        if (footerEl) footerEl.textContent = 'V66 — yerel dosya (çevrimdışı kurulum etkin değil)';
    }

    // SW'den gerçek cache adını mesajla iste
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.addEventListener('message', (event) => {
            if (event.data && event.data.cacheName) {
                updateFooterVersion(event.data.cacheName);
            }
        });

        const requestCacheName = () => {
            const controller = navigator.serviceWorker.controller;
            if (controller) controller.postMessage({ type: 'get-cache-name' });
        };

        if (navigator.serviceWorker.controller) {
            requestCacheName();
        } else {
            navigator.serviceWorker.ready.then(() => requestCacheName());
        }

        // Yedek: Servis worker mesajı gelmezse mevcut cache anahtarını tara
        if ('caches' in window) {
            caches.keys().then((keys) => {
                const latest = keys.filter(k => k.toUpperCase().startsWith('GLKOAI-')).sort();
                const newest = latest[latest.length - 1];
                if (newest) updateFooterVersion(newest);
            }).catch(() => {});
        }
    }

    // İlk yüklemede saklanan son versiyonu uygula
    if (location.protocol !== 'file:') {
        applyStoredCacheName();
        updateFooterVersion(`GLKOAI-${SW_VERSION}`);
    }

    // İLAÇ MİGRASYONU: Eski kayıtlardaki aynı ilaçları birleştir
    migrateMedications();

        DataManager.init();
        window.SleepTracker?.render();
        window.MedicationModule?.render();
        UIEnhancer.init();
        TooltipManager.init();

    initChartLongPress();
    initReportAverageControls();
    document.getElementById('actDuration')?.addEventListener('input', updateSaveButtonVisibility);
    document.getElementById('actGoal')?.addEventListener('input', updateSaveButtonVisibility);

    // UI Dinleyicilerini Başlat (Sadece bir kez)
    document.getElementById('stressLevel')?.addEventListener('input', function() {
        const slv = document.getElementById('stressLevelValue');
        if (slv) slv.textContent = this.value;
    });
    const sleepEl = document.getElementById('sleepHours');
    if (sleepEl) {
        sleepEl.addEventListener('input', function() {
            const shv = document.getElementById('sleepHoursValue'); if (shv) shv.textContent = this.value;
        });
    }

    if(typeof FoodLibraryManager !== 'undefined') {
        FoodLibraryManager.init();
        migrateFoodLibrary();
    }
    window.StandardBodyReminders?.sync();
    initDietSelectionUI();
    AiWizard.init();
    LabHistoryManager.init();
    initSortableCards('sortableCards', 'cardOrder');
    initSortableCards('sortableTodaySummary', 'todaySummaryCardOrder');
    document.getElementById('sortableTodaySummary')?.addEventListener('click', event => {
        if (event.target.closest('.today-summary-drag')) event.stopPropagation();
    }, true);
    
    const now = new Date();
    document.getElementById('manualDate').value = [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('-');
    const tInput = document.getElementById('manualTime');
    tInput.value = now.toTimeString().slice(0,5);

    // Saat otomatik güncelleme mantığı
    tInput.addEventListener('input', () => { isTimeManuallySet = true; });
    setInterval(() => {
        if (!isTimeManuallySet && !document.body.classList.contains('edit-mode-active')) {
            document.getElementById('manualTime').value = new Date().toTimeString().slice(0,5);
        }
    }, 5000);
    
    // Görünürlük değişimi dinleyicisi (Uygulama ön plana çıkınca anında güncelle)
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === 'visible') {
            schedulePostMealReminder();
            if (!isTimeManuallySet && !document.body.classList.contains('edit-mode-active')) {
                 document.getElementById('manualTime').value = new Date().toTimeString().slice(0,5);
            }
        }
    });

    loadProfile();
    historyViewMode = 1; 
    schedulePostMealReminder();
    
    document.getElementById('eyeIcon').className = 'ph-fill ph-squares-four text-lg text-blue-400';
    document.getElementById('filterBar').style.opacity = '1';
    document.getElementById('filterBar').style.pointerEvents = 'auto';
    

    // Mobilde render işlemlerini güvenli şekilde yap
    if (isMobile()) {
        setTimeout(() => {
            renderList(); 
            renderCustomSymptoms(); 
            renderMainPageMeds();
            updateHeaderStats();
            updateCharts();
        }, 500);
    } else {
        renderList(); 
        renderCustomSymptoms(); 
        renderMainPageMeds();
    }
    
    // Modal butonlarını kontrol et ve düzelt
    checkAndFixModalButtons();

    checkWeeklyBackupReminder();

    // --- MENÜ İŞLEMLERİ ---
    
    // Menü Açma
    const btnOpenMenu = document.getElementById('btnOpenMenu');
    if (btnOpenMenu) btnOpenMenu.onclick = () => {
        if (window.MenuNavStack) {
            window.MenuNavStack.clear();
            window.MenuNavStack.openMainMenu();
        } else {
            document.getElementById('mainMenuOverlay').style.display = 'flex';
        }
    };

    // Hızlı Analiz Butonu (Header)
    const btnHeaderReport = document.getElementById('btnHeaderReport');
    if (btnHeaderReport) btnHeaderReport.onclick = () => {
        const reportSection = document.getElementById('reportSection');
        reportSection.classList.remove('hidden');
        window.HealthReport?.renderDashboard();
        // scrollIntoView forced reflow'sunu önlemek için RAF kullan
        requestAnimationFrame(() => {
            reportSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            scheduleAverageFontSync();
        });
    };

    // Özet ve Raporlar alt sekmeleri aktif portakal vurgu durumu
    const setActiveReportsSubtab = (activeId) => {
        for (const id of ['menuBtnReport', 'menuBtnCompareGraph']) {
            const el = document.getElementById(id);
            if (!el) continue;
            const on = id === activeId;
            el.classList.toggle('is-active', on);
            el.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
    };
    window.setActiveReportsSubtab = setActiveReportsSubtab;

    // Raporlar Butonu (Menü)
    const menuBtnReport = document.getElementById('menuBtnReport');
    if (menuBtnReport) menuBtnReport.onclick = () => {
        document.getElementById('mainMenuOverlay').style.display = 'none';
        setActiveReportsSubtab('menuBtnReport');
        setMainView('analysis', false);
        const reportSection = document.getElementById('reportSection');
        reportSection.classList.remove('hidden');
        window.HealthReport?.renderDashboard();
        requestAnimationFrame(() => {
            reportSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            scheduleAverageFontSync();
        });
    };

    // Rapor Kopyala Butonu (Menü)
    const menuBtnCopy = document.getElementById('menuBtnCopy');
    if (menuBtnCopy) menuBtnCopy.onclick = () => {
        document.getElementById('mainMenuOverlay').style.display = 'none';
        try {
            // includeDailyLogs=false → Binlerce kayıt varsa 4sn+ sürdüğü için optimizasyon
            const report = generateDoctorReport(false);
            navigator.clipboard.writeText(report).then(() => {
                showToast('📋 Doktor Raporu kopyalandı!', 'success');
            }).catch(err => {
                // Fallback
                const textArea = document.createElement('textarea');
                textArea.value = report;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                showToast('📋 Doktor Raporu kopyalandı!', 'success');
            });
        } catch (error) {
            showToast('Rapor oluşturulamadı!', 'error');
        }
    };

function openManualAiPasteDialog() {
    const dialog = document.getElementById('manualAiPasteDialog');
    const field = document.getElementById('manualAiPasteInput');
    if (!dialog || !field) { showToast(window.GLKOAITestLanguage?.currentLang === 'en' ? 'Clipboard access failed. Paste the result in the analysis area.' : 'Panoya erişilemedi. Sonucu analiz alanına yapıştırın.', 'warn'); return; }
    field.value = '';
    if (!dialog.open) dialog.showModal();
    field.focus();
}
function importManualAiPaste() {
    const dialog = document.getElementById('manualAiPasteDialog');
    const field = document.getElementById('manualAiPasteInput');
    const value = field?.value?.trim();
    if (!value) { field?.focus(); return; }
    dialog?.close();
    renderMarkdownResult(value);
}
document.getElementById('manualAiPasteSubmit')?.addEventListener('click', importManualAiPaste);

    // Analiz Yapıştır Butonu (Menü)
    const menuBtnPaste = document.getElementById('menuBtnPaste');
    if (menuBtnPaste) menuBtnPaste.onclick = async () => {
        document.getElementById('mainMenuOverlay').style.display = 'none';
            try {
                const text = await navigator.clipboard.readText();
                if (text && text.trim().length > 0) {
                    renderMarkdownResult(text);
                    showToast('Analiz sonucu görüntülendi', 'success');
                } else {
                    showToast('Pano boş veya metin alınamadı', 'warn');
                }
            } catch (err) {
                // Fallback: Eğer pano izni yoksa kullanıcıdan manuel iste
                openManualAiPasteDialog();
            }
    };

    // Yazdır Butonu (Menü)
    const menuBtnPrint = document.getElementById('menuBtnPrint');
    if (menuBtnPrint) menuBtnPrint.onclick = () => window.HealthReport.open('pdf');

    // Ayarlar Butonu (Menü)
    const menuBtnSettings = document.getElementById('menuBtnSettings');
    if (menuBtnSettings) menuBtnSettings.onclick = () => {
        if (!window.MenuNavStack?.enterFromMenu('settingsOverlay', menuBtnSettings)) {
            document.getElementById('mainMenuOverlay').style.display = 'none';
        }
        document.getElementById('settingsOverlay').style.display = 'flex';
    };

    // Eski butonların yerine geçen fonksiyonlar (Geriye dönük uyumluluk veya temizlik için)
    const btnToggleReport = document.getElementById('btnToggleReport');
    if (btnToggleReport) btnToggleReport.onclick = () => {
        const reportSection = document.getElementById('reportSection');
        reportSection.classList.toggle('hidden');
        if (!reportSection.classList.contains('hidden')) scheduleAverageFontSync();
    };
    
    const btnCloseReport = document.getElementById('btnCloseReport');
    if (btnCloseReport) btnCloseReport.onclick = () => {
        setActiveReportsSubtab(null);
        setMainView('history');
    };
    
    // Profil Butonu
    const btnOpenProfile = document.getElementById('btnOpenProfile');
    if (btnOpenProfile) btnOpenProfile.onclick = () => {
        if (!window.MenuNavStack?.enterFromMenu('profileOverlay', btnOpenProfile)) {
            document.getElementById('mainMenuOverlay').style.display = 'none';
        }
        window.ProfilePage?.open();
    };

    if (document.getElementById('cancelEditBtn')) document.getElementById('cancelEditBtn').onclick = () => location.reload();
    if (document.getElementById('resetBtnMain')) document.getElementById('resetBtnMain').onclick = () => location.reload();
    if (document.getElementById('saveButton')) document.getElementById('saveButton').onclick = validateAndSave;
    if (document.getElementById('btnModalCancel')) document.getElementById('btnModalCancel').onclick = ()=>document.getElementById('validationModal').style.display='none';
    if (document.getElementById('btnModalConfirm')) document.getElementById('btnModalConfirm').onclick = validateAndSave;
    if (document.getElementById('targetDisplay')) document.getElementById('targetDisplay').onclick = cycleTargetMode; // Hedef kutusuna tıklama özelliği

    const btnAnalyze = document.getElementById('btnAiAnalyze'); 
    if(btnAnalyze) {
        btnAnalyze.onclick = () => {
            UIEnhancer.showConfirm(
                "Mevcut verilerinizle yapay zekâ analizi başlatılacak. Devam edilsin mi?",
                () => DataManager.prepareDataForAI(),
                "Analiz Başlatılıyor",
                "Başlat",
                "bg-indigo-600"
            );
        };
    }
    

    const aiSelect = document.getElementById('aiSelector'); if(aiSelect) aiSelect.onchange = function() { selectAI(this.value); };
    const btnDiet = document.getElementById('btnCopyDiet'); if(btnDiet) btnDiet.onclick = generateAndCopyDiet;

    // Doktor notları karakter sayacı
    // Profil içi dinamik olaylar (Tek seferlik tanımlama)
    document.getElementById('profGender')?.addEventListener('change', function() {
        const gynSection = document.getElementById('gynecologicalSection');
        const gynHistory = document.getElementById('gynecologicalHistory');
        if (this.value === 'kadın') {
            gynSection?.classList.remove('hidden');
        } else {
            gynSection?.classList.add('hidden');
            if (gynHistory) gynHistory.value = '';
        }
    });
    
    // Profil Akordiyon Yönetimi (Tek açık kalma ve otomatik kaydırma)
    const profileDetails = document.querySelectorAll('#profileOverlay details');
    profileDetails.forEach(targetDetail => {
        targetDetail.addEventListener('toggle', () => {
            if (!targetDetail.open) return;

            const parent = targetDetail.parentElement;
            if (parent) {
                Array.from(parent.children)
                    .filter(el => el !== targetDetail && el.tagName === 'DETAILS' && el.hasAttribute('open'))
                    .forEach(openSibling => openSibling.removeAttribute('open'));
            }

        });
    });

    // ==========================================
    // PWA VE GÜNCELLEME YÖNETİMİ (BÖLÜM B — VERİ GÜVENLİĞİ)
    // ==========================================
    if ('serviceWorker' in navigator) {
        let hasActiveController = !!navigator.serviceWorker.controller;
        let swRegistration = null;
        let waitingWorker = null;
        let deferredWorker = null;
        let pendingReloadPrompt = false;
        let userApprovedUpdate = false;
        let swReloading = false;
        let lastSwUpdateCheckAt = 0;
        const SW_RELOAD_GUARD_KEY = 'glk_sw_last_reload_at';
        const SW_RELOAD_COOLDOWN_MS = 8000;

        const isEn = () => window.GLKOAITestLanguage?.currentLang === 'en';

        const hasUnsavedPwaWork = () => {
            try {
                if (document.body.classList.contains('edit-mode-active')) return true;
                if ((document.getElementById('editingId')?.value || '').trim() !== '') return true;

                // Profil taslak değişiklikleri & Vücut düzenleme durumu
                if (window.ProfilePage?.hasUnsavedChanges?.()) return true;
                if (window.BodyTracker?.isEditing?.()) return true;

                // Kan şekeri & Tansiyon girişleri
                if ((document.getElementById('glucoseValue')?.value || '').trim() !== '') return true;
                if (typeof selectedCategory === 'string' && selectedCategory.trim() !== '') return true;
                if (['bpSys', 'bpDia', 'bpPulse'].some(id => (document.getElementById(id)?.value || '').trim() !== '')) return true;

                // Beslenme seçimi, düzenleme veya arama/ekleme taslağı
                if (typeof FoodLibraryManager !== 'undefined') {
                    if (FoodLibraryManager.editingItem || FoodLibraryManager.pendingFoodDraft) return true;
                    if (Object.values(FoodLibraryManager.selectedFoods || {}).some(sel => Number(sel?.count) > 0)) return true;
                }
                if (['foodSearchInput', 'jsonImportArea', 'dietCustomName', 'dietCustomDetails', 'dietCustomCuisine'].some(id => (document.getElementById(id)?.value || '').trim() !== '')) return true;

                // Aktivite girişleri
                if (typeof selectedActivity === 'string' && selectedActivity.trim() !== '') return true;
                if (typeof selectedActivityMood === 'string' && selectedActivityMood.trim() !== '') return true;
                if (['actDuration', 'actGoal'].some(id => (document.getElementById(id)?.value || '').trim() !== '')) return true;
                if (document.querySelector('.activity-tempo-choice button[aria-pressed="true"]')) return true;

                // Belirti ve İlaç seçimleri
                if (document.querySelectorAll('.sym-btn.btn-active-sym').length > 0) return true;
                if (document.querySelectorAll('.med-btn.btn-active-med, .glucose-med-btn.active, .bp-med-btn.active, .nutrition-med-btn.active, .symptom-med-btn.active').length > 0) return true;
                if (document.querySelectorAll('#medicationModuleBody .medication-product[aria-pressed="true"]').length > 0) return true;

                // Vücut ölçümleri (Kilo/Bel) & Uyku notu
                if (['bodyWeight', 'bodyWaist', 'bodyNote', 'sleepNote'].some(id => (document.getElementById(id)?.value || '').trim() !== '')) return true;

                // Hatırlatma ve not içi düzenleyiciler
                if (document.querySelector('#oneTimeRemindersArea .reminder-editing, #reminderCardsArea .reminder-editing')) return true;
                if (typeof AssistantManager !== 'undefined' && (AssistantManager.editingAlarmId !== null || AssistantManager.activeTimeEditId !== null)) return true;
                if (document.getElementById('recurringReminderCreate')?.open && ['recurringReminderName', 'singleReminderDate', 'recurringReminderTime'].some(id => (document.getElementById(id)?.value || '').trim() !== '')) return true;

                // Açık veri giriş seçicileri, düzenleme diyalogları ve profil/modal katmanları
                if (document.querySelector('dialog#universalWheelDialog[open], dialog#durationWheelDialog[open], dialog#profileClockDialog[open], dialog.profile-date-popover[open], dialog.glk-instrument-dialog[open], dialog#foodEditorDialog[open], dialog#foodDefinitionDialog[open], dialog#noteEditorDialog[open], dialog#sectionReminderDialog[open], dialog#medicineEditorDialog[open], dialog#customCuisineDialog[open], dialog#dietPlanDialog[open], dialog#symptomSeverityDialog[open], dialog#healthReportDialog[open], dialog#profileWizardDialog[open], dialog#manualAiPasteDialog[open]')) return true;
                if (['profileOverlay', 'medicationModal', 'symptomModal', 'activityModal', 'validationModal', 'medColorEditor', 'aiPromptModal'].some(id => {
                    const el = document.getElementById(id);
                    return el && getComputedStyle(el).display !== 'none';
                })) return true;
            } catch (_) {
                return true;
            }
            return false;
        };

        const syncPwaBannerHeight = (banner) => {
            const h = (!banner || banner.hidden) ? 0 : Math.ceil(banner.getBoundingClientRect().height);
            document.documentElement.style.setProperty('--pwa-banner-height', `${h}px`);
        };

        const ensureUpdateBanner = () => {
            let banner = document.getElementById('pwaUpdateBanner');
            if (banner) return banner;
            banner = document.createElement('section');
            banner.id = 'pwaUpdateBanner';
            banner.className = 'pwa-update-banner no-print';
            banner.hidden = true;
            banner.setAttribute('role', 'region');
            banner.setAttribute('aria-live', 'polite');
            banner.innerHTML = `
                <div class="pwa-update-chassis">
                    <div class="pwa-update-row">
                        <div class="pwa-update-copy">
                            <i class="ph-fill ph-arrows-clockwise pwa-update-icon" aria-hidden="true"></i>
                            <span class="pwa-update-title" data-pwa-title></span>
                        </div>
                        <div class="pwa-update-actions">
                            <button type="button" id="pwaUpdateDeferBtn" class="pwa-update-btn pwa-update-btn-defer"></button>
                            <button type="button" id="pwaUpdateConfirmBtn" class="pwa-update-btn pwa-update-btn-confirm"></button>
                        </div>
                    </div>
                    <div class="pwa-update-warning" data-pwa-warning hidden>
                        <i class="ph-fill ph-warning" aria-hidden="true"></i>
                        <span data-pwa-warning-text></span>
                    </div>
                </div>
            `;
            const header = document.getElementById('appHeader');
            if (header && header.parentNode) header.parentNode.insertBefore(banner, header);
            else document.body.prepend(banner);

            if (typeof ResizeObserver === 'function') {
                new ResizeObserver(() => syncPwaBannerHeight(banner)).observe(banner);
            }
            window.addEventListener('resize', () => syncPwaBannerHeight(banner), { passive: true });

            banner.querySelector('#pwaUpdateDeferBtn').addEventListener('click', () => deferPendingUpdate());

            banner.querySelector('#pwaUpdateConfirmBtn').addEventListener('click', () => confirmPendingUpdate());

            return banner;
        };

        const deferPendingUpdate = () => {
            const banner = document.getElementById('pwaUpdateBanner');
            deferredWorker = waitingWorker || swRegistration?.waiting || deferredWorker;
            if (pendingReloadPrompt) pendingReloadPrompt = false;
            if (banner) {
                banner.hidden = true;
                syncPwaBannerHeight(banner);
            }
        };

        const confirmPendingUpdate = () => {
            if (hasUnsavedPwaWork()) {
                const msg = isEn()
                    ? 'You have unsaved data. Updating now will discard your unsaved entry. Save your entry first or update anyway?'
                    : 'Kaydedilmemiş verileriniz var. Şimdi güncellerseniz kaydedilmemiş girişleriniz kaybolacaktır. Önce verinizi kaydedebilir veya yine de güncelleyebilirsiniz.';
                const title = isEn() ? 'Unsaved Data Warning' : 'Kaydedilmemiş Veri Uyarısı';
                const okLabel = isEn() ? 'Update anyway' : 'Yine de güncelle';
                UIEnhancer.showConfirm(msg, () => applyPendingUpdate(), title, okLabel, 'glk-orange-action');
            } else {
                applyPendingUpdate();
            }
        };

        const renderUpdateBanner = () => {
            const banner = document.getElementById('pwaUpdateBanner');
            if (!banner || banner.hidden) return;
            const en = isEn();
            const unsaved = hasUnsavedPwaWork();
            const titleEl = banner.querySelector('[data-pwa-title]');
            const deferBtn = banner.querySelector('#pwaUpdateDeferBtn');
            const confirmBtn = banner.querySelector('#pwaUpdateConfirmBtn');
            const warnBox = banner.querySelector('[data-pwa-warning]');
            const warnText = banner.querySelector('[data-pwa-warning-text]');

            banner.setAttribute('aria-label', en ? 'Application update' : 'Uygulama güncellemesi');
            if (titleEl) {
                titleEl.textContent = userApprovedUpdate
                    ? (en ? 'Updating app...' : 'Uygulama güncelleniyor...')
                    : (en ? 'New version ready · Your saved data stays safe' : 'Yeni sürüm hazır · Kayıtlı veriniz korunur');
            }
            if (deferBtn) {
                deferBtn.textContent = en ? 'LATER' : 'SONRA';
                deferBtn.disabled = userApprovedUpdate;
            }
            if (confirmBtn) {
                confirmBtn.innerHTML = `<i class="ph-bold ph-check" aria-hidden="true"></i><span>${en ? 'UPDATE' : 'GÜNCELLE'}</span>`;
                confirmBtn.disabled = userApprovedUpdate;
            }
            if (warnBox && warnText) {
                warnBox.hidden = !unsaved || userApprovedUpdate;
                warnText.textContent = en
                    ? 'You have unsaved entries. Save before updating to avoid losing changes.'
                    : 'Kaydedilmemiş girişiniz var. Veri kaybını önlemek için önce kaydedin.';
            }
            syncPwaBannerHeight(banner);
        };

        let bannerSyncQueued = false;
        const scheduleBannerRefresh = () => {
            const banner = document.getElementById('pwaUpdateBanner');
            if (!banner || banner.hidden || bannerSyncQueued) return;
            bannerSyncQueued = true;
            requestAnimationFrame(() => {
                bannerSyncQueued = false;
                renderUpdateBanner();
            });
        };
        document.addEventListener('input', scheduleBannerRefresh, true);
        document.addEventListener('change', scheduleBannerRefresh, true);
        document.addEventListener('click', scheduleBannerRefresh, true);

        const showUpdateBanner = () => {
            const banner = ensureUpdateBanner();
            banner.hidden = false;
            renderUpdateBanner();
        };

        const canTriggerReloadSafely = () => {
            try {
                const last = Number(sessionStorage.getItem(SW_RELOAD_GUARD_KEY) || 0);
                if (last && Date.now() - last < SW_RELOAD_COOLDOWN_MS) return false;
                sessionStorage.setItem(SW_RELOAD_GUARD_KEY, String(Date.now()));
            } catch (_) {}
            return true;
        };

        const triggerSafeReload = () => {
            if (swReloading) return false;
            if (!canTriggerReloadSafely()) {
                userApprovedUpdate = false;
                renderUpdateBanner();
                return false;
            }
            swReloading = true;
            if (navigator.serviceWorker.controller) {
                navigator.serviceWorker.controller.postMessage({ type: 'get-cache-name' });
            }
            window.location.reload();
            return true;
        };

        const applyPendingUpdate = () => {
            if (swReloading || userApprovedUpdate) return;
            userApprovedUpdate = true;
            deferredWorker = null;
            renderUpdateBanner();

            const target = waitingWorker || swRegistration?.waiting || null;
            if (target) {
                if (target.state === 'activated') {
                    triggerSafeReload();
                    return;
                }
                try {
                    target.postMessage({ type: 'SKIP_WAITING' });
                } catch (_) {
                    userApprovedUpdate = false;
                    renderUpdateBanner();
                }
                return;
            }
            if (pendingReloadPrompt) {
                triggerSafeReload();
            } else {
                userApprovedUpdate = false;
                renderUpdateBanner();
            }
        };

        const onWaitingWorkerAvailable = (worker) => {
            if (!worker) return;
            waitingWorker = worker;
            if (deferredWorker && deferredWorker === worker) return;
            showUpdateBanner();
        };

        navigator.serviceWorker.register(`./sw.js?v=${SW_VERSION}`, { updateViaCache: 'none' }).then(reg => {
            swRegistration = reg;
            reg.update().catch(() => {});
            if (reg.waiting && navigator.serviceWorker.controller) {
                onWaitingWorkerAvailable(reg.waiting);
            }
            reg.addEventListener('updatefound', () => {
                const installingWorker = reg.installing;
                if (!installingWorker) return;
                installingWorker.addEventListener('statechange', () => {
                    if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
                        onWaitingWorkerAvailable(installingWorker);
                    } else if (installingWorker.state === 'activated' && userApprovedUpdate) {
                        triggerSafeReload();
                    }
                });
            });
        }).catch(() => {
            // Service Worker registration error - no logging
        });

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible' && swRegistration && navigator.onLine !== false) {
                const now = Date.now();
                if (now - lastSwUpdateCheckAt > 60000) {
                    lastSwUpdateCheckAt = now;
                    swRegistration.update().catch(() => {});
                }
            }
        });

        // Yalnızca kullanıcı onayladığında tek seferlik yenile; onay yoksa asla otomatik yenileme
        navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (!hasActiveController && !userApprovedUpdate) {
                hasActiveController = !!navigator.serviceWorker.controller;
                if (navigator.serviceWorker.controller) {
                    navigator.serviceWorker.controller.postMessage({ type: 'get-cache-name' });
                }
                return;
            }
            if (swReloading) return;
            if (userApprovedUpdate) {
                triggerSafeReload();
                return;
            }
            pendingReloadPrompt = true;
            waitingWorker = null;
            showUpdateBanner();
        });

        window.GLKPwaUpdater = {
            hasUnsavedWork: hasUnsavedPwaWork,
            isBannerVisible: () => {
                const b = document.getElementById('pwaUpdateBanner');
                return !!(b && !b.hidden);
            },
            refreshLanguage: renderUpdateBanner,
            defer: deferPendingUpdate,
            confirm: confirmPendingUpdate,
            simulateUpdate: () => {
                hasActiveController = true;
                pendingReloadPrompt = true;
                deferredWorker = null;
                userApprovedUpdate = false;
                showUpdateBanner();
                return true;
            },
            getState: () => ({
                hasActiveController,
                hasWaitingWorker: !!(waitingWorker || swRegistration?.waiting),
                pendingReloadPrompt,
                userApprovedUpdate,
                swReloading,
                unsavedWork: hasUnsavedPwaWork()
            })
        };
    }

    // Otomatik Yükleme Önerisi (Tarayıcı izin verirse modal açar)
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        const deferredPrompt = e;
        if (document.getElementById('pwaInstallModal')) return;
        const previousFocus = document.activeElement;

        // Özel yükleme modalını oluştur
        const div = document.createElement('div');
        div.id = 'pwaInstallModal';
        div.className = 'fixed inset-0 bg-black/90 z-[9999] flex items-center justify-center p-6 animate-fade-in';
        div.innerHTML = `
            <div class="bg-slate-800 border border-indigo-500/50 p-6 rounded-3xl max-w-sm w-full text-center shadow-2xl relative">
                <button aria-label="Kapat / Close" data-pwa-close class="absolute top-3 right-3 text-slate-500 hover:text-white min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl"><i class="ph-bold ph-x text-xl"></i></button>
                <div class="w-16 h-16 bg-indigo-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-500/20"><i class="ph-fill ph-download-simple text-3xl text-indigo-400"></i></div>
                <h3 id="pwaInstallTitle" class="text-xl font-black text-white mb-3 glk-orange-divider glk-orange-divider--heading"><span lang="en" class="block">INSTALL THE APP</span><span lang="tr" class="block text-sm text-indigo-200 mt-1">UYGULAMAYI YÜKLE</span></h3>
                <div class="text-slate-400 text-sm mb-6 leading-relaxed space-y-2"><p lang="en">Add the app to your device for a full-screen experience.</p><p lang="tr" class="text-xs">Tam ekran deneyimi için uygulamayı cihazınıza ekleyin.</p></div>
                <button id="btnPwaInstall" class="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-black tracking-wide shadow-lg shadow-indigo-900/40 transition-all active:scale-95"><span lang="en" class="block">ADD TO HOME SCREEN</span><span lang="tr" class="block text-xs font-semibold mt-1">ANA EKRANA EKLE</span></button>
            </div>
        `;
        const closeButton = div.querySelector('[data-pwa-close]');
        const installButton = div.querySelector('#btnPwaInstall');
        const background = Array.from(document.body.children).filter(element => !element.inert);
        const close = () => {
            div.remove();
            background.forEach(element => { element.inert = false; });
            previousFocus?.focus();
        };
        div.setAttribute('role', 'dialog');
        div.setAttribute('aria-modal', 'true');
        div.setAttribute('aria-labelledby', 'pwaInstallTitle');
        closeButton.addEventListener('click', close);
        div.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
                event.preventDefault();
                close();
            } else if (event.key === 'Tab') {
                event.preventDefault();
                (document.activeElement === closeButton ? installButton : closeButton).focus();
            }
        });
        background.forEach(element => { element.inert = true; });
        document.body.appendChild(div);
        closeButton.focus();
        installButton.onclick = () => {
            close();
            deferredPrompt.prompt();
        };
    });

  } catch (err) {
    console.error('Application startup failed:', err);
    if (typeof showToast === 'function') showToast(window.GLKOAITestLanguage?.currentLang === 'en' ? 'The app could not start. Reload and try again.' : 'Uygulama başlatılamadı. Yenileyip tekrar deneyin.', 'error');
  }
};

// ==========================================
// TEMA YÖNETİMİ (AÇIK / KOYU / SİSTEM — DOMContentLoaded ile anında başlar)
// ==========================================
(() => {
    const STORAGE_KEY = 'glk_theme_mode';
    const VALID_MODES = ['system', 'light', 'dark'];
    const mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    let lastTrigger = null;
    let initialized = false;

    const isEn = () => window.GLKOAITestLanguage?.currentLang === 'en' || document.documentElement.lang === 'en';
    const readMode = () => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return VALID_MODES.includes(saved) ? saved : 'system';
        } catch (_) {
            return 'system';
        }
    };
    const resolveTheme = (mode) => {
        if (mode === 'light' || mode === 'dark') return mode;
        return mediaQuery && !mediaQuery.matches ? 'light' : 'dark';
    };
    const modeLabel = (mode) => {
        const en = isEn();
        if (mode === 'light') return en ? 'Light' : 'Açık';
        if (mode === 'dark') return en ? 'Dark' : 'Koyu';
        const resolved = resolveTheme('system');
        return en
            ? `System (${resolved === 'light' ? 'Light' : 'Dark'})`
            : `Sistem (${resolved === 'light' ? 'Açık' : 'Koyu'})`;
    };
    const modeIconClass = (mode) => {
        if (mode === 'light') return 'ph-fill ph-sun text-xl';
        if (mode === 'dark') return 'ph-fill ph-moon-stars text-xl';
        return 'ph-fill ph-desktop text-xl';
    };

    const refreshUI = (mode = readMode()) => {
        const nameEl = document.getElementById('themeCurrentName');
        if (nameEl) nameEl.textContent = modeLabel(mode);
        const iconEl = document.getElementById('themeCurrentIcon');
        if (iconEl) iconEl.className = modeIconClass(mode);
        document.querySelectorAll('input[name="glkThemeMode"]').forEach(radio => {
            radio.checked = radio.value === mode;
            const card = radio.closest('.theme-option-card');
            if (card) card.classList.toggle('is-selected', radio.checked);
        });
    };

    const apply = (mode = readMode(), { persist = false } = {}) => {
        const normalized = VALID_MODES.includes(mode) ? mode : 'system';
        if (persist) {
            try { localStorage.setItem(STORAGE_KEY, normalized); } catch (_) {}
        }
        const resolved = resolveTheme(normalized);
        document.documentElement.dataset.themeMode = normalized;
        document.documentElement.dataset.theme = resolved;
        document.documentElement.style.colorScheme = resolved;

        const themeMeta = document.querySelector('meta[name="theme-color"]');
        if (themeMeta) themeMeta.setAttribute('content', resolved === 'light' ? '#f3f6fb' : '#0f172a');

        if (typeof Chart !== 'undefined' && Chart.defaults) {
            Chart.defaults.color = resolved === 'light' ? '#334155' : '#cbd5e1';
            Chart.defaults.borderColor = resolved === 'light' ? 'rgba(15, 23, 42, 0.1)' : 'rgba(148, 163, 184, 0.18)';
        }

        refreshUI(normalized);
        window.dispatchEvent(new CustomEvent('glk-theme-change', { detail: { mode: normalized, theme: resolved } }));
        return resolved;
    };

    const openPicker = () => {
        const overlay = document.getElementById('themePickerOverlay');
        const trigger = document.getElementById('themePickerOpen');
        if (!overlay) return;
        lastTrigger = document.activeElement;
        if (!window.MenuNavStack?.enterFromMenu('themePickerOverlay', trigger || lastTrigger)) {
            const mainMenu = document.getElementById('mainMenuOverlay');
            if (mainMenu) mainMenu.style.display = 'none';
        }
        refreshUI();
        overlay.classList.remove('hidden');
        overlay.classList.add('flex');
        overlay.style.display = 'flex';
        trigger?.setAttribute('aria-expanded', 'true');
        const checked = overlay.querySelector('input[name="glkThemeMode"]:checked') || overlay.querySelector('input[name="glkThemeMode"]');
        checked?.focus();
    };

    const closePicker = () => {
        const overlay = document.getElementById('themePickerOverlay');
        const trigger = document.getElementById('themePickerOpen');
        if (!overlay) return;
        overlay.classList.add('hidden');
        overlay.classList.remove('flex');
        overlay.style.display = 'none';
        trigger?.setAttribute('aria-expanded', 'false');
        const returned = window.MenuNavStack?.returnFromChild('themePickerOverlay');
        if (!returned && lastTrigger?.isConnected) lastTrigger.focus();
    };

    const init = () => {
        if (initialized) {
            refreshUI();
            return;
        }
        initialized = true;
        apply(readMode(), { persist: false });
        document.getElementById('themePickerOpen')?.addEventListener('click', openPicker);
        document.getElementById('themePickerClose')?.addEventListener('click', closePicker);
        const overlay = document.getElementById('themePickerOverlay');
        if (overlay) {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) closePicker();
            });
            overlay.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    closePicker();
                }
            });
        }
        document.querySelectorAll('input[name="glkThemeMode"]').forEach(radio => {
            radio.addEventListener('change', () => {
                if (!radio.checked) return;
                apply(radio.value, { persist: true });
            });
        });
        document.querySelectorAll('input[name="languageTest"]').forEach(radio => {
            radio.addEventListener('change', () => setTimeout(() => refreshUI(), 0));
        });
        if (typeof MutationObserver !== 'undefined') {
            new MutationObserver(() => refreshUI()).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
        }
        if (mediaQuery) {
            const handleMediaChange = () => {
                if (readMode() === 'system') apply('system', { persist: false });
            };
            if (typeof mediaQuery.addEventListener === 'function') mediaQuery.addEventListener('change', handleMediaChange);
            else if (typeof mediaQuery.addListener === 'function') mediaQuery.addListener(handleMediaChange);
        }
    };

    window.ThemeManager = {
        init,
        getMode: readMode,
        getResolved: () => resolveTheme(readMode()),
        setMode: (mode) => apply(mode, { persist: true }),
        refreshUI,
        openPicker,
        closePicker
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();

