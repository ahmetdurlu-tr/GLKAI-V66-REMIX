/* Uses the same profile catalogue and medication_only records as other sections. */
(() => {
    'use strict';
    const selected = new Map();
    const say = (tr, en) => window.GLKOAITestLanguage?.currentLang === 'en' ? en : tr;
    const esc = value => String(value || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const key = name => String(name || '').trim().toLocaleLowerCase('tr');
    function duplicate(entry, all = DataManager.getAll()) {
        const names = raw => String(raw || '').split(',').map(name => key(name.replace(/\s*\([^)]*\)/g, '').replace(/\s*\[[^\]]*\]/g, '')));
        const chosen = names(entry.drugs);
        return all.some(item => Math.floor(item.timestamp / 60000) === Math.floor(entry.timestamp / 60000) && names(item.drugs).some(name => name && chosen.includes(name)));
    }
    function clock() {
        const now = new Date(), pad = n => String(n).padStart(2, '0');
        return { date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`, time: `${pad(now.getHours())}:${pad(now.getMinutes())}` };
    }
    function render() {
        const root = document.getElementById('medicationModuleBody');
        if (!root) return;
        const nowClock = clock();
        const date = document.getElementById('medicationEntryDate')?.value || nowClock.date;
        const time = document.getElementById('medicationEntryTime')?.value || nowClock.time;
        const meds = (DataManager.getProfile().medications || []).filter(m => m?.name);
        root.innerHTML = `<div class="medication-entry-clock"><label><i class="ph-fill ph-calendar-blank" aria-hidden="true"></i>${say('Tarih', 'Date')}<input id="medicationEntryDate" type="date" value="${esc(date)}"></label><label><i class="ph-fill ph-clock" aria-hidden="true"></i>${say('Saat', 'Time')}<input id="medicationEntryTime" type="time" value="${esc(time)}"></label></div><div class="medicine-list-heading glk-orange-divider glk-orange-divider--heading"><strong>${say('VİTAMİN/İLAÇ', 'VITAMIN/MEDICINE')}</strong><button type="button" id="medicationCatalogAdd" class="activity-add-inline"><i class="ph-bold ph-plus" aria-hidden="true"></i>${say('İLAÇ EKLE', 'ADD MEDICINE')}</button></div><div class="medication-product-grid"></div><p id="medicationModuleStatus" role="status"></p><h3 class="glk-orange-divider glk-orange-divider--heading-tight">${say('BUGÜN ALINANLAR', 'TAKEN TODAY')}</h3><div id="medicationToday"></div>`;
        document.getElementById('medicationCatalogAdd').addEventListener('click', () => window.MedicationEditor.open());
        const grid = root.querySelector('.medication-product-grid');
        const unique = new Set();
        meds.forEach(med => {
            if (unique.has(key(med.name))) return;
            unique.add(key(med.name));
            const tracker = window.CentralMedTracker;
            const state = tracker ? tracker.getBadgeState(med) : { taken: 0, target: 1, label: '0/1', isTaken: false, isComplete: false };
            const timingTag = tracker ? tracker.timingShortTag(med) : '';
            const strength = med.strengthText || (med.dose ? med.dose + ' mg' : '');
            const metaLine = [strength, timingTag].filter(Boolean).join(' · ');

            const row = document.createElement('div');
            row.className = `medicine-product-row ${state.isTaken ? 'med-card--taken' : 'med-card--pending'} ${state.isComplete ? 'med-card--complete' : ''}`.trim();
            row.style.setProperty('--medicine-color', med.color || '#a78bfa');
            row.style.setProperty('--med-color', med.color || '#a78bfa');

            const button = document.createElement('button');
            let longPressed = false, pressTimer;
            button.type = 'button';
            button.className = 'medication-product';
            button.style.setProperty('--medicine-color', med.color || '#a78bfa');
            button.setAttribute('aria-pressed', String(state.isTaken));
            button.innerHTML = `<i class="ph-fill ph-pill" aria-hidden="true"></i><span class="medication-product-text"><strong>${esc(med.name)}</strong>${metaLine ? `<small>${esc(metaLine)}</small>` : ''}</span><span class="med-dose-badge ${state.isComplete ? 'is-complete' : state.isTaken ? 'is-partial' : 'is-pending'}">${esc(state.label)}</span>`;
            button.addEventListener('click', () => {
                if (longPressed) { longPressed = false; return; }
                const curDate = document.getElementById('medicationEntryDate')?.value || clock().date;
                const curTime = document.getElementById('medicationEntryTime')?.value || clock().time;
                const ts = new Date(`${curDate}T${curTime}`).getTime();
                if (Number.isFinite(ts) && ts > Date.now() + 60000) {
                    const st = document.getElementById('medicationModuleStatus');
                    if (st) st.textContent = say('Gelecek zaman için kullanım kaydı oluşturulamaz.', 'Intakes cannot be recorded in the future.');
                    return;
                }
                const opts = Number.isFinite(ts) ? { dateStr: curDate.split('-').reverse().join('.'), time: curTime, timestamp: ts } : {};
                tracker?.toggleCard(med.name, opts);
            });
            button.addEventListener('pointerdown', event => {
                if (event.button !== 0) return;
                longPressed = false;
                pressTimer = setTimeout(() => { longPressed = true; window.MedicationEditor.remove(med.name); }, 800);
            });
            for (const event of ['pointerup','pointerleave','pointercancel']) button.addEventListener(event, () => clearTimeout(pressTimer));
            row.appendChild(button);

            if (state.isTaken) {
                const undoCtrl = document.createElement('button');
                undoCtrl.type = 'button';
                undoCtrl.className = 'medicine-icon-button med-row-undo-btn';
                undoCtrl.setAttribute('aria-label', `${med.name}: ${say('Son alımı geri al', 'Undo last intake')}`);
                undoCtrl.title = say('Son alımı geri al', 'Undo last intake');
                undoCtrl.innerHTML = '<i class="ph-bold ph-arrow-counter-clockwise" aria-hidden="true"></i>';
                undoCtrl.addEventListener('click', () => tracker?.undoLastTake(med.name));
                row.appendChild(undoCtrl);
            }
            for (const [icon, label, action] of [
                ['pencil-simple', say('Düzenle', 'Edit'), () => window.MedicationEditor.open(med)],
                ['bell-ringing', say('Hatırlatma ekle', 'Add reminder'), () => window.MedicationEditor.remind(med)],
                ['trash', say('Sil', 'Remove'), () => window.MedicationEditor.remove(med.name)]
            ]) {
                const control = document.createElement('button'); control.type = 'button'; control.className = 'medicine-icon-button';
                control.setAttribute('aria-label', med.name + ': ' + label); control.title = label;
                control.innerHTML = '<i class="ph-bold ph-' + icon + '" aria-hidden="true"></i>';
                control.addEventListener('click', action); row.appendChild(control);
            }
            grid.appendChild(row);
        });
        if (!meds.length) {
            const empty = document.createElement('p');
            empty.textContent = say('İlaç listesi boş. Profilinden veya buradan ilaç ekleyebilirsin.', 'The list is empty. Add medicines here or in your profile.');
            grid.appendChild(empty);
        }
        const today = clock().date.split('-').reverse().join('.');
        const records = DataManager.getAll().filter(item => item.dateStr === today && item.drugs).slice().sort((a,b) => b.timestamp-a.timestamp);
        const todayBox = document.getElementById('medicationToday');
        todayBox.replaceChildren();
        if (!records.length) {
            const p = document.createElement('p');
            p.className = 'medication-module-hint';
            p.textContent = say('Bugün ilaç kaydı yok.', 'No medicine recorded today.');
            todayBox.appendChild(p);
        } else {
            records.forEach(item => {
                const line = document.createElement('div');
                line.className = 'medication-today-row';
                line.innerHTML = `<i class="ph-fill ph-check-circle" aria-hidden="true"></i><time>${esc(item.time)}</time><span class="medication-today-text">${esc(item.drugs)}</span>`;
                if (item.type === 'medication_only') {
                    const undo = document.createElement('button');
                    undo.type = 'button';
                    undo.className = 'med-today-undo';
                    undo.setAttribute('aria-label', say('Kaydı geri al', 'Undo record'));
                    undo.title = say('Geri al', 'Undo');
                    undo.innerHTML = '<i class="ph-bold ph-arrow-counter-clockwise" aria-hidden="true"></i>';
                    undo.addEventListener('click', () => {
                        const firstMed = item.medicationIntakes?.[0]?.name || String(item.drugs || '').split(',')[0].replace(/\s*\([^)]*\)/g, '').replace(/\s*\[[^\]]*\]/g, '').trim();
                        window.CentralMedTracker?.undoLastTake(firstMed, item.id);
                    });
                    line.appendChild(undo);
                }
                todayBox.appendChild(line);
            });
        }
    }
    function save() {
        // Retained for backward compatibility; one-tap recording handled centrally by CentralMedTracker
    }
    function open() {
        setMainView('measurements', false);
        render();
        if (!document.getElementById('medicationDetails').open) toggleSmartSection('medicationDetails');
        document.getElementById('medicationDetails').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function openSection(view, id) {
        setMainView(view, false);
        const details = document.getElementById(id);
        if (!details.open) toggleSmartSection(id);
        details.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.MedicationModule = { render, open, duplicate };
    document.addEventListener('DOMContentLoaded', () => {
        render();
        const routes = { Calories: () => openSection('lifestyle', 'nutDetails'), Activity: () => openSection('lifestyle', 'activityDetails'), Glucose: () => openSection('measurements', 'glucoseDetails'), Pressure: () => openSection('measurements', 'bpDetails'), Symptoms: () => openSection('measurements', 'statusDetails'), Medication: open };
        for (const [name, handler] of Object.entries(routes)) {
            document.getElementById('today' + name + 'Add')?.addEventListener('click', event => { event.stopPropagation(); handler(); });
            document.getElementById('today' + name + 'Add')?.addEventListener('keydown', event => event.stopPropagation());
        }
    });
})();
