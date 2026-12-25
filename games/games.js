'use strict';
window.rpGames=(()=>{
 const games=[['🐹','Vakondvadászat'],['🫧','Buborékpukkasztás'],['👾','Éhes szörnyecske'],['🧩','Memóriajáték'],['🐧','Ugráló pingvin'],['🤪','Bolondos állatok']];
 let seconds=30,until=0,timer=null,cleanup=()=>{};
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const button=(icon,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=icon;b.onclick=()=>{if(alive())fn(b)};return b};
 const board=()=>$('#gameBoard');
 const alive=()=>{if(!until)return false;if(Date.now()>=until){home();return false}return true};
 function stop(){until=0;clearInterval(timer);timer=null;cleanup();cleanup=()=>{}}
 async function init(){try{const r=await fetch('games/config.json');if(!r.ok)return;const c=await r.json();if(Number.isInteger(c.duration)&&c.duration>0&&c.duration<=3600)seconds=c.duration}catch{}}
 function menu(){
  if(points<1)return;
  stop();adminNav.hidden=true;$('#language').hidden=true;$('#audioSettings').hidden=true;$('#kioskSettings').hidden=true;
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
 function scoreLabel(){board().insertAdjacentHTML('beforebegin','<p id="gameScore">⭐ 0</p>');let score=0;return ()=>{$('#gameScore').textContent='⭐ '+(++score)}}
 function bubbles(){
  const score=scoreLabel(),colors=['#64caff','#ff83c8','#a6e77b','#ffd36b','#b9a2ff'];
  board().className='bubble-field';
  const pending=new Set();
  function spawn(i){
   const b=button('',()=>{if(b.disabled)return;b.disabled=true;b.classList.add('popped');score();const id=setTimeout(()=>{pending.delete(id);if(alive()){b.remove();spawn(i)}},180);pending.add(id)});
   b.className='bubble';b.setAttribute('aria-label',tr('Buborékpukkasztás'));
   b.style.setProperty('--bubble',pick(colors));b.style.left=(i%3*33+3+Math.random()*5)+'%';b.style.top=(Math.floor(i/3)*33+3+Math.random()*5)+'%';b.style.animationDelay=(-Math.random()*2)+'s';board().append(b);
  }
  for(let i=0;i<9;i++)spawn(i);
  cleanup=()=>pending.forEach(clearTimeout);
 }
 function monster(){
  const score=scoreLabel(),foods=['🍎','🍌','🍓','🥦','🍋','🍉'];let wanted=pick(foods),pending,locked=false;
  board().innerHTML='<div class="monster-scene"><span id="creature">👾</span><span id="wanted"></span></div><div class="game-grid" id="food"></div>';
  const request=()=>$('#wanted').textContent=wanted;request();
  $('#food').append(...foods.map(x=>button(x,b=>{
   if(locked)return;locked=true;const correct=x===wanted;
   $('#creature').textContent=correct?'😋':'🤔';b.classList.add(correct?'hit':'try-again');
   if(correct)score();
   pending=setTimeout(()=>{if(!alive())return;b.classList.remove('hit','try-again');$('#creature').textContent='👾';if(correct)wanted=pick(foods.filter(y=>y!==wanted));request();locked=false},correct?300:220);
  })));
  cleanup=()=>clearTimeout(pending);
 }
 function memory(){
  let first=null,locked=false,matched=0,pending;const score=scoreLabel();
  function round(){
   first=null;locked=false;matched=0;
   const values=shuffle(['🐶','🐱','🐸','🐼','🦊'].flatMap(x=>[x,x]));
   tiles(10,(b,i)=>{
    if(locked||b.disabled||first?.i===i)return;
    b.textContent=values[i];b.classList.add('revealed');
    if(!first){first={b,i};return}
    const a=first;first=null;
    if(values[a.i]===values[i]){a.b.disabled=b.disabled=true;a.b.classList.add('hit');b.classList.add('hit');score();if(++matched===5){locked=true;pending=setTimeout(()=>{if(alive())round()},450)}}
    else{locked=true;pending=setTimeout(()=>{if(alive()){a.b.textContent=b.textContent='❓';a.b.classList.remove('revealed');b.classList.remove('revealed');locked=false}},450)}
   }).forEach(b=>b.textContent='❓');board().classList.add('memory-grid');
  }
  round();cleanup=()=>clearTimeout(pending);
 }
 function penguin(){
  const score=scoreLabel();board().innerHTML='<button class="penguin-track" id="track" aria-label="'+esc(tr('Ugráló pingvin'))+'"><span id="penguin">🐧</span><span id="ice">🧊</span></button>';
  const track=$('#track'),p=$('#penguin'),ice=$('#ice');let jump=0,position=1,last=performance.now(),frame,passed=false,hit=false;
  track.onclick=()=>{if(alive()&&!jump)jump=performance.now()};
  function animate(now){
   if(!alive())return;
   const dt=Math.min(.05,(now-last)/1000);last=now;position-=dt*.48;
   let y=0;if(jump){const t=(now-jump)/850;if(t>=1)jump=0;else y=4*t*(1-t)*105}
   p.style.transform='translateY('+(-y)+'px)';ice.style.left=(position*100)+'%';
   const a=p.getBoundingClientRect(),b=ice.getBoundingClientRect();
   if(!hit&&a.left+8<b.right-8&&a.right-8>b.left+8&&a.bottom-8>b.top+8&&a.top+8<b.bottom-8){hit=true;p.classList.add('try-again')}
   if(!passed&&b.right<a.left){passed=true;if(!hit)score()}
   if(position<-.18){position=1;passed=hit=false;p.classList.remove('try-again')}
   frame=requestAnimationFrame(animate);
  }
  frame=requestAnimationFrame(animate);cleanup=()=>cancelAnimationFrame(frame);
 }
 function faces(){
  const choices=[['🐱','🐶','🐸','🐻'],['🎩','👑','🧢','🎀'],['🕶️','👓','🥸','🤡']];let selected=choices.map(pick);
  board().innerHTML='<div class="face-stage"><span id="animal"></span><span id="hat"></span><span id="glasses"></span></div><div id="faceTools"></div>';
  const draw=()=>{['animal','hat','glasses'].forEach((id,i)=>$('#'+id).textContent=selected[i]);const stage=board().querySelector('.face-stage');stage.classList.remove('face-bounce');void stage.offsetWidth;stage.classList.add('face-bounce')};
  choices.forEach((group,i)=>{const row=document.createElement('div');row.className='face-row';group.forEach(x=>row.append(button(x,()=>{selected[i]=x;draw()})));$('#faceTools').append(row)});
  $('#faceTools').append(button('🎲',()=>{selected=choices.map(pick);draw()}));draw();
 }
 return {init,menu,stop};
})();
