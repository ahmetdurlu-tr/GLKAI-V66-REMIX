/* Approximate gross expenditure: MET × kg × hours. Never deduct from food intake.
 * 2024 Adult Compendium: https://pacompendium.com/walking/ and /bicycling/.
 * Tempo choices represent level walking, stationary cycling, or leisure cycling.
 */
(() => {
    'use strict';
    const fallbackTables = {
        walking: { light: 2.8, moderate: 3.8, vigorous: 4.8 },
        pedal: { light: 4, moderate: 6, vigorous: 8 },
        cycling: { light: 4.3, moderate: 7, vigorous: 9 }
    };
    const catalog = window.ActivityCatalog || {};
    const englishNames = { detail_18240: 'Swimming · slow freestyle' };
    const englishBases = {
        'Yoga — Hatha / Power':'Yoga — Hatha / Power','Okçuluk':'Archery','Badminton':'Badminton','Basketbol':'Basketball','Bilardo':'Billiards','Bovling':'Bowling','Boks':'Boxing','Kriket':'Cricket','Kroket':'Croquet','Curling':'Curling','Dart':'Darts','Futsal':'Futsal','Eskrim':'Fencing','Florbol':'Floorball','Amerikan futbolu':'American football','Bayrak futbolu':'Flag football','Frizbi':'Frisbee','Ultimate frizbi':'Ultimate Frisbee','Golf':'Golf','Mini golf / vuruş alanı':'Mini golf / driving range','Jimnastik':'Gymnastics','Hentbol':'Handball','Çim hokeyi':'Field hockey','Buz hokeyi':'Ice hockey','Binicilik':'Horse riding','Dövüş sanatları':'Martial arts','Taekwondo':'Taekwondo','Judo':'Judo','Kendo':'Kendo','Kung fu jimnastiği':'Kung fu exercises','Kickboks':'Kickboxing','Lakros':'Lacrosse','Bocce':'Bocce','Netbol':'Netball','Oryantiring':'Orienteering','Raketbol':'Racquetball','Kaya tırmanışı':'Rock climbing','Bouldering':'Bouldering','İple iniş':'Rappelling','İp atlama':'Jump rope','Ragbi':'Rugby','Dokunmalı ragbi':'Touch rugby','Kaykay':'Skateboarding','Tekerlekli paten':'Roller skating','Inline paten':'Inline skating','Futbol':'Soccer','Yürüyerek futbol':'Walking soccer','Beyzbol / softbol':'Baseball / softball','Softbol':'Softball','Squash':'Squash','Masa tenisi':'Table tennis','Tai chi / qi gong':'Tai chi / qi gong','Oturarak tai chi':'Seated tai chi','Tai chi':'Tai chi','Tenis':'Tennis','Trambolin':'Trampoline','Voleybol':'Volleyball','Plaj voleybolu':'Beach volleyball','Güreş':'Wrestling','Atletizm':'Athletics','Kano/kürek':'Canoeing/rowing','Kayak kano':'Kayak','Su kayağı / wakeboard':'Water skiing / wakeboarding','Şnorkel':'Snorkeling','Sörf':'Surfing','SUP':'Stand-up paddleboarding','Yüzme':'Swimming','Su aerobiği':'Water aerobics','Sutopu':'Water polo','Suda yürüme':'Water walking','Buz pateni':'Ice skating','Sürat pateni':'Speed skating','Kayaklı koşu':'Cross-country skiing','Kayak':'Skiing','Alp kayağı / snowboard':'Alpine skiing / snowboarding','Snowboard':'Snowboarding','Ev egzersizi':'Home exercise','Vücut ağırlığı':'Bodyweight','İstasyon çalışması':'Circuit training','Ağırlık':'Weight training','Kettlebell':'Kettlebell','Evde genel egzersiz':'General home exercise','Evde hafif esneme':'Light stretching at home','Evde mat Pilates':'Mat Pilates at home','Pilates':'Pilates','Egzersiz topu':'Exercise ball','Video ile ev egzersizi':'Video home exercise','Yoga':'Yoga','HIIT':'HIIT','Evde Zumba':'Home Zumba','Sandalyeden kalkma':'Chair stands','Aerobik':'Aerobics','Eliptik':'Elliptical trainer','Merdiven egzersiz cihazı':'Stair-climbing machine','Kürek cihazı':'Rowing machine','Bale / modern dans':'Ballet / modern dance','Bale':'Ballet','Tap dansı':'Tap dance','Geleneksel danslar':'Traditional dance','Salon dansı':'Ballroom dance','Halk dansı':'Folk dance','Çağdaş dans':'Contemporary dance','Flamenko':'Flamenco','Caz dansı':'Jazz dance','Salsa':'Salsa','Ev işi':'Household chores','Yer süpürme':'Sweeping','Paspas':'Mopping','Elektrik süpürgesi':'Vacuuming','Bulaşık yıkama':'Dishwashing','Yemek hazırlama':'Meal preparation','Ütü':'Ironing','Çamaşır':'Laundry','Yatak/çarşaf değiştirme':'Changing bed linen','Yer/banyo fırçalama':'Scrubbing floors/bathroom'
    };
    const englishQualifiers = {
        'hedef atışı':'target shooting','müsabaka':'competition','maç':'match','serbest oyun':'recreational play','serbest çalışma':'open practice','şut çalışması':'shooting practice','antrenman drilleri':'practice drills','ring':'in the ring','kum torbası':'heavy bag','eşli antrenman':'partner training','genel':'general','düşük darbeli':'low-impact','yüksek darbeli':'high-impact','100–149 W':'100–149 W','150–199 W':'150–199 W','epe müsabakası':'épée competition','serbest':'recreational','çantayı taşıyarak yürüme':'walking while carrying a golf bag','ekipman arabasını çekerek':'pulling a golf trolley','motorlu araba ile':'using a motorized cart','bireysel':'individual','takım':'team','tırıs':'trotting','dörtnal':'cantering','yavaş yürüyüş':'slow walk','engel atlama':'show jumping','başlangıç çalışması':'beginner practice','orta tempolu çalışma':'moderate-intensity practice','müsabaka simülasyonu':'competition simulation','temel çalışma':'basic practice','yoğun çalışma':'vigorous practice','çok yoğun çalışma':'very vigorous practice','zor rota':'difficult route','hız':'speed','kolay/orta rota':'easy/moderate route','çift geçiş':'double unders','antrenman':'training','atıcılık':'pitching','yoğun':'vigorous','Yang':'Yang style','orta yoğunluk':'moderate intensity','çiftler':'doubles','rahat çiftler':'recreational doubles','tekler':'singles','top vurma çalışması':'ball-striking practice','salon müsabakası':'indoor competition','rahat oyun':'recreational play','gülle/disk/çekiç':'shot put / discus / hammer throw','atlama/cirit':'jumping / javelin','engelli koşu':'hurdles','hafif':'light','orta':'moderate','yarış':'racing','hızlı serbest':'fast freestyle','yavaş serbest':'slow freestyle','sırtüstü antrenman':'backstroke training','rahat sırtüstü':'recreational backstroke','kurbağalama antrenman':'breaststroke training','rahat kurbağalama':'recreational breaststroke','kelebek':'butterfly','orta hızda kulaç':'medium-pace laps','yavaş kulaç':'slow laps','rahat genel':'recreational, general','yavaş':'slow','hızlı':'fast','slalom':'slalom','dağda serbest':'off-piste','hafif plank/karın':'light plank/core exercise','orta şınav/mekik/hamle':'moderate push-ups/sit-ups/lunges','yoğun seri hareketler':'vigorous circuit exercise','sırt ve yer hareketleri':'back and floor exercises','istasyon çalışması':'circuit training','yoğun antrenman':'vigorous training','squat/deadlift':'squats/deadlifts','8–15 tekrar':'8–15 repetitions','squat/hamle/şınav':'squats/lunges/push-ups','yüksek yoğunluk':'high intensity','sallama':'swings','Hatha':'Hatha','Power':'Power','güneşe selam':'sun salutations','Vinyasa':'Vinyasa','burpee/Tabata':'burpees/Tabata','video':'video session','dakikada 6–12':'6–12 per minute','dakikada 18–24':'18–24 per minute','ders':'class','egzersiz':'exercise','gösteri':'performance','eşli':'partnered','ayakta hafif':'light, standing'
    };
    function translateCatalogLabel(text) {
        if (englishQualifiers[text]) return englishQualifiers[text];
        const parts = String(text).split(' · ');
        const base = englishBases[parts[0]];
        if (!base) return '';
        if (parts.length === 1) return base;
        let qualifier = englishQualifiers[parts.slice(1).join(' · ')];
        if (!qualifier) {
            const numeric = parts.slice(1).join(' · ').match(/^dakikada (.+)$/);
            const speed = parts.slice(1).join(' · ').match(/^yaklaşık (.+) km\/sa$/);
            const watts = parts.slice(1).join(' · ').match(/^(.+) W (altı|ve üzeri)$/);
            if (numeric) qualifier = numeric[1] === '100 altı' ? 'under 100 per minute' : numeric[1] + ' per minute';
            else if (speed) qualifier = 'about ' + speed[1] + ' km/h';
            else if (watts) qualifier = watts[1] + ' W ' + (watts[2] === 'altı' ? 'or less' : 'or more');
        }
        return qualifier ? base + ' · ' + qualifier : '';
    }
    const englishGroups = { 'Dans': 'Dance', 'Ev egzersizi ve kondisyon': 'Home exercise and conditioning', 'Ev içi günlük hareket': 'Daily movement at home', 'Genel hareket ve egzersiz': 'General movement and exercise', 'Kış sporları': 'Winter sports', 'Spor dalları': 'Sports', 'Yüzme ve su sporları': 'Swimming and water sports' };
    const tables = Object.keys(catalog).length ? Object.fromEntries(Object.entries(catalog).map(([id, item]) => [id, Object.fromEntries(Object.entries(item.paces).map(([pace, value]) => [pace, value.met]))])) : fallbackTables;
    const normalize = value => String(value || '').trim().toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
    const mappingKey = name => 'activity:' + normalize(name);
    function category(name) {
        const mapped = typeof DataManager !== 'undefined' ? DataManager.getProfile().activityTypes?.[mappingKey(name)] : null;
        if (mapped && Object.hasOwn(tables, mapped)) return mapped;
        const value = String(name || '').trim().toLocaleLowerCase('tr');
        if (['yürüyüş', 'walking', 'walk'].includes(value)) return 'walking';
        if (['pedal', 'ev bisikleti', 'sabit bisiklet', 'stationary cycling'].includes(value)) return 'pedal';
        if (['bisiklet', 'cycling', 'bicycle'].includes(value)) return 'cycling';
        return null;
    }
    function localizedName(id) { const item = catalog[id]; if (!item) return ''; if (!english()) return item.tr; return englishNames[id] || (item.en !== item.tr ? item.en : translateCatalogLabel(item.tr)) || item.en; }
    function suggestions(name) {
        const text = normalize(name);
        const matches = new Set();
        if (/yuru|walk/.test(text)) matches.add('walking');
        if (/pedal|sabit bisiklet|ev bisiklet|stationary/.test(text)) matches.add('pedal');
        else if (/bisiklet|bicycle|cycling/.test(text)) matches.add('cycling');
        if (/kosu|kostum|jog|running/.test(text)) matches.add('running');
        if (/yuz|havuz|swim|kulac/.test(text)) {
            if (/sirt|backstroke/.test(text)) matches.add('swim_back');
            else if (/kurbaga|breaststroke/.test(text)) matches.add('swim_breast');
            else if (/serbest|freestyle/.test(text)) matches.add('swim_free');
            else ['swim_free','swim_back','swim_breast'].forEach(id => matches.add(id));
        }
        if (/agirlik|kuvvet|dumbbell|halter|strength/.test(text)) matches.add('strength');
        if (/sinav|mekik|squat|plank|vucut agirligi|calisthenics/.test(text)) matches.add('bodyweight');
        if (/yoga/.test(text)) matches.add('yoga');
        if (/pilates/.test(text)) matches.add('pilates');
        if (/esneme|stretch/.test(text)) matches.add('stretching');
        return [...matches].filter(id => Object.hasOwn(catalog, id));
    }
    function saveType(name, type) {
        if (!Object.hasOwn(catalog, type)) throw Error(english() ? 'Choose an activity type.' : 'Aktivite türünü seç.');
        const profile = DataManager.getProfile();
        const next = { ...profile, activityTypes: { ...(profile.activityTypes || {}), [mappingKey(name)]: type } };
        DataManager.saveProfile(next);
    }
    function populateSelect(select, value = '') {
        if (!select) return;
        select.replaceChildren();
        const empty = document.createElement('option');
        empty.value = ''; empty.textContent = english() ? 'Which activity type is it similar to?' : 'Hangi aktivite türüne benziyor?'; select.appendChild(empty);
        const search = normalize(document.getElementById('newActivitySearch')?.value || '');
        const groups = new Map();
        Object.entries(catalog).filter(([id, item]) => !search || normalize(item.tr + ' ' + item.en).includes(search)).forEach(([id, item]) => {
            const groupLabel = item.group || (english() ? 'General types with pace selection' : 'Genel türler — tempo seçimiyle');
            const name = english() ? (englishGroups[groupLabel] || groupLabel) : groupLabel;
            if (!groups.has(name)) { const group = document.createElement('optgroup'); group.label = name; groups.set(name, group); select.appendChild(group); }
            const option = document.createElement('option'); option.value = id; option.textContent = localizedName(id); groups.get(name).appendChild(option);
        });
        select.value = value;
    }
    function suggestionText(name) {
        const proposed = suggestions(name);
        return proposed.length ? (english() ? 'Suggested matches: ' : 'Benzer tür önerisi: ') + proposed.map(localizedName).join(' / ') + (english() ? '. Confirm by choosing a type.' : '. Tür seçerek doğrula.') : (english() ? 'No clear match. Choose the closest type from the list.' : 'Net bir eşleşme bulunamadı. Listeden uygun türü seç.');
    }
    function matchingTypes(query) {
        const text = normalize(query);
        if (!text) return [];
        const words = text.split(/\s+/).filter(Boolean);
        const related = suggestions(query);
        return Object.entries(catalog).map(([id, item]) => {
            const name = normalize(item.tr + ' ' + item.en);
            const hits = words.filter(word => name.includes(word)).length;
            const score = name.startsWith(text) ? 100 : name.includes(text) ? 80 : hits === words.length ? 60 : related.includes(id) ? 30 : 0;
            return { id, item, score };
        }).filter(match => match.score).sort((a,b) => b.score-a.score || a.item.tr.localeCompare(b.item.tr,'tr'));
    }
    function renderSuggestions() {
        const input = document.getElementById('newActivityInput');
        const list = document.getElementById('activityNameSuggestions');
        if (!input || !list) return;
        list.replaceChildren();
        const matches = matchingTypes(input.value);
        list.hidden = !matches.length;
        document.getElementById('newActivityTypeHint').textContent = '';
        const help = document.getElementById('activityNameHelp');
        if (help) help.hidden = true;
        matches.forEach(({id,item}) => {
            const button = document.createElement('button'); button.type = 'button'; button.className = 'activity-name-suggestion';
            const icon = document.createElement('i'); icon.className = 'ph-fill ' + item.icon; icon.setAttribute('aria-hidden','true');
            const label = document.createElement('span'); label.textContent = localizedName(id);
            button.append(icon,label);
            button.addEventListener('click', () => {
                input.value = english() ? item.en : item.tr;
                document.getElementById('newActivityType').value = id;
                list.hidden = true;
                if (help) help.hidden = true;
                document.getElementById('newActivityTypeHint').textContent = (english() ? 'Selected: ' : 'Seçilen: ') + localizedName(id);
            });
            list.appendChild(button);
        });
    }
    function prepareAdd() {
        const name = document.getElementById('newActivityInput').value;
        const search = document.getElementById('newActivitySearch'); if (search) search.value = '';
        populateSelect(document.getElementById('newActivityType'), category(name) || '');
        document.getElementById('newActivityTypeHint').textContent = suggestionText(name);
        renderSuggestions();
        const picker = document.getElementById('activityTypePicker'); if (picker) picker.hidden = true;
    }
    function typeForSave() {
        const input = document.getElementById('newActivityInput');
        const select = document.getElementById('newActivityType');
        if (select.value && Object.hasOwn(catalog, select.value)) return select.value;
        const exact = Object.entries(catalog).find(([id, item]) => normalize(item.tr) === normalize(input.value) || normalize(item.en) === normalize(input.value));
        const known = category(input.value);
        if (exact || known) return exact?.[0] || known;
        const matches = matchingTypes(input.value);
        if (matches.length) {
            renderSuggestions();
            showToast(english() ? 'Choose the matching activity from the suggestions.' : 'Önerilerden uygun aktiviteyi seç.', 'warn');
            return null;
        }
        const picker = document.getElementById('activityTypePicker');
        picker.hidden = false;
        const help = document.getElementById('activityNameHelp'); if (help) help.hidden = false;
        select.focus();
        return null;
    }
    function estimate(name, minutes, tempo, weight) {
        const met = tables[category(name)]?.[tempo];
        const kg = Number(String(weight ?? '').replace(',', '.')), duration = Number(minutes);
        if (!met || !Number.isFinite(kg) || kg <= 0 || !Number.isFinite(duration) || duration <= 0) return null;
        const type = category(name), definition = catalog[type];
        return { kcal: Math.round(met * kg * duration / 60), met, weightKg: kg, minutes: duration, tempo, activity: name, activityType: type, sourceCode: definition?.paces[tempo]?.code || '', sourceUrl: definition?.source || '', method: 'MET-kg-hours-gross', source: '2024 Adult Compendium' };
    }
    const english = () => window.GLKOAITestLanguage?.currentLang === 'en';
    function label(snapshot) {
        return snapshot && Number.isFinite(snapshot.kcal) ? (english() ? 'Estimated burned: ≈ ' : 'Tahmini yakılan: ≈ ') + snapshot.kcal + ' kcal' : (english() ? 'Calorie estimate unavailable' : 'Kalori tahmini hesaplanmadı');
    }
    function recordLabel(item) {
        if (item.activityEnergy && Number.isFinite(item.activityEnergy.kcal)) return label(item.activityEnergy);
        const en = english();
        const reasons = [];
        if (!category(item.actName || item.name) || !Object.keys(tables[category(item.actName || item.name)] || {}).length) reasons.push(en ? 'this activity type is not yet supported' : 'bu aktivite türü için hesaplama henüz desteklenmiyor');
        else {
            if (!tables[category(item.actName || item.name)]?.[item.actTempo]) reasons.push(en ? 'pace information is missing from this record' : 'bu kayıtta tempo bilgisi eksik');
            if (!(Number(item.activityWeightKg) > 0)) reasons.push(en ? 'weight information was not saved with this record' : 'bu kayıtta kilo bilgisi saklanmamış');
            if (!(Number(item.actDuration || item.duration) > 0)) reasons.push(en ? 'duration information is missing' : 'süre bilgisi eksik');
        }
        return (en ? 'Calorie estimate unavailable: ' : 'Kalori tahmini hesaplanmadı: ') + (reasons.join('; ') || (en ? 'calculation data was not saved' : 'hesaplama verisi kaydedilmemiş')) + '.';
    }
    function preview() {
        const definition = catalog[category(selectedActivity)];
        const tempoInput = document.getElementById('actTempo');
        const tempoChoice = document.querySelector('.activity-tempo-choice');
        if (tempoChoice) tempoChoice.hidden = !!definition?.fixed;
        if (definition?.fixed) tempoInput.value = 'fixed';
        else if (definition && !definition.paces[tempoInput.value]) tempoInput.value = '';
        const selectedTempo = document.getElementById('actTempo')?.value || '';
        document.querySelectorAll('[data-activity-tempo]').forEach(button => {
            button.disabled = !!definition && !definition.paces[button.dataset.activityTempo];
            button.setAttribute('aria-pressed', String(button.dataset.activityTempo === selectedTempo));
        });
        const output = document.getElementById('activityEnergyPreview');
        if (!output) return;
        const duration = document.getElementById('actDuration').value;
        const tempo = document.getElementById('actTempo').value;
        const snapshot = estimate(selectedActivity, duration, tempo, DataManager.getProfile().weight);
        const assumption = definition?.paces[tempo];
        const explanation = snapshot ? label(snapshot) + '\n' + (english() ? assumption?.en || '' : assumption?.tr || '') + '\n' + snapshot.weightKg + ' kg · ' + snapshot.minutes + (english() ? ' min' : ' dk') : recordLabel({ name: selectedActivity, actDuration: duration, actTempo: tempo, activityWeightKg: DataManager.getProfile().weight });
        output.replaceChildren();
        const value = document.createElement('strong');
        value.textContent = snapshot ? '≈ ' + snapshot.kcal + ' kcal' : (english() ? 'Estimate unavailable' : 'Hesaplanmadı');
        const info = document.createElement('button'); info.type = 'button'; info.className = snapshot ? 'energy-info-button' : 'energy-info-button energy-info-warning';
        info.setAttribute('aria-label', english() ? 'Show calculation explanation' : 'Hesaplama açıklamasını göster');
        const glyph = document.createElement('i'); glyph.className = snapshot ? 'ph-fill ph-info' : 'ph-fill ph-warning'; glyph.setAttribute('aria-hidden','true'); info.appendChild(glyph);
        info.addEventListener('click', () => {
            document.getElementById('activityEnergyInfoTitle').textContent = english() ? 'Calorie estimate' : 'Kalori tahmini';
            document.getElementById('activityEnergyInfoBody').textContent = explanation + '\n\n' + (english() ? 'This is an estimate including resting energy, not a direct measurement.' : 'Bu değer dinlenme payını içeren bir tahmindir; doğrudan ölçüm değildir.');
            document.getElementById('activityEnergyInfoDialog').showModal();
        });
        output.append(value, info);
    }
    function refreshLanguage() {
        const select = document.getElementById('newActivityType');
        if (!select) return;
        const selected = select.value;
        populateSelect(select, selected);
        select.profileChoiceRefresh?.();
        renderSuggestions();
        const hint = document.getElementById('newActivityTypeHint');
        if (hint && selected && catalog[selected]) hint.textContent = (english() ? 'Selected: ' : 'Seçilen: ') + localizedName(selected);
        else if (hint && !document.getElementById('activityTypePicker')?.hidden) hint.textContent = suggestionText(document.getElementById('newActivityInput')?.value || '');
    }
    window.ActivityEnergy = { category, estimate, label, recordLabel, preview, suggestions, saveType, prepareAdd, matchingTypes, typeForSave, refreshLanguage, localizedName };
    document.addEventListener('DOMContentLoaded', () => {
        document.getElementById('activityNameHelp')?.addEventListener('click', () => {
            document.getElementById('activityEnergyInfoTitle').textContent = english() ? 'Custom activity name' : 'Özel aktivite adı';
            document.getElementById('activityEnergyInfoBody').textContent = english() ? 'Keep your own name and choose a similar type below.' : 'Kendi verdiğin ismi koruyarak aşağıdan benzer türü seçebilirsin.';
            document.getElementById('activityEnergyInfoDialog').showModal();
        });
        document.getElementById('newActivitySearch')?.addEventListener('input', () => populateSelect(document.getElementById('newActivityType')));
        document.getElementById('activityEnergyInfoClose')?.addEventListener('click', () => document.getElementById('activityEnergyInfoDialog').close());
        document.getElementById('newActivityType')?.addEventListener('change', event => {
            const list = document.getElementById('activityNameSuggestions'); if (list) list.hidden = true;
            const item = catalog[event.target.value];
            if (item) document.getElementById('newActivityTypeHint').textContent = (english() ? 'Selected: ' : 'Seçilen: ') + localizedName(event.target.value);
        });
        document.getElementById('newActivityInput')?.addEventListener('input', () => {
            document.getElementById('newActivityType').value = '';
            const picker = document.getElementById('activityTypePicker'); if (picker) picker.hidden = true;
            renderSuggestions();
        });
        document.querySelectorAll('[data-activity-tempo]').forEach(button => {
            button.addEventListener('click', () => {
                document.getElementById('actTempo').value = button.dataset.activityTempo;
                preview();
            });
        });
        document.getElementById('actTempo')?.addEventListener('change', preview);
        document.getElementById('actDuration')?.addEventListener('input', preview);
        document.getElementById('activityButtons')?.addEventListener('click', preview);
        preview();
    });
})();
