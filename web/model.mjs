export const period=y=>y+'/'+String(+y+1).slice(-2);
export const pct=x=>x==null?'—':x.toFixed(1)+'%';
export const label=k=>k==='Northwest Territories/Nunavut/Yukon'?'Territories combined':k;
export function lookup(data,y,k){
 const axis=data.ages.includes(k)?'ages':'regions';
 const row=data.periods[y]?.[axis];
 const used=row?.used?.[k]??null;
 const members=row?.members?.[k]??null;
 const applicants=row?.applicants?.[k]??null;
 return {members,used,applicants,share:members>0&&used!=null?used/members*100:null};
}
export function rank(data,year,axis){
 return data[axis].filter(k=>k!=='Canada').map(k=>({k,...lookup(data,year,k)}))
  .filter(x=>x.share!=null).sort((a,b)=>b.share-a.share||a.k.localeCompare(b.k));
}
export function sameStage(entry,prior){
 const target=String(+entry.asof.slice(0,4)-1)+entry.asof.slice(4,7);
 return prior.find(e=>e.asof.startsWith(target));
}
export function gap(value){
 return Math.abs(value)<.05?'Level with':Math.abs(value).toFixed(1)+' percentage points '+(value>0?'above':'below');
}
