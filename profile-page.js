/* Section-based profile; the original clinical topic schema remains the report source. */
(() => {
'use strict';
const clone = value => JSON.parse(JSON.stringify(value));
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const en = () => window.GLKOAITestLanguage?.currentLang === 'en';
const say = (tr, english) => en() ? english : tr;
const modules = [
 ['sleep','Uyku','Sleep','moon-stars','todaySleepRow','sleepTracker'],
 ['nutrition','Beslenme','Food','fork-knife','todayCaloriesRow','nutritionContainer'],
 ['water','Su','Water','drop','todayWaterRow',null],
 ['activity','Aktivite','Activity','person-simple-run','todayActivityRow','activityContainer'],
 ['body','Kilo/Bel','Weight/Waist','scales','todayBodyRow','bodyContainer'],
 ['glucose','Kan şekeri','Blood glucose','drop','todayGlucoseRow','glucoseContainer'],
 ['pressure','Tansiyon','Blood pressure','heartbeat','todayPressureRow','bpContainer'],
 ['symptom','Belirti','Symptoms','smiley-sad','todaySymptomsRow','statusContainer'],
 ['medication','Vitamin/İlaç','Vitamin/Medicine','pill','todayMedicationRow','medicationModule']
];
let profileAutosaveTimer=null, profileDraftBaseline=null, internalProfileSaveDepth=0;
let completionFields=[],completionSections=[];
let missingNavState={scope:null,lastWrap:null}, missingHighlightTimer=null;
let draft, changed, conditionChecks=[], productPainters=[], refreshSuggestions = () => {}, refreshSummary = () => {}, currentView = 'home';
function isActive(id, profile = DataManager.getProfile()) {
 const preference = profile.modulePreferences?.[id];
 if (typeof preference === 'boolean') return preference;
 if (id === 'sleep' && profile.clinicalWizard?.topics?.sleep?.answers?.track === 'no') return false;
 return true;
}
function reminderPaused(category, profile = DataManager.getProfile()) {
 return !!category && !isActive(category, profile) && profile.moduleReminderPause?.[category] === true;
}
function createDraft(profile) {
 const result = clone(profile);
 result.clinicalWizard ||= {version:3,topics:{}};
 const topics = result.clinicalWizard.topics ||= {};
 for(const topic of Object.values(topics))if(Array.isArray(topic?.entries))topic.entries=topic.entries.filter(rec=>!emptyRecord(rec));
 const b = (topics.basic ||= {}).answers ||= {};
 const fallback = {name:profile.name,birth:profile.birth,height:profile.height,weight:profile.weight,sex:({erkek:'male','kadın':'female',male:'male',female:'female',other:'other'})[profile.gender],workField:profile.workField,workFieldCustom:profile.workFieldCustom};
 Object.entries(fallback).forEach(([key,value])=>{if(b[key] === undefined && value !== undefined)b[key]=value;});
 const r = (topics.restrictions ||= {}).answers ||= {};
 ['waterTarget','calorieTarget','exerciseTarget'].forEach(key=>{if(r[key]===undefined && profile[key]!==undefined)r[key]=profile[key];});

 const daily=(topics.dailyActivity ||= {}).answers ||= {},sport=topics.sport?.answers||{};
 for(const key of ['injury','injuryDetail','frequency','duration'])if(daily[key]===undefined&&sport[key]!==undefined)daily[key]=sport[key];
 if(daily.activityLevel===undefined&&['sedentary','light','active','veryactive'].includes(profile.lifestyleType))daily.activityLevel=profile.lifestyleType;
 if(daily.catalogueIds===undefined){const map={walk:'walking',home:'detail_05011',homeExercise:'bodyweight',cycle:'pedal',strength:'strength',swim:'swim_free',run:'running'};daily.catalogueIds=[...new Set([...(daily.types||[]),...(sport.types||[])].map(key=>map[key]).filter(id=>window.ActivityCatalog?.[id]))];}
 result.modulePreferences = Object.fromEntries(modules.map(([id])=>[id,isActive(id,profile)]));
 result.moduleReminderPause ||= {};
 result.goalPreferences ||= {};
 for(const key of ['waterTarget','calorieTarget','exerciseTarget'])if(!result.goalPreferences[key])result.goalPreferences[key]='manual';
 return result;
}
// Merge only edited topics into the latest profile, keeping newer diaries and medicine edits.
function buildProfile(latest, model, edited) {
 const result=clone(latest), now=new Date().toISOString();
 result.clinicalWizard={...(latest.clinicalWizard||{}),version:3,topics:{...(latest.clinicalWizard?.topics||{})}};
 const topics=result.clinicalWizard.topics;
 for(const id of edited){ if(id==='preferences')continue; topics[id]={...clone(model.clinicalWizard.topics[id]),updatedAt:now,updatedLocalDate:new Date().toLocaleDateString('en-CA')}; }
 result.modulePreferences={...(latest.modulePreferences||{}),...model.modulePreferences};
 result.moduleReminderPause={...(latest.moduleReminderPause||{}),...model.moduleReminderPause};
 result.goalPreferences={...(latest.goalPreferences||{}),...model.goalPreferences};
 if(edited.has('basic')){
  const b=topics.basic.answers;
  const nowDate=new Date(),localToday=nowDate.getFullYear()+'-'+String(nowDate.getMonth()+1).padStart(2,'0')+'-'+String(nowDate.getDate()).padStart(2,'0');
  for(const key of ['name','birth','height','weight','workField','workFieldCustom']) {if(b[key]!==undefined)result[key]=['height','weight'].includes(key)&&b[key]!==''?Number(b[key]):b[key];}
  if(b.sex!==undefined)result.gender=({male:'erkek',female:'kadın',other:'other'})[b.sex]||b.sex;
  const weightChanged=b.weight!==undefined && b.weight!=='' && Number(b.weight)!==Number(latest.clinicalWizard?.topics?.basic?.answers?.weight ?? latest.weight);
  if(weightChanged){
   topics.basic.weightRecordedDate=localToday;
  }else if(b.weight!==undefined && b.weight!=='' && !topics.basic.weightRecordedDate){
   topics.basic.weightRecordedDate=model.clinicalWizard.topics.basic.weightRecordedDate || latest.clinicalWizard?.topics?.basic?.weightRecordedDate || localToday;
  }else if(Object.hasOwn(model.clinicalWizard.topics.basic,'weightRecordedDate')){
   topics.basic.weightRecordedDate=model.clinicalWizard.topics.basic.weightRecordedDate;
  }
 }
 if(edited.has('restrictions')){
  const r=topics.restrictions.answers;
  for(const key of ['waterTarget','calorieTarget','exerciseTarget'])if(r[key]!==undefined)result[key]=r[key]===''?'':Number(r[key]);

 }
 topics.sleep={...(topics.sleep||model.clinicalWizard.topics.sleep||{}),answers:{...(topics.sleep?.answers||model.clinicalWizard.topics.sleep?.answers||{}),track:result.modulePreferences.sleep?'yes':'no',recordTimes:result.modulePreferences.sleep?'yes':'no'}};
 if(edited.has('allergies')){const entries=topics.allergies.entries||[];if(entries.some(e=>String(e.answers?.name||'').trim()))topics.allergyIntro={...(topics.allergyIntro||{}),answers:{...(topics.allergyIntro?.answers||{}),hasAllergies:'yes'}};else if(topics.allergyIntro)topics.allergyIntro={...topics.allergyIntro,answers:{...(topics.allergyIntro.answers||{}),hasAllergies:''}};}
 if(edited.has('nutritionPreferences'))result.nutritionPreferences=clone(model.clinicalWizard.topics.nutritionPreferences?.answers||{});
 if(edited.has('dailyActivity')){
  const a=topics.dailyActivity?.answers||{};
  if(a.activityLevel)result.lifestyleType=a.activityLevel;
  if(topics.sport){topics.sport=clone(topics.sport);topics.sport.answers ||= {};for(const key of ['injury','injuryDetail'])if(a[key]!==undefined)topics.sport.answers[key]=a[key];}
  result.activityTypes={...(latest.activityTypes||{})};
  for(const custom of a.customActivities||[]){if(custom.name&&window.ActivityCatalog?.[custom.type])result.activityTypes['activity:'+normalizeActivity(custom.name)]=custom.type;}
  for(const id of a.catalogueIds||[]){const item=window.ActivityCatalog?.[id];if(item)result.activityTypes['activity:'+normalizeActivity(item.tr)]=id;}
 }
 const canonical=result.medications ||= [];for(const product of profileProducts(result)){if(product._profilePending||canonical.some(m=>normalizeActivity(m.name)===normalizeActivity(product.name)))continue;const copy={...product};delete copy._profilePending;delete copy._profileSource;canonical.push(copy);}
 return result;
}
function node(tag,text,parent,cls) {const x=document.createElement(tag);if(text)x.textContent=text;if(cls)x.className=cls;if(parent)parent.append(x);return x;}
function button(text,parent,action,cls='profile-action'){const x=node('button',text,parent,cls);x.type='button';x.addEventListener('click',action);return x;}
function answerText(value){return (Array.isArray(value)?value:[value]).filter(x=>x!==undefined&&x!==null&&x!=='').map(x=>profileChoiceLabel(x)).join(' · ');}
function trashButton(parent,label,action){const b=button('',parent,event=>{event.preventDefault?.();event.stopPropagation?.();action();},'profile-trash');b.setAttribute('aria-label',label);b.title=label;node('i',null,b,'ph-bold ph-trash');return b;}
const accordionGroups=new WeakMap();let accordionSequence=0;
function section(title,parent,open=false,id){
 let owner=parent;while(owner&&owner.tagName!=='DETAILS'&&owner.id!=='profilePageContent')owner=owner.parentElement;owner ||= parent;
 if(!accordionGroups.has(owner))accordionGroups.set(owner,'profile-accordion-'+(++accordionSequence));
 const d=node('details',null,parent,'profile-section');d.name=accordionGroups.get(owner);d.open=open;if(id)d.id='profile-'+id;
 d.addEventListener('toggle',()=>{
  if(!d.open)return;
  const rootEl=document.getElementById('profilePageContent');
  if(rootEl){for(const other of rootEl.querySelectorAll('details'))if(other!==d&&other.name===d.name&&other.open)other.open=false;}
  const bodyEl=d.querySelector(':scope > .profile-section-body');
  if(bodyEl)window.GLKTransition?.enter(bodyEl);
 });
 const fills={basic:'#343e44',settings:'#202629',health:'#2d363b',medicines:'#262e32',summary:'#131719'};
 const sectionIcons={
  basic:'ph-identification-card',
  health:'ph-heartbeat',
  medicines:'ph-pill',
  settings:'ph-sliders-horizontal',
  summary:'ph-clipboard-text',
  sleep:'ph-moon-stars',
  dailyActivity:'ph-person-simple-run',
  restrictions:'ph-stethoscope',
  nutritionPreferences:'ph-fork-knife',
  tracking:'ph-toggle-right',
  conditionsIntro:'ph-first-aid-kit',
  allergies:'ph-warning-circle',
  surgeries:'ph-bandaids',
  procedures:'ph-bandaids',
  family:'ph-users-three',
  habits:'ph-leaf',
  lifestyle:'ph-leaf',
  diabetes:'ph-drop',
  hypertension:'ph-heartbeat',
  heart:'ph-heart',
  thyroid:'ph-sparkle',
  kidney:'ph-shield-plus',
  liver:'ph-shield-plus',
  respiratory:'ph-wind',
  mental:'ph-brain',
  pregnancy:'ph-baby',
  tests:'ph-flask',
  labs:'ph-flask'
 };
 const key=(id||'').replace(/^topic-/,'');d.style.setProperty?.('--profile-accent','#b5cac4');if(fills[key])d.style.setProperty?.('--profile-card-fill',fills[key]);
 const summary=node('summary',null,d,'glk-orange-divider glk-orange-divider--summary');
 const titleEl=node('span',null,summary,'profile-section-title');
 const iconName=sectionIcons[key]||(id?'ph-folder-simple':'');
 if(iconName){const glyph=node('i',null,titleEl,'ph-fill '+iconName+' profile-section-icon');glyph.setAttribute('aria-hidden','true');}
 node('span',title,titleEl,'profile-section-label');
 const badge=node('span','',summary,'profile-completion-badge');badge.hidden=true;
 const triggerSectionMissing=event=>{
  if(badge.hidden||badge.classList.contains('profile-completion-done'))return;
  event.preventDefault();
  event.stopPropagation();
  jumpToNextMissingField(d);
 };
 badge.addEventListener('click',triggerSectionMissing);
 badge.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){triggerSectionMissing(event);}});
 completionSections.push({section:d,badge});return node('div',null,d,'profile-section-body');
}
function hasAnswer(value){
 if(Array.isArray(value))return value.some(hasAnswer);
 if(typeof value==='boolean'||typeof value==='number')return Number.isFinite(value)||typeof value==='boolean';
 if(typeof value!=='string')return false;
 const text=value.replace(/^custom:/,'').trim();return !!text&&!['unknown','later','__custom__'].includes(text);
}
function decorateQuestion(wrap,getValue,context='',dependent=false,counted=true){
 if(counted)completionFields.push({wrap,getValue,counted});
 wrap.classList.toggle('profile-question',true);wrap.classList.toggle('profile-followup',dependent);
 let hint;if(dependent)hint=node('small','',wrap,'profile-question-context');
 const tick=node('span','✓',wrap,'profile-answer-check');tick.setAttribute('role','img');tick.setAttribute('aria-label',say('Yanıt girildi','Answer entered'));
 const refresh=()=>{const answered=hasAnswer(getValue());tick.hidden=!answered;wrap.classList.toggle('profile-answer-filled',answered);if(hint)hint.textContent=(typeof context==='function'?context():context)+say(' · Devam sorusu',' · Follow-up');};
 conditionChecks.push(refresh);refresh();return refresh;
}
function mark(id){changed.add(id);document.getElementById('profilePageStatus').textContent=say('Kaydedilmemiş değişiklikler','Unsaved changes');refreshSuggestions();conditionChecks.forEach(fn=>fn());refreshSummary();refreshCompletion();if(profileAutosaveTimer)clearTimeout(profileAutosaveTimer);profileAutosaveTimer=setTimeout(()=>{if(changed?.size)save({auto:true});},1200);}

const normalizeActivity = value => String(value||'').trim().toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
function ageYears(birth,now=new Date()){

 if(!/^\d{4}-\d{2}-\d{2}$/.test(birth||''))return null;

 const [year,month,day]=birth.split('-').map(Number),date=new Date(year,month-1,day);

 if(date.getFullYear()!==year||date.getMonth()!==month-1||date.getDate()!==day||date>now)return null;

 const age=now.getFullYear()-year-(now.getMonth()<month-1||(now.getMonth()===month-1&&now.getDate()<day)?1:0);

 return age>=0&&age<=120?age:null;

}

function recommendations(){
 const item={value:null,code:'manual-only',reason:say('Hedefi kendin belirle. Uygulama sağlık bilgilerine göre hedef önermez.','Set your own goal. The app does not recommend goals from health information.'),method:say('İsteğe bağlı kişisel takip hedefi; tıbbi öneri değildir.','Optional personal tracking goal; not medical advice.')};
 return {water:{...item},calorie:{...item},activity:{...item}};
}
function showGoalInfo(item){
 let dialog=document.getElementById('profileGoalInfo');
 if(!dialog){dialog=node('dialog',null,document.body,'profile-goal-dialog');dialog.id='profileGoalInfo';}
 dialog.replaceChildren();node('h3',say('Hedef hakkında','About this target'),dialog,'glk-orange-divider glk-orange-divider--heading');node('p',item.reason,dialog);if(item.method)node('p',item.method,dialog);
 const a=node('a',say('Kaynağı incele','View source'),dialog);a.href=item.source;a.target='_blank';a.rel='noopener noreferrer';
 const actions=node('div',null,dialog,'glk-orange-divider-actions');button(say('Kapat','Close'),actions,()=>dialog.close(),'glk-orange-divider glk-orange-divider--corner-br');dialog.showModal();
}
const activityGroupEnglish={
 'Ev içi günlük hareket':'Daily movement at home',
 'Ev egzersizi ve kondisyon':'Home exercise and conditioning',
 'Genel hareket ve egzersiz':'General movement and exercise',
 'Spor dalları':'Sports',
 'Yüzme ve su sporları':'Swimming and water sports',
 'Kış sporları':'Winter sports',
 'Dans':'Dance'
};
function activityGroupLabel(group){return en()?(activityGroupEnglish[group]||group):group;}
function activityItemLabel(item){
 if(!item)return '';
 if(!en())return item.tr||item.en||'';
 if(item.id&&typeof window.ActivityEnergy?.localizedName==='function'){
  const localized=window.ActivityEnergy.localizedName(item.id);
  if(localized)return localized;
 }
 return item.en||item.tr||'';
}
function catalogueGroups(catalog=window.ActivityCatalog||{}){
 const groups=new Map();
 const order=['Ev içi günlük hareket','Ev egzersizi ve kondisyon','Genel hareket ve egzersiz','Spor dalları','Yüzme ve su sporları','Kış sporları','Dans'];
 for(const [id,item] of Object.entries(catalog)){
  if(id==='other')continue;
  const group=item.group||(['walking','pedal','bodyweight','yoga','pilates','stretching'].includes(id)?'Genel hareket ve egzersiz':'Spor dalları');
  if(!groups.has(group))groups.set(group,[]);groups.get(group).push({id,...item});
 }
 return [...groups].sort((a,b)=>order.indexOf(a[0])-order.indexOf(b[0]));
}
function activitySearch(native,id,placeholder,clearOnSelect=false){
 native.hidden=true;native.tabIndex=-1;native.setAttribute('aria-hidden','true');
 const host=node('div',null,native.parentElement,'profile-activity-search');const search=node('input',null,host);search.id=id;search.type='search';search.autocomplete='off';search.placeholder=placeholder;search.setAttribute('aria-label',placeholder);search.setAttribute('role','combobox');search.setAttribute('aria-autocomplete','list');search.setAttribute('aria-expanded','false');const list=node('div',null,host,'profile-activity-results');list.id=id+'-results';list.hidden=true;list.setAttribute('role','listbox');search.setAttribute('aria-controls',list.id);
 let addBtn=null;
 const fold=value=>String(value||'').toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i');
 const getMatches=()=>{const words=fold(search.value).split(/\s+/).filter(Boolean);return [...native.options].filter(o=>o.value&&!['__custom__','other'].includes(o.value)&&words.every(word=>fold(o.textContent+' '+(window.ActivityCatalog?.[o.value]?.en||'')+(o.value==='walking'?' yürüyüş yürüme yürümek walk':'')).includes(word)));};
 const syncAdd=(matches=getMatches())=>{if(!addBtn)return;const show=search.value.trim().length>0&&matches.length===0;addBtn.hidden=!show;host.classList.toggle('has-conditional-add',show);};
 const close=()=>{list.hidden=true;search.setAttribute('aria-expanded','false');syncAdd();};
 const paint=()=>{list.replaceChildren();const matches=getMatches();
  for(const option of matches){const item=button('',list,event=>{event.preventDefault?.();event.stopPropagation?.();native.value=option.value;(native.profileSearchChange||native.onchange)?.();search.value=clearOnSelect?'':option.textContent;close();},'profile-activity-result');item.setAttribute('role','option');item.setAttribute('aria-label',option.textContent);const icon=node('i',null,item);icon.className='ph-fill '+(window.ActivityCatalog?.[option.value]?.icon||'ph-plus');icon.setAttribute('aria-hidden','true');node('span',option.textContent,item);item.addEventListener('pointerdown',e=>e.preventDefault());}
  list.hidden=!matches.length;search.setAttribute('aria-expanded',String(matches.length>0));syncAdd(matches);};
 search._syncAdd=()=>syncAdd();
 search.bindConditionalAdd=btn=>{addBtn=btn;if(!btn)return;btn.hidden=true;btn.addEventListener('pointerdown',e=>e.preventDefault());syncAdd();};
 search.addEventListener('input',paint);search.addEventListener('focus',paint);search.addEventListener('click',paint);search.addEventListener('keydown',e=>{if(e.key==='Escape'){close();}else if(e.key==='ArrowDown'){e.preventDefault();if(list.hidden)paint();list.children[0]?.focus?.();}});host.addEventListener('focusout',e=>{if(!host.contains(e.relatedTarget))close();});return search;
}
function searchableChoice(select,id,onCustom){
 organizeSelect(select);
 const search=activitySearch(select,id+'-search',say('Ara veya ekle','Search or add'),true);
 const host=search.parentElement;host.className+=' profile-activity-search-with-add profile-searchable-choice';
 const label=[...select.parentElement.children].find(el=>el.tagName==='LABEL');if(label)search.setAttribute('aria-label',label.textContent);
 select.profileSearchChange=()=>select.dispatchEvent(new CustomEvent('change'));
 const close=()=>{search.value='';host.querySelector('.profile-activity-results').hidden=true;search.setAttribute('aria-expanded','false');search._syncAdd?.();};
 const add=button('+ '+say('Ekle','Add'),host,()=>{
  const name=search.value.trim();
  if(!name){if(onCustom.empty)onCustom.empty();else search.focus?.();return;}
  const fold=v=>String(v).toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i').trim();
  const match=[...select.options].find(o=>o.value&&!['__custom__','other'].includes(o.value)&&fold(o.textContent)===fold(name));
  if(match){select.value=match.value;select.profileSearchChange();}else onCustom(name);
  close();
 },'profile-activity-add');add.id=id+'-add';search.bindConditionalAdd(add);
 search.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const name=search.value.trim();if(!name)return;const fold=v=>String(v).toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i').trim();const exact=[...select.options].find(o=>o.value&&!['__custom__','other'].includes(o.value)&&fold(o.textContent)===fold(name));if(exact){select.value=exact.value;select.profileSearchChange();close();return;}if(!add.hidden)(add.click?add.click():add.dispatchEvent(new CustomEvent('click')));}});
 const selected=select.parentElement.querySelector('.profile-selected-choices');if(selected)select.parentElement.insertBefore(host,selected);
 return search;
}
function renderActivitySettings(parent,topics){
 const body=section(say('Günlük hareket ve egzersiz','Daily movement and exercise'),parent,false,'topic-dailyActivity');
 const t=(draft.clinicalWizard.topics.dailyActivity ||= {}),a=t.answers ||= {};
 const legacy={walk:'walking',home:'detail_05011',homeExercise:'bodyweight',cycle:'pedal',strength:'strength',swim:'swim_free',run:'running'};
 // Display old selections without replacing their original saved answers.
 const ids=()=>[...new Set([...(a.catalogueIds||[]),...(a.types||[]).map(x=>legacy[x]).filter(x=>window.ActivityCatalog?.[x])])];
 const hasActivities=()=>ids().length>0||(a.customActivities||[]).length>0;
 const selected=node('div',null,body,'profile-activity-selected');
 const paint=()=>{selected.replaceChildren();const chosen=ids();if(!hasActivities())node('p',say('Henüz aktivite seçilmedi.','No activities selected.'),selected,'profile-hint');chosen.forEach(id=>{
  const item=window.ActivityCatalog?.[id];if(!item)return;
  const displayLabel=activityItemLabel({id,...item});
  const row=node('div',null,selected,'profile-activity-row');const icon=node('i',null,row);icon.className='ph-fill '+item.icon;node('span',displayLabel,row);
  const remove=trashButton(row,say('Aktiviteyi sil: ','Delete activity: ')+displayLabel,()=>{a.catalogueIds=chosen.filter(x=>x!==id);a.types=(a.types||[]).filter(key=>legacy[key]!==id);mark('dailyActivity');paint();});remove.setAttribute('aria-label',say('Aktiviteyi kaldır: ','Remove activity: ')+displayLabel);
 });for(const custom of a.customActivities||[]){const row=node('div',null,selected,'profile-activity-row');node('span',custom.name,row);trashButton(row,say('Aktiviteyi sil: ','Delete activity: ')+custom.name,()=>{a.customActivities=a.customActivities.filter(x=>x!==custom);mark('dailyActivity');paint();});}};
 const select=node('select',null,body);select.id='profileActivitySelect';
 const empty=node('option',say('Aktivite seç','Choose activity'),select);empty.value='';
 const actCollator=new Intl.Collator(en()?'en':'tr',{sensitivity:'base',numeric:true});
 for(const [group,items] of catalogueGroups()){
  const optgroup=node('optgroup',null,select);optgroup.label=activityGroupLabel(group);
  for(const item of items.sort((a,b)=>actCollator.compare(activityItemLabel(a),activityItemLabel(b)))){const option=node('option',activityItemLabel(item),optgroup);option.value=item.id;}
 }
 select.onchange=()=>{if(!select.value)return;a.catalogueIds=[...new Set([...ids(),select.value])];mark('dailyActivity');select.value='';paint();};
 const activityInput=activitySearch(select,'profileActivitySearch',say('Aktivite ara','Search activities'),true),searchHost=activityInput.parentElement;searchHost.className+=' profile-activity-search-with-add';
 const add=button('+ '+say('Ekle','Add'),searchHost,()=>{const name=activityInput.value.trim();if(!name){activityInput.focus?.();return;}const entries=catalogueGroups().flatMap(([,rows])=>rows).sort((x,y)=>actCollator.compare(activityItemLabel(x),activityItemLabel(y)));const folded=normalizeActivity(name),similar=entries.find(x=>normalizeActivity(activityItemLabel(x))===folded||normalizeActivity(x.tr)===folded)||entries.find(x=>normalizeActivity(activityItemLabel(x)).startsWith(folded)||normalizeActivity(x.tr).startsWith(folded))||entries.find(x=>normalizeActivity(activityItemLabel(x)).includes(folded)||normalizeActivity(x.tr).includes(folded));window.ProfileInputs?.pick(entries.map(x=>({value:x.id,label:activityItemLabel(x)})),{title:say('Eklemeye çalıştığınız aktivitenin benzeri hangisi?','Which activity is similar to the one you are adding?'),selected:similar?.id||'walking',onDone:type=>{a.customActivities ||= [];const old=a.customActivities.find(x=>normalizeActivity(x.name)===normalizeActivity(name));if(old)old.type=type;else a.customActivities.push({name,type});mark('dailyActivity');paint();activityInput.value='';searchHost.querySelector('.profile-activity-results').hidden=true;activityInput.setAttribute('aria-expanded','false');activityInput._syncAdd?.();}});},'profile-activity-add');add.id='profileActivityAdd';activityInput.bindConditionalAdd(add);
 selected.remove();body.append(selected);
 paint();
 fields({id:'dailyActivity',questions:[{id:'activityLevel',tr:'Günlük hareket düzeyin',en:'Daily activity level',type:'single',options:[['sedentary','Çoğunlukla oturarak','Mostly seated'],['light','Hafif hareketli','Lightly active'],['active','Hareketli','Active'],['veryactive','Çok hareketli / yoğun antrenman','Very active / intensive training']]},...topics.find(t=>t.id==='dailyActivity').questions.filter(q=>!['types','frequency','duration'].includes(q.id)),...topics.find(t=>t.id==='dailyActivity').questions.filter(q=>['frequency','duration'].includes(q.id)).map(q=>({...q,when:()=>hasActivities()}))]},body);
 goalField('exerciseTarget',say('Günlük hareket hedefi (dk)','Daily activity target (min)'),body);
 // Keep existing sport follow-ups, without a second overlapping activity list.
 const sport=topics.find(t=>t.id==='sport');
 const questions=sport.questions.filter(q=>!['types','other','frequency','duration','injury','injuryDetail'].includes(q.id)).map(q=>({...q,when:ans=>q.id==='recovery'||((q.id==='recoveryDetail'||hasActivities())&&(!q.when||q.when({...ans,types:hasActivities()?['selected']:ans.types})))}));
 fields({...sport,questions},section(say('Spor ve toparlanma ayrıntıları','Sport and recovery details'),body));
}
 function attachUnitSwitcher(wrap,input,config){
  const preset=config?.preset==='volume'
   ? {primary:{key:'ml',tr:'ml',en:'ml'},secondary:{key:'liter',tr:'L',en:'L'},factor:1000,canonicalDecimals:0}
   : {primary:{key:'min',tr:'dk',en:'min'},secondary:{key:'hour',tr:'saat',en:'hr'},factor:60,canonicalDecimals:0};
  const getCanonical=config.getCanonical;
  const setCanonical=config.setCanonical;
  let unit=preset.primary.key;
  input.dataset.profileInputReady='1';
  input.dataset.unitSwitcher='1';
  input.dataset.unitPreset=config?.preset||'duration';
  input.type='text';
  input.inputMode='decimal';
  input.autocomplete='off';
  const primaryLabel=()=>say(preset.primary.tr,preset.primary.en);
  const secondaryLabel=()=>say(preset.secondary.tr,preset.secondary.en);
  const formatVal=(canonicalVal,targetUnit)=>{
   if(canonicalVal===''||canonicalVal===null||canonicalVal===undefined)return '';
   const n=Number(String(canonicalVal).replace(',','.'));
   if(!Number.isFinite(n)||n<=0)return '';
   if(targetUnit===preset.secondary.key){
    const converted=Math.round((n/preset.factor)*100)/100;
    return String(converted);
   }
   return String(Math.round(n*10)/10);
  };
  const topBar=node('div',null,null,'unit-switcher-bar');
  topBar.setAttribute('role','group');
  topBar.setAttribute('aria-label',say('Birim seçici','Unit selector'));
  const btnPrimary=button(primaryLabel(),topBar,()=>switchUnit(preset.primary.key),'unit-switcher-btn is-active');
  const btnSecondary=button(secondaryLabel(),topBar,()=>switchUnit(preset.secondary.key),'unit-switcher-btn');
  const inputRow=node('div',null,null,'unit-input-shell');
  const suffixBtn=button(primaryLabel(),null,()=>switchUnit(unit===preset.primary.key?preset.secondary.key:preset.primary.key),'unit-input-suffix');
  suffixBtn.title=say(`Birimi değiştir (${primaryLabel()} / ${secondaryLabel()})`,`Switch unit (${primaryLabel()} / ${secondaryLabel()})`);
  suffixBtn.setAttribute('aria-label',say('Birimi değiştir','Switch unit'));
  const canonicalNote=node('small','',null,'unit-canonical-note');
  const syncNote=()=>{
   const cur=Number(String(getCanonical()??'').replace(',','.'));
   if(unit===preset.secondary.key&&Number.isFinite(cur)&&cur>0){
    canonicalNote.textContent=say(`Standart kayıt: ${Math.round(cur)} ${primaryLabel()}`,`Standard value: ${Math.round(cur)} ${primaryLabel()}`);
    canonicalNote.hidden=false;
   }else{canonicalNote.hidden=true;}
  };
  const switchUnit=nextUnit=>{
   if(nextUnit===unit)return;
   unit=nextUnit;
   btnPrimary.classList.toggle('is-active',unit===preset.primary.key);
   btnSecondary.classList.toggle('is-active',unit===preset.secondary.key);
   suffixBtn.textContent=unit===preset.primary.key?primaryLabel():secondaryLabel();
   input.value=formatVal(getCanonical(),unit);
   syncNote();
  };
  const parentEl=input.parentElement;
  if(parentEl){
   parentEl.insertBefore(topBar,input);
   parentEl.insertBefore(inputRow,input);
   inputRow.append(input,suffixBtn);
   inputRow.after(canonicalNote);
  }
  input.value=formatVal(getCanonical(),unit);
  syncNote();
  input.oninput=()=>{
   const raw=String(input.value||'').trim().replace(',','.');
   if(raw===''){setCanonical('');syncNote();return;}
   const parsed=Number(raw);
   if(!Number.isFinite(parsed)||parsed<=0){setCanonical('');syncNote();return;}
   const canonical=unit===preset.secondary.key?Math.round(parsed*preset.factor):Math.round(parsed);
   setCanonical(String(canonical));
   syncNote();
  };
  return {switchUnit,getUnit:()=>unit};
 }
 function attachDurationUnitSwitcher(wrap,input,getMinutes,setMinutes){
  return attachUnitSwitcher(wrap,input,{preset:'duration',getCanonical:getMinutes,setCanonical:setMinutes});
 }
 function attachVolumeUnitSwitcher(wrap,input,getMl,setMl){
  return attachUnitSwitcher(wrap,input,{preset:'volume',getCanonical:getMl,setCanonical:setMl});
 }
 function goalField(key,title,parent){
  const wrap=node('div',null,parent,'profile-field profile-goal-field');const label=node('label',title,wrap);label.htmlFor='pf-restrictions-main-'+key;
  const input=node('input',null,wrap);input.id=label.htmlFor;input.type='number';input.min='1';input.step='any';input.inputMode='decimal';
  const r=(draft.clinicalWizard.topics.restrictions ||= {}).answers ||= {};decorateQuestion(wrap,()=>r[key],'',false,false);
  input.value=r[key]??'';
  const hint=node('small',null,wrap,'profile-hint');hint.id='profile-goal-hint-'+key;
  hint.hidden=true;
  if(key==='exerciseTarget'){
   attachDurationUnitSwitcher(wrap,input,()=>r[key],mins=>{r[key]=mins;draft.goalPreferences[key]='manual';mark('restrictions');});
  }else if(key==='waterTarget'){
   attachVolumeUnitSwitcher(wrap,input,()=>r[key],ml=>{r[key]=ml;draft.goalPreferences[key]='manual';mark('restrictions');});
  }else{
   input.oninput=()=>{r[key]=input.value;draft.goalPreferences[key]='manual';mark('restrictions');};
  }
 }
 function renderGoalSettings(parent,topics){
  const body=section(say('Tedavi ve Doktor Özel Önerileri','Treatment and Doctor’s Specific Recommendations'),parent,false,'topic-restrictions');body.parentElement.hidden=!draft.modulePreferences.water&&!draft.modulePreferences.nutrition;
  const restriction=topics.find(t=>t.id==='restrictions');
  if(draft.modulePreferences.water){fields({...restriction,questions:restriction.questions.filter(q=>['fluidPlan','fluidType','fluidAmount','fluidScope'].includes(q.id))},body);goalField('waterTarget',say('Kişisel su takip hedefi (ml / L)','Personal water tracking goal (ml / L)'),body);}
  if(draft.modulePreferences.nutrition)goalField('calorieTarget',say('Kişisel kalori takip hedefi (kcal)','Personal calorie tracking goal (kcal)'),body);
  refreshSuggestions=()=>{};
 }
 function renderConditions(parent,topics){
  const intro=topics.find(t=>t.id==='conditionsIntro'),group=topics.find(t=>t.id==='conditions');
  const body=section(say('Kronik hastalıklar','Chronic conditions'),parent,false,'topic-conditionsIntro');fields(intro,body);
  const sectionEl=body.parentElement;
  const continuation=node('div',null,body,'profile-condition-continuation');
  const a=()=>draft.clinicalWizard.topics.conditionsIntro?.answers||{};
  const existing=new Set(group.children.filter(t=>{const data=draft.clinicalWizard.topics[t.id]||{},values=data.answers||{};return (data.entries||[]).some(rec=>!emptyRecord(rec))||['current','past'].includes(values.status)||Object.keys(values).some(k=>k!=='status'&&hasAnswer(values[k]));}).map(t=>t.id));
  const select=node('select',null,continuation);select.setAttribute('aria-label',say('Hastalık seç','Choose condition'));
  const blank=node('option',say('Hastalık ara','Search conditions'),select);blank.value='';group.children.filter(t=>t.id!=='otherCondition').forEach(t=>{const o=node('option',en()?t.label.en:t.label.tr,select);o.value=t.id;});organizeSelect(select);
  const search=activitySearch(select,'profileConditionSearch',say('Hastalık ara','Search conditions'),true),host=search.parentElement;host.className+=' profile-activity-search-with-add';
  const entries=node('div',null,continuation,'profile-condition-entries');
  const finishSearch=()=>{search.value='';const res=host.querySelector('.profile-activity-results');if(res)res.hidden=true;search.setAttribute('aria-expanded','false');search._syncAdd?.();};
  const sync=()=>{
   const val=a().hasChronic;
   const isYes=val==='yes';
   const isNo=val==='no';
   host.hidden=!isYes;
   continuation.hidden=isNo||(!isYes&&existing.size===0);
   if(!isYes)finishSearch();
   refreshSuggestions();
   refreshCompletion();
  };
  const focusParentHeading=()=>{
   const summaryEl=sectionEl?.querySelector(':scope > summary');
   if(summaryEl)summaryEl.scrollIntoView({block:'start',behavior:'smooth'});
   setTimeout(()=>{try{search.focus({preventScroll:true});}catch(_){}},180);
  };
  const decorate=(card,title,onRemove,saved=true)=>{
   card.classList.toggle('is-saved-record',!!saved);
   const head=card.children[0];head.className+=' profile-condition-heading';
   const name=head.querySelector('.profile-section-title');
   if(name){
    const lbl=name.querySelector('.profile-section-label');
    if(lbl)lbl.textContent=title;else name.textContent=title;
    name.title=title;
   }
   let savedTag=head.querySelector('.profile-saved-pill');
   if(saved&&!savedTag){savedTag=node('span',say('Kayıtlı','Saved'),head,'profile-saved-pill');}
   trashButton(head,say('Hastalığı kaldır: ','Remove condition: ')+title,onRemove);
  };
  const attachSaveAction=(card,box,topicId)=>{
   const actions=node('div',null,box,'profile-detail-save-row');
   button(say('Kaydet','Save'),actions,()=>{
    mark(topicId);
    save({auto:true});
    card.classList.add('is-saved-record');
    card.open=false;
    focusParentHeading();
   },'profile-detail-save-btn');
  };
  const paint=(openTargetKey=null)=>{
   entries.replaceChildren();
   for(const id of existing){
    const topic=group.children.find(t=>t.id===id);if(!topic)continue;
    if(id==='otherCondition'){
     const data=draft.clinicalWizard.topics.otherCondition||{},records=data.entries?.length?data.entries:[{id:'legacy-condition',answers:data.answers||{}}];
     for(const rec of records){
      const title=rec.answers?.name||say('Diğer sağlık durumu','Other health condition');
      const shouldOpen=openTargetKey==='other:'+rec.id;
      const box=section(title,entries,shouldOpen);
      const card=box.parentElement;card.id='profile-entry-otherCondition-'+rec.id;
      const isFilled=hasAnswer(rec.answers?.name)||hasAnswer(rec.answers?.status);
      decorate(card,title,()=>{if(data.entries){data.entries=data.entries.filter(r=>r!==rec);if(!data.entries.length)existing.delete(id);}else{data.answers={};existing.delete(id);}mark(id);paint();sync();},isFilled);
      fields({...topic,questions:[{id:'name',tr:'Hastalık adı',en:'Condition name',type:'text'},...topic.questions]},box,rec);
      attachSaveAction(card,box,'otherCondition');
      organizeLists(box);
      box.addEventListener('profile-answer-changed',()=>{const name=card.children[0].querySelector('.profile-section-label')||card.children[0].querySelector('.profile-section-title');if(name){const next=rec.answers.name||title;name.textContent=next;name.title=next;}});
      if(shouldOpen){window.GLKTransition?.enter(box);setTimeout(()=>{card.scrollIntoView({block:'nearest',behavior:'smooth'});box.querySelector('input,select')?.focus?.();},60);}
     }
    }else{
     topicSection(topic,entries);
     const card=entries.lastElementChild;
     const box=card.querySelector(':scope > .profile-section-body');
     const ans=draft.clinicalWizard.topics[id]?.answers||{};
     const isFilled=['current','past'].includes(ans.status)||Object.keys(ans).some(k=>k!=='status'&&hasAnswer(ans[k]));
     decorate(card,en()?topic.label.en:topic.label.tr,()=>{draft.clinicalWizard.topics[id]={answers:{}};existing.delete(id);mark(id);paint();sync();},isFilled);
     if(box)attachSaveAction(card,box,id);
     if(openTargetKey===id){
      card.open=true;
      if(box)window.GLKTransition?.enter(box);
      setTimeout(()=>{card.scrollIntoView({block:'nearest',behavior:'smooth'});box?.querySelector('input,select')?.focus?.();},60);
     }
    }
   }
  };
  select.onchange=()=>{
   const id=select.value;if(!id)return;
   existing.add(id);
   const topic=draft.clinicalWizard.topics[id] ||= {};topic.answers ||= {};
   if(!topic.answers.status||topic.answers.status==='no')topic.answers.status='current';
   mark(id);
   paint(id);
   select.value='';
   sync();
  };
  const add=button('+ '+say('Ekle','Add'),host,()=>{
   const name=search.value.trim();if(!name){search.focus?.();return;}
   const match=group.children.find(t=>t.id!=='otherCondition'&&[t.label.tr,t.label.en].some(v=>normalizeActivity(v)===normalizeActivity(name)));
   if(match){select.value=match.id;select.onchange();finishSearch();return;}
   const data=draft.clinicalWizard.topics.otherCondition ||= {};data.entries ||= [];
   if(data.answers&&Object.keys(data.answers).some(k=>hasAnswer(data.answers[k]))){data.entries.push({id:'legacy-condition',answers:clone(data.answers)});delete data.answers;}
   let targetRec=data.entries.find(rec=>normalizeActivity(rec.answers?.name)===normalizeActivity(name));
   if(!targetRec){targetRec={id:'condition-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),answers:{name,status:'current'}};data.entries.push(targetRec);}
   existing.add('otherCondition');mark('otherCondition');paint('other:'+targetRec.id);sync();finishSearch();
  },'profile-activity-add');add.id='profileConditionAdd';search.bindConditionalAdd(add);
  body.addEventListener('profile-answer-changed',sync);paint();sync();
 }



function profileProducts(profile){
 const result=(profile.medications||[]).filter(m=>m?.name).map(m=>({...m}));
 const add=(name,extra)=>{name=String(name||'').trim();if(!name||result.some(m=>normalizeActivity(m.name)===normalizeActivity(name)))return;result.push({name,...extra});};
 for(const rec of profile.clinicalWizard?.topics?.medications?.entries||[]){const a=rec.answers||{};add(a.name,{wizardSourceId:rec.id,strengthText:a.strength||'',intakeAmount:a.dose||'',frequency:a.frequency||'',time:a.time||'',productKind:a.kind||'medicine',displayAreas:a.displayAreas||[],_profilePending:a.status!=='yes',_profileSource:'medications'});}
 for(const [topic,key] of [['diabetes','treatmentNames'],['hypertension','medicineName']]){const a=profile.clinicalWizard?.topics?.[topic]?.answers||{};add(a[key],{_profilePending:true,_profileSource:topic,relatedTopics:[topic],displayAreas:[topic==='diabetes'?'glucose':'pressure']});}
 return result;
}
function refreshProducts(){for(const paint of productPainters)paint();refreshSummary();}
function productSaved(product,topic){
 if(draft&&topic){const a=(draft.clinicalWizard.topics[topic] ||= {}).answers ||= {};const id=product.wizardSourceId||product.name;a.linkedMeds=[...new Set([...(Array.isArray(a.linkedMeds)?a.linkedMeds:[]),id])];mark(topic);}
 refreshProducts();
}
const fieldLists={
 'sport.recoveryDetail':['Kas ağrısı','Süregelen yorgunluk','Uyku sonrası dinlenememe','Egzersiz sonrası toparlanmanın uzaması','Uyku düzeni nedeniyle dinlenememe','Stres / yoğun günlük yaşam'],
 'sport.goals':['Belirli bir hedefim yok','Düzenli hareket alışkanlığı','Dayanıklılık','Kuvvet','Esneklik / denge','Günlük yaşamda daha rahat hareket','Spor performansı','Uzmanla belirlenen rehabilitasyon hedefi'],
 'dailyActivity.injuryDetail':['Diz ağrısı / kısıtlılığı','Kalça ağrısı / kısıtlılığı','Bel / sırt ağrısı','Omuz / kol kısıtlılığı','Ayak / ayak bileği sorunu','Ameliyat sonrası hareket kısıtlılığı'],
 'history.description':['Apandisit ameliyatı','Safra kesesi ameliyatı','Fıtık ameliyatı','Mide / bağırsak ameliyatı','Obezite cerrahisi','Tiroid ameliyatı','Kalp bypass ameliyatı','Kalp kapağı ameliyatı','Anjiyo / stent','Diz protezi','Kalça protezi','Omurga / bel fıtığı ameliyatı','Kırık ameliyatı','Menisküs ameliyatı','Omuz ameliyatı','Katarakt ameliyatı','Retina ameliyatı','Bademcik ameliyatı','Burun / sinüs ameliyatı','Böbrek taşı işlemi','Prostat ameliyatı','Meme ameliyatı','Rahim ameliyatı','Yumurtalık ameliyatı','Sezaryen','Organ nakli','Hastanede tedavi','Yoğun bakım tedavisi','Kaza / yaralanma'],
 'history.effect':['Devam eden etki yok','Ağrı','Hareket kısıtlılığı','Uyuşma / güç kaybı','Protez / implant','Takip veya rehabilitasyon sürüyor'],
 'history.implants':['İmplant yok','Kalça protezi','Diz protezi','Omuz protezi','Eklem protezi','Plak','Vida','Çivi / rod','Omurga implantı','Kalp pili','ICD','Kalp kapağı protezi','Koroner stent','Damar stenti / greft','Fıtık yaması','Koklear implant','Göz içi lens','Diş implantı','Meme implantı','Nörostimülatör'],
 'allergies.name':['Süt','Yumurta','Yer fıstığı','Fındık','Ceviz','Badem','Susam','Buğday','Soya','Balık','Kabuklu deniz ürünleri','Arı / böcek sokması','Polen','Ev tozu / akar','Hayvan tüyü','Küf','Lateks','Nikel / metal','Penisilin grubu','Başka antibiyotik','Ağrı kesici','Kontrast madde'],
 'allergies.reaction':['Kaşıntı','Döküntü','Kurdeşen','Şişlik','Burun akıntısı / hapşırma','Gözlerde sulanma','Bulantı / kusma','Karın ağrısı / ishal','Nefes darlığı','Daha önce tanımlanan ağır reaksiyon'],
 'family.relative':['Anne','Baba','Kız kardeş','Erkek kardeş','Kız çocuğu','Erkek çocuğu','Anneanne','Babaanne','Anne tarafından dede','Baba tarafından dede','Teyze','Hala','Dayı','Amca'],
 'family.condition':['Diyabet','Yüksek tansiyon','Kalp hastalığı','İnme','Böbrek hastalığı','Tiroid hastalığı','Kanser','Astım / alerji','Kemik erimesi','Demans'],
 'tests.name':['Açlık kan şekeri','Tokluk kan şekeri','HbA1c','Hemogram','Ferritin','B12 vitamini','D vitamini','TSH','Serbest T4','Kreatinin / eGFR','Üre','Sodyum','Potasyum','ALT','AST','Total kolesterol','LDL kolesterol','HDL kolesterol','Trigliserid','İdrar tahlili','İdrarda albümin / kreatinin','EKG','Ekokardiyografi','Göz kontrolü','Ayak kontrolü','Kemik yoğunluğu'],
 'devices.name':['Tansiyon ölçer','Kan şekeri ölçer','Sürekli glukoz sensörü','İnsülin pompası','Kalp pili','Kalp kapağı','Koroner stent','Kalça protezi','Diz protezi','Plak / vida','İşitme cihazı','CPAP / BiPAP','Ortez'],
 'vaccines.name':['Grip','COVID-19','Tetanoz / difteri','Hepatit A','Hepatit B','Pnömokok','Zona','HPV','Kızamık / kızamıkçık / kabakulak','Suçiçeği','Menenjit'],
 'nutritionPreferences.preferences':['Özel beslenme tercihim yok','Akdeniz tipi beslenme','DASH','Vejetaryen','Vegan','Glutensiz','Laktozsuz','Düşük tuzlu','Uzman tarafından hazırlanmış plan'],
 'nutritionPreferences.avoid':['Kaçındığım yiyecek yok','İlave şeker','Çok tuzlu yiyecekler','Kızartmalar','Süt ürünleri','Gluten içeren yiyecekler','Kabuklu yemişler','İşlenmiş et','Alkol','Konserve','Paketli','Hazır']
};

const profileChoiceEnglish={
 "Kas ağrısı": "Muscle soreness",
 "Süregelen yorgunluk": "Persistent fatigue",
 "Uyku sonrası dinlenememe": "Not feeling rested after sleep",
 "Egzersiz sonrası toparlanmanın uzaması": "Prolonged recovery after exercise",
 "Uyku düzeni nedeniyle dinlenememe": "Difficulty resting due to sleep schedule",
 "Stres / yoğun günlük yaşam": "Stress / busy daily life",
 "Belirli bir hedefim yok": "No specific goal",
 "Düzenli hareket alışkanlığı": "Regular movement habit",
 "Dayanıklılık": "Endurance",
 "Kuvvet": "Strength",
 "Esneklik / denge": "Flexibility / balance",
 "Günlük yaşamda daha rahat hareket": "Moving more comfortably in daily life",
 "Spor performansı": "Sports performance",
 "Uzmanla belirlenen rehabilitasyon hedefi": "Clinician-guided rehabilitation goal",
 "Diz ağrısı / kısıtlılığı": "Knee pain / limited movement",
 "Kalça ağrısı / kısıtlılığı": "Hip pain / limited movement",
 "Bel / sırt ağrısı": "Lower back / back pain",
 "Omuz / kol kısıtlılığı": "Shoulder / arm limitation",
 "Ayak / ayak bileği sorunu": "Foot / ankle problem",
 "Ameliyat sonrası hareket kısıtlılığı": "Limited movement after surgery",
 "Apandisit ameliyatı": "Appendix surgery",
 "Safra kesesi ameliyatı": "Gallbladder surgery",
 "Fıtık ameliyatı": "Hernia surgery",
 "Mide / bağırsak ameliyatı": "Stomach / bowel surgery",
 "Obezite cerrahisi": "Bariatric surgery",
 "Tiroid ameliyatı": "Thyroid surgery",
 "Kalp bypass ameliyatı": "Heart bypass surgery",
 "Kalp kapağı ameliyatı": "Heart valve surgery",
 "Anjiyo / stent": "Angiography / stent",
 "Diz protezi": "Knee replacement",
 "Kalça protezi": "Hip replacement",
 "Omurga / bel fıtığı ameliyatı": "Spine / herniated disc surgery",
 "Kırık ameliyatı": "Fracture surgery",
 "Menisküs ameliyatı": "Meniscus surgery",
 "Omuz ameliyatı": "Shoulder surgery",
 "Katarakt ameliyatı": "Cataract surgery",
 "Retina ameliyatı": "Retinal surgery",
 "Bademcik ameliyatı": "Tonsil surgery",
 "Burun / sinüs ameliyatı": "Nose / sinus surgery",
 "Böbrek taşı işlemi": "Kidney stone procedure",
 "Prostat ameliyatı": "Prostate surgery",
 "Meme ameliyatı": "Breast surgery",
 "Rahim ameliyatı": "Uterine surgery",
 "Yumurtalık ameliyatı": "Ovarian surgery",
 "Sezaryen": "Caesarean section",
 "Organ nakli": "Organ transplant",
 "Hastanede tedavi": "Hospital treatment",
 "Yoğun bakım tedavisi": "Intensive care treatment",
 "Kaza / yaralanma": "Accident / injury",
 "Devam eden etki yok": "No ongoing effects",
 "Ağrı": "Pain",
 "Hareket kısıtlılığı": "Limited movement",
 "Uyuşma / güç kaybı": "Numbness / loss of strength",
 "Protez / implant": "Prosthesis / implant",
 "Takip veya rehabilitasyon sürüyor": "Follow-up or rehabilitation ongoing",
 "İmplant yok": "No implants",
 "Omuz protezi": "Shoulder replacement",
 "Eklem protezi": "Joint replacement",
 "Plak": "Plate",
 "Vida": "Screw",
 "Çivi / rod": "Nail / rod",
 "Omurga implantı": "Spinal implant",
 "Kalp pili": "Pacemaker",
 "ICD": "ICD",
 "Kalp kapağı protezi": "Prosthetic heart valve",
 "Koroner stent": "Coronary stent",
 "Damar stenti / greft": "Vascular stent / graft",
 "Fıtık yaması": "Hernia mesh",
 "Koklear implant": "Cochlear implant",
 "Göz içi lens": "Intraocular lens",
 "Diş implantı": "Dental implant",
 "Meme implantı": "Breast implant",
 "Nörostimülatör": "Neurostimulator",
 "Süt": "Milk",
 "Yumurta": "Egg",
 "Yer fıstığı": "Peanut",
 "Fındık": "Hazelnut",
 "Ceviz": "Walnut",
 "Badem": "Almond",
 "Susam": "Sesame",
 "Buğday": "Wheat",
 "Soya": "Soy",
 "Balık": "Fish",
 "Kabuklu deniz ürünleri": "Shellfish",
 "Arı / böcek sokması": "Bee / insect sting",
 "Polen": "Pollen",
 "Ev tozu / akar": "House dust / mites",
 "Hayvan tüyü": "Animal dander",
 "Küf": "Mould",
 "Lateks": "Latex",
 "Nikel / metal": "Nickel / metal",
 "Penisilin grubu": "Penicillin antibiotics",
 "Başka antibiyotik": "Other antibiotic",
 "Ağrı kesici": "Painkiller",
 "Kontrast madde": "Contrast agent",
 "Kaşıntı": "Itching",
 "Döküntü": "Rash",
 "Kurdeşen": "Hives",
 "Şişlik": "Swelling",
 "Burun akıntısı / hapşırma": "Runny nose / sneezing",
 "Gözlerde sulanma": "Watery eyes",
 "Bulantı / kusma": "Nausea / vomiting",
 "Karın ağrısı / ishal": "Abdominal pain / diarrhoea",
 "Nefes darlığı": "Shortness of breath",
 "Daha önce tanımlanan ağır reaksiyon": "Previously identified severe reaction",
 "Anne": "Mother",
 "Baba": "Father",
 "Kız kardeş": "Sister",
 "Erkek kardeş": "Brother",
 "Kız çocuğu": "Daughter",
 "Erkek çocuğu": "Son",
 "Anneanne": "Maternal grandmother",
 "Babaanne": "Paternal grandmother",
 "Anne tarafından dede": "Maternal grandfather",
 "Baba tarafından dede": "Paternal grandfather",
 "Teyze": "Maternal aunt",
 "Hala": "Paternal aunt",
 "Dayı": "Maternal uncle",
 "Amca": "Paternal uncle",
 "Diyabet": "Diabetes",
 "Yüksek tansiyon": "High blood pressure",
 "Kalp hastalığı": "Heart disease",
 "İnme": "Stroke",
 "Böbrek hastalığı": "Kidney disease",
 "Tiroid hastalığı": "Thyroid disease",
 "Kanser": "Cancer",
 "Astım / alerji": "Asthma / allergy",
 "Kemik erimesi": "Osteoporosis",
 "Demans": "Dementia",
 "Açlık kan şekeri": "Fasting blood glucose",
 "Tokluk kan şekeri": "Post-meal blood glucose",
 "HbA1c": "HbA1c",
 "Hemogram": "Complete blood count",
 "Ferritin": "Ferritin",
 "B12 vitamini": "Vitamin B12",
 "D vitamini": "Vitamin D",
 "TSH": "TSH",
 "Serbest T4": "Free T4",
 "Kreatinin / eGFR": "Creatinine / eGFR",
 "Üre": "Urea",
 "Sodyum": "Sodium",
 "Potasyum": "Potassium",
 "ALT": "ALT",
 "AST": "AST",
 "Total kolesterol": "Total cholesterol",
 "LDL kolesterol": "LDL cholesterol",
 "HDL kolesterol": "HDL cholesterol",
 "Trigliserid": "Triglycerides",
 "İdrar tahlili": "Urinalysis",
 "İdrarda albümin / kreatinin": "Urine albumin / creatinine",
 "EKG": "ECG",
 "Ekokardiyografi": "Echocardiography",
 "Göz kontrolü": "Eye examination",
 "Ayak kontrolü": "Foot examination",
 "Kemik yoğunluğu": "Bone density",
 "Tansiyon ölçer": "Blood pressure monitor",
 "Kan şekeri ölçer": "Blood glucose meter",
 "Sürekli glukoz sensörü": "Continuous glucose sensor",
 "İnsülin pompası": "Insulin pump",
 "Kalp kapağı": "Heart valve",
 "Plak / vida": "Plate / screw",
 "İşitme cihazı": "Hearing aid",
 "CPAP / BiPAP": "CPAP / BiPAP",
 "Ortez": "Orthosis",
 "Grip": "Influenza",
 "COVID-19": "COVID-19",
 "Tetanoz / difteri": "Tetanus / diphtheria",
 "Hepatit A": "Hepatitis A",
 "Hepatit B": "Hepatitis B",
 "Pnömokok": "Pneumococcal",
 "Zona": "Shingles",
 "HPV": "HPV",
 "Kızamık / kızamıkçık / kabakulak": "Measles / rubella / mumps",
 "Suçiçeği": "Chickenpox",
 "Menenjit": "Meningococcal",
 "Özel beslenme tercihim yok": "No special dietary preference",
 "Akdeniz tipi beslenme": "Mediterranean diet",
 "DASH": "DASH",
 "Vejetaryen": "Vegetarian",
 "Vegan": "Vegan",
 "Glutensiz": "Gluten-free",
 "Laktozsuz": "Lactose-free",
 "Düşük tuzlu": "Low salt",
 "Uzman tarafından hazırlanmış plan": "Clinician-prepared plan",
 "Kaçındığım yiyecek yok": "No foods avoided",
 "İlave şeker": "Added sugar",
 "Çok tuzlu yiyecekler": "Very salty foods",
 "Kızartmalar": "Fried foods",
 "Süt ürünleri": "Dairy products",
 "Gluten içeren yiyecekler": "Foods containing gluten",
 "Kabuklu yemişler": "Nuts",
 "İşlenmiş et": "Processed meat",
 "Konserve": "Canned",
 "Paketli": "Packaged",
 "Hazır": "Ready-made",
 "Alkol": "Alcohol"
};
const legacyCuisineMap={
 'Türkiye':'Türk Mutfağı','Türkiye mutfağı':'Türk Mutfağı','Türkiye Mutfağı':'Türk Mutfağı',
 'Birleşik Krallık':'İngiliz Mutfağı','Birleşik Krallık mutfağı':'İngiliz Mutfağı','Birleşik Krallık Mutfağı':'İngiliz Mutfağı',
 'Almanya':'Alman Mutfağı','Almanya mutfağı':'Alman Mutfağı','Almanya Mutfağı':'Alman Mutfağı',
 'Fransa':'Fransız Mutfağı','Fransa mutfağı':'Fransız Mutfağı','Fransa Mutfağı':'Fransız Mutfağı',
 'İtalya':'İtalyan Mutfağı','İtalya mutfağı':'İtalyan Mutfağı','İtalya Mutfağı':'İtalyan Mutfağı',
 'Hindistan':'Hint Mutfağı','Hindistan mutfağı':'Hint Mutfağı','Hindistan Mutfağı':'Hint Mutfağı',
 'Meksika':'Meksika Mutfağı','Meksika mutfağı':'Meksika Mutfağı',
 'Japonya':'Japon Mutfağı','Japonya mutfağı':'Japon Mutfağı','Japonya Mutfağı':'Japon Mutfağı',
 'Çin':'Çin Mutfağı','Çin mutfağı':'Çin Mutfağı',
 'Tayland':'Tayland Mutfağı','Tayland mutfağı':'Tayland Mutfağı'
};
function profileChoiceLabel(value){
 const raw0=String(value??'');if(raw0.startsWith('custom:'))return raw0.slice(7);
 const raw=legacyCuisineMap[raw0]||raw0;
 if(!en())return raw;
 if(profileChoiceEnglish[raw])return profileChoiceEnglish[raw];
 if(typeof FoodLists!=='undefined'){
  for(const c of FoodLists.allCatalogs()){
   const key=c.group==='country'?c.tr:c.id==='mediterranean'?'Akdeniz tipi beslenme':c.tr;
   if(raw===key||raw0===c.tr)return c.group==='country'?c.en:c.id==='mediterranean'?'Mediterranean diet':c.en;
  }
 }
 return raw;
}
function profileReportValue(value){return String(value).split(/( · |, )/).map(profileChoiceLabel).join('');}
function organizeSelect(select){
 if(select.id==='pf-basic-main-sex'||select.id==='pf-basic-main-workField')return;
 const selected=select.value,collator=new Intl.Collator(en()?'en':'tr',{sensitivity:'base',numeric:true});
 const children=[...select.children];
 const blanks=children.filter(x=>x.tagName==='OPTION'&&x.value==='');for(const blank of blanks){blank.hidden=true;blank.disabled=true;}
 const own=children.filter(x=>x.tagName==='OPTION'&&(x.value==='__custom__'||/kendim ekleyeyim|add my own/i.test(x.textContent||'')));
 const remaining=children.filter(x=>!blanks.includes(x)&&!own.includes(x));
 for(const group of remaining.filter(x=>x.tagName==='OPTGROUP'))group.replaceChildren(...[...group.children].sort((a,b)=>collator.compare(a.textContent,b.textContent)));
 remaining.sort((a,b)=>collator.compare(a.label||a.textContent,b.label||b.textContent));
 select.replaceChildren(...blanks,...own,...remaining);select.value=selected;
}
function organizeLists(root){for(const select of root.querySelectorAll('select'))organizeSelect(select);}
function recordName(topic,record){if(topic.id==='family')return profileChoiceLabel(familyPerson(record));const a=record.answers||{};return [a.name,a.description,a.condition].map(answerText).find(Boolean)||'';}
function hasAnyAnswerValue(v){if(Array.isArray(v))return v.some(hasAnyAnswerValue);if(v&&typeof v==='object')return Object.values(v).some(hasAnyAnswerValue);return v!==undefined&&v!==null&&String(v).trim()!=='';}
function emptyRecord(record){return !Object.values(record.answers||{}).some(hasAnyAnswerValue);}

function textChoice(q,topic,wrap,a,id,update){
 let values=fieldLists[topic.id+'.'+q.id];if(!values)return false;
 if(topic.id==='nutritionPreferences'&&q.id==='preferences'&&typeof FoodLists!=='undefined'){
  const catalogs=FoodLists.allCatalogs();
  values=[...new Set([...catalogs.map(c=>c.group==='country'?c.tr:c.id==='mediterranean'?'Akdeniz tipi beslenme':c.tr),...values])];
  if(Array.isArray(a[q.id]))a[q.id]=a[q.id].map(v=>legacyCuisineMap[v]||v);
 }
 if(topic.id+'.'+q.id!=='tests.name'){const choices={...a,[q.id]:Array.isArray(a[q.id])?[...a[q.id]]:a[q.id]?[a[q.id]]:[]};multiDropdown({...q,options:values.map(v=>[v,v,profileChoiceLabel(v)]),exclusiveValues:['Devam eden etki yok','İmplant yok','Belirli bir hedefim yok','Özel beslenme tercihim yok','Kaçındığım yiyecek yok']},wrap,choices,id,value=>{choices[q.id]=value;update(value);});return true;}
 if(topic.id+'.'+q.id==='tests.name'){
  const customNames=window.AppStore?.getCustomLabNames?.()||[];
  values=[...new Set([...values,...customNames])];
 }
 const select=node('select',null,wrap);select.id=id;
 const blank=node('option',say('Seç','Select'),select);blank.value='';
 for(const value of values){const option=node('option',profileChoiceLabel(value),select);option.value=value;}
 const custom=node('option',say('Kendim ekleyeyim','Add my own'),select);custom.value='__custom__';
 const input=node('input',null,wrap,'profile-custom-input');input.id=id+'-custom';input.type='text';input.setAttribute('aria-label',say('Kendi kaydın','Your entry'));
 const own=a[q.id]&&!values.includes(a[q.id]);select.value=own?'__custom__':a[q.id]||'';input.value=own?a[q.id]:'';input.hidden=!own;
 select.addEventListener('change',()=>{const own=select.value==='__custom__';input.hidden=!own;if(!own)update(select.value);else{update(input.value);input.focus?.();}});input.addEventListener('input',()=>update(input.value));
 const selected=node('div',null,wrap,'profile-selected-choices');
 const paint=()=>{selected.replaceChildren();if(!a[q.id])return;const row=node('div',null,selected,'profile-choice-row');node('span',profileChoiceLabel(a[q.id]),row);trashButton(row,say('Kaldır','Remove'),()=>{update('');input.value='';select.value='';paint();});};
 select.addEventListener('change',()=>{if(select.value!=='__custom__')paint();});
 searchableChoice(select,id,name=>{
  const savedName=topic.id+'.'+q.id==='tests.name'?persistCustomLabNameIfNeeded(name,'profilePage'):name;
  input.hidden=true;select.value='';update(savedName);paint();
 });input.hidden=true;paint();return true;
}
function multiDropdown(q,wrap,a,id,update){
 const select=node('select',null,wrap);select.id=id;const blank=node('option',say('Seçenek ekle','Add a choice'),select);blank.value='';
 const isExclusive=value=>['none',...(q.exclusiveValues||[])].includes(value);
 const options=(q.options||[]).filter(o=>!['unknown','later'].includes(o[0]));for(const o of options){const x=node('option',o[en()?2:1],select);x.value=o[0];}
 const custom=node('option',say('Kendim ekleyeyim','Add my own'),select);custom.value='__custom__';
 const customRow=node('div',null,wrap,'profile-custom-choice-entry');customRow.hidden=true;
 const customInput=node('input',null,customRow,'profile-custom-input');customInput.id=id+'-custom';customInput.hidden=true;customInput.setAttribute('aria-label',say('Kendi seçeneğin','Your choice'));
 const add=button(say('Ekle','Add'),customRow,()=>{const value=customInput.value.trim();if(!value)return;update([...new Set([...(a[q.id]||[]).filter(v=>!isExclusive(v)),'custom:'+value])]);customInput.value='';customInput.hidden=true;add.hidden=true;customRow.hidden=true;paint();});add.hidden=true;
 const selected=node('div',null,wrap,'profile-selected-choices');
 const paint=()=>{selected.replaceChildren();for(const value of Array.isArray(a[q.id])?a[q.id]:[]){const option=options.find(o=>o[0]===value);const title=option?option[en()?2:1]:String(value).replace(/^custom:/,'');const row=node('div',null,selected,'profile-choice-row');const name=node('span',title,row);name.title=title;const remove=trashButton(row,say('Seçimi sil: ','Delete choice: ')+title,()=>{update(a[q.id].filter(x=>x!==value));paint();});remove.setAttribute('aria-label',say('Kaldır: ','Remove: ')+title);}};
 const hideCustom=()=>{customInput.hidden=true;add.hidden=true;customRow.hidden=true;};
 select.addEventListener('profile-choice-open',hideCustom);
 select.addEventListener('change',()=>{hideCustom();if(select.value==='__custom__'){if(q.onCustom){q.onCustom();select.value='';return;}customInput.hidden=false;add.hidden=false;customRow.hidden=false;customInput.focus?.();select.value='';return;}if(!select.value)return;const value=select.value;update(isExclusive(value)?[value]:[...new Set([...(a[q.id]||[]).filter(v=>!isExclusive(v)&&!['unknown','later'].includes(v)),value])]);select.value='';paint();});
 const customChoice=name=>{if(q.onCustom){q.onCustom(name);return;}const existing=Array.isArray(a[q.id])?a[q.id]:[];const duplicate=existing.some(v=>String(v).replace(/^custom:/,'').toLocaleLowerCase('tr')===name.toLocaleLowerCase('tr'));if(!duplicate)update([...existing.filter(v=>!isExclusive(v)),'custom:'+name]);paint();};
 if(q.onCustom)customChoice.empty=()=>q.onCustom();
 searchableChoice(select,id,customChoice);paint();
}

function topicName(topic){const label=topic.label||window.ClinicalProfileWizard.topics.find(t=>t.id===topic.id)?.label;return say(label?.tr||'Bu bölüm',label?.en||'This section');}
function optionalProfileQuestion(q){
 const label=(q.tr+' '+q.en).toLocaleLowerCase('tr');
 return q.optional===true||['note','notes','details','sexNote','recoveryDetail','reasonDetail','injuryDetail'].includes(q.id)||/isteğe bağlı|istersen|ister misin|eklemek istedi|biliniyorsa|varsa|if you wish|optional|if known/.test(label);
}
function fields(topic,parent,record){
 const container=node('div',null,parent,'profile-fields');
 const a=record ? record.answers : ((draft.clinicalWizard.topics[topic.id] ||= {}).answers ||= {});
 const conditions=[];
 for(const q of topic.questions||[]){
  if(q.hiddenInput)continue;
  if(topic.id==='sleep'&&['track','recordTimes'].includes(q.id))continue;
  if(topic.id==='restrictions'){
   const relevant={waterTarget:'water',calorieTarget:'nutrition',exerciseTarget:'activity',glucoseGoal:'glucose'}[q.id];
   if(relevant&&!draft.modulePreferences[relevant])continue;
  }
  const wrap=node('div',null,container,'profile-field');
  const isExtensibleSingle=q.type==='single'&&!['sex','status','track','recordTimes','fluidPlan','glucoseGoal','calorieContext'].includes(q.id)&&!(q.options||[]).some(o=>o[0]==='yes')&&(q.options||[]).length>2;
  const readQuestionVal=()=>isExtensibleSingle&&a[q.id]==='other'?(a[q.id+'Custom']||''):a[q.id];
  decorateQuestion(wrap,readQuestionVal,()=>record?recordName(topic,record)||topicName(topic):topicName(topic),!!q.when,!optionalProfileQuestion(q)&&(()=>!record||!emptyRecord(record)));
  const check=()=>{wrap.hidden=!!q.when&&!q.when(topic.id==='sleep'?{...a,track:'yes'}:a);};conditions.push(check);conditionChecks.push(check);
  const basicLabels={name:['Ad Soyad','Full name'],birth:['Doğum tarihi','Date of birth'],sex:['Cinsiyet','Sex'],workField:['Çalışma alanınız','Work area'],height:['Boy (cm)','Height (cm)'],weight:['Kilo (kg)','Weight (kg)'],sexNote:['Açıklama','Note']};
  const shortLabel=topic.id==='basic'?basicLabels[q.id]:['medications','supplementProducts'].includes(topic.id)?({strength:['Güç / Gramaj','Strength'],dose:['Kullanım miktarı','Intake amount']})[q.id]:null;
  const label=node('label',shortLabel?say(...shortLabel):en()?q.en:q.tr,wrap);
  const id='pf-'+topic.id+'-'+(record?.id||'main')+'-'+q.id;
  label.htmlFor=id;
  if(topic.id==='nutritionPreferences'&&q.id==='avoid'){const badge=node('span',null,label,'food-avoid-badge profile-avoid-legend');badge.setAttribute('aria-label',say('Kaçınma rozeti','Avoidance badge'));node('i',null,badge,'ph-fill ph-prohibit');}
  const update=value=>{a[q.id]=value;if(topic.id==='basic'&&q.id==='weight'&&String(value??'').trim()!==''){const nowDate=new Date();draft.clinicalWizard.topics.basic.weightRecordedDate=nowDate.getFullYear()+'-'+String(nowDate.getMonth()+1).padStart(2,'0')+'-'+String(nowDate.getDate()).padStart(2,'0');}mark(topic.id);conditions.forEach(fn=>fn());parent.dispatchEvent(new CustomEvent('profile-answer-changed',{bubbles:true,detail:{topic:topic.id,question:q.id}}));};
  if(q.type==='medLink'){
   const paint=()=>{wrap.querySelector('.profile-linked-products')?.remove();const list=node('div',null,wrap,'profile-linked-products');list.id=id;list.setAttribute('role','group');list.setAttribute('aria-label',label.textContent);
    const meds=profileProducts(DataManager.getProfile());
    if(!Array.isArray(a[q.id]))a[q.id]=meds.filter(m=>draft.clinicalWizard.topics.medications?.entries?.some(r=>r.id===m.wizardSourceId&&r.links?.includes(topic.id))||m.relatedTopics?.includes(topic.id)).map(m=>m.wizardSourceId||m.name);
    if(!meds.length)node('p',say('Henüz ürün eklenmedi.','No products added yet.'),list,'profile-hint');
    multiDropdown({...q,options:[['none',say('Yok / Kullanmıyorum','None / I do not use any'),say('Yok / Kullanmıyorum','None / I do not use any')],...meds.map(m=>[m.wizardSourceId||m.name,m.name,m.name])],onCustom:name=>{window.MedicationEditor?.open(null,{topic:topic.id,initialName:name||''});}},list,a,id+'-select',update);
   };
   productPainters.push(()=>{paint();organizeLists(wrap);});paint();
  }else if(q.type==='multi'){
   multiDropdown(q,wrap,a,id,update);
  }else{
   if(q.type==='text'&&textChoice(q,topic,wrap,a,id,update))continue;
   const input=node(q.type==='single'?'select':'input',null,wrap);input.id=id;input.setAttribute('aria-label',label.textContent);
   if(q.type==='single'){
    const blank=node('option',say('Seç','Select'),input);blank.value='';
    (q.options||[]).filter(o=>!['unknown','later'].includes(o[0])).forEach(o=>{const x=node('option',o[en()?2:1],input);x.value=o[0];});
    const extensible=!['sex','status','track','recordTimes','fluidPlan','glucoseGoal','calorieContext'].includes(q.id)&&!q.options.some(o=>o[0]==='yes')&&q.options.length>2;
    if(extensible&&!q.options.some(o=>o[0]==='other')){const option=node('option',say('Kendim ekleyeyim','Add my own'),input);option.value='other';}
    if(extensible){
     const option=[...input.options].find(x=>x.value==='other');if(option)option.textContent=say('Kendim ekleyeyim','Add my own');
     const selected=node('div',null,wrap,'profile-selected-choices');
     const paint=()=>{selected.replaceChildren();const value=a[q.id];if(!value)return;const title=value==='other'?a[q.id+'Custom']:[...input.options].find(o=>o.value===value)?.textContent||value;if(!title)return;const row=node('div',null,selected,'profile-choice-row');node('span',title,row);trashButton(row,say('Kaldır','Remove'),()=>{a[q.id+'Custom']='';input.value='';update('');paint();});};
     input.addEventListener('change',()=>{if(input.value!=='other')a[q.id+'Custom']='';a[q.id]=input.value;paint();});
     searchableChoice(input,id,name=>{a[q.id+'Custom']=name;input.value='other';update('other');paint();});
     wrap.insertBefore(input.parentElement===wrap?wrap.querySelector('.profile-searchable-choice'):input.parentElement,selected);paint();
    }
    // Existing unanswered/unknown records remain intact until explicitly changed.
    if(a[q.id] && ![...input.options].some(o=>o.value===a[q.id])){const old=node('option',say('Seçilmedi','Unselected'),input);old.value=a[q.id];}
   }else {input.type=['text','date','number','time'].includes(q.type)?q.type:'text';if(q.type==='number'){input.min='0';input.step='any';input.inputMode='decimal';}if(q.type==='date'&&['onset','when','date'].includes(q.id)){input.dataset.profileDateHistory='1';if(a[q.id]&&!/^\d{4}-\d{2}-\d{2}$/.test(String(a[q.id])))input.dataset.profileInitialValue=String(a[q.id]);}}
   input.value=a[q.id]??'';
   if((topic.id==='dailyActivity'||topic.id==='sport')&&q.id==='duration'){
    attachDurationUnitSwitcher(wrap,input,()=>a[q.id],mins=>update(mins));
   }else if((topic.id==='restrictions'||topic.id==='kidney')&&q.id==='fluidAmount'){
    attachVolumeUnitSwitcher(wrap,input,()=>a[q.id],ml=>update(ml));
   }else{
    input.addEventListener(q.type==='single'?'change':'input',()=>update(input.value));
   }
  }
 }
 conditions.forEach(fn=>fn());
 if(topic.id==='basic'){
  const waistWrap=node('div',null,container,'profile-field');const waistTitle=node('label',say('Bel çevresi (cm)','Waist circumference (cm)'),waistWrap);waistTitle.htmlFor='pf-basic-main-waist';decorateQuestion(waistWrap,()=>a.waist,'',false,false);
  const waist=node('input',null,waistWrap);waist.id='pf-basic-main-waist';waist.type='number';waist.min='1';waist.step='any';waist.inputMode='decimal';waist.value=a.waist??'';
  waist.addEventListener('input',()=>{a.waist=waist.value;mark('basic');});
  const fatWrap=node('div',null,container,'profile-field');node('span',say('Tahmini yağ oranı · RFM','Estimated body fat · RFM'),fatWrap,'profile-field-label');const fat=node('output',null,fatWrap);fat.id='pf-basic-main-fat-estimate';
  const refreshFat=()=>{const result=window.BodyTracker?.estimateFat(a.waist,draft);fat.textContent=result?.value>0?'≈ '+result.value.toLocaleString(en()?'en-GB':'tr-TR')+' %':'—';};conditionChecks.push(refreshFat);refreshFat();
  if(a.weight&&!draft.clinicalWizard.topics.basic.weightRecordedDate&&!a.weightDate){
   const nowDate=new Date();
   draft.clinicalWizard.topics.basic.weightRecordedDate=nowDate.getFullYear()+'-'+String(nowDate.getMonth()+1).padStart(2,'0')+'-'+String(nowDate.getDate()).padStart(2,'0');
  }
 }
}

function familyPerson(record){const value=record.answers?.relative;const raw=Array.isArray(value)?value.length===1?value[0]:'':value;return String(raw||'').replace(/^custom:/,'');}
function renderFamily(topic,parent){
 const body=section(say('Aile öyküsü','Family history'),parent,false,'topic-family');
 const list=node('div',null,body,'profile-family-list');
 const family=()=>draft.clinicalWizard.topics.family ||= {};
 const records=()=>family().entries ||= [];
 const personPicker=(parent,onChoose)=>{
  const wrap=node('div',null,parent,'profile-person-picker');const label=node('label',say('Aile bireyi seç','Choose family member'),wrap);
  const select=node('select',null,wrap);select.setAttribute('aria-label',label.textContent);
  const blank=node('option',say('Aile bireyi seç','Choose family member'),select);blank.value='';
  const own=node('option',say('Kendim ekleyeyim','Add my own'),select);own.value='__custom__';
  for(const name of fieldLists['family.relative']){const option=node('option',profileChoiceLabel(name),select);option.value=name;}
  const entry=node('div',null,wrap,'profile-custom-choice-entry');entry.hidden=true;
  const custom=node('input',null,entry,'profile-custom-input');custom.hidden=true;custom.setAttribute('aria-label',say('Aile bireyinin adı / yakınlığı','Family member name or relationship'));custom.placeholder=say('Ad / Yakınlık','Name / Relationship');
  const add=button(say('Ekle','Add'),entry,()=>{const name=custom.value.trim();if(!name)return;onChoose(name);custom.value='';custom.hidden=true;add.hidden=true;entry.hidden=true;select.value='';});add.hidden=true;
  const hideCustom=()=>{entry.hidden=true;custom.hidden=true;add.hidden=true;};select.addEventListener('profile-choice-open',hideCustom);select.addEventListener('change',()=>{hideCustom();if(select.value==='__custom__'){entry.hidden=false;custom.hidden=false;add.hidden=false;custom.focus?.();return;}if(select.value){onChoose(select.value);select.value='';}});organizeSelect(select);select.id='profile-family-person-'+(++accordionSequence);searchableChoice(select,select.id,name=>onChoose(name));return wrap;
 };
 const openRecord=id=>{const el=document.getElementById('profile-entry-family-'+id);if(el){el.open=true;el.scrollIntoView({block:'start',behavior:'smooth'});}};
 const paint=()=>{
  list.replaceChildren();if(!records().length)node('p',say('Henüz aile bireyi eklenmedi.','No family members added yet.'),list,'profile-hint');
  for(const rec of records()){
   rec.answers ||= {};const person=profileChoiceLabel(familyPerson(rec));
   const labelText=person||say('Aile bireyini netleştir','Clarify family member');
   const box=section(labelText,list,false);const card=box.parentElement;card.id='profile-entry-family-'+rec.id;
   const heading=card.children[0];heading.className='profile-record-heading glk-orange-divider glk-orange-divider--summary';
   const titleSpan=heading.querySelector('.profile-section-title');if(titleSpan){titleSpan.classList.add('profile-record-title');titleSpan.title=labelText;}
   trashButton(heading,say('Aile bireyini sil: ','Delete family member: ')+labelText,()=>{UIEnhancer.showConfirm(say('“'+labelText+'” aile öyküsü kartı kaldırılsın mı?','Remove family history card for “'+labelText+'”?'),()=>{family().entries=records().filter(r=>r.id!==rec.id);mark('family');paint();},say('Aile öyküsünü kaldır','Remove family history'),say('Kaldır','Remove'));});
   if(!person){
    node('p',say('Önceki kayıtta birden fazla yakın seçilmiş: ','Multiple relatives were selected in this earlier record: ')+answerText(rec.answers.relative),box,'profile-hint');
    node('p',say('Durumları kime ait olduğu bilinmeden Anne ve Baba kartlarına kopyalamıyoruz. Bu kaydın hangi kişiye ait olduğunu seç.','Conditions will not be copied to multiple people without knowing who they apply to. Choose the person this record belongs to.'),box,'profile-hint');
    if(hasAnswer(rec.answers.condition))node('p',say('Önceki durumlar: ','Previously entered conditions: ')+answerText(rec.answers.condition),box,'profile-hint');
    personPicker(box,name=>{rec.previousRelatives ||= Array.isArray(rec.answers.relative)?[...rec.answers.relative]:rec.answers.relative;rec.answers.relative=name;mark('family');paint();openRecord(rec.id);});continue;
   }
   node('p',say('Aşağıdaki bilgiler yalnızca ','The information below applies only to ')+person+say(' için geçerlidir.','.'),box,'profile-family-owner');
   const condContainer=node('div',null,box,'profile-fields');
   const condWrap=node('div',null,condContainer,'profile-field profile-family-conditions-field');
   const condId='pf-family-'+rec.id+'-condition';
   decorateQuestion(condWrap,()=>rec.answers.condition,()=>person,false,()=>!emptyRecord(rec));
   const condLabel=node('label',say(person+' için sağlık durumları','Health conditions for '+person),condWrap);
   condLabel.htmlFor=condId+'-search';
   const condValues=fieldLists['family.condition']||[];
   const condSelect=node('select',null,condWrap);condSelect.id=condId;condSelect.setAttribute('aria-label',condLabel.textContent);
   const condBlank=node('option',say('Durum seç','Choose condition'),condSelect);condBlank.value='';
   for(const val of condValues){const optEl=node('option',profileChoiceLabel(val),condSelect);optEl.value=val;}
   const condOwn=node('option',say('Kendim ekleyeyim','Add my own'),condSelect);condOwn.value='__custom__';
   const condListEl=node('div',null,condWrap,'profile-family-conditions');
   const condArray=()=>Array.isArray(rec.answers.condition)?rec.answers.condition:(rec.answers.condition?[rec.answers.condition]:[]);
   let activeCondKey='';
   const ensureDetails=key=>{rec.answers.conditionDetails ||= {};return rec.answers.conditionDetails[key] ||= {age:'',note:''};};
   const pruneEmptyDetail=key=>{
    const d=rec.answers.conditionDetails?.[key];
    if(d&&!String(d.age||'').trim()&&!String(d.note||'').trim())delete rec.answers.conditionDetails[key];
    if(rec.answers.conditionDetails&&!Object.keys(rec.answers.conditionDetails).length)delete rec.answers.conditionDetails;
   };
   const detailPreviewText=key=>{
    const d=rec.answers.conditionDetails?.[key];
    const parts=[d?.age?say('Tanı: ','Dx: ')+String(d.age).trim():'',d?.note?String(d.note).trim():''].filter(Boolean);
    return parts.length?parts.join(' · '):say('Detay eklemek için dokun','Tap to add details');
   };
   const paintConditions=()=>{
    condListEl.replaceChildren();
    const items=condArray();
    if(!items.length){
     node('p',say('Henüz sağlık durumu eklenmedi. Yukarıdan seçip ekleyebilirsin.','No health conditions added yet. Search or add one above.'),condListEl,'profile-hint profile-family-cond-empty');
     return;
    }
    const groupName='profile-family-cond-acc-'+rec.id;
    for(const condKey of items){
     const titleText=profileChoiceLabel(condKey);
     const cardEl=node('details',null,condListEl,'profile-family-condition-card');
     cardEl.name=groupName;
     cardEl.dataset.conditionKey=condKey;
     cardEl.open=(condKey===activeCondKey);
     cardEl.addEventListener('toggle',()=>{
      if(cardEl.open){
       activeCondKey=condKey;
       for(const sib of condListEl.querySelectorAll('details.profile-family-condition-card'))if(sib!==cardEl&&sib.open)sib.open=false;
      }else if(activeCondKey===condKey){activeCondKey='';}
     });
     const headEl=node('summary',null,cardEl,'profile-family-condition-head');
     const mainInfo=node('div',null,headEl,'profile-family-condition-main');
     const nameEl=node('span',titleText,mainInfo,'profile-family-condition-name');nameEl.title=titleText;
     const metaEl=node('small',detailPreviewText(condKey),mainInfo,'profile-family-condition-meta');
     const hasDetail=!!(rec.answers.conditionDetails?.[condKey]&&(String(rec.answers.conditionDetails[condKey].age||'').trim()||String(rec.answers.conditionDetails[condKey].note||'').trim()));
     metaEl.classList.toggle('is-filled',hasDetail);
     const controlsEl=node('div',null,headEl,'profile-family-condition-controls');
     const caretEl=node('i',null,controlsEl,'ph-bold ph-caret-down profile-family-condition-caret');caretEl.setAttribute('aria-hidden','true');
     const delBtn=trashButton(controlsEl,say('Sağlık durumunu sil: ','Delete condition: ')+titleText,()=>{
      rec.answers.condition=condArray().filter(x=>x!==condKey);
      if(rec.answers.conditionDetails&&Object.hasOwn(rec.answers.conditionDetails,condKey)){
       delete rec.answers.conditionDetails[condKey];
       if(!Object.keys(rec.answers.conditionDetails).length)delete rec.answers.conditionDetails;
      }
      if(activeCondKey===condKey)activeCondKey='';
      mark('family');paintConditions();
     });
     delBtn.setAttribute('aria-label',say('Sağlık durumunu kaldır: ','Remove condition: ')+titleText);
     const bodyEl=node('div',null,cardEl,'profile-family-condition-body');
     const curDetail=rec.answers.conditionDetails?.[condKey]||{age:'',note:''};
     const syncDetail=()=>{
      const nextText=detailPreviewText(condKey);
      metaEl.textContent=nextText;
      const filled=!!(rec.answers.conditionDetails?.[condKey]&&(String(rec.answers.conditionDetails[condKey].age||'').trim()||String(rec.answers.conditionDetails[condKey].note||'').trim()));
      metaEl.classList.toggle('is-filled',filled);
      mark('family');
     };
     const ageRow=node('div',null,bodyEl,'profile-family-detail-row');
     const ageId=condId+'-'+items.indexOf(condKey)+'-age';
     const ageLbl=node('label',say('Tanı yaşı / yılı','Age or year at diagnosis'),ageRow,'profile-family-detail-label');ageLbl.htmlFor=ageId;
     const ageInp=node('input',null,ageRow,'profile-family-detail-input');
     ageInp.id=ageId;ageInp.type='text';ageInp.maxLength=80;
     ageInp.placeholder=say('Örn: 52 yaş veya 2018','e.g. age 52 or 2018');
     ageInp.setAttribute('aria-label',titleText+' · '+ageLbl.textContent);
     ageInp.value=curDetail.age||'';
     ageInp.addEventListener('input',()=>{const d=ensureDetails(condKey);d.age=ageInp.value;pruneEmptyDetail(condKey);syncDetail();});
     const noteRow=node('div',null,bodyEl,'profile-family-detail-row');
     const noteId=condId+'-'+items.indexOf(condKey)+'-note';
     const noteLbl=node('label',say('Ek bilgi','Additional details'),noteRow,'profile-family-detail-label');noteLbl.htmlFor=noteId;
     const noteInp=node('input',null,noteRow,'profile-family-detail-input');
     noteInp.id=noteId;noteInp.type='text';noteInp.maxLength=240;
     noteInp.placeholder=say('Örn: Tip, tedavi veya ek not','e.g. type, treatment or note');
     noteInp.setAttribute('aria-label',titleText+' · '+noteLbl.textContent);
     noteInp.value=curDetail.note||'';
     noteInp.addEventListener('input',()=>{const d=ensureDetails(condKey);d.note=noteInp.value;pruneEmptyDetail(condKey);syncDetail();});
    }
   };
   const addCondition=rawVal=>{
    const val=String(rawVal||'').trim();if(!val)return;
    const current=condArray();
    const isPreset=condValues.includes(val);
    const key=isPreset?val:(val.startsWith('custom:')?val:'custom:'+val);
    const normKey=normalizeActivity(profileChoiceLabel(key));
    const existingKey=current.find(x=>normalizeActivity(profileChoiceLabel(x))===normKey);
    if(existingKey){
     activeCondKey=existingKey;
     paintConditions();
    }else{
     rec.answers.condition=[...current,key];
     activeCondKey=key;
     mark('family');
     paintConditions();
    }
    const opened=condListEl.querySelector(`details.profile-family-condition-card[data-condition-key="${CSS.escape(activeCondKey)}"]`);
    if(opened){opened.open=true;opened.scrollIntoView({block:'nearest',behavior:'smooth'});opened.querySelector('.profile-family-detail-input')?.focus?.();}
   };
   condSelect.addEventListener('change',()=>{if(!condSelect.value||condSelect.value==='__custom__')return;const chosen=condSelect.value;condSelect.value='';addCondition(chosen);});
   searchableChoice(condSelect,condId,name=>addCondition(name));
   const searchHost=condWrap.querySelector('.profile-searchable-choice');
   if(searchHost)condWrap.insertBefore(searchHost,condListEl);
   paintConditions();
   if(hasAnswer(rec.answers.age)){
    const legacyWrap=node('div',null,condContainer,'profile-field');
    decorateQuestion(legacyWrap,()=>rec.answers.age,()=>person,false,false);
    const legacyLbl=node('label',say('Önceki genel tanı yaşı / ek bilgi','Previous general diagnosis age / details'),legacyWrap);
    const legacyId='pf-family-'+rec.id+'-legacy-age';legacyLbl.htmlFor=legacyId;
    const legacyInp=node('input',null,legacyWrap);legacyInp.id=legacyId;legacyInp.type='text';legacyInp.value=rec.answers.age||'';
    legacyInp.setAttribute('aria-label',legacyLbl.textContent);
    legacyInp.addEventListener('input',()=>{rec.answers.age=legacyInp.value;mark('family');});
   }
   organizeLists(box);
  }
 };
 paint();
 const pickerHost=node('div',null,body);pickerHost.hidden=true;
 const picker=personPicker(pickerHost,name=>{
  let rec=records().find(r=>normalizeActivity(familyPerson(r))===normalizeActivity(name));
  if(!rec){rec={id:'family-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),answers:{relative:name,condition:[]}};records().push(rec);mark('family');paint();}
  pickerHost.hidden=true;openRecord(rec.id);
 });
 button(say('+ Birey ekle','+ Add member'),body,()=>{pickerHost.hidden=false;picker.scrollIntoView({block:'nearest',behavior:'smooth'});});
}

function openAttachmentLightbox(attachment){
 if(!attachment?.blob)return;
 let dialog=document.getElementById('labAttachmentViewerDialog');
 if(!dialog){
  dialog=node('dialog',null,document.body,'lab-viewer-dialog');
  dialog.id='labAttachmentViewerDialog';
  dialog.addEventListener('close',()=>{
   window.LabPreviewRegistry?.revokeScope('lab-viewer');
   dialog.replaceChildren();
  });
 }
 window.LabPreviewRegistry?.revokeScope('lab-viewer');
 dialog.replaceChildren();
 const url=window.LabPreviewRegistry?.create(attachment.blob,'lab-viewer')||'';
 const header=node('header',null,dialog,'lab-viewer-header glk-orange-divider glk-orange-divider--heading');
 node('h3',attachment.name||say('Tahlil Belgesi','Lab Document'),header);
 button('×',header,()=>dialog.close(),'lab-viewer-close');
 const body=node('div',null,dialog,'lab-viewer-body');
 if(String(attachment.type||'').startsWith('image/')){
  const img=node('img',null,body,'lab-viewer-img');img.src=url;img.alt=attachment.name||'Tahlil';
 }else{
  const frame=node('iframe',null,body,'lab-viewer-pdf');frame.src=url;frame.title=attachment.name||'PDF';
  const dlLink=node('a',say('PDF dosyasını indir','Download PDF'),body,'lab-viewer-download');dlLink.href=url;dlLink.download=attachment.name||'tahlil.pdf';
 }
 if(!dialog.open)dialog.showModal();
 window.GLKTransition?.enter(dialog);
}

function foldLabTestName(value){
 return String(value||'').trim().toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i');
}

function isPresetLabTestName(rawName){
 const key=foldLabTestName(rawName);
 if(!key)return false;
 return (fieldLists['tests.name']||[]).some(v=>foldLabTestName(v)===key||foldLabTestName(profileChoiceLabel(v))===key);
}

function persistCustomLabNameIfNeeded(rawName,source='labNamePicker'){
 const clean=String(rawName||'').trim();
 if(!clean)return '';
 const key=foldLabTestName(clean);
 for(const v of (fieldLists['tests.name']||[])){
  const lbl=profileChoiceLabel(v);
  if(foldLabTestName(lbl)===key||foldLabTestName(v)===key)return lbl;
 }
 const saved=window.AppStore?.addCustomLabName?.(clean,{source});
 return saved||clean;
}

function attachLabNamePicker(input,pickerOpts={}){
 if(!input||input.dataset.labNamePickerReady==='1')return;
 input.dataset.labNamePickerReady='1';
 input.removeAttribute('list');
 input.type='search';
 input.autocomplete='off';
 input.readOnly=false;
 input.removeAttribute('inputmode');
 input.placeholder=say('Ara veya ekle','Search or add');
 input.setAttribute('role','combobox');
 input.setAttribute('aria-autocomplete','list');
 input.setAttribute('aria-expanded','false');
 const baseId=input.id||('labNameSearch-'+(++accordionSequence));
 if(!input.id)input.id=baseId;
 const parent=input.parentElement;
 const host=node('div',null,null,'profile-activity-search profile-activity-search-with-add profile-searchable-choice lab-name-search-host');
 if(parent){
  parent.insertBefore(host,input);
  host.append(input);
 }
 const list=node('div',null,host,'profile-activity-results');
 list.id=baseId+'-results';
 list.hidden=true;
 list.setAttribute('role','listbox');
 input.setAttribute('aria-controls',list.id);

 const fold=foldLabTestName;
 const focusListRow=el=>{
  if(!el)return false;
  const target=el.classList?.contains('lab-name-option-row')
   ? el.querySelector('.profile-activity-result')
   : (el.classList?.contains('lab-name-inline-editor') ? el.querySelector('.lab-name-rename-input') : el);
  if(target&&typeof target.focus==='function'){target.focus();return true;}
  return false;
 };
 const buildBaseItems=()=>{
  const seen=new Set();
  const labels=[];
  const pushLabel=raw=>{
   const clean=String(raw||'').trim();
   if(!clean)return;
   const key=fold(clean);
   if(seen.has(key))return;
   seen.add(key);
   labels.push(clean);
  };
  for(const v of (fieldLists['tests.name']||[]))pushLabel(profileChoiceLabel(v));
  for(const customName of (window.AppStore?.getCustomLabNames?.()||[]))pushLabel(customName);
  for(const rec of (window.AppStore?.getLabs?.()||[])){
   if(rec?.answers?.entryType!=='bundle'&&rec?.answers?.name)pushLabel(rec.answers.name);
  }
  const collator=new Intl.Collator(en()?'en':'tr',{sensitivity:'base',numeric:true});
  labels.sort((a,b)=>collator.compare(a,b));
  return labels;
 };

 const findExactMatch=(raw,base=buildBaseItems())=>{
  const key=fold(raw);
  if(!key)return '';
  return base.find(lbl=>fold(lbl)===key)||'';
 };

 const commitSelection=(raw,persistIfCustom=false)=>{
  const trimmed=String(raw||'').trim();
  if(!trimmed){input.focus?.();return;}
  const base=buildBaseItems();
  const exact=findExactMatch(trimmed,base);
  const resolved=exact||(persistIfCustom?persistCustomLabNameIfNeeded(trimmed,'labNamePicker'):trimmed);
  input.value=resolved;
  input.dispatchEvent(new Event('input',{bubbles:true}));
  input.dispatchEvent(new Event('change',{bubbles:true}));
  close();
 };

 const addBtn=button('+ '+say('Ekle','Add'),host,()=>{
  commitSelection(input.value,true);
 },'profile-activity-add');
 addBtn.id=baseId+'-add';
 addBtn.hidden=true;
 addBtn.addEventListener('pointerdown',e=>e.preventDefault());

 const getMatches=(forceAll=false,base=buildBaseItems())=>{
  if(forceAll)return base;
  const words=fold(input.value).split(/\s+/).filter(Boolean);
  if(!words.length)return base;
  return base.filter(label=>words.every(word=>fold(label).includes(word)));
 };
 const syncAdd=(base=buildBaseItems())=>{
  const trimmed=String(input.value||'').trim();
  const show=trimmed.length>0&&!findExactMatch(trimmed,base);
  addBtn.hidden=!show;
  host.classList.toggle('has-conditional-add',show);
  return show;
 };
 let editingCustomKey=null;
 const close=()=>{
  editingCustomKey=null;
  list.hidden=true;
  input.setAttribute('aria-expanded','false');
  syncAdd();
 };
 const paint=(forceAll=false)=>{
  list.replaceChildren();
  const base=buildBaseItems();
  const matches=getMatches(forceAll,base);
  const trimmed=String(input.value||'').trim();
  const selectedKey=fold(trimmed);
  const canAdd=syncAdd(base);
  if(canAdd){
   const addOption=button('',list,event=>{
    event.preventDefault?.();
    event.stopPropagation?.();
    commitSelection(trimmed,true);
   },'profile-activity-result is-custom-add-option');
   addOption.setAttribute('role','option');
   addOption.setAttribute('aria-selected','false');
   addOption.setAttribute('aria-label',say('Yeni tahlil ekle: ','Add custom test: ')+trimmed);
   const addIcon=node('i',null,addOption);
   addIcon.className='ph-fill ph-plus';
   addIcon.setAttribute('aria-hidden','true');
   node('span',say(`"${trimmed}" — Yeni Tahlil Ekle`,`Add "${trimmed}" as New Test`),addOption);
   addOption.addEventListener('pointerdown',e=>e.preventDefault());
   addOption.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();input.focus?.();}
    else if(e.key==='ArrowDown'){e.preventDefault();focusListRow(addOption.nextElementSibling);}
    else if(e.key==='ArrowUp'){e.preventDefault();input.focus?.();}
   });
  }
  for(const label of matches){
   const labelKey=fold(label);
   const isSelected=!!selectedKey&&labelKey===selectedKey;
   const isCustom=!isPresetLabTestName(label);
   if(isCustom&&editingCustomKey===labelKey){
    const editRow=node('div',null,list,'lab-name-inline-editor');
    const renameInp=node('input',null,editRow,'lab-name-rename-input');
    renameInp.type='text';
    renameInp.value=label;
    renameInp.setAttribute('aria-label',say('Tahlil adını düzenle','Rename lab test'));
    const commitRename=()=>{
     const nextClean=String(renameInp.value||'').trim();
     if(!nextClean){renameInp.focus?.();return;}
     const nextIsPreset=isPresetLabTestName(nextClean);
     const presetCanon=nextIsPreset?persistCustomLabNameIfNeeded(nextClean,'labNamePicker'):nextClean;
     const prevCustomNames=(window.AppStore?.getCustomLabNames?.()||[]).slice();
     const hadOldCustom=prevCustomNames.some(c=>fold(c)===labelKey);
     const hadNewCustom=prevCustomNames.some(c=>fold(c)===fold(presetCanon));
     const affectedIds=(window.AppStore?.getLabs?.()||[])
      .filter(r=>r?.answers?.entryType!=='bundle'&&fold(r?.answers?.name)===labelKey)
      .map(r=>String(r.id));
     const renamed=window.AppStore?.renameCustomLabName?.(label,presetCanon,{isPreset:nextIsPreset,source:'labNamePicker'})||presetCanon;
     if(typeof pickerOpts.onCustomRenamed==='function'){
      pickerOpts.onCustomRenamed({oldName:label,newName:renamed,isPreset:nextIsPreset,hadOldCustom,hadNewCustom,affectedIds});
     }
     if(fold(input.value)===labelKey){
      input.value=renamed;
      input.dispatchEvent(new Event('input',{bubbles:true}));
      input.dispatchEvent(new Event('change',{bubbles:true}));
     }
     editingCustomKey=null;
     paint(true);
     input.focus?.();
    };
    const saveRenameBtn=button('',editRow,e=>{e.preventDefault?.();e.stopPropagation?.();commitRename();},'lab-name-rename-save');
    saveRenameBtn.setAttribute('aria-label',say('Adı kaydet','Save name'));
    saveRenameBtn.innerHTML='<i class="ph-bold ph-check" aria-hidden="true"></i>';
    saveRenameBtn.addEventListener('pointerdown',e=>e.preventDefault());
    const cancelRenameBtn=button('',editRow,e=>{e.preventDefault?.();e.stopPropagation?.();editingCustomKey=null;paint(true);input.focus?.();},'lab-name-rename-cancel');
    cancelRenameBtn.setAttribute('aria-label',say('İptal','Cancel'));
    cancelRenameBtn.innerHTML='<i class="ph-bold ph-x" aria-hidden="true"></i>';
    cancelRenameBtn.addEventListener('pointerdown',e=>e.preventDefault());
    renameInp.addEventListener('keydown',e=>{
     if(e.key==='Enter'){e.preventDefault();e.stopPropagation();commitRename();}
     else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();editingCustomKey=null;paint(true);input.focus?.();}
    });
    setTimeout(()=>{renameInp.focus?.();renameInp.select?.();},10);
    continue;
   }
   const rowHost=isCustom?node('div',null,list,'lab-name-option-row'+(isSelected?' is-selected':'')):list;
   const item=button('',rowHost,event=>{
    event.preventDefault?.();
    event.stopPropagation?.();
    commitSelection(label,false);
   },'profile-activity-result'+(isSelected?' is-selected':''));
   item.setAttribute('role','option');
   item.setAttribute('aria-selected',String(isSelected));
   item.setAttribute('aria-label',label);
   const icon=node('i',null,item);
   icon.className=isSelected?'ph-fill ph-check-circle':'ph-fill ph-plus';
   icon.setAttribute('aria-hidden','true');
   node('span',label,item);
   item.addEventListener('pointerdown',e=>e.preventDefault());
   item.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();input.focus?.();}
    else if(e.key==='ArrowDown'){e.preventDefault();focusListRow(rowHost===list?item.nextElementSibling:rowHost.nextElementSibling);}
    else if(e.key==='ArrowUp'){e.preventDefault();const prevEl=rowHost===list?item.previousElementSibling:rowHost.previousElementSibling;if(!focusListRow(prevEl))input.focus?.();}
   });
   if(isCustom){
    const actWrap=node('div',null,rowHost,'lab-name-option-actions');
    const editBtn=button('',actWrap,e=>{
     e.preventDefault?.();
     e.stopPropagation?.();
     editingCustomKey=labelKey;
     paint(true);
    },'lab-name-edit-btn');
    editBtn.setAttribute('aria-label',say('Tahlil adını düzenle: ','Rename test: ')+label);
    editBtn.title=say('Yeniden adlandır','Rename');
    editBtn.innerHTML='<i class="ph-bold ph-pencil-simple" aria-hidden="true"></i>';
    editBtn.addEventListener('pointerdown',e=>e.preventDefault());
    const delBtn=button('',actWrap,e=>{
     e.preventDefault?.();
     e.stopPropagation?.();
     const matchingLabs=(window.AppStore?.getLabs?.()||[]).filter(r=>r?.answers?.entryType!=='bundle'&&fold(r?.answers?.name)===labelKey);
     const deletedLabIds=matchingLabs.map(r=>String(r.id));
     const confirmMsg=matchingLabs.length>0
      ? say(`“${label}” özel tahlil adı listeden ve bu ada bağlı ${matchingLabs.length} tahlil kaydı tüm ekleriyle birlikte kalıcı olarak silinsin mi?`,`Permanently delete custom test “${label}” and its ${matchingLabs.length} linked lab record(s) with all attachments?`)
      : say(`“${label}” özel tahlil adı listeden kalıcı olarak silinsin mi?`,`Permanently remove custom test “${label}” from the list?`);
     const runDelete=async()=>{
      await window.AppStore?.deleteCustomLabName?.(label,{deleteMatchingLabs:matchingLabs.length>0,source:'labNamePicker'});
      if(typeof pickerOpts.onCustomDeleted==='function'){
       pickerOpts.onCustomDeleted({label,labelKey,deletedLabIds});
      }
      if(fold(input.value)===labelKey){
       input.value='';
       input.dispatchEvent(new Event('input',{bubbles:true}));
       input.dispatchEvent(new Event('change',{bubbles:true}));
      }
      editingCustomKey=null;
      paint(true);
      input.focus?.();
     };
     if(typeof UIEnhancer!=='undefined'&&typeof UIEnhancer.showConfirm==='function'){
      UIEnhancer.showConfirm(confirmMsg,runDelete,say('Özel tahlil adını sil','Delete custom test name'),say('Sil','Delete'));
     }else{
      runDelete();
     }
    },'lab-name-delete-btn');
    delBtn.setAttribute('aria-label',say('Özel tahlil adını sil: ','Delete custom test: ')+label);
    delBtn.title=say('Sil','Delete');
    delBtn.innerHTML='<i class="ph-bold ph-trash" aria-hidden="true"></i>';
    delBtn.addEventListener('pointerdown',e=>e.preventDefault());
   }
  }
  const hasVisibleRows=matches.length>0||canAdd;
  list.hidden=!hasVisibleRows;
  input.setAttribute('aria-expanded',String(hasVisibleRows));
 };

 input.addEventListener('click',()=>{
  const base=buildBaseItems();
  const isExactPreset=!!findExactMatch(input.value,base);
  paint(isExactPreset);
 });
 input.addEventListener('input',()=>{editingCustomKey=null;paint(false);});
 input.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!list.hidden){
   e.preventDefault();e.stopPropagation();close();
  }else if(e.key==='ArrowDown'){
   e.preventDefault();
   if(list.hidden)paint(false);
   focusListRow(list.children[0]);
  }else if(e.key==='Enter'&&!list.hidden){
   e.preventDefault();
   const trimmed=String(input.value||'').trim();
   if(!trimmed){close();return;}
   commitSelection(trimmed,true);
  }
 });
 host.addEventListener('focusout',e=>{
  const confirmDlg=document.getElementById('customConfirmModal');
  if(confirmDlg&&(confirmDlg.open||!confirmDlg.classList.contains('hidden')))return;
  if(!host.contains(e.relatedTarget))close();
 });
 syncAdd();
}

const LabRepositoryModal=(()=>{
 let pendingFiles=[],removedIds=[],editingId=null,modalSource='profile',onSavedCallback=null,inlineRenameUndoStack=[],didSave=false;
 function revertInlineRenames(){
  if(!inlineRenameUndoStack.length||!window.AppStore?.updateProfile)return;
  const steps=inlineRenameUndoStack.slice().reverse();
  inlineRenameUndoStack=[];
  const nowIso=new Date().toISOString();
  const localToday=new Date().toLocaleDateString('en-CA');
  window.AppStore.updateProfile(profile=>{
   const testsTopic=(profile.clinicalWizard.topics.tests||={entries:[]});
   let customList=Array.isArray(testsTopic.customNames)?testsTopic.customNames.slice():[];
   for(const step of steps){
    const oldKey=foldLabTestName(step.oldName);
    const newKey=foldLabTestName(step.newName);
    if(!step.hadNewCustom&&!step.isPreset){
     customList=customList.filter(item=>foldLabTestName(item)!==newKey);
    }
    if(step.hadOldCustom&&!customList.some(item=>foldLabTestName(item)===oldKey)){
     customList.push(step.oldName);
    }
    if(Array.isArray(testsTopic.entries)&&Array.isArray(step.affectedIds)&&step.affectedIds.length){
     const idSet=new Set(step.affectedIds.map(String));
     for(const rec of testsTopic.entries){
      if(!rec?.answers||rec.answers.entryType==='bundle')continue;
      if(idSet.has(String(rec.id))&&foldLabTestName(rec.answers.name)===newKey){
       rec.answers.name=step.oldName;
       rec.updatedAt=nowIso;
       rec.updatedLocalDate=localToday;
      }
     }
    }
   }
   testsTopic.customNames=customList;
   testsTopic.updatedAt=nowIso;
   testsTopic.updatedLocalDate=localToday;
  },{source:modalSource,scope:'labs',fieldKey:'tests'});
 }
 function ensureDialog(){
  let dialog=document.getElementById('labRepositoryDialog');
  if(!dialog){
   dialog=node('dialog',null,document.body,'app-quick-modal lab-repo-dialog');
   dialog.id='labRepositoryDialog';
   dialog.addEventListener('close',()=>{
    if(!didSave&&inlineRenameUndoStack.length){
     try{revertInlineRenames();}catch(_){}
    }
    window.LabPreviewRegistry?.revokeScope('lab-modal');
    pendingFiles=[];removedIds=[];editingId=null;onSavedCallback=null;inlineRenameUndoStack=[];didSave=false;
   });
  }
  return dialog;
 }
 async function open(recordId=null,opts={}){
  const dialog=ensureDialog();
  window.LabPreviewRegistry?.revokeScope('lab-modal');
  pendingFiles=[];removedIds=[];inlineRenameUndoStack=[];didSave=false;
  editingId=recordId?String(recordId):null;
  modalSource=opts.source||'profile';
  onSavedCallback=typeof opts.onSaved==='function'?opts.onSaved:null;
  let existing=editingId?(window.AppStore?.getLabs()||[]).find(r=>String(r.id)===String(editingId)):null;
  let existingAttachments=existing&&editingId?await window.LabAttachmentStore?.getByLabId(editingId).catch(()=>[])||[]:[];
  let deleteRow=null;
  const localToday=new Date().toLocaleDateString('en-CA');

  dialog.replaceChildren();
  const header=node('header',null,dialog,'app-quick-modal-header glk-orange-divider glk-orange-divider--heading');
  const headerTitleEl=node('h3',editingId?say('Tahlil / Kontrol Düzenle','Edit Lab / Checkup'):say('Yeni Tahlil / Kontrol Ekle','Add Lab / Checkup'),header);
  const closeX=button('×',header,()=>dialog.close(),'app-quick-modal-close');
  closeX.setAttribute('aria-label',say('Kapat','Close'));

  const form=node('form',null,dialog,'lab-modal-form');
  form.noValidate=true;

  let currentMode=(opts.mode==='bundle'||existing?.answers?.entryType==='bundle')?'bundle':'single';

  const modeSwitch=node('div',null,form,'lab-mode-switch');
  modeSwitch.setAttribute('role','tablist');
  modeSwitch.setAttribute('aria-label',say('Tahlil giriş türü','Lab entry type'));
  const singleTabBtn=button('',modeSwitch,()=>applyMode('single'),'lab-mode-tab');
  singleTabBtn.setAttribute('role','tab');
  singleTabBtn.dataset.labMode='single';
  singleTabBtn.innerHTML='<i class="ph-bold ph-flask" aria-hidden="true"></i><span>'+say('Tek Tahlil Sonucu','Single Lab Result')+'</span>';
  const bundleTabBtn=button('',modeSwitch,()=>applyMode('bundle'),'lab-mode-tab');
  bundleTabBtn.setAttribute('role','tab');
  bundleTabBtn.dataset.labMode='bundle';
  bundleTabBtn.innerHTML='<i class="ph-bold ph-files" aria-hidden="true"></i><span>'+say('Çoklu Belge / PDF Paketi','Multi-Document / PDF Bundle')+'</span>';

  const nameRow=node('div',null,form,'lab-modal-field');
  const nameLbl=node('label',say('Tahlil / Kontrol Adı','Test / Checkup Name'),nameRow);nameLbl.htmlFor='labSingleNameInput';
  const nameInp=node('input',null,nameRow);nameInp.type='search';nameInp.id='labSingleNameInput';
  nameInp.setAttribute('aria-label',say('Tahlil / Kontrol Adı','Test / Checkup Name'));
  nameInp.value=existing?.answers?.entryType==='bundle'?'':(existing?.answers?.name||'');
  attachLabNamePicker(nameInp,{
   onCustomRenamed:undoRec=>{
    inlineRenameUndoStack.push(undoRec);
    if(editingId&&undoRec.affectedIds?.includes(String(editingId))&&existing?.answers){
     existing={...existing,answers:{...existing.answers,name:undoRec.newName}};
    }
   },
   onCustomDeleted:info=>{
    if(editingId&&info?.deletedLabIds?.includes(String(editingId))){
     editingId=null;
     existing=null;
     existingAttachments=[];
     removedIds=[];
     if(deleteRow){deleteRow.remove();deleteRow=null;}
     headerTitleEl.textContent=say('Yeni Tahlil / Kontrol Ekle','Add Lab / Checkup');
     paintPreviews();
    }
   }
  });

  const bundleTitleRow=node('label',say('Toplu Belge / Tahlil Paketi Başlığı','Document / Lab Bundle Title'),form,'lab-modal-field');
  const bundleTitleInp=node('input',null,bundleTitleRow);bundleTitleInp.type='text';bundleTitleInp.id='labBundleTitleInput';
  bundleTitleInp.placeholder=say('Örn: 15.10.2025 TAHLİLLERİM','e.g. 15.10.2025 MY LAB RESULTS');
  bundleTitleInp.value=existing?.answers?.entryType==='bundle'?(existing?.answers?.bundleTitle||existing?.answers?.name||''):'';

  const metaGrid=node('div',null,form,'lab-modal-grid');
  const dateRow=node('label',say('Tarih','Date'),metaGrid,'lab-modal-field');
  const dateInp=node('input',null,dateRow);dateInp.type='date';dateInp.value=existing?.answers?.date||localToday;

  const valRow=node('label',say('Sonuç ve Birim','Result & Unit'),metaGrid,'lab-modal-field');
  const valInp=node('input',null,valRow);valInp.type='text';valInp.placeholder=say('Örn: 6,2 % veya 108 mg/dL','e.g. 6.2 % or 108 mg/dL');
  valInp.value=existing?.answers?.entryType==='bundle'?'':(existing?.answers?.value||'');

  const noteRow=node('label',say('Not (isteğe bağlı)','Note (optional)'),form,'lab-modal-field');
  const noteInp=node('input',null,noteRow);noteInp.type='text';noteInp.maxLength=300;noteInp.value=existing?.answers?.note||'';

  const uploadSection=node('div',null,form,'lab-upload-section');
  const uploadTitleEl=node('span',say('Belgeler (Fotoğraf / PDF)','Attachments (Photo / PDF)'),uploadSection,'lab-upload-title');
  const uploadButtons=node('div',null,uploadSection,'lab-upload-buttons');

  const fileInput=node('input',null,uploadSection);fileInput.type='file';fileInput.accept='image/*,application/pdf';fileInput.multiple=true;fileInput.hidden=true;
  const camInput=node('input',null,uploadSection);camInput.type='file';camInput.accept='image/*';camInput.setAttribute('capture','environment');camInput.hidden=true;

  const fileBtn=button('',uploadButtons,()=>fileInput.click(),'lab-upload-btn');
  fileBtn.innerHTML='<i class="ph-bold ph-upload-simple" aria-hidden="true"></i><span>'+say('Dosya / PDF Yükle','Upload File / PDF')+'</span>';
  const camBtn=button('',uploadButtons,()=>camInput.click(),'lab-upload-btn lab-upload-btn--camera');
  camBtn.innerHTML='<i class="ph-bold ph-camera" aria-hidden="true"></i><span>'+say('Kamera','Camera')+'</span>';

  const previewGrid=node('div',null,uploadSection,'lab-preview-grid');
  const paintPreviews=()=>{
   window.LabPreviewRegistry?.revokeScope('lab-modal');
   previewGrid.replaceChildren();
   const keptExisting=existingAttachments.filter(att=>!removedIds.includes(String(att.id)));
   const allItems=[
    ...keptExisting.map(att=>({kind:'existing',id:String(att.id),name:att.name,type:att.type,blob:att.blob})),
    ...pendingFiles.map((file,idx)=>({kind:'pending',idx,name:file.name||'belge',type:file.type,blob:file}))
   ];
   if(!allItems.length){
    node('p',currentMode==='bundle'
     ? say('Henüz belge eklenmedi. Birden fazla tahlil fotoğrafı çekebilir veya PDF dosyası ekleyebilirsiniz.','No files attached yet. Capture multiple lab photos or attach PDF files.')
     : say('Henüz belge eklenmedi. Fotoğraf çekebilir veya PDF seçebilirsiniz.','No files attached yet. Capture a photo or upload a PDF.'),previewGrid,'profile-hint');
    return;
   }
   for(const item of allItems){
    const tile=node('div',null,previewGrid,'lab-preview-tile');
    const isImg=String(item.type||'').startsWith('image/');
    if(isImg&&item.blob){
     const url=window.LabPreviewRegistry?.create(item.blob,'lab-modal')||'';
     const img=node('img',null,tile,'lab-preview-thumb');img.src=url;img.alt=item.name;
     img.addEventListener('click',()=>openAttachmentLightbox(item));
    }else{
     const pdfBox=node('button',null,tile,'lab-preview-pdf-chip');pdfBox.type='button';
     pdfBox.innerHTML='<i class="ph-fill ph-file-pdf" aria-hidden="true"></i><span>'+esc(item.name)+'</span>';
     pdfBox.addEventListener('click',()=>openAttachmentLightbox(item));
    }
    const rm=button('×',tile,e=>{
     e.stopPropagation();
     if(item.kind==='existing')removedIds.push(item.id);
     else pendingFiles.splice(item.idx,1);
     paintPreviews();
    },'lab-preview-remove');
    rm.setAttribute('aria-label',say('Belgeyi kaldır','Remove attachment'));
   }
  };
  const handleFiles=files=>{
   for(const f of Array.from(files||[]))if(f)pendingFiles.push(f);
   fileInput.value='';camInput.value='';
   paintPreviews();
  };
  fileInput.addEventListener('change',()=>handleFiles(fileInput.files));
  camInput.addEventListener('change',()=>handleFiles(camInput.files));

  const errEl=node('p','',form,'lab-modal-error');errEl.hidden=true;

  function applyMode(nextMode,focusInput=true){
   const prevMode=currentMode;
   currentMode=nextMode==='bundle'?'bundle':'single';
   const isBundle=currentMode==='bundle';
   if(prevMode!==currentMode){
    if(isBundle&&!bundleTitleInp.value.trim()&&nameInp.value.trim())bundleTitleInp.value=nameInp.value.trim();
    if(!isBundle&&!nameInp.value.trim()&&bundleTitleInp.value.trim())nameInp.value=bundleTitleInp.value.trim();
   }
   singleTabBtn.classList.toggle('is-active',!isBundle);
   singleTabBtn.setAttribute('aria-selected',String(!isBundle));
   bundleTabBtn.classList.toggle('is-active',isBundle);
   bundleTabBtn.setAttribute('aria-selected',String(isBundle));
   nameRow.hidden=isBundle;
   valRow.hidden=isBundle;
   bundleTitleRow.hidden=!isBundle;
   metaGrid.classList.toggle('lab-modal-grid--single-col',isBundle);
   uploadTitleEl.textContent=isBundle
    ? say('Toplu Belgeler (Fotoğraf / PDF)','Bundle Documents (Photo / PDF)')
    : say('Belgeler (Fotoğraf / PDF)','Attachments (Photo / PDF)');
   errEl.hidden=true;
   paintPreviews();
   if(focusInput){
    setTimeout(()=>(isBundle?bundleTitleInp:nameInp).focus(),30);
   }
  }

  applyMode(currentMode,false);

  if(editingId){
   deleteRow=node('div',null,form,'lab-modal-danger-row');
   const deleteAllBtn=button('',deleteRow,()=>{
    const activeExistingCount=existingAttachments.filter(att=>!removedIds.includes(String(att.id))).length;
    const totalFilesCount=activeExistingCount+pendingFiles.length;
    const labelName=(currentMode==='bundle'?bundleTitleInp.value.trim():nameInp.value.trim())||existing?.answers?.bundleTitle||existing?.answers?.name||say('Tahlil','Lab');
    const fileInfo=totalFilesCount>0
     ? say(` ve içindeki ${totalFilesCount} dosya/ek`,` and all ${totalFilesCount} attached file(s)`)
     : say(' ve tüm ekleri',' and all its attachments');
    UIEnhancer.showConfirm(
     say(`“${labelName}” kaydı${fileInfo} kalıcı olarak silinsin mi?`,`Permanently delete “${labelName}”${fileInfo}?`),
     async()=>{
      deleteAllBtn.disabled=true;
      try{
       const targetId=editingId;
       const cb=onSavedCallback;
       await window.AppStore.deleteLab(targetId,{source:modalSource});
       didSave=true;
       inlineRenameUndoStack=[];
       dialog.close();
       if(cb)cb(null);
      }catch(_){
       errEl.textContent=say('Tahlil kaydı silinemedi.','Could not delete lab record.');
       errEl.hidden=false;
       deleteAllBtn.disabled=false;
      }
     },
     say('Kaydı tüm ekleriyle sil','Delete record and all files'),
     say('Tamamen Sil','Delete Permanently')
    );
   },'lab-delete-all-btn');
   deleteAllBtn.innerHTML='<i class="ph-bold ph-trash" aria-hidden="true"></i><span>'+say('Kaydı Tüm Ekleriyle Sil','Delete Record & All Files')+'</span>';
  }

  const actions=node('div',null,form,'app-quick-modal-actions');
  button(say('Vazgeç','Cancel'),actions,()=>dialog.close(),'app-quick-btn app-quick-btn--cancel');
  const saveBtn=button(say('Kaydet','Save'),actions,async()=>{
   errEl.hidden=true;
   const isBundle=currentMode==='bundle';
   const finalTitle=isBundle?bundleTitleInp.value.trim():nameInp.value.trim();
   if(!finalTitle){
    errEl.textContent=isBundle
     ? say('Lütfen toplu belge / tahlil paketi başlığını girin.','Please enter the document bundle title.')
     : say('Lütfen tahlil veya kontrol adını girin.','Please enter the test or checkup name.');
    errEl.hidden=false;
    (isBundle?bundleTitleInp:nameInp).focus();
    return;
   }
   saveBtn.disabled=true;
   try{
    const resolvedTitle=isBundle?finalTitle:persistCustomLabNameIfNeeded(finalTitle,modalSource);
    const saved=await window.AppStore.saveLab(
     {
      id:editingId||undefined,
      entryType:currentMode,
      name:resolvedTitle,
      bundleTitle:isBundle?resolvedTitle:undefined,
      date:dateInp.value||localToday,
      value:isBundle?'':valInp.value.trim(),
      note:noteInp.value.trim()
     },
     pendingFiles,
     removedIds,
     {source:modalSource}
    );
    didSave=true;
    inlineRenameUndoStack=[];
    const cb=onSavedCallback;
    dialog.close();
    if(cb)cb(saved);
   }catch(err){
    errEl.textContent=say('Tahlil kaydedilemedi.','Could not save lab record.');errEl.hidden=false;saveBtn.disabled=false;
   }
  },'app-quick-btn app-quick-btn--save');
  form.addEventListener('submit',e=>{e.preventDefault();saveBtn.click();});

  if(!dialog.open)dialog.showModal();
  window.GLKTransition?.enter(dialog);
  setTimeout(()=>(currentMode==='bundle'?bundleTitleInp:nameInp).focus(),40);
 }
 return {open,openAttachmentLightbox};
})();
window.LabRepositoryModal=LabRepositoryModal;

function renderLabsSection(parent){
 const body=section(say('Tahliller ve kontroller','Tests and checkups'),parent,false,'topic-tests');
 const topActions=node('div',null,body,'lab-repo-toolbar');
 button('+ '+say('Tahlil / Kontrol Ekle','Add Lab / Checkup'),topActions,()=>LabRepositoryModal.open(null,{source:'profile'}),'profile-action lab-add-primary-btn');
 const list=node('div',null,body,'lab-repo-list');
 const paintLabs=async()=>{
  window.LabPreviewRegistry?.revokeScope('profile-labs');
  list.replaceChildren();
  const labs=window.AppStore?.getLabs()||[];
  if(!labs.length){
   node('p',say('Henüz tahlil veya kontrol belgesi eklenmedi. Fotoğraf veya PDF ile süresiz saklayabilirsiniz.','No lab records added yet. Store results with photos or PDFs indefinitely.'),list,'profile-hint');
   return;
  }
  for(const rec of labs){
   const card=node('article',null,list,'lab-repo-card is-saved-record');
   card.dataset.labId=rec.id;
   const head=node('div',null,card,'lab-repo-card-head');
   const info=node('div',null,head,'lab-repo-card-info');
   node('strong',rec.answers?.name||say('Tahlil Kaydı','Lab Record'),info,'lab-repo-card-title');
   const metaBits=[rec.answers?.entryType==='bundle'?say('Toplu Belge','Document Bundle'):'',rec.answers?.date,rec.answers?.value,rec.attachments?.length?`${rec.attachments.length} ${say('belge','file')}`:''].filter(Boolean);
   if(metaBits.length)node('small',metaBits.join(' · '),info,'lab-repo-card-meta');
   if(rec.answers?.note)node('p',rec.answers.note,info,'lab-repo-card-note');
   const btns=node('div',null,head,'lab-repo-card-actions');
   const editBtn=button('',btns,()=>LabRepositoryModal.open(rec.id,{source:'profile'}),'lab-icon-btn');
   editBtn.setAttribute('aria-label',say('Tahlili düzenle','Edit lab record'));
   editBtn.innerHTML='<i class="ph-bold ph-pencil-simple" aria-hidden="true"></i>';
   const delBtn=trashButton(btns,say('Kaydı tüm ekleriyle sil','Delete record and all files'),()=>{
    const attCount=Array.isArray(rec.attachments)?rec.attachments.length:0;
    const recLabel=rec.answers?.bundleTitle||rec.answers?.name||say('Tahlil','Lab');
    const extra=attCount?say(` ve içindeki ${attCount} belge`,` and its ${attCount} attached file(s)`):say(' ve tüm ekleri',' and all attachments');
    UIEnhancer.showConfirm(say(`“${recLabel}” kaydı${extra} kalıcı olarak silinsin mi?`,`Permanently delete “${recLabel}”${extra}?`),async()=>{
     await window.AppStore.deleteLab(rec.id,{source:'profile'});
    },say('Kaydı tüm ekleriyle sil','Delete record and all files'),say('Tamamen Sil','Delete Permanently'));
   });
   btns.append(editBtn,delBtn);

   if(Array.isArray(rec.attachments)&&rec.attachments.length){
    const strip=node('div',null,card,'lab-card-attachments');
    window.LabAttachmentStore?.getByLabId(rec.id).then(items=>{
     const overlay=document.getElementById('profileOverlay');
     if(!card.isConnected||!overlay||overlay.style.display!=='flex')return;
     strip.replaceChildren();
     for(const att of items){
      if((window.LabDocumentRenderer?.isImageAttachment?.(att)||String(att.type||'').startsWith('image/'))&&att.blob){
       const url=window.LabPreviewRegistry?.create(att.blob,'profile-labs')||'';
       const imgBtn=button('',strip,()=>openAttachmentLightbox(att),'lab-mini-thumb-btn');
       const img=node('img',null,imgBtn,'lab-mini-thumb');img.src=url;img.alt=att.name;
      }else{
       const pdfBtn=button('',strip,()=>openAttachmentLightbox(att),'lab-mini-pdf-btn lab-mini-pdf-btn--thumb');
       const pdfIcon=node('i',null,pdfBtn,'ph-fill ph-file-pdf');pdfIcon.setAttribute('aria-hidden','true');
       node('span',att.name,pdfBtn,'lab-mini-pdf-name');
       if(att.blob&&window.LabDocumentRenderer?.renderPdfThumbnail){
        window.LabDocumentRenderer.renderPdfThumbnail(att.blob,160).then(thumbUrl=>{
         const activeOverlay=document.getElementById('profileOverlay');
         if(!thumbUrl||!pdfBtn.isConnected||!activeOverlay||activeOverlay.style.display!=='flex')return;
         const thumbImg=document.createElement('img');
         thumbImg.className='lab-mini-pdf-preview';
         thumbImg.src=thumbUrl;
         thumbImg.alt=att.name;
         pdfBtn.insertBefore(thumbImg,pdfBtn.firstChild);
        }).catch(()=>{});
       }
      }
     }
    }).catch(()=>{});
   }
  }
 };
 productPainters.push(paintLabs);
 paintLabs();
}

function topicSection(topic,parent){
 if(topic.id==='family')return renderFamily(topic,parent);
 if(topic.id==='tests')return renderLabsSection(parent);
 const body=section(en()?topic.label.en:topic.label.tr,parent,false,'topic-'+topic.id);
 if(topic.children){topic.children.forEach(t=>topicSection(t,body));return;}
 if(!topic.repeat){fields(topic,body);return;}
 const list=node('div',null,body);
 const paint=()=>{
  list.replaceChildren();
  const records=draft.clinicalWizard.topics[topic.id]?.entries||[];
  if(!records.length)node('p',topic.id==='allergies'?say('Kayıtlı alerji yok.','No allergies recorded.'):say('Henüz kayıt yok.','No entries yet.'),list,'profile-hint');
  records.forEach(rec=>{
   rec.answers ||= {};
   const title=()=>recordName(topic,rec)||say('Kayıt bilgilerini gir','Enter record details');
   const box=section(title(),list,false);const cardEl=box.parentElement;cardEl.id='profile-entry-'+topic.id+'-'+rec.id;
   cardEl.classList.toggle('is-saved-record',!emptyRecord(rec));
   const heading=cardEl.children[0];heading.className='profile-record-heading glk-orange-divider glk-orange-divider--summary';
   const titleSpan=heading.querySelector('.profile-section-title')||node('span',title(),heading,'profile-record-title');
   titleSpan.classList.add('profile-record-title');titleSpan.title=title();
   const remove=trashButton(heading,say('Kaydı sil: ','Delete record: ')+title(),()=>{UIEnhancer.showConfirm(say('“'+title()+'” profil kaydı kaldırılsın mı?','Remove profile record “'+title()+'”?'),()=>{draft.clinicalWizard.topics[topic.id].entries=records.filter(r=>r!==rec);mark(topic.id);paint();},say('Profil kaydını kaldır','Remove profile record'),say('Kaldır','Remove'));});
   const repaintTitle=()=>{const next=title();const lbl=titleSpan.querySelector('.profile-section-label');if(lbl)lbl.textContent=next;else titleSpan.textContent=next;titleSpan.title=next;cardEl.classList.toggle('is-saved-record',!emptyRecord(rec));remove.title=say('Kaydı sil: ','Delete record: ')+next;remove.setAttribute('aria-label',remove.title);};
   fields(topic,box,rec);
   const saveRow=node('div',null,box,'profile-detail-save-row');
   button(say('Kaydet','Save'),saveRow,()=>{mark(topic.id);save({auto:true});cardEl.classList.toggle('is-saved-record',!emptyRecord(rec));cardEl.open=false;body.parentElement?.querySelector(':scope > summary')?.scrollIntoView({block:'start',behavior:'smooth'});},'profile-detail-save-btn');
   box.addEventListener('profile-answer-changed',repaintTitle);organizeLists(box);
  });
 };
 paint();button(topic.id==='allergies'?say('+ Alerji ekle','+ Add allergy'):say('+ Kayıt ekle','+ Add entry'),body,()=>{const t=draft.clinicalWizard.topics[topic.id] ||= {};t.entries ||= [];let rec=t.entries.find(emptyRecord);if(!rec){rec={id:'profile-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),answers:{}};t.entries.push(rec);}paint();const entry=document.getElementById('profile-entry-'+topic.id+'-'+rec.id);if(entry){entry.open=true;entry.scrollIntoView({block:'start',behavior:'smooth'});entry.querySelector('input,select')?.focus?.();}});
}
function medicineList(parent){
 const list=node('div',null,parent,'profile-medicine-list med-unified-list');
 const paint=()=>{
  list.replaceChildren();
  profileProducts(DataManager.getProfile()).forEach((m)=>{
   if(window.CentralMedTracker?.createUnifiedCard){
    list.appendChild(window.CentralMedTracker.createUnifiedCard(m,'profile','profile-med-card',{
     profilePending:!!m._profilePending,
     onTake:(targetMed)=>{
      if(m._profilePending){window.MedicationEditor?.open(m);return;}
      window.CentralMedTracker.recordTake(targetMed.name,{context:'profile'});
     }
    }));
   }else{
    const row=node('div',null,list,'profile-medicine-row');
    const label=[m.name,m.strengthText,m._profilePending?say('Bilgileri kontrol et','Review details'):''].filter(Boolean).join(' · ');
    const btn=button(label,row,()=>window.MedicationEditor?.open(m));btn.title=label;
    trashButton(row,say('Ürünü sil: ','Delete product: ')+m.name,()=>window.MedicationEditor?.remove(m.name));
   }
  });
 };
 productPainters.push(paint);paint();button(say('+ İlaç/Vit. ekle','+ Add product'),parent,()=>window.MedicationEditor?.open());
 const dialog=document.getElementById('medicineEditorDialog');
 if(dialog){if(dialog._profileListPaint)dialog.removeEventListener('close',dialog._profileListPaint);dialog._profileListPaint=paint;dialog.addEventListener('close',paint);}
}

function summaryProfile(){
 const latest=DataManager.getProfile(),topics={...(latest.clinicalWizard?.topics||{}),...draft.clinicalWizard.topics};
 if(latest.clinicalWizard?.topics?.medications)topics.medications=latest.clinicalWizard.topics.medications;
 return {...latest,clinicalWizard:{...(latest.clinicalWizard||{}),topics},modulePreferences:draft.modulePreferences,moduleReminderPause:draft.moduleReminderPause};
}
const GLKEditIcons=(()=>{
 const escAttr=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function activeSvg(size=14){
  return `<svg class="glk-pencil-svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>`;
 }
 function readonlySvg(size=14){
  return `<svg class="glk-pencil-svg glk-pencil-svg--readonly" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" stroke="currentColor" stroke-width="1.9" opacity="0.52"/><path d="m15 5 4 4" stroke="currentColor" stroke-width="1.9" opacity="0.52"/><line x1="3" y1="3" x2="21" y2="21" stroke="#ef4444" stroke-width="2.6"/></svg>`;
 }
 function createButton({editable=true,label='',onClick=null,className=''}={}){
  if(!editable){
   const span=document.createElement('span');
   span.className=('glk-row-edit-btn is-readonly '+(className||'')).trim();
   span.setAttribute('aria-disabled','true');
   const roLabel=label||say('Düzenlenemez (otomatik veya salt okunur)','Read-only (auto-calculated)');
   span.title=roLabel;
   span.setAttribute('aria-label',roLabel);
   span.innerHTML=readonlySvg(14);
   return span;
  }
  const btn=document.createElement('button');
  btn.type='button';
  btn.className=('glk-row-edit-btn '+(className||'')).trim();
  const edLabel=label||say('Düzenle','Edit');
  btn.title=edLabel;
  btn.setAttribute('aria-label',edLabel);
  btn.innerHTML=activeSvg(14);
  if(typeof onClick==='function'){
   btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();onClick(e);});
  }
  return btn;
 }
 function htmlButton({editable=true,label='',payload=null,className=''}={}){
  if(!editable){
   const roLabel=label||say('Düzenlenemez (otomatik veya salt okunur)','Read-only (auto-calculated)');
   return `<span class="glk-row-edit-btn is-readonly${className?' '+escAttr(className):''}" aria-disabled="true" title="${escAttr(roLabel)}" aria-label="${escAttr(roLabel)}">${readonlySvg(14)}</span>`;
  }
  const edLabel=label||say('Düzenle','Edit');
  const encoded=payload?escAttr(JSON.stringify(payload)):'';
  return `<button type="button" class="glk-row-edit-btn${className?' '+escAttr(className):''}" title="${escAttr(edLabel)}" aria-label="${escAttr(edLabel)}"${encoded?` data-glk-edit="${encoded}"`:''}>${activeSvg(14)}</button>`;
 }
 return {activeSvg,readonlySvg,createButton,htmlButton};
})();
window.GLKEditIcons=GLKEditIcons;

const AppQuickEditModal=(()=>{
 function ensureDialog(){
  let dialog=document.getElementById('appQuickEditDialog');
  if(!dialog){
   dialog=node('dialog',null,document.body,'app-quick-modal');
   dialog.id='appQuickEditDialog';
   dialog.addEventListener('close',()=>{
    window.LabPreviewRegistry?.revokeScope('labs-manager-modal');
   });
  }
  return dialog;
 }
 function findTopicDef(topicId){
  const all=window.ClinicalProfileWizard?.topics||[];
  for(const t of all){
   if(t.id===topicId)return t;
   if(Array.isArray(t.children)){
    const child=t.children.find(c=>c.id===topicId);
    if(child)return child;
   }
  }
  return null;
 }
 function readTopicAnswers(profile,topicId,recordId){
  const tData=profile?.clinicalWizard?.topics?.[topicId];
  if(!tData)return {};
  if(recordId&&Array.isArray(tData.entries)){
   const rec=tData.entries.find(r=>String(r.id)===String(recordId));
   if(rec)return rec.answers||{};
  }
  return tData.answers||{};
 }
 function renderChecklistField(form,options,currentValues,allowCustom=true){
  const current=new Set((Array.isArray(currentValues)?currentValues:currentValues?[currentValues]:[]).map(v=>legacyCuisineMap[v]||v));
  const searchInp=node('input',null,form,'quick-edit-search');
  searchInp.type='search';searchInp.placeholder=say('Ara...','Search...');
  const listWrap=node('div',null,form,'quick-edit-checklist');
  const extras=[...current].filter(v=>!options.some(o=>o.value===v));
  const allOpts=[...options,...extras.map(v=>({value:v,label:profileChoiceLabel(v)}))];
  const paint=()=>{
   const q=normalizeActivity(searchInp.value);
   listWrap.replaceChildren();
   allOpts.filter(o=>!q||normalizeActivity(o.label+' '+o.value).includes(q)).forEach(o=>{
    const lbl=node('label',null,listWrap,'quick-edit-check-item'+(current.has(o.value)?' is-checked':''));
    const cb=node('input',null,lbl);cb.type='checkbox';cb.value=o.value;cb.checked=current.has(o.value);
    cb.onchange=()=>{if(cb.checked)current.add(o.value);else current.delete(o.value);lbl.classList.toggle('is-checked',cb.checked);};
    node('span',o.label,lbl);
   });
  };
  searchInp.addEventListener('input',paint);
  paint();
  if(allowCustom){
   const addRow=node('div',null,form,'quick-edit-custom-add');
   const customInp=node('input',null,addRow);customInp.type='text';customInp.placeholder=say('Kendi seçeneğini ekle...','Add custom choice...');
   button('+ '+say('Ekle','Add'),addRow,()=>{
    const txt=customInp.value.trim();if(!txt)return;
    const key='custom:'+txt;
    if(!allOpts.some(o=>o.value===key))allOpts.unshift({value:key,label:txt});
    current.add(key);customInp.value='';paint();
   },'app-quick-btn app-quick-btn--mini');
  }
  return ()=>[...current];
 }
 function open(config={}){
  const source=config.source||'quickEdit';
  if(config.kind==='labs'){LabRepositoryModal.open(config.recordId||null,{source,onSaved:config.onSaved});return;}
  if(config.kind==='medicationEdit'){
   const meds=profileProducts(DataManager.getProfile());
   const found=config.medName?meds.find(m=>normalizeActivity(m.name)===normalizeActivity(config.medName)):null;
   window.MedicationEditor?.open(found||null);
   return;
  }
  const dialog=ensureDialog();
  window.LabPreviewRegistry?.revokeScope('labs-manager-modal');
  dialog.replaceChildren();
  const profile=DataManager.getProfile();
  const basic=profile.clinicalWizard?.topics?.basic?.answers||{};
  const res=profile.clinicalWizard?.topics?.restrictions?.answers||{};
  const nut=profile.clinicalWizard?.topics?.nutritionPreferences?.answers||profile.nutritionPreferences||{};

  const header=node('header',null,dialog,'app-quick-modal-header glk-orange-divider glk-orange-divider--heading');
  node('h3',config.title||say('Düzenle','Edit'),header);
  const xBtn=button('×',header,()=>dialog.close(),'app-quick-modal-close');
  xBtn.setAttribute('aria-label',say('Kapat','Close'));

  const form=node('form',null,dialog,'lab-modal-form');
  const errEl=node('p','',form,'lab-modal-error');errEl.hidden=true;
  let commitAction=null;
  let deleteAction=null;
  let cancelLabel=say('Vazgeç','Cancel');

  if(config.kind==='labsManager'){
   cancelLabel=say('Kapat','Close');
   const topBar=node('div',null,form,'quick-edit-toolbar');
   const addLabBtn=button('+ '+say('Tahlil / Belge Ekle','Add Lab / File'),topBar,()=>{
    dialog.close();
    LabRepositoryModal.open(null,{source,onSaved:()=>{if(typeof config.onSaved==='function')config.onSaved();open(config);}});
   },'app-quick-btn app-quick-btn--save');
   addLabBtn.style.width='100%';
   const listWrap=node('div',null,form,'quick-edit-labs-list');
   const paintLabsModal=()=>{
    window.LabPreviewRegistry?.revokeScope('labs-manager-modal');
    listWrap.replaceChildren();
    const labs=window.AppStore?.getLabs?.()||[];
    const excluded=window.HealthReport?.getExcludedLabIds?.()||new Set();
    if(!labs.length){
     node('p',say('Henüz tahlil kaydı yok. Yukarıdan fotoğraf veya PDF ile ekleyebilirsiniz.','No lab records yet. Add one above with a photo or PDF.'),listWrap,'profile-hint');
     return;
    }
    for(const rec of labs){
     const row=node('div',null,listWrap,'quick-edit-record-row is-saved-record');
     const topLine=node('div',null,row,'report-lab-row-top');
     if(config.allowSelection!==false){
      const cb=node('input',null,topLine);cb.type='checkbox';cb.checked=!excluded.has(String(rec.id));
      cb.setAttribute('aria-label',say('Öyküye dahil et: ','Include in story: ')+(rec.answers?.name||''));
      cb.onchange=()=>{
       window.HealthReport?.setLabExcluded?.(rec.id,!cb.checked);
       if(typeof config.onSaved==='function')config.onSaved();
      };
     }
     const info=node('div',null,topLine,'report-lab-info');
     node('strong',rec.answers?.name||say('Tahlil','Lab'),info);
     node('small',[rec.answers?.entryType==='bundle'?say('Toplu Belge','Document Bundle'):'',rec.answers?.date,rec.answers?.value,rec.attachments?.length?`${rec.attachments.length} ${say('belge','file')}`:'',rec.answers?.note].filter(Boolean).join(' · ')||'—',info);
     const act=node('div',null,topLine,'quick-edit-med-actions');
     const eb=GLKEditIcons.createButton({editable:true,label:say('Düzenle','Edit'),onClick:()=>{
      dialog.close();
      LabRepositoryModal.open(rec.id,{source,onSaved:()=>{if(typeof config.onSaved==='function')config.onSaved();open(config);}});
     }});
     const db=trashButton(act,say('Kaydı tüm ekleriyle sil','Delete record and all files'),()=>{
      const attCount=Array.isArray(rec.attachments)?rec.attachments.length:0;
      const recLabel=rec.answers?.bundleTitle||rec.answers?.name||say('Tahlil','Lab');
      const extra=attCount?say(` ve içindeki ${attCount} belge`,` and its ${attCount} attached file(s)`):say(' ve tüm ekleri',' and all attachments');
      UIEnhancer.showConfirm(say(`“${recLabel}” kaydı${extra} kalıcı olarak silinsin mi?`,`Permanently delete “${recLabel}”${extra}?`),async()=>{
       await window.AppStore.deleteLab(rec.id,{source});
       paintLabsModal();
       if(typeof config.onSaved==='function')config.onSaved();
      },say('Kaydı tüm ekleriyle sil','Delete record and all files'),say('Tamamen Sil','Delete Permanently'));
     });
     act.append(eb,db);
     if(Array.isArray(rec.attachments)&&rec.attachments.length){
      const strip=node('div',null,row,'lab-card-attachments');
      window.LabAttachmentStore?.getByLabId(rec.id).then(items=>{
       if(!row.isConnected||!dialog.open)return;
       strip.replaceChildren();
       for(const att of items){
        if(String(att.type||'').startsWith('image/')&&att.blob){
         const url=window.LabPreviewRegistry?.create(att.blob,'labs-manager-modal')||'';
         const b=button('',strip,()=>openAttachmentLightbox(att),'lab-mini-thumb-btn');
         const img=node('img',null,b,'lab-mini-thumb');img.src=url;img.alt=att.name;
        }else{
         const b=button('',strip,()=>openAttachmentLightbox(att),'lab-mini-pdf-btn');
         b.innerHTML='<i class="ph-fill ph-file-pdf" aria-hidden="true"></i><span>'+esc(att.name)+'</span>';
        }
       }
      }).catch(()=>{});
     }
    }
   };
   paintLabsModal();
  }else if(config.kind==='repeatManager'&&config.topicId){
   cancelLabel=say('Kapat','Close');
   const topicDef=findTopicDef(config.topicId);
   const topBar=node('div',null,form,'quick-edit-toolbar');
   const addBtn=button('+ '+say('Yeni Kayıt Ekle','Add New Entry'),topBar,()=>{
    open({kind:'repeatRecord',topicId:config.topicId,recordId:null,title:(en()?topicDef?.label?.en:topicDef?.label?.tr)||config.title,source,onSaved:config.onSaved});
   },'app-quick-btn app-quick-btn--save');
   addBtn.style.width='100%';
   const listWrap=node('div',null,form,'quick-edit-meds');
   const paintEntries=()=>{
    listWrap.replaceChildren();
    const fresh=DataManager.getProfile();
    const entries=fresh.clinicalWizard?.topics?.[config.topicId]?.entries||[];
    if(!entries.length){node('p',say('Kayıt bulunmuyor.','No entries yet.'),listWrap,'profile-hint');return;}
    for(const rec of entries){
     const row=node('div',null,listWrap,'quick-edit-med-row');
     const nameStr=recordName(topicDef||{id:config.topicId},rec)||say('Kayıt','Entry');
     const subBits=Object.entries(rec.answers||{}).filter(([k,v])=>!['name','relative','conditionDetails'].includes(k)&&hasAnswer(v)).slice(0,2).map(([,v])=>answerText(v));
     const info=node('div',null,row,'report-lab-info');
     node('strong',nameStr,info);
     if(subBits.length)node('small',subBits.join(' · '),info);
     const act=node('div',null,row,'quick-edit-med-actions');
     const eb=GLKEditIcons.createButton({editable:true,label:say('Düzenle','Edit'),onClick:()=>{
      open({kind:'repeatRecord',topicId:config.topicId,recordId:rec.id,title:nameStr,source,onSaved:config.onSaved});
     }});
     const db=trashButton(act,say('Sil','Delete'),()=>{
      UIEnhancer.showConfirm(say(`“${nameStr}” kaydı silinsin mi?`,`Delete “${nameStr}”?`),()=>{
       window.AppStore.deleteTopicRecord(config.topicId,rec.id,{source});
       paintEntries();
       if(typeof config.onSaved==='function')config.onSaved();
      },say('Kaydı sil','Delete entry'),say('Sil','Delete'));
     });
     act.append(eb,db);
    }
   };
   paintEntries();
  }else if(config.kind==='repeatRecord'&&config.topicId){
   const topicDef=findTopicDef(config.topicId);
   const existingAnswers=config.recordId?clone(readTopicAnswers(profile,config.topicId,config.recordId)):{};
   const qs=config.topicId==='otherCondition'
    ? [{id:'name',tr:'Sağlık durumu adı',en:'Condition name',type:'text'},...(topicDef?.questions||[])]
    : (topicDef?.questions||[]);
   const readers=[];
   for(const q of qs){
    if(q.hiddenInput||q.type==='medLink')continue;
    const lblText=en()?q.en:q.tr;
    const fKey=config.topicId+'.'+q.id;
    const presetList=fieldLists[fKey];
    if(q.type==='single'){
     const row=node('label',lblText,form,'lab-modal-field');
     const sel=node('select',null,row);
     const bOpt=node('option',say('Seç','Select'),sel);bOpt.value='';
     (q.options||[]).filter(o=>!['unknown','later'].includes(o[0])).forEach(o=>{const opt=node('option',o[en()?2:1],sel);opt.value=o[0];});
     sel.value=existingAnswers[q.id]||'';
     readers.push(()=>[q.id,sel.value]);
    }else if(q.type==='multi'||(q.type==='text'&&presetList&&fKey!=='tests.name'&&fKey!=='family.relative')){
     const sec=node('div',null,form,'lab-modal-field');
     node('span',lblText,sec,'lab-upload-title');
     const opts=q.type==='multi'
      ? (q.options||[]).filter(o=>!['unknown','later'].includes(o[0])).map(o=>({value:o[0],label:o[en()?2:1]}))
      : presetList.map(v=>({value:v,label:profileChoiceLabel(v)}));
     const readFn=renderChecklistField(sec,opts,existingAnswers[q.id],true);
     readers.push(()=>[q.id,readFn()]);
    }else{
     if(fKey==='tests.name'){
      const row=node('div',null,form,'lab-modal-field');
      const fid='qe-lab-name-'+(++accordionSequence);
      const fl=node('label',lblText,row);fl.htmlFor=fid;
      const inp=node('input',null,row);inp.id=fid;inp.type='search';
      inp.setAttribute('aria-label',lblText);
      inp.value=Array.isArray(existingAnswers[q.id])?existingAnswers[q.id].join(', '):(existingAnswers[q.id]??'');
      attachLabNamePicker(inp);
      readers.push(()=>[q.id,inp.value.trim()]);
     }else{
      const row=node('label',lblText,form,'lab-modal-field');
      const inp=node('input',null,row);
      inp.type=['date','number','time'].includes(q.type)?q.type:'text';
      if(q.type==='number'){inp.min='0';inp.step='any';inp.inputMode='decimal';}
      inp.value=Array.isArray(existingAnswers[q.id])?existingAnswers[q.id].join(', '):(existingAnswers[q.id]??'');
      if(presetList){
       const dlId='qe-dl-'+config.topicId+'-'+q.id;
       let dl=document.getElementById(dlId);
       if(!dl){dl=node('datalist',null,document.body);dl.id=dlId;presetList.forEach(v=>{const o=node('option',null,dl);o.value=v;});}
       inp.setAttribute('list',dlId);
      }
      readers.push(()=>[q.id,inp.value.trim()]);
     }
    }
   }
   commitAction=()=>{
    const next={...existingAnswers};
    for(const read of readers){const [k,v]=read();next[k]=v;}
    if(config.topicId==='tests'&&next.name){
     next.name=persistCustomLabNameIfNeeded(next.name,source);
    }
    window.AppStore.saveTopicRecord(config.topicId,config.recordId||null,next,{source});
   };
   if(config.recordId){
    deleteAction=()=>{
     UIEnhancer.showConfirm(say('Bu kayıt silinsin mi?','Delete this record?'),()=>{
      window.AppStore.deleteTopicRecord(config.topicId,config.recordId,{source});
      dialog.close();
      if(typeof config.onSaved==='function')config.onSaved();
     },say('Kaydı sil','Delete record'),say('Sil','Delete'));
    };
   }
  }else if(config.kind==='tracking'&&config.moduleId){
   const mod=modules.find(m=>m[0]===config.moduleId);
   const activeNow=isActive(config.moduleId,profile);
   const pausedNow=profile.moduleReminderPause?.[config.moduleId]===true;
   const row=node('label',null,form,'quick-edit-check-item'+(activeNow?' is-checked':''));
   const cb=node('input',null,row);cb.type='checkbox';cb.checked=activeNow;
   node('span',say('Takip aktif','Tracking active'),row);
   const pauseRow=node('label',null,form,'quick-edit-check-item');
   const pauseCb=node('input',null,pauseRow);pauseCb.type='checkbox';pauseCb.checked=pausedNow;
   node('span',say('Pasifken hatırlatmaları da durdur','Also pause reminders while inactive'),pauseRow);
   const syncVis=()=>{pauseRow.hidden=cb.checked;row.classList.toggle('is-checked',cb.checked);};
   cb.onchange=syncVis;syncVis();
   commitAction=()=>{
    window.AppStore.updateProfile(p=>{
     p.modulePreferences ||= {};
     p.modulePreferences[config.moduleId]=cb.checked;
     p.moduleReminderPause ||= {};
     p.moduleReminderPause[config.moduleId]=cb.checked?false:pauseCb.checked;
     if(config.moduleId==='sleep'){
      const sl=(p.clinicalWizard.topics.sleep ||= {answers:{}});sl.answers ||= {};
      sl.answers.track=cb.checked?'yes':'no';
      sl.answers.recordTimes=cb.checked?'yes':'no';
     }
    },{source,scope:'tracking',fieldKey:'modulePreferences.'+config.moduleId});
    applyModules();
   };
  }else if(config.kind==='conditions'){
   const group=window.ClinicalProfileWizard?.topics?.find(t=>t.id==='conditions');
   const children=(group?.children||[]).filter(t=>t.id!=='otherCondition');
   const topicsMap=profile.clinicalWizard?.topics||{};
   const activeSet=new Set(children.filter(t=>['current','past'].includes(topicsMap[t.id]?.answers?.status)).map(t=>t.id));
   const searchInp=node('input',null,form,'quick-edit-search');
   searchInp.type='search';searchInp.placeholder=say('Kronik hastalık ara...','Search chronic condition...');
   const listWrap=node('div',null,form,'quick-edit-checklist');
   const paintList=()=>{
    const q=normalizeActivity(searchInp.value);
    listWrap.replaceChildren();
    children.filter(t=>!q||normalizeActivity(t.label.tr+' '+t.label.en).includes(q)).slice(0,50).forEach(t=>{
     const lbl=node('label',null,listWrap,'quick-edit-check-item'+(activeSet.has(t.id)?' is-checked':''));
     const cb=node('input',null,lbl);cb.type='checkbox';cb.checked=activeSet.has(t.id);
     cb.onchange=()=>{if(cb.checked)activeSet.add(t.id);else activeSet.delete(t.id);lbl.classList.toggle('is-checked',cb.checked);};
     node('span',en()?t.label.en:t.label.tr,lbl);
    });
   };
   searchInp.addEventListener('input',paintList);
   paintList();
   commitAction=()=>{
    window.AppStore.updateProfile(p=>{
     const tMap=(p.clinicalWizard.topics ||= {});
     const ci=(tMap.conditionsIntro ||= {answers:{}});ci.answers ||= {};
     if(activeSet.size>0)ci.answers.hasChronic='yes';
     for(const t of children){
      if(activeSet.has(t.id)){
       const row=(tMap[t.id] ||= {answers:{}});row.answers ||= {};
       if(!['current','past'].includes(row.answers.status))row.answers.status='current';
      }else if(tMap[t.id]?.answers&&['current','past'].includes(tMap[t.id].answers.status)){
       tMap[t.id]={answers:{}};
      }
     }
    },{source,scope:'conditions',fieldKey:'conditions'});
   };
  }else if(config.kind==='medicines'){
   cancelLabel=say('Kapat','Close');
   const meds=profileProducts(profile);
   const listWrap=node('div',null,form,'quick-edit-meds');
   if(!meds.length)node('p',say('Kayıtlı ilaç veya takviye yok.','No medicines or supplements recorded.'),listWrap,'profile-hint');
   meds.forEach(m=>{
    const row=node('div',null,listWrap,'quick-edit-med-row');
    node('span',[m.name,m.strengthText].filter(Boolean).join(' · '),row);
    const act=node('div',null,row,'quick-edit-med-actions');
    const eb=GLKEditIcons.createButton({editable:true,label:say('Düzenle','Edit'),onClick:()=>{dialog.close();window.MedicationEditor?.open(m);}});
    const db=trashButton(act,say('Sil','Delete'),()=>{dialog.close();window.MedicationEditor?.remove(m.name);});
    act.append(eb,db);
   });
   const addBtn=button('+ '+say('Yeni İlaç / Takviye Ekle','Add Medicine / Supplement'),form,()=>{dialog.close();window.MedicationEditor?.open();},'app-quick-btn app-quick-btn--save');
   addBtn.style.width='100%';
  }else{
   // Universal schema-driven field editor: supports { fieldKey } or { topicId, questionId, recordId }
   let topicId=config.topicId||'',questionId=config.questionId||'';
   if(config.fieldKey&&(!topicId||!questionId)){
    const dot=String(config.fieldKey).indexOf('.');
    if(dot>0){topicId=config.fieldKey.slice(0,dot);questionId=config.fieldKey.slice(dot+1);}
   }
   const fk=topicId&&questionId?`${topicId}.${questionId}`:(config.fieldKey||'');
   const recordId=config.recordId||null;
   const topicDef=findTopicDef(topicId);
   const qDef=topicDef?.questions?.find(q=>q.id===questionId)||null;
   const answers=readTopicAnswers(profile,topicId,recordId);
   const curVal=fk==='basic.name'?(basic.name??profile.name??'')
    : fk==='basic.birth'?(basic.birth??profile.birth??'')
    : fk==='basic.height'?(basic.height??profile.height??'')
    : fk==='basic.weight'?(basic.weight??profile.weight??'')
    : fk==='basic.waist'?(basic.waist??profile.waist??'')
    : fk==='basic.sex'?(basic.sex||({kadın:'female',erkek:'male',female:'female',male:'male',other:'other'})[profile.gender]||'')
    : fk==='basic.workField'?(basic.workField??profile.workField??'')
    : fk==='restrictions.waterTarget'?(res.waterTarget??profile.waterTarget??'')
    : fk==='restrictions.calorieTarget'?(res.calorieTarget??profile.calorieTarget??'')
    : fk==='restrictions.exerciseTarget'?(res.exerciseTarget??profile.exerciseTarget??'')
    : fk==='nutritionPreferences.preferences'?(nut.preferences||[])
    : fk==='nutritionPreferences.avoid'?(nut.avoid||[])
    : fk==='nutritionPreferences.calorieContext'?(nut.calorieContext||'')
    : answers[questionId];
   const fieldLabel=config.title||(qDef?(en()?qDef.en:qDef.tr):fk);

   if(fk==='basic.sex'){
    const row=node('label',say('Cinsiyet','Sex'),form,'lab-modal-field');
    const sel=node('select',null,row);
    [['',say('Seç','Select')],['female',say('Kadın','Female')],['male',say('Erkek','Male')],['other',say('Diğer','Other')]].forEach(([v,lbl])=>{const o=node('option',lbl,sel);o.value=v;});
    sel.value=curVal||'';
    commitAction=()=>window.AppStore.setField('basic.sex',sel.value,{source});
   }else if(fk==='nutritionPreferences.preferences'||fk==='nutritionPreferences.avoid'){
    const catalogs=typeof FoodLists!=='undefined'?FoodLists.allCatalogs():[];
    const baseOpts=fk==='nutritionPreferences.preferences'
     ? [...new Set([...catalogs.map(c=>c.group==='country'?c.tr:c.id==='mediterranean'?'Akdeniz tipi beslenme':c.tr),...(fieldLists['nutritionPreferences.preferences']||[])])]
     : (fieldLists['nutritionPreferences.avoid']||[]);
    const readFn=renderChecklistField(form,baseOpts.map(v=>({value:v,label:profileChoiceLabel(v)})),curVal,true);
    commitAction=()=>window.AppStore.setField(fk,readFn(),{source});
   }else if(fk==='nutritionPreferences.calorieContext'){
    const row=node('label',say('Kalori hesabını etkileyen dönem','Calorie estimation context'),form,'lab-modal-field');
    const sel=node('select',null,row);
    [['',say('Seç','Select')],['usual',say('Yok (gebelik / emzirme yok)','None (neither pregnant nor breastfeeding)')],['pregnant',say('Gebelik','Pregnancy')],['breastfeeding',say('Emzirme','Breastfeeding')]].forEach(([v,lbl])=>{const o=node('option',lbl,sel);o.value=v;});
    sel.value=curVal||'';
    commitAction=()=>window.AppStore.setField(fk,sel.value,{source});
   }else if(fk==='dailyActivity.activityLevel'){
    const row=node('label',say('Günlük hareket düzeyi','Daily activity level'),form,'lab-modal-field');
    const sel=node('select',null,row);
    [['',say('Seç','Select')],['sedentary',say('Çoğunlukla oturarak','Mostly seated')],['light',say('Hafif hareketli','Lightly active')],['active',say('Hareketli','Active')],['veryactive',say('Çok hareketli / yoğun antrenman','Very active / intensive training')]].forEach(([v,lbl])=>{const o=node('option',lbl,sel);o.value=v;});
    sel.value=curVal||profile.lifestyleType||'';
    commitAction=()=>window.AppStore.setField(fk,sel.value,{source});
   }else if(fk==='dailyActivity.catalogueIds'){
    const actCollator=new Intl.Collator(en()?'en':'tr',{sensitivity:'base',numeric:true});
    const entries=catalogueGroups().flatMap(([,rows])=>rows).sort((a,b)=>actCollator.compare(activityItemLabel(a),activityItemLabel(b)));
    const readFn=renderChecklistField(form,entries.map(x=>({value:x.id,label:activityItemLabel(x)})),curVal||[],false);
    commitAction=()=>window.AppStore.setField(fk,readFn(),{source});
   }else if(fk==='dailyActivity.customActivities'){
    const currentList=Array.isArray(curVal)?clone(curVal):[];
    const listEl=node('div',null,form,'quick-edit-meds');
    const paintCustom=()=>{
     listEl.replaceChildren();
     if(!currentList.length)node('p',say('Özel aktivite yok.','No custom activities.'),listEl,'profile-hint');
     currentList.forEach((item,idx)=>{
      const row=node('div',null,listEl,'quick-edit-med-row');
      node('span',item.name||'—',row);
      trashButton(row,say('Sil','Delete'),()=>{currentList.splice(idx,1);paintCustom();});
     });
    };
    paintCustom();
    const addRow=node('div',null,form,'quick-edit-custom-add');
    const customInp=node('input',null,addRow);customInp.type='text';customInp.placeholder=say('Yeni aktivite adı...','New activity name...');
    button('+ '+say('Ekle','Add'),addRow,()=>{const n=customInp.value.trim();if(!n)return;currentList.push({name:n,type:'walking'});customInp.value='';paintCustom();},'app-quick-btn app-quick-btn--mini');
    commitAction=()=>window.AppStore.setField(fk,currentList,{source});
   }else if(fk==='restrictions.exerciseTarget'||fk==='dailyActivity.duration'||fk==='sport.duration'){
    const row=node('div',null,form,'lab-modal-field');
    node('label',fieldLabel,row);
    const inp=node('input',null,row);inp.type='number';inp.min='1';inp.step='any';inp.inputMode='decimal';
    let canonical=String(curVal??'');
    attachDurationUnitSwitcher(row,inp,()=>canonical,mins=>{canonical=mins;});
    commitAction=()=>{
     if(canonical!==''&&!(Number(canonical)>0))throw new Error(say('Pozitif bir sayı girin.','Enter a positive number.'));
     window.AppStore.setField(fk,canonical,{source,recordId});
    };
   }else if(fk==='restrictions.waterTarget'||fk==='restrictions.fluidAmount'||fk==='kidney.fluidAmount'){
    const row=node('div',null,form,'lab-modal-field');
    node('label',fieldLabel,row);
    const inp=node('input',null,row);inp.type='number';inp.min='1';inp.step='any';inp.inputMode='decimal';
    let canonical=String(curVal??'');
    attachVolumeUnitSwitcher(row,inp,()=>canonical,ml=>{canonical=ml;});
    commitAction=()=>{
     if(canonical!==''&&!(Number(canonical)>0))throw new Error(say('Pozitif bir sayı girin.','Enter a positive number.'));
     window.AppStore.setField(fk,canonical,{source,recordId});
    };
   }else if(qDef?.type==='medLink'){
    const meds=profileProducts(profile);
    const opts=[{value:'none',label:say('Yok / Kullanmıyorum','None / I do not use any')},...meds.map(m=>({value:m.wizardSourceId||m.name,label:m.name}))];
    const readFn=renderChecklistField(form,opts,curVal||[],false);
    commitAction=()=>window.AppStore.setField(fk,readFn(),{source,recordId});
   }else if(qDef?.type==='multi'||(fieldLists[fk]&&fk!=='tests.name'&&fk!=='family.relative')){
    const opts=qDef?.type==='multi'
     ? (qDef.options||[]).filter(o=>!['unknown','later'].includes(o[0])).map(o=>({value:o[0],label:o[en()?2:1]}))
     : (fieldLists[fk]||[]).map(v=>({value:v,label:profileChoiceLabel(v)}));
    const readFn=renderChecklistField(form,opts,curVal,true);
    commitAction=()=>window.AppStore.setField(fk,readFn(),{source,recordId});
   }else if(qDef?.type==='single'){
    const row=node('label',fieldLabel,form,'lab-modal-field');
    const sel=node('select',null,row);
    const blank=node('option',say('Seç','Select'),sel);blank.value='';
    (qDef.options||[]).filter(o=>!['unknown','later'].includes(o[0])).forEach(o=>{const opt=node('option',o[en()?2:1],sel);opt.value=o[0];});
    sel.value=curVal||'';
    let customInp=null;
    if((qDef.options||[]).some(o=>o[0]==='other')){
     const cWrap=node('label',say('Açıklama (Diğer)','Custom detail'),form,'lab-modal-field');
     customInp=node('input',null,cWrap);customInp.type='text';customInp.value=answers[questionId+'Custom']||'';
     const syncC=()=>{cWrap.hidden=sel.value!=='other';};
     sel.addEventListener('change',syncC);syncC();
    }
    commitAction=()=>{
     window.AppStore.setField(fk,sel.value,{source,recordId});
     if(customInp&&sel.value==='other')window.AppStore.setField(`${topicId}.${questionId}Custom`,customInp.value.trim(),{source,recordId});
    };
   }else{
    const inputType=fk==='basic.birth'||qDef?.type==='date'?'date'
     : qDef?.type==='time'?'time'
     : (['basic.height','basic.weight','basic.waist','restrictions.calorieTarget','restrictions.otherDrinksMl'].includes(fk)||qDef?.type==='number')?'number'
     : 'text';
    const isLabNameField=fk==='tests.name';
    const row=node(isLabNameField?'div':'label',isLabNameField?null:fieldLabel,form,'lab-modal-field');
    const inp=node('input',null,row);inp.type=isLabNameField?'search':inputType;
    if(isLabNameField){
     const fid='qe-lab-name-'+(++accordionSequence);
     inp.id=fid;inp.setAttribute('aria-label',fieldLabel);
     const fl=node('label',fieldLabel,null);fl.htmlFor=fid;
     row.insertBefore(fl,inp);
    }
    if(inputType==='number'){inp.min='0';inp.step='any';inp.inputMode='decimal';}
    inp.value=Array.isArray(curVal)?curVal.join(', '):(curVal??'');
    if(isLabNameField)attachLabNamePicker(inp);
    commitAction=()=>{
     const v=inp.value.trim();
     if(inputType==='number'&&v!==''&&!(Number(v.replace(',','.'))>0))throw new Error(say('Geçerli bir pozitif değer girin.','Enter a valid positive number.'));
     if(fk==='basic.height'&&v!==''&&(Number(v.replace(',','.'))<30||Number(v.replace(',','.'))>300))throw new Error(say('Geçersiz boy değeri (30–300 cm).','Invalid height (30–300 cm).'));
     if(fk==='basic.birth'&&v&&v>new Date().toLocaleDateString('en-CA'))throw new Error(say('Doğum tarihi gelecekte olamaz.','Date of birth cannot be in the future.'));
     const finalVal=isLabNameField&&v?persistCustomLabNameIfNeeded(v,source):v;
     window.AppStore.setField(fk,finalVal,{source,recordId});
    };
   }
   if(fk&&!['basic.name','basic.birth','basic.sex','basic.height','basic.weight'].includes(fk)&&hasAnswer(curVal)){
    deleteAction=()=>{
     const emptyVal=Array.isArray(curVal)?[]:'';
     window.AppStore.setField(fk,emptyVal,{source,recordId});
     dialog.close();
     if(typeof config.onSaved==='function')config.onSaved();
    };
   }
  }

  const actions=node('div',null,form,'app-quick-modal-actions');
  if(deleteAction){
   const delBtn=button('',actions,deleteAction,'app-quick-btn app-quick-btn--danger');
   delBtn.innerHTML='<i class="ph-bold ph-trash" aria-hidden="true"></i><span>'+say('Sil','Delete')+'</span>';
  }
  button(cancelLabel,actions,()=>dialog.close(),'app-quick-btn app-quick-btn--cancel');
  if(commitAction){
   const saveBtn=button(say('Kaydet','Save'),actions,()=>{
    try{
     commitAction();
     const cb=config.onSaved;
     dialog.close();
     if(typeof cb==='function')cb();
    }catch(err){
     errEl.textContent=err?.message||say('Kaydedilemedi.','Could not save.');errEl.hidden=false;
    }
   },'app-quick-btn app-quick-btn--save');
   form.addEventListener('submit',e=>{e.preventDefault();saveBtn.click();});
  }

  if(!dialog.open)dialog.showModal();
  window.GLKTransition?.enter(dialog);
  setTimeout(()=>form.querySelector('input:not([type="checkbox"]),select')?.focus?.(),40);
 }
 return {open};
})();
window.AppQuickEditModal=AppQuickEditModal;

function renderSummary(parent){
 const body=section(say('Profil özeti','Profile summary'),parent,false,'summary');
 const report=node('div',null,body,'profile-summary-report');report.id='profileSummaryReport';
 const card=(title,rows,targetParent=report,headerEdit=null)=>{
  const article=node('article',null,targetParent,'profile-summary-card');
  const hRow=node('div',null,article,'profile-summary-card-head');
  node('h4',title,hRow);
  if(typeof headerEdit==='function'){
   hRow.appendChild(GLKEditIcons.createButton({editable:true,label:say('Düzenle: ','Edit: ')+title,onClick:headerEdit,className:'summary-quick-edit-btn'}));
  }
  const dl=node('dl',null,article,'profile-summary-rows');
  for(const rowSpec of rows){
   const [label,value,editFn]=rowSpec;
   const row=node('div',null,dl,'profile-summary-row');
   node('dt',label,row);
   const dd=node('dd',null,row);
   node('span',String(value),dd,'profile-summary-val');
   const isEditable=typeof editFn==='function';
   dd.appendChild(GLKEditIcons.createButton({
    editable:isEditable,
    label:isEditable?(say('Düzenle: ','Edit: ')+label):(say('Salt okunur / otomatik hesaplanır: ','Read-only / auto-calculated: ')+label),
    onClick:isEditable?editFn:null,
    className:'summary-quick-edit-btn'
   }));
  }
  return article;
 };
 refreshSummary=()=>{
  report.replaceChildren();const profile=summaryProfile();
  const head=node('div',null,report,'profile-summary-heading glk-orange-divider glk-orange-divider--heading');node('h3',say('KİŞİSEL PROFİL RAPORU','PERSONAL PROFILE REPORT'),head);
  const state=node('p',changed.size?say('Ekrandaki yanıtlar • Kaydedilmemiş değişiklikler var','Current answers • Unsaved changes'):say('Kaydedilmiş profil bilgileri','Saved profile information'),head,'profile-summary-save-state');
  state.setAttribute('role','status');
  const cards=window.ClinicalProfileWizard.reportCards(profile,en()).filter(c=>!['medications','supplementProducts','purpose','conditionsIntro','tests'].includes(c.id));
  for(const data of cards){
   const itemList=Array.isArray(data.items)&&data.items.length
    ? data.items
    : data.parts.map(part=>{const i=part.indexOf(': ');return {label:i<0?say('Bilgi','Information'):part.slice(0,i),value:i<0?part:part.slice(i+2),topicId:data.id,questionId:null,recordId:data.recordId||null,editable:false};});
   const rows=itemList.map(item=>{
    const val=profileReportValue(item.value);
    const editFn=(item.editable&&item.topicId&&item.questionId)
     ? ()=>AppQuickEditModal.open({topicId:item.topicId,questionId:item.questionId,recordId:item.recordId||null,title:item.label,source:'profileSummary'})
     : null;
    return [item.label,val,editFn];
   });
   if(data.id==='basic'){
    const a=profile.clinicalWizard.topics.basic.answers||{};
    const result=window.BodyTracker?.estimateFat(a.waist,profile);
    rows.push(
     [say('Bel çevresi','Waist circumference'),a.waist?a.waist+' cm':'—',()=>AppQuickEditModal.open({fieldKey:'basic.waist',title:say('Bel çevresi (cm)','Waist circumference (cm)'),source:'profileSummary'})],
     [say('Tahmini yağ oranı · RFM','Estimated body fat · RFM'),result?.value>0?'≈ '+result.value+' %':'—',null]
    );
   }
   const headerAction=data.repeat
    ? ()=>AppQuickEditModal.open({kind:'repeatManager',topicId:data.id,title:profileReportValue(data.title),source:'profileSummary'})
    : null;
   if(rows.length)card(profileReportValue(data.title),rows,report,headerAction);
  }
  const preferences=profile.clinicalWizard.topics.nutritionPreferences?.answers||{};
  const foodRows=[];
  for(const [key,tr,english] of [['preferences','Beslenme tercihleri','Food preferences'],['avoid','Kaçınılan yiyecekler','Foods avoided']])if(hasAnswer(preferences[key]))foodRows.push([say(tr,english),answerText(preferences[key]),()=>AppQuickEditModal.open({fieldKey:'nutritionPreferences.'+key,title:say(tr,english),source:'profileSummary'})]);
  if(hasAnswer(preferences.calorieContext)){const contexts={usual:say('Yok (gebelik / emzirme yok)','None (neither pregnant nor breastfeeding)'),pregnant:say('Gebelik','Pregnancy'),breastfeeding:say('Emzirme','Breastfeeding')};foodRows.push([say('Kalori hesabını etkileyen dönem','Calorie estimation context'),contexts[preferences.calorieContext]||preferences.calorieContext,()=>AppQuickEditModal.open({fieldKey:'nutritionPreferences.calorieContext',title:say('Kalori hesabını etkileyen dönem','Calorie estimation context'),source:'profileSummary'})]);}
  if(foodRows.length)card(say('Beslenme tercihleri','Food preferences'),foodRows,report,()=>AppQuickEditModal.open({fieldKey:'nutritionPreferences.preferences',title:say('Beslenme tercihleri','Food preferences'),source:'profileSummary'}));
  const labs=window.AppStore?.getLabs(profile)||[];
  const labRows=labs.length
   ? labs.map(l=>[l.answers?.name||say('Tahlil','Lab'),[l.answers?.entryType==='bundle'?say('Toplu Belge','Document Bundle'):'',l.answers?.date,l.answers?.value,l.attachments?.length?`${l.attachments.length} ${say('belge','file')}`:''].filter(Boolean).join(' · ')||'—',()=>LabRepositoryModal.open(l.id,{source:'profileSummary'})])
   : [[say('Durum','Status'),say('Henüz tahlil eklenmedi','No lab records yet'),null]];
  card(say('Tahliller ve kontroller','Tests and checkups'),labRows,report,()=>AppQuickEditModal.open({kind:'labsManager',allowSelection:false,title:say('Tahliller ve kontroller','Tests and checkups'),source:'profileSummary'}));
  const products=profileProducts(profile);
  if(products.length){
   const group=node('section',null,report,'profile-summary-product-group');node('h3',say('Vitamin/İlaçlar','Vitamins/Medicines'),group,'glk-orange-divider glk-orange-divider--heading-tight');
   const frequencies={daily:say('Her gün','Daily'),days:say('Belirli günler','Selected days'),occasional:say('Ara sıra','Occasionally'),needed:say('Gerektiğinde','As needed')};
   const timings={once_daily:say('Günde 1 / Tek Doz','Once daily (1x)'),morning_single:say('Günde 1 / Tek Doz','Once daily (1x)'),with_meal:say('Öğünle','With meal'),before_meal:say('Öğün Öncesi','Before meal'),after_meal:say('Öğün Sonrası','After meal'),with_activity:say('Aktiviteyle','With activity'),evening:say('Akşam','Evening'),as_needed:say('Gerektiğinde','As needed'),any:say('Genel','General')};
   for(const product of products){const rows=[];
    const openMed=()=>window.MedicationEditor?.open(product);
    const timingLabel=timings[product.usageTiming]||window.CentralMedTracker?.timingShortTag?.(product)||'';
    const targetVal=(Number.isInteger(Number(product.dailyTarget))&&Number(product.dailyTarget)>=1)?`${product.dailyTarget} ${say('doz/gün','doses/day')}`:'';
    for(const [tr,english,value] of [['Güç / gramaj','Strength',product.strengthText],['Kullanım miktarı','Intake amount',product.intakeAmount],['Kullanım zamanlaması','Usage timing',timingLabel],['Günlük hedef','Daily target',targetVal],['Kullanım periyodu','Frequency',frequencies[product.frequency]||product.frequency],['Saatler','Times',(product.intakeTimes||[]).join(', ')||product.time]])if(value)rows.push([say(tr,english),value,openMed]);
    if(product.scheduleDays?.length)rows.push([say('Kullanım günleri','Scheduled days'),product.scheduleDays.map(day=>say(['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'][day],['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][day])).join(', '),openMed]);
    if(product.displayAreas?.length)rows.push([say('Göründüğü modüller','Visible in modules'),product.displayAreas.map(id=>{const m=modules.find(m=>m[0]===id);return m?say(m[1],m[2]):id;}).join(', '),openMed]);
    if(product._profilePending)rows.push([say('Durum','Status'),say('Kullanım bilgileri kontrol edilmeli','Usage details need review'),openMed]);
    card(product.name,rows.length?rows:[[say('Ürün','Product'),product.name,openMed]],group,openMed);
   }
  }
  if(!cards.length&&!foodRows.length&&!products.length)node('p',say('Henüz profil sorularına yanıt girilmedi.','No profile questions have been answered yet.'),report,'profile-hint');
  card(say('Takip tercihleri','Tracking preferences'),modules.map(([id,tr,english])=>[say(tr,english),isActive(id,profile)?say('Aktif','Active'):profile.moduleReminderPause?.[id]?say('Pasif • hatırlatmalar durduruldu','Inactive • reminders paused'):say('Pasif','Inactive'),()=>AppQuickEditModal.open({kind:'tracking',moduleId:id,title:say(tr,english),source:'profileSummary'})]));
 };
 refreshSummary();
}

function render(){
 refreshSuggestions=()=>{};refreshSummary=()=>{};conditionChecks=[];productPainters=[];completionFields=[];completionSections=[];
 const root=document.getElementById('profilePageContent');root.replaceChildren();
 node('p',say('ÖLÇÜMLERİNİZİ TAKİP İÇİN BİLGİLERİNİZİ EKSİKSİZ DOLDURUNUZ','PLEASE COMPLETE YOUR INFORMATION TO TRACK YOUR MEASUREMENTS'),root,'profile-completion-message');
 const guidanceBox=node('div',null,root,'profile-guidance-card');
 const legendRow=node('div',null,guidanceBox,'profile-completion-legend');
 const doneLeg=node('span',null,legendRow,'profile-legend-item');
 node('span','✓',doneLeg,'profile-legend-badge profile-legend-badge--done');
 node('span',say('Tamamlanan alan / bölüm','Completed field / section'),doneLeg);
 const missBtn=button('',legendRow,()=>jumpToNextMissingField(null),'profile-legend-item profile-legend-item--missing');
 missBtn.id='profileMissingSummaryBtn';
 const missBadge=node('span','0',missBtn,'profile-legend-badge profile-legend-badge--missing');
 missBadge.id='profileMissingSummaryBadge';
 const missText=node('span',say('Eksik alan sayısı','Missing field count'),missBtn,'profile-legend-text');
 missText.id='profileMissingSummaryText';
 const privacyRow=node('div',null,guidanceBox,'profile-privacy-note');
 const shield=node('i',null,privacyRow,'ph-fill ph-shield-check');shield.setAttribute('aria-hidden','true');
 const privacyBody=node('div',null,privacyRow,'profile-privacy-body');
 node('span',say('Verileriniz yalnızca bu cihazda saklanır.','Your data is stored only on this device.'),privacyBody,'profile-privacy-line');
 const statusBar=node('div',null,root,'profile-status-bar');
 const status=node('p','',statusBar,'profile-status');status.id='profilePageStatus';status.setAttribute('role','status');
 const topics=window.ClinicalProfileWizard.topics;
 topicSection(topics.find(t=>t.id==='basic'),root);
 const settings=section(say('Tercih ve Takiplerim','My Preferences and Tracking'),root,false,'settings');
 const settingsDetails=settings.parentElement;
 let trackingCard;
 const isStepAnswered=id=>{
  const t=draft.clinicalWizard.topics||{};
  if(id==='topic-sleep')return hasAnswer(t.sleep?.answers?.wake)||hasAnswer(t.sleep?.answers?.bed);
  if(id==='topic-dailyActivity')return hasAnswer(t.dailyActivity?.answers?.activityLevel)||(t.dailyActivity?.answers?.catalogueIds||[]).length>0||hasAnswer(t.restrictions?.answers?.exerciseTarget);
  if(id==='topic-restrictions')return hasAnswer(t.restrictions?.answers?.waterTarget)||hasAnswer(t.restrictions?.answers?.calorieTarget)||hasAnswer(t.restrictions?.answers?.fluidPlan);
  if(id==='topic-nutritionPreferences')return hasAnswer(t.nutritionPreferences?.answers?.preferences)||hasAnswer(t.nutritionPreferences?.answers?.avoid);
  if(id==='tracking')return true;
  return false;
 };
 const decoratePreferencesSteps=()=>{
  const steps=[...settings.querySelectorAll(':scope > details.profile-section')].filter(el=>!el.hidden);
  steps.forEach((stepEl,idx)=>{
   stepEl.classList.add('profile-pref-step');
   const stepId=stepEl.id.replace(/^profile-/,'');
   const done=isStepAnswered(stepId);
   stepEl.classList.toggle('is-step-done',done);
   const sum=stepEl.querySelector(':scope > summary');
   if(sum){
    let pill=sum.querySelector('.profile-step-index');
    if(!pill){pill=node('span','',sum,'profile-step-index');sum.insertBefore(pill,sum.firstChild);}
    pill.textContent=`${idx+1}/${steps.length}`;
   }
   const bodyEl=stepEl.querySelector(':scope > .profile-section-body');
   if(bodyEl&&!bodyEl.querySelector('.profile-step-next-row')){
    const nextRow=node('div',null,bodyEl,'profile-step-next-row');
    const isLast=idx===steps.length-1;
    button(isLast?say('Tamamla','Done'):say('Kaydet ve Sonraki Adım','Save & Next Step'),nextRow,()=>{
     if(changed.size)save({auto:true});
     stepEl.classList.toggle('is-step-done',isStepAnswered(stepId));
     stepEl.open=false;
     if(!isLast){
      const nextStep=steps.slice(idx+1).find(s=>!s.hidden);
      if(nextStep){nextStep.open=true;nextStep.scrollIntoView({block:'nearest',behavior:'smooth'});}
     }
    },'profile-step-next-btn');
   }
  });
 };
 settingsDetails.addEventListener('toggle',()=>{
  if(!settingsDetails.open)return;
  const steps=[...settings.querySelectorAll(':scope > details.profile-section')].filter(el=>!el.hidden);
  if(!steps.length)return;
  const alreadyOpen=steps.find(s=>s.open);
  if(alreadyOpen)return;
  const firstPending=steps.find(s=>!s.classList.contains('is-step-done'))||steps[0];
  steps.forEach(s=>{s.open=(s===firstPending);});
 });
 function renderSettings(){
  settings.replaceChildren();
  if(draft.modulePreferences.sleep){const sleep=topics.find(t=>t.id==='sleep');const body=section(say('Uyku takibi','Sleep tracking'),settings,false,'topic-sleep');fields(sleep,body);}
  if(draft.modulePreferences.activity)renderActivitySettings(settings,topics);
  renderGoalSettings(settings,topics);
  if(draft.modulePreferences.nutrition) fields({id:'nutritionPreferences',questions:[{id:'preferences',tr:'Beslenme tercihlerin',en:'Food preferences',type:'text'},{id:'avoid',tr:'Kaçındığın yiyecekler',en:'Foods you avoid',type:'text'}]},section(say('Beslenme tercihleri','Food preferences'),settings,false,'topic-nutritionPreferences'));
  if(trackingCard)settings.append(trackingCard);
  decoratePreferencesSteps();
 }
 renderSettings();
 const health=section(say('Sağlık bilgilerim','My health information'),root,false,'health');
 renderConditions(health,topics);
 topics.filter(t=>!['basic','purpose','sleep','dailyActivity','sport','restrictions','medications','supplementProducts','allergyIntro','conditionsIntro','conditions'].includes(t.id)).forEach(t=>topicSection(t,health));
 const meds=section(say('Vitamin/İlaçlarım','My vitamins/medicines'),root,false,'medicines');medicineList(meds);
 const tracking=section(say('Takip Modülleri','Tracking Modules'),settings,false,'tracking');trackingCard=tracking.parentElement;
 modules.forEach(([id,tr,english,icon])=>{
  const row=node('div',null,tracking,'profile-module-choice');const label=node('label',null,row,'profile-switch');
  const glyph=node('i',null,label);glyph.className='ph-fill ph-'+icon;glyph.setAttribute('aria-hidden','true');node('span',say(tr,english),label);
  const input=node('input',null,label);input.type='checkbox';input.setAttribute('role','switch');input.checked=draft.modulePreferences[id];
  const state=node('small',null,row);const pause=node('label',null,row,'profile-check profile-pause');const check=node('input',null,pause);check.type='checkbox';check.checked=draft.moduleReminderPause[id]===true;node('span',say('Hatırlatmaları da durdur','Also pause reminders'),pause);
  const paint=()=>{state.textContent=input.checked?say('Aktif','Active'):say('Pasif • geçmiş kayıtlar korunur','Inactive • history preserved');pause.hidden=input.checked;};
  input.addEventListener('change',()=>{draft.modulePreferences[id]=input.checked;mark('preferences');paint();renderSettings();organizeLists(settings);conditionChecks.forEach(fn=>fn());refreshCompletion();});check.addEventListener('change',()=>{draft.moduleReminderPause[id]=check.checked;mark('preferences');});paint();
 });
 decoratePreferencesSteps();
 settings.parentElement.remove();root.append(settings.parentElement);
 organizeLists(root);conditionChecks.forEach(fn=>fn());renderSummary(root);refreshCompletion();
}
function isVisibleWithin(wrap,scopeEl,rootEl){
 if(!wrap||!wrap.isConnected||!rootEl)return false;
 let foundScope=!scopeEl||scopeEl===rootEl;
 for(let el=wrap;el;el=el.parentElement){
  if(el.hidden)return false;
  if(scopeEl&&el===scopeEl)foundScope=true;
  if(el===rootEl)return foundScope;
 }
 return false;
}
function collectMissingFields(scopeSection=null){
 const root=document.getElementById('profilePageContent');
 if(!root)return [];
 completionFields=completionFields.filter(item=>item?.wrap?.isConnected);
 const seen=new Set();
 const missing=[];
 for(const item of completionFields){
  if(seen.has(item.wrap))continue;
  if(typeof item.counted==='function'&&!item.counted())continue;
  if(!isVisibleWithin(item.wrap,scopeSection,root))continue;
  if(hasAnswer(item.getValue()))continue;
  seen.add(item.wrap);
  missing.push(item);
 }
 missing.sort((a,b)=>{
  if(a.wrap===b.wrap)return 0;
  const pos=a.wrap.compareDocumentPosition(b.wrap);
  if(pos&Node.DOCUMENT_POSITION_FOLLOWING)return -1;
  if(pos&Node.DOCUMENT_POSITION_PRECEDING)return 1;
  return 0;
 });
 return missing;
}
function findMissingFieldFocusable(wrap){
 if(!wrap)return null;
 const selector=[
  '.profile-activity-search input[type="search"]:not([hidden]):not([disabled])',
  'input.profile-choice-display:not([hidden]):not([disabled])',
  'input.profile-date-display:not([hidden]):not([disabled])',
  'input.profile-time-display:not([hidden]):not([disabled])',
  'input.profile-measure-display:not([hidden]):not([disabled])',
  'input:not([type="hidden"]):not([hidden]):not([disabled]):not([aria-hidden="true"]):not(.profile-value-source)',
  'select:not([hidden]):not([disabled]):not([aria-hidden="true"])',
  'textarea:not([hidden]):not([disabled]):not([aria-hidden="true"])',
  'button:not([hidden]):not([disabled]):not(.profile-trash)'
 ].join(',');
 const candidates=[...wrap.querySelectorAll(selector)];
 return candidates.find(el=>!el.closest('[hidden]')&&el.getAttribute('aria-hidden')!=='true'&&el.tabIndex!==-1)||null;
}
function highlightMissingField(wrap){
 if(!wrap)return;
 const root=document.getElementById('profilePageContent');
 if(root)root.querySelectorAll('.profile-missing-focus-highlight').forEach(el=>el.classList.remove('profile-missing-focus-highlight'));
 if(missingHighlightTimer){clearTimeout(missingHighlightTimer);missingHighlightTimer=null;}
 void wrap.offsetWidth;
 wrap.classList.add('profile-missing-focus-highlight');
 missingHighlightTimer=setTimeout(()=>{wrap.classList.remove('profile-missing-focus-highlight');missingHighlightTimer=null;},1900);
}
function jumpToNextMissingField(scopeSection=null){
 const root=document.getElementById('profilePageContent');
 if(!root)return false;
 conditionChecks.forEach(fn=>{try{fn();}catch(_){}});
 let effectiveScope=scopeSection&&scopeSection.isConnected?scopeSection:null;
 let missingList=collectMissingFields(effectiveScope);
 if(!missingList.length&&effectiveScope){
  effectiveScope=null;
  missingList=collectMissingFields(null);
 }
 if(!missingList.length){
  missingNavState={scope:null,lastWrap:null};
  const statusEl=document.getElementById('profilePageStatus');
  if(statusEl)statusEl.textContent=say('Tüm profil alanları tamamlandı.','All profile fields are complete.');
  refreshCompletion();
  return false;
 }
 const scopeKey=effectiveScope||root;
 let nextIdx=0;
 if(missingNavState.scope===scopeKey&&missingNavState.lastWrap){
  const curIdx=missingList.findIndex(item=>item.wrap===missingNavState.lastWrap);
  nextIdx=curIdx>=0?(curIdx+1)%missingList.length:0;
 }
 const target=missingList[nextIdx];
 missingNavState={scope:scopeKey,lastWrap:target.wrap};
 const ancestors=[];
 for(let el=target.wrap.parentElement;el&&el!==root;el=el.parentElement){
  if(el.tagName==='DETAILS')ancestors.push(el);
 }
 ancestors.reverse();
 for(const det of ancestors){
  if(det.name){
   for(const other of root.querySelectorAll('details')){
    if(other!==det&&other.name===det.name&&!ancestors.includes(other)&&other.open)other.open=false;
   }
  }
  if(!det.open)det.open=true;
 }
 requestAnimationFrame(()=>{
  requestAnimationFrame(()=>{
   if(!target.wrap.isConnected)return;
   target.wrap.scrollIntoView({behavior:'smooth',block:'center'});
   const focusable=findMissingFieldFocusable(target.wrap);
   if(focusable){
    try{focusable.focus({preventScroll:true});}
    catch(_){try{focusable.focus();}catch(__){}}
   }else{
    target.wrap.tabIndex=-1;
    try{target.wrap.focus({preventScroll:true});}catch(_){}
   }
   highlightMissingField(target.wrap);
  });
 });
 return true;
}
function refreshCompletion(){
 const root=document.getElementById('profilePageContent');
 if(!root)return;
 completionFields=completionFields.filter(item=>item?.wrap?.isConnected);
 completionSections=completionSections.filter(entry=>entry?.section?.isConnected);
 for(const {section,badge} of completionSections){
  const seen=new Set();
  const questions=[];
  for(const item of completionFields){
   if(seen.has(item.wrap))continue;
   if(typeof item.counted==='function'&&!item.counted())continue;
   if(!isVisibleWithin(item.wrap,section,root))continue;
   seen.add(item.wrap);
   questions.push(item);
  }
  const missing=questions.filter(item=>!hasAnswer(item.getValue())).length;
  badge.hidden=questions.length===0;
  badge.textContent=missing?String(missing):'✓';
  badge.classList.toggle('profile-completion-done',missing===0);
  badge.classList.toggle('profile-completion-badge--clickable',missing>0);
  if(missing>0){
   badge.setAttribute('role','button');
   badge.tabIndex=0;
   badge.title=say(missing+' alan eksik · Sıradaki eksik alana git',missing+' missing fields · Go to next missing field');
   badge.setAttribute('aria-label',badge.title);
  }else{
   badge.removeAttribute('role');
   badge.removeAttribute('tabindex');
   badge.title=say('Bölüm tamamlandı','Section complete');
   badge.setAttribute('aria-label',badge.title);
  }
 }
 const totalMissing=collectMissingFields(null).length;
 const summaryBtn=document.getElementById('profileMissingSummaryBtn');
 const summaryBadge=document.getElementById('profileMissingSummaryBadge');
 const summaryText=document.getElementById('profileMissingSummaryText');
 if(summaryBtn&&summaryBadge&&summaryText){
  summaryBadge.textContent=String(totalMissing);
  summaryBadge.classList.toggle('profile-legend-badge--missing',totalMissing>0);
  summaryBadge.classList.toggle('profile-legend-badge--done',totalMissing===0);
  summaryText.textContent=totalMissing>0
   ? say('Eksik alan sayısı','Missing field count')
   : say('Eksik alan yok','No missing fields');
  summaryBtn.disabled=totalMissing===0;
  summaryBtn.classList.toggle('is-clickable',totalMissing>0);
  summaryBtn.classList.toggle('is-complete',totalMissing===0);
  summaryBtn.title=totalMissing>0
   ? say(`${totalMissing} eksik alan · Sıradakine git`,`${totalMissing} missing fields · Go to next`)
   : say('Tüm profil alanları tamamlandı','All profile fields completed');
  summaryBtn.setAttribute('aria-label',summaryBtn.title);
 }
}
function basicMissingCount(profile){
 const a=createDraft(profile).clinicalWizard.topics.basic?.answers||{};
 return ['name','birth','sex','height','weight'].filter(key=>!hasAnswer(a[key])).length;
}
function refreshProfileLanguage(){
 const root=document.getElementById('profilePageContent');
 if(document.getElementById('profileOverlay')?.style.display==='flex'&&draft){const opened=[...root.querySelectorAll('details[id][open]')].map(d=>d.id);const scroll=root.parentElement.scrollTop;render();for(const id of opened){const el=document.getElementById(id);if(el)el.open=true;}root.parentElement.scrollTop=scroll;}
 refreshTrackingUI();
}
function showProfileHelp(){
 const dialog=document.getElementById('profileHelpDialog');if(!dialog)return;
 document.getElementById('profileHelpText').textContent=say('Bilgilerini istediğin bölümden düzenle. Boş bıraktığın alanlar yanıtlanmamış kalır.','Edit any section. Blank fields remain unanswered.');
 document.getElementById('profileHelpCheck').textContent=say('✓ Yanıt girildiğini gösterir. Değişiklikler otomatik kaydedilir. X ile çıkarken son değişiklikler de kaydedilir.','✓ Indicates an entered answer. Changes are saved automatically. Closing with X also saves your latest changes.');
 dialog.showModal();
}
function openInitialProfile(){
 if(!basicMissingCount(DataManager.getProfile()))return;
 const onboarding=document.getElementById('onboardingModal');
 if(onboarding&&onboarding.style.display==='flex')return;
 open('topic-basic');
}
function open(target){if(profileAutosaveTimer)clearTimeout(profileAutosaveTimer);profileDraftBaseline=DataManager.getProfileSnapshot?.()||null;draft=createDraft(DataManager.getProfile());changed=new Set();render();document.getElementById('profileOverlay').style.display='flex';if(target){const el=document.getElementById('profile-'+target);if(el){for(let section=el;section;section=section.parentElement)if(section.tagName==='DETAILS')section.open=true;el.scrollIntoView({block:'start'});}}}
function save(options={}){
 const automatic=options.auto===true;if(profileAutosaveTimer)clearTimeout(profileAutosaveTimer);
 if(!automatic)for(const topic of window.ClinicalProfileWizard.topics.filter(t=>t.repeat)){const data=draft.clinicalWizard.topics[topic.id];if(data?.entries?.some(emptyRecord)){data.entries=data.entries.filter(rec=>!emptyRecord(rec));changed.add(topic.id);}}
 const root=document.getElementById('profilePageContent');
 refreshSuggestions();
 const invalid=[...root.querySelectorAll('input')].find(x=>!x.closest('[hidden]')&&!x.checkValidity());if(invalid){for(let el=invalid.parentElement;el;el=el.parentElement)if(el.tagName==='DETAILS')el.open=true;if(!automatic)invalid.reportValidity();return false;}
 const topics=draft.clinicalWizard.topics,b=topics.basic?.answers||{},r=topics.restrictions?.answers||{};
 let error='';
 if(changed.has('basic')&&b.height!==undefined&&b.height!==''&&(Number(b.height)<30||Number(b.height)>300))error=say('Geçersiz boy değeri.','Invalid height.');
 if(changed.has('basic')&&b.weight!==undefined&&b.weight!==''&&Number(b.weight)<=0)error=say('Kilo sıfırdan büyük olmalı.','Weight must be greater than zero.');
 if(changed.has('basic')&&b.birth&&b.birth>new Date().toLocaleDateString('en-CA'))error=say('Doğum tarihi gelecekte olamaz.','Date of birth cannot be in the future.');
 if(changed.has('restrictions')&&['waterTarget','calorieTarget','exerciseTarget'].some(k=>r[k]!==undefined&&r[k]!==''&&!(Number(r[k])>0)))error=say('Hedefler sıfırdan büyük olmalı.','Targets must be greater than zero.');
 const status=document.getElementById('profilePageStatus');if(error){status.textContent=error;if(!automatic)status.scrollIntoView({block:'nearest'});return false;}
 try{
  let profile=buildProfile(DataManager.getProfile(),draft,changed);
  const oldActivities=localStorage.getItem('activityList');
  let activityChanged=false;
  try{
   if(changed.has('dailyActivity')){let list;try{list=JSON.parse(oldActivities||'[]');}catch(_){list=[];}if(!Array.isArray(list))list=[];
    for(const id of profile.clinicalWizard.topics.dailyActivity?.answers?.catalogueIds||[]){const item=window.ActivityCatalog?.[id];if(item&&!list.includes(item.tr))list.push(item.tr);}
    for(const item of profile.clinicalWizard.topics.dailyActivity?.answers?.customActivities||[])if(item.name&&!list.includes(item.name))list.push(item.name);
    localStorage.setItem('activityList',JSON.stringify(list));activityChanged=true;
   }
   internalProfileSaveDepth++;
   try{profile=DataManager.saveProfile(profile,profileDraftBaseline);}finally{internalProfileSaveDepth--;}
  }catch(error){if(activityChanged){if(oldActivities===null)localStorage.removeItem('activityList');else localStorage.setItem('activityList',oldActivities);}throw error;}
  if(typeof renderActivityButtons==='function')renderActivityButtons();
  const opened=[...root.querySelectorAll('details[id][open]')].map(x=>x.id);const scroller=root.parentElement,scrollTop=scroller.scrollTop;
  profileDraftBaseline=DataManager.getProfileSnapshot?.()||null;
  if(automatic){draft.modulePreferences={...(profile.modulePreferences||{})};draft.moduleReminderPause={...(profile.moduleReminderPause||{})};draft.goalPreferences={...(profile.goalPreferences||{})};changed.clear();}else{draft=createDraft(profile);changed.clear();render();for(const id of opened){const el=document.getElementById(id);if(el)el.open=true;}scroller.scrollTop=scrollTop;}
  if(typeof loadProfile==='function')loadProfile();
  if(typeof FoodLibraryManager!=='undefined')FoodLibraryManager.renderGrid(document.getElementById('foodSearchInput')?.value||'');
  window.SleepTracker?.render();window.MedicationModule?.render();
  if(typeof updateHeaderStats==='function')updateHeaderStats();
  if(typeof schedulePostMealReminder==='function')schedulePostMealReminder();
  applyModules();document.getElementById('profilePageStatus').textContent=automatic?say('Otomatik kaydedildi.','Saved automatically.'):say('Profil kaydedildi.','Profile saved.');return true;
 }catch(error){status.textContent=error?.code==='PROFILE_CONFLICT'?say('Bu profil alanı başka bir sekmede değiştirildi. Bu ekrandaki değişiklik kaydedilmedi; diğer sekmedeki değer korundu. Güncel profili yeniden yükleyip değişikliğini tekrar gir.','Another tab changed this profile field. This screen’s change was not saved; the other tab’s value is preserved. Reload the profile, then re-enter your change if needed.'):say('Profil kaydedilemedi. Değişikliklerin bu ekranda korunuyor.','Could not save. Your changes remain on this screen.');console.error(error);return false;}
}

let trackingReady=false,trackingUndo=null,trackingNoticeTimer=null;
const moduleColors={sleep:'#a5b4fc',water:'#22d3ee',nutrition:'#fb923c',activity:'#facc15',body:'#ca8a04',glucose:'#2dd4bf',pressure:'#fb7185',symptom:'#eabf59',medication:'#c4b5fd'};
function setModuleActive(id,active,options={}){
 if(!modules.some(m=>m[0]===id))return false;
 const previousActive=isActive(id);
 let profile={...DataManager.getProfile(),modulePreferences:{...(DataManager.getProfile().modulePreferences||{}),[id]:!!active}};
 internalProfileSaveDepth++;
 try{profile=DataManager.saveProfile(profile);}catch(error){if(typeof showToast==='function')showToast(say('Takip tercihi kaydedilemedi.','Tracking preference could not be saved.'),'error');return false;}finally{internalProfileSaveDepth--;}
 if(draft)draft.modulePreferences[id]=!!active;
 window.SleepTracker?.render();window.MedicationModule?.render();
 if(typeof updateHeaderStats==='function')updateHeaderStats();
 if(typeof schedulePostMealReminder==='function')schedulePostMealReminder();
 applyModules();refreshSummary();
 if(trackingReady&&options.notify!==false&&previousActive!==!!active)showTrackingFeedback(id,previousActive,!!active);
 return true;
}
function trackingButton(id,parent){
 const b=button('',parent,event=>{event.preventDefault();event.stopPropagation();const key=b.dataset.trackingToggle;setModuleActive(key,!isActive(key));},'tracking-toggle');
 b.dataset.trackingToggle=id;paintTrackingButton(b);return b;
}
function paintTrackingButton(b){
 const id=b.dataset.trackingToggle,active=isActive(id);b.replaceChildren();
 node('span',active?say('TAKİP AKTİF','TRACKING ACTIVE'):say('TAKİP PASİF','TRACKING INACTIVE'),b);const icon=node('i',null,b,active?'ph-fill ph-toggle-right':'ph-fill ph-toggle-left');icon.setAttribute('aria-hidden','true');
 b.classList.toggle('tracking-toggle-off',!active);b.setAttribute('aria-pressed',String(active));b.setAttribute('aria-label',(modules.find(m=>m[0]===id)?.[en()?2:1]||id)+' · '+(active?say('Takip aktif · Pasife al','Tracking active · Deactivate'):say('Takip pasif · Aktifleştir','Tracking inactive · Activate')));
}
function attachTrackingToggle(close,id){
 if(!close||!id)return;const head=close.parentElement;head.classList.add('tracking-modal-heading');
 let b=head.querySelector('.tracking-toggle');if(!b){b=trackingButton(id);head.appendChild(b);}b.dataset.trackingToggle=id;paintTrackingButton(b);
}
function openTrackingDetails(id){
 window.MenuNavStack?.clear('passiveTrackingPanel');
 setPassivePanel(false);
 const menu=document.getElementById('mainMenuOverlay');if(menu)menu.style.display='none';
 if(id==='body'){window.BodyTracker?.openDetails();return;}
 if(id==='sleep'){window.SleepTracker?.openHomeDetails();return;}
 const module=modules.find(m=>m[0]===id);if(module?.[4]&&typeof window.openTodayModuleDetails==='function')window.openTodayModuleDetails(module[4]);
}
function disabledModules(){return modules.filter(([id,,,,home,container])=>(home||container)&&!isActive(id));}
function renderClosedList(parent){
 parent.replaceChildren();for(const [id,tr,english,icon] of disabledModules()){
  const b=button('',parent,()=>openTrackingDetails(id),'closed-tracking-chip');node('i',null,b,'ph-fill ph-'+icon);b.dataset.module=id;b.setAttribute('aria-label',say(tr,english)+' · '+say('Pasif takip','Inactive tracking'));
 }
}

function setPassivePanel(open,options={}){
 const dock=document.getElementById('passiveTrackingDock'),panel=document.getElementById('passiveTrackingPanel'),tab=document.getElementById('passiveTrackingTab');if(!panel||!tab)return;
 const count=disabledModules().length;
 const allowEmpty=!!options.fromMenu;
 const next=!!open&&(count>0||allowEmpty);
 if(dock){
  if(next&&count===0){dock.hidden=false;tab.hidden=true;}
  else{tab.hidden=false;dock.hidden=count===0;}
 }
 const wasOpen=!panel.hidden;
 panel.hidden=!next;tab.setAttribute('aria-expanded',String(next));
 const title=document.getElementById('passiveTrackingHeadingTitle');if(title)title.textContent=say('Pasif takipler','Inactive tracking');
 const closeBtn=document.getElementById('passiveTrackingCloseBtn');if(closeBtn)closeBtn.setAttribute('aria-label',say('Kapat','Close'));
 const emptyMsg=document.getElementById('passiveTrackingEmptyMsg');
 const list=document.getElementById('passiveTrackingList');
 if(next){
  if(list){renderClosedList(list);list.hidden=count===0;}
  if(emptyMsg){emptyMsg.textContent=say('Şu an pasif durumda takip modülü bulunmuyor.','There are currently no inactive tracking modules.');emptyMsg.hidden=count>0;}
  (list?.querySelector('button')||closeBtn)?.focus();
 }else if(wasOpen){
  window.MenuNavStack?.returnFromChild('passiveTrackingPanel',{skipRestore:options.skipMenuRestore===true});
 }
}
function showClosedTracking(){
 const trigger=document.querySelector('.closed-tracking-menu');
 if(!window.MenuNavStack?.enterFromMenu('passiveTrackingPanel',trigger)){
  const menu=document.getElementById('mainMenuOverlay');if(menu)menu.style.display='none';
 }
 setPassivePanel(true,{fromMenu:true});
}
function showTrackingHint(head){
 if(!trackingReady)return;let seen=false;try{seen=localStorage.getItem('trackingControlsHintSeen')==='1';}catch(_){}
 if(seen)return;const parent=head.parentElement;if(parent.querySelector('.tracking-first-hint'))return;
 const hint=node('div',null,null,'tracking-first-hint');node('span',say('Pasife almak geçmiş kayıtlarını silmez; hatırlatmalar ayrı yönetilir.','Deactivation keeps past records; reminders are managed separately.'),hint);
 button(say('Anladım','Got it'),hint,()=>{try{localStorage.setItem('trackingControlsHintSeen','1');}catch(_){}for(const item of document.querySelectorAll('.tracking-first-hint'))item.remove();},'tracking-hint-dismiss');parent.insertBefore(hint,head.nextSibling);
}
function undoTrackingChange(){
 const prior=trackingUndo;if(!prior)return false;
 if(!setModuleActive(prior.id,prior.previous,{notify:false}))return false;
 trackingUndo=null;document.getElementById('trackingChangeNotice')?.remove();if(trackingNoticeTimer)clearTimeout(trackingNoticeTimer);return true;
}
function showTrackingFeedback(id,previous,active){
 trackingUndo={id,previous};
}
function refreshTrackingUI(){
 if(!trackingReady)return;
 const panel=document.getElementById('passiveTrackingPanel');
 const dock=document.getElementById('passiveTrackingDock');
 const count=disabledModules().length;
 const keepOpenForMenu=panel&&!panel.hidden&&window.MenuNavStack?.has('passiveTrackingPanel');
 if(dock)dock.hidden=count===0&&!keepOpenForMenu;
 if(!count&&!keepOpenForMenu)setPassivePanel(false,{skipMenuRestore:true});
 if(panel&&!panel.hidden){
  const list=document.getElementById('passiveTrackingList');
  if(list){renderClosedList(list);list.hidden=count===0;}
  const emptyMsg=document.getElementById('passiveTrackingEmptyMsg');
  if(emptyMsg){emptyMsg.textContent=say('Şu an pasif durumda takip modülü bulunmuyor.','There are currently no inactive tracking modules.');emptyMsg.hidden=count>0;}
  const title=document.getElementById('passiveTrackingHeadingTitle');if(title)title.textContent=say('Pasif takipler','Inactive tracking');
 }
 const menuLabel=document.getElementById('closedTrackingMenuLabel');if(menuLabel)menuLabel.textContent=say('Pasif takipler','Inactive tracking')+' · '+count;
 const menuSub=document.getElementById('closedTrackingMenuSub');if(menuSub)menuSub.textContent=say('Duraklatılan takip modülleri','Paused tracking modules');
 for(const b of document.querySelectorAll('[data-tracking-toggle]'))paintTrackingButton(b);
}

function initTrackingUI(){

 const nav=document.getElementById('mainBottomNav');if(nav){
  const dock=node('aside',null,document.body,'passive-tracking-dock no-print');dock.id='passiveTrackingDock';dock.hidden=true;
  const tab=button(say('PASİF TAKİPLER','INACTIVE TRACKING'),dock,()=>setPassivePanel(document.getElementById('passiveTrackingPanel').hidden),'passive-tracking-tab');tab.id='passiveTrackingTab';tab.setAttribute('aria-controls','passiveTrackingPanel');tab.setAttribute('aria-expanded','false');
  const panel=node('section',null,dock,'passive-tracking-panel');panel.id='passiveTrackingPanel';panel.hidden=true;panel.setAttribute('aria-label',say('Pasif takipler','Inactive tracking'));
  const heading=node('div',null,panel,'passive-tracking-heading');
  const headingTitle=node('h3',say('Pasif takipler','Inactive tracking'),heading);headingTitle.id='passiveTrackingHeadingTitle';
  const closeBtn=button('×',heading,event=>{event.stopPropagation();setPassivePanel(false);},'passive-tracking-close');closeBtn.id='passiveTrackingCloseBtn';closeBtn.setAttribute('aria-label',say('Kapat','Close'));
  const emptyMsg=node('p',say('Şu an pasif durumda takip modülü bulunmuyor.','There are currently no inactive tracking modules.'),panel);emptyMsg.id='passiveTrackingEmptyMsg';emptyMsg.hidden=true;
  const list=node('div',null,panel,'closed-tracking-list');list.id='passiveTrackingList';
  const measureNav=()=>document.documentElement.style.setProperty('--bottom-nav-height',Math.ceil(nav.getBoundingClientRect().height)+'px');measureNav();window.addEventListener('resize',measureNav,{passive:true});if(typeof ResizeObserver==='function')new ResizeObserver(measureNav).observe(nav);
  document.addEventListener('click',event=>{if(!panel.hidden&&!dock.contains(event.target)&&!event.target.closest('.closed-tracking-menu'))setPassivePanel(false);});document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden){event.preventDefault();const fromMenu=window.MenuNavStack?.has('passiveTrackingPanel');setPassivePanel(false);if(!fromMenu)tab.focus();}});
 }
 const menu=document.getElementById('btnOpenProfile')?.parentElement;
 if(menu){
  const b=button('',menu,showClosedTracking,'closed-tracking-menu menu-row-btn');
  const left=node('span',null,b,'flex items-center gap-3 text-left');
  const iconBox=node('span',null,left,'w-10 h-10 rounded-lg bg-indigo-500/20 text-indigo-300 flex items-center justify-center shrink-0');
  const ico=node('i',null,iconBox,'ph-bold ph-power text-xl');ico.setAttribute('aria-hidden','true');
  const textCol=node('span',null,left);
  const label=node('span',say('Pasif takipler','Inactive tracking'),textCol,'block text-sm font-bold');label.id='closedTrackingMenuLabel';
  const sub=node('span',say('Duraklatılan takip modülleri','Paused tracking modules'),textCol,'block text-xs text-slate-400');sub.id='closedTrackingMenuSub';sub.dataset.testTr='Duraklatılan takip modülleri';sub.dataset.testEn='Paused tracking modules';
  const caret=node('i',null,b,'ph-bold ph-caret-right text-slate-500');caret.setAttribute('aria-hidden','true');
 }
 const header=document.getElementById('appHeader');if(header){
  let compact=false;const measure=()=>document.documentElement.style.setProperty('--app-header-height',Math.ceil(header.getBoundingClientRect().height)+'px');
  const scroll=()=>{if(window.scrollY>64)compact=true;else if(window.scrollY<16)compact=false;header.classList.toggle('app-header-compact',compact);measure();};
  window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',measure,{passive:true});if(typeof ResizeObserver==='function')new ResizeObserver(measure).observe(header);scroll();
 }
 window.addEventListener('storage',event=>{if(event.key==='userProfile'||event.key===null){DataManager.init();applyModules();}});
 trackingReady=true;
}
function applyModules(view=currentView){
 currentView=view;
 const water=document.getElementById('waterTrackingPanel');if(water)water.style.display=view==='lifestyle'?'':'none';
 for(const [id,tr,english,icon,homeId,containerId] of modules){
  const active=isActive(id);if(id==='body'){window.BodyTracker?.previewFat();const toggle=document.getElementById('bodyTracking');if(toggle)toggle.textContent=active?say('TAKİP AKTİF','TRACKING ACTIVE'):say('TAKİP PASİF','TRACKING INACTIVE');}const home=homeId&&document.getElementById(homeId);if(home)home.classList.toggle('profile-home-hidden',!active);
  const container=containerId&&document.getElementById(containerId);if(!container)continue;
  const passive=!active&&view!=='edit';container.classList.toggle('profile-module-passive',passive);
  let compact=container.querySelector(':scope > .tracking-passive-header');
  if(passive&&!compact){
   compact=node('div',null,container,'tracking-passive-header');compact.style.setProperty('--tracking-color',moduleColors[id]||'#94a3b8');
   const inspect=button('',compact,()=>openTrackingDetails(id),'tracking-passive-inspect');node('i',null,inspect,'ph-fill ph-'+icon);const text=node('span',null,inspect);node('strong',say(tr,english),text);node('small',say('Takip pasif','Tracking inactive'),text);container.prepend(compact);
  }
  if(compact)compact.hidden=!passive;
  const details=container.querySelector('details');
  if(details){if(passive)details.open=false;details.classList.toggle('tracking-compact-details',passive);for(const child of details.children){if(child.tagName==='SUMMARY')continue;child.inert=passive;child.classList.toggle('profile-disabled-content',passive);}}
 }
 refreshTrackingUI();
}

function syncFromExternalState(detail){
 const overlay=document.getElementById('profileOverlay');
 if(!overlay||overlay.style.display!=='flex'||!draft)return;
 if(internalProfileSaveDepth>0||detail?.source==='profilePageSave')return;
 if(detail?.scope==='labCustomNames'){
  profileDraftBaseline=DataManager.getProfileSnapshot?.()||null;
  const latestTests=DataManager.getProfile()?.clinicalWizard?.topics?.tests;
  if(draft?.clinicalWizard?.topics&&latestTests){
   draft.clinicalWizard.topics.tests=clone(latestTests);
  }
  return;
 }
 const root=document.getElementById('profilePageContent');
 const scroller=root?.parentElement;
 const scrollTop=scroller?.scrollTop||0;
 const opened=[...(root?.querySelectorAll('details[id][open]')||[])].map(x=>x.id);
 profileDraftBaseline=DataManager.getProfileSnapshot?.()||null;
 draft=createDraft(DataManager.getProfile());
 changed=new Set();
 render();
 for(const id of opened){const el=document.getElementById(id);if(el)el.open=true;}
 if(scroller)scroller.scrollTop=scrollTop;
}

function close(){
 if(changed?.size&&!save({auto:true}))return false;
 window.LabPreviewRegistry?.revokeScope('profile-labs');
 const overlay=document.getElementById('profileOverlay');
 if(overlay)overlay.style.display='none';
 window.MenuNavStack?.returnFromChild('profileOverlay');
 return true;
}
window.ProfilePage={refreshLanguage:refreshProfileLanguage,profileChoiceLabel,optionalProfileQuestion,open,close,save,openInitialProfile,basicMissingCount,refreshCompletion,jumpToNextMissingField,isActive,applyModules,reminderPaused,createDraft,buildProfile,recommendations,ageYears,catalogueGroups,profileProducts,refreshProducts,productSaved,organizeSelect,recordName,hasAnswer,familyPerson,setModuleActive,attachTrackingToggle,openTrackingDetails,disabledModules,undoTrackingChange,setPassivePanel,hasUnsavedChanges:()=>!!(changed&&changed.size>0),syncFromExternalState};
function init(){
 initTrackingUI();
 const contentRoot=document.getElementById('profilePageContent');
 contentRoot?.addEventListener('profile-answer-changed',refreshCompletion);
 contentRoot?.addEventListener('focusin',event=>{
  const target=event.target;
  if(!target||!target.matches('input,select,textarea'))return;
  const fieldWrap=target.closest('.profile-field, .lab-modal-field')||target;
  const scroller=contentRoot.closest('.profile-sheet, #profileOverlay > div')||contentRoot.parentElement;
  const stickyHeader=document.querySelector('#profileOverlay .profile-header, #profileOverlay header');
  if(!scroller||!fieldWrap)return;
  const headerRect=stickyHeader?.getBoundingClientRect();
  const scrollerRect=scroller.getBoundingClientRect();
  const fieldRect=fieldWrap.getBoundingClientRect();
  const stickyOffset=headerRect?Math.max(0,headerRect.bottom-scrollerRect.top)+10:64;
  const delta=fieldRect.top-scrollerRect.top-stickyOffset;
  if(Math.abs(delta)>8){
   scroller.scrollTo({top:Math.max(0,scroller.scrollTop+delta),behavior:'smooth'});
  }
 });
 window.AppStore?.subscribe(detail=>{
  if(internalProfileSaveDepth===0&&detail?.source!=='profilePageSave'){
   syncFromExternalState(detail);
  }
 });
 document.getElementById('profilePageHelp')?.addEventListener('click',showProfileHelp);
 document.getElementById('profileHelpClose')?.addEventListener('click',()=>document.getElementById('profileHelpDialog').close());
 if(window.ClinicalProfileWizard)window.ClinicalProfileWizard.openSleepSetup=()=>open('tracking');
 applyModules();
 const closeBtn=document.getElementById('btnCloseProfile');if(closeBtn)closeBtn.onclick=()=>close();
 openInitialProfile();
 // Re-apply passive styling when daily modules rebuild their controls.
 for(const [, , , , , id] of modules){const el=id&&document.getElementById(id);if(el)new MutationObserver(()=>applyModules()).observe(el,{childList:true});}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
