'use strict';
window.rpAudio=(()=>{
 const settings={speech:false,beep:false,volume:0.7,...get('audio',{})};
 const synth=window.speechSynthesis, native=window.fully;
 const nativeTTS=()=>typeof native?.textToSpeech==='function';
 const status=text=>{const el=$('#audio-status');if(el)el.textContent=text};
 const localVoice=()=>synth?.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith(lang));
 let context, tone;
 function stop(){
  synth?.cancel();
  try{native?.stopTextToSpeech?.()}catch{}
  if(tone){try{tone.stop()}catch{}tone=null}
 }
 function unlock(){
  if(!settings.beep)return;
  try{const Audio=window.AudioContext||window.webkitAudioContext;context??=new Audio();context.resume().catch(()=>{})}catch{}
 }
 function speak(text){
  if(!settings.speech||!settings.volume)return;
  if(nativeTTS()){try{native.textToSpeech(text,lang==='fr'?'fr_FR':'hu_HU');status('Fully Kiosk TTS · '+lang.toUpperCase());return}catch{}}
  if(!synth||!window.SpeechSynthesisUtterance){status(tr('Nincs helyi hang ehhez a nyelvhez.'));return}
  synth.cancel();
  const utterance=new SpeechSynthesisUtterance(text);
  utterance.lang=lang==='fr'?'fr-FR':'hu-HU';
  const voice=localVoice();
  if(!voice){status(tr('Nincs helyi hang ehhez a nyelvhez.'));return}
  utterance.voice=voice;utterance.volume=settings.volume;
  utterance.onstart=()=>status(voice.name);
  utterance.onerror=e=>status('TTS: '+e.error);
  synth.speak(utterance);
 }
 function beep(frequency=660){
  if(!settings.beep||!settings.volume||context?.state!=='running')return;
  try{
   if(tone)tone.stop();
   const osc=context.createOscillator(),gain=context.createGain(),now=context.currentTime;
   tone=osc;osc.frequency.value=frequency;
   gain.gain.setValueAtTime(settings.volume*0.12,now);
   gain.gain.exponentialRampToValueAtTime(0.001,now+0.12);
   osc.connect(gain);gain.connect(context.destination);
   osc.onended=()=>{osc.disconnect();gain.disconnect();if(tone===osc)tone=null};
   osc.start();osc.stop(now+0.13);
  }catch{}
 }
 window.addEventListener('routinepilot:signal',({detail:{kind,step}})=>{
  if(kind==='unlock')unlock();
  if(kind==='stop')stop();
  if(kind==='step'){stop();speak(step.title)}
  if(kind==='countdown')beep();
  if(kind==='expired'&&step.advance!=='auto')beep(440);
  if(kind==='finished'){beep(880);speak(tr('Megcsináltad!'))}
 });
 function init(){
  const panel=$('#audioSettings');
  panel.innerHTML='<summary>'+esc(tr('Hangbeállítások'))+'</summary>'+
   ['speech','beep'].map((key,i)=>'<label><input style="width:auto" type="checkbox" id="audio-'+key+'" '+(settings[key]?'checked':'')+'> '+esc(tr(i?'Hangjelzés':'Felolvasás'))+'</label>').join('')+
   '<label for="audio-volume">'+esc(tr('Hangerő'))+'</label><input id="audio-volume" type="range" min="0" max="1" step="0.1" value="'+settings.volume+'"><button id="audio-test" type="button">'+esc(tr('Hang tesztelése'))+'</button><p id="audio-status" role="status"></p>';
  for(const key of ['speech','beep','volume'])$('#audio-'+key).oninput=e=>{
   settings[key]=key==='volume'?Number(e.target.value):e.target.checked;
   put('audio',settings);stop();unlock();
  };
  synth?.addEventListener?.('voiceschanged',()=>{if(settings.speech&&!nativeTTS())status(localVoice()?.name||tr('Nincs helyi hang ehhez a nyelvhez.'))});
  $('#audio-test').onclick=()=>{
   unlock();beep();speak(tr('Megcsináltad!'));

  };
 }
 return {init};
})();
