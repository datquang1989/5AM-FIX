// Spread conditional-write retries across a bounded time window. Callers must
// re-read the current event, member and availability on every attempt. Never
// repeat an unconfirmed write or a manual administrator change automatically.
export async function* signupAttempts41(){
 const end=Date.now()+6000;
 for(let i=0;i<16;i++){
  if(i){
   const window=Math.min(850,30*2**(i-1)),delay=10+Math.floor(Math.random()*window);
   if(Date.now()+delay>=end)return;
   await new Promise(r=>setTimeout(r,delay));
   if(Date.now()>=end)return
  }
  yield i
 }
}
