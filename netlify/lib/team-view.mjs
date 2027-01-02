// Member view for the existing read-only screens. The full state and queues stay on the server.
const pick=(o,keys)=>Object.fromEntries(keys.split(' ').filter(k=>o?.[k]!==undefined).map(k=>[k,o[k]]));
export function teamView(s,f){
 return {
  state:{
   team:{name:s.team?.name||'5 A.M Pickleball Team'},
   members:(s.members||[]).map(m=>pick(m,'id name init g guest inactive alt aliases')),
   events:(s.events||[]).map(({own,trail60,refLog61,ops63,...e})=>e),
   news:(s.news||[]).map(n=>pick(n,'id title body pin imgs link ts date upd topic55 event55')),
   bets:(s.bets||[]).map(({own,...b})=>b),
   rc:s.rc,tmDef:s.tmDef,_rev:s._rev||0
  },
  fund:{...pick(f,'open balls rev courts bottlePrice legacyBottlePrice'),...(Array.isArray(f?.tx)?{tx:f.tx.map(({due45,...t})=>t)}:{})}
 }
}
