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
        const date = document.getElementById('medicationEntryDate')?.value || clock().date;
        const time = document.getElementById('medicationEntryTime')?.value || clock().time;
        const meds = (DataManager.getProfile().medications || []).filter(m => m?.name);
        for (const name of selected.keys()) if (!meds.some(m => key(m.name) === name)) selected.delete(name);
        root.innerHTML = `<div class="medication-entry-clock"><label><i class="ph-fill ph-calendar-blank" aria-hidden="true"></i>${say('Tarih', 'Date')}<input id="medicationEntryDate" type="date" value="${esc(date)}"></label><label><i class="ph-fill ph-clock" aria-hidden="true"></i>${say('Saat', 'Time')}<input id="medicationEntryTime" type="time" value="${esc(time)}"></label></div><p class="medication-module-hint">${say('Aldığın ilaçları seç; her biri için alınan miktarı yaz.', 'Select medicines you took and enter the amount for each.')}</p><div class="medicine-list-heading glk-orange-divider glk-orange-divider--heading"><strong>${say('VİTAMİN/İLAÇ SEÇ', 'CHOOSE VITAMIN/MEDICINE')}</strong><button type="button" id="medicationCatalogAdd" class="activity-add-inline"><i class="ph-bold ph-plus" aria-hidden="true"></i>${say('İLAÇ EKLE', 'ADD MEDICINE')}</button></div><div class="medication-product-grid"></div><div id="medicationAmounts"></div><button type="button" id="medicationModuleSave" class="medication-module-save"></button><p id="medicationModuleStatus" role="status"></p><h3 class="glk-orange-divider glk-orange-divider--heading-tight">${say('BUGÜN ALINANLAR', 'TAKEN TODAY')}</h3><div id="medicationToday"></div>`;
        document.getElementById('medicationCatalogAdd').addEventListener('click', () => window.MedicationEditor.open());
        const grid = root.querySelector('.medication-product-grid');
        const unique = new Set();
        meds.forEach(med => {
            if (unique.has(key(med.name))) return;
            unique.add(key(med.name));
            const row = document.createElement('div'); row.className = 'medicine-product-row';
            const button = document.createElement('button');
            let longPressed = false, pressTimer;
            button.type = 'button';
            button.className = 'medication-product';
            button.style.setProperty('--medicine-color', med.color || '#a78bfa');
            button.setAttribute('aria-pressed', String(selected.has(key(med.name))));
            button.innerHTML = `<i class="ph-fill ph-pill" aria-hidden="true"></i><strong>${esc(med.name)}</strong><small>${esc(med.strengthText || (med.dose ? med.dose + ' mg' : ''))}</small>`;
            button.addEventListener('click', () => {
                if (longPressed) { longPressed = false; return; }
                const name = key(med.name);
                if (selected.has(name)) selected.delete(name);
                else selected.set(name, med.intakeAmount || '');
                render();
            });
            button.addEventListener('pointerdown', event => {
                if (event.button !== 0) return;
                longPressed = false;
                pressTimer = setTimeout(() => { longPressed = true; window.MedicationEditor.remove(med.name); }, 800);
            });
            for (const event of ['pointerup','pointerleave','pointercancel']) button.addEventListener(event, () => clearTimeout(pressTimer));
            row.appendChild(button);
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
            empty.textContent = say('İlaç listesi boş. Profilinden ilaç ekleyebilirsin.', 'The list is empty. Add medicines in your profile.');
            grid.appendChild(empty);
        }
        const amounts = document.getElementById('medicationAmounts');
        for (const [name, amount] of selected) {
            const med = meds.find(m => key(m.name) === name);
            const label = document.createElement('label');
            label.className = 'medication-amount';
            label.textContent = med.name;
            const input = document.createElement('input');
            input.type = 'text'; input.maxLength = 80; input.value = amount;
            input.placeholder = say('Örn. 1 tablet / 5 ml', 'e.g. 1 tablet / 5 ml');
            input.setAttribute('aria-label', med.name + say(' alınan miktar', ' amount taken'));
            input.addEventListener('input', () => selected.set(name, input.value));
            label.appendChild(input); amounts.appendChild(label);
        }
        const saveButton = document.getElementById('medicationModuleSave');
        saveButton.textContent = selected.size > 1 ? say('İLAÇLARI KAYDET', 'SAVE MEDICINES') : say('İLACI KAYDET', 'SAVE MEDICINE');
        saveButton.disabled = !selected.size;
        saveButton.addEventListener('click', save);
        const today = clock().date.split('-').reverse().join('.');
        const records = DataManager.getAll().filter(item => item.dateStr === today && item.drugs).slice().sort((a,b) => b.timestamp-a.timestamp);
        document.getElementById('medicationToday').innerHTML = records.length ? records.map(item => `<div class="medication-today-row"><i class="ph-fill ph-check-circle" aria-hidden="true"></i><time>${esc(item.time)}</time><span>${esc(item.drugs)}</span></div>`).join('') : `<p class="medication-module-hint">${say('Bugün ilaç kaydı yok.', 'No medicine recorded today.')}</p>`;
    }
    function save() {
        const status = document.getElementById('medicationModuleStatus');
        try {
            if (document.body.classList.contains('edit-mode-active')) throw Error(say('Önce kayıt düzenlemesini tamamla.', 'Finish editing the record first.'));
            const date = document.getElementById('medicationEntryDate').value;
            const time = document.getElementById('medicationEntryTime').value;
            const timestamp = new Date(`${date}T${time}`).getTime();
            if (!date || !time || !Number.isFinite(timestamp)) throw Error(say('Tarih ve saat gir.', 'Enter date and time.'));
            if (timestamp > Date.now()) throw Error(say('Gelecek zaman için kullanım kaydı oluşturulamaz.', 'Intakes cannot be recorded in the future.'));
            const meds = DataManager.getProfile().medications || [];
            const intakes = [...selected].map(([name, amount]) => {
                const med = meds.find(m => key(m.name) === name);
                if (!med || !amount.trim()) throw Error(say('Her ilaç için alınan miktarı yaz.', 'Enter the amount taken for each medicine.'));
                return { name: med.name, strength: med.strengthText || (med.dose ? med.dose + ' mg' : ''), amount: amount.trim() };
            });
            if (!intakes.length) return;
            const drugs = intakes.map(m => `${m.name}${m.strength ? ' (' + m.strength + ')' : ''} (${m.amount.replace(/[,()[\]]/g, ' ')}) [${time}]`).join(', ');
            let id = Date.now(); while (DataManager.getItem(id)) id++;
            const entry = buildIndependentEntry('medication', { dateStr: date.split('-').reverse().join('.'), time, timestamp, drugs }, {}, id);
            entry.medicationIntakes = intakes;
            if (duplicate(entry)) throw Error(say('Aynı dakika için seçili ilaçlardan biri zaten kayıtlı. Kayıtlar bölümünü kontrol et.', 'A selected medicine is already recorded in this minute. Check Records.'));
            const previous = DataManager.getAll().slice();
            try { DataManager.addOrUpdate(entry); } catch (error) { DataManager._data = previous; throw error; }
            selected.clear();
            intakes.forEach(m => setMedicationSelection(m.name, false));
            render();
            document.getElementById('medicationModuleStatus').textContent = say('Kaydedildi.', 'Saved.');
            renderList(); updateHeaderDots();
        } catch (error) { status.textContent = error.message; }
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
