/* Catalogue management only; schedules never create intake records. */
(() => {
    'use strict';
    let originalName = '', reminderProduct = null, profileContext = null;
    const say = (tr, en) => window.GLKOAITestLanguage?.currentLang === 'en' ? en : tr;
    const key = name => String(name || '').trim().toLocaleLowerCase('tr');
    const field = id => document.getElementById(id);
    function buildProduct(values, previous = {}) {
        const name = String(values.name || '').trim();
        if (!name || name.includes(',')) throw Error(say('Ürün adını yaz; virgül kullanma.', 'Enter a product name without commas.'));
        const times = [...new Set(values.times || [])].filter(Boolean).sort();
        if (times.some(time => !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))) throw Error(say('Geçerli kullanım saatleri seç.', 'Choose valid intake times.'));
        const days = [...new Set(values.days || [])].filter(day => Number.isInteger(day) && day >= 0 && day <= 6);
        if (values.frequency === 'days' && !days.length) throw Error(say('En az bir kullanım günü seç.', 'Choose at least one day.'));
        const VALID_TIMINGS = ['once_daily','with_meal','before_meal','after_meal','any','morning_single','evening','with_activity','as_needed'];
        const timing = VALID_TIMINGS.includes(values.timing) ? values.timing : (previous.usageTiming || 'once_daily');
        const mealScoped = ['with_meal','before_meal','after_meal'].includes(timing);
        const areas = (values.areas || []).filter(area => ['glucose','pressure','nutrition','symptom','activity'].includes(area));
        if (mealScoped && !areas.includes('nutrition')) areas.push('nutrition');
        if ((timing === 'with_activity' || values.kind === 'sports') && !areas.includes('activity')) areas.push('activity');
        const rawTargetStr = String(values.dailyTarget ?? '').trim();
        const rawTarget = Number(rawTargetStr);
        let dailyTarget;
        if (timing === 'once_daily' || timing === 'morning_single') {
            dailyTarget = 1;
        } else if (timing === 'as_needed') {
            dailyTarget = 0;
        } else if (rawTargetStr !== '' && Number.isInteger(rawTarget) && rawTarget >= 1 && rawTarget <= 12) {
            dailyTarget = rawTarget;
        } else if (mealScoped) {
            dailyTarget = 0;
        } else {
            dailyTarget = times.length > 0 ? times.length : (previous.dailyTarget || 1);
        }
        const strength = normalizeMedicationStrength(values.strength);
        const result = { ...previous, name, ...strength, productKind: values.kind || 'medicine', color: values.color || previous.color || '#a78bfa', intakeAmount: String(values.amount || '').trim(), frequency: values.frequency || 'daily', usageTiming: timing, dailyTarget, scheduleDays: days, intakeTimes: times, time: times.join(', '), displayAreas: areas, isDiabetesMed: areas.includes('glucose'), isGlucoseMed: areas.includes('glucose'), isBpMed: areas.includes('pressure'), isOtherMed: true };
        if (timing === 'once_daily' || timing === 'morning_single') {
            result.doseCount = 1;
        } else if (dailyTarget >= 1) {
            result.doseCount = dailyTarget;
        } else {
            delete result.doseCount;
        }
        return result;
    }
    function refresh() {
        for (const name of ['renderMainPageMeds','renderProfileMeds','renderProfileBpMeds','renderProfileAnticoagulantMeds','renderProfileOtherMeds','renderGlucoseEntryMeds','renderBpEntryMeds','renderNutritionMeds','renderActivityMeds','renderSymptomMeds','updateHeaderStats']) {
            try { if (typeof window[name] === 'function') window[name](); } catch (error) { console.error(name, error); }
        }
        window.MedicationModule?.render();
        window.ProfilePage?.refreshProducts();
        if (typeof window.schedulePostMealReminder === 'function') window.schedulePostMealReminder();
    }
    function addTime(value = '') {
        const row = document.createElement('div'); row.className = 'medicine-time-row';
        const input = document.createElement('input'); input.type = 'time'; input.value = value; input.className = 'medicine-intake-time'; input.setAttribute('aria-label', say('İçme saati', 'Intake time'));
        const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'medicine-icon-button'; remove.setAttribute('aria-label', say('Saati kaldır', 'Remove time')); remove.innerHTML = '<i class="ph-bold ph-trash" aria-hidden="true"></i>'; remove.onclick = () => row.remove();
        row.append(input, remove); field('medicineTimes').appendChild(row);
    }
    function open(med = null, options = {}) {
        profileContext = options.topic || null;
        originalName = med?.name || '';
        field('medicineEditorTitle').textContent = med ? say('VİTAMİN/İLAÇ DÜZENLE', 'EDIT VITAMIN/MEDICINE') : say('VİTAMİN/İLAÇ EKLE', 'ADD VITAMIN/MEDICINE');
        field('medicineEditorError').textContent = '';
        field('medicineName').value = med?.name || options.initialName || '';
        field('medicineStrength').value = typeof formatMedicationStrength === 'function' ? formatMedicationStrength(med) : (med?.strengthText || med?.dose || '');
        field('medicineKind').value = ['medicine','vitamin','sports','herbal','other'].includes(med?.productKind) ? med.productKind : 'medicine';
        field('medicineAmount').value = med?.intakeAmount || '';
        field('medicineFrequency').value = ['daily','days','occasional','needed'].includes(med?.frequency) ? med.frequency : 'daily';
        const timingEl = field('medicineTiming');
        const validEditorTimings = ['once_daily','with_meal','before_meal','after_meal','any','morning_single','evening','with_activity','as_needed'];
        if (timingEl) {
            if (validEditorTimings.includes(med?.usageTiming)) {
                timingEl.value = med.usageTiming === 'morning_single' ? 'once_daily' : med.usageTiming;
            } else if (!med || window.CentralMedTracker?.isSingleDoseMed?.(med)) {
                timingEl.value = 'once_daily';
            } else {
                timingEl.value = 'any';
            }
        }
        const targetEl = field('medicineDailyTarget');
        if (targetEl) {
            const tVal = timingEl?.value || 'once_daily';
            if (tVal === 'once_daily') {
                targetEl.value = '1';
                targetEl.disabled = true;
            } else {
                targetEl.disabled = false;
                targetEl.value = (Number.isInteger(Number(med?.dailyTarget)) && Number(med.dailyTarget) >= 1) ? String(med.dailyTarget) : '';
            }
        }
        field('medicineColor').value = /^#[a-f0-9]{6}$/i.test(med?.color || '') ? med.color : '#a78bfa';
        field('medicineDays').hidden = field('medicineFrequency').value !== 'days';
        document.querySelectorAll('[name=medicineDay]').forEach(input => { input.checked = (med?.scheduleDays || [1,2,3,4,5,6,0]).includes(Number(input.value)); });
        const areas = Array.isArray(med?.displayAreas) ? med.displayAreas : ['nutrition','symptom', ...(profileContext==='diabetes'?['glucose']:profileContext==='hypertension'?['pressure']:[]), ...(med?.isDiabetesMed || med?.isGlucoseMed ? ['glucose'] : []), ...(med?.isBpMed ? ['pressure'] : []), ...(med?.productKind === 'sports' || med?.usageTiming === 'with_activity' ? ['activity'] : [])];
        document.querySelectorAll('[name=medicineArea]').forEach(input => { input.checked = areas.includes(input.value); });
        field('medicineTimes').replaceChildren();
        const times = med?.intakeTimes || String(med?.time || '').match(/\b(?:[01]\d|2[0-3]):[0-5]\d\b/g) || [];
        (times.length ? times : ['']).forEach(addTime);
        field('medicineEditorDialog').showModal();
        window.ProfileInputs?.enhanceMedicine(field('medicineEditorDialog'));
    }
    function medSourceFromProfile(name){return window.ProfilePage?.profileProducts(DataManager.getProfile()).find(m=>key(m.name)===key(name));}
    function save(reminder = false) {
        try {
            const before = DataManager.getProfile();
            const profile = JSON.parse(JSON.stringify(before));
            const meds = profile.medications || [];
            const index = meds.findIndex(m => key(m.name) === key(originalName));
            const values = { name: field('medicineName').value, strength: field('medicineStrength').value, kind: field('medicineKind').value, amount: field('medicineAmount').value, frequency: field('medicineFrequency').value, timing: field('medicineTiming')?.value || 'any', dailyTarget: field('medicineDailyTarget')?.value || '', color: field('medicineColor').value, times: Array.from(document.querySelectorAll('.medicine-intake-time'), input => input.value), days: Array.from(document.querySelectorAll('[name=medicineDay]:checked'), input => Number(input.value)), areas: Array.from(document.querySelectorAll('[name=medicineArea]:checked'), input => input.value) };
            const product = buildProduct(values, index >= 0 ? meds[index] : {});
            const source = medSourceFromProfile(originalName);if(index<0&&source?.wizardSourceId)product.wizardSourceId=source.wizardSourceId;
            if(profileContext)product.relatedTopics=[...new Set([...(product.relatedTopics||[]),profileContext])];
            if (meds.some((m,i) => i !== index && key(m.name) === key(product.name))) throw Error(say('Bu adla başka bir ürün var. Ayırt edici bir ad kullan.', 'Another product uses this name. Use a distinct name.'));
            if (index >= 0) meds[index] = product; else meds.push(product);
            profile.medications = meds;
            const wizard = profile.clinicalWizard?.topics?.medications?.entries?.find(entry => entry.id === product.wizardSourceId);
            if (wizard) wizard.answers = { ...wizard.answers, name: product.name, strength: product.strengthText, kind: product.productKind, dose: product.intakeAmount, frequency: product.frequency, time: product.time, displayAreas: product.displayAreas.filter(area => ['glucose','pressure'].includes(area)) };
            DataManager.saveProfile(profile);
            window.ProfilePage?.productSaved(product,profileContext);
            field('medicineEditorDialog').close(); refresh();
            if (reminder) remind(product);
        } catch (error) { field('medicineEditorError').textContent = error.message || say('Kaydedilemedi.', 'Could not save.'); }
    }
    function remove(name) {
        UIEnhancer.showConfirm(say(`“${name}” ortak ürün listesinden silinsin mi? Geçmiş alım kayıtları korunur.`, `Remove “${name}” from the shared product list? Past intake records are preserved.`), () => {
            const before = DataManager.getProfile();
            const profile = JSON.parse(JSON.stringify(before));
            const removed = (profile.medications || []).filter(m => key(m.name) === key(name));
            profile.medications = (profile.medications || []).filter(m => key(m.name) !== key(name));
            for(const [topicName,fieldName] of [['diabetes','treatmentNames'],['hypertension','medicineName']]){const answers=profile.clinicalWizard?.topics?.[topicName]?.answers;if(answers&&key(answers[fieldName])===key(name))answers[fieldName]='';}
            const ids = new Set(removed.map(m => m.wizardSourceId).filter(Boolean));
            const topic = profile.clinicalWizard?.topics?.medications;
            if (topic?.entries) topic.entries = topic.entries.filter(entry => !ids.has(entry.id) && key(entry.answers?.name) !== key(name));
            try { DataManager.saveProfile(profile); refresh(); } catch (error) { showToast(say('Ürün silinemedi.', 'Could not remove product.'), 'error'); }
        });
    }
    function remind(product) {
        openSectionReminder('medication');
        reminderProduct = product;
        field('sectionReminderName').value = product.name;
        const times = product.intakeTimes || String(product.time || '').match(/\b(?:[01]\d|2[0-3]):[0-5]\d\b/g) || [];
        if (['daily','days'].includes(product.frequency) && times.length) {
            field('sectionReminderType').value = 'repeat';
            const radio = document.querySelector('[name=sectionReminderScheduleChoice][value=repeat]'); if (radio) radio.checked = true;
            updateSectionReminderFields();
            field('sectionReminderTime').value = times[0];
            document.querySelectorAll('[name=sectionReminderDay]').forEach(input => { input.checked = product.frequency === 'daily' || (product.scheduleDays || []).includes(Number(input.value)); });
        }
        const box = field('medicineReminderTimes'); box.replaceChildren();
        box.hidden = times.length < 2;
        times.forEach(time => {
            const label = document.createElement('label'), input = document.createElement('input'); input.type = 'checkbox'; input.checked = true; input.value = time; input.name = 'medicineReminderTime';
            label.append(input, document.createTextNode(time)); box.appendChild(label);
        });
    }
    function resetReminder() { reminderProduct = null; const box = field('medicineReminderTimes'); if (box) { box.replaceChildren(); box.hidden = true; } }
    function reminderEntries(item) {
        if (!reminderProduct || item.category !== 'medication') return [item];
        const base = { ...item, sourceMedication: reminderProduct.name };
        if (item.type !== 'alarm' || field('medicineReminderTimes').hidden) return [base];
        const times = Array.from(document.querySelectorAll('[name=medicineReminderTime]:checked'), input => input.value);
        if (!times.length) throw Error(say('En az bir hatırlatma saati seç.', 'Choose at least one reminder time.'));
        return times.map((time,index) => ({ ...base, id: item.id + index, time }));
    }
    window.MedicationEditor = { open, remove, remind, buildProduct, resetReminder, reminderEntries };
    document.addEventListener('DOMContentLoaded', () => {
        field('medicineEditorSave').onclick = () => save();
        field('medicineEditorBell').onclick = () => save(true);
        field('medicineEditorCancel').onclick = () => field('medicineEditorDialog').close();
        field('medicineTimeAdd').onclick = () => addTime();
        field('medicineFrequency').onchange = () => { field('medicineDays').hidden = field('medicineFrequency').value !== 'days'; };
        const timingSelect = field('medicineTiming');
        if (timingSelect) {
            timingSelect.onchange = () => {
                const targetEl = field('medicineDailyTarget');
                if (!targetEl) return;
                if (timingSelect.value === 'once_daily') {
                    targetEl.value = '1';
                    targetEl.disabled = true;
                } else {
                    targetEl.disabled = false;
                    if (targetEl.value === '1' && ['with_meal','before_meal','after_meal'].includes(timingSelect.value)) targetEl.value = '';
                }
            };
        }
    });
})();
