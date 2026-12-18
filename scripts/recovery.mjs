// Callers own credential storage and must resume only the same account and project.
export function retryDelay(response,detail={},attempt=0,random=Math.random){
  const header=response.headers?.get('retry-after');
  const date=header&&isNaN(Number(header))?Date.parse(header):NaN;
  const seconds=Math.max(0,Number(detail.retry_after_seconds)||0,
    Number.isFinite(date)?(date-Date.now())/1000:Number(header)||0);
  const minimum=seconds*1000||((detail.status??response.status)===429?60000:500*2**attempt);
  return Math.ceil(minimum+random()*Math.min(500,minimum/4));
}
export function reserveBudget(approved,spent,estimate){
  const goal=estimate.goal?.credits??estimate.credits;
  if(![approved,spent,goal,estimate.credits].every(n=>Number.isSafeInteger(n)&&n>=0)
    ||goal<estimate.credits||goal>approved-spent)throw Error('Pause for budget approval.');
  if(estimate.executable!==true)throw Error('Resolve quote blockers before submitting.');
  return {max_credits:estimate.credits,remaining:approved-spent-estimate.credits};
}

// Keep one Map per authorized group. Persist it alongside the project receipt
// if the Agent can restart. An ambiguous timeout keeps the full reservation.
export function budgetForOperation(approved,ledger,id,estimate){
  if(typeof id!=='string'||!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id))throw Error('Provide the original operation UUID.');
  id=id.toLowerCase();
  let spent=0;
  for(const {cap,charged=cap} of ledger.values()){
    if(!Number.isSafeInteger(cap)||!Number.isSafeInteger(charged)||charged<0||charged>cap)throw Error('Invalid receipt.');
    spent+=charged;
  }
  if(!Number.isSafeInteger(approved)||approved<spent)throw Error('Pause for budget approval.');
  if(ledger.has(id))return {max_credits:ledger.get(id).cap,remaining:approved-spent,replay:true};
  const next=reserveBudget(approved,spent,estimate);
  ledger.set(id,{cap:next.max_credits});
  return {...next,replay:false};
}

export function settleOperation(ledger,id,charged){
  const entry=ledger.get(id.toLowerCase());
  if(!entry||!Number.isSafeInteger(charged)||charged<0||charged>entry.cap||
     (entry.charged!=null&&entry.charged!==charged))throw Error('Check the final receipt.');
  entry.charged=charged;
}
