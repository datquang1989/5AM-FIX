// Guest profiles use the same initial rating scale as the regular member form.
const base27={M:{S:2.8,A:2.595,B:2.395,C:2.195,D:1.995},F:{S:2.55,A:2.345,B:2.145,C:1.945,D:1.745}};
const name27=v=>typeof v==='string'?v.normalize('NFC').trim().replace(/\s+/gu,' '):'';
export function buildGuest27(members,raw,id){
 const name=name27(raw?.name),team=name27(raw?.team),g=raw?.g,tier=raw?.tier;
 if(!name||name.length>50||team.length>30||/[<>\u0000-\u001f]/u.test(name+team))throw Error('Nhập tên hiển thị tối đa 50 ký tự và tên CLB tối đa 30 ký tự.');
 if(!['M','F'].includes(g)||typeof tier!=='string'||!/^([SABCD])[+-]?$/.test(tier))throw Error('Chọn giới tính và trình dự kiến của khách.');
 const key=name.toLowerCase();
 if(members.some(m=>String(m.id)===id||[m.name,...(Array.isArray(m.aliases)?m.aliases:[])].some(n=>name27(n).toLowerCase()===key)))throw Error('Tên đã có trong Team. Chọn hồ sơ có sẵn hoặc thêm dấu hiệu phân biệt người trùng tên.');
 const init=Math.round((base27[g][tier[0]]+(tier[1]==='+'?0.2/3:tier[1]==='-'?-0.2/3:0))*1000)/1000;
 return {id,name,g,tier,init,guest:1,...(team?{team}:{})}
}
