/* ---------- The second road for a live voice ----------
   Some networks stop two devices from talking to each other directly. Then the voice takes this road: public message
   services made for testing pass it on. Anyone can listen to those services, so the voice is locked first. The key is
   made from the code on the shirt, and the code is never sent. */
const RELAY=(()=>{
 const ROADS=self.RELAY_TEST||["wss://broker.emqx.io:8084/mqtt","wss://broker.hivemq.com:8884/mqtt","wss://mqtt.eclipseprojects.io/mqtt","wss://public.cloud.shiftr.io","wss://test.mosquitto.org:8081"],PART=48000,LOGIN=u=>/shiftr/.test(u)?{username:"public",password:"public"}:{},te=new TextEncoder();
 const hash=t=>crypto.subtle.digest("SHA-256",te.encode(t)),hex=b=>[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,"0")).join("");
 const ready=async id=>({topic:"fiftywash/"+hex(await hash("place "+id)).slice(0,32),key:await crypto.subtle.importKey("raw",await hash("lock "+id),"AES-GCM",false,["encrypt","decrypt"])});
 const link=url=>mqtt.connect(url,{...LOGIN(url),clientId:"fw-"+hex(crypto.getRandomValues(new Uint8Array(8))),clean:true,connectTimeout:12000,reconnectPeriod:4000,keepalive:30});
 async function lock(key,m){const{a,...rest}=m,h=te.encode(JSON.stringify(rest)),b=new Uint8Array(4+h.length+a.byteLength),iv=crypto.getRandomValues(new Uint8Array(12));new DataView(b.buffer).setUint32(0,h.length);b.set(h,4);b.set(new Uint8Array(a),4+h.length);const e=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},key,b)),o=new Uint8Array(12+e.length);o.set(iv);o.set(e,12);return o}
 async function open(key,o){const b=new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:o.slice(0,12)},key,o.slice(12))),n=new DataView(b.buffer).getUint32(0);return{...JSON.parse(new TextDecoder().decode(b.slice(4,4+n))),a:b.slice(4+n).buffer}}
 return{ROADS,LOGIN,
  /* the shop's side: answers each phone that asks */
  async host(id,pack,on){if(typeof mqtt=="undefined"||!crypto.subtle)return;const{topic,key}=await ready(id),seen=new Set(),heard=new Set(),up=new Set();
   for(const u of ROADS){const c=link(u);c.on("connect",()=>c.subscribe([topic+"/ask",topic+"/heard"],{qos:1},()=>{up.add(u);on(up.size,0)}));c.on("close",()=>{if(up.delete(u))on(up.size,0)});c.on("error",()=>{});
    c.on("message",async(t,m)=>{const who=new TextDecoder().decode(m);if(!/^[0-9a-f]{16}$/.test(who))return;if(t.endsWith("/heard")){if(!heard.has(who)){heard.add(who);on(up.size,1)}return}
     if(seen.has(u+who)||seen.size>600)return;seen.add(u+who);const b=await lock(key,pack()),n=Math.ceil(b.length/PART);for(let i=0;i<n;i++){const p=b.subarray(i*PART,(i+1)*PART),o=new Uint8Array(4+p.length);new DataView(o.buffer).setUint16(0,i);new DataView(o.buffer).setUint16(2,n);o.set(p,4);c.publish(`${topic}/to/${who}`,o,{qos:1})}})}},
  /* the phone's side: asks, and takes the first full answer */
  async ask(id,got){if(typeof mqtt=="undefined"||!crypto.subtle)return{heard(){},end(){}};const{topic,key}=await ready(id),me=hex(crypto.getRandomValues(new Uint8Array(8))),L=[];let done=false,best=null;const end=()=>{for(const c of L)if(c!=best)c.end(true)};
   for(const u of ROADS){const c=link(u),part=[];let left=-1;L.push(c);c.on("error",()=>{});c.on("connect",()=>c.subscribe(`${topic}/to/${me}`,{qos:1},()=>{if(!done)c.publish(topic+"/ask",me,{qos:1})}));
    c.on("message",async(t,m)=>{if(done)return;const v=new DataView(m.buffer,m.byteOffset,m.byteLength),i=v.getUint16(0),n=v.getUint16(2);if(n>40||i>=n)return;if(left<0)left=n;if(!part[i]){part[i]=new Uint8Array(m.subarray(4));left--}if(left)return;const o=new Uint8Array(part.reduce((a,p)=>a+p.length,0));let k=0;for(const p of part){o.set(p,k);k+=p.length}try{const r=await open(key,o);if(done)return;done=true;best=c;end();got(r)}catch{}})}
   return{heard(){best?.publish(topic+"/heard",me,{qos:1})},end(){done=true;end()}}}}})();
