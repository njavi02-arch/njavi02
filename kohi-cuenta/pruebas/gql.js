const g=require('/home/user/ca/node_modules/graphql'),fs=require('fs');
const s=g.buildSchema(fs.readFileSync('/home/user/ca/schema.graphql','utf8'));
const src=['kohi-cuenta','kohi-cuenta-base'].map(f=>fs.readFileSync('/home/user/t36/assets/'+f+'.js','utf8')).join('\n');
const ADDRESS=src.match(/const ADDRESS = '([^']+)'/)[1], ORDER=src.match(/const ORDER = `([^`]+)`/)[1];
let q=[...src.matchAll(/[`']((?:query|mutation) \w+[^`']*)[`']/g)].map(m=>m[1]);
q=q.flatMap(t=>{ if(t.includes('${mutation}')) return (t.includes('Contract')?['subscriptionContractPause','subscriptionContractActivate','subscriptionContractCancel']:['subscriptionBillingCycleSkip','subscriptionBillingCycleUnskip']).map(m=>t.replace('${name}','X').replace('${mutation}',m)); return [t.replace('${ADDRESS}',ADDRESS).replace('${ORDER}',ORDER)]});
// the CONTRACT/CYCLE helpers begin with "mutation ${name}"
for(const [re,ms] of [[/const CONTRACT = .*?`([^`]+)`/,['subscriptionContractPause','subscriptionContractActivate','subscriptionContractCancel']],[/const CYCLE = .*?`([^`]+)`/,['subscriptionBillingCycleSkip','subscriptionBillingCycleUnskip']]]) for(const m of ms) q.push(src.match(re)[1].replace('${name}','X').replace('${mutation}',m));
for(const t of q){const e=g.validate(s,g.parse(t));console.log(e.length?'BAD':'ok',t.slice(0,60).replace(/\n/g,' '),e.map(x=>x.message).join(' | '))}
