// Shared deterministic allocator. The server stores the resulting directory in the private account store.
export function prefix36(m){
 const g=m.g==='M'||m.g==='F'?m.g:'U';
 return (m.guest?(g==='M'?'KH':'KM'):'TV')+'-'+g
}
export function assign36(members,previous=[],legacy=new Map()){
 const rows=previous.map(row=>({...row})),used=new Set([...rows.map(x=>x.name),...legacy.values()]);
 const names=new Map(rows.filter(x=>!x.retired).map(x=>[x.id,x]));
 const counters=new Map();
 for(const m of members){
  const id=String(m.id),prefix=prefix36(m),prior=names.get(id);
  if(prior?.name.startsWith(prefix))continue;
  if(prior)prior.retired=true;
  let name=legacy.get(id);
  if(!name||!name.startsWith(prefix)||!/^TV-M(?:0[1-9]|[1-9][0-9]{1,2})$/.test(name)||rows.some(r=>r.name===name)){
   let n=counters.get(prefix)||0;
   do{name=prefix+String(++n).padStart(2,'0')}while(used.has(name));
   counters.set(prefix,n)
  }
  const row={id,name};rows.push(row);names.set(id,row);used.add(name)
 }
 return rows
}
