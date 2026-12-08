/* GLK●AI Frame-Integrated App-Owned Digital Value & Numeric Keypad Instrument.
   Zero OS/system keyboard popups. Single-tap senior-friendly (54px) touch targets.
   Original inputs, stored units, min/max/decimal rules, and public API stay intact. */
(() => {
    'use strict';
    const say = (tr, en) => window.GLKOAITestLanguage?.currentLang === 'en' ? en : tr;
    const isEn = () => window.GLKOAITestLanguage?.currentLang === 'en';
    const pad = n => String(n).padStart(2, '0');
    const decSep = () => isEn() ? '.' : ',';

    let dialog, target, state, customSession = null, changed = false, observer;

    // Single-tap deliberate trigger (cancels only when user scrolls > 10px).
    window.PickerPress = {
        bind(node, resolve, activate) {
            let down = null;
            node.addEventListener('pointerdown', e => {
                if (e.button !== 0) return;
                const el = resolve(e);
                if (!el) return;
                down = { target: el, x: e.clientX, y: e.clientY, moved: false };
            }, true);
            node.addEventListener('pointermove', e => {
                if (!down) return;
                if (Math.abs(e.clientX - down.x) > 10 || Math.abs(e.clientY - down.y) > 10) down.moved = true;
            }, true);
            node.addEventListener('pointercancel', () => { down = null; }, true);
            node.addEventListener('click', e => {
                const el = resolve(e);
                if (!el) return;
                const wasDrag = down && down.target === el && down.moved;
                down = null;
                e.preventDefault();
                e.stopPropagation();
                if (wasDrag) return;
                if (el.isConnected !== false) activate(el);
            }, true);
        }
    };

    function inferModule(input) {
        if (!input) return 'default';
        const id = String(input.id || '');
        if (/^bp(Sys|Dia|Pulse)/i.test(id) || input.closest?.('#bpDetails, #bpSection')) return 'bp';
        if (/^glucose/i.test(id) || input.closest?.('#glucoseDetails, #glucoseSection')) return 'glucose';
        if (/water|fluid/i.test(id) || input.closest?.('#waterDetails, .water-tracking-panel')) return 'water';
        if (/food|meal|cal|carb|protein|fat|salt|diet|ep-/i.test(id) || input.closest?.('#nutDetails, #foodEditorDialog, #foodDefinitionDialog, #dietPlanDialog')) return 'nutrition';
        if (/act|exercise/i.test(id) || input.closest?.('#activityContainer, #activityModal')) return 'activity';
        if (/body|weight|waist|height/i.test(id) || input.closest?.('#bodyContainer, #bodyDetails')) return 'body';
        if (/sleep/i.test(id) || input.closest?.('#sleepContainer, #sleepDetails')) return 'sleep';
        if (/med|dose|strength/i.test(id) || input.closest?.('#medicationModule, #medicineEditorDialog, #medicationModal')) return 'medication';
        if (/sym/i.test(id) || input.closest?.('#symptomContainer, #symptomModal')) return 'symptom';
        if (/note|remind|alarm/i.test(id) || input.closest?.('#assistantDetails, #noteEditorDialog, #sectionReminderDialog')) return 'reminder';
        if (input.closest?.('#profileOverlay, #profileWizardDialog')) return 'profile';
        return 'default';
    }

    function moduleIcon(mod) {
        const map = {
            bp: 'ph-fill ph-heartbeat',
            glucose: 'ph-fill ph-drop',
            water: 'ph-fill ph-drop',
            nutrition: 'ph-fill ph-fork-knife',
            activity: 'ph-fill ph-person-simple-run',
            body: 'ph-fill ph-scales',
            sleep: 'ph-fill ph-moon-stars',
            medication: 'ph-fill ph-pill',
            symptom: 'ph-fill ph-smiley-nervous',
            reminder: 'ph-fill ph-bell-ringing',
            profile: 'ph-fill ph-user-circle',
            default: 'ph-fill ph-hash'
        };
        return map[mod] || map.default;
    }

    function inferUnit(input) {
        if (!input) return '';
        const id = String(input.id || '');
        if (/^(bpSys|bpDia)$/i.test(id)) return 'mmHg';
        if (/^bpPulse$/i.test(id)) return say('atım/dk', 'bpm');
        if (/^glucoseValue$/i.test(id)) return 'mg/dL';
        if (/weight/i.test(id)) return 'kg';
        if (/height|waist/i.test(id)) return 'cm';
        if (/water|fluidAmount/i.test(id)) return 'ml';
        if (/cal/i.test(id)) return 'kcal';
        if (/salt/i.test(id)) return 'g';
        if (/carb|protein|fat/i.test(id)) return 'g';
        if (/duration|exerciseTarget/i.test(id)) return say('dk', 'min');
        if (/age/i.test(id)) return say('yaş', 'yrs');
        if (/year|tobaccoYears/i.test(id)) return say('yıl', 'yr');
        const lbl = label(input);
        const m = /\(([^()]{1,12})\)/.exec(lbl);
        return m ? m[1].trim() : '';
    }

    function compositeInput(input) {
        return input?.type === 'text' && (/^(medicineStrength|medicineAmount)$/.test(input.id || '') || /^pf-.*-(strength|dose)$/.test(input.id || ''));
    }

    function compositeState(input) {
        const raw = String(input.value || '');
        const parts = raw.split(/(\d+(?:[.,]\d+)?)/g);
        const positions = [];
        parts.forEach((part, i) => { if (/^\d+(?:[.,]\d+)?$/.test(part)) positions.push(i); });
        const amount = /Amount|dose$/.test(input.id || '');
        if (!positions.length) {
            parts.splice(0, parts.length, '', '0', ' ' + (raw.trim() || (amount ? say('tablet', 'tablet') : 'mg')));
            positions.push(1);
        }
        const composite = { parts, positions, selected: 0, amount };
        const st = numericState({ value: parts[positions[0]], id: input.id, inputMode: 'decimal', dataset: {}, getAttribute: k => k === 'step' ? 'any' : null });
        st.raw = raw;
        st.composite = composite;
        st.unit = parts.at(-1).trim();
        return st;
    }

    function eligible(input) {
        return input?.tagName === 'INPUT'
            && !/^(medicineStrength|medicineAmount|pf-.*-(strength|dose))$/.test(input.id || '')
            && !input.dataset.profileTemporalReady
            && (!input.closest('#profileOverlay') || input.dataset.profileWheelRequested === '1')
            && !input.disabled
            && !input.classList.contains('duration-wheel-source')
            && (input.dataset.universalWheel === '1'
                || compositeInput(input)
                || ['number', 'date', 'time', 'datetime-local', 'month'].includes(input.type)
                || (['numeric', 'decimal'].includes(input.inputMode || input.getAttribute('inputmode')) && input.type === 'text'))
            && !input.closest('#universalWheelDialog')
            && !input.closest('.glk-instrument-dialog');
    }

    function numericState(input) {
        const raw = String(input.value || '');
        const cleaned = raw.trim().replace(',', '.');
        const parsed = Number(cleaned);
        const has = cleaned !== '' && Number.isFinite(parsed);
        const stepAttr = input.getAttribute?.('step');
        const integerOnly = /(year|age|duration|count|meals|snacks|glucoseValue|bpSys|bpDia|bpPulse|waterTarget|calorieTarget|fluidAmount)/i.test(input.id || '')
            || (stepAttr && stepAttr !== 'any' && Number(stepAttr) >= 1)
            || ((input.dataset?.wheelOriginalMode || input.inputMode) === 'numeric');
        const allowDecimal = !integerOnly;
        const maxDecimals = /salt/i.test(input.id || '') ? 3 : /body|weight|height|waist/i.test(input.id || '') ? 1 : 2;
        const stepVal = stepAttr && stepAttr !== 'any' && Number(stepAttr) > 0
            ? Number(stepAttr)
            : (allowDecimal ? (/body|weight|height|waist/i.test(input.id || '') ? 0.5 : 0.1) : (/(waterTarget|calorieTarget|fluidAmount)/i.test(input.id || '') ? 50 : 1));
        const minAttr = input.getAttribute?.('min');
        const maxAttr = input.getAttribute?.('max');
        return {
            kind: 'number',
            raw,
            text: has ? String(parsed) : '',
            pristine: has,
            allowDecimal,
            maxDecimals,
            step: stepVal,
            min: minAttr !== null && minAttr !== '' && Number.isFinite(Number(minAttr)) ? Number(minAttr) : null,
            max: maxAttr !== null && maxAttr !== '' && Number.isFinite(Number(maxAttr)) ? Number(maxAttr) : null,
            unit: inferUnit(input),
            module: inferModule(input)
        };
    }

    function dateState(input, now = new Date()) {
        const raw = String(input.value || '');
        const datePart = raw.split('T')[0];
        const timePart = input.type === 'time' ? raw : raw.split('T')[1] || '';
        const date = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(datePart);
        const time = /^(\d{2}):(\d{2})(?::(\d{2}))?/.exec(timePart);
        return {
            kind: input.type,
            raw,
            year: date ? Number(date[1]) : now.getFullYear(),
            month: date ? Number(date[2]) : now.getMonth() + 1,
            day: date && date[3] ? Number(date[3]) : now.getDate(),
            hour: time ? Number(time[1]) : now.getHours(),
            minute: time ? Number(time[2]) : now.getMinutes(),
            second: time && time[3] ? Number(time[3]) : 0,
            seconds: !!time?.[3] || (input.getAttribute('step') && Number(input.getAttribute('step')) < 60),
            module: inferModule(input)
        };
    }

    function daysInMonth(year, month) {
        return new Date(Date.UTC(Number(year), Number(month), 0)).getUTCDate();
    }

    function serialize(s) {
        if (s.kind === 'number') {
            const val = s.text === '' ? '' : s.text.replace(/\.$/, '');
            if (s.composite) {
                const parts = [...s.composite.parts];
                parts[s.composite.positions[s.composite.selected]] = val || '0';
                return parts.join('');
            }
            return val;
        }
        const date = String(s.year).padStart(4, '0') + '-' + pad(s.month) + (s.kind === 'month' ? '' : '-' + pad(s.day));
        const time = pad(s.hour) + ':' + pad(s.minute) + (s.seconds ? ':' + pad(s.second) : '');
        return s.kind === 'time' ? time : s.kind === 'datetime-local' ? date + 'T' + time : date;
    }

    function validValue(input, value) {
        if (value === '') return null;
        if (customSession) {
            const n = Number(String(value).replace(',', '.'));
            if (!Number.isFinite(n)) return say('Geçerli bir sayı girin.', 'Enter a valid number.');
            if (customSession.min != null && n < customSession.min) return say('En az: ', 'Minimum: ') + customSession.min;
            if (customSession.max != null && n > customSession.max) return say('En fazla: ', 'Maximum: ') + customSession.max;
            return null;
        }
        if (compositeInput(input)) {
            const max = Number(input.getAttribute('maxlength'));
            return max > 0 && value.length > max ? say('Değer çok uzun.', 'Value is too long.') : null;
        }
        const min = input.getAttribute('min'), max = input.getAttribute('max');
        if (input.type === 'number' || !['date', 'time', 'datetime-local', 'month'].includes(input.type)) {
            const n = Number(String(value).replace(',', '.'));
            if (!Number.isFinite(n)) return say('Geçerli bir sayı girin.', 'Enter a valid number.');
            if (min !== null && min !== '' && n < Number(min)) return say('En az: ', 'Minimum: ') + min;
            if (max !== null && max !== '' && n > Number(max)) return say('En fazla: ', 'Maximum: ') + max;
            return null;
        }
        if (min && value < min) return say('En erken: ', 'Earliest: ') + min;
        if (max && value > max) return say('En geç: ', 'Latest: ') + max;
        if (input.type !== 'time') {
            const d = value.split('T')[0], p = d.split('-').map(Number);
            if (p[0] < 1 || p[0] > 9999 || p[1] < 1 || p[1] > 12 || (p[2] && (p[2] < 1 || p[2] > daysInMonth(p[0], p[1])))) {
                return say('Geçerli bir tarih seçin.', 'Choose a valid date.');
            }
        }
        return null;
    }

    function label(input) {
        if (!input) return say('Değer Girişi', 'Enter Value');
        const id = String(input.id || '');
        const known = {
            glucoseValue: ['Kan Şekeri', 'Blood Glucose'],
            bpSys: ['Büyük Tansiyon', 'Systolic BP'],
            bpDia: ['Küçük Tansiyon', 'Diastolic BP'],
            bpPulse: ['Nabız', 'Pulse'],
            fluidAmount: ['Su Miktarı', 'Water Amount'],
            bodyWeight: ['Kilo', 'Weight'],
            bodyWaist: ['Bel Çevresi', 'Waist'],
            bodyHeight: ['Boy', 'Height'],
            waterTarget: ['Su Hedefi', 'Water Target'],
            calorieTarget: ['Kalori Hedefi', 'Calorie Target'],
            actCalories: ['Aktivite Kalorisi', 'Activity Calories'],
            actSteps: ['Adım Sayısı', 'Steps'],
            actDistance: ['Mesafe', 'Distance'],
            foodCalories: ['Kalori', 'Calories'],
            foodCarb: ['Karbonhidrat', 'Carbs'],
            foodProtein: ['Protein', 'Protein'],
            foodFat: ['Yağ', 'Fat'],
            foodSalt: ['Tuz', 'Salt']
        };
        if (known[id]) return say(known[id][0], known[id][1]);
        const lang = isEn() ? 'en' : 'tr';
        const localized = input.getAttribute?.(`data-test-aria-label-${lang}`);
        if (localized && localized.trim()) return localized.trim();
        const rawPlaceholder = input.getAttribute?.('placeholder') || '';
        const cleanPlaceholder = /^[-—–._\s\d,]+$/.test(rawPlaceholder.trim()) ? '' : rawPlaceholder.trim();
        const explicit = input.getAttribute?.('aria-label')
            || [...(input.labels || [])].map(l => l.textContent.trim()).join(' ')
            || input.closest?.('label')?.textContent?.trim()
            || cleanPlaceholder;
        const cleaned = (explicit || '').replace(/\s+/g, ' ').trim();
        return cleaned && !/^[-—–._\s\d,]+$/.test(cleaned) ? cleaned : say('Değer Girişi', 'Enter Value');
    }

    function formatDisplayNumber(text) {
        if (!text) return '—';
        return isEn() ? text : text.replace('.', ',');
    }

    function updateReadout() {
        const valEl = document.getElementById('universalWheelValue');
        const unitEl = document.getElementById('universalWheelUnit');
        const errEl = document.getElementById('universalWheelError');
        if (errEl) errEl.textContent = '';
        if (!valEl) return;
        if (state.kind === 'number') {
            valEl.textContent = formatDisplayNumber(state.text);
            valEl.classList.toggle('is-empty', state.text === '');
            if (unitEl) {
                const u = state.composite ? state.composite.parts.at(-1).trim() : (state.unit || '');
                unitEl.textContent = u;
                unitEl.hidden = !u;
            }
        } else {
            valEl.textContent = serialize(state);
            valEl.classList.remove('is-empty');
            if (unitEl) unitEl.hidden = true;
        }
    }

    function nudgeNumber(delta) {
        let cur = state.text === '' ? (state.min != null && state.min > 0 ? state.min : 0) : Number(state.text.replace(',', '.'));
        if (!Number.isFinite(cur)) cur = 0;
        const step = state.step || 1;
        let next = cur + delta * step;
        if (state.min != null) next = Math.max(state.min, next);
        else if (next < 0) next = 0;
        if (state.max != null) next = Math.min(state.max, next);
        const places = state.allowDecimal ? (step < 1 ? String(step).split('.')[1]?.length || 1 : 0) : 0;
        state.text = places > 0 ? String(Number(next.toFixed(places))) : String(Math.round(next));
        state.pristine = false;
        changed = true;
        updateReadout();
    }

    function attachHoldRepeat(btn, action) {
        let timer = null, interval = null, firedRepeat = false;
        const stop = () => {
            clearTimeout(timer);
            clearInterval(interval);
            timer = null;
            interval = null;
        };
        btn.addEventListener('pointerdown', e => {
            if (e.button !== 0) return;
            firedRepeat = false;
            stop();
            timer = setTimeout(() => {
                firedRepeat = true;
                action();
                interval = setInterval(action, 95);
            }, 340);
        });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => btn.addEventListener(ev, stop));
        btn.addEventListener('click', e => {
            e.preventDefault();
            if (firedRepeat) { firedRepeat = false; return; }
            action();
        });
    }

    function pressKey(key) {
        changed = true;
        if (key === 'clear') {
            state.text = '';
            state.pristine = false;
            updateReadout();
            return;
        }
        if (key === 'back') {
            if (state.pristine) {
                state.text = '';
                state.pristine = false;
            } else {
                state.text = state.text.slice(0, -1);
            }
            updateReadout();
            return;
        }
        if (key === '.') {
            if (!state.allowDecimal) return;
            if (state.pristine || state.text === '') {
                state.text = '0.';
                state.pristine = false;
            } else if (!state.text.includes('.')) {
                state.text += '.';
            }
            updateReadout();
            return;
        }
        // Digit 0-9
        let next = state.pristine ? key : (state.text === '0' ? key : state.text + key);
        if (next.includes('.')) {
            const frac = next.split('.')[1] || '';
            if (frac.length > (state.maxDecimals || 2)) return;
        } else if (next.length > 6) {
            return;
        }
        state.text = next;
        state.pristine = false;
        updateReadout();
    }

    function buildCompositeBar() {
        const bar = document.getElementById('universalWheelComposite');
        bar.replaceChildren();
        bar.hidden = !state.composite;
        if (!state.composite) return;
        const c = state.composite;
        if (c.positions.length > 1) {
            const seg = document.createElement('div');
            seg.className = 'glk-seg-bar';
            c.positions.forEach((_, i) => {
                const b = document.createElement('button');
                b.type = 'button';
                b.textContent = (i + 1) + '. ' + say('Değer', 'Value');
                b.setAttribute('aria-pressed', String(c.selected === i));
                b.onclick = () => {
                    c.parts[c.positions[c.selected]] = state.text || '0';
                    c.selected = i;
                    state.text = String(Number(String(c.parts[c.positions[i]] || '0').replace(',', '.')) || 0);
                    state.pristine = true;
                    build();
                };
                seg.appendChild(b);
            });
            bar.appendChild(seg);
        }
        const existing = c.parts.at(-1).trim();
        const isEn = window.GLKOAITestLanguage?.currentLang === 'en';
        const amountUnits = isEn ? ['tablet', 'capsule', 'ml', 'drop', 'scoop'] : ['tablet', 'kapsül', 'ml', 'damla', 'ölçek'];
        const units = [...new Set([existing, ...(c.amount ? amountUnits : ['mg', 'g', 'mcg', 'ml', 'IU', '%'])].filter(Boolean))];
        const unitSeg = document.createElement('div');
        unitSeg.className = 'glk-seg-bar glk-unit-seg';
        units.slice(0, 6).forEach(u => {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = u;
            b.setAttribute('aria-pressed', String(existing === u));
            b.onclick = () => {
                c.parts[c.parts.length - 1] = ' ' + u;
                state.unit = u;
                changed = true;
                buildCompositeBar();
                updateReadout();
            };
            unitSeg.appendChild(b);
        });
        bar.appendChild(unitSeg);
    }

    function buildNumericUI(body) {
        body.replaceChildren();
        // Unified top digital readout rail: [ − | 128 mmHg | + ]
        const rail = document.createElement('div');
        rail.className = 'glk-inst-rail glk-inst-rail--readout';

        const minusBtn = document.createElement('button');
        minusBtn.type = 'button';
        minusBtn.className = 'glk-inst-endcap';
        minusBtn.setAttribute('aria-label', say('Azalt', 'Decrease'));
        minusBtn.textContent = '−';
        attachHoldRepeat(minusBtn, () => nudgeNumber(-1));

        const center = document.createElement('div');
        center.className = 'glk-inst-readout-center';
        const out = document.createElement('output');
        out.id = 'universalWheelValue';
        out.className = 'glk-inst-value';
        const unit = document.createElement('span');
        unit.id = 'universalWheelUnit';
        unit.className = 'glk-inst-unit';
        center.append(out, unit);

        const plusBtn = document.createElement('button');
        plusBtn.type = 'button';
        plusBtn.className = 'glk-inst-endcap';
        plusBtn.setAttribute('aria-label', say('Artır', 'Increase'));
        plusBtn.textContent = '+';
        attachHoldRepeat(plusBtn, () => nudgeNumber(1));

        rail.append(minusBtn, center, plusBtn);
        body.appendChild(rail);

        // Composite unit selector (if medicine strength/dose)
        const comp = document.createElement('div');
        comp.id = 'universalWheelComposite';
        comp.className = 'glk-inst-composite';
        comp.hidden = true;
        body.appendChild(comp);
        buildCompositeBar();

        // Unified 3x4 hairlined digital keypad matrix (ZERO floating buttons)
        const matrix = document.createElement('div');
        matrix.className = 'glk-keypad-matrix';
        matrix.setAttribute('role', 'group');
        matrix.setAttribute('aria-label', say('Sayısal tuş takımı', 'Numeric keypad'));

        const bottomLeftKey = state.allowDecimal
            ? { label: decSep(), action: '.', aria: say('Ondalık ayracı', 'Decimal point') }
            : { label: 'C', action: 'clear', aria: say('Temizle', 'Clear') };

        const keys = [
            { label: '1', action: '1' }, { label: '2', action: '2' }, { label: '3', action: '3' },
            { label: '4', action: '4' }, { label: '5', action: '5' }, { label: '6', action: '6' },
            { label: '7', action: '7' }, { label: '8', action: '8' }, { label: '9', action: '9' },
            bottomLeftKey,
            { label: '0', action: '0' },
            { label: '⌫', action: 'back', aria: say('Sil', 'Backspace'), isBack: true }
        ];

        for (const k of keys) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'glk-keypad-key' + (k.isBack ? ' glk-keypad-key--back' : '') + (k.action === 'clear' ? ' glk-keypad-key--clear' : '');
            btn.textContent = k.label;
            if (k.aria) btn.setAttribute('aria-label', k.aria);
            if (k.isBack) {
                let holdT = null;
                btn.addEventListener('pointerdown', () => {
                    holdT = setTimeout(() => { pressKey('clear'); holdT = null; }, 500);
                });
                const clearT = () => { if (holdT) { clearTimeout(holdT); holdT = null; } };
                ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => btn.addEventListener(ev, clearT));
            }
            btn.addEventListener('click', () => pressKey(k.action));
            matrix.appendChild(btn);
        }
        body.appendChild(matrix);
        updateReadout();
    }

    function buildDateFallbackUI(body) {
        body.replaceChildren();
        const out = document.createElement('output');
        out.id = 'universalWheelValue';
        out.className = 'glk-inst-value glk-inst-value--solo';
        body.appendChild(out);

        const addRail = (titleText, getVal, stepFn) => {
            const wrap = document.createElement('div');
            wrap.className = 'glk-inst-field';
            const lbl = document.createElement('span');
            lbl.className = 'glk-inst-label';
            lbl.textContent = titleText;
            const rail = document.createElement('div');
            rail.className = 'glk-inst-rail';
            const prev = document.createElement('button');
            prev.type = 'button';
            prev.className = 'glk-inst-endcap';
            prev.textContent = '‹';
            const val = document.createElement('span');
            val.className = 'glk-inst-rail-val';
            const next = document.createElement('button');
            next.type = 'button';
            next.className = 'glk-inst-endcap';
            next.textContent = '›';
            const sync = () => { val.textContent = getVal(); updateReadout(); };
            attachHoldRepeat(prev, () => { stepFn(-1); changed = true; sync(); });
            attachHoldRepeat(next, () => { stepFn(1); changed = true; sync(); });
            rail.append(prev, val, next);
            wrap.append(lbl, rail);
            body.appendChild(wrap);
            sync();
        };

        if (state.kind !== 'time') {
            if (state.kind !== 'month') {
                addRail(say('GÜN', 'DAY'), () => pad(state.day), d => {
                    const maxD = daysInMonth(state.year, state.month);
                    state.day = ((state.day - 1 + d + maxD) % maxD) + 1;
                });
            }
            addRail(say('AY', 'MONTH'), () => new Date(2024, state.month - 1, 1).toLocaleDateString(isEn() ? 'en-GB' : 'tr-TR', { month: 'long' }), d => {
                state.month = ((state.month - 1 + d + 12) % 12) + 1;
                state.day = Math.min(state.day, daysInMonth(state.year, state.month));
            });
            addRail(say('YIL', 'YEAR'), () => String(state.year), d => {
                state.year = Math.max(1900, Math.min(2150, state.year + d));
                state.day = Math.min(state.day, daysInMonth(state.year, state.month));
            });
        }
        if (['time', 'datetime-local'].includes(state.kind)) {
            addRail(say('SAAT', 'HOUR'), () => pad(state.hour), d => { state.hour = (state.hour + d + 24) % 24; });
            addRail(say('DAKİKA', 'MINUTE'), () => pad(state.minute), d => { state.minute = (state.minute + d + 60) % 60; });
        }
        updateReadout();
    }

    function build() {
        const mod = state.module || 'default';
        dialog.className = 'glk-instrument-dialog glk-instrument-dialog--value';
        dialog.dataset.glkModule = mod;
        dialog.setAttribute('data-medicine-picker', state.composite ? '1' : '0');
        const iconEl = document.getElementById('universalWheelIcon');
        if (iconEl) iconEl.className = moduleIcon(mod);
        const body = document.getElementById('universalWheelBody');
        if (state.kind === 'number') buildNumericUI(body);
        else buildDateFallbackUI(body);
    }

    function apply(value) {
        if (customSession) {
            const err = validValue(null, value);
            if (err) { document.getElementById('universalWheelError').textContent = err; return false; }
            const cb = customSession.onApply;
            customSession = null;
            dialog.close();
            cb?.(value);
            return true;
        }
        if (!target?.isConnected) { dialog.close(); return false; }
        const error = validValue(target, value);
        if (error) { document.getElementById('universalWheelError').textContent = error; return false; }
        const input = target;
        input.value = value;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        dialog.close();
        return true;
    }

    function open(input) {
        if (dialog?.open || !eligible(input) || input.closest('[inert]')) return;
        customSession = null;
        target = input;
        changed = false;
        state = compositeInput(input)
            ? compositeState(input)
            : ['date', 'time', 'datetime-local', 'month'].includes(input.type)
                ? dateState(input)
                : numericState(input);
        document.getElementById('universalWheelTitle').textContent = label(input);
        document.getElementById('universalWheelCancel').innerHTML = `<i class="ph-bold ph-x" aria-hidden="true"></i><span>${say('İPTAL', 'CANCEL')}</span>`;
        document.getElementById('universalWheelApply').innerHTML = `<i class="ph-bold ph-check" aria-hidden="true"></i><span>${say('UYGULA', 'APPLY')}</span>`;
        dialog.showModal();
        build();
    }

    function openCustomNumeric(opts = {}) {
        if (dialog?.open) dialog.close();
        target = null;
        customSession = opts;
        changed = false;
        const raw = opts.value === '' || opts.value == null ? '' : String(opts.value).replace(',', '.');
        const has = raw !== '' && Number.isFinite(Number(raw));
        state = {
            kind: 'number',
            raw,
            text: has ? String(Number(raw)) : '',
            pristine: has,
            allowDecimal: !!opts.allowDecimal,
            maxDecimals: opts.maxDecimals ?? 1,
            step: opts.step ?? (opts.allowDecimal ? 0.5 : 1),
            min: opts.min ?? null,
            max: opts.max ?? null,
            unit: opts.unit || '',
            module: opts.module || 'profile'
        };
        document.getElementById('universalWheelTitle').textContent = opts.title || say('Değer Girişi', 'Enter Value');
        document.getElementById('universalWheelCancel').innerHTML = `<i class="ph-bold ph-x" aria-hidden="true"></i><span>${say('İPTAL', 'CANCEL')}</span>`;
        document.getElementById('universalWheelApply').innerHTML = `<i class="ph-bold ph-check" aria-hidden="true"></i><span>${say('UYGULA', 'APPLY')}</span>`;
        dialog.showModal();
        build();
    }

    function prepare(root = document) {
        const inputs = [...(root.matches?.('input') ? [root] : []), ...(root.querySelectorAll?.('input') || [])];
        for (const input of inputs) {
            if (!eligible(input) || input.dataset.universalWheel === '1') continue;
            if (input.readOnly) continue;
            input.dataset.wheelOriginalMode = input.inputMode || input.getAttribute('inputmode') || '';
            input.dataset.universalWheel = '1';
            input.readOnly = true;
            if (typeof input.checkValidity === 'function') {
                const check = input.checkValidity.bind(input);
                input.checkValidity = () => {
                    const prior = input.readOnly;
                    input.readOnly = false;
                    try { return check(); } finally { input.readOnly = prior; }
                };
            }
            input.setAttribute('inputmode', 'none');
            input.classList.add('universal-wheel-source');
            input.setAttribute('aria-haspopup', 'dialog');
        }
    }

    function init() {
        dialog = document.createElement('dialog');
        dialog.id = 'universalWheelDialog';
        dialog.className = 'glk-instrument-dialog glk-instrument-dialog--value';
        dialog.setAttribute('aria-labelledby', 'universalWheelTitle');
        dialog.innerHTML = `
            <header class="glk-inst-header">
                <div class="glk-inst-tab">
                    <i id="universalWheelIcon" class="ph-fill ph-hash" aria-hidden="true"></i>
                    <h2 id="universalWheelTitle"></h2>
                </div>
                <button type="button" id="universalWheelClose" class="glk-inst-close" aria-label="${say('Kapat', 'Close')}"><i class="ph-bold ph-x" aria-hidden="true"></i></button>
            </header>
            <div class="glk-inst-body">
                <div id="universalWheelBody"></div>
                <p id="universalWheelError" class="glk-inst-error" role="status"></p>
            </div>
            <footer class="glk-inst-dock">
                <button type="button" id="universalWheelCancel" class="glk-dock-btn glk-dock-btn--cancel"></button>
                <button type="button" id="universalWheelApply" class="glk-dock-btn glk-dock-btn--apply"></button>
            </footer>
        `;
        document.body.appendChild(dialog);

        const closeDialog = () => { customSession = null; dialog.close(); };
        document.getElementById('universalWheelClose').onclick = closeDialog;
        document.getElementById('universalWheelCancel').onclick = closeDialog;
        document.getElementById('universalWheelApply').onclick = () => {
            let value = !changed && (state.raw !== '' || state.composite) ? state.raw : serialize(state);
            if (state.kind === 'number' && target?.type === 'text' && state.raw.includes(',')) {
                value = value.replace('.', ',');
            }
            apply(value);
        };
        dialog.addEventListener('keydown', e => {
            if (!dialog.open || state?.kind !== 'number') return;
            if (/^[0-9]$/.test(e.key)) { e.preventDefault(); pressKey(e.key); }
            else if (e.key === ',' || e.key === '.') { e.preventDefault(); pressKey('.'); }
            else if (e.key === 'Backspace') { e.preventDefault(); pressKey('back'); }
            else if (e.key === 'Enter') { e.preventDefault(); document.getElementById('universalWheelApply').click(); }
        });

        const resolve = e => {
            const input = e.target.closest?.('input');
            if (!eligible(input)) return null;
            if (input.dataset.universalWheel !== '1') prepare(input);
            return input.dataset.universalWheel === '1' ? input : null;
        };
        window.PickerPress.bind(document, resolve, open);

        document.addEventListener('submit', e => {
            const invalid = [...(e.target.querySelectorAll?.('input[data-universal-wheel]') || [])].find(input => !input.disabled && !input.checkValidity());
            if (invalid) {
                e.preventDefault();
                e.stopImmediatePropagation();
                open(invalid);
                document.getElementById('universalWheelError').textContent = say('Bu alan için geçerli bir değer seçin.', 'Choose a valid value for this field.');
            }
        }, true);

        document.addEventListener('keydown', e => {
            if (['Enter', ' '].includes(e.key) && e.target.dataset?.universalWheel === '1') {
                e.preventDefault();
                e.stopPropagation();
                open(e.target);
            }
        }, true);

        prepare();
        observer = new MutationObserver(changes => {
            for (const change of changes) {
                for (const n of change.addedNodes) {
                    if (n.nodeType === 1 && !dialog.contains(n)) prepare(n);
                }
            }
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    window.UniversalWheel = { eligible, numericState, dateState, serialize, validValue, compositeState, daysInMonth, prepare, open, openCustomNumeric, inferModule };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
})();
