// ===== UI: screens, HUD helpers, garage, events =====
const $=id=>document.getElementById(id);
const money=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const U={gm:'open',gi:0,back:'menu'};
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.add('hide'));if(id)$(id).classList.remove('hide');}
let _toastT=0;
function toast(t){const e=$('toast');e.textContent=t;e.classList.remove('hide');clearTimeout(_toastT);_toastT=setTimeout(()=>e.classList.add('hide'),1800);}
let _cdT=0;
function setCount(t,hideMs){const e=$('count');e.textContent=t;e.classList.remove('hide');clearTimeout(_cdT);if(hideMs)_cdT=setTimeout(()=>e.classList.add('hide'),hideMs);}
function setRaceHud(a,b,c){$('rA').textContent=a;$('rB').textContent=b;$('rC').textContent=c;}
function bar(l,v,extra){return'<div class="st"><span>'+l+'</span><i><b style="width:'+Math.round(clamp(v,0,1)*100)+'%"></b></i>'+(extra||'')+'</div>';}
function upOf(id){return S.up[id]||(S.up[id]={});}
// ---- garage ----
function renderGarage(){
 const c=CARS[U.gi],career=U.gm==='career',own=!career||S.owned.includes(c.id),up=career?upOf(c.id):{};
 showStage(c,up);const st=effStats(c,up);
 $('gName').textContent=c.name;$('gCls').textContent='CLASS '+c.cls;$('gCls').className='cls c'+c.cls;
 $('gStats').innerHTML=bar('स्पीड',st.top/370)+bar('पिकअप',st.acc/28)+bar('हैंडलिंग',st.grip/10)+'<div class="topv">'+Math.round(st.top)+' km/h</div>';
 $('gCash').textContent=career?('💰 '+money(S.cash)+'  ·  ⭐ REP '+S.rep):'सभी कारें अनलॉक · ओपन वर्ल्ड';
 const b=$('gAct');b.disabled=false;b.classList.remove('hide');
 if(!career)b.textContent='🚗 ड्राइव करो';
 else if(own)b.textContent=S.car===c.id?'✓ चुनी हुई कार':'चुनो';
 else if(S.rep<c.rep){b.textContent='🔒 REP '+c.rep+' चाहिए';b.disabled=true;}
 else{b.textContent='खरीदो '+money(c.cost);b.disabled=S.cash<c.cost;}
 const pr=$('gParts');pr.classList.toggle('hide',!(career&&own));
 if(career&&own)pr.innerHTML=Object.keys(PARTS).map(k=>{
  const lv=up[k]||0,full=lv>=3,pr=full?0:partPrice(c.id,lv+1);
  return'<div class="part"><b>'+PARTS[k]+'</b><span class="pips">'+'●'.repeat(lv)+'○'.repeat(3-lv)+'</span><button data-k="'+k+'" '+(full||S.cash<pr?'disabled':'')+'>'+(full?'MAX':money(pr))+'</button></div>';}).join('');
 pr.querySelectorAll('button').forEach(bt=>bt.onclick=()=>{const k=bt.dataset.k,lv=up[k]||0,p=partPrice(c.id,lv+1);if(S.cash<p)return;S.cash-=p;up[k]=lv+1;save();renderGarage();if(G.career&&S.car===c.id)applyCar();});
}
function openGarage(gm,back){
 U.gm=gm;U.back=back;U.gi=gm==='open'?S.wcar:S.car;
 G.prev=G.mode;G.mode='garage';scene=garage;hudShow(false);show('garage');renderGarage();
}
function closeGarage(){
 if(U.back==='world'){scene=world;G.mode=G.career?'world':'world';hudShow(true);show(null);}
 else if(U.back==='menu')toMenu();
}
$('gPrev').onclick=()=>{U.gi=(U.gi+CARS.length-1)%CARS.length;renderGarage();};
$('gNext').onclick=()=>{U.gi=(U.gi+1)%CARS.length;renderGarage();};
$('gBack').onclick=()=>{closeGarage();};
$('gAct').onclick=()=>{
 const c=CARS[U.gi];
 if(U.gm==='open'){S.wcar=c.id;save();applyCar();closeGarage();return;}
 if(!S.owned.includes(c.id)){if(S.cash<c.cost||S.rep<c.rep)return;S.cash-=c.cost;S.owned.push(c.id);}
 S.car=c.id;save();applyCar();renderGarage();toast(c.name+' चुनी गई');
};
// ---- events ----
function openEvents(){
 if(RC.active)cancelEvent();
 $('eInfo').textContent='💰 '+money(S.cash)+'  ·  ⭐ REP '+S.rep+'  ·  🚗 '+CARS[S.car].name;
 $('eList').innerHTML=EVENTS.map((e,i)=>{
  const lock=!eventOpen(i),d=S.done[i];
  return'<button class="ev'+(lock?' lk':'')+'" data-i="'+i+'"'+(lock?' disabled':'')+'><b>'+TYPE_ICON[e.t]+' '+e.n+'</b><small>'+(e.t==='drift'?'टारगेट '+e.target:e.t==='drag'?'402m · AI ~'+e.ai+' km/h':'AI ~'+e.ai+' km/h')+'</small><em>'+(lock?'🔒 REP '+e.rep:(d?'✔ जीता':'नया'))+'</em><span>'+money(e.cash*1.5)+' · +'+e.gain+' REP</span></button>';
 }).join('');
 $('eList').querySelectorAll('.ev').forEach(b=>b.onclick=()=>{show(null);beginEvent(+b.dataset.i);});
 show('events');
}
function showResult(r){
 hudShow(false);
 $('rTitle').textContent=r.title;
 $('rBody').innerHTML='<div class="sub">'+r.sub+'</div>'+r.lines.map(l=>'<div>'+l+'</div>').join('')+'<div class="big g">+'+money(r.cash)+'</div><div class="big r">+'+r.rep+' REP</div>';
 $('rRetry').onclick=()=>{show(null);beginEvent(r.i);};
 $('rEvents').onclick=openEvents;
 $('rFree').onclick=()=>{cancelEvent();G.mode='world';hudShow(true);show(null);};
 show('results');
}
// ---- settings ----
function openSettings(){
 document.querySelectorAll('#qBtns button').forEach(b=>b.classList.toggle('on',+b.dataset.q===FX.q));
 show('settings');
}
document.querySelectorAll('#qBtns button').forEach(b=>b.onclick=()=>{S.q=+b.dataset.q;save();setQuality(S.q);openSettings();});
$('sBack').onclick=()=>{show(G.mode==='menu'?'menu':null);};
let _rs=0;
$('sReset').onclick=()=>{if(!_rs){_rs=1;$('sReset').textContent='फिर दबाओ — सेव डिलीट होगा';setTimeout(()=>{_rs=0;$('sReset').textContent='करियर सेव रीसेट';},3000);return;}
 Object.assign(S,{cash:0,rep:0,owned:[0],car:0,up:{},done:{}});save();_rs=0;$('sReset').textContent='रीसेट हो गया';};
// ---- menu / hud buttons ----
function hudShow(on){$('hud').classList.toggle('hide',!on);$('bCareerOnly').classList.toggle('hide',!G.career);$('bOpenOnly').classList.toggle('hide',G.career);
 $('raceInfo').classList.toggle('hide',!(on&&G.mode==='event'&&RC.active));$('arrow').classList.toggle('hide',!(on&&G.mode==='event'&&RC.active));}
function toMenu(){if(RC.active)cancelEvent();G.mode='menu';scene=garage;showStage(CARS[S.car],upOf(S.car));hudShow(false);engineSound(false);show('menu');}
$('mOpen').onclick=()=>{initAudio();G.career=false;enterWorld();};
$('mCareer').onclick=()=>{initAudio();G.career=true;enterWorld();openEvents();};
$('mSet').onclick=()=>{openSettings();};
$('bGarage').onclick=()=>openGarage(G.career?'career':'open','world');
$('bPrev').onclick=()=>cycleCar(-1);$('bNext').onclick=()=>cycleCar(1);
$('bEvents').onclick=()=>{G.mode='world';openEvents();};
$('bSet').onclick=openSettings;
$('bExit').onclick=toMenu;
$('eBack').onclick=()=>{show(null);G.mode='world';hudShow(true);};
$('mini').onclick=()=>$('mini').classList.toggle('big');
document.querySelectorAll('#touch button').forEach(b=>{
 const k=b.dataset.k,on=e=>{e.preventDefault();tch[k]=true;initAudio();},off=e=>{e.preventDefault();tch[k]=false;};
 b.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(n=>b.addEventListener(n,off));
});
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;initAudio();
 if(G.mode==='world'&&!G.career){if(e.key==='e'||e.key==='E')cycleCar(1);if(e.key==='q'||e.key==='Q')cycleCar(-1);}
 if(e.key===' '||e.key.startsWith('Arrow'))e.preventDefault();});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
