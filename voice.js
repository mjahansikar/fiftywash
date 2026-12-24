/* ---------- A voice on the shirt ----------
   Records up to 15 seconds or opens a sound file, trims the silence, and draws the loudness as a print.
   Nothing is uploaded: the sound lives in this tab only. */
const VO=(()=>{
 const MAX=15,SH={Bars:[34,1000,390],Ribbon:[70,1000,390],Ring:[80,1000,1000],Heart:[33,1000,930]};
 let AC=null,buf=null,wave=null,live=null,node=null,t0=0,rec=null,busy=false,iv=0,sample=true;
 const o={shape:"Bars",k:document.createElement("canvas"),onDraw(){},onNew(){},onState(){},say(){}};
 const ac=()=>{AC??=new(self.AudioContext||self.webkitAudioContext)();if(AC.state!="running")AC.resume();return AC};
 function levels(d,n){const r=[];for(let i=0;i<n;i++){const a=Math.floor(i*d.length/n),b=Math.floor((i+1)*d.length/n);let s=0;for(let j=a;j<b;j+=4)s+=d[j]*d[j];r.push(Math.sqrt(s/Math.max(1,(b-a)/4)))}const m=Math.max(...r,1e-6);return r.map(v=>Math.max(.05,(v/m)**.75))}
 /* cuts the silence at both ends, keeps 15 seconds, evens out the loudness */
 function tidy(b){const r=b.sampleRate,d=b.getChannelData(0),w=Math.floor(r*.05),L=[];for(let i=0;i+w<=d.length;i+=w){let s=0;for(let j=i;j<i+w;j++)s+=d[j]*d[j];L.push(Math.sqrt(s/w))}
  const top=Math.max(0,...L);if(top<.003)return null;let a=L.findIndex(v=>v>top*.08),z=L.length-1;while(z>a&&L[z]<=top*.08)z--;a=Math.max(0,a-2)*w;z=Math.min(d.length,(z+4)*w,a+MAX*r);
  const x=d.slice(a,z);let pk=0;for(const v of x)pk=Math.max(pk,Math.abs(v));const g=Math.min(12,.9/pk),f=Math.min(x.length/2,r*.02);for(let i=0;i<x.length;i++)x[i]*=g*Math.min(1,i/f,(x.length-i)/f);const q=ac().createBuffer(1,x.length,r);q.copyToChannel(x,0);return q}
 /* the sample: "Happy birthday" (public domain tune), hummed by a few sine waves */
 function hum(){const r=22050,N=[[67,.4],[67,.25],[69,.6],[67,.6],[72,.6],[71,1],[67,.4],[67,.25],[69,.6],[67,.6],[74,.6],[72,1.1]],d=new Float32Array(r*7.4);let t=.05;N.forEach(([m,l],k)=>{const f=440*2**((m-81)/12),a=[.45,.3,.7,.5,.95,.6,.35,.25,.6,.45,1,.8][k];for(let i=0;i<l*r;i++){const s=i/r,e=Math.min(1,s/.05)*Math.min(1,(l-s)/.12)*(1-.45*s/l)*a,p=6.2832*f*s+.05*Math.sin(s*34);d[Math.floor(t*r)+i]+=e*.3*(Math.sin(p)+.5*Math.sin(2*p)+.22*Math.sin(3*p))}t+=l});return{d,r}}
 /* pos 0..1 fills the part already heard; -1 draws all of it */
 o.draw=(col,pos=o.pos())=>{const[N,W,H]=SH[o.shape],k=o.k;if(k.width!=W||k.height!=H){k.width=W;k.height=H}const x=k.getContext("2d");x.clearRect(0,0,W,H);let v;wave??=hum().d;
  if(live){const m=Math.max(.02,...live),q=live.slice(-N);v=[...Array(N-q.length).fill(.05),...q.map(a=>Math.max(.05,(a/m)**.75))]}else v=levels(wave,N);
  const on=i=>x.globalAlpha=pos<0||i/N<=pos?1:.28,mx=W/2,my=H/2;x.fillStyle=x.strokeStyle=col;x.lineCap="round";
  if(o.shape=="Bars"){const s=W/N;v.forEach((q,i)=>{const h=Math.max(s*.55,q*H*.96);on(i);x.beginPath();x.roundRect(i*s+s*.2,my-h/2,s*.6,h,s*.3);x.fill()})}
  else if(o.shape=="Ribbon"){const P=v.map((q,i)=>[i*W/(N-1),Math.max(2,q*H*.48*Math.min(1,(i+1)/4,(N-i)/4))]),path=()=>{x.beginPath();x.moveTo(0,my);for(let i=1;i<N;i++){const[a,b]=P[i-1],[d,e]=P[i];x.quadraticCurveTo(a,my-b,(a+d)/2,my-(b+e)/2)}x.lineTo(W,my);for(let i=N-1;i>0;i--){const[a,b]=P[i],[d,e]=P[i-1];x.quadraticCurveTo(a,my+b*.8,(a+d)/2,my+(b+e)*.4)}x.closePath()};
   x.save();if(pos>=0){x.globalAlpha=.28;path();x.fill();x.beginPath();x.rect(0,0,W*pos,H);x.clip()}x.globalAlpha=1;path();x.fill();x.restore()}
  else if(o.shape=="Ring"){const R=H*.49,r=R*.5;x.lineWidth=r*.045;v.forEach((q,i)=>{const a=i/N*6.2832-1.5708,e=r+q*(R-r)*.96;on(i);x.beginPath();x.moveTo(mx+Math.cos(a)*r,my+Math.sin(a)*r);x.lineTo(mx+Math.cos(a)*e,my+Math.sin(a)*e);x.stroke()})}
  else{const S=W,s=S/N,h=S*.46;v.forEach((q,i)=>{const u=((i+.5)/N*2-1)*1.1,c=Math.max(0,1.21-u*u),A=Math.cbrt(u*u),g=.62+.38*q,up=(A*.72+Math.sqrt(c))*.62*g,dn=(Math.sqrt(c)-A*.72)*.86*g,a=my-up*h,b=my+Math.max(dn*h,-up*h+s);on(i);x.beginPath();x.roundRect(i*s+s*.18,a,s*.64,Math.max(s*.64,b-a),s*.32);x.fill()})}
  x.globalAlpha=1;return k};
 o.pos=()=>node?Math.min(1,(AC.currentTime-t0)/buf.duration):-1;
 o.state=()=>rec?"rec":node?"play":"";o.sample=()=>sample;o.secs=()=>buf?Math.max(1,Math.round(buf.duration)):7;
 /* how loud it is right now, so the cloth can move with it */
 o.loud=()=>{if(live?.length)return Math.min(1,live.at(-1)*9);if(!node)return 0;const i=Math.floor((AC.currentTime-t0)*buf.sampleRate);let s=0;for(let j=i;j<i+1000&&j<wave.length;j+=5)s+=wave[j]*wave[j];return Math.min(1,Math.sqrt(s/200)*3)};
 o.stop=()=>{if(rec){if(rec.state=="recording")rec.stop();return}if(!node)return;node.onended=null;try{node.stop()}catch{}node=null;clearInterval(iv);o.onState();o.onDraw()};
 o.play=()=>{if(rec)return;if(node)return o.stop();const c=ac();if(!buf){const h=hum();buf=c.createBuffer(1,h.d.length,h.r);buf.copyToChannel(h.d,0);wave=buf.getChannelData(0)}node=c.createBufferSource();node.buffer=buf;node.connect(c.destination);node.onended=o.stop;node.start();t0=c.currentTime;iv=setInterval(o.onDraw,60);o.onState()};
 o.load=async(blob,ok)=>{try{const b=tidy(await ac().decodeAudioData(await blob.arrayBuffer()));if(!b){o.say("That was silent. Hold the phone closer and try again.",1);return false}buf=b;wave=b.getChannelData(0);sample=false;o.onNew();o.say(ok)}catch{o.say("This sound could not be opened here. Try recording, or an MP3 or M4A file.",1);return false}finally{o.onState();o.onDraw()}};
 o.record=async()=>{if(rec)return o.stop();if(busy)return;o.stop();const c=ac();let s;busy=true;
  try{s=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){busy=false;return o.say(e.name=="NotFoundError"?"No microphone found. Use a voice note instead.":"The microphone is not open for this page. Allow it and press record again, or use a voice note.",1)}
  busy=false;const end=()=>s.getTracks().forEach(t=>t.stop());let r;try{r=new MediaRecorder(s)}catch{end();return o.say("This browser can't record. Use a voice note instead.",1)}
  const an=c.createAnalyser(),src=c.createMediaStreamSource(s),d=new Float32Array(1024),bits=[],t=performance.now();an.fftSize=1024;src.connect(an);live=[];rec=r;o.t=0;o.onState();
  iv=setInterval(()=>{o.t=Math.min(MAX,(performance.now()-t)/1000);an.getFloatTimeDomainData(d);let e=0;for(const v of d)e+=v*v;live.push(Math.sqrt(e/1024));o.onState();o.onDraw();if(o.t>=MAX&&r.state=="recording")r.stop()},70);
  r.ondataavailable=e=>bits.push(e.data);r.onstop=async()=>{clearInterval(iv);end();src.disconnect();rec=null;live=null;await o.load(new Blob(bits,{type:r.mimeType}),"The voice is on the shirt. Press play to hear it.")};r.start()};
 /* the sound as a small WAV file every phone can play: one channel, 16 kHz */
 o.wav=()=>{const src=wave??hum().d,r=buf?buf.sampleRate:22050,R=16000,k=r/R,n=Math.floor(src.length/k),b=new ArrayBuffer(44+2*n),v=new DataView(b),t=(p,x)=>{for(let i=0;i<4;i++)v.setUint8(p+i,x.charCodeAt(i))};t(0,"RIFF");v.setUint32(4,36+2*n,true);t(8,"WAVE");t(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,R,true);v.setUint32(28,2*R,true);v.setUint16(32,2,true);v.setUint16(34,16,true);t(36,"data");v.setUint32(40,2*n,true);
  for(let i=0;i<n;i++){const a=Math.floor(i*k),z=Math.max(a+1,Math.floor((i+1)*k));let s=0;for(let j=a;j<z;j++)s+=src[j]||0;v.setInt16(44+2*i,Math.max(-1,Math.min(1,s/(z-a)))*32767,true)}return b};
 /* only the picture of a sound, for the page a scan opens */
 o.picture=async b=>{const C=self.OfflineAudioContext||self.webkitOfflineAudioContext;wave=(await new C(1,1,22050).decodeAudioData(b)).getChannelData(0)};
 o.MAX=MAX;o.shapes=Object.keys(SH);return o})();
