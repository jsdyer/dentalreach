import {el,txt,fmt,dom,fill,init,pretty,save,shortcut} from './common.mjs';
import {period,pct,lookup,rank,label,sameStage,gap} from './model.mjs';
init((d,prior,q,link)=>{
 const latest=d.matched.at(-1);
 fill('period',d.matched.slice().reverse().map(y=>[y,period(y)+(y===latest?' · to date':'')]),q.get('year'));
 fill('subject',[...d.regions,...d.ages].map(k=>[k,label(k)]),q.get('group'));
 let axis=q.get('axis')==='ages'?'ages':'regions';
 function choose(k,jump=false){
  el('subject').value=k;
  if(k!=='Canada')axis=d.ages.includes(k)?'ages':'regions';
  render();
  if(jump)el('reading').scrollIntoView({block:'center'});
 }
 function render(){
  const y=el('period').value,k=el('subject').value;
  const row=lookup(d,y,k),ca=lookup(d,y,'Canada');
  shortcut(d.shortcuts,k,choose);
  txt('name',label(k));
  txt('cohort',period(y)+'   /   Members with an approved claim');
  txt('ratio',pct(row.share));
  txt('count',fmt(row.used)+' of '+fmt(row.members)+' enrolled members used their coverage.');
  txt('comparison',k==='Canada'?fmt(row.members-row.used)+' members had no approved claim recorded.':gap(row.share-ca.share)+' the national share of '+pct(ca.share)+'.');
  txt('scope',y===latest?'This benefit period is still in progress. Counts run through '+pretty(d.asof)+'. A full prior year allows more time to use coverage.':'These are figures for the completed '+period(y)+' benefit period. Compare groups within that period.');
  const n=Math.round(row.share);
  el('dots').replaceChildren(...Array.from({length:100},(_,i)=>dom('span',null,i<n?'used':'')));
  txt('legend','About '+n+' in every 100 members');
  for(const t of ['regions','ages'])el(t).setAttribute('aria-pressed',String(t===axis));
  txt('axis',period(y)+' · '+(axis==='ages'?'National age groups':'All ages')+' · Canada '+pct(ca.share));
  el('ranking').replaceChildren(...rank(d,y,axis).map(r=>{
   const b=dom('button',null,'bar'),track=dom('span',null,'track'),fill=dom('i'),marker=dom('em');
   fill.style.width=r.share+'%';marker.style.left=ca.share+'%';track.append(fill,marker);
   b.append(dom('span',label(r.k)),track,dom('b',pct(r.share)));
   b.onclick=()=>choose(r.k,true);b.setAttribute('aria-pressed',String(r.k===k));
   return b;
  }));
  txt('context',label(k)+' · — means unavailable');
  el('history').replaceChildren();
  for(const year of Object.keys(d.periods).reverse()){
   const r=lookup(d,year,k);
   if(r.members==null&&r.used==null&&r.applicants==null)continue;
   const tr=dom('tr');tr.append(dom('th',period(year)+(year===latest?' to date':'')));
   for(const v of [fmt(r.members),fmt(r.used),pct(r.share),fmt(r.applicants)])tr.append(dom('td',v));
   el('history').append(tr);
  }
  txt('ever','Across Canada, '+fmt(d.ever.members)+' distinct people enrolled at least once since launch and '+fmt(d.ever.used)+' used coverage. One person can appear in several benefit periods.');
  const region=d.ages.includes(k)?'Canada':k;
  txt('providerRegion',label(region)+' · all ages · '+pretty(d.asof)+' · latest counts in this edition');
  el('providerCounts').replaceChildren(...d.providers[region].map((n,i)=>{
   const p=dom('p',['Dentists and specialists','Denturists','Independent hygienists','Reported total'][i]);
   p.prepend(dom('b',typeof n==='string'?n:fmt(n)));return p;
  }));
  const other=prior&&prior.matched.at(-1)==+y-1?lookup(prior,+y-1,k):null;
  txt('stage',other?.share!=null&&y===latest?
    label(k)+' in the same reporting month last year, '+pretty(prior.asof)+', had '+pct(other.share)+' with an approved claim. The current figure is '+pct(row.share)+'.':
    'For a same-month comparison, select the latest period in an edition with a saved release from the same month one year earlier. No matched pair for this selection.');
  link({year:y,group:k,axis});
 }
 el('csv').onclick=()=>{
  const rows=[['Source date','Benefit year','Status','Group','Members','With approved claim','Share (%)','Approved applicants']];
  for(const y of Object.keys(d.periods))for(const k of [...d.regions,...d.ages]){
   const r=lookup(d,y,k);
   if(r.members!=null||r.used!=null||r.applicants!=null)rows.push([d.asof,period(y),y===latest?'To date':'Completed',k,r.members,r.used,r.share?.toFixed(4),r.applicants]);
  }
  save('dental-reach-'+d.asof,rows);
 };
 el('subject').onchange=()=>choose(el('subject').value);
 el('period').onchange=render;
 for(const t of ['regions','ages'])el(t).onclick=()=>{axis=t;render()};
 if(!q.has('axis')&&d.ages.includes(el('subject').value))axis='ages';
 render();
},sameStage);
