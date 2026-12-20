import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {reviewCard,readReviewState,dueCards,convertUnit,quantityRatio,roundSignificant,balancedGroups,secondsRemaining,evaluateCell,initialSheet,cellRange} from '../lib/phase2.ts';
test('review schedules expand, cap at 30 days, and recover invalid storage',()=>{
 const now=100000;const first=reviewCard(undefined,true,now), second=reviewCard(first,true,now);
 assert.equal(first.interval,1);assert.equal(first.due,now+86400000);assert.equal(second.interval,2);
 assert.equal(reviewCard({due:0,interval:30,reviews:2},true,now).interval,30);
 assert.equal(reviewCard(second,false,now).due,now+60000);
 assert.deepEqual(dueCards(['a','b'],{a:first},now),['b']);
 assert.deepEqual(readReviewState('invalid',['a']),{});
 assert.deepEqual(readReviewState(JSON.stringify({a:first,b:{due:-1,interval:1,reviews:2},private:first}),['a','b']),{a:first});
});
test('measurement conversion works in every dimension and rejects invalid values',()=>{
 assert.equal(convertUnit('length',2.5,'m','cm'),250);assert.equal(convertUnit('mass',1000,'mg','g'),1);assert.equal(convertUnit('volume',2,'L','mL'),2000);assert.equal(convertUnit('time',2,'h','min'),120);
 assert.equal(convertUnit('temperature',32,'°F','°C'),0);assert.equal(convertUnit('temperature',0,'°C','K'),273.15);assert.equal(convertUnit('temperature',-1,'K','°C'),null);assert.equal(convertUnit('length',NaN,'m','cm'),null);assert.equal(convertUnit('mass',1,'fake','g'),null);assert.equal(convertUnit('length',-1,'m','cm'),null);
});
test('density, molarity and significant figures calculations are bounded',()=>{
 assert.equal(quantityRatio(24,8),3);assert.equal(quantityRatio(.5,2),.25);assert.equal(quantityRatio(1,0),null);assert.equal(quantityRatio(1,-3),null);assert.equal(roundSignificant(.004568,3),'0.00457');assert.equal(roundSignificant(12.3,5),'12.300');assert.equal(roundSignificant(1,11),null);
});
test('random balanced groups assign every student exactly once',()=>{
 for(const [n,g] of [[1,1],[30,5],[31,5],[200,50],[13,7]]){
  const result=balancedGroups(n,g,()=>0.37);assert.equal(result.length,g);assert.deepEqual(result.flat().sort((a,b)=>a-b),Array.from({length:n},(_,i)=>i+1));assert.ok(Math.max(...result.map(x=>x.length))-Math.min(...result.map(x=>x.length))<=1);
 }
 assert.deepEqual(balancedGroups(2,3),[]);assert.deepEqual(balancedGroups(201,5),[]);
});
test('countdown uses deadline instead of decrementing on a delayed tick',()=>{
 assert.equal(secondsRemaining(10000,8200),2);assert.equal(secondsRemaining(10000,10000),0);assert.equal(secondsRemaining(10000,11100),0);
});
test('formula evaluator handles real classroom practice without eval or arbitrary code',()=>{
 const grid={...initialSheet,D2:'=B2*C2',D3:'=B3*C3',D4:'=B4*C4',D5:'=SUM(D2:D4)',D6:'=AVERAGE(D2:D4)'};
 assert.equal(evaluateCell(grid,'D2'),4000);assert.equal(evaluateCell(grid,'D5'),14500);assert.equal(evaluateCell(grid,'D6'),14500/3);
 assert.equal(evaluateCell({...grid,D5:'=COUNT(D2:D4)'},'D5'),3);assert.equal(evaluateCell({...grid,D5:'=MIN(D2:D4)'},'D5'),3000);assert.equal(evaluateCell({...grid,D5:'=MAX(D2:D4)'},'D5'),7500);
 assert.equal(evaluateCell({...grid,D2:'=D3',D3:'=D2'},'D2'),'#CYCLE!');assert.equal(evaluateCell({...grid,D2:'=4/0'},'D2'),'#DIV/0!');assert.equal(evaluateCell({...grid,D2:'=alert(1)'},'D2'),'#ERROR!');assert.deepEqual(cellRange('B3','A2'),['A2','B2','A3','B3']);
});
test('map has 25 unique projected province paths and downloadable licensed data',async()=>{
 const original=JSON.parse(await readFile('data/phase2/province-boundaries.json','utf8')),published=JSON.parse(await readFile('public/cambodia-province-boundaries.json','utf8'));
 assert.deepEqual(original,published);assert.equal(Object.keys(original.paths).length,25);for(let i=1;i<=25;i++)assert.ok(original.paths['KH-'+i].startsWith('M'));
 assert.match(original.metadata.license,/Open Database License/);assert.match(original.metadata.source,/OpenStreetMap/);assert.equal(original.metadata.year,'2017');
});
