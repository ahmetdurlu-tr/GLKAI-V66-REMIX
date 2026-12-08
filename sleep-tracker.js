/* Sleep diary stored with the profile so existing JSON backups include it. */
(() => {
    'use strict';
    let concernsEntryId = null;
    const concerns = [
        ['falling', 'Uykuya dalma güçlüğü', 'Difficulty falling asleep'],
        ['waking', 'Gece uyanma', 'Waking at night'],
        ['tired', 'Dinlenmemiş uyanma', 'Unrefreshed on waking'],
        ['nightUrination', 'İdrar için uyanma', 'Waking to urinate']
    ];
    const say = (tr, en) => window.GLKOAITestLanguage?.currentLang === 'en' ? en : tr;
    const answers = () => DataManager.getProfile()?.clinicalWizard?.topics?.sleep?.answers || {};
    const enabled = () => window.ProfilePage ? window.ProfilePage.isActive('sleep') : answers().track === 'yes' && answers().recordTimes === 'yes';
    const concernIcons = { falling: 'moon', waking: 'eye', tired: 'battery-low', nightUrination: 'drop' };
    const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    function completed() {
        return (DataManager.getProfile().sleepDiary || []).filter(item => Number.isFinite(Date.parse(item.bed)) && Number.isFinite(Date.parse(item.wake)) && Date.parse(item.wake) >= Date.parse(item.bed))
            .slice().sort((a, b) => Date.parse(b.wake) - Date.parse(a.wake));
    }
    function duration(item) {
        const minutes = Math.round((Date.parse(item.wake) - Date.parse(item.bed)) / 60000);
        return `${Math.floor(minutes / 60)} ${say('sa', 'h')} ${minutes % 60} ${say('dk', 'min')}`;
    }
    function compactDuration(item) {
        const minutes = Math.round((Date.parse(item.wake) - Date.parse(item.bed)) / 60000);
        return `${Math.floor(minutes / 60)}′${String(minutes % 60).padStart(2, '0')} ${say('dk', 'min')}`;
    }
    function concernHTML(item) {
        return concerns.filter(([key]) => (item?.concerns || []).includes(key)).map(([key, tr, en]) => `<span class="sleep-concern-badge" title="${escape(say(tr, en))}" aria-label="${escape(say(tr, en))}" role="img"><i class="ph-fill ph-${concernIcons[key]}" aria-hidden="true"></i></span>`).join('');
    }
    function barHTML(item, label = '') {
        if (!item) return `<div class="sleep-chart-row"><span class="sleep-bar-caption">${escape(label)}</span><div class="sleep-timeline sleep-empty">${say('Kayıt yok', 'No record')}</div></div>`;
        const bed = new Date(item.bed), wake = new Date(item.wake);
        const start = ((bed.getHours() * 60 + bed.getMinutes() - 720 + 1440) % 1440) / 14.4;
        const width = Math.min(100, (wake - bed) / 864000);
        const first = Math.min(width, 100 - start), second = width - first;
        const time = date => date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
        const date = wake.toLocaleDateString(window.GLKOAITestLanguage?.currentLang === 'en' ? 'en-GB' : 'tr-TR', { day: '2-digit', month: '2-digit' });
        const badges = concernHTML(item);
        return `<div class="sleep-chart-row"><div class="sleep-bar-caption"><span>${escape(label || date)}</span><span>${escape(date)} · ${time(bed)} → ${time(wake)}</span></div><div class="sleep-bar-icons">${badges}</div><div class="sleep-timeline" role="img" aria-label="${escape(date + ' ' + time(bed) + ' – ' + time(wake) + ', ' + duration(item))}"><span class="sleep-timeline-fill" style="left:${start}%;width:${first}%"></span>${second > 0 ? `<span class="sleep-timeline-fill" style="left:0;width:${second}%"></span>` : ''}<strong>${duration(item)}</strong></div></div>`;
    }
    function chartHTML(items, labels = []) {
        return `<div class="sleep-chart"><div class="sleep-hour-axis" aria-label="${say('Saatler, öğleden öğlene', 'Hours, noon to noon')}"><span>12:00</span><span>18:00</span><span>00:00</span><span>06:00</span><span>12:00</span></div>${items.map((item, index) => barHTML(item, labels[index])).join('')}</div>`;
    }
    function refreshBars() {
        const entries = completed();
        const home = document.getElementById('todaySleepConcerns');
        if (home) home.innerHTML = concernHTML(entries[0]);
        const module = document.getElementById('sleepRecentBars');
        if (module) module.innerHTML = chartHTML([entries[0], entries[1], entries[2]], [say('Son uyku', 'Latest sleep'), say('Bir önceki uyku', 'Previous sleep'), say('İki önceki uyku', 'Earlier sleep')]);
    }
    function historyRecords() {
        return completed().map(item => ({ type: 'sleep', sleepEntry: item, timestamp: Date.parse(item.wake), dateStr: new Date(item.wake).toLocaleDateString('tr-TR') }));
    }
    function historyCardHTML(item) {
        const time = date => new Date(date).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
        return `<details class="sleep-record-card"><summary><span class="sleep-record-heading"><i class="ph-fill ph-moon-stars" aria-hidden="true"></i><span><strong>${time(item.bed)} → ${time(item.wake)}</strong><small>${say('UYKU', 'SLEEP')}</small></span></span><span class="sleep-record-duration">${compactDuration(item)}</span><span class="sleep-record-concerns">${concernHTML(item)}</span><i class="ph-bold ph-caret-down" aria-hidden="true"></i></summary><div class="sleep-record-detail">${chartHTML([item])}</div></details>`;
    }
    function openHomeDetails() {
        const dialog = document.getElementById('sleepSummaryDialog');
        const body = document.getElementById('sleepSummaryBody');
        if (!dialog || !body) return;
        const entries = completed();
        document.getElementById('sleepSummaryTitle').textContent = say('SON UYKU SÜRESİ', 'LATEST SLEEP DURATION');
        body.innerHTML = entries.length ? chartHTML(entries.slice(0, 3), [say('Son uyku', 'Latest sleep'), say('Bir önceki uyku', 'Previous sleep'), say('İki önceki uyku', 'Earlier sleep')]) : `<p>${say('Henüz tamamlanmış uyku kaydı yok.', 'No completed sleep records yet.')}</p>`;
        window.ProfilePage?.attachTrackingToggle(document.getElementById('sleepSummaryClose'),'sleep');
        dialog.showModal();
    }
    function persist(diary) {
        const profile = { ...DataManager.getProfile(), sleepDiary: diary };
        DataManager.saveProfile(profile);
    }
    function localTodayISO() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
    function buildManualInterval(dateStr, bedTimeStr, wakeTimeStr) {
        const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || '').trim() || localTodayISO());
        const bm = /^(\d{2}):(\d{2})(?::\d{2})?$/.exec(String(bedTimeStr || '').trim());
        const wm = /^(\d{2}):(\d{2})(?::\d{2})?$/.exec(String(wakeTimeStr || '').trim());
        if (!dm || !bm || !wm) return { ok: false, error: say('Lütfen geçerli tarih, başlangıç ve bitiş saati girin.', 'Please enter a valid date, start time, and end time.') };
        const y = Number(dm[1]), mo = Number(dm[2]), da = Number(dm[3]);
        const bh = Number(bm[1]), bmin = Number(bm[2]);
        const wh = Number(wm[1]), wmin = Number(wm[2]);
        if (bh > 23 || bmin > 59 || wh > 23 || wmin > 59) return { ok: false, error: say('Geçersiz saat formatı (SS:DD).', 'Invalid time format (HH:MM).') };
        const wakeDate = new Date(y, mo - 1, da, wh, wmin, 0, 0);
        const bedDate = new Date(y, mo - 1, da, bh, bmin, 0, 0);
        if (Number.isNaN(wakeDate.getTime()) || Number.isNaN(bedDate.getTime())) return { ok: false, error: say('Geçersiz tarih veya saat.', 'Invalid date or time.') };
        if (bedDate.getTime() === wakeDate.getTime()) return { ok: false, error: say('Başlangıç ve bitiş saati aynı olamaz.', 'Start and end time cannot be the same.') };
        if (bedDate.getTime() > wakeDate.getTime()) bedDate.setDate(bedDate.getDate() - 1);
        const minutes = Math.round((wakeDate.getTime() - bedDate.getTime()) / 60000);
        if (minutes <= 0 || minutes > 1440) return { ok: false, error: say('Uyku süresi 1 dk ile 24 saat arasında olmalıdır.', 'Sleep duration must be between 1 min and 24 hours.') };
        return { ok: true, bed: bedDate.toISOString(), wake: wakeDate.toISOString(), minutes };
    }
    function recordManual({ date, bedTime, wakeTime } = {}) {
        if (!enabled()) return { ok: false, error: say('Uyku takibi aktif değil.', 'Sleep tracking is not active.') };
        const built = buildManualInterval(date, bedTime, wakeTime);
        if (!built.ok) return built;
        const diary = [...(DataManager.getProfile().sleepDiary || [])];
        const entry = { id: new Date().toISOString() + '-m', bed: built.bed, wake: built.wake, concerns: [], manual: true };
        const last = diary[diary.length - 1];
        if (last && !last.wake) diary.splice(diary.length - 1, 0, entry);
        else diary.push(entry);
        persist(diary);
        concernsEntryId = entry.id;
        render();
        if (typeof renderList === 'function') { try { renderList(); } catch (_) {} }
        if (typeof updateHeaderStats === 'function') { try { updateHeaderStats(); } catch (_) {} }
        return { ok: true, entry };
    }
    function record(kind) {
        const diary = [...(DataManager.getProfile().sleepDiary || [])];
        const last = diary[diary.length - 1];
        if (!enabled() || !['bed', 'wake'].includes(kind)) return false;
        if (kind === 'bed' && last && !last.wake) return false;
        if (kind === 'wake' && (!last || last.wake)) return false;
        const now = new Date().toISOString();
        if (kind === 'bed') diary.push({ id: now, bed: now, concerns: [] });
        else diary[diary.length - 1] = { ...last, wake: now };
        persist(diary);
        concernsEntryId = kind === 'wake' ? last.id : null;
        render();
        if (typeof renderList === 'function') { try { renderList(); } catch (_) {} }
        if (typeof updateHeaderStats === 'function') { try { updateHeaderStats(); } catch (_) {} }
        return true;
    }
    function render() {
        refreshBars();
        const homeValue = document.getElementById('todaySummarySleep');
        if (homeValue) {
            const diary = DataManager.getProfile().sleepDiary || [];
            const pending = diary.length && !diary[diary.length - 1].wake;
            homeValue.textContent = pending ? say('Sürüyor', 'In progress') : completed()[0] ? compactDuration(completed()[0]) : '—';
        }
        const root = document.getElementById('sleepTracker');
        if (!root) return;
        const wasOpen = document.getElementById('sleepDetails')?.open || false;
        const prevManualDate = document.getElementById('sleepManualDate')?.value || '';
        const prevManualBed = document.getElementById('sleepManualBedTime')?.value || '';
        const prevManualWake = document.getElementById('sleepManualWakeTime')?.value || '';
        root.hidden = false;
        root.replaceChildren();
        if (root.hidden) return;
        let content = root;
        function el(tag, text, parent = content) {
            const node = document.createElement(tag);
            if (text) node.textContent = text;
            parent.appendChild(node);
            return node;
        }
        function icon(name, parent) {
            const node = el('i', '', parent);
            node.className = 'ph-fill ph-' + name;
            node.setAttribute('aria-hidden', 'true');
        }
        const details = el('details');
        details.id = 'sleepDetails';
        details.open = wasOpen;
        const summary = el('summary', '', details);
        summary.className = 'glk-orange-divider glk-orange-divider--summary';
        const heading = el('span', '', summary);
        const handle = el('i', '', heading);
        handle.className = 'ph-bold ph-dots-six-vertical drag-handle';
        handle.setAttribute('aria-hidden', 'true');
        icon('moon-stars', heading);
        const title = el('span', say('UYKU TAKİBİ', 'SLEEP TRACKING'), heading);
        title.dataset.testTr = 'UYKU TAKİBİ';
        title.dataset.testEn = 'SLEEP TRACKING';
        icon('caret-down', summary);
        summary.addEventListener('click', event => toggleSmartSection('sleepDetails', event));
        content = el('div', '', details);
        content.className = 'sleep-body';
        if (!enabled()) {
            el('p', say('Uyku ve uyanma saatlerini kaydetmek için uyku takibini etkinleştir.', 'Enable sleep tracking to record sleep and wake times.'));
            const setup = el('button', say('UYKU TAKİBİNİ AYARLA', 'SET UP SLEEP TRACKING'));
            setup.type = 'button';
            setup.className = 'sleep-action';
            setup.addEventListener('click', () => window.ProfilePage ? window.ProfilePage.open('tracking') : window.ClinicalProfileWizard.openSleepSetup());
            return;
        }
        const a = answers();
        const schedule = el('div');
        schedule.className = 'sleep-schedule';
        for (const [glyph, tr, en, value] of [['moon', 'Genel uyuma', 'Usual bedtime', a.bed], ['sun-horizon', 'Genel uyanma', 'Usual wake time', a.wake]]) {
            const item = el('div', '', schedule);
            icon(glyph, item);
            el('small', say(tr, en), item);
            el('strong', value || '—', item);
        }
        const diary = DataManager.getProfile().sleepDiary || [];
        const last = diary[diary.length - 1];
        const pending = last && !last.wake;
        const actions = el('div');
        actions.className = 'sleep-actions';
        for (const [kind, tr, en] of [['bed', 'UYKU KAYDINI BAŞLAT', 'START SLEEP RECORD'], ['wake', 'UYKU KAYDINI BİTİR', 'END SLEEP RECORD']]) {
            const button = el('button', '', actions);
            icon(kind === 'bed' ? 'moon-stars' : 'sun-horizon', button);
            el('span', say(tr, en), button);
            button.className = 'sleep-action sleep-action-' + kind;
            button.type = 'button';
            button.disabled = kind === 'bed' ? !!pending : !pending;
            button.addEventListener('click', () => {
                try { record(kind); }
                catch { message.textContent = say('Kaydedilemedi. Tekrar dene.', 'Could not save. Please try again.'); }
            });
        }
        const hint = el('p', say('Tek dokunuşla şu anki saati kaydet veya aşağıdan manuel saat gir.', 'Tap to record the current time or enter sleep times manually below.'));
        hint.className = 'sleep-hint';

        const manualBox = el('section', '', content);
        manualBox.id = 'sleepManualEntry';
        manualBox.className = 'sleep-manual-entry';
        const manualHeader = el('div', '', manualBox);
        manualHeader.className = 'sleep-manual-header';
        icon('clock-countdown', manualHeader);
        el('h4', say('MANUEL SAAT GİRİŞİ', 'MANUAL TIME ENTRY'), manualHeader);

        const manualGrid = el('div', '', manualBox);
        manualGrid.className = 'sleep-manual-grid';

        const makeManualField = (id, trLabel, enLabel, type, initialVal) => {
            const fieldWrap = el('div', '', manualGrid);
            fieldWrap.className = 'sleep-manual-field' + (type === 'date' ? ' sleep-manual-field--date' : '');
            const lbl = el('label', say(trLabel, enLabel), fieldWrap);
            lbl.className = 'sleep-manual-label';
            lbl.htmlFor = id;
            const inp = el('input', '', fieldWrap);
            inp.id = id;
            inp.type = type;
            inp.value = initialVal;
            inp.setAttribute('aria-label', say(trLabel, enLabel));
            inp.dataset.testAriaLabelTr = trLabel;
            inp.dataset.testAriaLabelEn = enLabel;
            return inp;
        };

        const dateInp = makeManualField('sleepManualDate', 'Uyanma tarihi', 'Wake date', 'date', prevManualDate || localTodayISO());
        const bedInp = makeManualField('sleepManualBedTime', 'Uyku başlangıcı', 'Sleep start', 'time', prevManualBed || a.bed || '23:00');
        const wakeInp = makeManualField('sleepManualWakeTime', 'Uyku bitişi', 'Sleep end', 'time', prevManualWake || a.wake || '07:00');

        const manualFooter = el('div', '', manualBox);
        manualFooter.className = 'sleep-manual-footer';
        const previewEl = el('div', '', manualFooter);
        previewEl.id = 'sleepManualPreview';
        previewEl.className = 'sleep-manual-preview';
        const saveManualBtn = el('button', '', manualFooter);
        saveManualBtn.id = 'sleepManualSaveBtn';
        saveManualBtn.type = 'button';
        saveManualBtn.className = 'sleep-manual-save-btn';
        icon('floppy-disk', saveManualBtn);
        el('span', say('MANUEL UYKU KAYDET', 'SAVE MANUAL SLEEP'), saveManualBtn);

        const updateManualPreview = () => {
            const check = buildManualInterval(dateInp.value, bedInp.value, wakeInp.value);
            if (check.ok) {
                const hrs = Math.floor(check.minutes / 60), mins = check.minutes % 60;
                previewEl.textContent = `${say('Süre', 'Duration')}: ${hrs} ${say('sa', 'h')} ${mins} ${say('dk', 'min')}`;
                previewEl.classList.remove('is-invalid');
                saveManualBtn.disabled = false;
            } else {
                previewEl.textContent = check.error;
                previewEl.classList.add('is-invalid');
                saveManualBtn.disabled = true;
            }
        };
        [dateInp, bedInp, wakeInp].forEach(inp => {
            inp.addEventListener('input', updateManualPreview);
            inp.addEventListener('change', updateManualPreview);
        });
        updateManualPreview();

        saveManualBtn.addEventListener('click', () => {
            try {
                const res = recordManual({ date: dateInp.value, bedTime: bedInp.value, wakeTime: wakeInp.value });
                if (!res.ok) {
                    message.textContent = res.error;
                    return;
                }
                const nextStatus = document.querySelector('#sleepTracker [role="status"]');
                if (nextStatus) nextStatus.textContent = say('Manuel uyku kaydı kaydedildi.', 'Manual sleep record saved.');
                if (typeof showToast === 'function') showToast(say('Uyku kaydı eklendi.', 'Sleep record saved.'), 'success');
            } catch (_) {
                message.textContent = say('Kaydedilemedi. Tekrar dene.', 'Could not save. Please try again.');
            }
        });

        const message = el('p');
        message.setAttribute('role', 'status');
        const concernEntry = diary.find(item => item.wake && item.id === concernsEntryId);
        if (concernEntry) {
            const fieldset = el('fieldset');
            el('legend', say('Tamamlanan uyku kaydına durum ekle', 'Add concerns to the completed sleep entry'), fieldset);
            for (const [key, tr, en] of concerns) {
                const label = el('label', '', fieldset);
                const input = el('input', '', label);
                input.type = 'checkbox';
                input.checked = (concernEntry.concerns || []).includes(key);
                icon(({ falling: 'moon', waking: 'eye', tired: 'battery-low', nightUrination: 'drop' })[key], label);
                el('span', say(tr, en), label);
                input.addEventListener('change', () => {
                    const items = [...(DataManager.getProfile().sleepDiary || [])];
                    const index = items.findIndex(item => item.id === concernEntry.id);
                    if (index < 0) return;
                    const selected = new Set(items[index].concerns || []);
                    input.checked ? selected.add(key) : selected.delete(key);
                    items[index] = { ...items[index], concerns: [...selected] };
                    try { persist(items); refreshBars(); message.textContent = say('Kaydedildi.', 'Saved.'); }
                    catch { input.checked = !input.checked; message.textContent = say('Kaydedilemedi. Tekrar dene.', 'Could not save. Please try again.'); }
                });
            }
        }
        const history = el('section');
        history.className = 'sleep-history';
        const sleepTitle = el('h3', say('SON UYKU SÜRESİ', 'LATEST SLEEP DURATION'), history);
        sleepTitle.className = 'glk-orange-divider glk-orange-divider--heading-tight';
        const bars = el('div', '', history);
        bars.id = 'sleepRecentBars';
        refreshBars();
    }
    function openModule() {
        concernsEntryId = null;
        render();
        setMainView('measurements', false);
        const details = document.getElementById('sleepDetails');
        if (!details) return;
        if (!details.open) toggleSmartSection('sleepDetails');
        details.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const summary = details.querySelector('summary');
        if (summary) summary.focus({ preventScroll: true });
    }
    function hideConcerns() {
        concernsEntryId = null;
        render();
    }
    window.SleepTracker = { render, record, recordManual, enabled, openModule, hideConcerns, completed, duration, chartHTML, historyRecords, historyCardHTML, openHomeDetails };
    document.addEventListener('DOMContentLoaded', () => {
        render();
        document.getElementById('todaySleepAdd')?.addEventListener('click', event => {
            event.stopPropagation();
            openModule();
        });
        const row = document.getElementById('todaySleepRow');
        if (row) {
            row.addEventListener('click', event => { if (!event.target.closest('button')) openHomeDetails(); });
            row.addEventListener('keydown', event => {
                if (event.target === row && ['Enter', ' '].includes(event.key)) { event.preventDefault(); openHomeDetails(); }
            });
        }
        document.getElementById('sleepSummaryClose')?.addEventListener('click', () => document.getElementById('sleepSummaryDialog').close());
    });
    window.addEventListener('storage', event => {
        if (event.key === 'userProfile' || event.key === null) {
            DataManager.init();
            render();
        }
    });
})();
