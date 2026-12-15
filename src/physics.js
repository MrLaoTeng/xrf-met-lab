import {elements,validate,films} from './config.js';
export const bin=0.01;
export const channels=1201;
// Toy response per unit flux for a monochromatic source. Not an FP calculation.
export const response=(energy,edge)=>energy<=edge?0:(edge/energy)**2;
export const scale=Object.fromEntries(Object.keys(elements).map(e=>[e,e==='Ti'?32:e==='Cu'?60:50])); // µg/cm²
export const baseline=i=>0.08+0.38*Math.exp(-i*bin/3);
export function profile(metal,width,energy=15){
  const {a,a2,b,betaEdge}=elements[metal];
  const beta=betaEdge&&energy<=betaEdge?0:metal==='Si'||metal==='Al'?0.025:0.14;
  const sigma=width/2354.82;
  const g=x=>Math.exp(-0.5*(x/sigma)**2)*bin/(sigma*Math.sqrt(2*Math.PI));
  return Float64Array.from({length:channels},(_,i)=>{
    const e=i*bin;
    return (2*g(e-a)+g(e-a2))/3+beta*g(e-b);
  });
}
export function forward(raw){
  const p=validate(raw), [m,,fraction]=films[p.metal], mass=p.density*p.thickness/10;
  const film=profile(m,p.width,p.energy), si=profile('Si',p.width);
  const rate=12000*response(p.energy,elements[m].edge)*(-Math.expm1(-mass*fraction/scale[m]));
  const substrate=18000*response(p.energy,elements.Si.edge)*Math.exp(-mass/55);
  return film.map((v,i)=>p.time*p.flux*(rate*v+substrate*si[i]+baseline(i)));
}
function randomStream(seed){
  let x=seed>>>0;
  return ()=>{
    x=(Math.imul(x,1664525)+1013904223)>>>0;
    return (x+0.5)/4294967296;
  };
}
// Poisson additivity keeps the product away from floating-point underflow.
export function poisson(mean,rng){
  if(!Number.isFinite(mean)||mean<0) throw RangeError('计数均值无效');
  let n=0;
  while(mean>0){
    const limit=Math.exp(-Math.min(mean,500));
    let t=rng();
    while(t>limit){n++;t*=rng()}
    mean-=500;
  }
  return n;
}
export function acquire(expected,seed){
  const rng=randomStream(seed);
  return expected.map(x=>poisson(x,rng));
}
