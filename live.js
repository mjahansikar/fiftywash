/* ---------- A voice, live ----------
   With no server, the shop's own page answers the phone that scanned the code: the voice goes straight from this
   browser to that phone and is stored nowhere. It works while this page stays open.
   PeerJS's free public service only introduces the two devices to each other. Where a network blocks that,
   relay.js carries the voice, locked. */
const LIVE=(()=>{
 const L={id:"",heard:0,state:"off",on(){},pack(){}};let peer=null,again=0,busy=false,direct=false,roads=0,since=0,relay=false;
 const set=h=>{if(h)L.heard+=h;L.state=direct||roads?"ready":Date.now()-since>14000?"failed":"opening";L.on()};
 L.open=()=>{if(!L.id)L.id=[...crypto.getRandomValues(new Uint8Array(10))].map(v=>"23456789ABCDEFGHJKLMNPQRSTUVWXYZ"[v%32]).join("");if(busy||peer&&!peer.destroyed)return;busy=true;since=Date.now();L.state="opening";setTimeout(set,15000);
  if(!relay){relay=true;RELAY.host(L.id,()=>L.pack(),(n,h)=>{roads=n;set(h)}).catch(()=>{})}
  if(typeof Peer=="undefined")return;clearTimeout(again);const p=peer=new Peer("fiftywash-"+L.id,self.PEER_TEST);busy=false;
  p.on("open",()=>{direct=true;set()});p.on("connection",c=>{c.on("open",()=>c.send(L.pack()));c.on("data",m=>{if(m=="played")set(1)})});
  p.on("disconnected",()=>{if(!p.destroyed){direct=false;set();again=setTimeout(()=>{if(!p.destroyed&&p.disconnected)p.reconnect()},3000)}});
  p.on("error",e=>{if(e.type=="unavailable-id"){p.destroy();again=setTimeout(L.open,4000)}})};
 L.retry=()=>{peer?.destroy();peer=null;busy=direct=false;L.open();L.on()};
 return L})();
