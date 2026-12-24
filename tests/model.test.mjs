import test from 'node:test';
import assert from 'node:assert/strict';
import {lookup,pct,rank,sameStage,period} from '../web/model.mjs';
const data={regions:['Canada','X','Y'],ages:['Child'],periods:{
 2024:{regions:{applicants:{Canada:100},used:{Canada:40}}},
 2025:{regions:{members:{Canada:6321601,X:100,Y:80},used:{Canada:3962119,X:40,Y:40}},
       ages:{members:{Child:40},used:{Child:0}}}
}};
test('do not treat applicants as enrolled members',()=>{
 assert.equal(lookup(data,2024,'Canada').share,null);
 assert.equal(pct(lookup(data,2025,'Canada').share),'62.7%');
 assert.equal(lookup(data,2025,'Child').share,0);
 assert.equal(period(2024),'2024/25');
});
test('rank shares, not counts',()=>{
 assert.deepEqual(rank(data,2025,'regions').map(x=>x.k),['Y','X']);
});
test('find previous calendar year by same source month',()=>{
 const prior=[{asof:'2026-10-31'},{asof:'2025-11-30'},{asof:'2025-09-30'}];
 assert.equal(sameStage({asof:'2026-11-30'},prior),prior[1]);
 assert.equal(sameStage({asof:'2026-01-31'},prior),undefined);
});
