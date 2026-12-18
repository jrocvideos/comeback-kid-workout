'use strict';
const KEY='comeback-kid-workout-v1';
const defaults={profile:{currentWeight:166.5,targetWeight:175,bodyFat:15,targetBodyFat:8,targetDate:'',goal:'Build muscle with minimal fat gain'},settings:{calorieTarget:2800,maintenance:2600,proteinTarget:170,carbTarget:300,fatTarget:85},situpGoal:{sets:3,reps:20},foods:[],workouts:[],weighIns:[],measurements:[]};
let data=loadData(),cameraStream=null,scanLoop=false;
function loadData(){try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');return {...defaults,...saved,profile:{...defaults.profile,...saved.profile},settings:{...defaults.settings,...saved.settings},situpGoal:{...defaults.situpGoal,...saved.situpGoal}}}catch{return structuredClone(defaults)}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],num=v=>Number(v)||0,fmt=v=>Math.round(v).toLocaleString(),today=()=>new Date().toLocaleDateString('en-CA'),id=()=>crypto.randomUUID?.()||String(Date.now()+Math.random());
function notify(msg){const el=$('#notice');el.textContent=msg;el.classList.remove('hidden');clearTimeout(notify.timer);notify.timer=setTimeout(()=>el.classList.add('hidden'),6500)}
function totals(){return data.foods.filter(x=>x.date===today()).reduce((a,f)=>{for(const k of ['calories','protein','carbs','fat','fiber'])a[k]+=num(f[k]);return a},{calories:0,protein:0,carbs:0,fat:0,fiber:0})}
function el(tag,cls,text){const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x}
function stat(label,value,unit,sub){const x=el('article','stat');x.append(el('div','stat-label',label));const v=el('div','stat-value');v.append(document.createTextNode(value+' '));v.append(el('small','',unit));x.append(v,el('div','stat-sub',sub));return x}
function macro(label,value,target){const x=el('div','macro'),top=el('div');top.append(el('span','',label),el('b','',`${fmt(value)} / ${fmt(target)} g`));const track=el('div','track'),fill=el('i');fill.style.width=Math.min(100,target?value/target*100:0)+'%';track.append(fill);x.append(top,track);return x}
function row(title,detail,right,onDelete){const r=el('div','log-row'),left=el('div');left.append(el('b','',title),el('small','',detail));r.append(left,el('strong','',right));if(onDelete){const b=el('button','delete','×');b.title='Delete';b.onclick=onDelete;r.append(b)}return r}

const mindsetQuotes=[
 {text:"Persistence is actually self-discipline in action.",author:"Brian Tracy"},
 {text:"Take charge! You feel positive about yourself to the exact degree to which you feel in control of your life.",author:"Brian Tracy"},
 {text:"Your ability to discipline yourself to set clear goals, and then to work toward them every day, will do more to guarantee your success than any other single factor.",author:"Brian Tracy"},
 {text:"It's in your moments of decision your destiny is shaped.",author:"Tony Robbins"},
 {text:"The only limit to your impact is your imagination and commitment.",author:"Tony Robbins"},
 {text:"Where focus goes, energy flows.",author:"Tony Robbins"}
];
let quoteIndex=-1;
function showNextQuote(){quoteIndex=(quoteIndex+1)%mindsetQuotes.length;const q=mindsetQuotes[quoteIndex];$('#dailyQuote').textContent='“'+q.text+'”';$('#quoteCredit').textContent=q.author.toUpperCase();}

function render(){const t=totals(),p=data.profile,s=data.settings,delta=t.calories-s.maintenance,avg=data.weighIns.slice(-7),avgWeight=avg.length?avg.reduce((a,x)=>a+x.weight,0)/avg.length:p.currentWeight;$('#todayDate').textContent=new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});$('#heroTarget').innerHTML=`${p.targetWeight} <i>lb</i>`;
$('#stats').replaceChildren(stat('Calories eaten',fmt(t.calories),'kcal',`Target ${fmt(s.calorieTarget)}`),stat('Protein',fmt(t.protein),'g',`Target ${fmt(s.proteinTarget)} g`),stat('Body weight',num(p.currentWeight).toFixed(1),'lb',`7-entry avg ${avgWeight.toFixed(1)} lb`),stat('Sessions today',data.workouts.filter(x=>x.date===today()).length,'logged','Resistance work'));
$('#energyDelta').innerHTML=`${delta>=0?'+':''}${fmt(delta)} <small>kcal</small>`;const balance=$('#energyLabel');balance.textContent=(delta>150?'Surplus':delta< -150?'Deficit':'Near maintenance')+' · vs estimated maintenance';balance.className='balance '+(delta>150?'surplus':delta< -150?'deficit':'neutral');$('#calorieBar').style.width=Math.min(100,s.calorieTarget?t.calories/s.calorieTarget*100:0)+'%';$('#calorieEaten').textContent=fmt(t.calories)+' eaten';$('#calorieTarget').textContent='Target '+fmt(s.calorieTarget);$('#macroBars').replaceChildren(macro('Protein',t.protein,s.proteinTarget),macro('Carbs',t.carbs,s.carbTarget),macro('Fat',t.fat,s.fatTarget));
const foods=data.foods.filter(x=>x.date===today()),workouts=data.workouts.filter(x=>x.date===today());const fill=(selector,items)=>{const target=$(selector);target.replaceChildren();items.forEach(item=>target.append(item))};fill('#todayFoods',foods.map(f=>row(f.name,`${f.amount} ${f.unit} · P ${f.protein}g · C ${f.carbs}g · F ${f.fat}g`,fmt(f.calories)+' kcal',()=>removeFood(f.id))));fill('#nutritionFoods',foods.map(f=>row(f.name,`${f.amount} ${f.unit} · P ${f.protein}g · C ${f.carbs}g · F ${f.fat}g`,fmt(f.calories)+' kcal',()=>removeFood(f.id))));$('#nutritionTotal').textContent=fmt(t.calories)+' kcal';const wrows=workouts.map(w=>row(w.name,`${w.sets} sets × ${w.reps} reps · ${w.weight} lb`,'Logged',()=>{data.workouts=data.workouts.filter(x=>x.id!==w.id);save()}));fill('#todayWorkouts',wrows);fill('#trainingList',wrows.map(x=>x.cloneNode(true)));$('#exerciseCount').textContent=workouts.length+' exercises';
const situps=data.workouts.filter(w=>/sit[ -]?ups?/i.test(w.name)).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
const latestSitups=situps[0],goalTotal=num(data.situpGoal.sets)*num(data.situpGoal.reps);
$('#situpGoalSets').value=data.situpGoal.sets;$('#situpGoalReps').value=data.situpGoal.reps;
$('#situpGoalProgress').textContent=latestSitups?('Latest: '+latestSitups.sets+' × '+latestSitups.reps+' = '+(num(latestSitups.sets)*num(latestSitups.reps))+' reps. Goal: '+data.situpGoal.sets+' × '+data.situpGoal.reps+' = '+goalTotal+' reps.'):'No sit-up session logged yet. Goal: '+data.situpGoal.sets+' × '+data.situpGoal.reps+' = '+goalTotal+' reps.';

const lean=p.currentWeight*(1-p.bodyFat/100),fat=p.currentWeight*p.bodyFat/100,targetLean=p.targetWeight*(1-p.targetBodyFat/100),targetFat=p.targetWeight*p.targetBodyFat/100;$('#progressStats').replaceChildren(stat('Latest weight',num(p.currentWeight).toFixed(1),'lb','Profile weight'),stat('7-entry average',avgWeight.toFixed(1),'lb','Recent weigh-ins'),stat('Estimated lean mass',lean.toFixed(1),'lb','From provisional BF estimate'),stat('Target lean mass',targetLean.toFixed(1),'lb','At target weight/body fat'));$('#weightHistory').replaceChildren(...data.weighIns.slice(-10).reverse().map(x=>{const r=el('div');r.append(el('span','',x.date),el('b','',x.weight.toFixed(1)+' lb'));return r}));$('#waistHistory').replaceChildren(...data.measurements.slice(-8).reverse().map(x=>{const r=el('div');r.append(el('span','',x.date),el('b','',x.waist+' in'));return r}));$('#composition').replaceChildren(...[['Estimated current fat mass',fat.toFixed(1)+' lb'],['Target fat mass',targetFat.toFixed(1)+' lb'],['Estimated lean-mass change',(targetLean-lean>=0?'+':'')+(targetLean-lean).toFixed(1)+' lb'],['Estimated fat-mass change',(targetFat-fat).toFixed(1)+' lb']].map(([a,b])=>{const d=el('div');d.append(el('span','',a),el('b','',b));return d}));$('#goalSummary').textContent=`At these estimates: ${targetLean.toFixed(1)} lb lean mass and ${targetFat.toFixed(1)} lb fat mass at your target. These are estimates, not direct measurements.`;
}
function removeFood(fid){data.foods=data.foods.filter(x=>x.id!==fid);save()}
function openDialog(id){$(id).showModal()}
$$('[data-tab]').forEach(b=>b.addEventListener('click',()=>{$$('.nav button').forEach(x=>x.classList.toggle('active',x===b));$$('.page').forEach(x=>x.classList.toggle('active',x.id==='page-'+b.dataset.tab))}));
document.addEventListener('click',e=>{const a=e.target.closest('[data-action]');if(a)openDialog(a.dataset.action==='add-food'?'#foodDialog':'#workoutDialog');const c=e.target.closest('[data-close]');if(c)$('#'+c.dataset.close).close()});
$('#foodForm').addEventListener('submit',e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.currentTarget));if(!f.name.trim())return;for(const k of ['amount','calories','protein','carbs','fat','fiber','gramsPerUnit'])f[k]=num(f[k]);if(f.amount<=0){notify('Enter a quantity greater than zero.');return}if(f.nutritionBasis==='per100g'){let grams;if(f.unit==='g')grams=f.amount;else if(f.unit==='oz')grams=f.amount*28.349523125;else if(f.gramsPerUnit>0)grams=f.amount*f.gramsPerUnit;else{notify('Enter the weight in grams for one '+f.unit+' of this specific food.');return}const factor=grams/100;for(const k of ['calories','protein','carbs','fat','fiber'])f[k]=Math.round(f[k]*factor*10)/10;f.gramsLogged=Math.round(grams*10)/10;}else{f.gramsLogged=null;}delete f.nutritionBasis;delete f.gramsPerUnit;data.foods.push({...f,id:id(),date:today()});e.currentTarget.reset();$('#foodDialog').close();save();notify('Food saved. Nutrition totals were scaled to the quantity logged.')});
$('#workoutForm').addEventListener('submit',e=>{e.preventDefault();const w=Object.fromEntries(new FormData(e.currentTarget));for(const k of ['sets','reps','weight'])w[k]=num(w[k]);data.workouts.push({...w,id:id(),date:today()});e.currentTarget.reset();$('#workoutDialog').close();save();notify('Exercise saved.')});
$('#saveSitupGoal').addEventListener('click',()=>{const sets=num($('#situpGoalSets').value),reps=num($('#situpGoalReps').value);if(sets<1||reps<1){notify('Enter a sit-up goal above zero.');return}data.situpGoal={sets,reps};save();notify('Sit-up goal saved.')});
$('#logSitupSession').addEventListener('click',()=>{const exists=data.workouts.some(w=>w.date===today()&&/sit[ -]?ups?/i.test(w.name)&&num(w.sets)===3&&num(w.reps)===15);if(exists){notify("Today's 3 × 15 sit-up session is already logged.");return}data.workouts.push({id:id(),date:today(),name:'Sit-ups',sets:3,reps:15,weight:0,notes:'45 total reps'});save();notify("Today's sit-up session logged: 3 × 15 = 45 reps.")});
$('#weightForm').addEventListener('submit',e=>{e.preventDefault();const weight=num($('#weightInput').value);if(weight<=0)return;data.weighIns.push({id:id(),date:today(),weight});data.profile.currentWeight=weight;$('#weightInput').value='';save();notify('Weigh-in saved.')});$('#waistForm').addEventListener('submit',e=>{e.preventDefault();const waist=num($('#waistInput').value);if(waist<=0)return;data.measurements.push({id:id(),date:today(),waist});$('#waistInput').value='';save();notify('Waist measurement saved.')});
function populateGoals(){const f=$('#goalForm');for(const [k,v] of Object.entries({...data.profile,...data.settings})){if(f.elements[k])f.elements[k].value=v}}
populateGoals();$('#goalForm').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.currentTarget);for(const k of ['currentWeight','targetWeight','bodyFat','targetBodyFat'])data.profile[k]=num(f.get(k));data.profile.targetDate=f.get('targetDate');data.profile.goal=f.get('goal');for(const k of ['calorieTarget','maintenance','proteinTarget','carbTarget','fatTarget'])data.settings[k]=num(f.get(k));save();notify('Goals and nutrition targets updated.')});
let scanBase=null;
// Reads a label serving like "2 tbsp (32 g)" into grams per serving and per unit.
function parseServing(txt){const out={grams:null,unitGrams:{}};if(!txt)return out;const t=String(txt).toLowerCase();const g=t.match(/(\d+(?:[.,]\d+)?)\s*(g|gram|grams|ml)\b/);if(!g)return out;out.grams=Number(g[1].replace(',','.'));out.unitGrams.serving=out.grams;const u=t.match(/(\d+(?:[.,]\d+)?|\d+\s*\/\s*\d+)\s*(tbsp|tablespoons?|tsp|teaspoons?|cups?|pieces?)\b/);if(u){let q=u[1].includes('/')?u[1].split('/').reduce((a,b)=>Number(a)/Number(b)):Number(String(u[1]).replace(',','.'));const name=u[2].startsWith('tablespoon')?'tbsp':u[2].startsWith('teaspoon')?'tsp':u[2].replace(/s$/,'');if(q>0)out.unitGrams[name]=Math.round(out.grams/q*10)/10;if(name==='tbsp'&&!out.unitGrams.tsp)out.unitGrams.tsp=Math.round(out.grams/q/3*10)/10;if(name==='tsp'&&!out.unitGrams.tbsp)out.unitGrams.tbsp=Math.round(out.grams/q*3*10)/10;}return out}
// Turns the scanned per-100 g values into totals for the quantity currently entered.
function rescaleScan(){if(!scanBase)return;const form=$('#foodForm'),E=form.elements,unit=E.unit.value,amount=num(E.amount.value);if(document.activeElement!==E.gramsPerUnit&&scanBase.unitGrams[unit])E.gramsPerUnit.value=scanBase.unitGrams[unit];let grams=unit==='g'||unit==='ml'?amount:unit==='oz'?amount*28.349523125:num(E.gramsPerUnit.value)>0?amount*num(E.gramsPerUnit.value):null;E.nutritionBasis.value='forAmount';const hint=$('#scanHint');if(grams===null){for(const k of ['calories','protein','carbs','fat','fiber'])E[k].value='';if(hint)hint.textContent='Enter the weight in grams of 1 '+unit+' of this food (check the label serving size), and the numbers will fill in.';return}for(const [k,v] of Object.entries(scanBase.per100))E[k].value=v===null?'':Math.round(v*grams/100*10)/10;if(hint)hint.textContent='Showing nutrition for '+amount+' '+unit+' ('+Math.round(grams*10)/10+' g).'}
['amount','unit','gramsPerUnit'].forEach(n=>{const f=$('#foodForm');f.elements[n].addEventListener('input',rescaleScan);f.elements[n].addEventListener('change',rescaleScan)});
['calories','protein','carbs','fat','fiber','nutritionBasis'].forEach(n=>$('#foodForm').elements[n].addEventListener('input',()=>{scanBase=null;const h=$('#scanHint');if(h)h.textContent=''}));
$('#foodDialog').addEventListener('close',()=>{scanBase=null;const h=$('#scanHint');if(h)h.textContent=''});
async function lookup(code){
 code=String(code||'').trim();
 if(!code){notify('Enter a barcode number first.');return}
 $('#lookupBtn').disabled=true;$('#lookupBtn').textContent='Looking up…';
 try{
  const res=await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,brands,nutriments,serving_size`);
  if(!res.ok)throw Error('The food database could not be reached.');
  const j=await res.json(),p=j.product;
  if(j.status!==1||!p)throw Error('No product found. Enter the nutrition label manually.');
  const n=p.nutriments||{},form=$('#foodForm');
  const read=(key)=>{const v=n[key];if(v===undefined||v===null||v===''||!Number.isFinite(Number(v)))return null;return Number(v)};
  let kcal=read('energy-kcal_100g');
  if(kcal===null){const kj=read('energy-kj_100g');if(kj!==null)kcal=kj/4.184;}
  const values={
   calories:kcal,
   protein:read('proteins_100g'),
   carbs:read('carbohydrates_100g'),
   fat:read('fat_100g'),
   fiber:read('fiber_100g')??read('fibers_100g')
  };
  const missing=Object.entries(values).filter(([,v])=>v===null).map(([k])=>({calories:'calories',protein:'protein',carbs:'carbohydrates',fat:'fat',fiber:'fibre'}[k]));
  form.elements.name.value=[p.product_name,p.brands].filter(Boolean).join(' · ')||('Barcode '+code);
  const serving=parseServing(p.serving_size);
  scanBase={per100:values,unitGrams:serving.unitGrams};
  if(serving.grams){form.elements.amount.value=1;form.elements.unit.value='serving';form.elements.gramsPerUnit.value=serving.grams;}
  else{form.elements.amount.value=100;form.elements.unit.value='g';form.elements.gramsPerUnit.value='';}
  rescaleScan();
  openDialog('#foodDialog');
  notify(missing.length?'Database entry is incomplete. Missing: '+missing.join(', ')+'. Check the package and fill these fields.':'Nutrition now matches the quantity shown. Change the quantity or unit and the numbers update. Check them against the package label.');
 }catch(err){notify(err.message)}
 finally{$('#lookupBtn').disabled=false;$('#lookupBtn').textContent='Look up'}
}
$('#lookupBtn').onclick=()=>lookup($('#barcodeInput').value);$('#barcodeInput').addEventListener('keydown',e=>{if(e.key==='Enter')lookup(e.currentTarget.value)});
function stopCamera(){scanLoop=false;cameraStream?.getTracks().forEach(t=>t.stop());cameraStream=null;$('#scannerVideo').srcObject=null}
$('#cameraBtn').onclick=async()=>{openDialog('#scanDialog');const help=$('#scanHelp');if(!('BarcodeDetector'in window)){help.textContent='This browser does not support built-in barcode detection. Type the barcode digits in the lookup field instead.';return}try{cameraStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}});const video=$('#scannerVideo');video.srcObject=cameraStream;await video.play();const detector=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']});scanLoop=true;help.textContent='Point the camera at the barcode.';const tick=async()=>{if(!scanLoop)return;try{const found=await detector.detect(video);if(found.length){const code=found[0].rawValue;stopCamera();$('#scanDialog').close();$('#barcodeInput').value=code;lookup(code);return}}catch{}requestAnimationFrame(tick)};tick()}catch(err){help.textContent='Camera access failed: '+err.message+'. You can enter the barcode digits manually.'}};$('#scanDialog').addEventListener('close',stopCamera);
$('#exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='comeback-kid-workout-backup-'+today()+'.json';a.click();URL.revokeObjectURL(url)};$('#importInput').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const imported=JSON.parse(await file.text());if(!imported.profile||!imported.foods||!imported.workouts)throw Error('That file does not look like a Comeback Kid backup.');data={...defaults,...imported,profile:{...defaults.profile,...imported.profile},settings:{...defaults.settings,...imported.settings}};save();populateGoals();notify('Backup imported successfully.')}catch(err){notify(err.message)}e.target.value=''};
$('#nextQuote').addEventListener('click',showNextQuote);showNextQuote();
render();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});