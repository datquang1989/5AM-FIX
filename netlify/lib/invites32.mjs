// Pure rules shared with the isolated demo. Callers commit changes atomically with the Team revision.
export function invites32(s,q,ctx){
 const {day,now,price,uid,newMatchId}=ctx;
 const members=new Map(s.members.map(m=>[String(m.id),m]));
 s.bets??=[];
 const enabled=id=>{const m=members.get(id);return m&&!m.guest&&!m.inactive&&(!ctx.ready||ctx.ready.has(id))};
 const rooms=q.rooms32||[],same=(a,b)=>a.date===b.date&&a.session===b.session;
 const ids=r=>[...r.a,...r.b],find=id=>rooms.find(r=>r.id===id);
 const active=r=>r&&r.date>=day&&['pending','open'].includes(r.status)&&ids(r).every(enabled);
 const published=r=>active(r)&&r.status==='open'&&r.kind==='team';
 const readyPair=r=>r.b.length===2&&r.b.every(id=>r.yes.includes(id));
 const allowed=(r,id)=>r.kind!=='join'||r.b.includes(id)||readyPair(r);
 const waiting=r=>ids(r).filter(id=>allowed(r,id)&&!r.yes.includes(id));
 const reason=(id,r)=>{
  if(q.entries.some(x=>x.memberId===id&&same(x,r)&&x.status==='waiting'))return 'đang chờ Chủ kèo ghép';
  if(s.bets.some(b=>b.date===r.date&&b.challengeSession24===r.session&&[...b.a,...b.b].some(x=>String(x)===id)))return 'đã có kèo chính thức';
  const room=rooms.find(x=>x.kind!=='offer'&&(x.kind!=='join'||x.b.includes(id))&&x.id!==r.id&&same(x,r)&&active(x)&&x.yes.includes(id));
  return !room?'':room.status==='open'?'đã có đội tìm đối thủ':room.owner===id?'đã gửi lời mời trong buổi này':'đã xác nhận một lời mời khác'
 };
 const busy=(id,r)=>!!reason(id,r);
 const display=id=>members.get(id)?.name||'Thành viên';
 const conflict34=(me,players,r)=>{
  const conflicts=players.filter(id=>busy(id,r));
  return conflicts.length?conflicts.map(id=>id===me?'Bạn '+reason(id,r):display(id)+' đã bận').join('. ')+'. Chọn buổi khác hoặc xem Lời mời & kèo.':''
 };
 // A member sees only availability for the selected slot, never someone else's private booking.
 function slot34(me,r){
  const directory=[];
  for(const [id,m] of members){
   if(m.guest||id===me)continue;
   const status=m.inactive?'inactive':!enabled(id)?'unavailable':busy(id,r)?'busy':'ok';
   directory.push({id,name:m.name,g:m.g,alt:m.alt,status})
  }
  return {directory,self:reason(me,r),date:r.date,session:r.session}
 }
 function monitor34(){
  const rows=[];
  for(const r of rooms){
   if(r.date<day||!['pending','open'].includes(r.status))continue;
   const shared=r.shared34===true;
   rows.push({kind:r.kind,type:r.type,date:r.date,session:r.session,status:active(r)?r.status:'unavailable',
    ...(r.kind==='join'?{stage40:r.b.length===1?'seek':readyPair(r)?'opponents':'named'}:{}),total:r.kind==='join'?4:ids(r).length,confirmed:r.yes.length,...(shared?{sender:display(r.owner),waiting:waiting(r).map(display),names:ids(r).map(display)}:{})})
  }
  return {rows:rows.reverse()}
 }
 const fail=(error,status=409)=>({error,status});
 const sorted=(L,type)=>{
  if(type!=='mlp')return L;
  // Assign flexible players only after checking both remaining positions.
  const can=(id,g)=>[members.get(id)?.g,members.get(id)?.alt].includes(g);
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
   const men=[L[i],L[j]],women=L.filter(id=>!men.includes(id));
   if(men.every(id=>can(id,'M'))&&women.every(id=>can(id,'F')))return [...men,...women]
  }
  return null
 };
 function view(me){
  const people=s.members.filter(m=>enabled(String(m.id))).map(m=>({id:String(m.id),name:m.name,g:m.g,alt:m.alt}));
  const visible=r=>allowed(r,me)&&ids(r).includes(me)&&r.status!=='matched';
  const mine=rooms.filter(visible).map(r=>({...r,status:['pending','open'].includes(r.status)&&!active(r)?'expired':r.status})).reverse();
  const seekers=new Map();
  for(const x of rooms)if(x.kind==='join'&&x.b.length===1&&active(x)){
   const id=x.refs[0];if(!seekers.has(id))seekers.set(id,[]);
   seekers.get(id).push({id:x.id,owner:x.owner})
  }
  return {people,price,version34:q.rev,mine:mine.filter(r=>['pending','open'].includes(r.status)),closed:mine.filter(r=>!['pending','open'].includes(r.status)).slice(0,10),
   board:rooms.filter(published).map(({id,type,date,session,owner,a,note,per,price})=>({id,type,date,session,owner,a,note,per,price,...(type==='doi'?{seek40:seekers.get(id)||[]}:{} )})).sort((a,b)=>a.date.localeCompare(b.date))};
 }
 function close(r,status){
  r.status=status;
  if(r.kind==='team')for(const offer of rooms)if(offer.status==='pending'&&offer.refs?.includes(r.id))offer.status='closed'
 }
 function finish(r){
  if(q.entries.length+ids(r).length>5000)return fail('Danh sách đăng ký đã đầy.');
  if(['offer','join'].includes(r.kind)&&!r.refs.every(k=>published(find(k))))return fail('Đội hình đã thay đổi. Hãy tải lại.');
  if(ids(r).some(id=>!enabled(id)||r.kind!=='offer'&&busy(id,r.kind==='join'&&r.a.includes(id)?find(r.refs[0]):r)))return fail('Có người đã bận hoặc không còn đủ điều kiện.');
  if(r.kind==='offer'&&r.refs.some(k=>{const t=find(k);return t.a.some(id=>busy(id,t))}))return fail('Có người đã có lịch trong buổi này.');
  const a=sorted(r.a,r.type),b=sorted(r.b,r.type);
  if(!a||!b)return fail('MLP cần 2 nam và 2 nữ mỗi bên.');
  const id=newMatchId(),actual=L=>L.map(i=>members.get(i).id);
  const match={id,type:r.type,date:r.date,challengeSession24:r.session,challengeLinked24:true,memberMatch32:true,
   a:actual(a),b:actual(b),per:r.per,bottlePrice:r.price,note:r.note,sa:null,sb:null,paid:false,
   ...(r.type==='mlp'?{na:'Team A',nb:'Team B',g:[['',''],['',''],['',''],['','']],db:['','']}: {})};
  s.bets.push(match);
  for(const memberId of ids(r))q.entries.push({id:uid(),memberId,type:r.type,date:r.date,session:r.session,role:r.type==='c12'?(a.includes(memberId)?'solo':'pair'):'',note:'',at:now,status:'matched',matchId:String(id),matchedAt:now,origin32:true});
  r.status='matched';
  for(const k of r.refs||[])close(find(k),'matched');
  for(const x of rooms)if(active(x)&&same(x,r)&&ids(x).some(i=>ids(r).includes(i)))close(x,'closed');
  return {message:'Tất cả đã đồng ý. Kèo chính thức đã được tạo.'}
 }
 function apply(me,b){
  if(!enabled(me)||b.memberId!==undefined)return fail('Chỉ thao tác bằng tài khoản của mình.',403);
  if(!Number.isSafeInteger(q.rev)||q.rev<0||q.rev>=Number.MAX_SAFE_INTEGER-1)return fail('Hãy tải lại danh sách.');
  let message='';
  if(b.action==='reply32'){
   const r=find(b.id);
   if(!r)return fail('Lời mời không còn mở. Bấm Tải lại để xem kèo mới nhất.');
   if(!ids(r).includes(me)||!allowed(r,me))return fail('Bạn không thuộc lời mời này.',403);
   if(!['open','pending'].includes(r.status)||r.date<day)return fail('Lời mời đã khép lại. Hãy tải lại.');
   if(b.choice==='no'){
    close(r,r.yes.includes(me)?'withdrawn':'declined');
    message=r.kind==='offer'?'Đã dừng đề nghị. Hai đội vẫn có thể tìm đối thủ.':'Đã khép lời mời.'
   }else{
    if(b.choice!=='yes'||!active(r)||r.status!=='pending'||r.yes.includes(me))return fail('Lời mời đã thay đổi. Hãy tải lại.');
    if(['offer','join'].includes(r.kind)&&!r.refs.every(k=>published(find(k))))return fail('Đội hình không còn mở.');
    if(r.kind!=='offer'&&busy(me,r.kind==='join'&&r.a.includes(me)?find(r.refs[0]):r))return fail('Bạn đã có lịch hoặc đăng ký khác trong buổi này.');
    r.yes.push(me);message='Đã đồng ý. Đang chờ các thành viên còn lại.';
    if(r.kind==='join'&&r.b.includes(me))message='Đã ghép đôi. Đề nghị đã tự gửi đến '+r.a.map(display).join(' & ')+'.';
    if(r.yes.length===ids(r).length){
     if(r.kind==='team'){
      if(!sorted(r.a,r.type))return fail('Đội MLP cần 2 nam và 2 nữ.');
      r.status='open';message='Đã đủ đồng đội. Đội hình đã lên bảng tìm đối thủ.'
     }else{
      const result=finish(r);if(result.error)return result;message=result.message
     }
    }
   }
  }else{
   if(rooms.filter(r=>r.owner===me&&now-r.at<86400000).length>=40)return fail('Đã đạt giới hạn lời mời trong ngày.',429);
   if(rooms.filter(r=>active(r)&&r.owner===me).length>=20)return fail('Đang có quá nhiều lời mời mở.');
   if(b.action==='join40'||b.action==='pick40'){
    const target=find(b.target);
    if(!published(target)||target.type!=='doi'||target.a.length!==2||target.a.includes(me))return fail('Cặp này không còn mở hoặc bạn đang ở trong cặp.');
    if(target.a.some(id=>busy(id,target)))return fail('Cặp này đã có lịch. Hãy tải lại bảng.');
    if(b.action==='pick40'){
     const request=find(b.request);
     if(!request||request.kind!=='join'||!active(request)||request.refs?.[0]!==target.id||request.b.length!==1||request.owner===me)return fail('Suất này đã có người nhận hoặc đã được rút.');
     if(busy(request.owner,request)||busy(me,target))return fail('Đã có người bận trong buổi này.');
     request.b.push(me);request.yes.push(me);
     message='Đã ghép đôi. Đã gửi đề nghị tới '+target.a.map(display).join(' & ')+'.'
    }else{
     if(!['seek','named'].includes(b.mode))return fail('Hãy chọn cách tìm đồng đội.',400);
     const partner=b.mode==='named'?b.partner:null;
     if(b.mode==='named'&&(!enabled(partner)||partner===me||target.a.includes(partner)))return fail('Chọn đồng đội khác, có tài khoản hoạt động.',400);
     const players=partner?[me,partner]:[me];
     const problem=conflict34(me,players,target);if(problem)return fail(problem);
     if(rooms.filter(r=>active(r)).length>=1000)return fail('Danh sách đang đầy.');
     const {date,session,per,price,note}=target;
     rooms.push({id:uid(),kind:'join',type:'doi',a:[...target.a],b:players,refs:[target.id],yes:[me],owner:me,status:'pending',at:now,
       date,session,per,price,note,shared34:b.shared34===true&&target.shared34===true});
     message=partner?'Đã mời '+display(partner)+'. Khi đồng đội đồng ý, đề nghị sẽ tự gửi cho cặp đối thủ.':'Đã đăng tìm đồng đội cho đúng kèo này. Người đủ điều kiện đầu tiên nhận lời sẽ ghép cùng bạn.'
    }
   }else{
   let spec;
   if(b.action==='take32'){
    const source=find(b.source),target=find(b.target);
    if(!published(source)||!published(target)||source.owner!==me||source.id===target.id||!same(source,target)||source.type!==target.type)return fail('Cần hai đội đã xác nhận cùng ngày, buổi và thể thức. Chỉ người lập đội được nhận kèo.');
    if(rooms.some(r=>r.status==='pending'&&r.refs?.includes(source.id)&&r.refs.includes(target.id)))return fail('Hai đội đã có đề nghị chờ xác nhận.');
    const {date,session,type,per,price,note}=target;
    spec={kind:'offer',date,session,type,per,price,note,a:target.a,b:source.a,refs:[source.id,target.id]};
    message='Đã gửi đề nghị nhận kèo. Các thành viên hai bên cần xác nhận trận này.'
   }else if(b.action==='invite32'){
    const {date,session,type,kind,per,note}=b;
    if(!['team','direct'].includes(kind)||!['don','doi','mlp','c12'].includes(type)||kind==='team'&&!['doi','mlp'].includes(type))return fail('Thể thức chưa phù hợp.',400);
    if(typeof date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||date<day||!['sang','chieu','toi'].includes(session))return fail('Hãy chọn ngày và buổi hợp lệ.',400);
    if(!Number.isInteger(per)||per<1||per>50||typeof note!=='string'||note.length>120||price!==b.price)return fail('Kiểm tra điều kiện kèo và tải lại đơn giá.',400);
    const [n,m]={don:[1,1],doi:[2,2],c12:[1,2],mlp:[4,4]}[type];
    if(!Array.isArray(b.a)||!Array.isArray(b.b)||b.a.length!==n||b.b.length!==(kind==='team'?0:m)||!(b.a.includes(me)||type==='c12'&&b.b.includes(me)))return fail('Đội hình phải đủ người và có chính bạn.',400);
    spec={kind,date,session,type,per,price,note:note.trim(),a:b.a,b:b.b};
    message=kind==='team'?'Đã mời đồng đội. Khi tất cả đồng ý, đội sẽ xuất hiện trên bảng tìm đối thủ.':'Đã gửi lời thách đấu riêng. Đang chờ xác nhận.'
   }else return fail('Thao tác không hợp lệ.',400);
   const players=ids(spec);
   if(spec.kind==='offer'&&rooms.some(x=>x.status==='pending'&&x.kind==='offer'&&x.owner===me&&x.refs?.[0]===b.source))return fail('Bạn đã gửi đề nghị nhận kèo. Hủy đề nghị cũ trước khi chọn đối thủ khác.');
   if(new Set(players).size!==players.length||players.some(id=>typeof id!=='string'||!enabled(id)))return fail('Chọn người khác nhau, có tài khoản thành viên đang hoạt động.',400);
   if(spec.kind!=='offer'){
    const problem=conflict34(me,players,spec);if(problem)return fail(problem);
    message=(spec.kind==='team'?'Đã gửi lời mời đồng đội đến ':'Đã gửi lời thách đấu đến ')+players.filter(id=>id!==me).map(display).join(', ')+'. Đang chờ phản hồi.'
   }
   spec.a=sorted(spec.a,spec.type);spec.b=spec.b.length?sorted(spec.b,spec.type):[];
   if(!spec.a||!spec.b)return fail('Mỗi Team MLP cần 2 nam và 2 nữ.',400);
   if(rooms.filter(r=>active(r)).length>=1000)return fail('Danh sách đang đầy.');
   const shared34=b.shared34===true&&(spec.kind!=='offer'||spec.refs.every(k=>find(k)?.shared34===true));
   rooms.push({...spec,shared34,id:uid(),owner:me,yes:[me],at:now,status:'pending'})
   }
  }
  const commitment=b.action==='reply32'?find(b.id):b.action==='pick40'?find(b.request):rooms.at(-1);
  if(commitment&&active(commitment)&&commitment.kind!=='offer'&&commitment.yes.includes(me))release40(me,commitment);
  q.rooms32=rooms.filter(r=>r.date>=day&&r.status!=='matched'&&(['open','pending'].includes(r.status)||now-r.at<7*86400000));
  q.rev++;
  return {ok:true,message}
 }
 // Called in the same write as the new commitment. Never cancel a published team.
 function release40(id,slot){
  for(const x of rooms){
   if(x.status!=='pending'||!same(x,slot)||x.yes.includes(id))continue;
   if(x.kind==='join'&&x.b.includes(id))close(x,'closed')
  }
 }
 return {view,apply,busy,slot34,monitor34,release40}
}
