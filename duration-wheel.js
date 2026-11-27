/* Activity-only duration picker. Stored values remain minutes. */
(() => {
    'use strict';
    const itemHeight = 40;
    let dialog, target, hours = 0, minutes = 0;
    const say = (tr, en) => window.GLKOAITestLanguage?.currentLang === 'en' ? en : tr;
    const pad = value => String(value).padStart(2, '0');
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
    }
    function updateReadout() {
        document.getElementById('durationWheelValue').textContent = `${pad(hours)}:${pad(minutes)}`;
    }
    function column(id, max, initial, change) {
        const list = document.getElementById(id);
        list.replaceChildren();
        for (let value = 0; value <= max; value++) {
            const option = document.createElement('div');
            option.className = 'duration-wheel-option';
            option.setAttribute('role', 'option');
            option.id = id + '-' + value;
            option.textContent = pad(value);
            option.addEventListener('click', () => { if (moved) return; list.scrollTo({ top: value * itemHeight, behavior: 'smooth' }); });
            list.appendChild(option);
        }
        function select() {
            const value = Math.min(max, Math.max(0, Math.round(list.scrollTop / itemHeight)));
            change(value);
            Array.from(list.children).forEach((option, index) => option.setAttribute('aria-selected', String(index === value)));
            list.setAttribute('aria-activedescendant', id + '-' + value);
            updateReadout();
        }
        list.onscroll = select;
        list.onkeydown = event => {
            let value = Math.round(list.scrollTop / itemHeight);
            if (event.key === 'ArrowUp') value--;
            else if (event.key === 'ArrowDown') value++;
            else if (event.key === 'Home') value = 0;
            else if (event.key === 'End') value = max;
            else return;
            event.preventDefault();
            list.scrollTo({ top: Math.min(max, Math.max(0, value)) * itemHeight, behavior: 'instant' });
        };
        let drag = null, moved = false;
        list.onpointerdown = event => {
            if (event.pointerType === 'touch' || event.button !== 0) return;
            event.preventDefault();
            drag = { y: event.clientY, top: list.scrollTop }; moved = false;
            list.style.scrollSnapType = 'none';
            list.setPointerCapture(event.pointerId);
        };
        list.onpointermove = event => {
            if (!drag) return;
            if (Math.abs(event.clientY - drag.y) > 3) moved = true;
            list.scrollTop = drag.top + drag.y - event.clientY;
        };
        const end = () => {
            if (!drag) return;
            drag = null; list.style.scrollSnapType = '';
            list.scrollTo({ top: Math.round(list.scrollTop / itemHeight) * itemHeight, behavior: 'smooth' });
        };
        list.onpointerup = end; list.onpointercancel = end;
        list.onclick = event => { if (moved) { event.stopPropagation(); moved = false; } };
        requestAnimationFrame(() => { list.scrollTop = initial * itemHeight; select(); });
    }
    function open(id) {
        target = document.getElementById(id);
        if (!target) return;
        const total = Math.max(0, Math.round(Number(target.value) || 0));
        hours = Math.floor(total / 60); minutes = total % 60;
        document.getElementById('durationWheelTitle').textContent = id === 'actGoal' ? say('Günlük hedef süresi', 'Daily target duration') : say('Aktivite süresi', 'Activity duration');
        document.getElementById('durationWheelHoursLabel').textContent = say('Saat', 'Hours');
        document.getElementById('durationWheelMinutesLabel').textContent = say('Dakika', 'Minutes');
        document.getElementById('durationWheelApply').textContent = say('UYGULA', 'APPLY');
        document.getElementById('durationWheelCancel').textContent = say('VAZGEÇ', 'CANCEL');
        dialog.showModal();
        column('durationWheelHours', Math.max(99, hours), hours, value => { hours = value; });
        column('durationWheelMinutes', 59, minutes, value => { minutes = value; });
        updateReadout();
    }
    function init() {
        dialog = document.createElement('dialog');
        dialog.id = 'durationWheelDialog'; dialog.className = 'duration-wheel-dialog';
        dialog.setAttribute('aria-labelledby', 'durationWheelTitle');
        dialog.innerHTML = '<h2 id="durationWheelTitle" class="glk-orange-divider glk-orange-divider--heading"></h2><output id="durationWheelValue"></output><div class="duration-wheel-labels"><span id="durationWheelHoursLabel">Saat</span><span id="durationWheelMinutesLabel">Dakika</span></div><div class="duration-wheel-frame"><div id="durationWheelHours" class="duration-wheel-column" tabindex="0" role="listbox" aria-labelledby="durationWheelHoursLabel"></div><span class="duration-wheel-colon" aria-hidden="true">:</span><div id="durationWheelMinutes" class="duration-wheel-column" tabindex="0" role="listbox" aria-labelledby="durationWheelMinutesLabel"></div></div><div class="duration-wheel-actions glk-orange-divider-actions"><button type="button" id="durationWheelCancel">VAZGEÇ</button><button type="button" id="durationWheelApply" class="glk-orange-divider glk-orange-divider--corner-br">UYGULA</button></div>';
        document.body.appendChild(dialog);
        document.getElementById('durationWheelCancel').addEventListener('click', () => dialog.close());
        document.getElementById('durationWheelApply').addEventListener('click', () => {
            target.value = String(hours * 60 + minutes);
            target.dispatchEvent(new Event('input', { bubbles: true }));
            target.dispatchEvent(new Event('change', { bubbles: true }));
            refresh(); dialog.close();
        });
        for (const id of ['actDuration', 'actGoal']) {
            const input = document.getElementById(id);
            if (!input) continue;
            input.classList.add('duration-wheel-source');
            input.parentElement.classList.add('duration-wheel-field');
            const button = document.createElement('button'); button.type = 'button'; button.id = id + 'Wheel';
            button.className = 'duration-wheel-trigger'; button.setAttribute('aria-haspopup', 'dialog');
            if(window.PickerPress)window.PickerPress.bind(button,()=>button,()=>open(id));else button.addEventListener('click', () => open(id)); input.after(button);
            input.addEventListener('input', refresh); input.addEventListener('change', refresh);
        }
        refresh();
    }
    window.DurationWheel = { open, refresh, format };
    document.addEventListener('DOMContentLoaded', init, { once: true });
})();
