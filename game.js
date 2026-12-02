import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $=id=>document.getElementById(id);
const clubs=[
 {name:'ريال مدريد',short:'RMA',logo:'👑',color:0xe8e8e8,rating:91,roster:[['تيبو كورتوا','حارس',90],['داني كارفاخال','دفاع',84],['أنطونيو روديغر','دفاع',88],['جود بيلينغهام','وسط',90],['فيديريكو فالفيردي','وسط',88],['كيليان مبابي','هجوم',92],['فينيسيوس جونيور','هجوم',91]]},
 {name:'برشلونة',short:'FCB',logo:'🔵',color:0x1765b5,rating:89,roster:[['مارك أندريه تير شتيغن','حارس',87],['رونالد أراوخو','دفاع',88],['باو كوبارسي','دفاع',82],['بيدري','وسط',89],['لامين يامال','هجوم',89],['رافينيا','هجوم',87],['روبرت ليفاندوفسكي','هجوم',88]]},
 {name:'مانشستر سيتي',short:'MCI',logo:'🩵',color:0x65b9df,rating:90,roster:[['إيدرسون','حارس',87],['روبن دياز','دفاع',89],['يوشكو غفارديول','دفاع',86],['رودري','وسط',91],['كيفن دي بروين','وسط',90],['فيل فودين','هجوم',89],['إيرلينغ هالاند','هجوم',92]]},
 {name:'ليفربول',short:'LIV',logo:'🔴',color:0xc72c36,rating:88,roster:[['أليسون','حارس',90],['فيرجيل فان دايك','دفاع',90],['ترينت ألكسندر أرنولد','دفاع',87],['أليكسيس ماك أليستر','وسط',86],['دومينيك سوبوسلاي','وسط',85],['محمد صلاح','هجوم',91],['لويس دياز','هجوم',86]]},
 {name:'باريس سان جيرمان',short:'PSG',logo:'🔷',color:0x24518b,rating:87,roster:[['جانلويجي دوناروما','حارس',88],['ماركينيوس','دفاع',87],['أشرف حكيمي','دفاع',87],['فيتينيا','وسط',87],['وارن زائير إيمري','وسط',83],['عثمان ديمبيلي','هجوم',88],['خفيتشا كفاراتسخيليا','هجوم',88]]},
 {name:'بايرن ميونخ',short:'BAY',logo:'🔴',color:0xc92735,rating:89,roster:[['مانويل نوير','حارس',88],['دايوت أوباميكانو','دفاع',85],['ألفونسو ديفيز','دفاع',87],['جوشوا كيميش','وسط',88],['جمال موسيالا','وسط',90],['هاري كين','هجوم',92],['مايكل أوليسيه','هجوم',86]]}
];
const market=[
 ['كريستيانو رونالدو','هجوم',88,950,'🇵🇹'],['ليونيل ميسي','هجوم',90,1200,'🇦🇷'],['نيمار جونيور','هجوم',86,820,'🇧🇷'],['كيفين دي بروين','وسط',90,1050,'🇧🇪'],['محمد صلاح','هجوم',91,1100,'🇪🇬'],['فيرجيل فان دايك','دفاع',90,980,'🇳🇱'],['تيبو كورتوا','حارس',90,900,'🇧🇪'],['جود بيلينغهام','وسط',90,1150,'🏴'],['لامين يامال','هجوم',89,1000,'🇪🇸'],['إيرلينغ هالاند','هجوم',92,1250,'🇳🇴'],['أشرف حكيمي','دفاع',87,750,'🇲🇦'],['سالم الدوسري','هجوم',82,450,'🇸🇦'],['سون هيونغ مين','هجوم',88,900,'🇰🇷'],['رودري','وسط',91,1050,'🇪🇸'],['أليسون','حارس',90,900,'🇧🇷'],['بيدري','وسط',89,950,'🇪🇸']
].map((p,i)=>({id:i,name:p[0],pos:p[1],rating:p[2],price:p[3],flag:p[4]}));
const state={club:0,coins:2500,points:0,season:2026,round:0,formation:'4-3-3',owned:[],voice:true,fx:true,tournament:'',tournamentRound:0,played:[],scoreH:0,scoreA:0};
try{Object.assign(state,JSON.parse(localStorage.getItem('fm3dSave')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('fm3dSave',JSON.stringify(state))}catch(e){}};
let page='mainMenu',scene,camera,renderer,clock,ball,players=[],rivals=[],active=0,owner=-1,raf=0,remaining=150,paused=false,done=false,commentaryNow='',goalWait=0;
const keys={up:false,down:false,left:false,right:false};
function speak(text){commentaryNow=text;$('commentText').textContent=text;if(state.voice&&'speechSynthesis'in window){speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(text);u.lang='ar-SA';u.rate=.94;u.pitch=1.02;let vs=speechSynthesis.getVoices();let ar=vs.find(v=>v.lang.startsWith('ar'));if(ar)u.voice=ar;speechSynthesis.speak(u)}}
$('repeatComment').onclick=()=>speak(commentaryNow||'أهلاً بكم في المباراة');
function toast(t){$('toast').textContent=t;$('toast').style.display='block';setTimeout(()=>$('toast').style.display='none',1600)}
function go(id){document.querySelectorAll('.screen').forEach(s=>s.classList.add('hidden'));$(id+'Page')?.classList.remove('hidden');if(id==='mainMenu')$('mainMenu').classList.remove('hidden');page=id;if(id==='career')renderCareer();if(id==='clubs')renderClubs();if(id==='transfers')renderMarket();if(id==='tournaments'){}}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>go(b.dataset.page));
document.querySelectorAll('.back').forEach(b=>b.onclick=()=>go('mainMenu'));
$('quickStart').onclick=()=>go('career');
function renderClubs(){
 $('clubGrid').innerHTML=clubs.map((c,i)=>`<button class="club-card ${state.club===i?'selected':''}" data-club="${i}"><div class="club-logo">${c.logo}</div><b>${c.name}</b><small>قوة الفريق ${c.rating}</small></button>`).join('');
 document.querySelectorAll('[data-club]').forEach(b=>b.onclick=()=>{state.club=+b.dataset.club;save();renderClubs();renderCareer();toast('تم اختيار '+clubs[state.club].name)});
 $('formation').value=state.formation;$('formationLabel').textContent=state.formation;
 $('roster').innerHTML=clubs[state.club].roster.map((p,i)=>playerRow(p[0],p[1],p[2],i)).join('');
}
function playerRow(name,pos,rating,i){return `<div class="player-row"><div class="avatar">${['🧤','🛡️','⚽','⭐'][i%4]}</div><div class="player-info"><b>${name}</b><small>${pos}</small></div><span class="rating">${rating}</span></div>`}
$('formation').onchange=e=>{state.formation=e.target.value;$('formationLabel').textContent=state.formation;save();toast('تم تحديث الخطة')};
function renderCareer(){
 let c=clubs[state.club];$('careerClub').textContent=c.name;$('careerCrest').textContent=c.logo;$('careerSummary').textContent='قوة الفريق '+c.rating+' · الخطة '+state.formation;
 $('coins').textContent=state.coins;$('points').textContent=state.points;$('season').textContent=state.season;$('round').textContent=Math.min(state.round+1,6)+' / 6';
 const rivals=clubs.filter((_,i)=>i!==state.club);$('fixtures').innerHTML=Array.from({length:6},(_,i)=>{let op=rivals[(i+state.round)%rivals.length];return `<div class="fixture ${i===state.round?'active':''}"><span>الجولة ${i+1} · ${op.name}</span><small>${state.played[i]||'لم تلعب'}</small></div>`}).join('');
 $('careerPlay').textContent=state.round>=6?'ابدأ موسماً جديداً':'العب المباراة التالية';save();
}
$('careerPlay').onclick=()=>{if(state.round>=6){state.round=0;state.season++;state.played=[];renderCareer()}startMatch()};
function renderMarket(){
 $('coins').textContent=state.coins;$('squadCount').textContent=state.owned.length+' لاعب';
 const q=$('searchPlayer').value.trim().toLowerCase(),pos=$('positionFilter').value;
 let list=market.filter(p=>(!q||p.name.toLowerCase().includes(q)||p.pos.includes(q))&&(pos==='all'||p.pos===pos));
 $('marketList').innerHTML=list.map(p=>`<div class="market-item"><div class="avatar">${p.flag}</div><div class="player-info"><b>${p.name}</b><small>${p.pos} · تقييم ${p.rating} · ⭐ ${p.price}</small></div><button data-buy="${p.id}" ${state.owned.includes(p.id)||state.coins<p.price?'disabled':''}>${state.owned.includes(p.id)?'متعاقد':'تعاقد'}</button></div>`).join('')||'<p class="muted">لا توجد نتائج.</p>';
 document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{let p=market[+b.dataset.buy];if(state.owned.includes(p.id)||state.coins<p.price)return;state.coins-=p.price;state.owned.push(p.id);save();renderMarket();toast('تم التعاقد مع '+p.name)});
 $('ownedList').innerHTML=state.owned.length?state.owned.map(id=>{let p=market[id];return `<div class="player-row"><div class="avatar">${p.flag}</div><div class="player-info"><b>${p.name}</b><small>${p.pos}</small></div><span class="rating">${p.rating}</span><button class="text-btn" data-sell="${id}">بيع +${Math.floor(p.price*.65)}</button></div>`}).join(''):'<p class="muted">لم تتعاقد مع لاعبين إضافيين بعد.</p>';
 document.querySelectorAll('[data-sell]').forEach(b=>b.onclick=()=>{let id=+b.dataset.sell,p=market[id];state.owned=state.owned.filter(x=>x!==id);state.coins+=Math.floor(p.price*.65);save();renderMarket();toast('تم بيع '+p.name)});
}
$('searchPlayer').oninput=renderMarket;$('positionFilter').onchange=renderMarket;
document.querySelectorAll('[data-tournament]').forEach(b=>b.onclick=()=>{state.tournament=b.dataset.tournament;state.tournamentRound=0;let world=state.tournament==='world';$('tournamentTitle').textContent=world?'كأس العالم':'دوري أبطال أوروبا';$('tournamentInfo').textContent=world?'بطولة منتخبات تجريبية: دور المجموعات ثم نصف النهائي والنهائي. اختر ناديك لتمثيل فريقك في هذا النموذج.':'بطولة أندية تجريبية: ربع النهائي ثم نصف النهائي والنهائي. اربح ثلاث مباريات لرفع الكأس.';$('tournamentPlay').disabled=false;save()});
$('tournamentPlay').onclick=()=>startMatch(true);
$('voiceToggle').checked=state.voice;$('fxToggle').checked=state.fx;
$('voiceToggle').onchange=e=>{state.voice=e.target.checked;save();if(!state.voice&&'speechSynthesis'in window)speechSynthesis.cancel();else speak('تم تفعيل التعليق الصوتي العربي')};
$('fxToggle').onchange=e=>{state.fx=e.target.checked;save()};
$('resetSave').onclick=()=>{if(confirm('هل تريد حذف تقدمك وعملاتك واللاعبين المتعاقد معهم؟')){localStorage.removeItem('fm3dSave');location.reload()}};

function startMatch(isCup=false){
 if(!renderer){try{init3D()}catch(e){console.error(e);$('loading').textContent='تعذر تحميل 3D. اتصل بالإنترنت ثم أعد المحاولة.';return}}
 document.querySelectorAll('.screen').forEach(s=>s.classList.add('hidden'));$('gamePage').classList.remove('hidden');page='game';
 let away=(state.club+1+(state.round%5))%clubs.length;$('homeName').textContent=clubs[state.club].short;$('awayName').textContent=isCup?(state.tournament==='ucl'?'UCL RIVAL':'WORLD XI'):clubs[away].short;
 state.scoreH=state.scoreA=0;remaining=150;paused=false;done=false;goalWait=0;$('hs').textContent='0';$('as').textContent='0';$('timer').textContent='00:00';resetPlayers();speak(isCup?'مرحباً بكم في أجواء البطولة! تبدأ المباراة الآن.':'صافرة البداية! هيا نبدأ المباراة.');clock=new THREE.Clock();cancelAnimationFrame(raf);animate();
}
function init3D(){
 const host=$('viewport');scene=new THREE.Scene();scene.background=new THREE.Color(0x8dc1df);scene.fog=new THREE.Fog(0x8dc1df,38,90);
 camera=new THREE.PerspectiveCamera(47,host.clientWidth/host.clientHeight,.1,120);camera.position.set(0,25,32);camera.lookAt(0,0,0);
 renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(host.clientWidth,host.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;host.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xffffff,0x34553e,1.8));let sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(-10,24,12);sun.castShadow=true;scene.add(sun);
 let ground=new THREE.Mesh(new THREE.PlaneGeometry(48,29),new THREE.MeshStandardMaterial({color:0x267a42,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
 let white=new THREE.MeshBasicMaterial({color:0xe9f3e9});function stripe(x,z,w,h){let m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),white);m.rotation.x=-Math.PI/2;m.position.set(x,.03,z);scene.add(m)}
 stripe(0,-14,48,.12);stripe(0,14,48,.12);stripe(-24,0,.12,28);stripe(24,0,.12,28);stripe(0,0,.1,28);let ring=new THREE.Mesh(new THREE.RingGeometry(4.8,4.92,64),white);ring.rotation.x=-Math.PI/2;ring.position.y=.04;scene.add(ring);
 for(let s of [-1,1]){let goal=new THREE.Group();let mat=new THREE.MeshStandardMaterial({color:0xffffff});for(let z of [-3,3]){let post=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,2.2,10),mat);post.position.set(s*24,1.1,z);goal.add(post)}let bar=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,6,10),mat);bar.rotation.x=Math.PI/2;bar.position.set(s*24,2.2,0);goal.add(bar);scene.add(goal)}
 // Stadium seating and audience blocks
 for(let z of [-1,1]){let stand=new THREE.Mesh(new THREE.BoxGeometry(49,2.5,4),new THREE.MeshStandardMaterial({color:z<0?0x304d73:0x354e66}));stand.position.set(0,1.3,z*17);scene.add(stand)}
 for(let i=0;i<280;i++){let side=i%2,x=-23+Math.random()*46,z=side?15.2+Math.random()*2:-17.2+Math.random()*2;let m=new THREE.Mesh(new THREE.BoxGeometry(.24,.38,.22),new THREE.MeshStandardMaterial({color:[0xf2c65c,0xe5edf2,0x438ac1,0xd94e50,0x45b88a][i%5]}));m.position.set(x,2.7,z);scene.add(m)}
 ball=new THREE.Mesh(new THREE.SphereGeometry(.4,24,16),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5}));ball.castShadow=true;scene.add(ball);
 new ResizeObserver(()=>{camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix();renderer.setSize(host.clientWidth,host.clientHeight)}).observe(host);$('loading').style.display='none';
}
function makePlayer(x,z,color,num,variant=0){
 const g=new THREE.Group(),skin=[0xc98e68,0x9b6548,0xe0b18b,0x754a38][variant%4],skinMat=new THREE.MeshStandardMaterial({color:skin,roughness:.82}),cloth=new THREE.MeshStandardMaterial({color,roughness:.75}),dark=new THREE.MeshStandardMaterial({color:0x182433}),white=new THREE.MeshStandardMaterial({color:0xe8edf2});
 // torso and neck
 let torso=new THREE.Mesh(new THREE.CapsuleGeometry(.43,.65,5,10),cloth);torso.position.y=1.22;torso.castShadow=true;g.add(torso);
 let neck=new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,.22,10),skinMat);neck.position.y=1.82;g.add(neck);
 // face with ears, jaw, nose, eyes and brows
 let head=new THREE.Group();head.position.y=2.12;g.add(head);
 let skull=new THREE.Mesh(new THREE.SphereGeometry(.32,20,18),skinMat);skull.scale.set(.82,1.08,.88);head.add(skull);
 for(let s of [-1,1]){let ear=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),skinMat);ear.position.set(s*.27,-.02,0);head.add(ear);
 let eyeWhite=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),white);eyeWhite.position.set(s*.105,.04,.27);head.add(eyeWhite);
 let pupil=new THREE.Mesh(new THREE.SphereGeometry(.025,8,6),dark);pupil.position.set(s*.105,.04,.315);head.add(pupil);
 let brow=new THREE.Mesh(new THREE.BoxGeometry(.12,.025,.035),dark);brow.position.set(s*.105,.12,.27);brow.rotation.z=s*-.12;head.add(brow)}
 let nose=new THREE.Mesh(new THREE.ConeGeometry(.055,.15,8),skinMat);nose.position.set(0,-.015,.31);nose.rotation.x=Math.PI/2;head.add(nose);
 let mouth=new THREE.Mesh(new THREE.BoxGeometry(.105,.018,.025),new THREE.MeshStandardMaterial({color:0x713c37}));mouth.position.set(0,-.16,.285);head.add(mouth);
 // hairstyles vary
 let hairMat=new THREE.MeshStandardMaterial({color:[0x201914,0x3a2419,0x171717,0x6c4529][variant%4]});
 let hair=new THREE.Mesh(new THREE.SphereGeometry(.325,16,10,0,Math.PI*2,0,Math.PI*.48),hairMat);hair.position.y=.11;head.add(hair);
 // shorts, arms, legs and boots
 let shorts=new THREE.Mesh(new THREE.BoxGeometry(.68,.34,.48),dark);shorts.position.y=.61;g.add(shorts);
 for(let s of [-1,1]){let arm=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.48,4,8),cloth);arm.position.set(s*.49,1.22,0);arm.rotation.z=s*-.18;g.add(arm);let leg=new THREE.Mesh(new THREE.CylinderGeometry(.12,.13,.55,9),skinMat);leg.position.set(s*.2,.23,0);g.add(leg);let boot=new THREE.Mesh(new THREE.BoxGeometry(.23,.12,.36),dark);boot.position.set(s*.2,.035,.07);g.add(boot)}
 // shirt number marker
 let badge=new THREE.Mesh(new THREE.CircleGeometry(.12,12),white);badge.position.set(0,1.25,.405);g.add(badge);
 g.position.set(x,0,z);scene.add(g);return {mesh:g,x,z,num};
}
function resetPlayers(){
 players.forEach(p=>scene.remove(p.mesh));rivals.forEach(p=>scene.remove(p.mesh));players=[];rivals=[];
 const home=clubs[state.club].color,away=clubs[(state.club+1)%clubs.length].color,coords=[[-14,0],[-9,-8],[-9,8],[-3,-5],[-3,5],[5,-8],[5,8]],opp=[[14,0],[9,-8],[9,8],[3,-5],[3,5],[-5,-8],[-5,8]];
 coords.forEach((c,i)=>players.push(makePlayer(c[0],c[1],home,i+1,i%4)));opp.forEach((c,i)=>rivals.push(makePlayer(c[0],c[1],away,i+1,(i+1)%4)));
 active=0;owner=-1;ball.position.set(0,.42,0);ball.userData.vx=ball.userData.vz=0;
}
function nearest(arr){return arr.reduce((a,b)=>Math.hypot(a.x-ball.position.x,a.z-ball.position.z)<Math.hypot(b.x-ball.position.x,b.z-ball.position.z)?a:b)}
function move(p,dx,dz,dt){p.x=THREE.MathUtils.clamp(p.x+dx*dt*7,-22,22);p.z=THREE.MathUtils.clamp(p.z+dz*dt*7,-13,13);p.mesh.position.set(p.x,0,p.z);if(dx||dz)p.mesh.rotation.y=Math.atan2(dx,dz)}
function kick(power,pass=false){let p=players[active],dz=pass?(players[(active+1)%players.length].z-p.z)*.16:0,l=Math.hypot(1,dz)||1;owner=-1;ball.userData.vx=power/l;ball.userData.vz=dz/l*power;speak(pass?'تمريرة متقنة إلى الأمام!':'تسديدة قوية! هل تسكن الشباك؟')}
function goal(home){if(goalWait>0)return;goalWait=2;if(home){state.scoreH++;speak('جوووول! هدف رائع لفريقك!')}else{state.scoreA++;speak('هدف للفريق المنافس. عُد إلى المباراة!')}$('hs').textContent=state.scoreH;$('as').textContent=state.scoreA;ball.position.set(0,.42,0);owner=-1;ball.userData.vx=ball.userData.vz=0}
function update(dt){
 if(paused||done)return;remaining-=dt;if(remaining<=0){finishMatch();return}
 let elapsed=150-remaining;$('timer').textContent='0'+Math.floor(elapsed/60)+':'+String(Math.floor(elapsed%60)).padStart(2,'0');if(goalWait>0)goalWait-=dt;
 let p=players[active],dx=(keys.right?1:0)-(keys.left?1:0),dz=(keys.down?1:0)-(keys.up?1:0),l=Math.hypot(dx,dz)||1;move(p,dx/l,dz/l,dt);
 players.forEach((q,i)=>{if(i!==active){let tx=ball.position.x-2,tz=ball.position.z+(i%2?3:-3),d=Math.hypot(tx-q.x,tz-q.z);if(d>3)move(q,(tx-q.x)/d,(tz-q.z)/d,dt*.3)}});
 rivals.forEach((q,i)=>{let d=Math.hypot(ball.position.x-q.x,ball.position.z-q.z);if(d>1.6)move(q,(ball.position.x-q.x)/d,(ball.position.z-q.z)/d,dt*(i===0?.6:.35));else if(owner===-1&&Math.random()<dt*.45){ball.userData.vx=-4.5;ball.userData.vz=(Math.random()-.5)*2.5}});
 if(owner===active){ball.position.set(p.x+Math.sin(p.mesh.rotation.y)*.8,.42,p.z+Math.cos(p.mesh.rotation.y)*.8)}else{ball.position.x+=(ball.userData.vx||0)*dt;ball.position.z+=(ball.userData.vz||0)*dt;ball.userData.vx*=Math.pow(.985,dt*60);ball.userData.vz*=Math.pow(.985,dt*60);let near=nearest(players);if(Math.hypot(near.x-ball.position.x,near.z-ball.position.z)<1){active=players.indexOf(near);owner=active;speak('استحواذ جيد! الكرة معك.')}let en=nearest(rivals);if(Math.hypot(en.x-ball.position.x,en.z-ball.position.z)<.85&&Math.random()<dt){owner=-1;ball.userData.vx=-4}}
 if(Math.abs(ball.position.z)>13){ball.position.z=Math.sign(ball.position.z)*13;ball.userData.vz*=-.6}if(ball.position.x>24&&Math.abs(ball.position.z)<3)goal(true);else if(ball.position.x< -24&&Math.abs(ball.position.z)<3)goal(false);if(Math.abs(ball.position.x)>24)ball.userData.vx*=-.6;
 ball.rotation.x+=dt*4;ball.rotation.z+=dt*3;camera.position.x+=(p.x*.22-camera.position.x)*dt*1.4;camera.lookAt(p.x*.12,0,0);
}
function animate(){raf=requestAnimationFrame(animate);let dt=Math.min(clock.getDelta(),.04);update(dt);renderer.render(scene,camera)}
function finishMatch(){
 done=true;paused=true;let win=state.scoreH>state.scoreA,draw=state.scoreH===state.scoreA,earned=win?3:draw?1:0;
 if(state.tournament){state.tournamentRound++;if(state.tournamentRound>=3&&win){speak('مبروك! لقد حققت لقب البطولة!');$('resultHeading').textContent='بطل البطولة! 🏆'}else $('resultHeading').textContent=win?'تأهلت إلى الدور التالي':'انتهت مشاركتك في هذه المباراة'}else{$('resultHeading').textContent=win?'فوز رائع!':draw?'تعادل':'حاول مجدداً';state.points+=earned;state.coins+=earned*120+60;state.played[state.round]=state.scoreH+' - '+state.scoreA;state.round++;if(state.round>=6){state.round=6;state.points+=10}}
 save();$('resultScore').textContent=state.scoreH+' : '+state.scoreA;$('resultText').textContent=`${win?'أداء ممتاز.':draw?'تقاسم الفريقان النقاط.':'ستعود أقوى في المباراة القادمة.'} حصلت على ${earned} نقاط و${earned*120+60} عملة.`;$('result').classList.remove('hidden');
}
$('resultContinue').onclick=()=>{$('result').classList.add('hidden');if(state.tournament){state.tournament='';go('tournaments')}else go('career')};
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'استئناف ▶':'إيقاف مؤقت Ⅱ';if(paused&&'speechSynthesis'in window)speechSynthesis.pause();else if('speechSynthesis'in window)speechSynthesis.resume()};
$('leaveMatch').onclick=()=>{paused=true;cancelAnimationFrame(raf);if('speechSynthesis'in window)speechSynthesis.cancel();go('career')};
$('shoot').onpointerdown=e=>{e.preventDefault();if(!paused&&!done)kick(12)};$('pass').onpointerdown=e=>{e.preventDefault();if(!paused&&!done)kick(8,true)};$('switch').onclick=()=>{active=(active+1)%players.length;owner=-1;speak('تم تبديل اللاعب. تحرك نحو الكرة!')};
document.querySelectorAll('[data-key]').forEach(b=>{let k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();keys[k]=true;b.setPointerCapture(e.pointerId)};['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false))});
addEventListener('keydown',e=>{let m={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};if(m[e.key])keys[m[e.key]]=true;if(e.key===' '&&!paused)kick(12)});
addEventListener('keyup',e=>{let m={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};if(m[e.key])keys[m[e.key]]=false});
