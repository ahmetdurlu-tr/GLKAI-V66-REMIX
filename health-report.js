/* Patient-generated data summaries. Descriptive estimates, not diagnoses. */
'use strict';
const HealthReport = (()=>{
 const keys=['protein','carbohydrate','sugar','fat','salt'];
 const finite=x=>x!==null&&x!==undefined&&x!==''&&Number.isFinite(Number(x));
 const num=x=>finite(x)?Number(x):null;
 const avg=xs=>xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fmt=(x,d=1)=>x===null||x===undefined||!Number.isFinite(x)?'—':Number(x.toFixed(d)).toLocaleString('tr-TR');
 function dayOf(r){const s=String(r?.dateStr||'');const m=s.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);if(m)return `${m[3]}-${m[2]}-${m[1]}`;const x=new Date(r?.timestamp);return Number.isFinite(x.getTime())?`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`:'';}
 function localISO(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
 function pearson(){return null;}

 function validBasis(sn){if(!sn||!finite(sn.basis)||Number(sn.basis)<=0)return false;const metric=['gr','g','gram','grams','ml'].includes(String(sn.unit||'').trim().toLocaleLowerCase('tr'));return !metric||Number(sn.basis)===100;}
 function isWaterDesc(desc,snaps){const text=String(desc),name=text.replace(/\s*\([\d.,]+\s+[^()]+\)\s*$/,'').trim();const sn=(Array.isArray(snaps)?snaps:[]).find(x=>x?.name===name);return sn?.isWater===true||(['su','water'].includes(name.toLocaleLowerCase('tr'))&&/\s(?:ml|bardak|glass)\)$/i.test(text));}
 const foodGroupLabels={carbohydrate:'Karbonhidrat grubu',protein:'Protein grubu',fat:'Yağ grubu',produce:'Sebze ve meyve',other:'Diğer / karma / tanınmayan'};
 const foodGroupNames={
  carbohydrate:['ekmek','beyaz ekmek','tam buğday ekmeği','çavdar ekmeği','kepek ekmeği','pide','lavaş','makarna','sade makarna','pirinç','pirinç pilavı','bulgur','bulgur pilavı','yulaf','yulaf ezmesi','patates','haşlanmış patates','fırında patates','kuru fasulye','mercimek','haşlanmış mercimek','mercimek çorbası','nohut','haşlanmış nohut','haşlanmış fasulye','bread','whole wheat bread','pasta','rice','oats','potato','boiled potato','lentils','cooked lentils','chickpeas','beans','brot','vollkornbrot','reis','kartoffeln','linsen','kichererbsen','pane','riso','pasta','lenticchie','ceci','pain','riz','lentilles','pois chiches','roti','chapati','naan'],
  protein:['yumurta','haşlanmış yumurta','tavuk','tavuk göğsü','tavuk göğüs (haşlama/ızgara)','ızgara tavuk','haşlanmış tavuk','balık','ızgara balık','haşlanmış balık','kırmızı et','ızgara et','süt','yoğurt','sade yoğurt','ayran','beyaz peynir','kaşar peyniri','lor peyniri','peynir','egg','boiled egg','chicken breast','grilled chicken','fish','milk','yogurt','plain yogurt','cheese','ei','hähnchenbrust','fisch','milch','joghurt','käse','uovo','pollo','latte','yogurt bianco','oeuf','poulet','lait','yaourt'],
  fat:['zeytinyağı','tereyağı','zeytin','siyah zeytin','yeşil zeytin','avokado','ceviz','fındık','badem','zeytinyağı (sızma)','olive oil','butter','olives','avocado','walnuts','hazelnuts','almonds','olivenöl','butter','oliven','walnüsse','mandeln','olio di oliva','burro','olive','huile d’olive','beurre'],
  produce:['domates','salatalık','elma','armut','muz','portakal','mandalina','çilek','üzüm','kivi','şeftali','kayısı','erik','kiraz','karpuz','kavun','marul','roka','ıspanak','brokoli','havuç','biber','soğan','kabak','patlıcan','karnabahar','lahana','salata','mevsim salatası','sebze yemeği','apple','pear','banana','orange','tomato','cucumber','carrot','lettuce','broccoli','apfel','birne','banane','tomate','gurke','karotte','mela','pomodoro','banana','pomme','tomate','concombre']
 };
 function foodGroup(name,snapshot){
  const allowed=['carbohydrate','protein','fat','produce','mixed','other'];
  if(allowed.includes(snapshot?.foodGroup))return snapshot.foodGroup==='mixed'?'other':snapshot.foodGroup;
  const library=typeof FoodLibraryManager!=='undefined' && Array.isArray(FoodLibraryManager.library)?FoodLibraryManager.library:[];
  const matches=library.filter(x=>snapshot?.foodCatalogId ? x.foodCatalogId===snapshot.foodCatalogId : x.ad===name);
  if(matches.length===1 && allowed.includes(matches[0].foodGroup))return matches[0].foodGroup==='mixed'?'other':matches[0].foodGroup;
  const n=String(name||'').trim().replace(/\s+/g,' ').toLocaleLowerCase('tr-TR');for(const key of ['carbohydrate','protein','fat','produce'])if(foodGroupNames[key].includes(n))return key;return 'other';
 }
 function analyze(all,start,end){
  const rows=canonicalRows(Array.isArray(all)?all:[]).rows.filter(r=>{const d=dayOf(r);return validDay(d)&&d>=start&&d<=end;});const map=new Map();
  const day=d=>{if(!map.has(d))map.set(d,{date:d,meals:0,foodCount:0,covered:0,complete:true,calories:0,caloriesKnown:0,totals:Object.fromEntries(keys.map(k=>[k,0])),known:Object.fromEntries(keys.map(k=>[k,0])),glucose:[],bloodPressure:[],activityMinutes:0,activityCount:0});return map.get(d)};
  let foodCount=0,covered=0,missingSnapshots=0,invalidBases=0;const foodFrequency=new Map();const foodRecords=[];
  for(const r of rows){const d=day(dayOf(r));const diets=Array.isArray(r.diets)?r.diets:[];if(diets.length){const snaps=Array.isArray(r.nutritionSnapshots)?r.nutritionSnapshots:[];if(diets.some(x=>!isWaterDesc(x,snaps)))d.meals++;d.foodCount+=diets.length;foodCount+=diets.length;
    diets.forEach((desc,i)=>{let text=String(desc),name=text.replace(/\s*\([\d.,]+\s+[^()]+\)\s*$/,'');foodFrequency.set(name,(foodFrequency.get(name)||0)+1);const sn=snaps.find(x=>x&&String(x.name||'').trim()===name.trim());const water=isWaterDesc(text,snaps);if(water)d.caloriesKnown++;else if(sn&&validBasis(sn)&&finite(sn.amount)&&Number(sn.amount)>0&&finite(sn.calories)&&Number(sn.calories)>=0){d.calories+=Number(sn.calories)*Number(sn.amount)/Number(sn.basis);d.caloriesKnown++;}let vals=water?Object.fromEntries(keys.map(k=>[k,0])):null;if(!water&&sn&&!validBasis(sn))invalidBases++;
     if(!water&&sn&&sn.nutrients&&finite(sn.amount)&&Number(sn.amount)>0&&validBasis(sn)){vals={};for(const k of keys){const val=num(sn.nutrients[k]);vals[k]=val!==null&&val>=0?val*Number(sn.amount)/Number(sn.basis):null;}if(vals.carbohydrate!==null&&vals.sugar!==null&&vals.sugar>vals.carbohydrate+.05)vals=null;}
     if(!vals){d.complete=false;missingSnapshots++;}else{let full=true;for(const k of keys){if(vals[k]!==null){d.totals[k]+=vals[k];d.known[k]++;}else if(['protein','carbohydrate','fat'].includes(k))full=false;}if(full){d.covered++;covered++;}else d.complete=false;}
     const calories=water?0:(sn&&validBasis(sn)&&finite(sn.amount)&&Number(sn.amount)>0&&finite(sn.calories)&&Number(sn.calories)>=0?Number(sn.calories)*Number(sn.amount)/Number(sn.basis):null);foodRecords.push({date:d.date,time:r.time||'',desc:text,values:vals,calories,water,group:water?null:foodGroup(name,sn)});
    });}
   const isGlucose=!['pressure','activity','nutrition_only','symptom_only','medication_only'].includes(r.type);const g=isGlucose?num(r.val??r.glucoseVal):null;if(g!==null&&g>0)d.glucose.push({value:g,time:r.time||'',category:r.category||''});
   if(r.type==='pressure'){const sys=num(r.sys??r.bpSys),dia=num(r.dia??r.bpDia),pulse=num(r.pulse??r.bpPulse);if(sys!==null&&dia!==null&&sys>0&&dia>0)d.bloodPressure.push({sys,dia,pulse,time:r.time||''});}
   if(r.type==='activity'){const minutes=num(r.duration??r.actDuration);if(minutes!==null&&minutes>0){d.activityMinutes+=minutes;d.activityCount++;}}
  }
  const days=[...map.values()].sort((a,b)=>a.date.localeCompare(b.date));for(const d of days){d.glucose.sort((a,b)=>a.time.localeCompare(b.time));d.bloodPressure.sort((a,b)=>a.time.localeCompare(b.time));}const nutritionDays=days.filter(d=>d.meals>0);const completeDays=nutritionDays.filter(d=>d.complete&&d.foodCount===d.covered);
  const totals=Object.fromEntries(keys.map(k=>[k,completeDays.reduce((a,d)=>a+d.totals[k],0)]));const macroEnergy={protein:totals.protein*4,carbohydrate:totals.carbohydrate*4,fat:totals.fat*9};const energy=Object.values(macroEnergy).reduce((a,b)=>a+b,0);const shares=energy?Object.fromEntries(Object.entries(macroEnergy).map(([k,v])=>[k,v/energy*100])):null;
  const byCategory=(d,kind)=>d.glucose.filter(v=>v.category===kind).map(v=>v.value);
  const comparisons=[];
  comparisons.forEach(c=>c.r=pearson(c.pairs.map(p=>[p.x,p.y])));
  const timeline=buildTimeline(rows);const mealPairs=matchMeals(timeline);const mealContexts=mealContext(timeline);const foodPatterns=foodComparisons(mealPairs);const activityBp=activityPressurePairs(timeline);return {auditDuplicates:canonicalRows(Array.isArray(all)?all:[]).duplicates,invalidDatesAll:(Array.isArray(all)?all:[]).filter(r=>!validDay(dayOf(r))).length,rows,days,nutritionDays,completeDays,foodCount,covered,missingSnapshots,invalidBases,totals,macroEnergy,shares,foodRecords,timeline,mealPairs,mealContexts,foodPatterns,activityBp,foodFrequency:[...foodFrequency].sort((a,b)=>b[1]-a[1]),comparisons};
 }
 // Times are recorded times, not proof of the moment food was eaten or activity began.
 function eventMs(r){const d=dayOf(r),t=String(r.time||'');if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))return null;const n=new Date(d+'T'+t+':00Z').getTime();return Number.isFinite(n)?n:null;}
 function buildTimeline(rows){const out=[];for(const r of rows){const at=eventMs(r);if(at===null)continue;const base={at,date:dayOf(r),time:r.time};const diets=Array.isArray(r.diets)?r.diets:[];if(diets.length){const snaps=Array.isArray(r.nutritionSnapshots)?r.nutritionSnapshots:[];const isWater=diets.every(x=>isWaterDesc(x,snaps));let carb=0,known=true;for(const desc of diets){const name=String(desc).replace(/\s*\([\d.,]+\s+[^()]+\)\s*$/,'');const sn=snaps.find(x=>x?.name===name);if(isWaterDesc(desc,snaps))continue;if(!sn||!finite(sn.amount)||!validBasis(sn)||!finite(sn.nutrients?.carbohydrate)){known=false;continue}carb+=Number(sn.nutrients.carbohydrate)*Number(sn.amount)/Number(sn.basis)}if(!isWater)out.push({...base,kind:'meal',label:diets.filter(x=>!isWaterDesc(x,snaps)).join(', '),carb:known?carb:null});for(const water of diets.filter(x=>isWaterDesc(x,snaps))){const m=String(water).match(/\(([\d.,]+)\s+([^()]+)\)\s*$/);let ml=null;if(m){const amount=Number(m[1].replace(',','.')),u=m[2].trim().toLocaleLowerCase('tr');if(Number.isFinite(amount)&&amount>0){if(u==='ml')ml=amount;else if(['bardak','glass'].includes(u))ml=amount*250}}out.push({...base,kind:'water',label:String(water),value:ml})}}if(!['pressure','activity','nutrition_only','symptom_only','medication_only'].includes(r.type)){const v=num(r.val??r.glucoseVal);if(v>0)out.push({...base,kind:'glucose',value:v,category:r.category||'',label:`${v} mg/dL · ${{fasting:'Açlık',pre_meal:'Yemek öncesi',post_meal:'Yemek sonrası',control:'Kontrol'}[r.category]||'Tür belirtilmemiş'}`})}if(r.type==='pressure'){const sys=num(r.sys??r.bpSys),dia=num(r.dia??r.bpDia);if(sys>0&&dia>0)out.push({...base,kind:'pressure',value:sys,second:dia,pulse:num(r.pulse??r.bpPulse),label:`${sys}/${dia} mmHg`})}if(r.type==='activity'){const v=num(r.duration??r.actDuration);if(v>0)out.push({...base,kind:'activity',value:v,label:`${r.name||r.actName||'Aktivite'} · ${v} dk`})}if(r.drugs)out.push({...base,kind:'medicine',label:String(r.drugs)});if(Array.isArray(r.symptoms)&&r.symptoms.length)out.push({...base,kind:'symptom',label:r.symptoms.join(', ')})}return out.sort((a,b)=>a.at-b.at);}
 // Recorded times can be irregular: preserve their actual timing and avoid ambiguous meal associations.
 function matchMeals(){return [];}

 function mealContext(){return [];}

 function foodComparisons(){return [];}

 function activityPressurePairs(){return [];}

 // Presentation model: exact duplicate IDs may be collapsed in views, never deleted from storage.
 function canonicalRows(all){
  const seen=new Set(),rows=[];let duplicates=0;
  for(const r of all){if(!r||typeof r!=='object')continue;const key=r.id==null?null:String(r.id)+'|'+JSON.stringify(r);if(key&&seen.has(key)){duplicates++;continue;}if(key)seen.add(key);rows.push(r);}
  return {rows,duplicates};
 }
 function validDay(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(value||''))return false;const d=new Date(value+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;}
 function enumerateDays(start,end){const out=[];for(let at=Date.parse(start+'T00:00:00Z'),stop=Date.parse(end+'T00:00:00Z');at<=stop;at+=86400000)out.push(new Date(at).toISOString().slice(0,10));return out;}
 function reportModel(all,profile,start,end){
  if(!validDay(start)||!validDay(end)||start>end)throw Error('Invalid report date range');
  const unique=canonicalRows(Array.isArray(all)?all:[]),invalidDates=unique.rows.filter(r=>!validDay(dayOf(r))).length;
  const a=analyze(unique.rows, start,end),days=enumerateDays(start,end),byDay=new Map(a.days.map(d=>[d.date,d]));
  const glucose=[],pressure=[],pulse=[],medicines=[],symptoms=[],sleep=[],body=[],ledger=[];
  let missingTimes=0,invalidMeasurements=0;
  const add=(list,date,time,value,extra={})=>{if(num(value)!==null)list.push({date,time:time||'',value:Number(value),...extra});};
  for(const r of a.rows){
   const date=dayOf(r),time=/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time||'')?r.time:'';if(!time)missingTimes++;
   const entry={id:r.id,date,time,parts:[]};
   const isG=!['pressure','activity','nutrition_only','symptom_only','medication_only','sleep','body','weight','body_measurement'].includes(r.type);
   if(isG&&num(r.val??r.glucoseVal)!==null){const v=num(r.val??r.glucoseVal);if(v>0){add(glucose,date,time,v,{category:r.category||'unspecified'});entry.parts.push({kind:'glucose',value:v,category:r.category||'unspecified'});}else invalidMeasurements++;}
   if(r.type==='pressure'){const sys=num(r.sys??r.bpSys),dia=num(r.dia??r.bpDia),p=num(r.pulse??r.bpPulse);if(sys>0&&dia>0){pressure.push({date,time,sys,dia});entry.parts.push({kind:'pressure',sys,dia});}else invalidMeasurements++;if(p>0){add(pulse,date,time,p);entry.parts.push({kind:'pulse',value:p});}}
   if(r.type==='activity'){entry.parts.push({kind:'activity',name:r.name||r.actName||'',duration:num(r.duration??r.actDuration),tempo:r.actTempo||'',energy:num(r.activityEnergy?.kcal)});}
   if(Array.isArray(r.diets)&&r.diets.length)entry.parts.push({kind:'food',text:r.diets.join(' · ')});
   if(Array.isArray(r.symptoms)&&r.symptoms.length){for(const name of new Set(r.symptoms)){symptoms.push({date,time,name,severity:r.symptomSeverities?.[name]||''});}entry.parts.push({kind:'symptom',text:[...new Set(r.symptoms)].map(name=>name+(r.symptomSeverities?.[name]?' ('+r.symptomSeverities[name]+')':'')).join(' · ')});}
   if(Array.isArray(r.medicationIntakes)&&r.medicationIntakes.length){for(const m of r.medicationIntakes)medicines.push({date,time,name:m.name||'',strength:m.strength||'',amount:m.amount||''});entry.parts.push({kind:'medicine',text:r.medicationIntakes.map(m=>[m.name,m.strength,m.amount].filter(Boolean).join(' · ')).join('; ')});}
   else if(typeof r.drugs==='string'&&r.drugs.trim()){medicines.push({date,time,name:r.drugs,strength:'',amount:'',legacy:true});entry.parts.push({kind:'medicine',text:r.drugs});}
   if(['body','weight','body_measurement'].includes(r.type)){for(const key of ['weight','waist','bodyFat'])if(num(r[key])>0)body.push({date,time,key,value:Number(r[key])});if(num(r.bodyFatEstimate?.value)>0){body.push({date,time,key:'bodyFatEstimate',value:Number(r.bodyFatEstimate.value),method:r.bodyFatEstimate.method});entry.parts.push({kind:'bodyEstimate',text:'RFM ≈ '+r.bodyFatEstimate.value+' %'});}entry.parts.push({kind:'body',text:['weight','waist','bodyFat'].filter(k=>num(r[k])>0).map(k=>k+': '+r[k]).join(' · ')});}
   if(typeof r.note==='string'&&r.note.trim())entry.parts.push({kind:'note',text:r.note});
   if(entry.parts.length)ledger.push(entry);
  }
  const weightDay=profile.clinicalWizard?.topics?.basic?.weightRecordedDate||profile.clinicalWizard?.topics?.basic?.answers?.weightDate||'';
  if(validDay(weightDay)&&weightDay>=start&&weightDay<=end&&num(profile.weight)>0&&!body.some(b=>b.date===weightDay&&b.key==='weight'&&b.value===Number(profile.weight)))body.push({date:weightDay,time:'',key:'weight',value:Number(profile.weight),source:'profile'});
  let pendingSleep=0;const sleepSeen=new Set();
  for(const r of Array.isArray(profile.sleepDiary)?profile.sleepDiary:[]){const bed=Date.parse(r.bed),wake=Date.parse(r.wake);if(Number.isFinite(bed)&&!Number.isFinite(wake)){pendingSleep++;continue;}if(!Number.isFinite(bed)||!Number.isFinite(wake)||wake<bed)continue;const d=new Date(wake),date=localISO(d);if(date<start||date>end)continue;const key=r.id==null?null:String(r.id)+'|'+r.bed+'|'+r.wake;if(key&&sleepSeen.has(key))continue;if(key)sleepSeen.add(key);sleep.push({date,time:d.toTimeString().slice(0,5),bed:r.bed,wake:r.wake,hours:(wake-bed)/3600000,concerns:Array.isArray(r.concerns)?r.concerns:[]});}
  const groupByDate = (items, dateOf) => {
   const groups = new Map();
   for (const item of items) {
    const date = dateOf(item);
    if (!groups.has(date)) groups.set(date, []);
    groups.get(date).push(item);
   }
   return groups;
  };
  const eventDay = event => event.date;
  const waterDays = groupByDate(a.timeline.filter(event => event.kind === 'water'), eventDay);
  const activityDays = groupByDate(a.rows.filter(record => record.type === 'activity'), dayOf);
  const symptomDays = groupByDate(symptoms, eventDay);
  const medicineDays = groupByDate(medicines, eventDay);
  const sleepDays = groupByDate(sleep, eventDay);
  const daily = days.map(date => {
   const d = byDay.get(date);
   const waterEvents = waterDays.get(date);
   const activities = activityDays.get(date);
   const sleepEvents = sleepDays.get(date);
   const nutrient = key => d?.meals > 0 && d.known[key] === d.foodCount ? d.totals[key] : null;
   return {
    date,
    water: waterEvents?.every(event => num(event.value) !== null) ? waterEvents.reduce((sum, event) => sum + event.value, 0) : null,
    calories: d?.meals > 0 && d.caloriesKnown === d.foodCount ? d.calories : null,
    caloriePartial: d?.meals > 0 && d.caloriesKnown < d.foodCount,
    caloriesKnown: d?.calories ?? null,
    activity: d?.activityCount ? d.activityMinutes : null,
    activityEnergy: activities?.every(record => num(record.activityEnergy?.kcal) !== null)
     ? activities.reduce((sum, record) => sum + Number(record.activityEnergy.kcal), 0) : null,
    protein: nutrient('protein'), carbohydrate: nutrient('carbohydrate'), fat: nutrient('fat'),
    sugar: nutrient('sugar'), salt: nutrient('salt'),
    symptoms: symptomDays.get(date)?.length ?? null,
    medicines: medicineDays.get(date)?.length ?? null,
    sleep: sleepEvents ? sleepEvents.reduce((sum, event) => sum + event.hours, 0) : null
   };
  });
  const recordedDays=new Set([...a.rows.map(dayOf),...sleep.map(s=>s.date),...body.map(b=>b.date)]).size;
  const sort=(x,y)=>(x.date+' '+x.time).localeCompare(y.date+' '+y.time);for(const list of [glucose,pressure,pulse,medicines,symptoms,sleep,body,ledger])list.sort(sort);
  return {start,end,days,daily,glucose,pressure,pulse,medicines,symptoms,sleep,body,ledger,profile,analysis:a,audit:{duplicates:unique.duplicates,invalidDates,missingTimes,invalidMeasurements,pendingSleep,recordedDays,totalDays:days.length,unknownNutrition:a.missingSnapshots},recordCount:a.rows.length};
 }
 const sayReport=(en,tr,english)=>en?english:tr;
 function nfmt(value,en=false,d=1){return value==null||!Number.isFinite(Number(value))?'—':Number(Number(value).toFixed(d)).toLocaleString(en?'en-GB':'tr-TR');}
 function dateLabel(date,en=false){return new Date(date+'T12:00:00Z').toLocaleDateString(en?'en-GB':'tr-TR',{day:'2-digit',month:'short'});}
 function contextLabel(key,en){return ({fasting:en?'Fasting':'Açlık',pre_meal:en?'Before meal':'Yemek öncesi',post_meal:en?'After meal':'Yemek sonrası',control:en?'Other check':'Diğer kontrol',unspecified:en?'Context not recorded':'Bağlam kaydedilmemiş'})[key]||key;}
 function metricSummary(values,en){const valid=values.filter(v=>num(v)!==null).map(Number).sort((a,b)=>a-b),median=valid.length?(valid[Math.floor((valid.length-1)/2)]+valid[Math.floor(valid.length/2)])/2:null;return valid.length?`${sayReport(en,'Ort.','Mean')} ${nfmt(avg(valid),en)} · ${sayReport(en,'Medyan','Median')} ${nfmt(median,en)} · ${sayReport(en,'Min–maks','Min–max')} ${nfmt(Math.min(...valid),en)}–${nfmt(Math.max(...valid),en)} · n=${valid.length}`:sayReport(en,'Bu dönemde kayıt yok','No entries in this period');}
 function graph(series,model,{unit='',en=false,bars=false,title='' }={}){
  const W=720,H=178,L=54,R=700,T=16,B=140,span=Math.max(1,model.days.length-1),dayMs=86400000;
  const numbers=series.flatMap(s=>s.points.map(p=>p.value)).filter(v=>num(v)!==null).map(Number);if(!numbers.length)return `<div class="dr-empty">${esc(sayReport(en,'Bu dönemde kayıt yok.','No entries in this period.'))}</div>`;
  let lo=bars?0:Math.min(...numbers),hi=Math.max(...numbers);const pad=Math.max((hi-lo)*.12,hi===lo?Math.max(1,Math.abs(hi)*.08):.5);if(!bars)lo=Math.max(0,lo-pad);hi+=pad;if(hi<=lo)hi=lo+1;
  const base=Date.parse(model.start+'T00:00:00Z'),x=p=>{const fraction=p.time&&/^\d{2}:\d{2}$/.test(p.time)?(Number(p.time.slice(0,2))*60+Number(p.time.slice(3)))/1440:0;return L+(Date.parse(p.date+'T00:00:00Z')-base)/dayMs/(model.days.length>1?span+.99:1)*(R-L)+fraction/(model.days.length>1?span+.99:1)*(R-L);};
  const y=v=>B-(v-lo)/(hi-lo)*(B-T),colors=['#147d92','#9b4f13','#6842a1','#126b51','#444'],dashes=['','7 4','2 3','10 3 2 3','5 5'];
  let svg=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title+' · '+unit)}"><title>${esc(title+' · '+unit)}</title>`;
  for(let j=0;j<=3;j++){const yy=T+(B-T)*j/3,v=hi-(hi-lo)*j/3;svg+=`<line x1="${L}" x2="${R}" y1="${yy}" y2="${yy}" stroke="#b8c1cc" stroke-width=".6"/><text x="${L-7}" y="${yy+4}" text-anchor="end">${esc(nfmt(v,en,hi>100?0:1))}</text>`;}
  const dots=(xx,yy,i,color)=>i%3===0?`<circle cx="${xx}" cy="${yy}" r="2.8" fill="${color}"/>`:i%3===1?`<rect x="${xx-2.5}" y="${yy-2.5}" width="5" height="5" fill="${color}"/>`:`<path d="M${xx},${yy-3.3}l3.4,6h-6.8Z" fill="${color}"/>`;
  series.forEach((s,i)=>{let previous=null;const color=colors[i%colors.length],dash=dashes[i%dashes.length];for(const p of s.points){if(p.value==null||!Number.isFinite(Number(p.value))){previous=null;continue;}const xx=x(p),yy=y(p.value),tip=esc(`${p.date} ${p.time||''} · ${s.label}: ${nfmt(p.value,en)} ${unit}`);svg+='<g><title>'+tip+'</title>';if(bars){const width=Math.max(1,Math.min(20,(R-L)/model.days.length*.64));svg+=`<rect x="${xx-width/2}" y="${yy}" width="${width}" height="${Math.max(1,B-yy)}" fill="${color}" fill-opacity=".8"/>`;}else{const day=Date.parse(p.date+'T00:00:00Z');if(previous&&day-previous.day<=dayMs)svg+=`<line x1="${previous.x}" y1="${previous.y}" x2="${xx}" y2="${yy}" stroke="${color}" stroke-width="1.8" stroke-dasharray="${dash}"/>`;svg+=dots(xx,yy,i,color);previous={x:xx,y:yy,day};}svg+='</g>';}});
  const ticks=[0,Math.floor((model.days.length-1)/2),model.days.length-1];for(const i of [...new Set(ticks)]){const xx=x({date:model.days[i]});svg+=`<text x="${xx}" y="160" text-anchor="${i===0?'start':i===model.days.length-1?'end':'middle'}">${esc(dateLabel(model.days[i],en))}</text>`;}svg+='</svg>';
  return `<div class="dr-legend">${series.map((s,i)=>`<span><svg viewBox="0 0 28 10" aria-hidden="true"><line x1="0" y1="5" x2="28" y2="5" stroke="${colors[i%colors.length]}" stroke-width="2" stroke-dasharray="${dashes[i%dashes.length]}"/>${dots(14,5,i,colors[i%colors.length])}</svg>${esc(s.label)}</span>`).join('')}<span class="dr-unit">${esc(unit)}</span></div>${svg}`;
 }
 function chartDefinitions(m,en){
  const daily=(key,label)=>[{label,points:m.daily.map(d=>({date:d.date,value:d[key]}))}],gCategories=[...new Set(m.glucose.map(g=>g.category))];
  return [
   {id:'glucose',title:sayReport(en,'Kan şekeri · bağlamına göre','Blood glucose · recorded context'),unit:'mg/dL',points:m.glucose,series:gCategories.map(key=>({label:contextLabel(key,en),points:m.glucose.filter(g=>g.category===key)})),summary:()=>gCategories.map(key=>contextLabel(key,en)+': '+metricSummary(m.glucose.filter(g=>g.category===key).map(g=>g.value),en)).join(' | ')},
   {id:'pressure',title:sayReport(en,'Tansiyon','Blood pressure'),unit:'mmHg',points:m.pressure,series:[{label:sayReport(en,'Sistolik','Systolic'),points:m.pressure.map(p=>({...p,value:p.sys}))},{label:sayReport(en,'Diyastolik','Diastolic'),points:m.pressure.map(p=>({...p,value:p.dia}))}],summary:()=>['sys','dia'].map((key,i)=>sayReport(en,i?'Diyastolik':'Sistolik',i?'Diastolic':'Systolic')+': '+metricSummary(m.pressure.map(p=>p[key]),en)).join(' | ')},
   {id:'pulse',title:sayReport(en,'Nabız','Pulse'),unit:en?'bpm':'atım/dk',points:m.pulse,series:[{label:sayReport(en,'Kayıtlı nabız','Recorded pulse'),points:m.pulse}]},
   {id:'water',title:sayReport(en,'Kaydedilen su','Recorded water'),unit:'ml',series:daily('water',sayReport(en,'Günlük toplam','Daily total')),bars:true},
   {id:'calories',title:sayReport(en,'Kaydedilen besin kalorisi','Recorded food energy'),unit:'kcal',series:daily('calories',sayReport(en,'Tam bilinen günlük toplam','Fully known daily total')),bars:true},
   {id:'activity',title:sayReport(en,'Aktivite süresi','Activity duration'),unit:en?'min':'dk',series:daily('activity',sayReport(en,'Günlük toplam','Daily total')),bars:true},
   {id:'activityEnergy',title:sayReport(en,'Aktivite enerjisi · tahmini','Activity energy · estimated'),unit:'kcal',series:daily('activityEnergy',sayReport(en,'Kaydedilmiş tahminlerin toplamı','Sum of recorded estimates'))},
   {id:'sleep',title:sayReport(en,'Uyku süresi · uyanılan güne göre','Sleep duration · by wake date'),unit:en?'hours':'saat',series:daily('sleep',sayReport(en,'Tamamlanmış uyku','Completed sleep')),bars:true},
   {id:'symptoms',title:sayReport(en,'Belirti kayıtları','Symptom entries'),unit:en?'entries':'kayıt',series:daily('symptoms',sayReport(en,'Kayıt sayısı','Entry count')),bars:true},
   {id:'medicines',title:sayReport(en,'İlaç kullanım kayıtları','Medicine intake entries'),unit:en?'entries':'kayıt',series:daily('medicines',sayReport(en,'Kaydedilmiş kullanım','Recorded intake')),bars:true},
   {id:'nutrients',title:sayReport(en,'Kaydedilen besin miktarları','Recorded nutrients'),unit:'g',series:['carbohydrate','protein','fat'].map((key,i)=>daily(key,[sayReport(en,'Karbonhidrat','Carbohydrate'),'Protein',sayReport(en,'Yağ','Fat')][i])[0])},
   {id:'sugar',title:sayReport(en,'Besindeki şeker · kan şekeri değildir','Dietary sugar · not blood glucose'),unit:'g',series:daily('sugar',sayReport(en,'Besin şekeri','Dietary sugar')),bars:true},
   {id:'salt',title:sayReport(en,'Kaydedilen tuz','Recorded salt'),unit:'g',series:daily('salt',sayReport(en,'Tuz','Salt')),bars:true},
   ...[['weight',sayReport(en,'Kilo','Weight'),'kg'],['waist',sayReport(en,'Bel çevresi','Waist circumference'),'cm'],['bodyFat',sayReport(en,'Vücut yağ oranı','Body fat'),'%']].map(([key,title,unit])=>({id:key,title,unit,series:[{label:key==='bodyFat'?sayReport(en,'Girilen yağ oranı','Entered body fat'):title,points:m.body.filter(b=>b.key===key)},...(key==='bodyFat'?[{label:sayReport(en,'Tahmini yağ · RFM','Estimated fat · RFM'),points:m.body.filter(b=>b.key==='bodyFatEstimate')}]:[])]}))
  ].map(c=>({...c,count:c.series.reduce((n,s)=>n+s.points.filter(p=>p.value!==null&&Number.isFinite(Number(p.value))).length,0)}));
 }
 function chartCard(c,m,en,detail=''){return `<article class="dr-chart" data-chart="${c.id}"><h3>${esc(c.title)}</h3>${chartStats(c,en)}${graph(c.series,m,{unit:c.unit,en,bars:false,title:c.title})}${graphData(c,en,detail)}</article>`;}

 function coverage(m,en){return `<div class="dr-coverage"><strong>${m.audit.recordedDays}/${m.audit.totalDays}</strong><span>${esc(sayReport(en,'günde kayıt var','days with entries'))}</span><strong>${m.recordCount}</strong><span>${esc(sayReport(en,'özgün kayıt','unique entries'))}</span><span>${esc(sayReport(en,'Boş gün sıfır değildir. Ölçümler kaydedildiği gibi gösterilir; klinik yorum yapılmaz.','A missing day is not zero. Readings are shown as entered, without clinical interpretation.'))}</span></div>`;}
 function quality(m,en){const q=m.audit,items=[];if(q.duplicates)items.push(sayReport(en,`${q.duplicates} aynı kimlikli birebir tekrar yalnız sunumda birleştirildi; kaynak kayıt silinmedi.`,`${q.duplicates} exact duplicate IDs collapsed in this presentation only; source entries were not deleted.`));if(q.missingTimes)items.push(sayReport(en,`${q.missingTimes} kayıtta geçerli saat yok; zaman eşleştirmesi yapılmadı.`,`${q.missingTimes} entries have no valid time; no time matching was inferred.`));if(q.invalidDates)items.push(sayReport(en,`${q.invalidDates} tarihsiz/geçersiz tarihli kayıt döneme yerleştirilemedi.`,`${q.invalidDates} undated/invalid-date entries could not be placed in the period.`));if(q.invalidMeasurements)items.push(sayReport(en,`${q.invalidMeasurements} sayısal ölçüm eksik/geçersiz; ortalamalara alınmadı.`,`${q.invalidMeasurements} missing/invalid numerical readings excluded from averages.`));if(q.unknownNutrition)items.push(sayReport(en,'Bazı besin değerleri eksik; bilinmeyen miktar sıfır sayılmadı.','Some nutrition values are missing; unknown amounts were not treated as zero.'));const missingEnergy=m.analysis.rows.filter(r=>r.type==='activity'&&num(r.activityEnergy?.kcal)===null).length;if(missingEnergy)items.push(sayReport(en,missingEnergy+' aktivite kaydında enerji tahmini yok; bu günlerin enerji toplamı gösterilmedi.',missingEnergy+' activity entries have no energy estimate; energy totals for those days are omitted.'));if(q.pendingSleep)items.push(sayReport(en,'Devam eden uyku, tamamlanmış uyku süresine eklenmedi.','Ongoing sleep was not counted as completed sleep.'));return items.length?`<aside class="dr-quality"><strong>${esc(sayReport(en,'Kayıt kapsamı ve eksikler','Coverage and missing data'))}</strong><ul>${items.map(t=>'<li>'+esc(t)+'</li>').join('')}</ul></aside>`:'';}
 function fallbackEditBtnHtml(editable,label,payload,cls=''){
  if(window.GLKEditIcons?.htmlButton)return window.GLKEditIcons.htmlButton({editable,label,payload,className:cls});
  const isEn=window.GLKOAITestLanguage?.currentLang==='en';
  if(!editable)return `<span class="glk-row-edit-btn is-readonly ${esc(cls)}" aria-disabled="true" title="${esc(label||(isEn?'Read-only':'Salt okunur'))}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" stroke="currentColor" stroke-width="1.9" opacity="0.52"/><line x1="3" y1="3" x2="21" y2="21" stroke="#ef4444" stroke-width="2.6"/></svg></span>`;
  const enc=payload?` data-glk-edit="${esc(JSON.stringify(payload))}"`:'';
  const editLbl=label||(isEn?'Edit':'Düzenle');
  return `<button type="button" class="glk-row-edit-btn ${esc(cls)}" title="${esc(editLbl)}" aria-label="${esc(editLbl)}"${enc}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg></button>`;
 }
 function htmlTable(headers,rows,en){return rows.length?`<div class="dr-table-wrap"><table><thead><tr>${headers.map(h=>'<th>'+esc(h)+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x==null?'—':x)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`:`<p class="dr-small">${esc(sayReport(en,'Bu dönemde kayıt yok.','No entries in this period.'))}</p>`;}
 function interactiveTable(headers,rowSpecs,en,interactive=false){
  if(!interactive)return htmlTable(headers,rowSpecs.map(r=>r.cells),en);
  if(!rowSpecs.length)return `<p class="dr-small">${esc(sayReport(en,'Bu dönemde kayıt yok.','No entries in this period.'))}</p>`;
  const headHtml=headers.map(h=>'<th>'+esc(h)+'</th>').join('')+'<th class="dr-edit-col" aria-label="'+esc(sayReport(en,'Düzenle','Edit'))+'"></th>';
  const bodyHtml=rowSpecs.map(r=>{
   const cellsHtml=r.cells.map(x=>'<td>'+esc(x==null?'—':x)+'</td>').join('');
   const btnHtml=fallbackEditBtnHtml(!!r.editable,r.editLabel||(r.editable?sayReport(en,'Düzenle','Edit'):sayReport(en,'Salt okunur / otomatik hesaplanır','Read-only / auto-calculated')),r.editable?r.payload:null);
   return '<tr>'+cellsHtml+'<td class="dr-edit-col">'+btnHtml+'</td></tr>';
  }).join('');
  return `<div class="dr-table-wrap"><table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`;
 }
 function recordPart(p,en){switch(p.kind){case 'glucose':return `${contextLabel(p.category,en)}: ${p.value} mg/dL`;case 'pressure':return `${sayReport(en,'Tansiyon','Blood pressure')}: ${p.sys}/${p.dia} mmHg`;case 'pulse':return `${sayReport(en,'Nabız','Pulse')}: ${p.value} ${en?'bpm':'atım/dk'}`;case 'symptom':return p.text.replace(/\((mild|moderate|severe)\)/g,(_,key)=>'('+({mild:sayReport(en,'Hafif','Mild'),moderate:sayReport(en,'Orta','Moderate'),severe:sayReport(en,'Şiddetli','Severe')})[key]+')');case 'body':return p.text.replace(/weight:/g,sayReport(en,'Kilo (kg):','Weight (kg):')).replace(/waist:/g,sayReport(en,'Bel (cm):','Waist (cm):')).replace(/bodyFat:/g,sayReport(en,'Yağ (%):','Body fat (%):'));case 'activity':return [p.name,p.duration==null?'':p.duration+' '+(en?'min':'dk'),({light:sayReport(en,'Hafif','Light'),moderate:sayReport(en,'Orta','Moderate'),vigorous:sayReport(en,'Yüksek','Vigorous')})[p.tempo]||p.tempo].filter(Boolean).join(' · ');default:return p.text||'';}}
 function currentMedicines(profile,en){return (profile.medications||[]).filter(m=>m?.name).map(m=>[m.name,m.strengthText||(m.dose?m.dose+' mg':''),m.intakeAmount||'',({daily:sayReport(en,'Her gün','Daily'),days:sayReport(en,'Seçili günler','Selected days'),occasional:sayReport(en,'Ara sıra','Occasionally'),needed:sayReport(en,'Gerektiğinde','As needed')})[m.frequency]||m.frequency||'',Array.isArray(m.intakeTimes)?m.intakeTimes.join(', '):m.time||'']);}
 function profileRowSpecs(profile,en){
  const basic=profile.clinicalWizard?.topics?.basic?.answers||{},rows=[];
  rows.push({cells:[sayReport(en,'Ad','Name'),profile.name||basic.name||'—'],editable:true,editLabel:sayReport(en,'Düzenle: Ad','Edit: Name'),payload:{fieldKey:'basic.name',title:sayReport(en,'Ad Soyad','Full name')}});
  const workFieldLabels={
   office:['OFİS ÇALIŞANI','OFFICE WORKER'],
   physical:['GÜÇ GEREKTİREN İŞLER','PHYSICAL LABOUR'],
   hazardous:['TEHLİKELİ İŞLER','HAZARDOUS WORK'],
   outdoor:['AÇIK ALAN İŞLERİ','OUTDOOR WORK'],
   agriculture:['TARIM VE HAYVANCILIK','AGRICULTURE AND LIVESTOCK'],
   healthcare:['SAĞLIK VE BAKIM HİZMETLERİ','HEALTHCARE AND CARE SERVICES'],
   education_service:['EĞİTİM VE HİZMET SEKTÖRÜ','EDUCATION AND SERVICE SECTOR'],
   other_unspecified:['DİĞER','OTHER']
  };
  for(const [key,fk,tr,eng,unit] of [['birth','basic.birth','Doğum tarihi','Date of birth',''],['gender','basic.sex','Cinsiyet','Sex',''],['workField','basic.workField','Çalışma alanınız','Work area',''],['height','basic.height','Boy','Height','cm'],['weight','basic.weight','Son profil kilosu','Latest profile weight','kg']]){
   let value=profile[key]??basic[key];
   if(key==='gender'){value=profile.gender||basic.sex;value=({erkek:en?'Male':'Erkek',male:en?'Male':'Erkek','kadın':en?'Female':'Kadın',female:en?'Female':'Kadın',other:en?'Other':'Başka'})[value]||value;}
   if(key==='workField'&&value){
    if(value==='other'&&(basic.workFieldCustom||profile.workFieldCustom)){value=basic.workFieldCustom||profile.workFieldCustom;}
    else{const wfOpt=window.ClinicalProfileWizard?.topics?.find(t=>t.id==='basic')?.questions?.find(q=>q.id==='workField')?.options?.find(o=>o[0]===value);value=wfOpt?wfOpt[en?2:1]:(workFieldLabels[value]?workFieldLabels[value][en?1:0]:value);}
   }
   if(value!==undefined&&value!==''){
    const lbl=sayReport(en,tr,eng);
    rows.push({cells:[lbl,String(value)+(unit?' '+unit:'')],editable:true,editLabel:sayReport(en,'Düzenle: ','Edit: ')+lbl,payload:{fieldKey:fk,title:lbl+(unit?` (${unit})`:'')}});
   }
  }
  return rows;
 }
 function profileRows(profile,en){return profileRowSpecs(profile,en).slice(1).map(r=>r.cells);}
 function concernLabel(key,en){return ({falling:en?'Difficulty falling asleep':'Uykuya dalma güçlüğü',waking:en?'Night waking':'Gece uyanma',tired:en?'Unrefreshed waking':'Dinlenmemiş uyanma',nightUrination:en?'Waking to urinate':'İdrar için uyanma'})[key]||key;}
 function profileFacts(profile,en){
 const topics=profile.clinicalWizard?.topics||{},allergies=(topics.allergies?.entries||[]).flatMap(r=>{const v=r.answers?.name;return Array.isArray(v)?v:v?[v]:[];});
 const label=v=>window.ProfilePage?.profileChoiceLabel(v)||String(v).replace(/^custom:/,'');
 const facts=[];for(const t of (Array.isArray(window.ClinicalProfileWizard?.topics)?window.ClinicalProfileWizard.topics:[])){for(const topic of t.children||[t]){const answer=topics[topic.id]?.answers;if(['current','past'].includes(answer?.status))facts.push((en?topic.label?.en:topic.label?.tr)||topic.id);}}
 return '<p class="dr-small"><strong>'+esc(sayReport(en,'Alerji/reaksiyon kaydı','Allergy/reaction entries'))+':</strong> '+esc(allergies.length?allergies.map(label).join(' · '):sayReport(en,'Bilgi kaydedilmemiş; alerji olmadığı anlamına gelmez.','Not recorded; this does not mean there are no allergies.'))+'</p>'+(facts.length?'<p class="dr-small"><strong>'+esc(sayReport(en,'Kullanıcının bildirdiği geçmiş','User-reported history'))+':</strong> '+esc([...new Set(facts)].join(' · '))+'</p>':'');
 }
 function summaryMarkup(m,en,note){const categories=[...new Set(m.glucose.map(p=>p.category))],clinicalRows=categories.map(c=>[contextLabel(c,en)+' · mg/dL',metricSummary(m.glucose.filter(p=>p.category===c).map(p=>p.value),en)]);if(m.pressure.length){clinicalRows.push([sayReport(en,'Sistolik · mmHg','Systolic · mmHg'),metricSummary(m.pressure.map(p=>p.sys),en)],[sayReport(en,'Diyastolik · mmHg','Diastolic · mmHg'),metricSummary(m.pressure.map(p=>p.dia),en)]);}if(m.pulse.length)clinicalRows.push([sayReport(en,'Nabız','Pulse'),metricSummary(m.pulse.map(p=>p.value),en)]);const names=new Map();for(const s of m.symptoms)names.set(s.name,(names.get(s.name)||0)+1);return `<section class="dr-overview"><h2>${esc(sayReport(en,'Görüşmede ilk bakış','At a glance for your appointment'))}</h2><div class="dr-overview-grid"><div><h3>${esc(sayReport(en,'Görüşme amacı / kullanıcının notu','Visit purpose / user note'))}</h3><p class="dr-note">${esc(note||sayReport(en,'Not eklenmedi.','No note added.'))}</p></div><div><h3>${esc(sayReport(en,'Ölçüm özeti','Readings summary'))}</h3>${htmlTable([sayReport(en,'Kayıt türü','Entry type'),sayReport(en,'Kaydedilen değerler','Entered values')],clinicalRows,en)}</div></div>${names.size?`<p class="dr-small"><strong>${esc(sayReport(en,'Kaydedilen belirtiler','Recorded symptoms'))}:</strong> ${[...names].sort((a,b)=>b[1]-a[1]).slice(0,8).map(([name,n])=>esc(name)+' ('+n+')').join(' · ')}</p>`:''}</section>`;}
 function reportStyle(interactive=true){return `.dr-period svg{width:85px;height:28px}.dr-period{break-inside:auto}.dr-period td:last-child{min-width:85px}
 :root{color-scheme:light;--ink:#172638;--muted:#526173;--line:#c7d0da;--paper:#fff}*{box-sizing:border-box}body{margin:0;background:#e8edf3;color:var(--ink);font:14px/1.45 Arial,Helvetica,sans-serif}main{max-width:1100px;margin:auto;padding:24px}.dr-toolbar{position:sticky;top:0;z-index:5;background:#302e2b;color:#f2eee7;padding:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}.dr-toolbar button,.dr-toolbar select{font:inherit;padding:8px 12px;border:1px solid #81796d;border-radius:7px;background:#262522;color:#f2eee7}.dr-head{display:flex;justify-content:space-between;gap:18px;align-items:start;border-bottom:2px solid #25394d;padding-bottom:12px;margin:12px 0}.dr-head h1{font-size:23px;margin:0}.dr-head p{margin:4px 0;overflow-wrap:anywhere}.dr-head small{display:block;color:var(--muted)}.dr-coverage{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 0}.dr-coverage>span:last-child{flex-basis:100%;font-size:11px;color:var(--muted)}h2{font-size:17px;margin:0 0 12px}h3{font-size:14px;margin:0 0 6px}.dr-overview,.dr-panel,.dr-chart{background:white;border:1px solid var(--line);border-radius:9px;padding:14px;margin-bottom:14px}.dr-overview-grid{display:grid;grid-template-columns:1fr 1.4fr;gap:16px}.dr-note{white-space:pre-wrap;overflow-wrap:anywhere}.dr-small{font-size:11px;color:var(--muted);margin:5px 0}.dr-chart-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.dr-chart{min-width:0;margin-bottom:0;break-inside:avoid}.dr-chart>svg{display:block;width:100%;height:auto}.dr-chart svg text{font:11px Arial,sans-serif;fill:#384b61}.dr-chart-grid+.dr-panel{margin-top:14px}.dr-legend{display:flex;gap:12px;flex-wrap:wrap;font-size:10px;align-items:center}.dr-legend span{display:flex;align-items:center;gap:4px}.dr-legend svg{width:28px;height:10px}.dr-legend .dr-unit{margin-left:auto;font-weight:bold}.dr-empty{padding:28px 10px;color:var(--muted);text-align:center;border:1px dashed var(--line);border-radius:5px;font-size:12px}.dr-quality{border-left:3px solid #5b6d80;padding:8px 12px;background:#f4f6f9;font-size:11px;margin:12px 0}.dr-quality ul{margin:5px 0;padding-left:16px}.dr-table-wrap{overflow:auto}table{border-collapse:collapse;width:100%;font-size:11px;table-layout:auto}th{text-align:left;background:#edf1f5}th,td{padding:6px 7px;border:1px solid var(--line);vertical-align:middle;overflow-wrap:anywhere}thead{display:table-header-group}tr{break-inside:avoid}.dr-appendix{margin-top:18px}.dr-appendix>h2{border-bottom:2px solid #657487;padding-bottom:8px}.dr-footer{font-size:10px;margin-top:18px;color:var(--muted);border-top:1px solid var(--line);padding-top:8px}.dr-profile-list{font-size:11px;columns:2;column-gap:18px}.dr-profile-list article{break-inside:avoid;margin-bottom:12px}.dr-profile-list ul{padding-left:16px}.dr-mono{--ink:#111;--muted:#333;--line:#aaa}.dr-mono .dr-chart svg line,.dr-mono .dr-chart svg path{stroke:#111!important}.dr-mono .dr-chart svg circle,.dr-mono .dr-chart svg rect,.dr-mono .dr-chart svg path[fill]{fill:#555!important}.dr-mono .dr-legend svg line,.dr-mono .dr-legend svg path{stroke:#111!important}.dr-mono .dr-legend svg circle,.dr-mono .dr-legend svg rect{fill:#444!important}.dr-mono .dr-chart svg line[stroke="#b8c1cc"]{stroke:#ccc!important}.dr-compact .dr-appendix{display:none}.dr-compact .dr-secondary{display:none}.dr-print-guide{font-size:11px;color:var(--muted);margin:10px 0}.dr-identity{font-size:12px;display:flex;gap:12px;flex-wrap:wrap}.dr-kpis{display:flex;gap:12px;flex-wrap:wrap;font-size:12px}.dr-badges{display:flex;gap:8px;flex-wrap:wrap}.dr-badges span{padding:5px 8px;background:#eef3f8;border-radius:5px;font-size:11px}
 ${interactive?`.dr-sec-head-row{display:flex;align-items:center;justify-content:space-between;gap:8px}.dr-sec-head-row>h2,.dr-sec-head-row>h3{margin:0;flex:1;min-width:0}
 .dr-edit-col{width:36px!important;min-width:36px!important;max-width:40px!important;text-align:center!important;padding:4px!important;white-space:nowrap!important}
 .glk-row-edit-btn{width:26px;height:26px;min-width:26px;min-height:26px;padding:0;border-radius:7px;border:1px solid #fb923c;background:#fff7ed;color:#c2410c;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;vertical-align:middle;transition:transform .14s ease-out,background-color .14s ease-out}
 .glk-row-edit-btn:hover{background:#ffedd5;border-color:#ea580c;transform:scale(1.05)}
 .glk-row-edit-btn:active{transform:scale(.95)}
 .glk-row-edit-btn.is-readonly{border-color:#fca5a5;background:#f8fafc;color:#94a3b8;cursor:not-allowed;pointer-events:none;opacity:.85}`:''}
 @media(max-width:650px){main{padding:12px}.dr-head{display:block}.dr-chart-grid,.dr-overview-grid{grid-template-columns:1fr}.dr-profile-list{columns:1}.dr-toolbar{font-size:12px}.dr-toolbar button{padding:7px}.dr-head h1{font-size:20px}}
 @page{size:A4;margin:12mm 12mm 15mm;@bottom-right{content:counter(page) ' / ' counter(pages);font-size:9px;color:#555}}
 @media print{body{background:white;font-size:10px}.dr-toolbar,.dr-print-guide${interactive?',.dr-edit-col,.dr-sec-edit-btn,.glk-row-edit-btn':''}{display:none!important}main{padding:0;max-width:none}.dr-head{margin-top:0}.dr-head h1{font-size:18px}.dr-chart-grid{gap:8px}.dr-chart{padding:9px}.dr-chart h3{font-size:12px}.dr-chart .dr-small{font-size:9px}.dr-chart svg text{font-size:11px}.dr-overview,.dr-panel{padding:10px;margin-bottom:9px}.dr-overview-grid{grid-template-columns:.8fr 1.4fr}.dr-profile-list{columns:2}.dr-appendix{break-before:page}h2,h3{break-after:avoid}table{font-size:9px}.dr-color{-webkit-print-color-adjust:exact;print-color-adjust:exact}.dr-footer{font-size:9px}a{color:inherit;text-decoration:none}}
 `;}
 function basicMeasurementRowSpecs(m,en){
  const basicTopic=m.profile.clinicalWizard?.topics?.basic||{};
  const basic=basicTopic.answers||{};
  const profileWaist=num(basic.waist);
  const profileWaistTs=Date.parse(basicTopic.waistUpdatedAt||'')||0;
  const latestWaistRec=m.body.filter(x=>x.key==='waist').sort((a,b)=>(b.date+' '+b.time).localeCompare(a.date+' '+a.time))[0];
  const latestWaistTs=latestWaistRec?Date.parse(latestWaistRec.date+'T'+(latestWaistRec.time||'00:00')+':00')||0:0;
  const useProfileWaist=profileWaist>0&&(!latestWaistRec||profileWaistTs>=latestWaistTs);
  const effectiveWaist=useProfileWaist?profileWaist:(latestWaistRec?latestWaistRec.value:null);
  const waistText=useProfileWaist
   ? nfmt(profileWaist,en)+' cm'+(basicTopic.waistRecordedDate?' · '+basicTopic.waistRecordedDate:'')
   : (latestWaistRec?nfmt(latestWaistRec.value,en)+' cm · '+latestWaistRec.date+(latestWaistRec.time?' '+latestWaistRec.time:''):sayReport(en,'Ölçüm kaydı yok','No measurement recorded'));

  const latestFatRec=m.body.filter(x=>x.key==='bodyFatEstimate').sort((a,b)=>(b.date+' '+b.time).localeCompare(a.date+' '+a.time))[0];
  const liveFat=effectiveWaist>0?window.BodyTracker?.estimateFat(effectiveWaist,m.profile)?.value:null;
  const fatText=useProfileWaist&&liveFat>0
   ? '≈ '+nfmt(liveFat,en)+' %'
   : (latestFatRec?'≈ '+nfmt(latestFatRec.value,en)+' % · '+latestFatRec.date+(latestFatRec.time?' '+latestFatRec.time:''):(liveFat>0?'≈ '+nfmt(liveFat,en)+' %':sayReport(en,'Ölçüm kaydı yok','No measurement recorded')));

  const waistLbl=sayReport(en,'Bel çevresi','Waist circumference');
  const fatLbl=sayReport(en,'Tahmini yağ oranı · RFM','Estimated body fat · RFM');
  return [
   {cells:[waistLbl,waistText],editable:true,editLabel:sayReport(en,'Düzenle: ','Edit: ')+waistLbl,payload:{fieldKey:'basic.waist',title:sayReport(en,'Bel çevresi (cm)','Waist circumference (cm)')}},
   {cells:[fatLbl,fatText],editable:false,editLabel:sayReport(en,'Otomatik hesaplanır (düzenlenemez)','Auto-calculated (read-only)'),payload:null}
  ];
 }
 function basicMeasurementRows(m,en){return basicMeasurementRowSpecs(m,en).map(r=>r.cells);}
 let excludedLabIds=new Set();
 function getExcludedLabIds(){return new Set(excludedLabIds);}
 function setLabExcluded(id,excluded,options={}){
  const key=String(id);
  if(excluded)excludedLabIds.add(key);else excludedLabIds.delete(key);
  const dlg=document.getElementById('healthReportDialog');
  if(dlg?.open&&!options.skipDialogRebuild)selectionCards(false);
  regenerateActiveStoryPreview();
 }
 function resolveLabUserTitle(rec,en){
  const a=rec?.answers||{};
  return String(a.bundleTitle||a.name||'').trim()||sayReport(en,'Başlıksız Tahlil Kaydı','Untitled Lab Record');
 }
 function labSectionRowSpecs(profile,en,includeAll=false){
  const labs=window.AppStore?.getLabs?.(profile)||(profile.clinicalWizard?.topics?.tests?.entries||[]);
  const chosen=includeAll?labs:labs.filter(l=>!excludedLabIds.has(String(l.id)));
  return chosen.map(l=>{
   const a=l.answers||{};
   const userTitle=resolveLabUserTitle(l,en);
   const attList=Array.isArray(l.attachments)?l.attachments:[];
   const attSummary=attList.length
    ? `${attList.length} ${sayReport(en,'belge','file')}: ${attList.map(att=>att.name).join(', ')}`
    : '—';
   return {
    labId:String(l.id),
    userTitle,
    cells:[userTitle,a.date||'—',a.entryType==='bundle'?sayReport(en,'Toplu Belge Paketi','Document Bundle'):(a.value||'—'),a.note||'—',attSummary],
    editable:true,
    editLabel:sayReport(en,'Tahlili düzenle: ','Edit lab: ')+userTitle,
    payload:{kind:'labs',recordId:l.id,title:userTitle}
   };
  });
 }
 function labSectionRows(profile,en,includeAll=false){return labSectionRowSpecs(profile,en,includeAll).map(r=>r.cells);}
 function renderLabVisualGalleryHtml(profile,en,labMediaMap){
  if(!labMediaMap||typeof labMediaMap!=='object')return '';
  const labs=(window.AppStore?.getLabs?.(profile)||(profile.clinicalWizard?.topics?.tests?.entries||[]))
   .filter(l=>!excludedLabIds.has(String(l.id)));
  const groups=[];
  for(const rec of labs){
   const media=labMediaMap[String(rec.id)];
   if(!media||!Array.isArray(media.items)||!media.items.length)continue;
   const userTitle=media.title||resolveLabUserTitle(rec,en);
   const metaBits=[
    media.entryType==='bundle'?sayReport(en,'Toplu Belge Paketi','Document Bundle'):'',
    media.date,
    media.value,
    media.note
   ].filter(Boolean);
   const figures=[];
   for(const item of media.items){
    if(item.kind==='image'&&item.dataUrl){
     const cap=`<strong>${esc(userTitle)}</strong> · ${esc(item.name)}`;
     figures.push(`<figure class="dr-lab-figure" data-lab-title="${esc(userTitle)}"><figcaption class="dr-lab-caption">${cap}</figcaption><img class="dr-lab-img" src="${item.dataUrl}" alt="${esc(userTitle+' — '+item.name)}"></figure>`);
    }else if(item.kind==='pdf'){
     const pages=Array.isArray(item.pages)?item.pages:[];
     if(pages.length){
      for(const pg of pages){
       const pageTag=sayReport(en,`Sayfa ${pg.pageNumber} / ${item.pageCount||pages.length}`,`Page ${pg.pageNumber} / ${item.pageCount||pages.length}`);
       const cap=`<strong>${esc(userTitle)}</strong> · ${esc(item.name)} — ${esc(pageTag)}`;
       figures.push(`<figure class="dr-lab-figure dr-lab-figure--pdf" data-lab-title="${esc(userTitle)}"><figcaption class="dr-lab-caption">${cap}</figcaption><img class="dr-lab-img dr-lab-pdf-page" src="${pg.dataUrl}" alt="${esc(userTitle+' — '+item.name+' ('+pageTag+')')}"></figure>`);
      }
      if(item.truncated){
       figures.push(`<p class="dr-small">${esc(userTitle)} · ${esc(item.name)}: ${esc(sayReport(en,`İlk ${pages.length} sayfa gösterildi (toplam ${item.pageCount} sayfa).`,`Showing first ${pages.length} of ${item.pageCount} pages.`))}</p>`);
      }
     }else{
      figures.push(`<div class="dr-lab-pdf-fallback"><strong>${esc(userTitle)}</strong> · ${esc(item.name)} (${esc(sayReport(en,'PDF önizlemesi oluşturulamadı','PDF preview unavailable'))})</div>`);
     }
    }
   }
   if(figures.length){
    groups.push(`<article class="dr-panel dr-lab-doc-group" data-lab-id="${esc(rec.id)}"><div class="dr-lab-doc-head"><h3>${esc(userTitle)}</h3>${metaBits.length?`<p class="dr-small">${esc(metaBits.join(' · '))}</p>`:''}</div><div class="dr-lab-figures">${figures.join('')}</div></article>`);
   }
  }
  if(!groups.length)return '';
  return `<div class="dr-lab-gallery"><h3 class="dr-lab-gallery-heading">${esc(sayReport(en,'Ekli Tahlil Fotoğrafları ve PDF Belgeleri','Attached Lab Photos & PDF Documents'))}</h3>${groups.join('')}</div>`;
 }
 function sectionCatalog(profile,m,en,interactive=false,labMediaMap=null){
  const t=(tr,eng)=>sayReport(en,tr,eng),history=window.ClinicalProfileWizard?.reportCards?.(profile,en)||[];
  const basicSpecs=[...profileRowSpecs(profile,en),...basicMeasurementRowSpecs(m,en)];
  const cards=[{id:'basic',title:t('Temel bilgiler','Basic information'),html:interactiveTable([t('Bilgi','Field'),t('Yanıt','Answer')],basicSpecs,en,interactive)}];
  const health=history.filter(c=>!['basic','medications','supplementProducts','purpose','tests','conditionsIntro'].includes(c.id));
  const healthHtml=health.map(c=>{
   const itemList=Array.isArray(c.items)&&c.items.length
    ? c.items
    : c.parts.map(part=>{const colon=part.indexOf(': ');return {label:colon<0?t('Bilgi','Information'):part.slice(0,colon),value:colon<0?part:part.slice(colon+2),topicId:c.id,questionId:null,recordId:c.recordId||null,editable:false};});
   const rowSpecs=itemList.map(item=>{
    const valStr=window.ProfilePage?.profileChoiceLabel?String(item.value).split(/( · |, )/).map(window.ProfilePage.profileChoiceLabel).join(''):String(item.value);
    const canEdit=!!(item.editable&&item.topicId&&item.questionId);
    return {
     cells:[item.label,valStr],
     editable:canEdit,
     editLabel:canEdit?(t('Düzenle: ','Edit: ')+item.label):(t('Salt okunur: ','Read-only: ')+item.label),
     payload:canEdit?{topicId:item.topicId,questionId:item.questionId,recordId:item.recordId||null,title:item.label}:null
    };
   });
   const headEdit=interactive&&c.repeat
    ? fallbackEditBtnHtml(true,t('Kayıtları yönet: ','Manage entries: ')+c.title,{kind:'repeatManager',topicId:c.id,title:c.title},'dr-sec-edit-btn')
    : '';
   const headingHtml=headEdit?`<div class="dr-sec-head-row"><h3>${esc(c.title)}</h3>${headEdit}</div>`:`<h3>${esc(c.title)}</h3>`;
   return '<article class="dr-panel">'+headingHtml+interactiveTable([t('Bilgi','Field'),t('Durum / kayıt','Status / entry')],rowSpecs,en,interactive)+'</article>';
  }).join('');
  cards.push({id:'health',title:t('Sağlık bilgilerim','Health information'),html:healthHtml||profileFacts(profile,en)});
  const labSpecs=labSectionRowSpecs(profile,en,false);
  const labHeaderEdit=interactive?{kind:'labsManager',allowSelection:true,title:t('Tahliller ve kontroller','Tests and checkups')}:null;
  const labTableHtml=labSpecs.length
   ? interactiveTable([t('Başlık / Tahlil Adı','Title / Test Name'),t('Tarih','Date'),t('Sonuç','Result'),t('Not','Note'),t('Ekli Belgeler','Attachments')],labSpecs,en,interactive)
   : interactiveTable([t('Durum','Status'),t('Açıklama','Details')],[{cells:[t('Tahlil kaydı','Lab records'),t('Seçili veya kayıtlı tahlil yok.','No selected or saved lab records.')],editable:false,editLabel:t('Tahlil eklemek için bölüm başlığındaki kalemi kullanın','Use section pencil to add labs'),payload:null}],en,interactive);
  const labGalleryHtml=renderLabVisualGalleryHtml(profile,en,labMediaMap);
  cards.push({
   id:'labs',
   title:t('Tahliller ve kontroller','Tests and checkups'),
   headerEdit:labHeaderEdit,
   html:labTableHtml+labGalleryHtml
  });
  const medRows=currentMedicines(profile,en);
  const medSpecs=medRows.map(cells=>({
   cells,
   editable:true,
   editLabel:t('İlacı düzenle: ','Edit medicine: ')+cells[0],
   payload:{kind:'medicationEdit',medName:cells[0],title:cells[0]}
  }));
  const medHeaderEdit=interactive?{kind:'medicines',title:t('Vitamin ve ilaçlarım','Vitamins and medicines')}:null;
  cards.push({
   id:'products',
   title:t('Vitamin ve ilaçlarım','Vitamins and medicines'),
   headerEdit:medHeaderEdit,
   html:interactiveTable([t('Ad','Name'),t('Güç','Strength'),t('Miktar','Amount'),t('Periyot','Frequency'),t('Saatler','Times')],medSpecs,en,interactive)
  });
  const defs=chartDefinitions(m,en),order=['water','calories','sleep','activity','activityEnergy','glucose','pressure','pulse','symptoms','medicines'];
  defs.sort((a,b)=>(order.includes(a.id)?order.indexOf(a.id):99)-(order.includes(b.id)?order.indexOf(b.id):99));
  for(const c of defs){const kinds={glucose:['glucose'],pressure:['pressure'],pulse:['pulse'],activity:['activity'],symptoms:['symptom'],medicines:['medicine'],weight:['body'],waist:['body'],bodyFat:['body']};const entries=kinds[c.id]?m.ledger.flatMap(r=>(r.parts||[]).filter(p=>kinds[c.id].includes(p.kind)).map(p=>[r.date,r.time||'—',recordPart(p,en)])):[];const detail=entries.length?htmlTable([t('Tarih','Date'),t('Saat','Time'),t('Kayıt ayrıntısı','Entry details')],entries,en):'';cards.push({id:c.id,title:c.title,html:chartCard(c,m,en,detail)});}
  return cards;
 }
 function report(profile,a,start,end,note,english=false,options={}){
  const en=!!english,interactive=options.interactive===true,t=(tr,eng)=>sayReport(en,tr,eng),m=reportModel(a.rows||[],profile||{},start,end),catalog=sectionCatalog(profile||{},m,en,interactive,options.labMediaMap||null);
  const ids=Array.isArray(options.sections)?options.sections:catalog.map(c=>c.id),selected=[...new Set(ids)].map(id=>catalog.find(c=>c.id===id)).filter(Boolean);
  const title=t('SAĞLIK ÖYKÜSÜ - TAKİP VERİLERİ','PATIENT HISTORY - TRACKING DATA'),palette=options.palette==='color'?'color':'mono',layout=options.layout==='mobile'?'mobile':'a4';
  const triggerPrint='try{if(window.parent&&window.parent!==window){window.parent.postMessage({type:\'GLK_REPORT_PRINT\'},\'*\');}else{window.print();}}catch(e){window.print();}';
  const controls='<div class="dr-toolbar"><button type="button" onclick="'+triggerPrint+'">'+esc(t('YAZDIR / PDF KAYDET','PRINT / SAVE PDF'))+'</button></div>';
  const secHtml=selected.map(c=>{
   const headBtn=interactive&&c.headerEdit?fallbackEditBtnHtml(true,t('Yönet: ','Manage: ')+c.title,c.headerEdit,'dr-sec-edit-btn'):'';
   const heading=headBtn?`<div class="dr-sec-head-row"><h2>${esc(c.title)}</h2>${headBtn}</div>`:`<h2>${esc(c.title)}</h2>`;
   return '<section class="dr-report-section" data-section="'+esc(c.id)+'">'+heading+c.html+'</section>';
  }).join('');
  const interactiveScript=interactive?'<script>document.addEventListener("click",function(e){var btn=e.target&&e.target.closest&&e.target.closest("button[data-glk-edit]");if(!btn)return;e.preventDefault();e.stopPropagation();try{var payload=JSON.parse(btn.getAttribute("data-glk-edit")||"{}");if(window.parent&&window.parent!==window){window.parent.postMessage({type:"GLK_STORY_EDIT",payload:payload},"*");}}catch(_){}});<\/script>':'';
  const content=controls+'<main><header class="dr-head"><h1>'+esc(title)+'</h1></header>'+(note?'<section class="dr-panel"><h2>'+esc(t('Sağlık öyküsü - Yeni şikayetler','Patient history - New concerns'))+'</h2><div class="dr-note">'+esc(note)+'</div></section>':'')+secHtml+'<footer class="dr-footer">'+esc(t('Kullanıcının kaydettiği bilgiler. Eksik günler sıfır değildir. Klinik değerlendirme veya tedavi önerisi üretilmez.','User-entered information. Missing days are not zero. No clinical assessment or treatment recommendation is generated.'))+'</footer></main>'+interactiveScript;
  return '<!doctype html><html lang="'+(en?'en':'tr')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><style>'+reportStyle(interactive)+reportLayoutStyle()+chartDataStyle()+'</style></head><body class="dr-detailed dr-'+palette+' layout-'+layout+'">'+content+'</body></html>';
 }
 async function prepareLabMedia(profile,en,sections){
  if(Array.isArray(sections)&&!sections.includes('labs'))return {};
  const labs=(window.AppStore?.getLabs?.(profile)||(profile?.clinicalWizard?.topics?.tests?.entries||[]))
   .filter(l=>!excludedLabIds.has(String(l.id)));
  if(!labs.length||!window.LabDocumentRenderer?.renderLabAttachmentsForReport)return {};
  return await window.LabDocumentRenderer.renderLabAttachmentsForReport(labs,en);
 }
 async function buildReportAsync(profile,a,start,end,note,english=false,options={}){
  const en=!!english;
  const labMediaMap=options.labMediaMap||await prepareLabMedia(profile,en,options.sections);
  const html=report(profile,a,start,end,note,en,{...options,labMediaMap});
  return {html,labMediaMap};
 }
 function reportLayoutStyle(){return `.dr-report-section{padding:16px;margin:0 0 18px;background:white;border:1px solid var(--line);border-radius:12px;min-width:0}.dr-report-section>h2,.dr-report-section>.dr-sec-head-row{border-bottom:2px solid var(--line);padding-bottom:10px;margin-bottom:12px}.dr-report-section>.dr-sec-head-row>h2{border-bottom:0;padding-bottom:0;margin:0}.dr-report-section .dr-chart{margin-bottom:12px}.dr-report-section .dr-chart>h3{display:none}.dr-head h1{font-size:20px}.layout-mobile main{max-width:480px;padding:10px}.layout-a4 main{max-width:210mm;padding:15mm}.dr-toolbar{display:grid;grid-template-columns:1fr}.dr-toolbar button{width:100%}td,th{word-break:normal;overflow-wrap:anywhere}.dr-report-section article{break-inside:avoid}.dr-color .dr-report-section>h2,.dr-color .dr-report-section>.dr-sec-head-row>h2{color:#b45309}.dr-lab-gallery{margin-top:14px;display:flex;flex-direction:column;gap:12px}.dr-lab-gallery-heading{font-size:13px;font-weight:700;color:#172638;margin:4px 0 2px;padding-bottom:6px;border-bottom:1px solid var(--line)}.dr-lab-doc-group{break-inside:auto!important;padding:12px;margin:0;border:1px solid var(--line);border-radius:10px;background:#f8fafc}.dr-lab-doc-head{margin-bottom:10px;padding-bottom:6px;border-bottom:1px solid #cbd5e1}.dr-lab-doc-head h3{margin:0 0 2px;font-size:13px;font-weight:800;color:#0f172a}.dr-lab-figures{display:flex;flex-direction:column;gap:12px}.dr-lab-figure{margin:0;padding:8px;background:#ffffff;border:1px solid #cbd5e1;border-radius:8px;break-inside:avoid}.dr-lab-caption{font-size:11px;line-height:1.4;color:#1e293b;margin:0 0 8px;padding-bottom:5px;border-bottom:1px dashed #cbd5e1}.dr-lab-caption strong{color:#c2410c}.dr-lab-img{display:block;max-width:100%;width:100%;height:auto;border-radius:6px;border:1px solid #e2e8f0;background:#ffffff}.dr-lab-pdf-fallback{font-size:11px;color:#475569;padding:8px;border:1px dashed #94a3b8;border-radius:8px;background:#ffffff}@media(max-width:650px){.layout-a4 main{padding:10px}.dr-report-section{padding:10px}table{font-size:10px}}@page{size:A4;margin:14mm}@media print{.layout-a4 main,.layout-mobile main{max-width:none;padding:0}.dr-report-section{padding:10px;border-radius:5px}.dr-chart{break-inside:avoid}.dr-lab-figure{break-inside:avoid;page-break-inside:avoid}.dr-lab-img{max-height:230mm;object-fit:contain}thead{display:table-header-group}.dr-report-section>h2,.dr-report-section>.dr-sec-head-row{break-after:avoid}tr{break-inside:avoid}}`;}
 let reportSelection=[];
 function openStoryEditPayload(payload,source='storyPreview'){
  if(!payload||typeof payload!=='object')return;
  window.AppQuickEditModal?.open({...payload,source});
 }
 function buildLabsPreviewManager(en){
  const wrap=document.createElement('div');wrap.className='report-labs-manager';
  const top=document.createElement('div');top.className='report-labs-manager-head';
  const addBtn=document.createElement('button');addBtn.type='button';addBtn.className='app-quick-btn app-quick-btn--save';addBtn.style.width='100%';
  addBtn.innerHTML='<i class="ph-bold ph-plus" aria-hidden="true"></i><span>'+esc(sayReport(en,'Tahlil / Belge Ekle','Add Lab / File'))+'</span>';
  addBtn.addEventListener('click',()=>window.LabRepositoryModal?.open(null,{source:'storyPreview'}));
  top.appendChild(addBtn);wrap.appendChild(top);
  const labs=window.AppStore?.getLabs?.()||[];
  if(!labs.length){
   const empty=document.createElement('p');empty.className='report-labs-empty';empty.textContent=sayReport(en,'Kayıtlı tahlil yok. Yukarıdan fotoğraf veya PDF ile ekleyebilirsiniz.','No lab records yet. Add one above with a photo or PDF.');
   wrap.appendChild(empty);return wrap;
  }
  const list=document.createElement('div');list.className='report-labs-list';
  for(const rec of labs){
   const userTitle=resolveLabUserTitle(rec,en);
   const attCount=Array.isArray(rec.attachments)?rec.attachments.length:0;
   const row=document.createElement('div');row.className='report-lab-item is-saved-record';row.dataset.labId=rec.id;
   const cb=document.createElement('input');cb.type='checkbox';cb.checked=!excludedLabIds.has(String(rec.id));
   cb.setAttribute('aria-label',userTitle);
   cb.addEventListener('change',()=>{
    setLabExcluded(rec.id,!cb.checked,{skipDialogRebuild:true});
   });
   const info=document.createElement('div');info.className='report-lab-info';
   const titleEl=document.createElement('strong');titleEl.textContent=userTitle;
   const metaEl=document.createElement('small');metaEl.textContent=[rec.answers?.entryType==='bundle'?sayReport(en,'Toplu Belge Paketi','Document Bundle'):'',rec.answers?.date,rec.answers?.value,attCount?`${attCount} ${sayReport(en,'belge','file')}`:'',rec.answers?.note].filter(Boolean).join(' · ')||'—';
   info.append(titleEl,metaEl);
   const actions=document.createElement('div');actions.className='report-lab-actions';
   const editBtn=document.createElement('button');editBtn.type='button';editBtn.className='lab-icon-btn';editBtn.setAttribute('aria-label',sayReport(en,'Düzenle','Edit'));editBtn.innerHTML='<i class="ph-bold ph-pencil-simple" aria-hidden="true"></i>';
   editBtn.addEventListener('click',()=>window.LabRepositoryModal?.open(rec.id,{source:'storyPreview'}));
   const delBtn=document.createElement('button');delBtn.type='button';delBtn.className='lab-icon-btn lab-icon-btn--danger';delBtn.setAttribute('aria-label',sayReport(en,'Kaydı tüm ekleriyle sil','Delete record and all files'));delBtn.innerHTML='<i class="ph-bold ph-trash" aria-hidden="true"></i>';
   delBtn.addEventListener('click',()=>{
    const extra=attCount?sayReport(en,` ve içindeki ${attCount} belge`,` and its ${attCount} attached file(s)`):sayReport(en,' ve tüm ekleri',' and all attachments');
    UIEnhancer.showConfirm(sayReport(en,`“${userTitle}” kaydı${extra} kalıcı olarak silinsin mi?`,`Permanently delete “${userTitle}”${extra}?`),async()=>{
     await window.AppStore?.deleteLab(rec.id,{source:'storyPreview'});
    },sayReport(en,'Kaydı tüm ekleriyle sil','Delete record and all files'),sayReport(en,'Tamamen Sil','Delete Permanently'));
   });
   actions.append(editBtn,delBtn);
   const topLine=document.createElement('div');topLine.className='report-lab-row-top';
   topLine.append(cb,info,actions);
   row.appendChild(topLine);
   if(attCount){
    const attStrip=document.createElement('div');attStrip.className='lab-card-attachments';
    window.LabAttachmentStore?.getByLabId(rec.id).then(items=>{
     const dlg=document.getElementById('healthReportDialog');
     if(!row.isConnected||!dlg||!dlg.open)return;
     attStrip.replaceChildren();
     for(const att of items){
      if(window.LabDocumentRenderer?.isImageAttachment?.(att)&&att.blob){
       const url=window.LabPreviewRegistry?.create(att.blob,'report-labs')||'';
       const b=document.createElement('button');b.type='button';b.className='lab-mini-thumb-btn';
       const img=document.createElement('img');img.className='lab-mini-thumb';img.src=url;img.alt=userTitle+' — '+att.name;
       b.appendChild(img);b.addEventListener('click',()=>window.LabRepositoryModal?.openAttachmentLightbox?.(att));
       attStrip.appendChild(b);
      }else{
       const b=document.createElement('button');b.type='button';b.className='lab-mini-pdf-btn lab-mini-pdf-btn--thumb';
       b.innerHTML='<i class="ph-fill ph-file-pdf" aria-hidden="true"></i><span class="lab-mini-pdf-name">'+esc(att.name)+'</span>';
       b.addEventListener('click',()=>window.LabRepositoryModal?.openAttachmentLightbox?.(att));
       attStrip.appendChild(b);
       if(att.blob&&window.LabDocumentRenderer?.renderPdfThumbnail){
        window.LabDocumentRenderer.renderPdfThumbnail(att.blob,160).then(thumbUrl=>{
         const activeDlg=document.getElementById('healthReportDialog');
         if(!thumbUrl||!b.isConnected||!activeDlg||!activeDlg.open)return;
         const thumbImg=document.createElement('img');
         thumbImg.className='lab-mini-pdf-preview';
         thumbImg.src=thumbUrl;
         thumbImg.alt=userTitle+' — '+att.name;
         b.insertBefore(thumbImg,b.firstChild);
        }).catch(()=>{});
       }
      }
     }
    }).catch(()=>{});
    row.appendChild(attStrip);
   }
   list.appendChild(row);
  }
  wrap.appendChild(list);
  return wrap;
 }
 function syncSelectionFromDom(persist=true){
  const root=document.getElementById('reportSelection');
  if(!root)return;
  const cards=[...root.querySelectorAll(':scope > .report-choice-card')];
  if(!cards.length)return;
  const next=[];
  for(const el of cards){
   const id=el.dataset.id;
   if(!id)continue;
   const existing=reportSelection.find(item=>item.id===id);
   const cb=el.querySelector(':scope > .report-choice-heading > input[type="checkbox"]');
   const checked=cb?!!cb.checked:(existing?!!existing.checked:true);
   next.push({id,checked});
  }
  if(next.length){
   reportSelection=next;
   if(persist){
    try{localStorage.setItem('patientHistorySectionOrder',JSON.stringify(reportSelection.map(x=>x.id)));}catch(_){}
   }
  }
 }
 function updateMoveButtonsState(root){
  if(!root)return;
  const cards=[...root.querySelectorAll(':scope > .report-choice-card')];
  cards.forEach((card,idx)=>{
   const upBtn=card.querySelector('.report-move-up');
   const downBtn=card.querySelector('.report-move-down');
   if(upBtn)upBtn.disabled=idx===0;
   if(downBtn)downBtn.disabled=idx===cards.length-1;
  });
 }
 function moveSelectionCard(root,itemId,delta,focusSelector){
  syncSelectionFromDom(false);
  const index=reportSelection.findIndex(x=>x.id===itemId);
  const target=index+delta;
  if(index<0||target<0||target>=reportSelection.length)return;
  const [moved]=reportSelection.splice(index,1);
  reportSelection.splice(target,0,moved);
  try{localStorage.setItem('patientHistorySectionOrder',JSON.stringify(reportSelection.map(x=>x.id)));}catch(_){}
  selectionCards(false);
  if(focusSelector){
   const el=root?.querySelector('[data-id="'+itemId+'"] '+focusSelector);
   if(el&&!el.disabled)el.focus();
   else root?.querySelector('[data-id="'+itemId+'"] .report-drag-handle')?.focus();
  }
 }
 function selectionCards(collapse=false){
 const root=document.getElementById('reportSelection');if(!root)return;
 window.LabPreviewRegistry?.revokeScope('report-labs');
 const en=window.GLKOAITestLanguage?.currentLang==='en',p=DataManager.getProfile(),range=allRange(),m=reportModel(DataManager.getAll(),p,...range),catalog=sectionCatalog(p,m,en,true);
 if(!reportSelection.length){let saved=[];try{saved=JSON.parse(localStorage.getItem('patientHistorySectionOrder')||'[]');}catch(_){}if(!Array.isArray(saved))saved=[];const ids=[...new Set([...saved,...catalog.map(c=>c.id)])].filter(id=>catalog.some(c=>c.id===id));reportSelection=ids.map(id=>({id,checked:true}));}
 else{for(const c of catalog){if(!reportSelection.some(x=>x.id===c.id))reportSelection.splice(Math.min(2,reportSelection.length),0,{id:c.id,checked:true});}}
 root._reportSortable?.destroy();
 const opened=collapse?new Set():new Set([...root.querySelectorAll('details[open]')].map(el=>el.dataset.id));root.replaceChildren();
 for(const item of reportSelection){const c=catalog.find(c=>c.id===item.id);if(!c)continue;const card=document.createElement('article');card.className='report-choice-card';card.dataset.id=item.id;
 const row=document.createElement('div');row.className='report-choice-heading';const check=document.createElement('input');check.type='checkbox';check.checked=item.checked;check.setAttribute('aria-label',c.title);check.onchange=()=>item.checked=check.checked;
 const details=document.createElement('details');details.className='report-choice-detail';details.dataset.id=item.id;details.open=opened.has(item.id);
 details.addEventListener('toggle',()=>{
  if(!details.open)return;
  for(const other of root.querySelectorAll('details.report-choice-detail'))if(other!==details&&other.open)other.open=false;
  const previewEl=details.querySelector('.report-card-preview');
  if(previewEl)window.GLKTransition?.enter(previewEl);
 });
 const summary=document.createElement('summary');summary.textContent=c.title;
 const body=document.createElement('div');body.className='report-card-preview';
 if(item.id==='labs'){
  body.appendChild(buildLabsPreviewManager(en));
 }else{
  const previewSec=document.createElement('div');
  const headBtn=c.headerEdit?fallbackEditBtnHtml(true,sayReport(en,'Yönet: ','Manage: ')+c.title,c.headerEdit,'dr-sec-edit-btn'):'';
  const heading=headBtn?'<div class="dr-sec-head-row"><h2>'+esc(c.title)+'</h2>'+headBtn+'</div>':'<h2>'+esc(c.title)+'</h2>';
  previewSec.innerHTML='<section class="dr-report-section">'+heading+c.html+'</section>';
  body.appendChild(previewSec);
 }
 details.append(summary,body);
 const handle=document.createElement('button');handle.type='button';handle.className='report-drag-handle';handle.innerHTML='<i class="ph-bold ph-dots-six-vertical" aria-hidden="true"></i>';handle.setAttribute('aria-label',sayReport(en,'Sıralamak için sürükle','Drag to reorder'));
 handle.onkeydown=event=>{const delta=event.key==='ArrowUp'?-1:event.key==='ArrowDown'?1:0;if(!delta)return;event.preventDefault();moveSelectionCard(root,item.id,delta,'.report-drag-handle');};
 const moveControls=document.createElement('div');moveControls.className='report-move-controls';
 const upBtn=document.createElement('button');upBtn.type='button';upBtn.className='report-move-btn report-move-up';upBtn.innerHTML='<i class="ph-bold ph-caret-up" aria-hidden="true"></i>';upBtn.setAttribute('aria-label',sayReport(en,c.title+' bölümünü yukarı taşı','Move '+c.title+' up'));upBtn.title=sayReport(en,'Yukarı taşı','Move up');
 upBtn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();moveSelectionCard(root,item.id,-1,'.report-move-up');});
 const downBtn=document.createElement('button');downBtn.type='button';downBtn.className='report-move-btn report-move-down';downBtn.innerHTML='<i class="ph-bold ph-caret-down" aria-hidden="true"></i>';downBtn.setAttribute('aria-label',sayReport(en,c.title+' bölümünü aşağı taşı','Move '+c.title+' down'));downBtn.title=sayReport(en,'Aşağı taşı','Move down');
 downBtn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();moveSelectionCard(root,item.id,1,'.report-move-down');});
 moveControls.append(upBtn,downBtn);

 row.append(handle,details,moveControls,check);card.append(row);root.append(card);}
 updateMoveButtonsState(root);
 if(typeof Sortable!=='undefined'){
 const sync=()=>{syncSelectionFromDom(true);updateMoveButtonsState(root);};
 const overrides={draggable:'.report-choice-card',forceFallback:true,fallbackOnBody:false,fallbackTolerance:4,dragClass:'report-dragging',chosenClass:'sortable-chosen',ghostClass:'opacity-50',scroll:document.getElementById('healthReportDialog'),forceAutoScrollFallback:true,scrollSensitivity:76,scrollSpeed:12,bubbleScroll:false};
 root._reportSortable=Sortable.create(root,cardSortOptions('.report-drag-handle',sync,overrides));
 }
 }
 function chartStats(c,en){const stats=c.series.map(series=>{const v=series.points.map(p=>num(p.value)).filter(x=>x!==null).sort((a,b)=>a-b);return {label:series.label,values:v.length?[nfmt(avg(v),en),nfmt((v[Math.floor((v.length-1)/2)]+v[Math.floor(v.length/2)])/2,en),nfmt(v[0],en)+'–'+nfmt(v.at(-1),en),String(v.length)]:['—','—','—','0']};});return '<div class="chart-stats"><table aria-label="'+esc(sayReport(en,'Grafik istatistikleri','Chart statistics'))+'"><thead><tr><th>'+esc(c.unit)+'</th>'+stats.map(s=>'<th scope="col">'+esc(s.label)+'</th>').join('')+'</tr></thead><tbody>'+[sayReport(en,'Ortalama','Mean'),sayReport(en,'Medyan','Median'),sayReport(en,'Min–maks','Min–max'),'n'].map((label,i)=>'<tr><th scope="row">'+esc(label)+'</th>'+stats.map(s=>'<td>'+esc(s.values[i])+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';}
 function chartStatsStyle(){return `.dr-chart .chart-stats{min-height:98px;height:auto!important;margin:6px 0 14px;min-width:0;overflow:visible}.dr-chart .chart-stats table{width:100%;height:auto!important;table-layout:fixed;border-collapse:collapse;font-size:10px!important;line-height:14px!important;margin:0!important}.dr-chart .chart-stats th,.dr-chart .chart-stats td{border:1px solid #64748b55;padding:1px 5px!important;text-align:center!important;vertical-align:middle;overflow-wrap:normal!important;word-break:normal;font-size:10px!important;line-height:14px!important;height:18px!important}.dr-chart .chart-stats thead th{height:22px!important;font-weight:700;background:#64748b14}.dr-chart .chart-stats tr{height:auto!important}.dr-chart .chart-stats th:first-child{width:70px!important;text-align:left!important;white-space:nowrap}.dr-chart .chart-stats tbody th{font-weight:500}.dr-chart>h3{min-height:28px;margin:0;display:flex;align-items:center}.dr-chart>.chart-stats+svg{display:block;clear:both;margin-top:0!important;width:100%;height:auto}.dr-chart .chart-stats td{font-variant-numeric:tabular-nums}@media(max-width:450px){.dr-chart .chart-stats th,.dr-chart .chart-stats td{padding:1px 2px!important;font-size:9px!important;line-height:13px!important}.dr-chart .chart-stats th:first-child{width:55px!important}.dr-chart .chart-stats thead th{height:30px!important}.dr-chart .chart-stats{min-height:106px}}@media print{.dr-chart .chart-stats{break-inside:avoid;min-height:98px}.dr-chart .chart-stats th,.dr-chart .chart-stats td{padding:1px 3px!important}}`;}
 function graphData(c,en,detail=''){const rows=c.series.flatMap(series=>series.points.filter(p=>num(p.value)!==null).map(p=>[p.date,p.time||'—',series.label,nfmt(Number(p.value),en)+' '+c.unit]));return '<details class="chart-data-toggle"><summary><span class="data-closed">'+esc(sayReport(en,'VERİLERİ GÖSTER','SHOW DATA'))+'</span><span class="data-open">'+esc(sayReport(en,'VERİLERİ GİZLE','HIDE DATA'))+'</span><i class="ph-fill ph-toggle-left data-closed" aria-hidden="true"></i><i class="ph-fill ph-toggle-right data-open" aria-hidden="true"></i></summary><div class="chart-data-card"><h4>'+esc(c.title)+'</h4>'+htmlTable([sayReport(en,'Tarih','Date'),sayReport(en,'Saat','Time'),sayReport(en,'Seri','Series'),sayReport(en,'Değer','Value')],rows,en)+detail+'</div></details>';}
 let activePreview={title:'',html:'',filename:'GLKAI_rapor',context:null};
 let previewRegenToken=0;
 async function regenerateActiveStoryPreview(){
  const viewer=document.getElementById('comparisonGraphDialog');
  if(!viewer||!viewer.open||!activePreview.context)return;
  const token=++previewRegenToken;
  const ctx=activePreview.context;
  const en=window.GLKOAITestLanguage?.currentLang==='en';
  const profile=DataManager.getProfile();
  const a=analyze(DataManager.getAll(),ctx.begin,ctx.finish);
  const {html,labMediaMap}=await buildReportAsync(profile,a,ctx.begin,ctx.finish,ctx.note,en,{...(ctx.options||{}),interactive:true});
  if(token!==previewRegenToken||!viewer.open)return;
  ctx.labMediaMap=labMediaMap;
  activePreview.html=html;
  const frame=document.getElementById('comparisonGraphFrame');
  if(frame){
   let prevScroll=0;
   try{prevScroll=frame.contentWindow?.scrollY||frame.contentDocument?.documentElement?.scrollTop||0;}catch(_){}
   const restore=()=>{try{if(prevScroll>0)frame.contentWindow?.scrollTo(0,prevScroll);}catch(_){}};
   frame.addEventListener('load',restore,{once:true});
   frame.srcdoc=String(html||'').replace('</head>','<style>.dr-toolbar{display:none!important}</style></head>');
  }
 }
 function openPreviewDialog(title,html,filename,context=null){
  activePreview={title:title||'',html:html||'',filename:filename||'GLKAI_rapor',context};
  const titleEl=document.getElementById('comparisonGraphTitle');
  const frame=document.getElementById('comparisonGraphFrame');
  const viewer=document.getElementById('comparisonGraphDialog');
  if(titleEl)titleEl.textContent=title;
  const oldBar=viewer?.querySelector('#storyPreviewQuickBar');if(oldBar)oldBar.remove();
  if(frame)frame.srcdoc=String(html||'').replace('</head>','<style>.dr-toolbar{display:none!important}</style></head>');
  if(viewer&&!viewer.open)viewer.showModal();
  if(viewer)window.GLKTransition?.enter(viewer);
 }
 function ensurePrintSurface(){
  let surface=document.getElementById('glkPrintSurface');
  if(!surface){
   surface=document.createElement('div');
   surface.id='glkPrintSurface';
   surface.className='glk-print-surface';
   surface.setAttribute('aria-hidden','true');
   document.body.appendChild(surface);
  }
  return surface;
 }
 function buildPdfFromHtml(html,title,en){
  const doc=new DOMParser().parseFromString(html,'text/html');
  const main=doc.querySelector('main')||doc.body;
  const content=[];
  const pushTable=tableEl=>{
   const rows=[];
   const headRows=[...tableEl.querySelectorAll('thead tr')];
   const bodyRows=[...tableEl.querySelectorAll('tbody tr')];
   const allTr=headRows.length||bodyRows.length?[...headRows,...bodyRows]:[...tableEl.querySelectorAll('tr')];
   if(!allTr.length)return;
   const visibleCells=tr=>[...tr.querySelectorAll('th,td')].filter(c=>!c.classList.contains('dr-edit-col'));
   let maxCols=0;
   allTr.forEach(tr=>{const c=visibleCells(tr).length;if(c>maxCols)maxCols=c;});
   if(!maxCols)return;
   allTr.forEach((tr,rIdx)=>{
    const cells=visibleCells(tr).map(cell=>({
     text:(cell.textContent||'').replace(/\s+/g,' ').trim()||'—',
     bold:cell.tagName==='TH'||rIdx<headRows.length,
     fillColor:rIdx<headRows.length?'#edf1f5':null,
     fontSize:8.5
    }));
    while(cells.length<maxCols)cells.push({text:'',fontSize:8.5});
    rows.push(cells);
   });
   content.push({
    table:{headerRows:headRows.length?headRows.length:0,widths:Array(maxCols).fill('*'),body:rows},
    layout:{hLineWidth:()=>0.5,vLineWidth:()=>0.5,hLineColor:()=>'#c7d0da',vLineColor:()=>'#c7d0da',paddingLeft:()=>4,paddingRight:()=>4,paddingTop:()=>3,paddingBottom:()=>3},
    margin:[0,3,0,8]
   });
  };
  const h1=main.querySelector('h1')?.textContent?.trim()||title||'GLK AI';
  content.push({text:h1,fontSize:15,bold:true,color:'#172638',margin:[0,0,0,10]});
  const walk=node=>{
   for(const child of node.children){
    if(child.classList.contains('dr-toolbar')||child.classList.contains('dr-print-guide')||child.classList.contains('dr-sec-edit-btn')||child.classList.contains('glk-row-edit-btn'))continue;
    if(child.matches('header.dr-head'))continue;
    if(child.matches('h2')){content.push({text:child.textContent.trim(),fontSize:12,bold:true,color:'#172638',margin:[0,10,0,5]});continue;}
    if(child.matches('h3,h4')){const txt=child.textContent.trim();if(txt)content.push({text:txt,fontSize:10,bold:true,color:'#334155',margin:[0,6,0,3]});continue;}
    if(child.matches('.dr-note')){content.push({text:child.textContent.trim(),fontSize:9.5,margin:[0,2,0,8]});continue;}
    if(child.matches('.dr-small, .dr-empty, .dr-lab-pdf-fallback')){const txt=child.textContent.trim();if(txt)content.push({text:txt,fontSize:8.5,color:'#526173',margin:[0,2,0,5]});continue;}
    if(child.matches('figure.dr-lab-figure')){
     const cap=child.querySelector('figcaption')?.textContent?.trim();
     const imgEl=child.querySelector('img');
     const imgSrc=imgEl?.getAttribute('src')||'';
     const stack=[];
     if(cap)stack.push({text:cap,fontSize:9,bold:true,color:'#c2410c',margin:[0,4,0,4]});
     if(imgSrc&&imgSrc.startsWith('data:image/')){
      stack.push({image:imgSrc,fit:[515,670],alignment:'center',margin:[0,0,0,8]});
     }
     if(stack.length)content.push({stack,unbreakable:true,margin:[0,2,0,6]});
     continue;
    }
    if(child.matches('img')){
     const imgSrc=child.getAttribute('src')||'';
     if(imgSrc&&imgSrc.startsWith('data:image/')){
      content.push({image:imgSrc,fit:[515,670],alignment:'center',margin:[0,4,0,8]});
     }
     continue;
    }
    if(child.matches('footer.dr-footer')){content.push({text:child.textContent.trim(),fontSize:8,color:'#64748b',margin:[0,10,0,0]});continue;}
    if(child.matches('table')){pushTable(child);continue;}
    if(child.matches('svg[role="img"]')){
     try{
      const svgStr=new XMLSerializer().serializeToString(child);
      content.push({svg:svgStr,width:500,margin:[0,4,0,8]});
     }catch(_){}
     continue;
    }
    if(child.matches('details.chart-data-toggle')&&!child.hasAttribute('open'))continue;
    if(child.matches('summary'))continue;
    if(child.children.length)walk(child);
   }
  };
  walk(main);
  return {
   pageSize:'A4',
   pageMargins:[36,36,36,42],
   content,
   footer:(curr,total)=>({text:`GLK AI · ${curr} / ${total}`,alignment:'center',fontSize:8,color:'#64748b',margin:[36,0,36,14]})
  };
 }
 async function getCleanExportHtmlAsync(){
  const en=window.GLKOAITestLanguage?.currentLang==='en';
  if(activePreview.context){
   const ctx=activePreview.context;
   const profile=DataManager.getProfile();
   const a=analyze(DataManager.getAll(),ctx.begin,ctx.finish);
   const {html,labMediaMap}=await buildReportAsync(profile,a,ctx.begin,ctx.finish,ctx.note,en,{...(ctx.options||{}),labMediaMap:ctx.labMediaMap||null,interactive:false});
   ctx.labMediaMap=labMediaMap;
   return html;
  }
  return activePreview.html||'';
 }
 async function downloadActivePdf(){
  const en=window.GLKOAITestLanguage?.currentLang==='en';
  if(!activePreview.html){
   const root=document.getElementById('diaryDashboard');
   if(root)exportCharts('previewOnly');
  }
  const cleanHtml=await getCleanExportHtmlAsync();
  if(!cleanHtml)return false;
  if(typeof pdfMake!=='undefined'){
   try{
    const def=buildPdfFromHtml(cleanHtml,activePreview.title,en);
    pdfMake.createPdf(def).download(`${activePreview.filename||'GLKAI_report'}.pdf`);
    if(typeof showToast==='function')showToast(sayReport(en,'PDF raporu indiriliyor…','Downloading PDF report…'),'success');
    return true;
   }catch(err){console.error('PDF export failed:',err);}
  }
  const link=document.createElement('a'),url=URL.createObjectURL(new Blob([cleanHtml],{type:'text/html;charset=utf-8'}));
  link.href=url;link.download=`${activePreview.filename||'GLKAI_report'}.html`;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  if(typeof showToast==='function')showToast(sayReport(en,'Rapor HTML olarak indirildi.','Report downloaded as HTML.'),'info');
  return true;
 }
 async function printActiveReport(){
  const cleanHtml=await getCleanExportHtmlAsync();
  if(!cleanHtml)return;
  const doc=new DOMParser().parseFromString(cleanHtml,'text/html');
  const main=doc.querySelector('main');
  const styleText=[...doc.querySelectorAll('style')].map(s=>s.textContent).join('\n');
  const surface=ensurePrintSurface();
  surface.replaceChildren();
  const styleEl=document.createElement('style');
  styleEl.textContent=styleText.replace(/\bbody\b/g,'#glkPrintSurface .glk-print-body');
  const wrap=document.createElement('div');
  wrap.className='glk-print-body '+(doc.body?.className||'layout-a4 dr-mono');
  if(main)wrap.innerHTML=main.outerHTML;
  else wrap.innerHTML=doc.body?.innerHTML||'';
  wrap.querySelectorAll('.dr-toolbar,.dr-edit-col,.dr-sec-edit-btn,.glk-row-edit-btn').forEach(el=>el.remove());
  surface.append(styleEl,wrap);
  document.body.classList.add('glk-printing-report');
  let beforeFired=false,cleaned=false;
  const cleanup=()=>{
   if(cleaned)return;
   cleaned=true;
   document.body.classList.remove('glk-printing-report');
   surface.replaceChildren();
   window.removeEventListener('beforeprint',onBefore);
   window.removeEventListener('afterprint',onAfter);
  };
  const onBefore=()=>{beforeFired=true;};
  const onAfter=()=>{cleanup();};
  window.addEventListener('beforeprint',onBefore);
  window.addEventListener('afterprint',onAfter);
  try{
   window.print();
  }catch(_){
   cleanup();
   await downloadActivePdf();
   return;
  }
  // If browser/WebView/preview iframe silently ignores window.print(), fall back to real PDF download
  setTimeout(()=>{
   if(!beforeFired){
    cleanup();
    downloadActivePdf();
   } else {
    setTimeout(cleanup,1500);
   }
  },450);
 }
 function exportCharts(mode){
  const en=window.GLKOAITestLanguage?.currentLang==='en',root=document.getElementById('diaryDashboard');if(!root)return;
  const copy=root.cloneNode(true);copy.querySelectorAll('.chart-data-toggle:not([open])').forEach(el=>el.remove());
  const title=sayReport(en,'TAKİP GRAFİK VE VERİLERİ','TRACKING CHARTS AND DATA');
  const triggerPrint='try{if(window.parent&&window.parent!==window){window.parent.postMessage({type:\'GLK_REPORT_PRINT\'},\'*\');}else{window.print();}}catch(e){window.print();}';
  const text='<!doctype html><html lang="'+(en?'en':'tr')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>'+reportStyle()+reportLayoutStyle()+chartDataStyle()+'</style></head><body class="layout-a4 dr-mono"><div class="dr-toolbar"><button type="button" onclick="'+triggerPrint+'">'+esc(sayReport(en,'YAZDIR / PDF KAYDET','PRINT / SAVE PDF'))+'</button></div><main><header class="dr-head"><h1>'+esc(title)+'</h1></header>'+copy.innerHTML+'</main></body></html>';
  const fname=en?'GLKAI_tracking_charts':'GLKAI_takip_grafikleri';
  if(mode==='html'){
   const link=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:'text/html;charset=utf-8'}));link.href=url;link.download=fname+'.html';link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  } else if(mode==='previewOnly'){
   activePreview={title,html:text,filename:fname};
  } else {
   openPreviewDialog(title,text,fname);
  }
 }
 function chartDataStyle(){return chartStatsStyle()+`.chart-data-toggle>summary{display:none!important}.chart-data-toggle{margin-top:10px}.chart-data-toggle>summary{list-style:none;cursor:pointer;background:#c2410c;color:white;border-radius:10px 0 10px 0;padding:4px 10px;font-size:10px;font-weight:bold;width:132px;margin-left:auto;text-align:center;white-space:nowrap}.chart-data-toggle .data-open{display:none}.chart-data-toggle[open] .data-open{display:inline}.chart-data-toggle[open] .data-closed{display:none}.chart-data-card{margin-top:10px;padding:10px;border:1px solid #64748b;border-radius:10px;overflow:auto}.dr-dashboard-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}.dr-dashboard-grid>.dr-chart{grid-column:1/-1;min-width:0;width:100%;box-sizing:border-box}@media print{.chart-data-toggle>summary{display:none}.chart-data-toggle:not([open]){display:none}.chart-data-card{overflow:visible}.dr-dashboard-grid{display:block}.dr-chart{break-inside:avoid;margin-bottom:12px}}`;}
 function allRange(){const p=DataManager.getProfile(),dates=DataManager.getAll().map(dayOf).filter(validDay);for(const r of p.sleepDiary||[]){const d=new Date(r.wake);if(Number.isFinite(d.getTime()))dates.push(localISO(d));}dates.push(localISO(new Date()));dates.sort();return [dates[0],dates.at(-1)];}
 function periodComparison(m,en){
  const split=Math.ceil(m.days.length/2),left=m.days.slice(0,split),right=m.days.slice(split);if(!right.length)return '';
  const rows=[];for(const c of chartDefinitions(m,en))for(const s of c.series){
   const values=days=>s.points.filter(p=>days.includes(p.date)&&num(p.value)!==null).map(p=>Number(p.value));
   const a=values(left),b=values(right);if(!a.length&&!b.length)continue;
   const av=avg(a),bv=avg(b),max=Math.max(av||0,bv||0,1),bars='<svg viewBox="0 0 120 28" role="img" aria-label="'+esc(sayReport(en,'İlk ve ikinci dönem ortalamaları','First and second period means'))+'"><rect x="0" y="2" height="8" width="'+((av||0)/max*115)+'" fill="#475569"/><rect x="0" y="17" height="8" width="'+((bv||0)/max*115)+'" fill="#475569" fill-opacity=".55"/></svg>';
   rows.push([c.title+' · '+s.label,c.unit,av==null?'—':nfmt(av,en)+' (n='+a.length+')',bv==null?'—':nfmt(bv,en)+' (n='+b.length+')',av==null||bv==null?'—':nfmt(bv-av,en),bars]);
  }
  return '<section class="dr-panel dr-period dr-secondary"><h2>'+esc(sayReport(en,'Dönem karşılaştırması · betimleyici','Period comparison · descriptive'))+'</h2><p class="dr-small">'+esc(left[0]+' – '+left.at(-1)+' / '+right[0]+' – '+right.at(-1))+'</p><p class="dr-small">'+esc(sayReport(en,'Her satır kendi birim ve ölçeğindedir. Üst bar ilk, alt bar ikinci dönemdir. n kayıtlı ölçüm/gün sayısıdır; eksik günler sıfır sayılmaz. Fark, ikinci ortalama eksi ilk ortalamadır; klinik iyileşme, etki veya neden-sonuç anlamına gelmez.','Each row uses its own unit and scale. Top bar: first period; bottom: second. n counts recorded readings/days; missing days are not zero. Difference is second mean minus first, not a clinical improvement, effect or causal relationship.'))+'</p><div class="dr-table-wrap"><table><thead><tr>'+[sayReport(en,'Veri','Data'),sayReport(en,'Birim','Unit'),sayReport(en,'İlk dönem ort.','First mean'),sayReport(en,'İkinci dönem ort.','Second mean'),sayReport(en,'Fark','Difference'),sayReport(en,'Görünüm','View')].map(v=>'<th>'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((v,i)=>'<td>'+(i===5?v:esc(v))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></section>';
 }
 function renderDashboard(){
  const root=document.getElementById('diaryDashboard');if(!root||typeof DataManager==='undefined')return;
  const en=window.GLKOAITestLanguage?.currentLang==='en',today=localISO(new Date()),end=document.getElementById('diaryDashboardEnd')?.value||today,start=document.getElementById('diaryDashboardStart')?.value||localISO(new Date(Date.now()-29*86400000));
  if(!validDay(start)||!validDay(end)||start>end){root.textContent=sayReport(en,'Geçerli bir tarih aralığı seçin.','Choose a valid date range.');return;}
  const m=reportModel(DataManager.getAll(),DataManager.getProfile(),start,end),defs=chartDefinitions(m,en);root.innerHTML='<div class="dr-dashboard-grid">'+defs.map(c=>chartCard(c,m,en)).join('')+'</div>';

 }
 function syncRangeActive(days){
  document.querySelectorAll('#reportSection .diary-range-buttons button').forEach(btn=>{
   const d=Number(btn.dataset.range||String(btn.getAttribute('onclick')||'').match(/chooseRange\((\d+)\)/)?.[1]||0);
   const on=days>0&&d===days;
   btn.classList.toggle('is-active',on);
   btn.setAttribute('aria-pressed',on?'true':'false');
  });
 }
 function chooseRange(days){const end=localISO(new Date()),start=localISO(new Date(Date.now()-(days-1)*86400000));for(const [id,value] of [['diaryDashboardStart',start],['diaryDashboardEnd',end]]){const el=document.getElementById(id);if(el)el.value=value;}syncRangeActive(days);renderDashboard();}
 function setup(){
  const d=document.getElementById('healthReportDialog');if(!d)return;
  const today=localISO(new Date()),start=localISO(new Date(Date.now()-29*86400000));for(const [id,value] of [['healthReportStart',start],['healthReportEnd',today],['diaryDashboardStart',start],['diaryDashboardEnd',today]]){const el=document.getElementById(id);if(el)el.value=value;}
  syncRangeActive(30);
  document.getElementById('healthReportCancel').onclick=()=>d.close();
  d.addEventListener('close',()=>{
   window.LabPreviewRegistry?.revokeScope('report-labs');
   const viewer=document.getElementById('comparisonGraphDialog');
   if(!viewer?.open){
    const repSec=document.getElementById('reportSection');
    window.setActiveReportsSubtab?.(repSec&&!repSec.classList.contains('hidden')?'menuBtnReport':null);
   }
  });
  document.getElementById('comparisonGraphClose').onclick=()=>document.getElementById('comparisonGraphDialog').close();
  document.getElementById('comparisonGraphPrintBtn')?.addEventListener('click',printActiveReport);
  document.getElementById('comparisonGraphPdfBtn')?.addEventListener('click',downloadActivePdf);
  document.getElementById('comparisonGraphDialog').addEventListener('close',()=>{
   document.getElementById('comparisonGraphFrame').removeAttribute('srcdoc');
   activePreview={title:'',html:'',filename:'GLKAI_rapor',context:null};
   window.LabPreviewRegistry?.revokeScope('report-labs');
   const repSec=document.getElementById('reportSection');
   window.setActiveReportsSubtab?.(repSec&&!repSec.classList.contains('hidden')?'menuBtnReport':null);
  });
  window.addEventListener('message',event=>{
   const previewFrame=document.getElementById('comparisonGraphFrame');
   const expectedSource=previewFrame?.contentWindow;
   if(!expectedSource||event.source!==expectedSource)return;
   if(event.origin!==window.location.origin&&event.origin!=='null')return;
   if(!event.data||typeof event.data!=='object')return;
   if(event.data.type==='GLK_REPORT_PRINT')printActiveReport();
   else if(event.data.type==='GLK_STORY_EDIT')openStoryEditPayload(event.data.payload,'storyPreview');
  });
  const selRoot=document.getElementById('reportSelection');
  selRoot?.addEventListener('click',event=>{
   const btn=event.target?.closest?.('button[data-glk-edit]');
   if(!btn)return;
   event.preventDefault();event.stopPropagation();
   try{openStoryEditPayload(JSON.parse(btn.getAttribute('data-glk-edit')||'{}'),'storyBuilder');}catch(_){}
  });
  window.addEventListener('stateChanged',event=>{
   if(event?.detail?.source==='backupRestore'){
    reportSelection=[];
    excludedLabIds.clear();
   }
   if(d.open)selectionCards(false);
   regenerateActiveStoryPreview();
   renderDashboard();
  });
  document.getElementById('healthReportForm').addEventListener('submit',async event=>{
   event.preventDefault();
   const en=window.GLKOAITestLanguage?.currentLang==='en',error=document.getElementById('healthReportError'),begin=document.getElementById('healthReportStart').value,finish=document.getElementById('healthReportEnd').value;
   error.hidden=true;
   if(!validDay(begin)||!validDay(finish)||begin>finish){error.textContent=sayReport(en,'Geçerli bir tarih aralığı seçin.','Choose a valid date range.');error.hidden=false;return;}
   syncSelectionFromDom(true);
   const submitBtn=document.getElementById('healthReportSubmit');
   const origText=submitBtn?.textContent||'';
   if(submitBtn){submitBtn.disabled=true;submitBtn.textContent=sayReport(en,'HAZIRLANIYOR…','PREPARING…');}
   try{
    const noteVal=document.getElementById('healthReportNote').value.trim();
    const mode=d.dataset.mode;
    const isDownload=(mode==='alternative'||mode==='html');
    const options={sections:reportSelection.filter(c=>c.checked).map(c=>c.id),layout:document.getElementById('healthReportLayout').value,palette:document.getElementById('healthReportPalette').value};
    const profile=DataManager.getProfile(),a=analyze(DataManager.getAll(),begin,finish);
    const {html:text,labMediaMap}=await buildReportAsync(profile,a,begin,finish,noteVal,en,{...options,interactive:!isDownload});
    const fname=`GLKAI_${begin}_${finish}_${options.layout}_${options.palette}`;
    if(isDownload){
     const link=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:'text/html;charset=utf-8'}));
     link.href=url;link.download=fname+'.html';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
    }else{
     openPreviewDialog(sayReport(en,'SAĞLIK ÖYKÜSÜ','PATIENT HISTORY'),text,fname,{begin,finish,note:noteVal,options,labMediaMap});
    }
    d.close();
   }catch(err){
    console.error('Report generation failed:',err);
    error.textContent=sayReport(en,'Rapor hazırlanırken bir sorun oluştu.','Could not generate the report.');
    error.hidden=false;
   }finally{
    if(submitBtn){submitBtn.disabled=false;submitBtn.textContent=origText;}
   }
  });
  renderDashboard();
  for(const id of ['diaryDashboardStart','diaryDashboardEnd'])document.getElementById(id)?.addEventListener('change',renderDashboard);
 }
 function helpContent(kind,en){const t=(tr,eng)=>sayReport(en,tr,eng);return kind==='charts'?{title:t('Takip grafik ve verileri','Tracking charts and data'),paragraphs:[t('Her kart bir takip türünün kayıtlarını gösterir. Üst tablodaki ortalama, medyan, en küçük–en büyük değer ve n (kayıt sayısı), yalnız mevcut kayıtlardan hesaplanır. Birimler kartlarda belirtilir.','Each card shows entries for one tracking type. Mean, median, minimum–maximum and n (entry count) in the top table are calculated only from available entries. Units appear on each card.'),t('Verileri Göster / Verileri Gizle ayracındaki anahtarla grafiğin ham veri tablosunu açıp kapatabilirsiniz.','Use the switch on Show Data / Hide Data to open or close the chart’s raw data table.'),t('HTML İndir veya Yazdır / PDF ile çıktı alın. Yalnız açık veri tabloları çıktıya eklenir; göster/gizle kontrolleri çıktıda görünmez. PDF için yazdırma ekranında PDF olarak kaydet seçeneğini kullanın.','Export using Download HTML or Print / PDF. Only open data tables are included; show/hide controls do not appear in the output. To create a PDF, choose Save as PDF in the print dialog.'),t('Eksik günler sıfır kabul edilmez. Grafikler kayıtları betimler; tanı, tedavi önerisi veya neden-sonuç değerlendirmesi üretmez.','Missing days are not treated as zero. Charts describe entries without diagnosis, treatment recommendations or causal interpretation.')]}:{title:t('Sağlık öyküsü oluşturma','Creating patient history'),paragraphs:[t('Rapora eklenecek bölümleri sağdaki seçim kutularından işaretleyin. Bölüm başlığına dokunarak bilgilerin rapordaki görünümünü inceleyebilirsiniz.','Select the sections to include using the checkboxes on the right. Tap a section heading to review how its information will appear.'),t('Soldaki noktalı tutamacı tutup sürükleyerek kartları sıralayın. Liste, üst veya alt kenara yaklaştığınızda otomatik kayar. Bıraktığınız sıra raporda da kullanılır. Sayfayı her açtığınızda bölüm ayrıntıları kapalı başlar.','Drag the dotted handle on the left to reorder cards. The list scrolls automatically near its top or bottom edge. The resulting order is used in the report. Section details start collapsed whenever you reopen the page.'),t('Sağlık öyküsü - Yeni şikayetler alanına eklemek istediğiniz bilgileri yazabilirsiniz. En alttaki Ayarlar kartından Mobil veya A4 / PDF yerleşimini ve siyah-beyaz ya da renkli görünümü seçin.','Add information in Patient history - New concerns. In the Settings card at the bottom, select Mobile or A4 / PDF layout and black-and-white or colour appearance.'),t('Raporu Önizle ile yalnız seçtiğiniz bölümleri ve sıralamayı kontrol edin. Ön izlemedeki Yazdır / PDF Kaydet düğmesiyle çıktı alın. Üstteki yönlendirme kartı ve seçim/sıralama kontrolleri rapora eklenmez.','Use Preview Report to check the selected sections and their order, then Print / Save PDF in the preview. The instruction card and selection/reordering controls are excluded from the report.')]};}
 function showHelp(kind){const en=window.GLKOAITestLanguage?.currentLang==='en',content=helpContent(kind,en),dialog=document.getElementById('reportHelpDialog'),body=document.getElementById('reportHelpBody');document.getElementById('reportHelpTitle').textContent=content.title;body.replaceChildren();for(const text of content.paragraphs){const p=document.createElement('p');p.textContent=text;body.appendChild(p);}if(!dialog.open)dialog.showModal();}
 function open(mode='preview'){
  window.setActiveReportsSubtab?.('menuBtnCompareGraph');
  const d=document.getElementById('healthReportDialog'),en=window.GLKOAITestLanguage?.currentLang==='en';d.dataset.mode=mode;const range=allRange();document.getElementById('healthReportStart').value=range[0];document.getElementById('healthReportEnd').value=range[1];selectionCards(true);
  for(const [id,tr,eng] of [['healthReportNote','Yeni şikâyet veya doktora iletmek istediğiniz bilgi','New concern or information for your clinician']])document.getElementById(id).placeholder=sayReport(en,tr,eng);
  document.getElementById('healthReportTitle').textContent=sayReport(en,'SAĞLIK ÖYKÜSÜ OLUŞTURULUYOR','CREATING PATIENT HISTORY');document.getElementById('healthReportSubmit').textContent=mode==='alternative'||mode==='html'?sayReport(en,'RAPOR İNDİR','DOWNLOAD'):sayReport(en,'ÖNİZLE','PREVIEW');document.getElementById('healthReportError').hidden=true;if(!d.open)d.showModal();window.GLKTransition?.enter(d);d.scrollTop=0;
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
 return {analyze,report,pearson,dayOf,buildTimeline,matchMeals,mealContext,foodComparisons,activityPressurePairs,reportModel,canonicalRows,chartDefinitions,graph,periodComparison,renderDashboard,chooseRange,open,sectionCatalog,exportCharts,printActiveReport,downloadActivePdf,graphData,chartStats,showHelp,helpContent,selectionCards,regenerateActiveStoryPreview,getExcludedLabIds,setLabExcluded};
})();
window.HealthReport=HealthReport;
