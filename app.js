const S=[
{id:'flower',img:'images/flower.jpg',e:'🌼',n:'花園尋蜜',x:14,y:87,hint:'找一朵黃色或紫色的小花',obj:'花朵'},
{id:'goat',img:'images/duck.jpg',e:'🦆',n:'水域生態區',x:33,y:48,hint:'找嘴巴扁扁、愛在水邊走動的動物',obj:'鴨子'},
{id:'cow',img:'images/cow.jpg',e:'🐄',n:'乳牛生態區',x:54,y:55,hint:'找黑白花紋、會產牛奶的動物',obj:'乳牛'},
{id:'sheep',img:'images/sheep.jpg',e:'🐑',n:'綿羊生態區',x:70,y:50,hint:'找一群白色毛茸茸、愛吃草的動物',obj:'羊'},
{id:'bf',img:'images/butterfly.jpg',e:'🦋',n:'蝴蝶生態區',x:81,y:46,hint:'找一隻在花叢間飛舞的小昆蟲',obj:'蝴蝶'}
];
let done=[]; try{done=JSON.parse(localStorage.getItem('bf-done')||'[]')}catch(e){}
const $=id=>document.getElementById(id);
function save(){try{localStorage.setItem('bf-done',JSON.stringify(done))}catch(e){}}
function toast(t){const e=$('toast');e.textContent=t;e.style.display='block';setTimeout(()=>e.style.display='none',1800)}
function render(){
 const m=$('map');m.querySelectorAll('.st,.me').forEach(e=>e.remove());
 const rd=S.map((s,i)=>(i?'L':'M')+s.x+' '+(s.y*VH/100).toFixed(1)).join(' ');['route','routebg'].forEach(i=>{const e=$(i);if(e)e.setAttribute('d',rd)});
 S.forEach(s=>{const b=document.createElement('button');b.className='st'+(done.includes(s.id)?' done':'');
  b.style.left=px(s.x)+'%';b.style.top=py(s.y)+'%';
  b.innerHTML='<div class="ph">'+(done.includes(s.id)?'✅':s.e)+'</div>'+(done.includes(s.id)?'<span class="tag">'+s.n+'</span>':'');
  b.onclick=()=>open(s);m.appendChild(b)});
 const nx=S.find(s=>!done.includes(s.id));
 if(nx){m.querySelectorAll('.st')[S.indexOf(nx)].classList.add('next');const f=document.createElement('div');f.className='me';f.textContent='🦋';f.style.left=(px(nx.x)+4)+'%';f.style.top=(py(nx.y)-12)+'%';m.appendChild(f)}
 {const wr=m.parentNode;if(nx&&wr.classList.contains('mapwrap'))wr.scrollLeft=px(nx.x)/100*m.offsetWidth-wr.clientWidth/2}
 $('nc').textContent=done.length;$('pb').style.width=done.length/S.length*100+'%';
 $('v-rec').innerHTML='<div class="rec"><b>🦋 蝶蝶探索者</b><br><small>已完成探索站</small><div style="font-size:30px;font-weight:700;color:var(--grn)">'+done.length+' / '+S.length+'</div><div class="bar"><i style="width:'+done.length/S.length*100+'%"></i></div>目前收集花蜜：<b style="color:var(--acc)">'+done.length+' 滴</b></div><div class="rec"><b>探索站收藏</b><div class="grid">'+S.map(s=>'<div class="'+(done.includes(s.id)?'d':'')+'"><b>'+s.e+'</b>'+s.n+'<br>'+(done.includes(s.id)?'完成':'未完成')+'</div>').join('')+'</div></div>'+(done.length==S.length?'<div class="rec" style="text-align:center"><div style="font-size:42px">🎉</div><b>尋蜜冒險完成！</b><br><small>你收集了 '+done.length+' 滴花蜜，認識了 4 種牧場生物。</small></div>':'')+'<button class="sec" onclick="resetAll()">重新開始</button>';
}
function resetAll(){done=[];seen={};save();saveSeen();render();renderKB();show('map')}
function show(v){$('v-map').style.display=v=='map'?'':'none';$('v-rec').style.display=v=='rec'?'':'none';$('v-kb').style.display=v=='kb'?'':'none';$('n1').className=v=='map'?'on':'';$('n2').className=v=='rec'?'on':'';$('n3').className=v=='kb'?'on':''}
$('n1').onclick=()=>show('map');$('n2').onclick=()=>show('rec');$('n3').onclick=()=>show('kb');
let stream=null;
let loopOn=false,flm=null;
function closeSheet(){loopOn=false;$('sheet').classList.remove('on');if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}}
$('sheet').onclick=e=>{if(e.target.id=='sheet')closeSheet()};
function open(s){
 const p=$('panel');$('sheet').classList.add('on');
 if(done.includes(s.id)){p.innerHTML='<h2>'+s.e+' '+s.n+'</h2><p>'+(s.fact||KB[s.id][0].fact)+'</p><p>✅ 已獲得花蜜 ×1</p><button class="pri" id="again">🔁 再玩一次（換一題）</button><button class="sec" onclick="closeSheet()">關閉</button>';$('again').onclick=()=>info(s);return}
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
let seen={};try{seen=JSON.parse(localStorage.getItem('bf-seen')||'{}')}catch(e){}
function saveSeen(){try{localStorage.setItem('bf-seen',JSON.stringify(seen))}catch(e){}}
function nextQ(s){ // 從知識庫隨機抽一則（盡量不和上次重複），並記到「已解鎖」
 s.pool=KB[s.id];
 let i;do{i=Math.floor(Math.random()*s.pool.length)}while(s.pool.length>1&&i===s.last);
 s.last=i;Object.assign(s,s.pool[i]);
 const a=seen[s.id]||(seen[s.id]=[]);if(!a.includes(i)){a.push(i);saveSeen();renderKB()}
}
function renderKB(){
 let tot=0,got=0,h='';
 S.forEach(s=>{const items=KB[s.id],sn=seen[s.id]||[];tot+=items.length;got+=sn.length;
  h+='<div class="rec"><b>'+s.e+' '+s.n+'</b> <small>已解鎖 '+sn.length+' / '+items.length+'</small>'
   +items.map((it,i)=>sn.includes(i)?'<div class="kbi">'+it.fact+'</div>':'<div class="kbi lock">🔒 再去探索，說不定會解鎖這則小知識</div>').join('')+'</div>'});
 $('v-kb').innerHTML='<div class="rec"><b>📚 飛牛知識庫</b><br><small>探索時看到的小知識，會收集在這裡</small><div style="font-size:26px;font-weight:700;color:var(--grn)">'+got+' / '+tot+'</div><div class="bar"><i style="width:'+(tot?got/tot*100:0)+'%"></i></div></div>'+h;
}
function info(s){nextQ(s);
 if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}
 $('panel').innerHTML='<h2>✨ 辨識成功：'+s.obj+' '+s.e+'</h2><div class="hint"><div>'+s.fact+'</div></div><button class="pri" id="goTilt">🙂 歪頭答題，換取花蜜</button>';
 $('goTilt').onclick=()=>tilt(s);
}
const parts=[];
function spark(x,y,vx,vy,life,col,sz){parts.push({x,y,vx,vy,life,max:life,col,sz})}
function burst(x,y,n,cols,sp){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(.5+Math.random())*sp;spark(x,y,Math.cos(a)*v,Math.sin(a)*v-1,40+Math.random()*30,cols[i%cols.length],2+Math.random()*4)}}
function drawParts(ctx){ctx.save();ctx.globalCompositeOperation='lighter';
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.03;p.life--;if(p.life<=0){parts.splice(i,1);continue}
  ctx.globalAlpha=p.life/p.max;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,p.sz*(p.life/p.max)+.5,0,7);ctx.fill()}
 ctx.restore()}
function wing(ctx,ox,oy,sz,th,side,fl){ // 翅膀：side=1 右翼、-1 左翼；fl 控制拍動
 ctx.save();ctx.translate(ox,oy);ctx.rotate(th);ctx.scale(side*fl,1);
 const g=ctx.createLinearGradient(0,0,sz*1.2,0);g.addColorStop(0,'#ff8a2b');g.addColorStop(.6,'#ffc24a');g.addColorStop(1,'#ff6fa8');
 ctx.globalAlpha=.9;ctx.fillStyle=g;ctx.strokeStyle='#3a1f4a';ctx.lineWidth=Math.max(2,sz*.04);ctx.shadowColor='#ffd36b';ctx.shadowBlur=sz*.15;
 ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(sz*.3,-sz*1.05,sz*1.3,-sz*1.0,sz*1.15,-sz*.25);ctx.bezierCurveTo(sz*.9,sz*.05,sz*.4,sz*.05,0,0);ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(sz*.6,sz*.05,sz*1.05,sz*.45,sz*.72,sz*.85);ctx.bezierCurveTo(sz*.4,sz*1.0,sz*.1,sz*.5,0,0);ctx.fill();ctx.stroke();
 ctx.shadowBlur=0;ctx.fillStyle='rgba(255,255,255,.85)';
 [[.8,-.55,.07],[.95,-.3,.05],[.55,.45,.06],[.4,.7,.04]].forEach(d=>{ctx.beginPath();ctx.arc(sz*d[0],sz*d[1],sz*d[2],0,7);ctx.fill()});
 ctx.restore();
}
function fx(ctx,P,th,t){ // 蝴蝶化身特效：拍動的翅膀＋花冠＋發光觸角＋閃粉
 const base=P(10),A=P(234),B=P(454),fw=Math.hypot(A[0]-B[0],A[1]-B[1]);
 const L=A[0]<B[0]?A:B,R=A[0]<B[0]?B:A;
 const up=[Math.sin(th),-Math.cos(th)],sd=[Math.cos(th),Math.sin(th)];
 const fl=.45+.55*Math.abs(Math.sin(t/170)),sz=fw*.8;
 for(const [pt,side] of [[L,-1],[R,1]]){
  const o=[pt[0]+up[0]*fw*.1,pt[1]+up[1]*fw*.1];
  wing(ctx,o[0],o[1],sz,th,side,fl);
  if(Math.random()<.5){const tip=[o[0]+side*sd[0]*sz*fl+up[0]*sz*.5,o[1]+side*sd[1]*sz*fl+up[1]*sz*.5];
   spark(tip[0],tip[1],(Math.random()-.5)*.8,-Math.random()*.6,35,Math.random()<.5?'#ffe27a':'#ff9fd0',2+Math.random()*3)}
 }
 ctx.save();ctx.font=fw*.17+'px serif';ctx.textAlign='center';ctx.textBaseline='middle'; // 花冠
 for(let k=-3;k<=3;k++){const e=['🌸','🌼','🌷'][(k+3)%3],yo=fw*(.04-.012*k*k);
  ctx.save();ctx.translate(base[0]+sd[0]*k*fw*.15+up[0]*yo,base[1]+sd[1]*k*fw*.15+up[1]*yo);ctx.rotate(th);ctx.fillText(e,0,0);ctx.restore()}
 ctx.restore();
 ctx.save();ctx.strokeStyle=ctx.fillStyle='#ffe27a';ctx.lineWidth=fw*.03;ctx.lineCap='round';ctx.shadowColor='#ffd36b';ctx.shadowBlur=fw*.06; // 觸角
 for(const k of [-1,1]){const tp=[base[0]+up[0]*fw*.6+sd[0]*fw*.24*k,base[1]+up[1]*fw*.6+sd[1]*fw*.24*k];
  ctx.beginPath();ctx.moveTo(base[0]+up[0]*fw*.1,base[1]+up[1]*fw*.1);ctx.quadraticCurveTo(base[0]+up[0]*fw*.4+sd[0]*fw*.05*k,base[1]+up[1]*fw*.4+sd[1]*fw*.05*k,tp[0],tp[1]);ctx.stroke();
  ctx.beginPath();ctx.arc(tp[0],tp[1],fw*.045,0,7);ctx.fill()}
 ctx.restore();
 drawParts(ctx);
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
 let tl=0,dir=null,t0=0,last=-1,res=null,fin=0;loopOn=true;parts.length=0;
 const loop=()=>{if(!loopOn)return;requestAnimationFrame(loop);
  if(v.readyState<2||v.currentTime===last)return;last=v.currentTime;
  const n=performance.now(),W=c.width=v.videoWidth,H=c.height=v.videoHeight;ctx.clearRect(0,0,W,H);
  if(res&&n>fin){loopOn=false;pick(s,res);return}
  const r=flm.detectForVideo(v,n),lm=r.faceLandmarks&&r.faceLandmarks[0];
  if(!lm){if(!res)dir=null;$('tb').style.width='0';drawParts(ctx);return}
  const P=i=>[(1-lm[i].x)*W,lm[i].y*H],a=P(33),b=P(263),th=Math.atan2(a[1]-b[1],a[0]-b[0]);
  tl=tl*.7+th*180/Math.PI*.3; // 平滑；正值＝往右歪
  fx(ctx,P,th,n);
  if(res)return;
  const d=tl>TILT_DEG?'R':tl<-TILT_DEG?'L':null;
  $('oL').classList.toggle('on',d=='L');$('oR').classList.toggle('on',d=='R');
  if(d!==dir){dir=d;t0=n}
  const p=d?Math.min((n-t0)/HOLD_MS,1):0;$('tb').style.width=p*100+'%';
  if(d&&p>=1){res=d;fin=n+1000;const ok=d==s.a;
   $('o'+d).classList.add(ok?'ok':'no');
   const np=P(1);burst(np[0],np[1],ok?60:14,ok?['#ffe27a','#ff9fd0','#ff8a2b','#fff']:['#9fb3c8','#cfd8e3'],ok?3.2:1.5)}
 };loop();
}
function pick(s,d){
 loopOn=false;if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}
 if(d==s.a){
  const first=!done.includes(s.id);
  if(first){done.push(s.id);save();render()}
  $('panel').innerHTML='<div style="text-align:center;padding:20px 0"><div style="font-size:60px">🦋💧</div><h2>'+(first?'答對了！獲得花蜜 ×1':'答對了！你好厲害')+'</h2><small>已完成 '+done.length+' / '+S.length+' 個探索站</small></div><button class="pri" id="again">🔁 再玩一次（換一題）</button><button class="sec" onclick="closeSheet()">繼續探索</button>';
  $('again').onclick=()=>info(s);
 }else{
  $('panel').innerHTML='<div style="text-align:center;padding:20px 0"><div style="font-size:50px">🤔</div><h2>再想想看～</h2></div><button class="pri" id="rt">再試一次</button><button class="sec" id="nq">換一題</button>';
  $('rt').onclick=()=>tilt(s);$('nq').onclick=()=>info(s);
 }
}
// ===== 乳牛形狀的地圖：輪廓取自飛牛牧場官方導覽圖（趴著的乳牛，頭在右邊）=====
const VH=51.79,PADX=3,PADY=2,VBW=100+2*PADX,VBH=VH+2*PADY; // 四周留白，避免輪廓被邊框切掉
const px=x=>(PADX+x)/VBW*100,py=y=>(PADY+y*VH/100)/VBH*100; // 探索點座標(佔牛輪廓寬高的%) → 地圖框的% // 地圖寬 100、高 VH；探索點 x、y 是佔地圖寬高的百分比
const COWD='M99.8 15.6 L98.9 14.2 L96.3 11.3 L96.0 10.0 L96.0 8.1 L95.5 6.6 L94.2 5.1 L91.7 3.5 L90.8 0.8 L89.8 0.0 L88.9 0.0 L88.2 0.4 L87.3 2.4 L87.0 2.8 L83.8 2.8 L81.8 3.9 L81.1 3.8 L80.2 3.2 L78.1 1.3 L76.9 1.2 L76.3 1.5 L75.7 2.4 L75.6 6.3 L74.9 7.0 L66.3 7.0 L59.0 9.2 L49.9 11.3 L44.6 11.0 L36.0 9.3 L33.2 9.2 L31.2 9.5 L28.6 10.6 L26.7 11.9 L24.6 13.0 L17.0 16.2 L14.7 17.6 L13.0 19.4 L11.7 20.0 L6.6 23.4 L4.8 25.0 L1.2 30.2 L0.3 33.0 L0.0 35.8 L0.1 39.0 L1.3 45.0 L2.1 47.1 L3.7 49.3 L5.0 50.4 L7.8 51.7 L52.1 51.7 L56.1 49.9 L61.1 46.9 L62.2 46.6 L64.5 47.7 L64.8 48.1 L64.6 48.8 L63.2 50.5 L63.1 51.3 L63.6 51.7 L71.2 51.7 L76.7 50.2 L83.9 48.9 L85.8 48.0 L86.6 47.2 L87.2 45.4 L87.3 43.5 L87.1 42.5 L86.4 41.5 L82.9 40.0 L82.3 39.4 L82.3 38.7 L83.1 37.6 L82.8 36.3 L83.1 33.8 L83.7 32.1 L83.5 30.0 L84.6 28.9 L85.2 27.9 L86.3 27.1 L87.5 25.6 L89.2 24.3 L91.0 23.6 L93.5 23.4 L95.4 22.7 L97.5 22.7 L98.5 22.3 L99.3 21.4 L99.8 20.0Z';
function rnd(seed){return()=>(seed=(seed*16807)%2147483647)/2147483647}
function blob(cx,cy,r,rd){ // 隨機的不規則黑斑
 const n=7,p=[];for(let i=0;i<n;i++){const an=i/n*6.283,rr=r*(.6+rd()*.8);p.push([cx+Math.cos(an)*rr*1.35,cy+Math.sin(an)*rr])}
 const mid=(u,v)=>[(u[0]+v[0])/2,(u[1]+v[1])/2],f=q=>q[0].toFixed(1)+' '+q[1].toFixed(1);
 let d='M'+f(mid(p[0],p[1]));for(let i=1;i<=n;i++){const c=p[i%n],e=mid(p[i%n],p[(i+1)%n]);d+=' Q'+f(c)+' '+f(e)}
 return '<path d="'+d+'Z" fill="#33302e" opacity=".93"/>';
}
function buildCow(){ // 一般乳牛配色：白底黑斑
 const r=rnd(11);let t='';
 for(const [x,y,s] of [[22,16,6],[40,13,7],[62,15,6],[78,17,5],[14,34,6],[34,30,7],[55,32,8],[72,35,6],[24,45,5],[47,44,5],[66,45,5],[88,36,4],[12,22,4]])t+=blob(x,y*VH/50,s,r);
 let sc='';const q=rnd(5);
 for(let i=0;i<80;i++)sc+='<circle cx="'+(q()*100).toFixed(1)+'" cy="'+(q()*VH).toFixed(1)+'" r="'+(.3+q()*.35).toFixed(2)+'" fill="'+['#fff','#ffd1e1','#fff3a8','#fff'][i%4]+'" opacity=".9"/>';
 const tree=(x,y,k)=>'<ellipse cx="'+x+'" cy="'+(y+3*k)+'" rx="'+2.4*k+'" ry="'+.7*k+'" fill="#000" opacity=".13"/><rect x="'+(x-.4*k)+'" y="'+y+'" width="'+.8*k+'" height="'+3*k+'" fill="#8a5a2b"/><circle cx="'+x+'" cy="'+(y-.6*k)+'" r="'+2.2*k+'" fill="#4f9a3a"/><circle cx="'+(x-1.3*k)+'" cy="'+(y+.4*k)+'" r="'+1.5*k+'" fill="#5fae45"/><circle cx="'+(x+1.4*k)+'" cy="'+(y+.3*k)+'" r="'+1.6*k+'" fill="#58a640"/>';
 sc+=tree(6,8,1.3)+tree(15,5,1)+tree(26,9,1.1)+tree(48,4,.9)+tree(96,48,1.2)+tree(88,50,.9);
 sc+='<ellipse cx="50" cy="'+(VH*.985)+'" rx="46" ry="2.4" fill="#000" opacity=".16"/>';
 return '<svg viewBox="'+(-PADX)+' '+(-PADY)+' '+VBW+' '+VBH+'" id="cowsvg">'+sc+'<defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ece5cf"/></linearGradient><clipPath id="cl"><path d="'+COWD+'"/></clipPath></defs>'
 +'<path d="'+COWD+'" fill="url(#cg)" stroke="#2b2b2b" stroke-width="1.2" stroke-linejoin="round"/>'
 +'<g clip-path="url(#cl)">'+t+'</g>'
 +'<circle cx="93" cy="'+(VH*.215)+'" r="1" fill="#222"/><circle cx="93.3" cy="'+(VH*.2)+'" r=".35" fill="#fff"/>' // 牛的眼睛
 +'<path id="routebg" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>'
 +'<path id="route" fill="none" stroke="#e9892b" stroke-width="1.3" stroke-dasharray="2.5 2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}
$('map').querySelector('svg').outerHTML=buildCow();
(function(){const mp=$('map'),w=document.createElement('div');w.className='mapwrap';mp.parentNode.insertBefore(w,mp);w.appendChild(mp);
 const sm=$('v-map').querySelector('small');if(sm)sm.textContent+=' 地圖可左右滑動。'})();
// 想調整探索點位置：網址後面加 ?edit，點地圖空白處會顯示該點的 x、y
if(/edit/.test(location.search))$('map').addEventListener('click',e=>{const r=$('map').getBoundingClientRect();toast('x:'+Math.round((e.clientX-r.left)/r.width*VBW-PADX)+'  y:'+Math.round(((e.clientY-r.top)/r.height*VBH-PADY)*100/VH))});

renderKB();
render();
