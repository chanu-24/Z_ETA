// 로컬 음악 재생기. 의존성 없이 각 트랙을 반복하고 1.2초간 교차 페이드합니다.
(function(root){
  const moods=["calm","romance","sadness","anger","tension"];
  const clamp=v=>Math.max(0,Math.min(1,Number(v)||0));
  function createBgm({url,makeAudio=src=>new Audio(src),clock=()=>performance.now(),interval=setInterval,clear=clearInterval,onStatus=()=>{}}){
    const tracks=new Map(); let active=null, pending=null, generation=0, timer=null, volume=.30, unlocked=false;
    function get(mood){
      if(!tracks.has(mood)){
        const a=makeAudio(url(mood));a.loop=true;a.preload="none";a.volume=0;
        tracks.set(mood,a);
      }
      return tracks.get(mood);
    }
    function pause(a){a.pause();a.volume=0}
    function fade(next,duration=1200){
      if(timer!==null)clear(timer);
      const from=new Map([...tracks.values()].map(a=>[a,a.volume]));
      const start=clock(); active=next;
      const step=()=>{
        const p=clamp((clock()-start)/duration);
        for(const [a,v] of from) a.volume=clamp(v+((a===next?volume:0)-v)*p);
        if(p===1){
          for(const a of tracks.values()) if(a!==next && (!pending || a!==pending.audio))pause(a);
          clear(timer);timer=null;
        }
      };
      timer=interval(step,30);step();
    }
    function setVolume(v){volume=clamp(v);if(timer===null&&active)active.volume=volume}
    function stop(){
      generation++;pending=null;
      if(timer!==null){clear(timer);timer=null}
      for(const a of tracks.values())pause(a);
      active=null;onStatus("꺼짐");
    }
    function unlock(){unlocked=true}
    async function play(mood){
      if(!unlocked){onStatus("재생 시작 버튼을 눌러주세요");return false}
      if(!moods.includes(mood))mood="calm";
      const next=get(mood);
      if(pending?.audio===next)return;
      if(next===active&&!next.paused&&!pending)return true;
      const id=++generation;
      pending={audio:next,id};
      // 이전 로딩 요청은 새 요청으로 교체합니다.
      for(const a of tracks.values()) if(a!==active&&a!==next&&a.volume===0)pause(a);
      try{
        await next.play();
        if(id!==generation){if(next!==active&&pending?.audio!==next)pause(next);return false}
        pending=null;fade(next);onStatus("재생 중");return true;
      }catch{
        if(id!==generation)return false;
        pending=null;if(next!==active)pause(next);
        onStatus("재생 실패 · 재생 시작을 다시 눌러주세요");return false;
      }
    }
    return {play,stop,unlock,setVolume,isUnlocked:()=>unlocked};
  }
  if(typeof module!=="undefined"&&module.exports)module.exports={createBgm};
  else root.CinemaBgm={createBgm};
})(typeof globalThis==="undefined"?this:globalThis);
