/* GLK●AI Frame-Integrated App-Owned Date, Time, Measure, Color & List Pickers.
   100% App-Owned — Zero OS calendars, clocks, keyboards, or native dropdowns.
   Senior-friendly (52–54px) rails & list rows; module-colored outer chassis. */
(() => {
    'use strict';
    const en = () => window.GLKOAITestLanguage?.currentLang === 'en';
    const say = (tr, eng) => en() ? eng : tr;
    const pad = n => String(n).padStart(2, '0');
    const make = (tag, cls, text) => {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined) n.textContent = text;
        return n;
    };
    const clearChildren = node => {
        if (typeof node.replaceChildren === 'function') node.replaceChildren();
        else while (node.firstChild) node.removeChild(node.firstChild);
    };
    const daysInMonth = (y, m) => new Date(Number(y), Number(m), 0).getDate();

    const inputLabel = input => {
        const source = input.profileTemporalSource || input;
        const lang = en() ? 'en' : 'tr';
        const localized = source.getAttribute?.(`data-test-aria-label-${lang}`);
        const base = localized || source.labels?.[0]?.textContent?.trim() || source.getAttribute?.('aria-label') || say('Tarih / Saat', 'Date / Time');
        const role = input.dataset?.profileTemporalPart;
        return role ? base + ' · ' + (role === 'date' ? say('Tarih', 'Date') : say('Saat', 'Time')) : base;
    };

    function inferModule(el) {
        if (!el) return 'default';
        if (window.UniversalWheel?.inferModule) {
            const m = window.UniversalWheel.inferModule(el);
            if (m && m !== 'default') return m;
        }
        const t = el.closest?.('[data-temporal-theme]')?.dataset?.temporalTheme
            || el.closest?.('[data-choice-theme]')?.dataset?.choiceTheme;
        if (t === 'food') return 'nutrition';
        if (t === 'medication') return 'medication';
        if (t === 'activity') return 'activity';
        if (t === 'reminder') return 'reminder';
        if (el.closest?.('#profileOverlay, #profileWizardDialog')) return 'profile';
        if (el.closest?.('#reportSection, #healthReportDialog')) return 'report';
        return 'default';
    }

    function attachHoldRepeat(btn, action) {
        let timer = null, interval = null, fired = false;
        const stop = () => { clearTimeout(timer); clearInterval(interval); timer = null; interval = null; };
        btn.addEventListener('pointerdown', e => {
            if (e.button !== 0) return;
            fired = false;
            stop();
            timer = setTimeout(() => { fired = true; action(); interval = setInterval(action, 95); }, 340);
        });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => btn.addEventListener(ev, stop));
        btn.addEventListener('click', e => {
            e.preventDefault();
            if (fired) { fired = false; return; }
            action();
        });
    }

    let activeDate;

    function button(text, fn, label) {
        const b = make('button', 'profile-input-button', text);
        b.type = 'button';
        if (label) b.setAttribute('aria-label', label);
        b.onclick = fn;
        return b;
    }

    function localDate(offset = 0) {
        const d = new Date();
        d.setDate(d.getDate() + offset);
        return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    }

    function emit(input, value) {
        input.value = value;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function dateValue(y, m, d, precision = 'full') {
        const ys = String(y);
        if (!/^\d{4}$/.test(ys) || Number(ys) < 1) return null;
        if (precision === 'year') return ys;
        if (!m || Number(m) > 12 || Number(m) < 1) return null;
        if (precision === 'month') return ys + '-' + pad(m);
        if (!d || Number(d) < 1 || Number(d) > daysInMonth(Number(ys), Number(m))) return null;
        return ys + '-' + pad(m) + '-' + pad(d);
    }

    function normalizeText(q) {
        return String(q || '').trim().toLocaleLowerCase(en() ? 'en' : 'tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
    }

    // 1. APP-OWNED SELECTION LIST DIALOG (Zero native <select>, large >=50px rows, flush bottom dock)
    function pick(items, { title = '', label = '', selected = '', onDone, parent = null, host = null, allowEmpty = false, theme = '', labelProvider = null, itemsProvider = null, searchable = false, searchPlaceholder = null, searchLabel = null, noResultsLabel = null } = {}) {
        if (!items.length) return;
        if (activeDate && activeDate !== parent && !activeDate.finish()) return;
        const effectiveSearchable = !!searchable || items.length >= 8;
        const headingText = title || label || say('Seçim', 'Selection');
        const returnFocus = document.activeElement;
        const root = document.body;
        const panel = make('dialog', 'glk-instrument-dialog glk-instrument-dialog--choice app-choice-popover');
        const mod = theme === 'food' ? 'nutrition' : (theme || 'default');
        panel.dataset.glkModule = mod;
        panel.dataset.choiceTheme = theme || 'default';
        panel.setAttribute('aria-label', headingText);

        let currentVal = selected;

        const header = make('header', 'glk-inst-header');
        const tab = make('div', 'glk-inst-tab');
        const titleIcon = make('i', 'ph-fill ph-list-bullets');
        titleIcon.setAttribute('aria-hidden', 'true');
        const titleText = make('h3', '', headingText);
        tab.append(titleIcon, titleText);
        const closeBtn = make('button', 'glk-inst-close');
        closeBtn.type = 'button';
        closeBtn.setAttribute('aria-label', say('Kapat', 'Close'));
        closeBtn.innerHTML = '<i class="ph-bold ph-x" aria-hidden="true"></i>';
        closeBtn.onclick = () => finish(false);
        header.append(tab, closeBtn);

        const body = make('div', 'glk-inst-body glk-inst-body--choice');
        const search = effectiveSearchable ? make('input', 'glk-choice-search') : null;
        if (search) {
            search.type = 'search';
            search.autocomplete = 'off';
            search.setAttribute('aria-label', searchLabel?.() || say('Listede ara', 'Search list'));
            search.placeholder = searchPlaceholder?.() || say('Listede ara...', 'Search list...');
            body.appendChild(search);
        }

        const listEl = make('div', 'glk-choice-list');
        listEl.setAttribute('role', 'listbox');
        listEl.setAttribute('aria-label', headingText);
        body.appendChild(listEl);

        const status = effectiveSearchable ? make('p', 'app-choice-empty', noResultsLabel?.() || say('Sonuç bulunamadı', 'No results found')) : null;
        if (status) {
            status.setAttribute('role', 'status');
            status.hidden = true;
            body.appendChild(status);
        }

        const dock = make('footer', 'glk-inst-dock');
        const cancelBtn = make('button', 'glk-dock-btn glk-dock-btn--cancel');
        cancelBtn.type = 'button';
        cancelBtn.innerHTML = `<i class="ph-bold ph-x" aria-hidden="true"></i><span>${say('İPTAL', 'CANCEL')}</span>`;
        cancelBtn.onclick = () => finish(false);

        const applyBtn = make('button', 'glk-dock-btn glk-dock-btn--apply');
        applyBtn.type = 'button';
        applyBtn.innerHTML = `<i class="ph-bold ph-check" aria-hidden="true"></i><span>${say('UYGULA', 'APPLY')}</span>`;
        applyBtn.onclick = () => finish(true);
        dock.append(cancelBtn, applyBtn);

        panel.append(header, body, dock);
        root.appendChild(panel);

        const filterFallback = query => {
            const q = normalizeText(query);
            return q ? items.filter(it => normalizeText(it.label).includes(q)) : items;
        };
        const currentItems = () => itemsProvider?.(search?.value || '') || filterFallback(search?.value || '');

        const renderRows = list => {
            clearChildren(listEl);
            const filtered = list.filter(it => allowEmpty || it.value !== '');
            if (status) status.hidden = filtered.length > 0;
            listEl.hidden = filtered.length === 0;
            if (!filtered.length) return;
            if (!filtered.some(it => it.value === currentVal)) currentVal = filtered[0].value;
            let activeBtn = null;
            for (const item of filtered) {
                const row = make('button', 'glk-choice-row');
                row.type = 'button';
                row.setAttribute('role', 'option');
                const isSelected = item.value === currentVal;
                row.setAttribute('aria-selected', String(isSelected));
                const txt = make('span', 'glk-choice-row-text', item.label);
                const check = make('i', 'ph-bold ph-check glk-choice-check');
                check.setAttribute('aria-hidden', 'true');
                row.append(txt, check);
                row.onclick = () => {
                    currentVal = item.value;
                    listEl.querySelectorAll('.glk-choice-row').forEach(r => r.setAttribute('aria-selected', String(r === row)));
                };
                row.ondblclick = () => {
                    currentVal = item.value;
                    finish(true);
                };
                if (isSelected) activeBtn = row;
                listEl.appendChild(row);
            }
            if (activeBtn) requestAnimationFrame(() => activeBtn.scrollIntoView({ block: 'nearest' }));
        };

        const finish = (accept = false) => {
            if (!panel.isConnected) return true;
            panel.close();
            if (activeDate?.panel === panel) activeDate = parent;
            panel.remove();
            if (returnFocus?.isConnected) returnFocus.focus();
            if (accept === true) onDone?.(currentVal);
            return true;
        };

        search?.addEventListener('input', () => renderRows(currentItems()));
        panel.profileLanguageRefresh = () => {
            const name = labelProvider?.() || label || title || say('Seçim', 'Selection');
            titleText.textContent = name;
            panel.setAttribute('aria-label', name);
            listEl.setAttribute('aria-label', name);
            closeBtn.setAttribute('aria-label', say('Kapat', 'Close'));
            if (search) {
                search.setAttribute('aria-label', searchLabel?.() || say('Listede ara', 'Search list'));
                search.placeholder = searchPlaceholder?.() || say('Listede ara...', 'Search list...');
            }
            if (status) status.textContent = noResultsLabel?.() || say('Sonuç bulunamadı', 'No results found');
            cancelBtn.innerHTML = `<i class="ph-bold ph-x" aria-hidden="true"></i><span>${say('İPTAL', 'CANCEL')}</span>`;
            applyBtn.innerHTML = `<i class="ph-bold ph-check" aria-hidden="true"></i><span>${say('UYGULA', 'APPLY')}</span>`;
            renderRows(currentItems());
        };
        panel.addEventListener('cancel', e => { e.preventDefault(); finish(false); });
        renderRows(currentItems());
        panel.showModal();
        activeDate = { box: panel, panel, finish: () => finish(false) };
    }

    function nativeChoice(select, host = null, settings = {}) {
        select.dataset.profileChoiceReady = '1';
        select.hidden = true;
        select.tabIndex = -1;
        select.setAttribute('aria-hidden', 'true');
        const field = make('input', 'profile-choice-display');
        field.type = 'text';
        field.readOnly = true;
        field.setAttribute('inputmode', 'none');
        field.dataset.profileInputReady = '1';
        const labels = [...(select.labels || [])];
        const choiceHost = host || select.closest('.app-choice-surface') || select.closest('#medicineEditorDialog');
        if (select.id) {
            field.id = select.id + 'Display';
            labels.forEach(l => { l.htmlFor = field.id; });
        }
        const describedBy = select.getAttribute?.('aria-describedby');
        if (describedBy) field.setAttribute('aria-describedby', describedBy);
        const accessibleLabel = () => {
            const lang = window.GLKOAITestLanguage?.currentLang;
            const localized = lang && select.getAttribute(`data-test-aria-label-${lang}`);
            return localized || select.getAttribute('aria-label') || labels[0]?.textContent?.trim() || select.closest('.profile-field')?.querySelector('label')?.textContent?.trim() || say('Seçim', 'Selection');
        };
        field.setAttribute('aria-label', accessibleLabel());
        field.setAttribute('aria-haspopup', 'dialog');
        select.after(field);
        const refresh = () => {
            field.value = [...select.options].find(o => o.value === select.value)?.textContent || '';
            field.disabled = select.disabled;
            field.setAttribute('aria-label', accessibleLabel());
        };
        select.profileChoiceRefresh = refresh;
        select.profileRefresh = refresh;
        refresh();
        select.addEventListener('change', refresh);
        const pickerItems = (query = '') => {
            const normalized = normalizeText(query);
            const items = [...select.options]
                .filter(o => (o.value || settings.allowEmpty) && !o.disabled && !o.parentElement?.disabled)
                .map(o => ({ value: o.value, label: o.textContent }))
                .filter(item => !normalized || normalizeText(item.label).includes(normalized));
            if (choiceHost && !settings.keepOrder) {
                items.sort((a, b) => Number(b.value === 'custom') - Number(a.value === 'custom') || a.label.localeCompare(b.label, en() ? 'en' : 'tr'));
            }
            return items;
        };
        field.onclick = () => {
            field.focus();
            select.dispatchEvent(new Event('profile-choice-open'));
            const items = pickerItems();
            if (!items.length) return;
            const labelText = field.getAttribute('aria-label');
            pick(items, {
                allowEmpty: settings.allowEmpty,
                theme: settings.theme || inferChoiceTheme(select),
                title: labelText,
                label: labelText,
                labelProvider: accessibleLabel,
                itemsProvider: pickerItems,
                searchable: !!settings.searchable,
                searchPlaceholder: () => settings.searchable ? say('Aktivite türlerinde ara...', 'Search activity types...') : say('Listede ara...', 'Search list...'),
                searchLabel: () => settings.searchable ? say('Aktivite türlerinde ara', 'Search activity types') : say('Listede ara', 'Search list'),
                noResultsLabel: () => say('Eşleşen sonuç bulunamadı', 'No matching results found'),
                selected: select.value,
                host: choiceHost,
                parent: select.closest('dialog') === activeDate?.panel ? activeDate : null,
                onDone: value => {
                    select.value = value;
                    select.dispatchEvent(new Event('change', { bubbles: true }));
                    refresh();
                }
            });
        };
        field.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); field.onclick(); } };
    }

    // 2. APP-OWNED COLOR PICKER (Frame-Integrated Dock)
    function enhanceColor(input) {
        if (input.dataset.profileColorReady || input.type !== 'color') return;
        input.dataset.profileColorReady = '1';
        const host = input.closest('dialog') || document.body;
        const wrap = make('span', 'app-color-surface');
        const trigger = make('button', 'app-color-trigger');
        const chip = make('span', 'app-color-chip');
        const value = make('span', 'app-color-value');
        const panel = make('dialog', 'glk-instrument-dialog profile-color-popover');
        panel.dataset.glkModule = 'medication';

        const header = make('header', 'glk-inst-header');
        const tab = make('div', 'glk-inst-tab');
        const icon = make('i', 'ph-fill ph-palette');
        icon.setAttribute('aria-hidden', 'true');
        const title = make('h3', '', say('RENK SEÇ', 'CHOOSE COLOR'));
        title.id = 'medicineColorPickerTitle';
        tab.append(icon, title);
        const closeBtn = make('button', 'glk-inst-close');
        closeBtn.type = 'button';
        closeBtn.innerHTML = '<i class="ph-bold ph-x" aria-hidden="true"></i>';
        closeBtn.onclick = () => finish(false);
        header.append(tab, closeBtn);

        const body = make('div', 'glk-inst-body');
        const palette = make('div', 'app-color-palette');
        const customLabel = make('label', 'app-color-custom-label', say('Özel renk (HEX)', 'Custom color (HEX)'));
        const hex = make('input', 'app-color-hex');
        const error = make('small', 'glk-inst-error');

        const presets = [
            ['#a78bfa', 'Lila', 'Lavender'], ['#10b981', 'Yeşil', 'Green'], ['#ef4444', 'Kırmızı', 'Red'], ['#eab308', 'Sarı', 'Yellow'],
            ['#3b82f6', 'Mavi', 'Blue'], ['#8b5cf6', 'Mor', 'Purple'], ['#d946ef', 'Pembe', 'Pink'], ['#f97316', 'Turuncu', 'Orange'],
            ['#06b6d4', 'Camgöbeği', 'Cyan'], ['#84cc16', 'Açık yeşil', 'Light green'], ['#64748b', 'Gri', 'Gray'], ['#ffffff', 'Beyaz', 'White']
        ];
        let draft = input.value || '#a78bfa';
        input.before(wrap);
        wrap.append(input);
        input.classList.add('profile-color-source');
        input.hidden = true;
        input.setAttribute('aria-hidden', 'true');
        input.tabIndex = -1;
        trigger.type = 'button';
        if (input.id) {
            trigger.id = input.id + 'Display';
            [...(input.labels || [])].forEach(l => { l.htmlFor = trigger.id; });
        }
        trigger.append(chip);
        trigger.setAttribute('aria-haspopup', 'dialog');
        panel.setAttribute('aria-labelledby', title.id);
        palette.setAttribute('role', 'radiogroup');
        palette.setAttribute('aria-label', say('Hazır renkler', 'Preset colors'));
        hex.type = 'text';
        hex.inputMode = 'text';
        hex.autocomplete = 'off';
        hex.maxLength = 7;
        hex.spellcheck = false;
        error.setAttribute('role', 'status');
        customLabel.hidden = true;
        customLabel.appendChild(hex);
        body.append(palette, customLabel, error);

        const dock = make('footer', 'glk-inst-dock');
        const cancel = make('button', 'glk-dock-btn glk-dock-btn--cancel');
        cancel.type = 'button';
        cancel.innerHTML = `<i class="ph-bold ph-x" aria-hidden="true"></i><span>${say('İPTAL', 'CANCEL')}</span>`;
        cancel.onclick = () => finish(false);
        const done = make('button', 'glk-dock-btn glk-dock-btn--apply');
        done.type = 'button';
        done.innerHTML = `<i class="ph-bold ph-check" aria-hidden="true"></i><span>${say('UYGULA', 'APPLY')}</span>`;
        done.onclick = () => finish(true);
        dock.append(cancel, done);

        panel.append(header, body, dock);
        wrap.append(trigger);

        const refresh = () => {
            const matched = presets.find(([c]) => c.toLowerCase() === String(input.value || '#a78bfa').toLowerCase());
            const colorName = matched ? say(matched[1], matched[2]) : say('Seçili renk', 'Selected color');
            trigger.setAttribute('aria-label', say('Renk', 'Color') + ': ' + colorName);
            trigger.title = colorName;
            chip.style.backgroundColor = input.value || '#a78bfa';
            value.textContent = '';
        };
        const draw = (focusColor = '') => {
            palette.replaceChildren();
            const selected = presets.findIndex(([color]) => color.toLowerCase() === draft.toLowerCase());
            const tabStop = selected >= 0 ? selected : 0;
            for (const [index, [color, tr, eng]] of presets.entries()) {
                const item = make('button', 'app-color-swatch');
                item.type = 'button';
                item.style.setProperty('--app-color', color);
                item.dataset.color = color;
                item.setAttribute('role', 'radio');
                item.setAttribute('aria-label', say(tr, eng));
                item.setAttribute('aria-checked', String(index === selected));
                item.tabIndex = index === tabStop ? 0 : -1;
                item.onclick = () => { draft = color; hex.value = color; draw(color); };
                palette.appendChild(item);
            }
            if (focusColor) palette.querySelector(`[data-color="${focusColor}"]`)?.focus();
        };
        const finish = accept => {
            if (accept) {
                let normalized = hex.value.trim() || draft;
                if (!normalized.startsWith('#')) normalized = '#' + normalized;
                if (!/^#[a-f0-9]{6}$/i.test(normalized)) {
                    error.textContent = say('Altı haneli HEX renk kodu girin.', 'Enter a six-digit HEX color.');
                    hex.focus();
                    return false;
                }
                input.value = normalized.toLowerCase();
                input.dispatchEvent(new Event('input', { bubbles: true }));
                input.dispatchEvent(new Event('change', { bubbles: true }));
                refresh();
            }
            panel.close();
            panel.remove();
            trigger.focus();
            return true;
        };
        const open = () => {
            draft = input.value || '#a78bfa';
            hex.value = draft;
            error.textContent = '';
            draw();
            if (panel.parentElement !== document.body) document.body.appendChild(panel);
            panel.showModal();
        };
        trigger.onclick = open;
        trigger.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } };
        hex.addEventListener('input', () => {
            const raw = hex.value.trim();
            if (/^#?[a-f0-9]{6}$/i.test(raw)) { draft = raw.startsWith('#') ? raw : '#' + raw; draw(); }
            error.textContent = '';
        });
        panel.addEventListener('cancel', e => { e.preventDefault(); finish(false); });
        input.profileColorRefresh = refresh;
        input.profileColorLanguageRefresh = () => {
            title.textContent = say('RENK SEÇ', 'CHOOSE COLOR');
            palette.setAttribute('aria-label', say('Hazır renkler', 'Preset colors'));
            customLabel.firstChild.textContent = say('Özel renk (HEX)', 'Custom color (HEX)');
            cancel.innerHTML = `<i class="ph-bold ph-x" aria-hidden="true"></i><span>${say('İPTAL', 'CANCEL')}</span>`;
            done.innerHTML = `<i class="ph-bold ph-check" aria-hidden="true"></i><span>${say('UYGULA', 'APPLY')}</span>`;
            if (panel.open) draw();
        };
        refresh();
    }

    function enhanceColorInputs(root = document) {
        for (const input of [...(root.matches?.('input[type=color]') ? [root] : []), ...(root.querySelectorAll?.('input[type=color]') || [])]) enhanceColor(input);
    }

    // 3. APP-OWNED PROFILE MEASURE INPUT -> Routes cleanly to Unified Digital Keypad Instrument (ZERO 10,000-option wheel!)
    function measure(input) {
        const key = (input.id || '').split('-').at(-1);
        const isHeight = key === 'height';
        const bodyValue = ['height', 'weight', 'waist'].includes(key);
        const minutes = /duration$|exerciseTarget$/.test(key);
        const quantity = /(waterTarget|calorieTarget|fluidAmount)$/.test(key);
        const year = key === 'year';
        const integer = !bodyValue;
        const minVal = year ? Math.min(new Date().getFullYear() - 125, Number(input.value) || new Date().getFullYear()) : isHeight ? 30 : (bodyValue || minutes || quantity ? 1 : 0);
        const maxVal = year ? Math.max(new Date().getFullYear(), Number(input.value) || 0) : isHeight ? 300 : quantity ? 9999 : ['age', 'tobaccoYears'].includes(key) ? 125 : 999;
        const unitLabel = () => quantity ? (/calorieTarget$/.test(key) ? 'kcal' : 'ml') : minutes ? say('dk', 'min') : year || key === 'tobaccoYears' ? say('yıl', 'yr') : key === 'age' ? say('yaş', 'yrs') : key === 'weight' ? 'kg' : ['height', 'waist'].includes(key) ? 'cm' : '';
        const step = quantity ? 50 : bodyValue ? 0.5 : 1;

        const box = make('div', 'profile-measure-input');
        const field = make('input', 'profile-measure-display');
        input.before(box);
        box.appendChild(input);
        input.classList.add('profile-value-source');
        input.setAttribute('aria-hidden', 'true');
        input.step = integer ? '1' : 'any';
        field.type = 'text';
        field.readOnly = true;
        field.setAttribute('inputmode', 'none');
        field.dataset.profileInputReady = '1';
        field.setAttribute('aria-label', input.getAttribute('aria-label') || say('Değer', 'Value'));
        field.setAttribute('aria-haspopup', 'dialog');
        box.appendChild(field);

        const format = val => {
            if (val === '' || val == null) return '';
            const n = Number(String(val).replace(',', '.'));
            if (!Number.isFinite(n)) return '';
            const u = unitLabel();
            if (integer) return Math.round(n) + (u ? ' ' + u : '');
            const fixed = n.toFixed(1);
            return (en() ? fixed : fixed.replace('.', ',')) + (u ? ' ' + u : '');
        };

        const open = () => {
            const mod = quantity ? (/calorieTarget$/.test(key) ? 'nutrition' : 'water') : minutes ? 'activity' : bodyValue ? 'body' : 'profile';
            if (window.UniversalWheel?.openCustomNumeric) {
                window.UniversalWheel.openCustomNumeric({
                    title: input.getAttribute('aria-label') || say('Değer Girişi', 'Enter Value'),
                    value: input.value,
                    unit: unitLabel(),
                    min: minVal,
                    max: maxVal,
                    step,
                    allowDecimal: !integer,
                    maxDecimals: 1,
                    module: mod,
                    onApply: val => {
                        if (val === '') {
                            field.value = '';
                            if (input.value !== '') emit(input, '');
                            return;
                        }
                        const num = Number(String(val).replace(',', '.'));
                        const out = integer ? String(Math.round(num)) : String(Number(num.toFixed(1)));
                        field.value = format(out);
                        if (input.value !== out) emit(input, out);
                    }
                });
            }
        };

        field.onclick = open;
        field.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } };
        input.profileRefresh = () => { field.value = format(input.value); field.disabled = input.disabled; };
        input.profileLanguageRefresh = () => { field.value = format(input.value); };
        input.addEventListener('input', input.profileRefresh);
        input.addEventListener('change', input.profileRefresh);
        field.value = format(input.value);
    }

    function numeric(input) { measure(input); }

    // 4. APP-OWNED SENIOR-FRIENDLY 3-ROW DIGITAL DATE PICKER (TARİH SEÇ — ZERO 35-day tiny grid!)
    function calendar(input) {
        const birth = /-birth$/.test(input.id || '');
        const history = /-(when|onset)$/.test(input.id || '') || /pf-(tests|vaccines)-/.test(input.id || '') || input.dataset.profileDateHistory === '1';
        const allowBlank = birth || history;
        const inProfileForm = !!input.closest?.('#profileOverlay, #profileWizardDialog');
        const box = make('div', 'profile-date-input' + (inProfileForm ? ' profile-date-input--with-icon' : ''));
        const panel = make('dialog', 'glk-instrument-dialog glk-instrument-dialog--date profile-date-popover' + (birth ? ' profile-birth-date-popover' : ''));
        const error = make('small', 'glk-inst-error');
        error.setAttribute('role', 'status');

        input.before(box);
        box.appendChild(input);
        input.classList.add('profile-value-source');
        input.dataset.profileDateKind = input.type;
        if (!input.dataset.profileTemporalReady || history) input.type = 'text';
        if (input.dataset.profileInitialValue) {
            input.value = input.dataset.profileInitialValue;
            delete input.dataset.profileInitialValue;
        }
        const original = input.value;
        input.setAttribute('aria-hidden', 'true');

        const field = make('input', 'profile-date-display');
        field.type = 'text';
        field.readOnly = true;
        field.setAttribute('inputmode', 'none');
        field.dataset.profileInputReady = '1';
        field.placeholder = say('GG.AA.YYYY', 'DD.MM.YYYY');
        field.setAttribute('aria-label', inputLabel(input));
        field.setAttribute('aria-haspopup', 'dialog');
        field.setAttribute('aria-expanded', 'false');
        panel.setAttribute('aria-label', inputLabel(input));
        panel.hidden = true;
        box.append(field);
        if (inProfileForm) {
            const calBadge = make('i', 'ph-bold ph-calendar-blank profile-date-icon');
            calBadge.setAttribute('aria-hidden', 'true');
            box.appendChild(calBadge);
        }

        const header = make('header', 'glk-inst-header');
        const tab = make('div', 'glk-inst-tab');
        const calIcon = make('i', 'ph-fill ph-calendar-blank');
        calIcon.setAttribute('aria-hidden', 'true');
        const calTitleText = make('h3', '', say('TARİH SEÇ', 'SELECT DATE'));
        tab.append(calIcon, calTitleText);
        const calClose = make('button', 'glk-inst-close');
        calClose.type = 'button';
        calClose.setAttribute('aria-label', say('Kapat', 'Close'));
        calClose.innerHTML = '<i class="ph-bold ph-x" aria-hidden="true"></i>';
        calClose.onclick = () => cancel();
        header.append(tab, calClose);

        const body = make('div', 'glk-inst-body');

        // Top quick Bugün | Dün bar (hidden for birth date)
        const quickBar = make('div', 'glk-seg-bar glk-date-quick');
        const todayBtn = make('button', '', say('Bugün', 'Today'));
        todayBtn.type = 'button';
        const yestBtn = make('button', '', say('Dün', 'Yesterday'));
        yestBtn.type = 'button';
        quickBar.append(todayBtn, yestBtn);
        if (birth) quickBar.hidden = true;
        body.appendChild(quickBar);

        // Optional history precision segmented bar
        let precision = 'full';
        let preserveBlankBirth = false;
        const precBar = history ? make('div', 'glk-seg-bar glk-date-precision-bar') : null;
        const precModes = [['full', 'Tam', 'Full'], ['month', 'Ay/Yıl', 'M/Y'], ['year', 'Yıl', 'Year'], ['text', 'Metin', 'Text']];
        if (precBar) {
            precModes.forEach(([val, tr, eng]) => {
                const b = make('button', '', say(tr, eng));
                b.type = 'button';
                b.dataset.prec = val;
                b.onclick = () => { precision = val; syncDateUI(); };
                precBar.appendChild(b);
            });
            body.appendChild(precBar);
        }

        const free = make('input', 'profile-history-text');
        free.type = 'text';
        free.dataset.profileInputReady = '1';
        free.placeholder = say('Örn: 2018 yazı', 'e.g. Summer 2018');
        free.setAttribute('aria-label', say('Yaklaşık tarih veya dönem', 'Approximate date or period'));
        free.hidden = true;

        const nowDate = new Date();
        let curYear = nowDate.getFullYear(), curMonth = nowDate.getMonth() + 1, curDay = nowDate.getDate();

        const makeRailRow = (labelTr, labelEn, onStep, onCenterTap) => {
            const wrap = make('div', 'glk-inst-field');
            const lbl = make('span', 'glk-inst-label', say(labelTr, labelEn));
            const rail = make('div', 'glk-inst-rail');
            const prev = make('button', 'glk-inst-endcap', '‹');
            prev.type = 'button';
            prev.setAttribute('aria-label', say('Önceki ', 'Previous ') + say(labelTr, labelEn));
            const valBtn = make('button', 'glk-inst-rail-val glk-inst-rail-val--btn', '');
            valBtn.type = 'button';
            if (onCenterTap) valBtn.onclick = onCenterTap;
            else valBtn.tabIndex = -1;
            const next = make('button', 'glk-inst-endcap', '›');
            next.type = 'button';
            next.setAttribute('aria-label', say('Sonraki ', 'Next ') + say(labelTr, labelEn));
            attachHoldRepeat(prev, () => { preserveBlankBirth = false; onStep(-1); syncDateUI(); });
            attachHoldRepeat(next, () => { preserveBlankBirth = false; onStep(1); syncDateUI(); });
            rail.append(prev, valBtn, next);
            wrap.append(lbl, rail);
            return { wrap, lbl, valBtn };
        };

        const thisYear = new Date().getFullYear();
        const minYear = thisYear - 125;
        const maxYear = thisYear + (birth ? 0 : 100);

        const dayRow = makeRailRow('GÜN', 'DAY', d => {
            const maxD = daysInMonth(curYear, curMonth);
            curDay = ((curDay - 1 + d + maxD) % maxD) + 1;
        });
        const monthRow = makeRailRow('AY', 'MONTH', d => {
            curMonth = ((curMonth - 1 + d + 12) % 12) + 1;
            curDay = Math.min(curDay, daysInMonth(curYear, curMonth));
        });
        const yearRow = makeRailRow('YIL', 'YEAR', d => {
            curYear = Math.max(minYear, Math.min(maxYear, curYear + d));
            curDay = Math.min(curDay, daysInMonth(curYear, curMonth));
        }, () => {
            if (!window.UniversalWheel?.openCustomNumeric) return;
            window.UniversalWheel.openCustomNumeric({
                title: say('YIL GİRİŞİ', 'ENTER YEAR'),
                value: String(curYear),
                min: minYear,
                max: maxYear,
                step: 1,
                allowDecimal: false,
                module: panel.dataset.glkModule || 'profile',
                onApply: val => {
                    const y = Number(val);
                    if (Number.isFinite(y) && y >= minYear && y <= maxYear) {
                        preserveBlankBirth = false;
                        curYear = Math.round(y);
                        curDay = Math.min(curDay, daysInMonth(curYear, curMonth));
                        syncDateUI();
                    }
                }
            });
        });

        const railsWrap = make('div', 'glk-date-rails');
        railsWrap.append(dayRow.wrap, monthRow.wrap, yearRow.wrap);
        body.append(railsWrap, free, error);

        const dock = make('footer', 'glk-inst-dock');
        const cancelBtn = make('button', 'glk-dock-btn glk-dock-btn--cancel');
        cancelBtn.type = 'button';
        cancelBtn.innerHTML = `<i class="ph-bold ph-x" aria-hidden="true"></i><span>${say('İPTAL', 'CANCEL')}</span>`;
        cancelBtn.onclick = () => cancel();
        const applyBtn = make('button', 'glk-dock-btn glk-dock-btn--apply');
        applyBtn.type = 'button';
        applyBtn.innerHTML = `<i class="ph-bold ph-check" aria-hidden="true"></i><span>${say('UYGULA', 'APPLY')}</span>`;
        applyBtn.onclick = () => finish();
        dock.append(cancelBtn, applyBtn);

        panel.append(header, body, dock);

        const format = val => /^\d{4}-\d{2}-\d{2}$/.test(val)
            ? val.split('-').reverse().join('.')
            : /^\d{4}-\d{2}$/.test(val)
                ? val.split('-').reverse().join('.')
                : val;

        function setFromISO(iso) {
            const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
            if (!m) return;
            preserveBlankBirth = false;
            curYear = Number(m[1]);
            curMonth = Number(m[2]);
            curDay = Number(m[3]);
            precision = 'full';
            syncDateUI();
        }
        todayBtn.onclick = () => setFromISO(localDate(0));
        yestBtn.onclick = () => setFromISO(localDate(-1));

        function syncDateUI() {
            const iso = dateValue(curYear, curMonth, curDay, 'full');
            todayBtn.setAttribute('aria-pressed', String(precision === 'full' && iso === localDate(0)));
            yestBtn.setAttribute('aria-pressed', String(precision === 'full' && iso === localDate(-1)));
            if (precBar) {
                precBar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.prec === precision)));
            }
            railsWrap.hidden = precision === 'text';
            free.hidden = precision !== 'text';
            dayRow.wrap.hidden = precision !== 'full';
            monthRow.wrap.hidden = precision === 'year' || precision === 'text';
            dayRow.valBtn.textContent = pad(curDay);
            monthRow.valBtn.textContent = new Date(2024, curMonth - 1, 1).toLocaleDateString(en() ? 'en-GB' : 'tr-TR', { month: 'long' });
            yearRow.valBtn.textContent = String(curYear);
            error.textContent = '';
        }

        function load(val) {
            preserveBlankBirth = birth && !val;
            const match = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(val || '');
            const today = new Date();
            curYear = match ? Number(match[1]) : today.getFullYear();
            curMonth = match?.[2] ? Number(match[2]) : (today.getMonth() + 1);
            curDay = match?.[3] ? Number(match[3]) : today.getDate();
            precision = history ? (val && !match ? 'text' : match && !match[2] ? 'year' : match && !match[3] ? 'month' : 'full') : 'full';
            free.value = val || '';
            syncDateUI();
        }

        function cancel() {
            if (panel.hidden && !panel.open) return true;
            if (panel.open) panel.close();
            panel.hidden = true;
            panel.remove();
            field.setAttribute('aria-expanded', 'false');
            if (activeDate?.box === box) activeDate = null;
            return true;
        }

        function finish() {
            if (panel.hidden && !panel.open) return true;
            const val = preserveBlankBirth ? '' : precision === 'text' ? free.value.trim() : dateValue(curYear, curMonth, curDay, precision);
            const invalid = val !== '' && (val === null || (birth && val > localDate()) || (input.min && val < input.min) || (input.max && val > input.max));
            if (invalid) {
                error.textContent = say('Geçersiz tarih.', 'Invalid date.');
                return false;
            }
            input.setCustomValidity('');
            error.textContent = '';
            if (panel.open) panel.close();
            panel.hidden = true;
            panel.remove();
            field.setAttribute('aria-expanded', 'false');
            field.value = format(val);
            if (input.value !== val) emit(input, val);
            if (activeDate?.box === box) activeDate = null;
            return true;
        }

        function open() {
            if (activeDate?.box === box) return;
            if (activeDate && !activeDate.finish()) return;
            panel.dataset.glkModule = inferModule(input);
            load(input.value || (birth ? '' : localDate()));
            if (panel.parentElement !== document.body) document.body.appendChild(panel);
            panel.hidden = false;
            panel.showModal();
            field.setAttribute('aria-expanded', 'true');
            activeDate = { box, panel, finish: cancel };
        }

        input.profileLanguageRefresh = () => {
            const lbl = inputLabel(input);
            field.placeholder = say('GG.AA.YYYY', 'DD.MM.YYYY');
            field.setAttribute('aria-label', lbl);
            panel.setAttribute('aria-label', lbl);
            calTitleText.textContent = say('TARİH SEÇ', 'SELECT DATE');
            calClose.setAttribute('aria-label', say('Kapat', 'Close'));
            todayBtn.textContent = say('Bugün', 'Today');
            yestBtn.textContent = say('Dün', 'Yesterday');
            dayRow.lbl.textContent = say('GÜN', 'DAY');
            monthRow.lbl.textContent = say('AY', 'MONTH');
            yearRow.lbl.textContent = say('YIL', 'YEAR');
            if (precBar) {
                precModes.forEach(([val, tr, eng]) => {
                    const b = precBar.querySelector(`[data-prec="${val}"]`);
                    if (b) b.textContent = say(tr, eng);
                });
            }
            cancelBtn.innerHTML = `<i class="ph-bold ph-x" aria-hidden="true"></i><span>${say('İPTAL', 'CANCEL')}</span>`;
            applyBtn.innerHTML = `<i class="ph-bold ph-check" aria-hidden="true"></i><span>${say('UYGULA', 'APPLY')}</span>`;
            syncDateUI();
        };

        panel.addEventListener('cancel', e => { e.preventDefault(); cancel(); });
        field.onclick = open;
        field.onkeydown = e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (panel.hidden) open(); else finish(); }
            else if (e.key === 'Escape' && !panel.hidden) cancel();
        };
        box.profileDateFinish = finish;
        input.profileDisplay = field;
        input.profileRefresh = () => {
            field.value = allowBlank && !input.value ? '' : format(input.value || (!input.dataset.profileTemporalReady ? localDate() : ''));
            field.disabled = input.disabled;
        };
        input.addEventListener('input', input.profileRefresh);
        input.addEventListener('change', input.profileRefresh);
        input.profileRefresh();
        panel.profileLanguageRefresh = () => input.profileLanguageRefresh();
        input.profileLanguageRefresh();
        load(original || (allowBlank ? '' : localDate()));
    }

    // 5. APP-OWNED SENIOR-FRIENDLY 2-ROW DIGITAL CLOCK PICKER (SAAT SEÇ — ZERO analog hand!)
    let clockDialog, clockTarget, hour = 0, minute = 0, clockReadout, clockHourVal, clockMinVal, clockError;

    function syncClockUI() {
        if (!clockDialog) return;
        const hStr = pad(hour), mStr = pad(minute);
        if (clockReadout) clockReadout.textContent = `${hStr} : ${mStr}`;
        if (clockHourVal) clockHourVal.textContent = hStr;
        if (clockMinVal) clockMinVal.textContent = mStr;
        clockDialog.querySelectorAll('.glk-clock-quarter').forEach(btn => {
            btn.setAttribute('aria-pressed', String(Number(btn.dataset.min) === minute));
        });
        if (clockError) clockError.textContent = '';
    }

    function finishClock() {
        if (!clockDialog?.open) return true;
        const selected = pad(hour) + ':' + pad(minute);
        const value = clockTarget.value?.slice(0, 5) === selected ? clockTarget.value : selected + (clockTarget.value?.length > 5 ? ':00' : '');
        if (hour > 23 || minute > 59) return false;
        if ((clockTarget.min && value < clockTarget.min) || (clockTarget.max && value > clockTarget.max)) {
            clockError.textContent = say('Geçersiz saat.', 'Invalid time.');
            return false;
        }
        if (clockTarget.value !== value) emit(clockTarget, value);
        clockDialog.close();
        clockTarget.dispatchEvent(new Event('blur'));
        if (activeDate?.panel === clockDialog) activeDate = null;
        return true;
    }

    function cancelClock() {
        if (!clockDialog?.open) return true;
        const returnFocus = clockTarget?.profileDisplay;
        clockDialog.close();
        if (activeDate?.panel === clockDialog) activeDate = null;
        setTimeout(() => returnFocus?.focus(), 0);
        return true;
    }

    function clock(input) {
        if (clockDialog.parentElement !== document.body) document.body.appendChild(clockDialog);
        if (activeDate && !activeDate.finish()) return;
        clockTarget = input;
        clockDialog.dataset.glkModule = inferModule(input);
        const match = /^(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(input.value);
        hour = match ? Number(match[1]) : input.dataset.profileTemporalReady ? new Date().getHours() : 9;
        minute = match ? Number(match[2]) : input.dataset.profileTemporalReady ? new Date().getMinutes() : 0;
        if (clockError) clockError.textContent = '';
        clockDialog.profileLanguageRefresh?.();
        clockDialog.showModal();
        syncClockUI();
        activeDate = { box: clockDialog, panel: clockDialog, finish: cancelClock };
    }

    function initClock(root) {
        clockDialog = make('dialog', 'glk-instrument-dialog glk-instrument-dialog--time profile-clock-dialog');
        clockDialog.id = 'profileClockDialog';
        clockDialog.setAttribute('aria-labelledby', 'profileClockTitle');
        clockDialog.innerHTML = `
            <header class="glk-inst-header">
                <div class="glk-inst-tab">
                    <i class="ph-fill ph-clock" aria-hidden="true"></i>
                    <h3 id="profileClockTitle">SAAT SEÇ</h3>
                </div>
                <button type="button" id="profileClockClose" class="glk-inst-close" aria-label="${say('Kapat', 'Close')}"><i class="ph-bold ph-x" aria-hidden="true"></i></button>
            </header>
            <div class="glk-inst-body">
                <div class="glk-clock-top-rail">
                    <output id="profileClockReadout" class="glk-clock-readout">08 : 25</output>
                    <button type="button" id="profileClockNow" class="glk-clock-now-btn">${say('Şimdi', 'Now')}</button>
                </div>
                <div class="glk-inst-field">
                    <span id="profileClockHourLabel" class="glk-inst-label">${say('SAAT', 'HOUR')}</span>
                    <div class="glk-inst-rail">
                        <button type="button" id="profileClockHourMinus" class="glk-inst-endcap" aria-label="${say('Saati azalt', 'Decrease hour')}">−</button>
                        <button type="button" id="profileClockHourVal" class="glk-inst-rail-val glk-inst-rail-val--btn" aria-label="${say('Saati manuel gir', 'Enter hour manually')}">08</button>
                        <button type="button" id="profileClockHourPlus" class="glk-inst-endcap" aria-label="${say('Saati artır', 'Increase hour')}">+</button>
                    </div>
                </div>
                <div class="glk-inst-field">
                    <span id="profileClockMinLabel" class="glk-inst-label">${say('DAKİKA', 'MINUTE')}</span>
                    <div class="glk-inst-rail">
                        <button type="button" id="profileClockMinMinus" class="glk-inst-endcap" aria-label="${say('Dakikayı azalt', 'Decrease minute')}">−</button>
                        <button type="button" id="profileClockMinVal" class="glk-inst-rail-val glk-inst-rail-val--btn" aria-label="${say('Dakikayı manuel gir', 'Enter minute manually')}">25</button>
                        <button type="button" id="profileClockMinPlus" class="glk-inst-endcap" aria-label="${say('Dakikayı artır', 'Increase minute')}">+</button>
                    </div>
                </div>
                <div class="glk-seg-bar glk-clock-quarters" role="group" aria-label="${say('Hızlı dakika', 'Quick minutes')}">
                    <button type="button" class="glk-clock-quarter" data-min="0" aria-pressed="false">00</button>
                    <button type="button" class="glk-clock-quarter" data-min="15" aria-pressed="false">15</button>
                    <button type="button" class="glk-clock-quarter" data-min="30" aria-pressed="false">30</button>
                    <button type="button" class="glk-clock-quarter" data-min="45" aria-pressed="false">45</button>
                </div>
                <p id="profileClockError" class="glk-inst-error" role="status"></p>
            </div>
            <footer class="glk-inst-dock">
                <button type="button" id="profileClockCancel" class="glk-dock-btn glk-dock-btn--cancel"></button>
                <button type="button" id="profileClockApply" class="glk-dock-btn glk-dock-btn--apply"></button>
            </footer>
        `;
        root.appendChild(clockDialog);

        clockReadout = clockDialog.querySelector('#profileClockReadout');
        clockHourVal = clockDialog.querySelector('#profileClockHourVal');
        clockMinVal = clockDialog.querySelector('#profileClockMinVal');
        clockError = clockDialog.querySelector('#profileClockError');

        clockDialog.querySelector('#profileClockClose').onclick = cancelClock;
        clockDialog.querySelector('#profileClockCancel').onclick = cancelClock;
        clockDialog.querySelector('#profileClockApply').onclick = finishClock;
        clockDialog.querySelector('#profileClockNow').onclick = () => {
            const d = new Date();
            hour = d.getHours();
            minute = d.getMinutes();
            syncClockUI();
        };

        clockHourVal.onclick = () => {
            if (!window.UniversalWheel?.openCustomNumeric) return;
            window.UniversalWheel.openCustomNumeric({
                title: say('SAAT GİRİŞİ (0–23)', 'ENTER HOUR (0–23)'),
                value: String(hour),
                min: 0,
                max: 23,
                step: 1,
                allowDecimal: false,
                module: clockDialog.dataset.glkModule || 'sleep',
                onApply: val => {
                    const h = Number(val);
                    if (Number.isFinite(h) && h >= 0 && h <= 23) {
                        hour = Math.round(h);
                        syncClockUI();
                    }
                }
            });
        };
        clockMinVal.onclick = () => {
            if (!window.UniversalWheel?.openCustomNumeric) return;
            window.UniversalWheel.openCustomNumeric({
                title: say('DAKİKA GİRİŞİ (0–59)', 'ENTER MINUTE (0–59)'),
                value: String(minute),
                min: 0,
                max: 59,
                step: 1,
                allowDecimal: false,
                module: clockDialog.dataset.glkModule || 'sleep',
                onApply: val => {
                    const m = Number(val);
                    if (Number.isFinite(m) && m >= 0 && m <= 59) {
                        minute = Math.round(m);
                        syncClockUI();
                    }
                }
            });
        };

        attachHoldRepeat(clockDialog.querySelector('#profileClockHourMinus'), () => { hour = (hour + 23) % 24; syncClockUI(); });
        attachHoldRepeat(clockDialog.querySelector('#profileClockHourPlus'), () => { hour = (hour + 1) % 24; syncClockUI(); });
        attachHoldRepeat(clockDialog.querySelector('#profileClockMinMinus'), () => { minute = (minute + 59) % 60; syncClockUI(); });
        attachHoldRepeat(clockDialog.querySelector('#profileClockMinPlus'), () => { minute = (minute + 1) % 60; syncClockUI(); });

        clockDialog.querySelectorAll('.glk-clock-quarter').forEach(btn => {
            btn.onclick = () => { minute = Number(btn.dataset.min) || 0; syncClockUI(); };
        });

        clockDialog.profileLanguageRefresh = () => {
            clockDialog.querySelector('#profileClockTitle').textContent = say('SAAT SEÇ', 'SELECT TIME');
            clockDialog.querySelector('#profileClockClose').setAttribute('aria-label', say('Kapat', 'Close'));
            clockDialog.querySelector('#profileClockNow').textContent = say('Şimdi', 'Now');
            clockDialog.querySelector('#profileClockHourLabel').textContent = say('SAAT', 'HOUR');
            clockDialog.querySelector('#profileClockMinLabel').textContent = say('DAKİKA', 'MINUTE');
            clockDialog.querySelector('#profileClockCancel').innerHTML = `<i class="ph-bold ph-x" aria-hidden="true"></i><span>${say('İPTAL', 'CANCEL')}</span>`;
            clockDialog.querySelector('#profileClockApply').innerHTML = `<i class="ph-bold ph-check" aria-hidden="true"></i><span>${say('UYGULA', 'APPLY')}</span>`;
            syncClockUI();
        };
        clockDialog.addEventListener('cancel', e => { e.preventDefault(); cancelClock(); });
        clockDialog.profileLanguageRefresh();
    }

    function timeInput(input) {
        const row = make('div', 'profile-time-row');
        input.before(row);
        row.appendChild(input);
        input.classList.add('profile-value-source');
        input.setAttribute('aria-hidden', 'true');
        const field = make('input', 'profile-time-display');
        field.type = 'text';
        field.readOnly = true;
        field.setAttribute('inputmode', 'none');
        field.dataset.profileInputReady = '1';
        field.setAttribute('aria-label', inputLabel(input));
        field.setAttribute('aria-haspopup', 'dialog');
        input.profileDisplay = field;
        input.profileRefresh = () => { field.value = input.value; field.disabled = input.disabled; };
        input.profileLanguageRefresh = () => field.setAttribute('aria-label', inputLabel(input));
        input.profileRefresh();
        input.profileLanguageRefresh();
        field.onclick = () => { input.dispatchEvent(new Event('focus')); clock(input); };
        field.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); field.onclick(); } };
        input.addEventListener('input', input.profileRefresh);
        input.addEventListener('change', input.profileRefresh);
        row.appendChild(field);
    }

    function enhance(root) {
        for (const input of root.querySelectorAll('input')) {
            if (input.dataset.profileInputReady || input.closest('#profileClockDialog') || input.closest('.glk-instrument-dialog')) continue;
            if (!['number', 'time', 'date'].includes(input.type) && !/-(when|onset)$/.test(input.id || '')) continue;
            input.dataset.profileInputReady = '1';
            input.readOnly = false;
            input.classList.remove('universal-wheel-source');
            delete input.dataset.universalWheel;
            if (!input.getAttribute('aria-label')) input.setAttribute('aria-label', input.closest('label')?.firstChild?.textContent || say('Değer', 'Value'));
            if (input.type === 'number') numeric(input);
            else if (input.type === 'time') timeInput(input);
            else calendar(input);
        }
        for (const select of root.querySelectorAll('select')) {
            if (select.dataset.profileChoiceReady) { select.profileChoiceRefresh?.(); continue; }
            if (select.hidden || select.dataset.profileDateChoice) continue;
            const owner = select.closest('dialog');
            if (owner && owner.id !== 'medicineEditorDialog') continue;
            nativeChoice(select);
        }
    }

    function enhanceAppChoices() {
        const choices = {
            dietCuisine: { theme: 'food', allowEmpty: true },
            dietTypeSelector: { theme: 'food', allowEmpty: true },
            filterSelect: { theme: 'history', keepOrder: true },
            newActivityType: { theme: 'activity', searchable: true },
            foodDefinitionUnit: { theme: 'food' },
            noteDurationType: { theme: 'reminder' },
            sectionReminderActivity: { theme: 'reminder' },
            customCuisineAi: { theme: 'food' }
        };
        for (const [id, settings] of Object.entries(choices)) {
            const select = document.getElementById(id);
            if (!select || select.dataset.profileChoiceReady) continue;
            const surface = make('span', 'temporal-input-surface app-choice-surface');
            surface.dataset.choiceTheme = settings.theme;
            select.before(surface);
            surface.appendChild(select);
            nativeChoice(select, surface, settings);
            observeValue(select);
            const sync = () => select.profileChoiceRefresh();
            new MutationObserver(sync).observe(select, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'selected'] });
            select.form?.addEventListener('reset', () => queueMicrotask(sync));
        }
    }

    function enhanceReportChoices() {
        for (const id of ['healthReportLayout', 'healthReportPalette']) {
            const select = document.getElementById(id);
            if (!select || select.dataset.profileChoiceReady) continue;
            const surface = make('div', 'temporal-input-surface report-choice-surface');
            select.before(surface);
            surface.appendChild(select);
            nativeChoice(select, surface);
            observeValue(select);
        }
    }

    function inferChoiceTheme(select) {
        if (!select) return 'default';
        if (select.closest('#nutDetails,#foodEditorDialog,#foodDefinitionDialog,#dietPlanDialog,#customCuisineDialog,#foodListsDialog')) return 'food';
        if (select.closest('#activityModal,#activityContainer')) return 'activity';
        if (select.closest('#noteEditorDialog,#sectionReminderDialog,#assistantDetails')) return 'reminder';
        if (select.closest('#medicineEditorDialog,#medColorEditor,#medicationModal,#medicationModule')) return 'medication';
        if (select.closest('#historySection,#historyControls')) return 'history';
        if (select.closest('#healthReportDialog,#reportSection')) return 'report';
        return 'default';
    }

    function enhanceAllSelects(root = document) {
        const selects = [...(root.matches?.('select') ? [root] : []), ...(root.querySelectorAll?.('select') || [])];
        for (const select of selects) {
            if (select.dataset.profileChoiceReady || select.dataset.profileDateChoice || select.hidden) continue;
            if (select.closest('.profile-date-popover,.app-choice-popover,#profileClockDialog,#universalWheelDialog,.glk-instrument-dialog,#profileOverlay')) continue;
            const keepOrder = ['filterSelect', 'dietMealMode', 'dietWindowPattern', 'healthReportLayout', 'healthReportPalette', 'medicineFrequency'].includes(select.id) || /^medColorChoice-/.test(select.id || '');
            enhanceChoice(select, { theme: inferChoiceTheme(select), keepOrder, allowEmpty: [...select.options].some(o => o.value === '') });
        }
    }

    function enhanceChoice(select, settings = {}) {
        if (!select || select.tagName !== 'SELECT') return false;
        if (select.dataset.profileChoiceReady) return true;
        const surface = make('span', 'temporal-input-surface app-choice-surface');
        surface.dataset.choiceTheme = settings.theme || inferChoiceTheme(select);
        select.before(surface);
        surface.appendChild(select);
        nativeChoice(select, settings.host || select.closest('dialog') || document.body, settings);
        observeValue(select);
        const sync = () => select.profileChoiceRefresh?.();
        new MutationObserver(sync).observe(select, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['disabled', 'selected'] });
        select.form?.addEventListener('reset', () => queueMicrotask(sync));
        return true;
    }

    function enhanceMedicine(root) {
        if (!root) return;
        root.classList.add('profile-input-surface');
        enhance(root);
        if (root.dataset.profileInputsObserved) return;
        root.dataset.profileInputsObserved = '1';
        new MutationObserver(() => enhance(root)).observe(root, { childList: true, subtree: true });
    }

    function observeValue(input) {
        let owner = input, descriptor;
        while (owner && !descriptor) { descriptor = Object.getOwnPropertyDescriptor(owner, 'value'); owner = Object.getPrototypeOf(owner); }
        if (!descriptor?.get || !descriptor?.set) return;
        Object.defineProperty(input, 'value', {
            configurable: true,
            get() { return descriptor.get.call(this); },
            set(value) { descriptor.set.call(this, value); this.profileRefresh?.(); }
        });
    }

    function temporal(input) {
        if (input.dataset.profileInputReady || input.dataset.profileTemporalReady || input.closest('#profileOverlay') || input.closest('#profileClockDialog') || input.closest('#universalWheelDialog') || input.closest('.glk-instrument-dialog') || !['date', 'time', 'datetime-local'].includes(input.type)) return;
        input.dataset.profileTemporalReady = '1';
        input.dataset.profileInputReady = '1';
        input.readOnly = false;
        input.classList.remove('universal-wheel-source');
        delete input.dataset.universalWheel;
        if (!input.getAttribute('aria-label')) input.setAttribute('aria-label', inputLabel(input));
        const surface = make('div', 'temporal-input-surface');
        if (input.id === 'noteNotifyAt') surface.dataset.temporalTheme = 'reminder';
        input.before(surface);
        surface.appendChild(input);
        if (input.type === 'date') calendar(input);
        else if (input.type === 'time') timeInput(input);
        else {
            input.classList.add('profile-value-source');
            input.setAttribute('aria-hidden', 'true');
            const parts = make('div', 'temporal-datetime-parts');
            const date = make('input'), time = make('input');
            date.type = 'date';
            time.type = 'time';
            for (const part of [date, time]) {
                part.dataset.profileTemporalReady = '1';
                part.dataset.profileInputReady = '1';
                part.dataset.profileTemporalPart = part === date ? 'date' : 'time';
                part.profileTemporalSource = input;
                part.setAttribute('aria-label', inputLabel(part));
                parts.appendChild(part);
            }
            surface.appendChild(parts);
            const refresh = () => {
                const values = input.value.split('T');
                date.value = values[0] || '';
                time.value = values[1] || '';
                date.min = input.min?.split('T')[0] || '';
                date.max = input.max?.split('T')[0] || '';
                date.disabled = time.disabled = input.disabled;
                date.profileRefresh?.();
                time.profileRefresh?.();
            };
            input.profileRefresh = refresh;
            refresh();
            calendar(date);
            timeInput(time);
            const commit = () => {
                const value = (date.value || localDate()) + 'T' + (time.value || pad(new Date().getHours()) + ':' + pad(new Date().getMinutes()));
                if ((input.min && value < input.min) || (input.max && value > input.max)) { refresh(); return; }
                emit(input, value);
            };
            date.addEventListener('change', commit);
            time.addEventListener('change', commit);
            input.addEventListener('input', refresh);
            input.addEventListener('change', refresh);
        }
        observeValue(input);
    }

    function enhanceTemporal(root = document) {
        const inputs = [...(root.matches?.('input') ? [root] : []), ...(root.querySelectorAll?.('input') || [])];
        inputs.forEach(temporal);
    }

    function refreshLanguage() {
        document.querySelectorAll('input').forEach(input => {
            input.profileLanguageRefresh?.();
            input.profileColorLanguageRefresh?.();
            input.profileColorRefresh?.();
        });
        document.querySelectorAll('select[data-profile-choice-ready]').forEach(select => select.profileChoiceRefresh?.());
        activeDate?.panel?.profileLanguageRefresh?.();
        clockDialog?.profileLanguageRefresh?.();
    }

    function init() {
        const root = document.getElementById('profileOverlay') || document.body;
        initClock(document.body);
        if (root.id === 'profileOverlay') enhance(root);
        enhanceColorInputs();
        enhanceTemporal();
        enhanceReportChoices();
        enhanceAppChoices();
        enhanceAllSelects();
        new MutationObserver(changes => {
            for (const change of changes) {
                for (const n of change.addedNodes) {
                    if (n.nodeType === 1 && !n.closest?.('.glk-instrument-dialog')) {
                        enhanceTemporal(n);
                        enhanceColorInputs(n);
                        enhanceAllSelects(n);
                    }
                }
            }
        }).observe(document.body, { childList: true, subtree: true });
        if (root.id === 'profileOverlay') {
            new MutationObserver(changes => {
                if (changes.some(c => [...c.addedNodes].some(n => n.nodeType === 1 && !n.closest?.('#profileClockDialog') && !n.closest?.('.glk-instrument-dialog')))) {
                    enhance(root);
                }
            }).observe(root, { childList: true, subtree: true });
        }
    }

    window.ProfileInputs = { dateValue, localDate, enhance, pick, enhanceChoice, enhanceAllSelects, enhanceMedicine, enhanceTemporal, enhanceColorInputs, refreshLanguage };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
})();
