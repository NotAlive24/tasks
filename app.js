'use strict';
const KEY='taskdeck.v1';
const DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const FONTS={System:'system-ui,sans-serif',Serif:'Georgia,serif',Rounded:'ui-rounded,"Nunito",system-ui,sans-serif',Mono:'ui-monospace,monospace'};
const PAGES=['today','reviews','study','lists','goals'];
let uid=()=>'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);

function blank(){return{app:'taskdeck',v:1,
 s:{title:'My Tasks',mode:'amoled',accent:'#d97757',font:'System',size:15,radius:16,pad:14,wall:'plain',c1:'#3b1d5a',c2:'#0b3a53',glass:false,blur:14,alpha:45,tint:18,h12:true,roll:0,pct:80,year:new Date().getFullYear()+1,ready:false,
  tabs:{today:{name:'Today',on:true},reviews:{name:'Reviews',on:true},study:{name:'Study',on:true},lists:{name:'Lists',on:true},goals:{name:'Goals',on:true}}},
 groups:[],tt:{from:'',days:[1,2,3,4,5],periods:[],cells:{}},subjects:[],lists:[],goals:{},
 q:{week:[{id:'w1',text:'What did I finish?'},{id:'w2',text:'What slipped, and why?'},{id:'w3',text:'Top 3 for next week'}],month:[{id:'m1',text:'Which goals moved forward?'},{id:'m2',text:'What will I change?'}]},
 log:{},ok:{},reviews:{}}}

/* Only known fields of the right type survive loading and importing. */
function clean(x){
 const d=blank();if(!x||x.app!=='taskdeck'||typeof x.s!=='object')throw new Error('Not a backup from this app');
 const str=(v,n=2000)=>typeof v==='string'?v.slice(0,n):'';
 const num=(v,a,b,f)=>Number.isFinite(+v)?Math.min(b,Math.max(a,+v)):f;
 const id=v=>/^[\w-]{1,40}$/.test(v)&&!(v in {})?v:uid();
 const arr=v=>Array.isArray(v)?v.slice(0,500):[];
 const obj=(v,f)=>{const o={};if(v&&typeof v==='object')for(const k of Object.keys(v))if(/^[\w :-]{1,60}$/.test(k)&&!(k in {}))o[k]=f(v[k]);return o};
 const color=(v,f)=>/^#[0-9a-f]{6}$/i.test(v)?v:f;
 const days=v=>arr(v).map(Number).filter(n=>n>=0&&n<7);
 const s=x.s,o=d.s;
 o.title=str(s.title,60)||o.title;
 if(['amoled','dark','light'].includes(s.mode))o.mode=s.mode;
 if(FONTS[s.font])o.font=s.font;
 if(['plain','gradient','glow'].includes(s.wall))o.wall=s.wall;
 for(const k of ['accent','c1','c2'])o[k]=color(s[k],o[k]);
 for(const [k,a,b] of [['size',12,22],['radius',0,30],['pad',6,24],['blur',0,30],['alpha',10,95],['tint',0,60],['roll',0,12],['pct',10,100],['year',2000,2100]])o[k]=num(s[k],a,b,o[k]);
 for(const k of ['glass','h12','ready'])if(typeof s[k]==='boolean')o[k]=s[k];
 for(const p of PAGES){const t=s.tabs&&s.tabs[p];if(t)o.tabs[p]={name:str(t.name,20)||o.tabs[p].name,on:t.on!==false}}
 const texts=v=>arr(v).map(i=>({id:id(i&&i.id),text:str(i&&i.text,300)}));
 const checks=v=>arr(v).map(i=>({id:id(i&&i.id),text:str(i&&i.text,300),done:!!(i&&i.done)}));
 d.groups=arr(x.groups).map(g=>({id:id(g.id),name:str(g.name,60),from:str(g.from,10),to:str(g.to,10),items:arr(g.items).map(i=>({id:id(i.id),text:str(i.text,300),time:str(i.time,5),days:days(i.days),key:!!i.key}))}));
 const t=x.tt||{};
 d.tt={from:str(t.from,10),days:days(t.days),periods:arr(t.periods).map(p=>({id:id(p.id),start:str(p.start,5),end:str(p.end,5)})),cells:obj(t.cells,v=>str(v,40))};
 d.subjects=arr(x.subjects).map(u=>({id:id(u.id),name:str(u.name,100),teacher:str(u.teacher,100),tasks:texts(u.tasks)}));
 d.lists=arr(x.lists).map(l=>({id:id(l.id),name:str(l.name,100),items:checks(l.items)}));
 d.goals=obj(x.goals,checks);
 if(x.q)d.q={week:texts(x.q.week),month:texts(x.q.month)};
 d.log=obj(x.log,v=>obj(v,Boolean));d.ok=obj(x.ok,Boolean);
 d.reviews=obj(x.reviews,v=>obj(v,a=>str(a,5000)));
 return d;
}

let S=blank(),saveFailed=false;
try{const raw=localStorage.getItem(KEY);if(raw)S=clean(JSON.parse(raw))}
catch(e){try{localStorage.setItem(KEY+'.broken',localStorage.getItem(KEY))}catch(_){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));saveFailed=false}catch(e){saveFailed=true;toast('Could not save. Export a backup now.')}}

const $=i=>document.getElementById(i);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const now=()=>{const d=new Date();d.setHours(d.getHours()-S.s.roll);return d};
const time=t=>{if(!/^\d\d?:\d\d$/.test(t))return '';if(!S.s.h12)return t;const[h,m]=t.split(':').map(Number);return (h%12||12)+':'+String(m).padStart(2,'0')+(h<12?' AM':' PM')};
const live=(g,day)=>(!g.from||day>=g.from)&&(!g.to||day<=g.to);
const todays=d=>S.groups.filter(g=>live(g,iso(d))).map(g=>({g,items:g.items.filter(i=>!i.days.length||i.days.includes(d.getDay()))})).filter(x=>x.items.length);
let toastTimer;
function toast(m){$('toast').textContent=m;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',3500)}

function judge(d){const all=todays(d).flatMap(x=>x.items),k=iso(d),log=S.log[k]||{},key=all.filter(i=>i.key);
 if(!all.length){delete S.ok[k];return}
 S.ok[k]=key.length?key.every(i=>log[i.id]):all.filter(i=>log[i.id]).length/all.length*100>=S.s.pct}
function streak(){const d=now();let n=0;if(!S.ok[iso(d)])d.setDate(d.getDate()-1);
 for(let i=0;i<3660;i++){const k=iso(d);if(S.ok[k])n++;else if(todays(d).length||k in S.ok)break;d.setDate(d.getDate()-1)}return n}

const card=(h,body,wide)=>'<section class="card'+(wide?' wide':'')+'">'+(h?'<h3>'+esc(h)+'</h3>':'')+body+'</section>';
const bar=(a,b)=>'<div class="bar"><i style="width:'+(b?a/b*100:0)+'%"></i></div><div class="sub">'+a+' of '+b+' done</div>';
const check=(on,attr,label)=>'<label class="row"><input type="checkbox" '+attr+(on?' checked':'')+'><span>'+label+'</span></label>';
const btn=(label,act,path,cls,extra)=>'<button type="button" class="'+(cls||'')+'" data-act="'+act+'" data-path="'+(path||'')+'"'+(extra?' data-arg="'+extra+'"':'')+'>'+label+'</button>';
const field=(path,value,type,hint)=>'<input type="'+(type||'text')+'" data-bind="'+path+'" value="'+esc(value)+'" placeholder="'+esc(hint||'')+'" aria-label="'+esc(hint||path)+'">';
const move=path=>btn('↑','up',path)+btn('↓','down',path)+btn('✕','del',path);

const V={};
V.today=()=>{
 const d=now(),k=iso(d),log=S.log[k]||{},gs=todays(d),all=gs.flatMap(x=>x.items);
 let h=card('Streak: '+streak()+(streak()===1?' day':' days'),bar(all.filter(i=>log[i.id]).length,all.length),true);
 if(d.getDay()===0)h+=card('Weekly review day',btn('Start review','go','reviews','main'));
 const t=new Date(d);t.setDate(t.getDate()+1);if(t.getDate()===1)h+=card('Monthly review day',btn('Start review','go','reviews','main'));
 gs.forEach(x=>h+=card(x.g.name,x.items.map(i=>check(log[i.id],'data-log="'+i.id+'"',(i.time?'<b>'+time(i.time)+'</b> ':'')+esc(i.text)+(i.key?' ★':''))).join('')));
 const cls=S.tt.days.includes(d.getDay())&&(!S.tt.from||k>=S.tt.from)?S.tt.periods.filter(p=>S.tt.cells[d.getDay()+'-'+p.id]):[];
 if(cls.length)h+=card('Today\'s classes',cls.map(p=>'<div class="row"><span>'+time(p.start)+' – '+time(p.end)+'</span><b>'+esc(S.tt.cells[d.getDay()+'-'+p.id])+'</b></div>').join(''));
 if(!all.length)h+=card('Nothing scheduled','<p>Add your routine in Settings.</p>',true);
 return h;
};
function periodKeys(){const d=now(),m=new Date(d);m.setDate(d.getDate()-(d.getDay()+6)%7);return{week:'week '+iso(m),month:'month '+iso(d).slice(0,7)}}
V.reviews=()=>{
 const keys=periodKeys();let h='';
 for(const type of ['week','month']){const k=keys[type],a=S.reviews[k]||{};
  h+=card(type==='week'?'This week':'This month','<p class="sub">'+k.split(' ')[1]+' · saves as you type</p>'+S.q[type].map(q=>'<label class="field">'+esc(q.text)+'<textarea data-rev="'+k+'" data-q="'+q.id+'">'+esc(a[q.id]||'')+'</textarea></label>').join(''))}
 const old=Object.keys(S.reviews).filter(k=>k!==keys.week&&k!==keys.month).sort().reverse();
 if(old.length)h+=card('Past reviews',old.map(k=>'<details><summary>'+esc(k)+'</summary>'+S.q[k.startsWith('week')?'week':'month'].map(q=>'<p><b>'+esc(q.text)+'</b><br>'+esc(S.reviews[k][q.id]||'-')+'</p>').join('')+'</details>').join(''),true);
 return h;
};
V.study=()=>{
 let h='';const t=S.tt,k=periodKeys().week,log=S.log[k]||{};
 if(t.periods.length)h+=card('Timetable','<div class="scroll"><table><tr><th>Time</th>'+t.days.map(n=>'<th>'+DOW[n]+'</th>').join('')+'</tr>'+t.periods.map(p=>'<tr><th>'+time(p.start)+'</th>'+t.days.map(n=>'<td>'+esc(t.cells[n+'-'+p.id]||'')+'</td>').join('')+'</tr>').join('')+'</table></div>',true);
 S.subjects.forEach(u=>h+=card(u.name,'<p class="sub">'+esc(u.teacher)+' · resets weekly</p>'+u.tasks.map(i=>{const key=u.id+'-'+i.id;return check(log[key],'data-week="'+key+'"',esc(i.text))}).join('')));
 return h||card('No subjects yet','<p>Add subjects and a timetable in Settings.</p>',true);
};
const checklist=(title,items,path)=>card(title,bar(items.filter(i=>i.done).length,items.length)+items.map((i,n)=>check(i.done,'data-bind="'+path+'.'+n+'.done"',esc(i.text))).join('')+'<div class="line"><input type="text" id="add-'+path+'" placeholder="Add item" aria-label="Add item">'+btn('Add','quick',path,'main')+'</div>');
V.lists=()=>S.lists.map((l,n)=>checklist(l.name,l.items,'lists.'+n+'.items')).join('')||card('No lists yet','<p>Create roadmaps or checklists in Settings.</p>',true);
V.goals=()=>MON.map((m,n)=>{const k=S.s.year+'-'+String(n+1).padStart(2,'0');return checklist(m+' '+S.s.year,S.goals[k]||[],'goals.'+k)}).join('');

const open=new Set();
const fold=(key,title,body)=>'<details class="card wide" data-key="'+key+'"'+(open.has(key)?' open':'')+'><summary>'+esc(title)+'</summary>'+body+'</details>';
const range=(k,label,a,b)=>'<label class="field">'+label+': '+S.s[k]+'<input type="range" min="'+a+'" max="'+b+'" value="'+S.s[k]+'" data-bind="s.'+k+'"></label>';
const select=(k,label,opts)=>'<label class="field">'+label+' <select data-bind="s.'+k+'">'+opts.map(o=>'<option'+(S.s[k]===o?' selected':'')+'>'+o+'</option>').join('')+'</select></label>';
const toggle=(path,on,label)=>check(on,'data-bind="'+path+'"',label).replace('class="row"','class="row plain"');
const days=(list,path)=>'<div class="line days">'+DOW.map((d,n)=>btn(d,'day',path,list.includes(n)?'on':'',String(n))).join('')+'</div>';
V.settings=()=>{
 let h=fold('look','Appearance','<label class="field">App name '+field('s.title',S.s.title)+'</label>'+select('mode','Theme',['amoled','dark','light'])+'<label class="field">Accent '+field('s.accent',S.s.accent,'color')+'</label>'+select('font','Font',Object.keys(FONTS))+range('size','Text size',12,22)+range('radius','Corner roundness',0,30)+range('pad','Spacing',6,24)+select('wall','Background',['plain','gradient','glow'])+'<div class="line">Background colours '+field('s.c1',S.s.c1,'color')+field('s.c2',S.s.c2,'color')+'</div>'+toggle('s.glass',S.s.glass,'Liquid glass (turn off if your phone lags)')+(S.s.glass?range('blur','Blur',0,30)+range('alpha','Glass opacity',10,95)+range('tint','Accent tint',0,60):''));
 h+=fold('gen','General',toggle('s.h12',S.s.h12,'12-hour clock (AM/PM)')+range('roll','New day starts at (hours after midnight)',0,12)+range('pct','% needed for a streak day (if nothing is starred)',10,100)+'<label class="field">Goals year '+field('s.year',S.s.year,'number')+'</label><p class="sub">Tabs: rename or hide</p>'+PAGES.map(p=>'<div class="line"><input type="checkbox" data-bind="s.tabs.'+p+'.on"'+(S.s.tabs[p].on?' checked':'')+' aria-label="show '+p+'">'+field('s.tabs.'+p+'.name',S.s.tabs[p].name)+'</div>').join(''));
 h+=fold('routine','Daily routine',S.groups.map((g,a)=>fold('g'+g.id,g.name||'Section','<div class="line">'+field('groups.'+a+'.name',g.name,'text','Section name')+move('groups.'+a)+'</div><div class="line">From '+field('groups.'+a+'.from',g.from,'date')+' to '+field('groups.'+a+'.to',g.to,'date')+'</div>'+g.items.map((i,b)=>{const p='groups.'+a+'.items.'+b;return '<div class="item"><div class="line">'+field(p+'.text',i.text,'text','Task')+field(p+'.time',i.time,'time','Time')+'</div>'+days(i.days,p+'.days')+'<div class="line">'+btn('★ Counts for streak','flip',p+'.key',i.key?'on':'')+move(p)+'</div></div>'}).join('')+btn('+ Task','add','groups.'+a+'.items','main'))).join('')+btn('+ Section','add','groups','main')+'<p class="sub">No days selected means every day. Empty dates mean always.</p>');
 const t=S.tt;
 h+=fold('tt','Timetable','<p class="sub">Class days</p>'+days(t.days,'tt.days')+'<div class="line">Show on Today from '+field('tt.from',t.from,'date')+'</div>'+t.periods.map((p,n)=>'<div class="line">'+field('tt.periods.'+n+'.start',p.start,'time')+field('tt.periods.'+n+'.end',p.end,'time')+move('tt.periods.'+n)+'</div>').join('')+btn('+ Period','add','tt.periods','main')+'<div class="scroll"><table><tr><th></th>'+t.days.map(n=>'<th>'+DOW[n]+'</th>').join('')+'</tr>'+t.periods.map(p=>'<tr><th>'+time(p.start)+'</th>'+t.days.map(n=>'<td>'+field('tt.cells.'+n+'-'+p.id,t.cells[n+'-'+p.id]||'')+'</td>').join('')+'</tr>').join('')+'</table></div>');
 const nested=(key,title,sub,extra)=>fold(key,title,S[key].map((u,a)=>'<div class="item"><div class="line">'+field(key+'.'+a+'.name',u.name,'text','Name')+move(key+'.'+a)+'</div>'+extra(u,a)+u[sub].map((i,b)=>'<div class="line">'+field(key+'.'+a+'.'+sub+'.'+b+'.text',i.text,'text','Item')+move(key+'.'+a+'.'+sub+'.'+b)+'</div>').join('')+btn('+ Item','add',key+'.'+a+'.'+sub)+'</div>').join('')+btn('+ New','add',key,'main'));
 h+=nested('subjects','Subjects and revision tasks','tasks',(u,a)=>'<div class="line">'+field('subjects.'+a+'.teacher',u.teacher,'text','Teacher')+'</div>');
 h+=nested('lists','Lists and roadmaps','items',()=>'');
 h+=fold('q','Review questions',['week','month'].map(type=>'<p class="sub">'+type+'ly</p>'+S.q[type].map((q,n)=>'<div class="line">'+field('q.'+type+'.'+n+'.text',q.text)+move('q.'+type+'.'+n)+'</div>').join('')+btn('+ Question','add','q.'+type)).join(''));
 open.add('data');
 h+=fold('data','Backup and privacy','<p>Your data stays in this browser. Nothing is uploaded. Export often: clearing browser data deletes it.</p><div class="line">'+btn('Export JSON','export','','main')+btn('Import and replace','import','','','replace')+btn('Import and merge','import','','','merge')+'</div><p class="sub">The backup file is not encrypted, so keep it private.</p><div class="line">'+btn('Erase everything','erase')+'</div>');
 return h;
};
V.welcome=()=>card('Welcome','<p>Pick a starting point. You can change everything later.</p><div class="line">'+btn('Starter routine','start','starter','main')+btn('Blank','start','blank')+btn('Import backup','import','','','replace')+'</div>',true);

let tab='today';
function theme(){
 const s=S.s,r=document.documentElement.style,c={amoled:['#000000','#0e0d0c','#f3ece2','#a3968a','#2a2522'],dark:['#1f1d1b','#2a2724','#f3ece2','#b3a79b','#403a35'],light:['#faf6ef','#ffffff','#2e2723','#776a5e','#e6dccd']}[s.mode];
 ['--bg','--card','--ink','--sub','--line'].forEach((k,i)=>r.setProperty(k,c[i]));
 r.setProperty('--accent',s.accent);r.setProperty('--font',FONTS[s.font]);r.setProperty('--size',s.size+'px');
 r.setProperty('--radius',s.radius+'px');r.setProperty('--pad',s.pad+'px');r.setProperty('--blur',s.blur+'px');r.setProperty('--alpha',s.alpha+'%');r.setProperty('--tint',s.tint+'%');
 r.setProperty('--wall',s.wall==='gradient'?'linear-gradient(150deg,'+s.c1+','+c[0]+' 55%,'+s.c2+')':s.wall==='glow'?'radial-gradient(circle at 15% 15%,'+s.c1+',transparent 55%),radial-gradient(circle at 85% 75%,'+s.c2+',transparent 55%),'+c[0]:c[0]);
 document.body.classList.toggle('glass',s.glass);
 document.querySelector('meta[name=theme-color]').content=c[0];
}
function render(){
 theme();const y=window.scrollY;
 if(S.s.ready&&tab!=='settings'&&!S.s.tabs[tab].on)tab='settings';
 $('title').textContent=S.s.title;document.title=S.s.title;
 $('date').textContent=now().toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'});
 $('view').innerHTML=V[S.s.ready?tab:'welcome']();
 $('nav').innerHTML=S.s.ready?PAGES.filter(p=>S.s.tabs[p].on).concat('settings').map(p=>btn(esc(p==='settings'?'Settings':S.s.tabs[p].name),'go',p,p===tab?'on':'')).join(''):'';
 window.scrollTo(0,y);
}

const at=path=>path.split('.').reduce((o,k)=>o[k],S);
const fresh={groups:()=>({id:uid(),name:'New section',from:'',to:'',items:[]}),items:()=>({id:uid(),text:'',time:'',days:[],key:false,done:false}),periods:()=>({id:uid(),start:'09:00',end:'10:00'}),tasks:()=>({id:uid(),text:''}),subjects:()=>({id:uid(),name:'New subject',teacher:'',tasks:[]}),lists:()=>({id:uid(),name:'New list',items:[]}),week:()=>({id:uid(),text:''}),month:()=>({id:uid(),text:''})};
function starter(){S.groups=[['Morning',['Wake up on time','Exercise']],['Study',['1 focused study session']],['Night',['Plan tomorrow','Sleep on time']]].map(([name,l])=>({...fresh.groups(),name,items:l.map(text=>({id:uid(),text,time:'',days:[],key:false}))}))}

function merge(a,b){ /* b wins; lists are joined by id */
 if(Array.isArray(a)){if(a.concat(b).some(x=>typeof x!=='object'))return b;const m=new Map(a.map(x=>[x.id,x]));b.forEach(x=>m.set(x.id,m.has(x.id)?merge(m.get(x.id),x):x));return[...m.values()]}
 if(a&&typeof a==='object'){const o={...a};for(const k in b)o[k]=k in o?merge(o[k],b[k]):b[k];return o}
 return b}

let importMode='replace';
const acts={
 go:p=>{tab=p;render();window.scrollTo(0,0)},
 add:p=>{const k=p.split('.').pop();at(p).push(fresh[k]())},
 quick:p=>{const v=$('add-'+p).value.trim();if(!v)return false;if(p.startsWith('goals.'))S.goals[p.slice(6)]||=[];at(p).push({id:uid(),text:v,done:false})},
 del:p=>{if(!confirm('Delete this?'))return false;const k=p.split('.'),n=+k.pop();at(k.join('.')).splice(n,1)},
 up:p=>{const k=p.split('.'),n=+k.pop(),a=at(k.join('.'));if(n)[a[n-1],a[n]]=[a[n],a[n-1]]},
 down:p=>{const k=p.split('.'),n=+k.pop(),a=at(k.join('.'));if(n<a.length-1)[a[n+1],a[n]]=[a[n],a[n+1]]},
 day:(p,d)=>{const a=at(p),n=+d,i=a.indexOf(n);i<0?a.push(n):a.splice(i,1);a.sort()},
 flip:p=>{const k=p.split('.'),last=k.pop(),o=at(k.join('.'));o[last]=!o[last]},
 start:p=>{if(p==='starter')starter();S.s.ready=true;tab='settings';open.add('routine')},
 import:(p,mode)=>{importMode=mode;$('file').click();return false},
 export:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,1)],{type:'application/json'}));a.download='tasks-backup-'+iso(new Date())+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);return false},
 erase:()=>{if(!confirm('Erase all data on this device?'))return false;S=blank();localStorage.removeItem(KEY+'.broken')}
};
document.addEventListener('click',e=>{
 if(e.target.id==='reload'){if(waiting)waiting.postMessage('skip');return}
 const b=e.target.closest('[data-act]');if(!b)return;
 if(acts[b.dataset.act](b.dataset.path,b.dataset.arg)!==false&&b.dataset.act!=='go'){judge(now());save();render()}
});
function bind(el){
 const k=el.dataset.bind.split('.'),last=k.pop();if(k[0]==='goals')S.goals[k[1]]||=[];
 const o=k.reduce((x,y)=>x[y],S);
 o[last]=el.type==='checkbox'?el.checked:el.type==='range'||el.type==='number'?+el.value:el.value;
}
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.dataset.rev){(S.reviews[el.dataset.rev]||={})[el.dataset.q]=el.value;save()}
 else if(el.dataset.bind&&el.type!=='checkbox'&&el.type!=='number'){bind(el);save();if(el.type==='color'||el.type==='range')theme()}
});
document.addEventListener('change',e=>{
 const el=e.target,d=el.dataset;
 if(el.id==='file')return load(el);
 if(d.log){const k=iso(now());(S.log[k]||={})[d.log]=el.checked;judge(now())}
 else if(d.week){(S.log[periodKeys().week]||={})[d.week]=el.checked}
 else if(d.bind){bind(el);if(el.type==='number')S.s.year=Math.min(2100,Math.max(2000,S.s.year))}
 else return;
 save();
 if(el.type==='checkbox'||el.type==='range'||el.tagName==='SELECT')render();
});
document.addEventListener('toggle',e=>{const k=e.target.dataset.key;if(k)e.target.open?open.add(k):open.delete(k)},true);
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id&&e.target.id.startsWith('add-'))e.target.nextElementSibling.click()});
async function load(el){
 const f=el.files[0];el.value='';if(!f)return;
 try{if(f.size>5e6)throw new Error('File too large');
  const inc=clean(JSON.parse(await f.text()));
  if(S.s.ready&&!confirm(importMode==='merge'?'Merge this backup into your data?':'Replace all current data with this backup?'))return;
  S=importMode==='merge'&&S.s.ready?clean(merge(S,inc)):inc;S.s.ready=true;tab='today';save();render();toast('Backup loaded');
 }catch(err){toast('Import failed: '+err.message)}
}
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue){try{S=clean(JSON.parse(e.newValue));render()}catch(_){}}});
let lastDay=iso(now());
const tick=()=>{const d=iso(now());if(d!==lastDay){lastDay=d;render()}};
setInterval(tick,60000);document.addEventListener('visibilitychange',tick);
render();
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
let waiting=null;
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
 const had=!!navigator.serviceWorker.controller;
 const offer=w=>{waiting=w;$('update').hidden=false};
 navigator.serviceWorker.register('sw.js').then(r=>{
  if(r.waiting)offer(r.waiting);
  r.addEventListener('updatefound',()=>{const w=r.installing;w.addEventListener('statechange',()=>{if(w.state==='installed'&&had)offer(w)})});
 });
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)location.reload()});
}
