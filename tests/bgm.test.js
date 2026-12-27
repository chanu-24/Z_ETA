const assert=require("node:assert/strict");
const {createBgm}=require("../bgm.js");
(async()=>{
  const tracks=new Map();let time=0,callback=null,status="";
  const player=createBgm({
    url:m=>m,
    makeAudio:m=>{const a={volume:0,paused:true,loop:false,preload:"",play(){this.paused=false;return Promise.resolve()},pause(){this.paused=true}};tracks.set(m,a);return a},
    clock:()=>time,interval:cb=>{callback=cb;return 1},clear:()=>{callback=null},onStatus:s=>status=s
  });
  const tick=(ms)=>{time+=ms;callback?.()};
  assert.equal(await player.play("romance"),false);
  assert.match(status,/재생 시작/);
  player.unlock();player.setVolume(.4);
  await player.play("romance");tick(1200);assert.equal(tracks.get("romance").volume,.4);
  assert.equal(tracks.get("romance").loop,true);
  await player.play("sadness");tick(600);
  assert.equal(tracks.get("romance").volume,.2);assert.equal(tracks.get("sadness").volume,.2);
  tick(600);assert.equal(tracks.get("romance").paused,true);assert.equal(tracks.get("sadness").volume,.4);
  player.setVolume(.1);assert.equal(tracks.get("sadness").volume,.1);
  await player.play("anger");tick(400);await player.play("tension");tick(1200);
  assert.equal(tracks.get("anger").paused,true);assert.equal(tracks.get("sadness").paused,true);
  assert.equal(tracks.get("tension").volume,.1);
  player.stop();assert.equal(tracks.get("tension").paused,true);assert.equal(tracks.get("tension").volume,0);
  console.log("BGM tests passed: gesture gate, loop, crossfade, volume, rapid switching, stop");
})().catch(e=>{console.error(e);process.exit(1)});
