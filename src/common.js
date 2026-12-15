export const $=id=>document.getElementById(id);
export const fmt=(x,d=2)=>Number.isFinite(x)?(Math.abs(x)<0.5*10**-d?0:x).toFixed(d):'—';
export function header(page){
  const home=location.hostname==='mrlaoteng.github.io'?'https://mrlaoteng.github.io/':'hub.html';
  document.querySelector('header').innerHTML='<div class="head"><a class="brand" href="index.html"><svg viewBox="0 0 36 36" width="34" height="34"><rect width="36" height="36" rx="10" fill="#087f72"/><path d="M5 23H10L14 12L18 27L23 7L26 21H31" stroke="white" stroke-width="2.2" stroke-linejoin="round" fill="none"/></svg>XRF <span>MET Lab</span></a><nav>'+
  ['学习中心','原子实验','光谱工作台'].map((name,i)=>'<a '+(i===page?'aria-current="page"':'')+' href="'+['index','atom','sim'][i]+'.html">'+name+'</a>').join('')+'</nav><a href="'+home+'" class="home">量测平台 ↗</a></div>';
}
export function save(name,data,type='text/plain'){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([data],{type}));
  a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
