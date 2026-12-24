/* ---------- A voice, live ----------
   With no server, the shop's own page answers the phone that scanned the code: the voice goes straight from this
   browser to that phone and is stored nowhere. It works while this page stays open.
   PeerJS's free public service only introduces the two devices to each other. */
const LIVE=(()=>{
 const L={id:"",heard:0,state:"off",on(){},pack(){}};let peer=null,again=0,busy=false;
 const set=(s,h)=>{L.state=s;if(h)L.heard+=h;L.on()};
 L.open=()=>{if(!L.id)L.id=[...crypto.getRandomValues(new Uint8Array(8))].map(v=>"23456789ABCDEFGHJKLMNPQRSTUVWXYZ"[v%32]).join("");if(busy||peer&&!peer.destroyed)return;busy=true;if(typeof Peer=="undefined"){set("failed");return}
  clearTimeout(again);const p=peer=new Peer("fiftywash-"+L.id,self.PEER_TEST);busy=false;L.state="opening";setTimeout(L.on);
  p.on("open",()=>set("ready"));p.on("connection",c=>{c.on("open",()=>c.send(L.pack()));c.on("data",m=>{if(m=="played")set("ready",1)})});
  p.on("disconnected",()=>{if(!p.destroyed){if(L.state!="failed")set("opening");again=setTimeout(()=>{if(!p.destroyed&&p.disconnected)p.reconnect()},1500)}});
  p.on("error",e=>{if(e.type=="network"||e.type=="server-error"||e.type=="socket-error"||e.type=="socket-closed")set("failed");else if(e.type=="unavailable-id"){p.destroy();again=setTimeout(L.open,4000)}else if(e.type=="browser-incompatible")set("failed")})};
 L.retry=()=>{peer?.destroy();peer=null;busy=false;L.open()};
 return L})();
