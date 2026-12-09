const S=[
{id:'flower',img:'images/flower.jpg',e:'🌼',n:'花園尋蜜',x:24,y:86,hint:'找一朵黃色或紫色的小花',obj:'花朵',fact:'蝴蝶用細長的口器（像吸管）吸取花蜜，同時幫花朵傳遞花粉。',q:'蝴蝶用什麼吸食花蜜？',L:'牙齒',R:'口器',a:'R'},
{id:'sheep',img:'images/sheep.jpg',e:'🐑',n:'羊牧場',x:72,y:66,hint:'找一群白色毛茸茸、愛吃草的動物',obj:'羊',fact:'羊喜歡群居，會反芻：先吃進草，休息時再回嚼。',q:'羊有什麼習性？',L:'群居、會反芻',R:'只吃肉',a:'L'},
{id:'goat',img:'images/duck.jpg',e:'🦆',n:'鴨子探索',x:28,y:46,hint:'找嘴巴扁扁、愛在水邊走動的動物',obj:'鴨子',fact:'鴨子的腳有蹼，很會游泳；羽毛上有防水的油脂，下水也不會濕透。',q:'鴨子的腳有什麼特色？',L:'有蹼，適合游泳',R:'有厚厚的蹄',a:'L'},
{id:'cow',img:'images/cow.jpg',e:'🐄',n:'乳牛牧場',x:74,y:28,hint:'找黑白花紋、會產牛奶的動物',obj:'乳牛',fact:'乳牛也會反芻，一天要吃很多草料才能產出牛奶。',q:'乳牛提供我們什麼？',L:'牛奶',R:'羊毛',a:'L'},
{id:'bf',img:'images/butterfly.jpg',e:'🦋',n:'蝴蝶生態',x:46,y:10,hint:'找一隻在花叢間飛舞的小昆蟲',obj:'蝴蝶',fact:'蝴蝶一生經歷：卵 → 幼蟲 → 蛹 → 成蟲，稱為完全變態。',q:'蝴蝶的生命週期不包含哪一階段？',L:'蛹',R:'種子',a:'R'}
];
let done=[]; try{done=JSON.parse(localStorage.getItem('bf-done')||'[]')}catch(e){}
const $=id=>document.getElementById(id);
function save(){try{localStorage.setItem('bf-done',JSON.stringify(done))}catch(e){}}
function toast(t){const e=$('toast');e.textContent=t;e.style.display='block';setTimeout(()=>e.style.display='none',1800)}
function render(){
 const m=$('map');m.querySelectorAll('.st,.me').forEach(e=>e.remove());
 S.forEach(s=>{const b=document.createElement('button');b.className='st'+(done.includes(s.id)?' done':'');
  b.style.left=s.x+'%';b.style.top=s.y+'%';
  b.innerHTML='<div class="ph">'+(done.includes(s.id)?'✅':'📷')+'</div><span class="tag">'+(done.includes(s.id)?s.n:'？ 照片提示')+'</span>';
  b.onclick=()=>open(s);m.appendChild(b)});
 const nx=S.find(s=>!done.includes(s.id));
 if(nx){const f=document.createElement('div');f.className='me';f.textContent='🦋';f.style.left=(nx.x+8)+'%';f.style.top=(nx.y-9)+'%';m.appendChild(f)}
 $('nc').textContent=done.length;$('pb').style.width=done.length/S.length*100+'%';
 $('v-rec').innerHTML='<div class="rec"><b>🦋 蝶蝶探索者</b><br><small>已完成探索站</small><div style="font-size:30px;font-weight:700;color:var(--grn)">'+done.length+' / '+S.length+'</div><div class="bar"><i style="width:'+done.length/S.length*100+'%"></i></div>目前收集花蜜：<b style="color:var(--acc)">'+done.length+' 滴</b></div><div class="rec"><b>探索站收藏</b><div class="grid">'+S.map(s=>'<div class="'+(done.includes(s.id)?'d':'')+'"><b>'+s.e+'</b>'+s.n+'<br>'+(done.includes(s.id)?'完成':'未完成')+'</div>').join('')+'</div></div>'+(done.length==S.length?'<div class="rec" style="text-align:center"><div style="font-size:42px">🎉</div><b>尋蜜冒險完成！</b><br><small>你收集了 '+done.length+' 滴花蜜，認識了 4 種牧場生物。</small></div>':'')+'<button class="sec" onclick="resetAll()">重新開始</button>';
}
function resetAll(){done=[];save();render();show('map')}
function show(v){$('v-map').style.display=v=='map'?'':'none';$('v-rec').style.display=v=='rec'?'':'none';$('n1').className=v=='map'?'on':'';$('n2').className=v=='rec'?'on':''}
$('n1').onclick=()=>show('map');$('n2').onclick=()=>show('rec');
let stream=null;
let loopOn=false,flm=null;
function closeSheet(){loopOn=false;$('sheet').classList.remove('on');if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}}
$('sheet').onclick=e=>{if(e.target.id=='sheet')closeSheet()};
function open(s){
 const p=$('panel');$('sheet').classList.add('on');
 if(done.includes(s.id)){p.innerHTML='<h2>'+s.e+' '+s.n+'</h2><p>'+s.fact+'</p><p>✅ 已獲得花蜜 ×1</p><button class="sec" onclick="closeSheet()">關閉</button>';return}
 p.innerHTML='<h2>探索點提示</h2><div class="hint"><b>'+s.e+'</b><div><b style="font-size:16px">'+s.hint+'</b><br><small>到達現場後再開啟相機</small></div></div><button class="pri" id="go">📍 我到達了，開啟相機</button><button class="sec" onclick="closeSheet()">先去別處看看</button>';
 $('go').onclick=()=>cam(s);
}
const USE_REAL_CAMERA=false; // true＝掃描時改用真實相機；false＝用 images/ 裡的示範照片
async function cam(s){
 const p=$('panel');
 p.innerHTML='<h2>掃描「'+s.obj+'」</h2><div class="cam" id="cam" style="background:url('+s.img+') center/cover"><div class="frame"></div><div class="scan" id="scan"></div><div class="msg" id="msg">將'+s.obj+'放進框內</div></div><button class="pri" id="sc">🔍 開始辨識</button><button class="sec" onclick="closeSheet()">取消</button><small>※ 原型：按鈕模擬 AI 辨識結果，正式版需串接影像辨識模型。</small>';
 if(USE_REAL_CAMERA)try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});const v=document.createElement('video');v.autoplay=true;v.playsInline=true;v.muted=true;v.srcObject=stream;$('cam').prepend(v)}catch(e){$('msg').textContent='（無法開啟相機，以示範畫面代替）'}
 $('sc').onclick=()=>{$('scan').style.display='block';$('sc').disabled=true;$('sc').textContent='辨識中…';setTimeout(()=>info(s),1600)}
}
const MP='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const TILT_DEG=14,HOLD_MS=1200; // 歪頭幾度算選擇、維持多久確認
function info(s){
 if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}
 $('panel').innerHTML='<h2>✨ 辨識成功：'+s.obj+' '+s.e+'</h2><div class="hint"><div>'+s.fact+'</div></div><button class="pri" id="goTilt">🙂 歪頭答題，換取花蜜</button>';
 $('goTilt').onclick=()=>tilt(s);
}
function fx(ctx,base,fw,th){ // 蝴蝶化身特效：觸角＋蝴蝶
 const up=[Math.sin(th),-Math.cos(th)],sd=[Math.cos(th),Math.sin(th)];
 ctx.strokeStyle=ctx.fillStyle='#ffe27a';ctx.lineWidth=fw*.03;ctx.lineCap='round';
 for(const k of [-1,1]){const t=[base[0]+up[0]*fw*.55+sd[0]*fw*.22*k,base[1]+up[1]*fw*.55+sd[1]*fw*.22*k];
  ctx.beginPath();ctx.moveTo(base[0],base[1]);ctx.lineTo(t[0],t[1]);ctx.stroke();ctx.beginPath();ctx.arc(t[0],t[1],fw*.04,0,7);ctx.fill()}
 ctx.save();ctx.translate(base[0]+up[0]*fw*.35,base[1]+up[1]*fw*.35);ctx.rotate(th);
 ctx.font=fw*.45+'px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('🦋',0,0);ctx.restore();
}
async function tilt(s){
 $('panel').innerHTML='<h2>歪頭答題</h2><div class="tcam"><video id="tv" playsinline muted></video><canvas id="tcv"></canvas><div class="tq">'+s.q+'</div><div class="topt L" id="oL">⬅ '+s.L+'</div><div class="topt R" id="oR">'+s.R+' ➡</div><div class="tbar" id="tb"></div></div><p id="tm"><small>載入臉部偵測中…</small></p><button class="sec" onclick="closeSheet()">取消</button>';
 $('oL').onclick=()=>pick(s,'L');$('oR').onclick=()=>pick(s,'R'); // 點選也可作答（備援）
 const v=$('tv'),c=$('tcv'),ctx=c.getContext('2d');
 try{
  stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:640,height:480}});
  if(!$('tv'))return stream.getTracks().forEach(t=>t.stop());
  v.srcObject=stream;await v.play();
  if(!flm){const m=await import(MP+'/vision_bundle.mjs');const fs=await m.FilesetResolver.forVisionTasks(MP+'/wasm');
   flm=await m.FaceLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'},runningMode:'VIDEO',numFaces:1})}
 }catch(e){if($('tm'))$('tm').innerHTML='<small>無法使用臉部偵測（'+e.message+'），請直接點選答案</small>';return}
 if(!$('tv'))return;
 $('tm').innerHTML='<small>向左或向右歪頭選答案，維持約 1 秒確認（也可直接點選）</small>';
 let tl=0,dir=null,t0=0,last=-1;loopOn=true;
 const loop=()=>{if(!loopOn)return;requestAnimationFrame(loop);
  if(v.readyState<2||v.currentTime===last)return;last=v.currentTime;
  const W=c.width=v.videoWidth,H=c.height=v.videoHeight;ctx.clearRect(0,0,W,H);
  const r=flm.detectForVideo(v,performance.now()),lm=r.faceLandmarks&&r.faceLandmarks[0];
  if(!lm){dir=null;$('tb').style.width='0';return}
  const P=i=>[(1-lm[i].x)*W,lm[i].y*H],a=P(33),b=P(263),th=Math.atan2(a[1]-b[1],a[0]-b[0]);
  tl=tl*.7+th*180/Math.PI*.3; // 平滑；正值＝往右歪
  fx(ctx,P(10),Math.hypot(P(454)[0]-P(234)[0],P(454)[1]-P(234)[1]),th);
  const d=tl>TILT_DEG?'R':tl<-TILT_DEG?'L':null;
  $('oL').classList.toggle('on',d=='L');$('oR').classList.toggle('on',d=='R');
  const n=performance.now();if(d!==dir){dir=d;t0=n}
  const p=d?Math.min((n-t0)/HOLD_MS,1):0;$('tb').style.width=p*100+'%';
  if(d&&p>=1){loopOn=false;pick(s,d)}
 };loop();
}
function pick(s,d){
 loopOn=false;if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}
 if(d==s.a){
  if(!done.includes(s.id)){done.push(s.id);save();render()}
  $('panel').innerHTML='<div style="text-align:center;padding:20px 0"><div style="font-size:60px">🦋💧</div><h2>答對了！獲得花蜜 ×1</h2><small>已完成 '+done.length+' / '+S.length+' 個探索站</small></div><button class="pri" onclick="closeSheet()">繼續探索</button>';
 }else{
  $('panel').innerHTML='<div style="text-align:center;padding:20px 0"><div style="font-size:50px">🤔</div><h2>再想想看～</h2></div><button class="pri" id="rt">再試一次</button>';
  $('rt').onclick=()=>tilt(s);
 }
}
render();
