'use strict';
window.rpGames=(()=>{
 const games=[['🐹','Vakondvadászat'],['🫧','Buborékpukkasztás'],['👾','Éhes szörnyecske'],['🧩','Memóriajáték'],['🐧','Ugráló pingvin'],['🤪','Bolondos állatok']];
 let seconds=120,until=0,timer=null,cleanup=()=>{};
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const button=(icon,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=icon;b.onclick=()=>{if(alive())fn(b)};return b};
 const board=()=>$('#gameBoard');
 const alive=()=>{if(!until)return false;if(Date.now()>=until){home();return false}return true};
 function stop(){until=0;clearInterval(timer);timer=null;cleanup();cleanup=()=>{}}
 async function init(){try{const r=await fetch('games/config.json');if(!r.ok)return;const c=await r.json();if(Number.isInteger(c.duration)&&c.duration>0&&c.duration<=3600)seconds=c.duration}catch{}}
 function menu(){
  if(points<1)return;
  stop();adminNav.hidden=true;$('#language').hidden=true;$('#audioSettings').hidden=true;
  app.innerHTML='<button id="gameExit" class="quiet">'+esc(tr('Vissza'))+'</button><h1>'+esc(tr('Válassz játékot!'))+'</h1><p>⭐ 1 '+esc(tr('pont'))+' · '+duration(seconds)+'</p><div class="game-grid">'+games.map(([icon,name],i)=>'<button data-game="'+i+'"><span>'+icon+'</span>'+esc(tr(name))+'</button>').join('')+'</div>';
  $('#gameExit').onclick=home;app.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>start(+b.dataset.game));
 }
 function start(i){
  if(points<1||until||!games[i])return;
  if(!put('points',points-1))return;
  points--;until=Date.now()+seconds*1000;
  app.innerHTML='<div class="row spread game-top"><button id="gameExit" class="quiet">'+esc(tr('✕ Kilépés'))+'</button><strong id="gameTime">'+fmt(seconds)+'</strong></div><h1>'+games[i][0]+' '+esc(tr(games[i][1]))+'</h1><div id="gameBoard"></div>';
  $('#gameExit').onclick=home;
  timer=setInterval(update,100);acquire();
  try{[moles,bubbles,monster,memory,penguin,faces][i]()}catch(e){home();console.error(e)}
 }
 function update(){if(alive())$('#gameTime').textContent=fmt(Math.ceil((until-Date.now())/1000))}
 document.addEventListener('visibilitychange',()=>{if(until)update()});
 function tiles(n,fn){board().className='game-grid';board().replaceChildren(...Array.from({length:n},(_,i)=>button('·',b=>fn(b,i))));return [...board().children]}
 function moles(){
  let target=-1,score=0;const cells=tiles(9,(_,i)=>{if(i===target){score++;move()}});
  const move=()=>{cells.forEach(b=>b.textContent='🕳️');target=target<0?Math.floor(Math.random()*9):(target+1+Math.floor(Math.random()*8))%9;cells[target].textContent='🐹';$('#gameScore').textContent='⭐ '+score};
  board().insertAdjacentHTML('beforebegin','<p id="gameScore"></p>');move();const id=setInterval(()=>{if(alive())move()},850);cleanup=()=>clearInterval(id);
 }
 function bubbles(){
  const icons=['🔴','🟠','🟡','🟢','🔵','🟣'];const cells=tiles(12,b=>{b.textContent=pick(['💥','🐸','🐱','🐥']);b.disabled=true;const id=setTimeout(()=>{pending.delete(id);if(alive()){b.textContent=pick(icons);b.disabled=false}},350);pending.add(id)});
  const pending=new Set();cells.forEach(b=>b.textContent=pick(icons));cleanup=()=>pending.forEach(clearTimeout);
 }
 function monster(){
  board().innerHTML='<div class="game-face" id="creature">👾</div><div class="game-grid" id="food"></div>';
  $('#food').append(...['🍎','🍌','🍓','🥦','🍋','🍉'].map(x=>button(x,()=>{$('#creature').textContent=pick(['😋','🤪','😍','😝','😂'])+' '+x})));
 }
 function memory(){
  let first=null,locked=false,matched=0,pending;
  function round(){
   first=null;locked=false;matched=0;
   const values=shuffle(['🐶','🐱','🐸','🐼'].flatMap(x=>[x,x]));
   tiles(8,(b,i)=>{
    if(locked||b.disabled||first?.i===i)return;
    b.textContent=values[i];
    if(!first){first={b,i};return}
    const a=first;first=null;
    if(values[a.i]===values[i]){a.b.disabled=b.disabled=true;if(++matched===4){locked=true;pending=setTimeout(()=>{if(alive())round()},650)}}
    else{locked=true;pending=setTimeout(()=>{if(alive()){a.b.textContent=b.textContent='❓';locked=false}},650)}
   }).forEach(b=>b.textContent='❓');
  }
  round();cleanup=()=>clearTimeout(pending);
 }
 function penguin(){
  board().innerHTML='<div class="penguin-track"><span id="penguin">🐧</span><span id="ice">🧊</span></div><p id="gameScore">⭐ 0</p>';
  let jumpUntil=0,position=100,score=0;
  board().append(button('🐧 ↑',()=>{if(Date.now()>=jumpUntil)jumpUntil=Date.now()+700}));
  const id=setInterval(()=>{
   if(!alive())return;
   const jumping=Date.now()<jumpUntil;$('#penguin').style.bottom=jumping?'65%':'5%';
   position-=3;if(position<12){if(jumping)score++;position=100;$('#gameScore').textContent='⭐ '+score}
   $('#ice').style.left=position+'%';
  },45);cleanup=()=>clearInterval(id);
 }
 function faces(){
  let animal='🐱',hat='🎩',glasses='🕶️';board().innerHTML='<div class="game-face" id="funFace"></div><div class="game-grid" id="faceTools"></div>';
  const draw=()=>$('#funFace').textContent=hat+' '+animal+' '+glasses;
  const choices=[['🐱','🐶','🐸','🐻'],['🎩','👑','🧢','🎀'],['🕶️','👓','🥸','🤡']];
  choices.forEach((group,i)=>group.forEach(x=>$('#faceTools').append(button(x,()=>{if(i===0)animal=x;if(i===1)hat=x;if(i===2)glasses=x;draw()}))));draw();
 }
 return {init,menu,stop};
})();
