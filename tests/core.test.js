import test from 'node:test';
import assert from 'node:assert/strict';
import {elements,defaults,recipes,validate} from '../src/config.js';
import {analyze,settings,summary} from '../src/analysis.js';
import {poisson,acquire,forward,profile,response} from '../src/physics.js';
import {lessons} from '../src/lessons.js';
import {lessonArt} from '../src/diagrams.js';
const p=defaults(), y=forward(p);
test('课程、实验与图示可达',()=>{
  const ids=new Set(lessons.map(l=>l[0]));
  assert.equal(ids.size,lessons.length);
  for(const l of lessons){
    assert.ok(l[9][l[10]]);
    assert.ok(lessonArt(l[0]).includes('svg'));
    assert.equal(recipes[l[12]][1],l[0]);
  }
  for(const id of Object.keys(recipes))assert.deepEqual(validate(defaults(id)),defaults(id));
});
test('输入边界',()=>{
  for(const patch of [{metal:'unknown'},{metal:'constructor'},{metal:['Ti']},{energy:NaN},{time:0},{width:131},{thickness:-1},{assumed:'3'}])assert.throws(()=>forward({...p,...patch}));
});
test('吸收边和谱峰',()=>{
  assert.equal(elements.Ti.edge,4.96458);
  assert.equal(response(4.8,elements.Ti.edge),0);
  assert.equal(response(5,5),0);
  assert.equal(response(10,5),0.25);
  const v=profile('Ti',135);
  assert.equal(v.indexOf(Math.max(...v)),451);
  assert.ok(Math.abs(v.reduce((s,x)=>s+x,0)-1.14)<1e-8);
  assert.ok(Math.max(...profile('Ti',300))<Math.max(...v));
});
test('独立手算响应基准及反演',()=>{
  const v=forward({...p,thickness:20});
  const a=analyze(v,settings(p));
  assert.ok(Math.abs(a.mass-9)<1e-8);
  assert.ok(Math.abs(a.nm-20)<1e-8);
  assert.ok(!('density' in settings(p))&&!('thickness' in settings(p)));
  assert.deepEqual(v,forward({...p,thickness:25,density:3.6}));
  assert.equal(analyze(v,{...settings(p),assumed:9}).nm,a.nm/2);
});
test('计数随有效时间增加，反演值稳定',()=>{
  const a=forward({...p,time:20});
  assert.deepEqual(a,y.map(v=>2*v));
  assert.ok(Math.abs(analyze(a,{...settings(p),time:20}).nm-30)<1e-9);
});
test('零膜厚、能量不足、超出反演范围均不可报零',()=>{
  for(const patch of [{thickness:0},{energy:4.8}]){
    const q={...p,...patch};assert.equal(analyze(forward(q),settings(q)).nm,null);
  }
  assert.equal(analyze(y.map(()=>1e6),settings(p)).nm,null);
  assert.throws(()=>analyze([1,NaN],settings(p)));
});
test('固定种子可复现，泊松均值和方差',()=>{
  assert.deepEqual(acquire(y,1),acquire(y,1));
  assert.notDeepEqual(acquire(y,1),acquire(y,2));
  assert.equal(poisson(0,()=>.5),0);
  const counts=acquire(new Float64Array(20000).fill(20),200);
  const {mean,sd}=summary(counts);
  assert.ok(Math.abs(mean-20)<.2&&Math.abs(sd**2-20)<1);
});
test('失败值及小样本统计',()=>{
  assert.equal(summary([null,NaN,1]).sd,null);
  assert.deepEqual(summary([1,2,3,null]),{n:3,mean:2,sd:1});
})

import {films,withFilm,suggested,lineOf} from '../src/config.js';
import {levels,orbit} from '../src/diagrams.js';
test('全材料反演、激发阈值、低能峰重叠',()=>{
  assert.equal(Object.keys(films).length,32);
  for(const metal of Object.keys(films)){
    for(const width of [60,135,300]){
      const q=withFilm({...p,energy:suggested(metal),width,thickness:15},metal);
      const ans=analyze(forward(q),settings(q));
      assert.ok(Math.abs(ans.nm-15)<1e-7,metal+' '+ans.nm);
      q.energy=Math.floor(lineOf(metal).edge*100)/100;
      assert.equal(analyze(forward(q),settings(q)).nm,null);
    }
  }
});
test('L 边分开激发，图示与数据一致',()=>{
  assert.equal(elements.W.a,8.398242);
  assert.ok(profile('W',135,11)[967]<1e-12);
  assert.ok(profile('W',135,12)[967]>.005);
  for(const [m,e] of Object.entries(elements)){
    assert.ok(e.a<e.edge&&e.a2<e.a&&e.b<(e.betaEdge||e.edge));
    for(const art of [levels,orbit])assert.ok(art(m,3).includes(e.series+'α₁'));
  }
});
test('相同密度和几何下 TiN 的 Ti 信号较弱',()=>{
  const v={...p,metal:'TiN'};
  assert.ok(forward(v)[451]<y[451]);
  assert.ok(Math.abs(analyze(forward(v),settings(v)).nm-30)<1e-8);
});
