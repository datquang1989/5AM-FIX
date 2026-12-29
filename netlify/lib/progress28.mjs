// Deterministic seat counts. A flexible player can occupy only one position per match.
export function progress28(type,rows,members){
 const n=rows.length,need=({don:2,doi:4,c12:3,mlp:8})[type];
 const team=type==='mlp',split=team||type==='c12';
 const [a,b]=team?[4,4]:[1,2];
 let left=0,right=0,usable=0;
 if(split)for(const r of rows){
  const m=members[r.memberId];
  const l=team?m?.g==='M'||m?.alt==='M':['solo','either'].includes(r.role);
  const t=team?m?.g==='F'||m?.alt==='F':['pair','either'].includes(r.role);
  if(l)left++;if(t)right++;if(l||t)usable++
 }
 const count=split?Math.floor(Math.min(usable/need,left/a,right/b)):Math.floor(n/need);
 const missing=split?Math.max(0,need-usable,Math.max(0,a-left)+Math.max(0,b-right)):Math.max(0,need-n);
 const parts=[];
 if(split&&left<a)parts.push((a-left)+(team?' nam':' người nhận bên đơn'));
 if(split&&right<b)parts.push((b-right)+(team?' nữ':' người nhận bên đôi'));
 return {n,need,count,missing,detail:parts.join(' và ')}
}
