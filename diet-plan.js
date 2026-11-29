/* Kullanıcının kendi seçtiği beslenme ve öğün düzeni; tıbbi plan üretmez. */
'use strict';
const DietPlan = (() => {
 const options = [
  {title:['Beslenme biçimleri','Eating patterns'],items:[['mediterranean','Akdeniz tipi','Mediterranean'],['dash','DASH','DASH'],['vegetarian','Vejetaryen','Vegetarian'],['vegan','Vegan','Vegan'],['keto','Ketojenik','Ketogenic'],['paleo','Paleo','Paleo'],['low_gi','Düşük glisemik indeks','Low glycemic index']]},
  {title:['Besin hedefleri','Nutrition goals'],items:[['calorie_control','Kalori kontrolü','Calorie tracking'],['low_carb','Düşük karbonhidrat','Low carbohydrate'],['low_fat','Düşük yağ','Low fat'],['high_protein','Yüksek protein','High protein']]},
  {title:['Özel beslenme planları','Special eating plans'],items:[['diabetes','Diyabet','Diabetes'],['kidney','Böbrek','Kidney'],['liver','Karaciğer','Liver'],['gluten_free','Glutensiz','Gluten free'],['lactose_free','Laktozsuz','Lactose free'],['fodmap','Düşük FODMAP','Low FODMAP'],['allergy','Alerji eliminasyonu','Allergy elimination'],['personal','Kişisel plan','Personal plan']]}
 ];
 const ids = new Set(options.flatMap(g=>g.items.map(x=>x[0])));
 const readyCatalogs = FoodLists.catalogs.filter(list => list.group === 'diet');
 const readyLists = new Set(readyCatalogs.map(list => list.id));
 const wizardProfiles = {mediterranean:'akdeniz',dash:'dash',keto:'keto',low_carb:'low_carb',low_gi:'low_gi',diabetes:'diabetic',vegan:'vegan',gluten_free:'gluten_free'};
 const wizardOptions = options.flatMap(group => group.items).map(([id,tr,en]) => ({id: wizardProfiles[id] || (id === 'personal' ? 'custom' : id), tr, en}));
 const en=()=>window.GLKOAITestLanguage?.currentLang==='en';
 const t=(tr,eng)=>en()?eng:tr;
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const profile=()=>DataManager.getProfile()||{};
 function updateSummary(){
  const node=document.getElementById('dietPlanSummary');if(!node)return;
  const p=profile(),d=p.dietPlan||{},labels=options.flatMap(g=>g.items).filter(x=>Array.isArray(d.selected)&&d.selected.includes(x[0])).map(x=>x[en()?2:1]);
  const modes={free:t('Serbest','Flexible'),meals:t('Öğün sayısı','Meal count'),window:t('Zaman aralığı','Eating window'),weekly:t('Haftalık düzen','Weekly schedule')};
  if(d.mealMode&&d.mealMode!=='free'&&modes[d.mealMode])labels.push(modes[d.mealMode]);
  if(Number(p.calorieTarget)>0)labels.push(`${Math.round(Number(p.calorieTarget))} kcal`);
  node.textContent=labels.length?labels.join(' · '):t('Henüz diyet veya öğün düzeni seçilmedi.','No diet or meal schedule selected yet.');
 }
 function open(){
  const dialog=document.getElementById('dietPlanDialog'),body=document.getElementById('dietPlanBody');if(!dialog||!body)return;
  const p=profile(),d=p.dietPlan||{},selected=Array.isArray(d.selected)?d.selected:[],mode=['free','meals','window','weekly'].includes(d.mealMode)?d.mealMode:'free';
  const active = FoodLists.active();
  const choice = (id, label, checked) => `<label><input type="checkbox" name="dietChoice" value="${id}" ${checked ? 'checked' : ''}><span>${esc(label)}</span></label>`;
  const lang = en() ? 'en' : 'tr';
  const sortedCatalogs = [...readyCatalogs].sort((a, b) => a[lang].localeCompare(b[lang], lang));
  const groupIcons = ['ph-bowl-food', 'ph-target', 'ph-sparkle'];
  const readyCard = `<details class="diet-plan-group" data-diet-group="ready" open><summary><span class="diet-group-title"><i class="ph-fill ph-list-checks diet-group-icon" aria-hidden="true"></i><span>${t('Diyet Listeleri','Diet Lists')}</span></span><span class="diet-group-count" hidden></span></summary><div class="diet-plan-choices" id="foodDietLists">${sortedCatalogs.map(list => choice(list.id, list[lang], selected.includes(list.id) || active.includes(list.id))).join('')}</div></details>`;
  const cards = options.map((group, idx) => `<details class="diet-plan-group" data-diet-group="opt_${idx}"><summary><span class="diet-group-title"><i class="ph-fill ${groupIcons[idx] || 'ph-sliders-horizontal'} diet-group-icon" aria-hidden="true"></i><span>${esc(group.title[en()?1:0])}</span></span><span class="diet-group-count" hidden></span></summary><div class="diet-group-custom-list" hidden aria-live="polite"></div><div class="diet-plan-choices">${group.items.filter(([id]) => !readyLists.has(id)).map(([id,tr,eng]) => choice(id,t(tr,eng),selected.includes(id))).join('')}</div></details>`).join('');
  const weekdays=[['1','Pzt','Mon'],['2','Sal','Tue'],['3','Çar','Wed'],['4','Per','Thu'],['5','Cum','Fri'],['6','Cmt','Sat'],['0','Paz','Sun']];
  body.innerHTML=`<div id="dietPlanSelectedSummary" class="diet-plan-selected-summary" aria-live="polite"></div>${readyCard}${cards}
   <details class="diet-plan-group" data-diet-group="meals"><summary><span class="diet-group-title"><i class="ph-fill ph-clock-countdown diet-group-icon" aria-hidden="true"></i><span>${t('Öğün ve miktar düzeni','Meals and amounts')}</span></span><span class="diet-group-count" hidden></span></summary>
   <label class="diet-plan-field">${t('Düzen','Schedule')}<select id="dietMealMode"><option value="free">${t('Serbest','Flexible')}</option><option value="meals">${t('Öğün sayısı','Meal count')}</option><option value="window">${t('Aralıklı oruç / yeme aralığı','Intermittent fasting / eating window')}</option><option value="weekly">${t('Haftalık düzen (ör. 5:2)','Weekly schedule (e.g. 5:2)')}</option></select></label>
   <div id="dietMealCountFields" hidden><div class="diet-plan-two"><label class="diet-plan-field">${t('Ana öğün sayısı','Main meals')}<input id="dietMainMeals" type="number" inputmode="numeric" min="0" max="12" step="1" value="${esc(d.mainMeals??'')}"></label><label class="diet-plan-field">${t('Ara öğün sayısı','Snacks')}<input id="dietSnacks" type="number" inputmode="numeric" min="0" max="12" step="1" value="${esc(d.snacks??'')}"></label></div></div>
   <div id="dietWindowFields" hidden><label class="diet-plan-field">${t('Zamanlama','Timing')}<select id="dietWindowPattern"><option value="custom">${t('Kendim belirleyeceğim','Custom')}</option><option value="16:8">16:8</option><option value="14:10">14:10</option></select></label><div class="diet-plan-two"><label class="diet-plan-field">${t('Yeme başlangıcı','Eating starts')}<input id="dietWindowStart" type="time" value="${esc(d.windowStart||'')}"></label><label class="diet-plan-field">${t('Yeme bitişi','Eating ends')}<input id="dietWindowEnd" type="time" value="${esc(d.windowEnd||'')}"></label></div><p class="diet-plan-hint">${t('Başlangıç saatini sen seçersin; istersen bitiş saatini değiştirebilirsin.','Choose the start time; you can change the end time.')}</p></div>
   <div id="dietWeeklyFields" hidden><p class="diet-plan-hint">${t('Farklı plan uyguladığın günleri seç.','Choose days with a different plan.')}</p><div class="diet-plan-days">${weekdays.map(([id,tr,eng])=>`<label><input type="checkbox" name="dietWeekday" value="${id}" ${Array.isArray(d.weekdays)&&d.weekdays.includes(id)?'checked':''}><span>${t(tr,eng)}</span></label>`).join('')}</div><label class="diet-plan-field">${t('Bu günler için not','Note for these days')}<input id="dietWeeklyNote" type="text" maxlength="180" value="${esc(d.weeklyNote||'')}"></label></div>
   <p id="dietFastingNote" class="diet-plan-attention" hidden>${t('Diyabetin varsa veya kan şekerini düşüren ilaç kullanıyorsan açlık düzenini sağlık ekibinle değerlendir. İlaç saat ve dozları bu ayarla değiştirilmez.','If you have diabetes or use glucose-lowering medicines, discuss fasting with your care team. This setting does not change medication timing or doses.')}</p>
   <label class="diet-plan-field">${t('Günlük kalori hedefi (kcal)','Daily calorie goal (kcal)')}<input id="dietCalories" type="number" inputmode="numeric" min="1" max="20000" step="1" value="${esc(p.calorieTarget??'')}"></label><p class="diet-plan-hint">${t('Girdiğin hedef, uygulamadaki mevcut kalori hedefini günceller.','This updates the app’s existing calorie goal.')}</p>
   <label class="diet-plan-field">${t('Planım / doktorumun önerisi','My plan / clinician’s guidance')}<textarea id="dietPlanNote" rows="3" maxlength="1000">${esc(d.note||'')}</textarea></label></details>
   <p id="dietPlanError" class="diet-plan-error" role="alert" hidden></p>`;
  body.querySelectorAll('select').forEach(field=>window.ProfileInputs?.enhanceChoice(field,{theme:'food',host:dialog}));
  const select=document.getElementById('dietMealMode');select.value=mode;select.addEventListener('change',()=>{updateMode();updateListInfo();});updateMode();
  const calInput=document.getElementById('dietCalories');if(calInput)calInput.addEventListener('input',updateListInfo);
  const pattern=document.getElementById('dietWindowPattern');pattern.value=['16:8','14:10'].includes(d.windowPattern)?d.windowPattern:'custom';
  pattern.addEventListener('change',updateWindowEnd);document.getElementById('dietWindowStart').addEventListener('change',updateWindowEnd);document.getElementById('dietWindowEnd').addEventListener('change',()=>{pattern.value='custom';});
  const groups=[...body.querySelectorAll('.diet-plan-group')];groups.forEach(group=>group.addEventListener('toggle',()=>{if(group.open)groups.forEach(other=>{if(other!==group)other.open=false;});}));
  body.querySelectorAll('input[name="dietChoice"]').forEach(input=>input.addEventListener('change',updateListInfo));updateListInfo();
  if(!dialog.open)dialog.showModal();
 }
 function updateListInfo(){
  const body=document.getElementById('dietPlanBody');
  const summaryNode=document.getElementById('dietPlanSelectedSummary');
  if(!body)return;
  const selected=[...body.querySelectorAll('input[name="dietChoice"]:checked')].map(x=>x.value);
  const items=options.flatMap(g=>g.items).filter(x=>selected.includes(x[0]));
  // Update per-group selected counts & inline per-group custom list CTA
  body.querySelectorAll('.diet-plan-group').forEach(group=>{
   const badge=group.querySelector('.diet-group-count');
   if(badge){
    if(group.dataset.dietGroup==='meals'){
     const mode=document.getElementById('dietMealMode')?.value||'free';
     const cal=Number(document.getElementById('dietCalories')?.value||0);
     const activeCount=(mode!=='free'?1:0)+(cal>0?1:0);
     badge.textContent=activeCount?String(activeCount):'';
     badge.hidden=!activeCount;
    } else {
     const count=group.querySelectorAll('input[name="dietChoice"]:checked').length;
     badge.textContent=count?String(count):'';
     badge.hidden=!count;
    }
   }
   const inlineBox=group.querySelector('.diet-group-custom-list');
   if(!inlineBox)return;
   inlineBox.replaceChildren();
   const checkedIds=[...group.querySelectorAll('input[name="dietChoice"]:checked')].map(x=>x.value);
   const groupMissing=items.filter(([id])=>checkedIds.includes(id)&&id!=='calorie_control'&&!readyLists.has(id));
   if(!groupMissing.length){
    inlineBox.hidden=true;
    return;
   }
   inlineBox.hidden=false;
   const row=document.createElement('div');
   row.className='diet-plan-custom-cta';
   const label=document.createElement('span');
   const names=groupMissing.map(([,tr,eng])=>t(tr,eng)).join(', ');
   label.textContent=t(`${names} için özel liste oluştur`,`Create custom list for ${names}`);
   const button=document.createElement('button');
   button.type='button';
   button.className='diet-plan-create-btn';
   button.textContent=t('LİSTE OLUŞTUR','CREATE LIST');
   button.setAttribute('aria-label',t(`${names} için liste oluştur`,`Create list for ${names}`));
   button.addEventListener('click',()=>openWizardFor(groupMissing[0][0]));
   row.append(label,button);
   inlineBox.appendChild(row);
  });
  // Live selected summary strip at top of dialog
  if(summaryNode){
   const labels=items.map(x=>t(x[1],x[2]));
   const mode=document.getElementById('dietMealMode')?.value||'free';
   const modes={free:'',meals:t('Öğün sayısı','Meal count'),window:t('Zaman aralığı','Eating window'),weekly:t('Haftalık düzen','Weekly schedule')};
   if(modes[mode])labels.push(modes[mode]);
   const cal=Number(document.getElementById('dietCalories')?.value||0);
   if(cal>0)labels.push(`${Math.round(cal)} kcal`);
   summaryNode.textContent=labels.length?`${t('Seçili','Selected')}: ${labels.join(' · ')}`:t('Seçili diyet veya öğün düzeni yok.','No diet or meal schedule selected.');
  }
 }
 async function openWizardFor(id){
  if(!await save())return;
  setCustomDiet(wizardProfiles[id] || (id === 'personal' ? 'custom' : id));
  FoodLists.revealWizard();
 }
 function updateMode(){const mode=document.getElementById('dietMealMode')?.value;for(const [id,active] of [['dietMealCountFields','meals'],['dietWindowFields','window'],['dietWeeklyFields','weekly']]){const el=document.getElementById(id);if(el)el.hidden=mode!==active;}const warning=document.getElementById('dietFastingNote');if(warning)warning.hidden=!['window','weekly'].includes(mode);}
 function updateWindowEnd(){const pattern=document.getElementById('dietWindowPattern').value,start=document.getElementById('dietWindowStart').value;if(!['16:8','14:10'].includes(pattern)||!/^\d{2}:\d{2}$/.test(start))return;const [h,m]=start.split(':').map(Number),minutes=(h*60+m+(pattern==='16:8'?8:10)*60)%1440;document.getElementById('dietWindowEnd').value=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');}
 async function save(){
  const el=id=>document.getElementById(id),error=el('dietPlanError'),raw=el('dietCalories').value.trim(),cal=raw?Number(raw):null;
  if(raw&&(!Number.isInteger(cal)||cal<1||cal>20000)){error.textContent=t('Kalori hedefini geçerli bir sayı olarak gir.','Enter a valid calorie goal.');error.hidden=false;return;}
  const mode=el('dietMealMode').value;if(!['free','meals','window','weekly'].includes(mode))return;
  const mainRaw=el('dietMainMeals').value.trim(),snackRaw=el('dietSnacks').value.trim();
  if([mainRaw,snackRaw].some(v=>v!==''&&(!Number.isInteger(Number(v))||Number(v)<0||Number(v)>12))){error.textContent=t('Öğün sayısını 0 ile 12 arasında gir.','Enter meal counts from 0 to 12.');error.hidden=false;return;}
  const p=profile(),old=p.dietPlan||{};
  const value={...old,selected:[...document.querySelectorAll('#dietPlanBody input[name="dietChoice"]:checked')].map(x=>x.value).filter(x=>ids.has(x)),mealMode:mode,mainMeals:mainRaw===''?null:Number(mainRaw),snacks:snackRaw===''?null:Number(snackRaw),windowPattern:el('dietWindowPattern').value,windowStart:el('dietWindowStart').value,windowEnd:el('dietWindowEnd').value,weekdays:[...document.querySelectorAll('#dietPlanBody input[name="dietWeekday"]:checked')].map(x=>x.value),weeklyNote:el('dietWeeklyNote').value.trim(),note:el('dietPlanNote').value.trim()};
  const requested=value.selected.filter(id=>readyLists.has(id)),installed=FoodLists.installed(),missing=requested.filter(id=>!installed.includes(id));
  if(missing.length){const ok=await FoodLists.apply(missing);if(!ok){error.textContent=t('Yemek listesi yüklenemedi. İnternet bağlantısını kontrol edip tekrar dene.','The food list could not be loaded. Check your connection and try again.');error.hidden=false;return;}}
  const active=FoodLists.active();
  const nextActive=active.filter(id=>!readyLists.has(id)||requested.includes(id));
  try{localStorage.setItem('foodListActive',JSON.stringify([...new Set([...nextActive,...requested])]));}catch(e){error.textContent=t('Liste seçimi kaydedilemedi.','Could not save the list selection.');error.hidden=false;return;}
  const next={...p,dietPlan:value};if(cal!==null)next.calorieTarget=cal;else delete next.calorieTarget;
  if(p.clinicalWizard?.topics?.restrictions){const cw=p.clinicalWizard,answers={...(cw.topics.restrictions.answers||{})};if(cal!==null)answers.calorieTarget=cal;else delete answers.calorieTarget;next.clinicalWizard={...cw,topics:{...cw.topics,restrictions:{...cw.topics.restrictions,answers}}};}
  try{DataManager.saveProfile(next);}catch(e){try{localStorage.setItem('foodListActive',JSON.stringify(active));}catch(_){}error.textContent=t('Kaydedilemedi. Tekrar dene.','Could not save. Try again.');error.hidden=false;return false;}
  updateSummary();try{FoodLists.renderManager();FoodLibraryManager.renderGrid(document.getElementById('foodSearchInput')?.value||'');if(typeof updateHeaderStats==='function')updateHeaderStats();if(typeof renderList==='function')renderList();}catch(e){console.error('Diet plan refresh:',e);}el('dietPlanDialog').close();
  return true;
 }
 window.addEventListener('load',updateSummary);
 return {open,save,updateSummary,wizardOptions};
})();
window.DietPlan=DietPlan;
