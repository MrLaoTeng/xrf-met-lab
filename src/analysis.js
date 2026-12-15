import {bin,channels,profile,baseline,response,scale} from './physics.js';
import {elements,films} from './config.js';
// Whitelist instrument settings. Neither true thickness nor true density enters analysis.
export function settings({metal,energy,flux,time,width,assumed}){
  return {metal,energy,flux,time,width,assumed};
}
export function analyze(y,{metal,energy,flux,time,width,assumed}){
  if(y.length!==channels||y.some(v=>!Number.isFinite(v)||v<0)) throw Error('谱图无效');
  const [target,,weight]=films[metal];
  const {a,edge}=elements[target], exposure=time*flux;
  const shape=profile(target,width,energy);
  // Separate Si and the film by fitting two known spectral templates.
  const si=profile('Si',width);
  let ff=0,ss=0,fs=0,fy=0,sy=0,siArea=0;
  for(let i=0;i<channels;i++){
    const v=y[i]-baseline(i)*exposure;
    ff+=shape[i]**2;ss+=si[i]**2;fs+=shape[i]*si[i];
    fy+=shape[i]*v;sy+=si[i]*v;
  }
  const substrate=energy>elements.Si.edge?Math.max(0,(sy*ff-fy*fs)/(ff*ss-fs*fs)):0;
  let gross=0,bg=0,fraction=0;
  for(let i=0;i<channels;i++){
    if(Math.abs(i*bin-a)>0.20) continue;
    siArea+=si[i]*substrate;gross+=y[i]; bg+=baseline(i)*exposure; fraction+=shape[i];
  }
  bg+=siArea;
  const net=gross-bg;
  const ratio=net/(fraction*exposure*12000*response(energy,edge)||1);
  const reason=energy<=edge?'低于或等于模型激发阈值':net<=3*Math.sqrt(bg)?'未超过背景判据':ratio>=1?'超出反演范围':'';
  const mass=reason?null:-scale[target]*Math.log1p(-ratio)/weight;
  return {gross,bg,net,mass,nm:reason?null:10*mass/assumed,reason};
}
export function summary(values){
  const ok=values.filter(Number.isFinite);
  const n=ok.length, mean=n?ok.reduce((a,b)=>a+b,0)/n:null;
  const sd=n>1?Math.sqrt(ok.reduce((s,x)=>s+(x-mean)**2,0)/(n-1)):null;
  return {n,mean,sd};
}
