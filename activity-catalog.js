/* Offline source table: 2024 Adult Compendium of Physical Activities.
 * Each pace is a representative documented activity, not an interpolation.
 * Source codes allow the selected assumption to be reviewed later.
 */
(() => {
    const walking = 'https://pacompendium.com/walking/';
    const cycling = 'https://pacompendium.com/bicycling/';
    const water = 'https://pacompendium.com/water-activities/';
    const exercise = 'https://pacompendium.com/conditioning-exercise/';
    const running = 'https://pacompendium.com/running/';
    const row = (met, code, tr, en) => ({ met, code, tr, en });
    window.ActivityCatalog = {
        walking: { tr: 'Yürüyüş (düz zemin)', en: 'Walking (level ground)', icon: 'ph-footprints', source: walking, paces: {
            light: row(2.8, '17152', 'Yavaş: yaklaşık 3,2–3,9 km/sa', 'Slow: about 3.2–3.9 km/h'),
            moderate: row(3.8, '17190', 'Orta: yaklaşık 4,5–5,5 km/sa', 'Moderate: about 4.5–5.5 km/h'),
            vigorous: row(4.8, '17200', 'Tempolu: yaklaşık 5,6–6,3 km/sa', 'Brisk: about 5.6–6.3 km/h') } },
        pedal: { tr: 'Sabit bisiklet / pedal', en: 'Stationary cycling', icon: 'ph-bicycle', source: cycling, paces: {
            light: row(4, '01214', 'Hafif direnç: yaklaşık 50 W', 'Light resistance: about 50 W'),
            moderate: row(6, '01220', 'Orta direnç: yaklaşık 90–100 W', 'Moderate resistance: about 90–100 W'),
            vigorous: row(8, '01228', 'Yüksek direnç: yaklaşık 126–150 W', 'High resistance: about 126–150 W') } },
        cycling: { tr: 'Bisiklet (dışarıda)', en: 'Outdoor cycling', icon: 'ph-bicycle', source: cycling, paces: {
            light: row(4.3, '01015', 'Rahat sürüş', 'Easy cycling'), moderate: row(7, '01016', 'Orta tempolu sürüş', 'Moderate cycling'), vigorous: row(9, '01017', 'Yoğun sürüş', 'Vigorous cycling') } },
        running: { tr: 'Koşu (düz zemin)', en: 'Running (level ground)', icon: 'ph-person-simple-run', source: running, paces: {
            light: row(6.5, '12028', 'Yaklaşık 6,4–6,8 km/sa', 'About 6.4–6.8 km/h'), moderate: row(8.5, '12030', 'Yaklaşık 8–8,4 km/sa', 'About 8–8.4 km/h'), vigorous: row(11, '12070', 'Yaklaşık 11,3 km/sa', 'About 11.3 km/h') } },
        swim_free: { tr: 'Yüzme — serbest', en: 'Swimming — freestyle', icon: 'ph-waves', source: water, paces: {
            light: row(5.8, '18240', 'Yavaş serbest yüzme', 'Slow recreational freestyle'), moderate: row(8, '18290', 'Orta hızda kulaç', 'Medium-speed crawl'), vigorous: row(9.8, '18230', 'Hızlı serbest yüzme', 'Fast freestyle laps') } },
        swim_back: { tr: 'Yüzme — sırtüstü', en: 'Swimming — backstroke', icon: 'ph-waves', source: water, paces: {
            light: row(4.8, '18255', 'Rahat sırtüstü yüzme', 'Recreational backstroke'), vigorous: row(9.5, '18250', 'Antrenman temposu', 'Training pace') } },
        swim_breast: { tr: 'Yüzme — kurbağalama', en: 'Swimming — breaststroke', icon: 'ph-waves', source: water, paces: {
            light: row(5.3, '18265', 'Rahat kurbağalama', 'Recreational breaststroke'), vigorous: row(10.3, '18260', 'Antrenman temposu', 'Training pace') } },
        strength: { tr: 'Ağırlık / kuvvet egzersizi', en: 'Resistance training', icon: 'ph-barbell', source: exercise, paces: {
            moderate: row(3.5, '02054', 'Farklı ağırlıklarla 8–15 tekrar', 'Varied weights, 8–15 repetitions'), vigorous: row(6, '02050', 'Yoğun ağırlık antrenmanı', 'Vigorous weight training') } },
        bodyweight: { tr: 'Vücut ağırlığı egzersizi', en: 'Calisthenics', icon: 'ph-person-simple-run', source: exercise, paces: {
            light: row(2.8, '02024', 'Hafif yer egzersizleri', 'Light floor exercises'), moderate: row(3.8, '02022', 'Orta yoğunlukta egzersiz', 'Moderate calisthenics'), vigorous: row(7.5, '02020', 'Yoğun seri egzersiz', 'Vigorous calisthenics') } },
        yoga: { tr: 'Yoga — Hatha / Power', en: 'Yoga — Hatha / Power', icon: 'ph-person-simple-tai-chi', source: exercise, paces: {
            light: row(2.3, '02150', 'Hatha yoga', 'Hatha yoga'), vigorous: row(4, '02160', 'Power yoga', 'Power yoga') } },
        pilates: { tr: 'Pilates', en: 'Pilates', icon: 'ph-person-simple-tai-chi', source: exercise, paces: {
            light: row(1.8, '02103', 'Mat üzerinde geleneksel Pilates', 'Traditional mat Pilates'), moderate: row(2.8, '02105', 'Genel Pilates', 'General Pilates') } },
        stretching: { tr: 'Esneme', en: 'Stretching', icon: 'ph-person-simple-tai-chi', source: exercise, paces: {
            light: row(2.3, '02101', 'Hafif esneme', 'Mild stretching') } },
        other: { tr: 'Diğer — kalori hesabı olmadan', en: 'Other — without calorie estimation', icon: 'ph-person-simple-run', paces: {} }
    };
})();
