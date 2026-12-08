/* GLK●AI Frame-Integrated App-Owned Digital Duration Instrument (SÜRE SEÇ).
   Stored values remain minutes. Single-tap senior-friendly (54px) controls. */
(() => {
    'use strict';
    let dialog, target, hours = 0, minutes = 0;
    const say = (tr, en) => window.GLKOAITestLanguage?.currentLang === 'en' ? en : tr;
    const pad = value => String(value).padStart(2, '0');
    const PRESETS = [15, 30, 45, 60];

    function format(value) {
        if (value === '' || value == null || !Number.isFinite(Number(value))) return '00:00';
        const total = Math.max(0, Math.round(Number(value)));
        return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
    }

    function refresh() {
        for (const id of ['actDuration', 'actGoal']) {
            const input = document.getElementById(id), button = document.getElementById(id + 'Wheel');
            if (input && button) {
                button.textContent = format(input.value);
                button.setAttribute('aria-label', (id === 'actGoal' ? say('Günlük hedef süresi', 'Daily target duration') : say('Aktivite süresi', 'Activity duration')) + ': ' + format(input.value));
            }
        }
        if (dialog) {
            const closeBtn = document.getElementById('durationWheelClose');
            if (closeBtn) closeBtn.setAttribute('aria-label', say('Kapat', 'Close'));
            const presets = dialog.querySelector('.glk-dur-presets');
            if (presets) presets.setAttribute('aria-label', say('Hızlı süre', 'Quick duration'));
            const hMinus = document.getElementById('durationHourMinus');
            if (hMinus) hMinus.setAttribute('aria-label', say('Saati azalt', 'Decrease hours'));
            const hPlus = document.getElementById('durationHourPlus');
            if (hPlus) hPlus.setAttribute('aria-label', say('Saati artır', 'Increase hours'));
            const mMinus = document.getElementById('durationMinMinus');
            if (mMinus) mMinus.setAttribute('aria-label', say('Dakikayı azalt', 'Decrease minutes'));
            const mPlus = document.getElementById('durationMinPlus');
            if (mPlus) mPlus.setAttribute('aria-label', say('Dakikayı artır', 'Increase minutes'));
            const hLbl = document.getElementById('durationWheelHoursLabel');
            if (hLbl) hLbl.textContent = say('SAAT', 'HOURS');
            const mLbl = document.getElementById('durationWheelMinutesLabel');
            if (mLbl) mLbl.textContent = say('DAKİKA', 'MINUTES');
            const tLbl = document.getElementById('durationTotalLabel');
            if (tLbl) tLbl.textContent = say('TOPLAM SÜRE', 'TOTAL DURATION');
            dialog.querySelectorAll('.glk-dur-preset').forEach(btn => {
                btn.textContent = `${btn.dataset.mins} ${say('dk', 'min')}`;
            });
            syncUI();
        }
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

    function syncUI() {
        const total = hours * 60 + minutes;
        const hEl = document.getElementById('durationHourVal');
        const mEl = document.getElementById('durationMinVal');
        const totalEl = document.getElementById('durationWheelValue');
        if (hEl) hEl.textContent = pad(hours);
        if (mEl) mEl.textContent = pad(minutes);
        if (totalEl) {
            totalEl.textContent = total > 0
                ? `${total} ${say('dk', 'min')}`
                : `0 ${say('dk', 'min')}`;
        }
        dialog?.querySelectorAll('.glk-dur-preset').forEach(btn => {
            btn.setAttribute('aria-pressed', String(Number(btn.dataset.mins) === total));
        });
    }

    function open(id) {
        target = document.getElementById(id);
        if (!target) return;
        const total = Math.max(0, Math.round(Number(target.value) || 0));
        hours = Math.floor(total / 60);
        minutes = total % 60;
        document.getElementById('durationWheelTitle').textContent = id === 'actGoal' ? say('HEDEF SÜRE', 'TARGET DURATION') : say('SÜRE SEÇ', 'DURATION');
        document.getElementById('durationWheelHoursLabel').textContent = say('SAAT', 'HOURS');
        document.getElementById('durationWheelMinutesLabel').textContent = say('DAKİKA', 'MINUTES');
        document.getElementById('durationTotalLabel').textContent = say('TOPLAM SÜRE', 'TOTAL DURATION');
        document.getElementById('durationWheelCancel').innerHTML = `<i class="ph-bold ph-x" aria-hidden="true"></i><span>${say('İPTAL', 'CANCEL')}</span>`;
        document.getElementById('durationWheelApply').innerHTML = `<i class="ph-bold ph-check" aria-hidden="true"></i><span>${say('UYGULA', 'APPLY')}</span>`;
        dialog.querySelectorAll('.glk-dur-preset').forEach(btn => {
            btn.textContent = `${btn.dataset.mins} ${say('dk', 'm')}`;
        });
        dialog.showModal();
        syncUI();
    }

    function init() {
        dialog = document.createElement('dialog');
        dialog.id = 'durationWheelDialog';
        dialog.className = 'glk-instrument-dialog glk-instrument-dialog--duration';
        dialog.dataset.glkModule = 'activity';
        dialog.setAttribute('aria-labelledby', 'durationWheelTitle');
        dialog.innerHTML = `
            <header class="glk-inst-header">
                <div class="glk-inst-tab">
                    <i class="ph-fill ph-timer" aria-hidden="true"></i>
                    <h2 id="durationWheelTitle">SÜRE SEÇ</h2>
                </div>
                <button type="button" id="durationWheelClose" class="glk-inst-close" aria-label="${say('Kapat', 'Close')}"><i class="ph-bold ph-x" aria-hidden="true"></i></button>
            </header>
            <div class="glk-inst-body">
                <div class="glk-seg-bar glk-dur-presets" role="group" aria-label="${say('Hızlı süre', 'Quick duration')}">
                    ${PRESETS.map(m => `<button type="button" class="glk-dur-preset" data-mins="${m}" aria-pressed="false">${m} dk</button>`).join('')}
                </div>
                <div class="glk-inst-field">
                    <span id="durationWheelHoursLabel" class="glk-inst-label">SAAT</span>
                    <div class="glk-inst-rail">
                        <button type="button" id="durationHourMinus" class="glk-inst-endcap" aria-label="${say('Saati azalt', 'Decrease hours')}">−</button>
                        <span id="durationHourVal" class="glk-inst-rail-val">00</span>
                        <button type="button" id="durationHourPlus" class="glk-inst-endcap" aria-label="${say('Saati artır', 'Increase hours')}">+</button>
                    </div>
                </div>
                <div class="glk-inst-field">
                    <span id="durationWheelMinutesLabel" class="glk-inst-label">DAKİKA</span>
                    <div class="glk-inst-rail">
                        <button type="button" id="durationMinMinus" class="glk-inst-endcap" aria-label="${say('Dakikayı azalt', 'Decrease minutes')}">−</button>
                        <span id="durationMinVal" class="glk-inst-rail-val">00</span>
                        <button type="button" id="durationMinPlus" class="glk-inst-endcap" aria-label="${say('Dakikayı artır', 'Increase minutes')}">+</button>
                    </div>
                </div>
                <div class="glk-inst-summary">
                    <span id="durationTotalLabel">TOPLAM SÜRE</span>
                    <output id="durationWheelValue">0 dk</output>
                </div>
            </div>
            <footer class="glk-inst-dock">
                <button type="button" id="durationWheelCancel" class="glk-dock-btn glk-dock-btn--cancel"></button>
                <button type="button" id="durationWheelApply" class="glk-dock-btn glk-dock-btn--apply"></button>
            </footer>
        `;
        document.body.appendChild(dialog);

        document.getElementById('durationWheelClose').addEventListener('click', () => dialog.close());
        document.getElementById('durationWheelCancel').addEventListener('click', () => dialog.close());
        document.getElementById('durationWheelApply').addEventListener('click', () => {
            if (target) {
                target.value = String(hours * 60 + minutes);
                target.dispatchEvent(new Event('input', { bubbles: true }));
                target.dispatchEvent(new Event('change', { bubbles: true }));
            }
            refresh();
            dialog.close();
        });

        dialog.querySelectorAll('.glk-dur-preset').forEach(btn => {
            btn.addEventListener('click', () => {
                const m = Number(btn.dataset.mins) || 0;
                hours = Math.floor(m / 60);
                minutes = m % 60;
                syncUI();
            });
        });

        attachHoldRepeat(document.getElementById('durationHourMinus'), () => { hours = Math.max(0, hours - 1); syncUI(); });
        attachHoldRepeat(document.getElementById('durationHourPlus'), () => { hours = Math.min(23, hours + 1); syncUI(); });
        attachHoldRepeat(document.getElementById('durationMinMinus'), () => {
            if (minutes > 0) minutes--;
            else if (hours > 0) { hours--; minutes = 59; }
            syncUI();
        });
        attachHoldRepeat(document.getElementById('durationMinPlus'), () => {
            if (minutes < 59) minutes++;
            else if (hours < 23) { hours++; minutes = 0; }
            syncUI();
        });

        for (const id of ['actDuration', 'actGoal']) {
            const input = document.getElementById(id);
            if (!input) continue;
            input.classList.add('duration-wheel-source');
            input.parentElement.classList.add('duration-wheel-field');
            const button = document.createElement('button');
            button.type = 'button';
            button.id = id + 'Wheel';
            button.className = 'duration-wheel-trigger';
            button.setAttribute('aria-haspopup', 'dialog');
            if (window.PickerPress) window.PickerPress.bind(button, () => button, () => open(id));
            else button.addEventListener('click', () => open(id));
            input.after(button);
            input.addEventListener('input', refresh);
            input.addEventListener('change', refresh);
        }
        refresh();
    }

    window.DurationWheel = { open, refresh, format };
    document.addEventListener('DOMContentLoaded', init, { once: true });
})();
