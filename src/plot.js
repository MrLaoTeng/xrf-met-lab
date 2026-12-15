import {elements,films,lineOf} from './config.js';
import {bin} from './physics.js';
export function plot(canvas,y,p,ref,zoom,log,roi){
  const w=canvas.clientWidth,h=canvas.clientHeight,d=devicePixelRatio||1;
  if(w<100||h<90)return;
  canvas.width=w*d;canvas.height=h*d;
  const ctx=canvas.getContext('2d');
  ctx.scale(d,d);
  const {a,b,series}=lineOf(p.metal), symbol=films[p.metal][0];
  const lo=zoom?a-0.65:0,hi=zoom?Math.min(b+.55,12):12;
  const l=47,r=w-18,t=36,bt=h-31;
  const x=e=>l+(e-lo)/(hi-lo)*(r-l);
  const transform=v=>log?Math.log10(1+v):v;
  let max=1;
  for(const data of [y,ref])if(data)data.forEach((v,i)=>{if(i*bin>=lo&&i*bin<=hi)max=Math.max(max,transform(v))});
  const step=10**Math.floor(Math.log10(max));
  const top=log?Math.ceil(max):Math.ceil(5*max/step)*step/5;
  const yy=v=>bt-(bt-t)*transform(v)/top;
  function line(x1,y1,x2,y2,color){
    ctx.beginPath();ctx.strokeStyle=color;ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  }
  ctx.font='11px Consolas, monospace';ctx.fillStyle='#98b6cc';ctx.textAlign='right';
  const rows=log?top:h<235?2:4;
  for(let i=0;i<=rows;i++){
    const v=log?10**i-1:top*i/rows,Y=yy(v);
    line(l,Y,r,Y,'#264257');
    ctx.fillText(v>=10000?(v/1000).toFixed(1)+'k':v.toFixed(top<5?1:0),l-7,Y+4);
  }
  ctx.textAlign='center';
  const ticks=w<510?4:12;
  for(let i=0;i<=ticks;i++){
    const e=lo+(hi-lo)*i/ticks,X=x(e);
    line(X,t,X,bt,'#223e54');ctx.fillText(e.toFixed(zoom?2:0),X,bt+18);
  }
  ctx.textAlign='left';ctx.fillText('Counts',8,17);
  ctx.textAlign='right';ctx.fillText('keV',r,17);
  ctx.save();ctx.beginPath();ctx.rect(l,t-1,r-l,bt-t+2);ctx.clip();
  if(roi){ctx.fillStyle='#51edd41a';ctx.fillRect(x(a-.2),t,x(a+.2)-x(a-.2),bt-t)}
  for(const data of [ref,y]){
    if(!data)continue;
    ctx.beginPath();
    data.forEach((v,i)=>ctx.lineTo(x(i*bin),yy(v)));
    ctx.strokeStyle=data===y?'#5cead3':'#ffbd68';ctx.lineWidth=1.65;ctx.stroke();
    if(data===y){
      const gradient=ctx.createLinearGradient(0,t,0,bt);
      gradient.addColorStop(0,'#37eacf80');gradient.addColorStop(1,'#37eacf0c');
      ctx.lineTo(x(12),bt);ctx.lineTo(x(0),bt);ctx.fillStyle=gradient;ctx.fill();
    }
  }
  ctx.restore();
  ctx.textAlign='center';ctx.font='bold 12px sans-serif';
  for(const [e,label,isBeta] of [[elements.Si.a,'Si Kα'],[a,symbol+' '+series+'α'],[b,symbol+' '+series+'β',true]]){
    if(e<lo||e>hi)continue;
    const X=x(e),Y=isBeta?Math.min(bt-5,Math.max(57,yy(y[Math.round(e/bin)])-14)):24;
    ctx.setLineDash([3,4]);line(X,Y+5,X,bt,'#7398aa88');ctx.setLineDash([]);
    const offset=label==='Si Kα'&&Math.abs(x(a)-X)<47?(a>elements.Si.a?-42:45):
      isBeta&&X-x(a)<28?25:0;
    ctx.fillStyle='#cce1f3';ctx.fillText(label,Math.max(26,Math.min(X+offset,w-22)),Y);
  }
  return px=>Math.max(0,Math.min(1200,Math.round((lo+(px-l)/(r-l)*(hi-lo))/bin)));
}
