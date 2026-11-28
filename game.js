const KEY='burgfried1';
const fresh=()=>({r:{w:200,s:150,g:50},l:{hall:1,wood:1,stone:1,mine:1,bar:0},t:{sw:0,ar:0,kn:0},q:null,tab:'dorf',last:Date.now(),d:30,h:{},rs:{prod:0,atk:0},m:[],b:{},tq:[],tut:0,raid:Date.now()+180000});
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
S=Object.assign(fresh(),S||{});S.l=Object.assign({tower:0,wall:0,store:0,market:0,forge:0,trap:0},S.l);S.t=Object.assign({sw:0,ar:0,kn:0,lz:0,ma:0},S.t);if(S.tab==='kampf')S.tab='dorf';
const B={
 hall:{n:'Rathaus',e:'🏰',b:{w:80,s:60,g:0},d:'Mehr Lager, schaltet höhere Stufen frei'},
 wood:{n:'Holzfäller',e:'🪓',b:{w:40,s:20,g:0},rate:.8,res:'w',d:'Holz'},
 stone:{n:'Steinbruch',e:'⛏️',b:{w:50,s:30,g:0},rate:.5,res:'s',d:'Stein'},
 mine:{n:'Goldmine',e:'💰',b:{w:70,s:50,g:0},rate:.3,res:'g',d:'Gold'},
 bar:{n:'Kaserne',e:'⚔️',b:{w:90,s:70,g:20},d:'+6 Armeeplätze pro Stufe'},tower:{n:'Wachturm',e:'🗼',b:{w:100,s:120,g:30},d:'Schützt vor Überfällen'},wall:{n:'Stadtmauer',e:'🧱',b:{w:60,s:150,g:0},d:'Mauer um dein Dorf'},store:{n:'Lagerhaus',e:'📦',b:{w:110,s:90,g:10},d:'Mehr Lagerplatz',u:2},market:{n:'Markt',e:'🏪',b:{w:120,s:100,g:40},rate:.2,res:'g',d:'Gold',u:4},forge:{n:'Schmiede',e:'🔨',b:{w:100,s:120,g:60},d:'Kampfkraft',u:3},trap:{n:'Fallenfeld',e:'🪤',b:{w:80,s:100,g:40},d:'Fallen',u:5}};
const T={
 sw:{n:'Schwertkämpfer',e:'🗡️',c:{w:15,s:0,g:5},p:10},
 ar:{n:'Bogenschütze',e:'🏹',c:{w:10,s:10,g:10},p:16},
 kn:{n:'Ritter',e:'🐴',c:{w:0,s:25,g:30},p:40,min:3,s:12},lz:{n:'Lanzenträger',e:'🔱',c:{w:25,s:10,g:5},p:22,min:2,s:8},ma:{n:'Magier',e:'🧙',c:{w:0,s:30,g:60},p:70,min:5,s:20}};
const CAMPS=[['Wegelagerer','🏕️',30],['Räuberhöhle','🕳️',90],['Orkwacht','👹',220],['Schwarzer Turm','🗼',500],['Drachenhort','🐉',1100]]
 .map(([n,e,p])=>({n,e,p,loot:{w:Math.round(p*3),s:Math.round(p*2),g:Math.round(p*.9)}}));
const IC={w:'🪵',s:'🪨',g:'🪙'};
const cap=()=>400+500*S.l.hall+300*S.l.store;
const maxLv=k=>k==='hall'?8:S.l.hall+1;
const cost=k=>{const f=Math.pow(1.7,S.l[k]),b=B[k].b;return{w:Math.round(b.w*f),s:Math.round(b.s*f),g:Math.round(b.g*f)}};
const dur=k=>Math.round(4*Math.pow(1.5,S.l[k]))*1000*(evOn('bier')?.6:1);
const afford=c=>S.r.w>=c.w&&S.r.s>=c.s&&S.r.g>=c.g;
const pay=c=>{for(const x in c)S.r[x]-=c[x]};
const cs=c=>Object.entries(c).filter(e=>e[1]>0).map(([k,v])=>IC[k]+v).join(' ');
const army=()=>Object.values(S.t).reduce((a,b)=>a+b,0)+S.tq.length;
const armyCap=()=>6*S.l.bar;
const H={al:{n:'Ritter Aldric',e:'🛡️',p:60,d:40},ly:{n:'Bogenmeisterin Lyra',e:'🧝',p:110,d:90},dr:{n:'Drachenlord Kael',e:'🐲',p:240,d:200}};
const RS={prod:{n:'Landwirtschaft',e:'🌾',t:'+15% Produktion pro Stufe',b:{s:80,g:40}},atk:{n:'Waffenschmiede',e:'⚒️',t:'+10% Kampfkraft pro Stufe',b:{s:100,g:60}}};
const prodMul=()=>(1+.15*S.rs.prod+.01*S.m.length+.02*alLv()+(S.b[5]?.1:0))*(evOn('ernte')?1.5:1);
const power=()=>Math.round((Object.keys(S.t).reduce((a,k)=>a+S.t[k]*T[k].p,0)+Object.keys(S.h).reduce((a,k)=>a+H[k].p,0))*(1+.1*S.rs.atk+.05*S.l.forge)*(evOn('krieg')?1.25:1));
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let tt;
function toast(m){const t=document.getElementById('toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),2200)}

function tick(){
 const now=Date.now(),dt=Math.min((now-S.last)/1000,28800);S.last=now;if(now>=S.raid){S.raid=now+180000;raid()}let td=0;while(S.tq[0]&&now>=S.tq[0].end){S.t[S.tq.shift().k]++;td=1}if(td&&S.tab==='armee')render();if(S.ev&&now>=S.ev.end){S.ev=null;S.evcd=now+180000;toast('Event beendet');if(S.tab==='dorf')render()}if(!S.ev&&S.evcd&&now>=S.evcd){S.evcd=0;if(S.tab==='dorf')render()}
 for(const k in B){const b=B[k];if(b.rate)S.r[b.res]=Math.max(S.r[b.res],Math.min(cap(),S.r[b.res]+b.rate*S.l[k]*prodMul()*(evOn('huhn')&&b.res==='g'?3:1)*dt))}
 if(S.q&&now>=S.q.end){const k=S.q.k;S.l[k]++;S.q=null;toast(B[k].n+' ist jetzt Stufe '+S.l[k]);save();render();return}
 update();
}
function update(){
 for(const k of['w','s','g']){const el=document.getElementById('r'+k);if(el)el.textContent=Math.floor(S.r[k])}
 const ee=document.getElementById('evt');if(ee&&S.ev)ee.textContent=Math.max(0,Math.ceil((S.ev.end-Date.now())/1000))+' s';const tqe=document.getElementById('tq');if(tqe)tqe.textContent=S.tq.length?S.tq.length+' in Ausbildung, nächste in '+Math.max(0,Math.ceil((S.tq[0].end-Date.now())/1000))+' s':'';const q=document.getElementById('qt');if(q&&S.q)q.textContent=Math.max(0,Math.ceil((S.q.end-Date.now())/1000))+' s';
 document.querySelectorAll('[data-c]').forEach(b=>{const[w,s,g]=b.dataset.c.split(',').map(Number);b.disabled=b.dataset.lock==='1'||!afford({w,s,g})});
}
function build(k){
 if(S.q)return toast('Der Baumeister ist beschäftigt');
 const c=cost(k);if(!afford(c)||B[k].u>S.l.hall)return;
 pxp(10);pay(c);S.q={k,end:Date.now()+dur(k)};save();render();
}
function train(k){
 const t=T[k];if(!afford(t.c)||army()>=armyCap())return;
 pxp(5);pay(t.c);const L=S.tq[S.tq.length-1];S.tq.push({k,end:Math.max(Date.now(),L?L.end:0)+(t.s||6)*1000});save();render();
}
function attack(i){
 const c=CAMPS[i],p=power();
 if(!p)return toast('Du hast keine Truppen');
 const win=p*(.85+Math.random()*.3)>=c.p,f=win?.25:.7;
 for(const k in S.t)S.t[k]-=Math.round(S.t[k]*f);
 if(win){for(const x in c.loot)S.r[x]=Math.min(Math.max(S.r[x],cap()),S.r[x]+c.loot[x]);toast('Sieg! Beute: '+cs(c.loot))}
 else toast('Niederlage. Viele Truppen sind gefallen.');
 save();render();
}
const camp=i=>{const p=Math.round(30*Math.pow(1.35,i));return{p,e:['🏕️','🕳️','👹','🗼','🐉'][i%5],n:'Gebiet '+(i+1),loot:{w:p*3,s:p*2,g:Math.round(p*.9)}}};
const MAPN=20;
function raid(){const e=40*S.l.hall*S.l.hall,d=S.l.tower*60+S.l.wall*40+S.l.trap*50+power()*.3;
 {const m=document.querySelector('.map');if(m){m.classList.add('hit');setTimeout(()=>m.classList.remove('hit'),1100)}}if(G)G.raid(d>=e);if(d>=e)toast('Überfall abgewehrt!');
 else{for(const k of['w','s','g'])S.r[k]=Math.floor(S.r[k]*.8);toast('Überfall! 20% deiner Rohstoffe wurden geraubt')}
 save()}
function conquer(i){const c=camp(i),p=power();if(!p)return toast('Du hast keine Truppen');
 const win=p*(.85+Math.random()*.3)>=c.p,f=win?.25:.7;
 for(const k in S.t)S.t[k]-=Math.round(S.t[k]*f);
 if(win){pxp(20);S.m.push(i);for(const x in c.loot)S.r[x]=Math.min(Math.max(S.r[x],cap()),S.r[x]+c.loot[x]);toast('Gebiet erobert! +1% Produktion')}
 else toast('Niederlage. Viele Truppen sind gefallen.');
 save();render()}
function hero(k){const h=H[k];if(S.h[k]||S.d<h.d)return;S.d-=h.d;S.h[k]=1;save();render()}
const rcost=k=>{const f=Math.pow(2,S.rs[k]),b=RS[k].b;return{w:0,s:b.s*f,g:b.g*f}};
function research(k){const c=rcost(k);if(S.rs[k]>=5||!afford(c))return;pay(c);S.rs[k]++;save();render()}
function finish(){if(!S.q)return;const n=Math.ceil((S.q.end-Date.now())/5000);if(S.d<n)return toast('Zu wenige Diamanten');S.d-=n;S.q.end=0;tick()}
const SHOP=[
{n:'Diamantenbeutel',e:'💎',x:'80 Diamanten',pr:'0,99 €',g:{d:80}},
{n:'Diamantentruhe',e:'🧰',x:'500 Diamanten',pr:'4,99 €',g:{d:500}},
{n:'Diamantentresor',e:'🏦',x:'1.200 Diamanten',pr:'9,99 €',g:{d:1200}},
{n:'Rohstoffpaket',e:'📦',x:'je 5.000 Holz, Stein und Gold',pr:'2,99 €',g:{w:5000,s:5000,g:5000}},
{n:'Starterpaket (einmalig)',e:'🎁',x:'300 Diamanten, je 2.000 Rohstoffe, Held Aldric',pr:'4,99 €',g:{d:300,w:2000,s:2000,g:2000,h:'al'},once:1},{n:'Event-Pass Erntefest',e:'🎟️',x:'Produktion dauerhaft +10 %, 100 Pass-XP',pr:'4,99 €',g:{x:100},once:1}];
function buy(i){const p=SHOP[i];if(p.once&&S.b[i])return;
 for(const k in p.g){if(k==='d')S.d+=p.g[k];else if(k==='h')S.h[p.g[k]]=1;else if(k==='x')pxp(p.g[k]);else S.r[k]+=p.g[k]}
 if(p.once)S.b[i]=1;toast('Demo-Kauf: '+p.n);save();render()}
const POS={tower:[50,10],wood:[17,25],stone:[83,25],hall:[50,45],mine:[17,64],bar:[83,64],store:[22,86],wall:[50,86],market:[78,86],forge:[83,45],trap:[17,45]};
const TREES=[[6,10],[30,8],[70,9],[94,11],[5,45],[95,45],[33,27],[67,27],[34,56],[66,56],[5,75],[95,75],[36,74],[64,74],[6,96],[94,96]];
function decor(){if(window.THREE&&G)return '';
 const P=Object.keys(POS).filter(k=>k!=='hall').map(k=>'<line x1="50" y1="45" x2="'+POS[k][0]+'" y2="'+POS[k][1]+'"/>').join('');
 let h='<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" stroke="var(--pt)" stroke-width="2.6" stroke-linecap="round" opacity=".8">'+P+'</svg>';
 h+=TREES.map((t,i)=>'<span class="dc" style="left:'+t[0]+'%;top:'+t[1]+'%">'+(i%3?'🌲':'🌳')+'</span>').join('');
 const L=[];for(const k in S.t)for(let i=0;i<Math.min(S.t[k],6);i++)L.push(T[k].e);
 for(const k in S.h)L.push(H[k].e);
 return h+L.slice(0,16).map((e,i)=>{const a=i*2.4,r=14+i%3*4;return '<span class="dc tr" style="left:'+(50+r*Math.cos(a)*1.3)+'%;top:'+(53+r*Math.sin(a)*.9)+'%;animation-delay:-'+i*.7+'s">'+e+'</span>'}).join('')}
function villageHTML(){
 const k=B[S.sel]?S.sel:'hall',b=B[k],l=S.l[k],next=l+1,mx=l>=maxLv(k),c=cost(k),m=prodMul();
 let h='<div class="map" style="box-shadow:inset 0 0 0 '+S.l.wall*2+'px var(--wallc)">'+decor()+Object.keys(B).map(x=>{const p=POS[x],big=x==='hall';
  return '<button class="bld'+(x===k?' on':'')+(B[x].rate&&S.l[x]?' pr':'')+(S.q&&S.q.k===x?' bz':'')+'" data-act="sel" data-k="'+x+'" style="left:'+p[0]+'%;top:'+p[1]+'%" aria-label="'+B[x].n+'"><span class="i" style="'+''+'opacity:'+(S.l[x]?1:.55)+'">'+(B[x].u>S.l.hall?'🔒':B[x].e)+'</span><span class="lb">'+(S.q&&S.q.k===x?'⏳ ':'')+(B[x].u>S.l.hall?'Rathaus '+B[x].u:S.l[x]?'Stufe '+S.l[x]:'Leer')+'</span>'+(B[x].rate&&S.l[x]?'<span class="fl" style="animation-delay:-'+(x.length%4)+'s">'+IC[B[x].res]+'</span>':'')+'</button>'}).join('')+tint()+'</div>';
 const info=b.rate?(b.rate*l*m).toFixed(1)+' → '+(b.rate*next*m).toFixed(1)+' '+b.d+' pro Sekunde':k==='hall'?'Lager '+cap()+' → '+(cap()+500)+'. Schaltet höhere Stufen frei.':k==='bar'?'Armeeplätze '+armyCap()+' → '+(armyCap()+6):k==='store'?'Lager '+cap()+' → '+(cap()+300):k==='forge'?'Kampfkraft +'+l*5+'% → +'+next*5+'%':k==='trap'?'Verteidigung '+l*50+' → '+next*50+' durch Fallen':k==='wall'?'Verteidigung '+l*40+' → '+next*40+' gegen Überfälle':'Verteidigung '+l*60+' → '+next*60+' gegen Überfälle';
 h+='<div class="sheet"><h2>'+b.e+' '+b.n+'</h2><span class="lv">'+(l?'Stufe '+l+(mx?' (Maximum)':' → '+next):'Noch nicht gebaut')+'</span><small>'+info+'</small>';
 if(b.u>S.l.hall)h+='<button disabled>Mit Rathaus Stufe '+b.u+' freigeschaltet</button>';else if(mx)h+='<button disabled>'+(k==='hall'?'Maximale Stufe':'Zuerst das Rathaus ausbauen')+'</button>';
 else h+='<button data-act="build" data-k="'+k+'" data-c="'+c.w+','+c.s+','+c.g+'" data-lock="'+(S.q?1:0)+'">'+(l?'Ausbauen':'Bauen')+' · '+cs(c)+' · '+dur(k)/1000+' s</button>';
 return h+'</div>'}
const NN=['Thorgrim','Mira','Bjarne','Sigrid','Ulf','Freya'],PP=['Anführer','Stellvertreter','Offizier','Offizier','Veteran','Mitglied'];
const ALS=[['Eisenwölfe','Thorgrim','🐺',32,450],['Nordlicht','Mira','🌌',18,150],['Rabenbund','Bjarne','🦅',44,750]];
const RK=['Mitglied','Veteran','Offizier','Stellvertreter'],RT=[0,100,400,1000];
function alLv(){return S.al?1+Math.floor(S.al.xp/150):0}
function rkI(){return S.al.lead?4:RT.filter(t=>S.al.pts>=t).length-1}
function rkN(){return S.al.lead?'Anführer':RK[rkI()]}
function join(i){S.al={n:ALS[i][0],ln:ALS[i][1],lead:0,pts:0,xp:ALS[i][4]};save();render()}
function found(){if(S.d<25)return toast('Gründen kostet 25 Diamanten');S.d-=25;S.al={n:'Burgfried-Garde',lead:1,pts:0,xp:0};save();render()}
function give(r){const a={w:100,s:50,g:20}[r];if(S.r[r]<a)return;S.r[r]-=a;pxp(5);S.al.pts+=10;S.al.xp+=10;save();render()}
function ahelp(){if(!S.q)return toast('Kein Gebäude im Bau');if((S.q.help||0)>=5)return toast('Alle 5 Helfer waren schon da');S.q.help=(S.q.help||0)+1;const s=8+4*rkI();S.q.end-=s*1000;toast(NN[S.q.help]+' hilft: −'+s+' s');tick()}
const EV=[['ernte','🌾 Erntefest: Produktion ×1,5'],['krieg','⚔️ Kriegsrausch: Kampfkraft +25 %'],['huhn','🐔 Hühnerchaos: Gold ×3, Hühner rennen durchs Dorf, tippe sie an für +25 Gold'],['bier','🍺 Zwergen-Bierfest: Bauzeit −40 %, Truppen tanzen']];
function evOn(k){return !!(S.ev&&S.ev.k===k&&Date.now()<S.ev.end)}
function evHTML(){const E=EV[(S.evn||0)%4];
 if(S.ev)return '<div class="banner"><span>'+EV.find(e=>e[0]===S.ev.k)[1]+'</span><span id="evt"></span></div>';
 if(Date.now()>=(S.evcd||0))return '<div class="banner"><span>Event: '+E[1]+'</span><button data-act="evgo" style="margin:0">Starten</button></div>';
 return ''}
function evgo(){const E=EV[(S.evn||0)%4];S.ev={k:E[0],end:Date.now()+300000};S.evn=(S.evn||0)+1;save();render()}
const ENM=['Schattenclan','Eisenfaust','Blutmond'];
function war(){if(Date.now()<(S.war||0))return toast('Die Allianz erholt sich noch');
 const en=120*alLv()*alLv()+80,my=(power()+60*alLv())*(.85+Math.random()*.3);S.war=Date.now()+120000;
 if(my>=en){const g=10+alLv()*3;S.d+=g;S.al.xp+=60;pxp(30);S.al.pts+=25;for(const x of['w','s','g'])S.r[x]+=300*alLv();toast('Allianzkrieg gewonnen! +'+g+' Diamanten')}
 else{for(const k in S.t)S.t[k]-=Math.round(S.t[k]*.5);toast('Allianzkrieg verloren. Die Hälfte deiner Truppen ist gefallen.')}
 save();render()}
function tint(){const hr=new Date().getHours(),dk=hr>=21||hr<5?.45:hr>=18||hr<7?.22:0;
 return '<span class="dc flag" style="left:57%;top:37%;font-size:18px">🚩</span>'+(dk>.3?'<span class="dc torch" style="left:57%;top:6%">🔥</span>':'')+'<span class="bird" style="top:20%;animation-duration:22s">🐦</span><span class="bird" style="top:40%;animation-duration:31s;animation-delay:-12s">🕊️</span><span class="cl" style="top:10%;animation-duration:60s">☁️</span><span class="cl" style="top:58%;animation-duration:85s;animation-delay:-30s">☁️</span><div class="tint" style="background:rgba(10,20,70,'+dk+')"></div><span class="sun">'+(dk>.3?'🌙':'☀️')+'</span>'}
const TUT=['Willkommen! Tippe auf ein Gebäude auf der Karte und baue es aus.','Baue die Kaserne, damit du im Tab Armee Truppen ausbilden kannst. Das dauert ein paar Sekunden.','Mit Truppen eroberst du auf der Weltkarte Gebiete. Das bringt Beute und mehr Produktion.','Alle 3 Minuten greifen Räuber dein Dorf an. Wachturm, Mauer und Fallen schützen dich.','Diamanten beenden Bauzeiten sofort. Der Shop ist nur eine Demo ohne echte Zahlung.'];
function tut(){if(S.tut>=TUT.length)return '';return '<div class="banner" style="flex-direction:column;gap:8px"><span>'+TUT[S.tut]+'</span><span style="display:flex;gap:8px"><button data-act="tn" style="margin:0">'+(S.tut===TUT.length-1?'Alles klar':'Weiter')+'</button><button data-act="ts" style="margin:0;background:transparent;color:var(--mute)">Überspringen</button></span></div>'}
function render(){
 document.getElementById('top').innerHTML=['w','s','g'].map(k=>`<div class="res">${IC[k]}<b id="r${k}">0</b>/ ${cap()}</div>`).join('')+`<div class="res">💎<b>${S.d}</b></div>`;
 document.getElementById('nav').innerHTML=[['dorf','Dorf'],['armee','Armee'],['karte','Karte'],['allianz','Allianz'],['forsch','Forschung'],['shop','Shop']].map(([k,n])=>`<button data-tab="${k}" class="${S.tab===k?'on':''}">${n}</button>`).join('');
 let h=tut();
 if(S.tab==='dorf'){
  if(S.q)h+=`<div class="banner"><span>${B[S.q.k].e} ${B[S.q.k].n} wird gebaut</span><span id="qt"></span><button data-act="fin" style="margin:0">Sofort 💎</button></div>`;
  h+=evHTML()+villageHTML();if(0)h+='<div class="grid">'+Object.keys(B).map(k=>{
   const b=B[k],l=S.l[k],mx=l>=maxLv(k),c=cost(k);
   const info=b.rate?`${(b.rate*l*prodMul()).toFixed(1)} ${b.d}/s`:b.d;
   const lock=mx?1:0;
   return `<div class="tile"><span class="e">${b.e}</span><h3>${b.n}</h3><span class="lv">${l?'Stufe '+l:'Nicht gebaut'}</span><small>${info}</small>
   ${mx?`<button disabled>${k==='hall'?'Maximal':'Rathaus ausbauen'}</button>`:`<button data-act="build" data-k="${k}" data-c="${c.w},${c.s},${c.g}" data-lock="${S.q?1:0}">${l?'Ausbauen':'Bauen'}<br><small style="color:inherit">${cs(c)}</small></button>`}</div>`}).join('')+'</div>';
 }
 if(S.tab==='armee'){
  h+=`<h2>Armee</h2><p class="cap">Plätze ${army()} / ${armyCap()} · Kampfkraft ${power()}${S.l.bar?'':' · Baue zuerst eine Kaserne'}</p>`;
  h+='<p class="cap" id="tq"></p>';h+=Object.keys(T).map(k=>{const t=T[k],lock=S.l.bar<(t.min||1)||army()>=armyCap();
   return `<div class="row"><span class="e">${t.e}</span><div><h3>${t.n}</h3><small>Kraft ${t.p} · ${S.t[k]} im Dorf</small><br><small>${cs(t.c)}${t.min?' · Kaserne Stufe '+t.min:''}</small></div>
   <button data-act="train" data-k="${k}" data-c="${t.c.w},${t.c.s},${t.c.g}" data-lock="${lock?1:0}">Ausbilden</button></div>`}).join('');
 }
 if(S.tab==='armee'){h+='<h2>Helden</h2><p class="cap">Helden erhöhen deine Kampfkraft dauerhaft.</p>'+Object.keys(H).map(k=>{const x=H[k];return `<div class="row"><span class="e">${x.e}</span><div><h3>${x.n}</h3><small>Kraft +${x.p}</small></div>${S.h[k]?'<small>Aktiv</small>':`<button data-act="hero" data-k="${k}" ${S.d>=x.d?'':'disabled'}>${x.d} 💎</button>`}</div>`}).join('')}
if(S.tab==='allianz'){
 if(!S.al)h+='<h2>Allianz</h2><p class="cap">Tritt einer Allianz bei oder gründe eine eigene. In dieser Demo sind die Mitglieder Computerspieler.</p>'+ALS.map((a,i)=>`<div class="row"><span class="e">${a[2]}</span><div><h3>${a[0]}</h3><small>Anführer ${a[1]} · ${a[3]} Mitglieder</small></div><button data-act="join" data-i="${i}">Beitreten</button></div>`).join('')+`<div class="row"><span class="e">🏴</span><div><h3>Eigene Allianz</h3><small>Du wirst Anführer</small></div><button data-act="found">25 💎</button></div>`;
 else{const a=S.al;let R=NN.map((n,i)=>[n,PP[i]]);if(a.lead)R=[['Du','Anführer']].concat(R.slice(1));else{R[0][0]=a.ln;R.push(['Du',rkN()])}
  h+=`<h2>${a.n}</h2><p class="cap">Stufe ${alLv()} (+${alLv()*2}% Produktion) · dein Posten: ${rkN()} · Beitrag ${a.pts}</p>`;
  h+=`<div class="row"><span class="e">🤝</span><div><h3>Bauhilfe</h3><small>${S.q?(S.q.help||0)+' von 5 Helfern haben geholfen':'Starte einen Bau, dann helfen dir Mitglieder'}</small></div><button data-act="ahelp" ${S.q?'':'disabled'}>Hilfe</button></div>`;
  h+=`<div class="row"><div><h3>Spenden</h3><small>+10 Beitrag je Spende. Ab 100, 400 und 1000 Beitrag steigst du auf.</small></div></div><div style="display:flex;gap:8px;margin:-4px 0 10px"><button data-act="give" data-r="w" data-c="100,0,0" style="flex:1">100 🪵</button><button data-act="give" data-r="s" data-c="0,50,0" style="flex:1">50 🪨</button><button data-act="give" data-r="g" data-c="0,0,20" style="flex:1">20 🪙</button></div>`;
  h+=`<div class="row"><span class="e">⚔️</span><div><h3>Allianzkrieg</h3><small>Gegner: ${ENM[alLv()%3]} · Kraft ${120*alLv()*alLv()+80}</small><br><small>${Date.now()<(S.war||0)?'Pause, gleich wieder bereit':'Bereit. Sieg bringt Diamanten und Beute'}</small></div><button data-act="war">Kämpfen</button></div>`;
  h+='<h3 style="margin:14px 0 6px">Mitglieder und Posten</h3>'+R.map(r=>`<div class="row" style="padding:6px 10px;margin-bottom:6px"><span class="e" style="font-size:22px">👤</span><div><b>${r[0]}</b></div><small>${r[1]}</small></div>`).join('');
  const M=['Thorgrim: Wer hilft beim Rathaus?','Mira: Danke für die Hilfe!','Bjarne: Räuber am Nordtor gesehen.','Sigrid: Ich habe ein Gebiet erobert!','Ulf: Wer spendet Holz?','Freya: Gut gemacht, Team!'],o=Math.floor(Date.now()/20000);
  h+='<h3 style="margin:14px 0 6px">Chat</h3>'+[0,1,2,3].map(i=>`<p class="cap" style="margin:0 0 4px">${M[(o+i)%6]}</p>`).join('')+'<button data-act="leave" style="background:transparent;color:var(--mute);margin-top:12px">Allianz verlassen</button>'}}
if(S.tab==='karte'){const n=S.m.length;
 h+=`<h2>Weltkarte</h2><p class="cap">Erobere die Gebiete der Reihe nach. Jedes gibt +1% Produktion. Kampfkraft ${power()}. Überfälle auf dein Dorf kommen alle 3 Minuten, der Wachturm schützt dich.</p><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:12px">`+Array.from({length:MAPN},(_,i)=>`<div style="border:2px solid ${i===n?'var(--gold)':'var(--line)'};background:var(--card);border-radius:10px;padding:10px 0;text-align:center;font-size:22px;opacity:${i>n?.4:1}">${i<n?'🚩':camp(i).e}</div>`).join('')+'</div>';
 if(n<MAPN){const c=camp(n);h+=`<div class="row"><span class="e">${c.e}</span><div><h3>${c.n}</h3><small>Kraft ${c.p}</small><br><small>Beute ${cs(c.loot)}</small></div><button data-act="atk" ${power()?'':'disabled'}>Angreifen</button></div>`}else h+='<p class="cap">Alle Gebiete erobert!</p>'}
if(S.tab==='forsch'){h+='<h2>Forschung</h2><p class="cap">Dauerhafte Boni bis Stufe 5.</p>'+Object.keys(RS).map(k=>{const x=RS[k],l=S.rs[k],c=rcost(k);return `<div class="row"><span class="e">${x.e}</span><div><h3>${x.n} ${l}/5</h3><small>${x.t}</small><br><small>${l<5?cs(c):'Maximal'}</small></div><button data-act="res" data-k="${k}" data-c="${c.w},${c.s},${c.g}" data-lock="${l>=5?1:0}">Erforschen</button></div>`}).join('')}
if(S.tab==='shop'){h+=passHTML();h+='<h2>Shop</h2><p class="cap">Demo: Es wird kein echtes Geld abgebucht.</p>'+SHOP.map((p,i)=>`<div class="row"><span class="e">${p.e}</span><div><h3>${p.n}</h3><small>${p.x}</small></div><button data-act="buy" data-i="${i}" ${p.once&&S.b[i]?'disabled':''}>${p.pr}</button></div>`).join('')}
if(false){
  h+=`<h2>Lager angreifen</h2><p class="cap">Deine Kampfkraft: ${power()}. Der Ausgang schwankt etwas.</p>`;
  h+=CAMPS.map((c,i)=>`<div class="row"><span class="e">${c.e}</span><div><h3>${c.n}</h3><small>Kraft ${c.p}</small><br><small>Beute ${cs(c.loot)}</small></div><button data-act="atk" data-i="${i}" ${power()?'':'disabled'}>Angreifen</button></div>`).join('');
 }
 document.getElementById('main').innerHTML=h;update();attach3d();
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-tab],[data-act]');if(!t)return;
 if(t.dataset.tab){S.tab=t.dataset.tab;return render()}
 const a=t.dataset.act;
 if(a==='sel'){S.sel=t.dataset.k;render()}else if(a==='build')build(t.dataset.k);else if(a==='train')train(t.dataset.k);else if(a==='atk')conquer(S.m.length);else if(a==='hero')hero(t.dataset.k);else if(a==='res')research(t.dataset.k);else if(a==='fin')finish();else if(a==='buy')buy(+t.dataset.i);else if(a==='tn'){S.tut++;save();render()}else if(a==='ts'){S.tut=99;save();render()}else if(a==='join')join(+t.dataset.i);else if(a==='found')found();else if(a==='give')give(t.dataset.r);else if(a==='ahelp')ahelp();else if(a==='leave'){S.al=null;save();render()}else if(a==='war')war();else if(a==='evgo')evgo();else if(a==='pcl')pclaim(+t.dataset.i,+t.dataset.p);else if(a==='pbuy'){PS().prem=1;toast('Demo-Kauf: Premium-Pass');save();render()}
});
function detail(X,M,k,b,c){
 const A=(m,x,y,z)=>{m.position.set(x,y,z);b.add(m);return m},
 bx=(w,h,d,col,x,y,z,e)=>A(M(new X.BoxGeometry(w,h,d),col,e),x,y,z),
 cy=(r,h,col,x,y,z,s,e)=>A(M(new X.CylinderGeometry(r,r,h,s||10),col,e),x,y,z),
 cn=(r,h,col,x,y,z,s)=>A(M(new X.ConeGeometry(r,h,s||8),col),x,y,z),
 sp=(r,col,x,y,z,e)=>A(M(new X.SphereGeometry(r,8,8),col,e),x,y,z),
 win=(x,y,z)=>bx(.28,.34,.06,0xffe9a0,x,y,z,0x887733),
 roof=(w,h,col,y)=>{const r=cn(w*.78,h,col,0,y,0,4);r.rotation.y=Math.PI/4;return r};
 if(k!=='tower')bx(2.4,.25,2.4,0x8a8a80,0,.12,0);
 if(k==='hall'){bx(2,1.7,1.8,c[0],0,1.1,0);bx(2.2,.2,2,0x8a7a60,0,2,0);[[-1.1,-1],[1.1,-1],[-1.1,1],[1.1,1]].forEach(p=>{cy(.35,2.2,0xbdb3a0,p[0],1.2,p[1]);cn(.5,.8,c[1],p[0],2.7,p[1])});roof(1.7,1.1,c[1],2.65);bx(.6,.9,.1,0x5a3a1c,0,.7,.95);win(-.6,1.4,.92);win(.6,1.4,.92)}
 else if(k==='wood'){bx(1.8,1,1.4,0x9a6a38,-.2,.75,-.3);roof(2,.8,0x5a3a1a,1.65);win(-.6,.95,.42);[0,1,2].forEach(i=>{const l=cy(.2,1.6,0xa06a3a,.1,.4+i*.36,.9);l.rotation.z=Math.PI/2})}
 else if(k==='stone'){[[0,.5,0,.9],[.9,.3,.6,.5],[-.8,.35,.7,.6],[.6,.3,-.8,.55]].forEach(p=>A(M(new X.DodecahedronGeometry(p[3]),0x9c9c9c),p[0],p[1],p[2]));cy(.06,2.2,0x5a3a1a,-.9,1.3,-.7,6);bx(1.6,.08,.08,0x5a3a1a,-.2,2.35,-.7);bx(.3,.3,.3,0xb0b0b0,.5,1.5,-.7)}
 else if(k==='mine'){A(M(new X.SphereGeometry(1.2,12,8,0,Math.PI*2,0,Math.PI/2),0x6b5a48),0,.25,-.2);bx(.9,.9,.2,0x111111,0,.7,.9);bx(.12,1,.12,0x7a4a22,-.55,.75,.95);bx(.12,1,.12,0x7a4a22,.55,.75,.95);bx(1.3,.12,.12,0x7a4a22,0,1.25,.95);bx(.6,.3,.4,0x555555,.95,.4,1.1);sp(.13,0xffd23a,.85,.62,1.1,0x554400);sp(.13,0xffd23a,1.05,.6,1.1,0x554400)}
 else if(k==='bar'){bx(2.2,1,1.4,c[0],0,.75,-.4);roof(2.3,.8,0x4a4a4a,1.65);cn(.5,.9,0xf2f2f2,-.8,.7,.9,4);cn(.4,.7,0xc0392b,-.2,.6,1.0,4);cy(.05,.9,0x7a4a22,.8,.7,.9,6);sp(.16,0xd8c070,.8,1.2,.9);cy(.03,1.2,0x333333,1,1.9,-.4,5);bx(.5,.3,.04,0xd33a2e,1.25,2.2,-.4)}
 else if(k==='tower'){bx(.5,.8,.1,0x5a3a1c,0,.5,.98);win(0,2.1,.85);win(0,2.8,.8);for(let i=0;i<8;i++){const a=i*Math.PI/4;bx(.3,.35,.3,c[0],Math.cos(a)*.85,3.55,Math.sin(a)*.85)}}
 else if(k==='store'){bx(2.2,1.2,1.5,c[0],0,.85,-.3);roof(2.4,.9,c[1],1.9);bx(.8,.9,.1,0x4a2a12,0,.7,.46);cy(.25,.5,0x7a4a22,-.8,.5,.9);cy(.25,.5,0x7a4a22,-.3,.5,1);bx(.5,.5,.5,0xc79a5a,.6,.5,.9)}
 else if(k==='market'){cy(.05,1.3,0x6a4a22,-.9,.8,.9,6);cy(.05,1.3,0x6a4a22,.9,.8,.9,6);bx(2,1.2,.1,0xbf9a62,0,.8,.3);for(let i=0;i<6;i++)bx(.33,.08,1,i%2?0xf2f2f2:0xc0392b,-.8+i*.33,1.5,.7);bx(1.8,.5,.7,0x8a5a2a,0,.45,.8);sp(.14,0xd33a2e,-.4,.8,.8);sp(.14,0x77c043,0,.8,.8);sp(.14,0xffb020,.4,.8,.8)}
 else if(k==='forge'){bx(1.8,1.1,1.5,c[0],-.1,.8,-.2);roof(2,.8,0x333333,1.75);bx(.4,1.2,.4,0x666666,.6,1.9,-.5);bx(.3,.1,.3,0xff6a00,.6,2.55,-.5,0xff4400);bx(.5,.3,.3,0x222222,.7,.3,.9);bx(.3,.2,.2,0x222222,.7,.55,.9);sp(.2,0xff7a1a,-.1,.5,.58,0xff5500)}
 else if(k==='trap'){cy(1,.1,0x2a1f14,0,.22,0,16);for(let i=0;i<8;i++){const a=i*Math.PI/4;cn(.12,.6,0xaaaaaa,Math.cos(a)*.6,.5,Math.sin(a)*.6,5)}cn(.14,.8,0xdddddd,0,.6,0,5)}
 else if(k==='wall'){bx(.4,1.6,.4,c[0],-.9,.9,0);bx(.4,1.6,.4,c[0],.9,.9,0);bx(2.2,.35,.4,c[0],0,1.75,0);cn(.2,.5,c[1],-.9,2,0,6);cn(.2,.5,c[1],.9,2,0,6)}
}
const PS=()=>S.pass=S.pass||{xp:0,prem:0,cl:{}};
const pxp=n=>{PS().xp+=n};
const FR=[{w:300},{s:300},{g:150},{d:10},{w:800},{s:800},{g:400},{d:30}],PR=[{d:20},{w:1000,s:1000},{d:30},{g:800},{d:40},{w:2000,s:2000,g:1000},{d:60},{h:'ly',d:100}];
const rt=r=>Object.keys(r).map(k=>k==='h'?H[r[k]].e+' '+H[r[k]].n:r[k]+' '+({w:'🪵',s:'🪨',g:'🪙',d:'💎'}[k])).join(' ');
function pclaim(i,p){const P=PS(),t=Math.floor(P.xp/50),key=i+'-'+p;if(i>=t||P.cl[key]||(p&&!P.prem))return;P.cl[key]=1;const r=(p?PR:FR)[i];for(const k in r){if(k==='d')S.d+=r[k];else if(k==='h')S.h[r[k]]=1;else S.r[k]+=r[k]}save();render()}
function passHTML(){const P=PS(),t=Math.min(8,Math.floor(P.xp/50));
 return '<h2>Drachenfest-Pass</h2><p class="cap">Stufe '+t+' von 8 · '+P.xp%50+'/50 Pass-XP bis zur nächsten Stufe. XP gibt es fürs Bauen, Ausbilden, Erobern, Spenden und für Kriege.</p>'+(P.prem?'':'<div class="row"><span class="e">👑</span><div><h3>Premium-Pass</h3><small>Schaltet die Premium-Belohnungen frei (Demo)</small></div><button data-act="pbuy">9,99 €</button></div>')+FR.map((f,i)=>`<div class="row" style="padding:6px 10px;margin-bottom:6px"><b>${i+1}</b><div><small>Gratis: ${rt(f)}</small><br><small>Premium: ${rt(PR[i])}</small></div><button data-act="pcl" data-i="${i}" data-p="0" style="min-width:0;padding:8px" ${i>=t||P.cl[i+'-0']?'disabled':''}>Gratis</button><button data-act="pcl" data-i="${i}" data-p="1" style="min-width:0;padding:8px" ${i>=t||!P.prem||P.cl[i+'-1']?'disabled':''}>👑</button></div>`).join('')}
function init3d(){
 const X=THREE,cv=document.createElement('canvas');cv.className='gl3';
 const R=new X.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.shadowMap.enabled=true;
 const sc=new X.Scene(),cam=new X.PerspectiveCamera(48,.8,.1,200),amb=new X.AmbientLight(0xffffff,.75),sun=new X.DirectionalLight(0xfff2d0,.95);
 sun.position.set(8,14,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:1,far:60});sun.shadow.camera.updateProjectionMatrix();sc.add(amb,sun);
 const M=(g,c,e)=>{const m=new X.Mesh(g,new X.MeshLambertMaterial({color:c,emissive:e||0}));m.castShadow=m.receiveShadow=true;return m};
 const W=k=>({x:(POS[k][0]-50)*.22,z:(POS[k][1]-50)*.25});
 const gr=M(new X.PlaneGeometry(90,90),0x6fa45a);gr.rotation.x=-Math.PI/2;gr.castShadow=false;sc.add(gr);
 const C={hall:[0xd9c9a0,0xb23a2e],wood:[0x8b5a2b,0x3d7a3a],stone:[0x9a9a9a,0x666666],mine:[0x5b4636,0xd4a82a],bar:[0xb9573a,0x444444],tower:[0xc7c1b0,0x3a5fa8],wall:[0x8d8a82,0x6b6860],store:[0xa7824a,0x6b4a22],market:[0xe0b04a,0xc0392b],forge:[0x4a4a52,0xff7a1a],trap:[0x6a5a3a,0xaa3322]};
 const hc=W('hall'),bl={};
 Object.keys(POS).forEach(k=>{if(k==='hall')return;const p=W(k),dx=p.x-hc.x,dz=p.z-hc.z,pm=M(new X.BoxGeometry(.7,.04,Math.hypot(dx,dz)),0xcdb77f);pm.position.set((p.x+hc.x)/2,.03,(p.z+hc.z)/2);pm.rotation.y=Math.atan2(dx,dz);sc.add(pm)});
 Object.keys(B).forEach(k=>{
  const g=new X.Group(),b=new X.Group(),p=W(k),c=C[k],ud={b,h:k==='tower'?3.8:2.8,sc:1};
  g.position.set(p.x,0,p.z);
  const plot=M(new X.BoxGeometry(3,.1,3),0x8b7a55);plot.position.y=.05;g.add(plot);
  if(k==='tower'){const t=M(new X.CylinderGeometry(.8,1,3.4,10),c[0]),r=M(new X.ConeGeometry(1.1,1.2,10),c[1]);t.position.y=1.7;r.position.y=4;b.add(t,r)}
  else detail(X,M,k,b,c);if(k==='tower')detail(X,M,k,b,c);
  const oc=B[k].rate?{w:0x8bd36a,s:0xcccccc,g:0xffd23a}[B[k].res]:{tower:0xfff2a0,forge:0xff7a1a,bar:0xff5a5a}[k];
  if(oc){const o=M(new X.SphereGeometry(.22,10,10),oc,oc);o.position.y=k==='tower'?4.9:3.1;b.add(o);ud.o=o}
  if(k==='hall'){const f=M(new X.PlaneGeometry(.9,.55),0xd33a2e),pl=M(new X.CylinderGeometry(.04,.04,1.2,5),0x333333);f.material.side=X.DoubleSide;f.position.set(.45,3.3,0);pl.position.y=2.9;b.add(pl,f);ud.flag=f}
  const sf=new X.Mesh(new X.BoxGeometry(2.6,2.6,2.6),new X.MeshBasicMaterial({color:0xffe08a,wireframe:true}));sf.position.y=1.3;sf.visible=false;g.add(sf);ud.sf=sf;
  g.add(b);g.userData=ud;sc.add(g);bl[k]=g});
 const wg=new X.Group();[[0,-13.5,25,.8],[0,13.5,25,.8],[-12.5,0,.8,27],[12.5,0,.8,27]].forEach(a=>{const m=M(new X.BoxGeometry(a[2],1,a[3]),0x8d8a82);m.position.set(a[0],.5,a[1]);wg.add(m)});sc.add(wg);
 let sd=7;const rnd=()=>(sd=(sd*9301+49297)%233280)/233280,trees=[];
 for(let i=0;trees.length<38&&i<400;i++){const x=(rnd()-.5)*30,z=(rnd()-.5)*34;
  if(Object.keys(POS).every(k=>Math.hypot(x-W(k).x,z-W(k).z)>3.4)){const t=new X.Group(),tr=M(new X.CylinderGeometry(.12,.16,.7,6),0x6b4a2a),cn=M(new X.ConeGeometry(.6,1.5,7),i%3?0x2f7a3a:0x3d8f45);tr.position.y=.35;cn.position.y=1.4;t.add(tr,cn);t.position.set(x,0,z);t.scale.setScalar(.8+rnd()*.7);sc.add(t);trees.push(t)}}
 let troops=[],tk='';
 function troopSync(){const L=[];for(const k in S.t)for(let i=0;i<Math.min(S.t[k],6);i++)L.push(k);for(const k in S.h)L.push('h');const key=L.join();if(key===tk)return;tk=key;troops.forEach(t=>sc.remove(t));
  troops=L.slice(0,18).map((k,i)=>{const col={sw:0xdddddd,ar:0x3a9a4a,kn:0x3a5fc8,lz:0xc8963a,ma:0x9a4ad0,h:0xffd23a}[k],m=new X.Group(),bd=M(new X.CylinderGeometry(.12,.16,.4,6),col),hd=M(new X.SphereGeometry(.14,8,8),0xf0d0a8);hd.position.y=.35;m.add(bd,hd);if(k==='h')m.scale.setScalar(1.5);m.userData={a:i*2.1,r:3.4+(i%3)*.7,sp:.25+(i%4)*.05};sc.add(m);return m})}
 function sync(){Object.keys(bl).forEach(k=>{const u=bl[k].userData,l=S.l[k],s=(k==='hall'?1.4:1)*(.7+.07*Math.min(l,10));u.b.visible=l>0;u.b.scale.setScalar(s);u.sc=l>0?s:.5;u.sf.visible=!!(S.q&&S.q.k===k)});wg.visible=S.l.wall>0;wg.scale.y=.6+.3*S.l.wall;troopSync()}
 const ob={cv,btns:[],sync};let lw=0,lh=0,pt=0,ls=-1;const fx=[];let chick=[];
 ob.raid=win=>{for(let i=0;i<8;i++){const m=M(new X.ConeGeometry(.25,.7,6),0x4aa84a);m.material.transparent=true;const x0=(i-3.5)*1.5;m.position.set(x0,.35,16);sc.add(m);fx.push({m,x0,s:pt,win,i})}};
 cv.addEventListener('pointerdown',e=>{if(!chick.length)return;const r=cv.getBoundingClientRect(),v=new X.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1),rc=new X.Raycaster();rc.setFromCamera(v,cam);const h=rc.intersectObjects(chick,true)[0];if(!h)return;let c=h.object;while(c.parent&&c.parent!==sc)c=c.parent;if(c.userData.j>0)return;c.userData.j=1;S.r.g+=25;toast('🐔 Gluck, gluck! +25 Gold')});
 function loop(t){requestAnimationFrame(loop);if(!cv.isConnected)return;t*=.001;const dt=Math.min(t-pt,.1);pt=t;
  const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
  if(w!==lw||h!==lh){lw=w;lh=h;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  if(Math.floor(t)!==ls){ls=Math.floor(t);sync();const d=new Date(),hr=d.getHours(),dk=hr>=21||hr<5?1:hr>=18||hr<7?.5:0;amb.intensity=.75-.45*dk;sun.intensity=.95-.7*dk}
  cam.position.set(Math.sin(t*.12)*5,23,19);cam.lookAt(0,0,.5);cam.updateMatrixWorld();
  Object.keys(bl).forEach((k,i)=>{const u=bl[k].userData;if(u.o){u.o.position.y=(k==='tower'?4.9:3.1)+Math.sin(t*2+i)*.2;u.o.scale.setScalar(1+.25*Math.sin(t*3+i))}if(u.flag)u.flag.rotation.y=Math.sin(t*3)*.5;u.b.rotation.y=u.sf.visible?Math.sin(t*9)*.06:0});
  trees.forEach((tr,i)=>{tr.rotation.z=Math.sin(t*1.2+i)*.04});
  troops.forEach((m,i)=>{const d=m.userData;d.a+=d.sp*dt;m.position.set(hc.x+Math.cos(d.a)*d.r,.2+Math.abs(Math.sin(t*(evOn('bier')?10:6)+i))*(evOn('bier')?.5:.1),hc.z+Math.sin(d.a)*d.r*.8);m.rotation.y=-d.a+(evOn('bier')?t*6:0)});
  ob.btns.forEach(b=>{const g=bl[b.dataset.k];if(!g)return;const u=g.userData,v=new X.Vector3(g.position.x,u.h*u.sc+.4,g.position.z).project(cam);b.style.left=((v.x+1)/2*w)+'px';b.style.top=((1-v.y)/2*h)+'px'});
  for(let j=fx.length-1;j>=0;j--){const f=fx[j],p=(t-f.s)/4.5,e=f.win?.55:1;
   if(p<e){f.m.position.set(f.x0+(hc.x-f.x0)*p,.35+Math.abs(Math.sin(t*9+f.i))*.3,16+(hc.z-16)*p)}
   else{f.m.scale.multiplyScalar(f.win?1.06:.9);f.m.material.opacity-=.03;f.m.material.color.set(f.win?0xffaa33:0xffd23a);if(f.m.material.opacity<=0){sc.remove(f.m);fx.splice(j,1)}}}
  const ev=evOn('huhn');
  if(ev&&!chick.length)for(let i=0;i<10;i++){const c=new X.Group(),bd=M(new X.SphereGeometry(.25,8,8),0xffffff),hd=M(new X.SphereGeometry(.13,8,8),0xffffff),bk=M(new X.ConeGeometry(.05,.15,4),0xffa020),cb=M(new X.BoxGeometry(.05,.1,.1),0xd33a2e);bd.position.y=.3;hd.position.set(0,.5,.2);bk.position.set(0,.5,.34);bk.rotation.x=Math.PI/2;cb.position.set(0,.65,.2);c.add(bd,hd,bk,cb);c.position.set((rnd()-.5)*18,0,(rnd()-.5)*20);c.userData={a:rnd()*6,sp:1+rnd()*1.5};sc.add(c);chick.push(c)}
  if(!ev&&chick.length){chick.forEach(c=>sc.remove(c));chick=[]}
  chick.forEach((c,i)=>{const u=c.userData;u.a+=Math.sin(t*.7+i)*dt*2;c.position.x+=Math.sin(u.a)*u.sp*dt;c.position.z+=Math.cos(u.a)*u.sp*dt;if(Math.abs(c.position.x)>10||Math.abs(c.position.z)>11)u.a+=Math.PI*dt*3;c.rotation.y=u.a;u.j=Math.max(0,(u.j||0)-dt*1.5);c.position.y=Math.abs(Math.sin(t*8+i))*.15+Math.sin(u.j*Math.PI)*1.2;c.rotation.z=u.j*6});
  R.render(sc,cam)}
 requestAnimationFrame(loop);return ob}
function attach3d(){if(!G)return;const m=document.querySelector('.map');if(!m)return;m.prepend(G.cv);G.btns=[...m.querySelectorAll('.bld')];G.sync()}
let G=null;if(window.THREE)try{G=init3d()}catch(e){G=null}
render();setInterval(tick,250);setInterval(save,5000);
