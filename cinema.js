// 제타 장면 iframe 및 독립 테스트 페이지에서 공통으로 사용하는 연출기.
(() => {
  const demo = document.documentElement.dataset.cinemaDemo === "true";
  if (!demo) {
    if (location.hostname !== "frame.pingpong.ai" || location.pathname !== "/v3/index.html") return;
    const host = new URLSearchParams(location.hash.slice(1)).get("host");
    if (host !== "https://zeta-ai.io" && host !== "https://www.zeta-ai.io") return;
  }
  if (document.getElementById("zc-root")) return;
  const {themes, classify} = globalThis.CinemaEmotion;
  const defaults = { enabled: true, mode:"auto", strength:65, sound:false, music:false, volume:35 };
  let config = {...defaults}, active = "calm", previous = "", timer, audio;
  let loaded = false;
  const root = document.createElement("div");
  root.id = "zc-root";
  root.style.cssText = "all:initial;position:fixed;inset:0;z-index:2147483000;pointer-events:none";
  const shadow = root.attachShadow({mode:"open"});
  shadow.innerHTML = `<style>
  :host{font-family:system-ui,sans-serif;--accent:122,199,182;--power:.65}
  #veil{position:absolute;inset:0;pointer-events:none;overflow:hidden;opacity:var(--power);transition:opacity .5s,background 1s;background:radial-gradient(ellipse at 50% 50%,transparent 35%,rgba(var(--accent),.30) 100%);box-shadow:inset 0 0 50px rgba(var(--accent),.32)}
  #veil[hidden]{display:none}
  #grain{position:absolute;inset:0;overflow:hidden}
  .particle{position:absolute;left:var(--x);top:-5%;width:var(--size);height:var(--size);border-radius:60% 15%;background:rgb(var(--accent));opacity:.46;animation:float var(--duration) linear infinite;animation-delay:var(--delay)}
  #veil[data-mood="sadness"] .particle{border-radius:2px;width:1px;height:18px;animation-name:rain}
  #veil[data-mood="anger"] .particle{width:4px;height:4px;animation-name:embers}
  #veil[data-mood="tension"] .particle{filter:blur(3px);width:12px;height:12px;animation-name:float}
  #veil[data-mood="calm"] .particle{opacity:.15}
  @keyframes float{to{transform:translate(90px,110vh) rotate(220deg);opacity:0}}
  @keyframes rain{to{transform:translate(-50px,110vh);opacity:0}}
  @keyframes embers{from{transform:translateY(110vh)}to{transform:translate(50px,-10vh);opacity:0}}
  #dock{position:absolute;right:12px;top:12px;pointer-events:auto;max-width:calc(100% - 24px);color:#f7f4f9;font:13px system-ui,sans-serif}
  button,select,input{font:inherit;color:inherit}
  button{cursor:pointer}
  #toggle{border:1px solid rgba(var(--accent),.65);background:#181820eb;color:#fff;border-radius:20px;padding:8px 12px;box-shadow:0 3px 14px #0003}
  #dot{display:inline-block;background:rgb(var(--accent));width:8px;height:8px;border-radius:50%;margin-right:7px}
  #panel{box-sizing:border-box;margin-top:8px;padding:16px;background:#171820f5;border:1px solid #51515d;border-radius:14px;width:250px;max-width:100%;box-shadow:0 12px 36px #0005}
  #panel{max-height:calc(100vh - 66px);overflow:auto} #panel[hidden]{display:none} #musicStart{border:1px solid #777;background:#333341;border-radius:7px;padding:7px;width:100%;margin:5px 0} #musicStart[hidden]{display:none} h2{font-size:17px;margin:0 0 12px;font-weight:650}
  label{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:13px 0}
  select{width:100%;padding:8px;background:#292935;border:1px solid #666;border-radius:7px}
  input[type=range]{width:100%;accent-color:rgb(var(--accent))}
  small{color:#b7bac7;line-height:1.5;display:block} #status{color:rgb(var(--accent));font-weight:600;margin-bottom:6px}
  @media(prefers-reduced-motion:reduce){.particle{animation:none;display:none}#veil{transition:none}}
  </style>
  <div id="veil" aria-hidden="true"><div id="grain"></div></div>
  <div id="dock"><button id="toggle" aria-expanded="false"><span id="dot"></span>Cinema · <span id="mood">평온</span></button>
  <section id="panel" hidden aria-label="Cinema 설정"><h2>Cinema mode</h2><div id="status" role="status"></div>
  <label>연출 켜기 <input id="enabled" type="checkbox"></label>
  <label for="mode">연출 모드</label><select id="mode"><option value="auto">자동 · 대화 분위기</option>${Object.entries(themes).map(([k,v])=>'<option value="'+k+'">'+v.label+'</option>').join("")}</select>
  <label for="strength">연출 강도 <span id="value"></span></label><input id="strength" type="range" min="0" max="100" step="5">
  <label>효과음 <input id="sound" type="checkbox"></label>
  <label>감정별 BGM <input id="music" type="checkbox"></label>
  <label for="volume">BGM 볼륨 <span id="volValue"></span></label><input id="volume" type="range" min="0" max="100" step="5">
  <button id="musicStart" hidden>재생 시작</button><small id="musicStatus" role="status">꺼짐</small>
  <small>대화는 브라우저 안에서만 분석됩니다. 음악은 감정에 맞춰 자동 전환됩니다.</small>
  </section></div>`;
  document.body.append(root);
  const $ = id => shadow.getElementById(id);
  const music = globalThis.CinemaBgm.createBgm({
    url: mood => globalThis.chrome?.runtime?.getURL ? chrome.runtime.getURL("bgm/"+mood+".mp3") : new URL("bgm/"+mood+".mp3", location.href).href,
    onStatus: message => {
      $("musicStatus").textContent=message;
      $("musicStart").hidden=!(config.music&&config.enabled&&message!=="재생 중");
    }
  });
  function syncMusic() {
    music.setVolume(config.volume/100*.65);
    if(config.music&&config.enabled&&!document.hidden) music.play(active);
    else music.stop();
  }
  for(let i=0;i<20;i++){
    const p=document.createElement("span");p.className="particle";
    p.style.cssText=`--x:${(i*47)%100}%;--size:${3+i%6}px;--duration:${6+i%7}s;--delay:-${i%11}s`;
    $("grain").append(p);
  }
  function playEffect(mood) {
    if (!config.sound || !audio || audio.state !== "running" || !config.enabled || mood==="calm") return;
    // 음계/멜로디가 아닌 짧은 합성 환경 효과음. 볼륨 제한.
    const duration = mood==="sadness" ? .6 : .33;
    const buffer=audio.createBuffer(1,Math.floor(audio.sampleRate*duration),audio.sampleRate);
    const data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++) data[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/data.length);
    const src=audio.createBufferSource(); src.buffer=buffer;
    const filter=audio.createBiquadFilter();filter.type="lowpass";filter.frequency.value={romance:1900,sadness:800,anger:400,tension:170}[mood]||600;
    const gain=audio.createGain(); gain.gain.value=.055*config.strength/100;
    src.connect(filter).connect(gain).connect(audio.destination);src.start();
  }
  function render(next, audible=false) {
    if (!themes[next]) next="calm";
    const changed=active!==next; active=next;
    root.style.setProperty("--accent",themes[next].rgb);
    root.style.setProperty("--power",String(config.strength/100));
    $("veil").dataset.mood=next; $("veil").hidden=!config.enabled || config.strength===0;
    $("mood").textContent=config.enabled?themes[next].label:"꺼짐";
    $("status").textContent=config.mode==="auto"?"자동 감지 · "+themes[next].label:"수동 선택 · "+themes[next].label;
    $("enabled").checked=config.enabled; $("mode").value=config.mode;
    $("strength").value=config.strength; $("value").textContent=config.strength+"%";
    $("sound").checked=config.sound;
    $("music").checked=config.music;$("volume").value=config.volume;$("volValue").textContent=config.volume+"%";
    syncMusic();
    if(changed&&audible)playEffect(next);
  }
  function latestText(){
    // 실제 제타 웹에서 관찰한 message-MESSAGE-* 요소를 사용.
    const messages=[...document.querySelectorAll('[id^="message-"]')].filter(el=>el.getClientRects().length);
    return messages.at(-1)?.innerText?.trim() || "";
  }
  function scan(audible=true) {
    if(!loaded || !config.enabled || config.mode!=="auto")return;
    const text=latestText();
    if (text===previous) return;
    previous=text;
    render(classify(text),audible);
  }
  function save(){
    if(globalThis.chrome?.storage?.local) chrome.storage.local.set({cinemaSettings:config});
  }
  function apply(newConfig){
    config={...defaults,...newConfig};
    previous=""; render(config.mode==="auto" ? classify(latestText()) : config.mode);
  }
  $("toggle").addEventListener("click",()=>{
    $("panel").hidden=!$("panel").hidden;
    $("toggle").setAttribute("aria-expanded",String(!$("panel").hidden));
  });
  $("enabled").addEventListener("change",()=>{config.enabled=$("enabled").checked;apply(config); save()});
  $("mode").addEventListener("change",()=>{config.mode=$("mode").value;render(config.mode==="auto"?classify(latestText()):config.mode,true);previous=latestText();save()});
  $("strength").addEventListener("input",()=>{config.strength=Number($("strength").value); render(active);save()});
  $("sound").addEventListener("change",async()=>{
    config.sound=$("sound").checked;
    if(config.sound){ try{audio ||= new AudioContext();await audio.resume()}catch{config.sound=false} }
    render(active);save();
  });
  $("music").addEventListener("change",()=>{
    config.music=$("music").checked;
    if(config.music)music.unlock();
    render(active);save();
  });
  $("musicStart").addEventListener("click",()=>{music.unlock();syncMusic()});
  $("volume").addEventListener("input",()=>{
    config.volume=Number($("volume").value);
    $("volValue").textContent=config.volume+"%";music.setVolume(config.volume/100*.65);save();
  });
  document.addEventListener("visibilitychange",syncMusic);
  window.addEventListener("pagehide",()=>music.stop());
  if(globalThis.chrome?.storage?.local){
    chrome.storage.local.get("cinemaSettings",r=>{loaded=true;apply(r.cinemaSettings||{})});
    chrome.storage.onChanged.addListener((changes,area)=>{if(area==="local"&&changes.cinemaSettings)apply(changes.cinemaSettings.newValue||{})});
  }else{loaded=true;apply(defaults)}
  new MutationObserver(records=>{
    if(!records.some(r=>!root.contains(r.target)))return;
    clearTimeout(timer);timer=setTimeout(scan,650);
  }).observe(document.body,{subtree:true,childList:true,characterData:true});
})();
