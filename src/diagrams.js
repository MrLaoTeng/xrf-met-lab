import {elements} from './config.js';
export function levels(m,step,auger){
  const {edge,a,series}=elements[m], lower=series==='K'?'K':'L₃', upper=series==='K'?'L₃':'M₅';
  const down=step===3;
  const dot=(x,y,vacant)=>'<circle cx="'+x+'" cy="'+y+'" r="7" stroke="#5eead4" stroke-width="2" fill="'+(vacant?'none':'#5eead4')+'"/>';
  return `<svg class="orbit" viewBox="0 0 560 303" role="img" aria-label="K 与 L₃ 能级差示意">
  <g fill="#bddeed" font-size="15"><text x="25" y="29">${m}　能量 ↑</text><text x="200" y="29">以自由电子为零点 · 单位 keV</text>
  <path d="M94 63H352" stroke="#729eb7" stroke-dasharray="4 4"/>
  <path d="M94 114H352M94 232H352" stroke="#91b6ca" stroke-width="2"/>
  <text x="40" y="68">自由</text><text x="40" y="119">${upper}</text><text x="40" y="237">${lower}</text>
  <text x="369" y="68">0</text><text x="369" y="119">≈ −${(edge-a).toFixed(3)}</text><text x="369" y="237">−${edge.toFixed(3)}</text>
  ${dot(160,232,step===2)}${dot(235,114,down)}
  ${step===1||step===2?'<path d="M160 218V48l-6 9m6 -9l6 9" fill="none" stroke="#65e9de" stroke-width="2"/><text x="181" y="173">吸收 · '+lower+' 电离</text>':''}
  ${down?'<path d="M235 126L166 221l11 -5m-11 5l2 -12" stroke="#ffbf6d" stroke-width="3" fill="none"/><text x="237" y="176" fill="#ffcc84">'+(auger?'能量传给另一电子':series+'α₁　'+a.toFixed(3)+' keV')+'</text>':''}
  <text x="31" y="281" font-size="13">非等比例 · 上能级用吸收边与 α₁ 之差近似，仅画参与跃迁的状态</text></g></svg>`;
}
export function orbit(m='Ti',step=3,auger=false){
  const {a,z,series}=elements[m],inner=series==='L'?1:0;
  const hole=step===2;
  const emitted=step>=3;
  const wave=(x,y,n,color)=>'<path stroke="'+color+'" stroke-width="2.4" fill="none" d="M'+x+' '+y+' '+('q5 -13 10 0 t10 0 ').repeat(n)+'"/>';
  let rings='';
  [48,86,125].forEach((r,j)=>{
    rings+='<circle cx="280" cy="153" r="'+r+'" stroke="#58849b" stroke-width="1.2" fill="none"/><text x="'+(288+r)+'" y="164" fill="#a5c4d5">'+['K','L','M'][j]+'</text>';
    const n=[2,8,({Al:3,Si:4,Ti:10,V:11,Cr:13,Mn:13,Fe:14,Co:15,Ni:16}[m]||18)][j];
    for(let i=0;i<n;i++){
      const angle=i*2*Math.PI/n-0.78;
      const missing=(hole&&j===inner&&i===0)||(emitted&&j===inner+1&&(i===0||(auger&&i===1)));
      rings+='<circle cx="'+(280+r*Math.cos(angle))+'" cy="'+(153+r*Math.sin(angle))+'" r="6" fill="'+(missing?'none':j===inner?'#ffca76':'#58e1d0')+'" stroke="'+(missing?'#ffce78':'#d8ffff')+'" '+(missing?'stroke-dasharray="3 2"':'')+'/>';
    }
  });
  return `<svg class="orbit" role="img" aria-label="${m} 内层电子与空穴示意" viewBox="0 0 560 303">
  <defs><radialGradient id="halo"><stop stop-color="#218d9b" stop-opacity=".48"/><stop offset="1" stop-color="#0f243a" stop-opacity="0"/></radialGradient><radialGradient id="core" cx=".32" cy=".22" r=".85"><stop stop-color="#fff2bc"/><stop offset="1" stop-color="#eb8743"/></radialGradient></defs>
  <circle cx="280" cy="153" r="153" fill="url(#halo)"/>${rings}
  <circle cx="280" cy="153" r="23" fill="url(#core)"/><text x="280" y="159" text-anchor="middle" fill="#402917" font-size="19" font-weight="700">${m}</text>
  <g font-size="14" fill="#c1d9e6"><text x="20" y="29">Z = ${z}</text>
  ${step<=1?wave(23,121,step===1?14:7,'#66e5dc')+'<text x="23" y="96">入射光子 →</text>':''}
  ${hole?'<path d="M'+(inner?'345 89':'319 116')+' L423 33" stroke="#ffc675" stroke-dasharray="4 4"/><circle cx="423" cy="33" r="6" fill="#ffc675"/><text x="439" y="38">光电子</text><text x="24" y="245">'+series+' 壳空穴</text>':''}
  ${emitted?'<path d="M'+(inner?'368 65':'340 93')+' l-20 21 m0 -10 v10 h10" stroke="#ffca76" stroke-width="2.5" fill="none"/>'+ (auger?'<circle cx="466" cy="107" r="6" fill="#ffc675"/><text x="420" y="86">Auger 电子</text>':wave(406,106,6,'#ffca76')+'<text x="412" y="79" fill="#ffd391">'+series+'α₁ →</text><text x="412" y="135">'+a.toFixed(3)+' keV</text>'):''}
  <text x="21" y="282" fill="#8caabf" font-size="12">部分电子 · 壳层示意</text></g></svg>`;
}
export function lessonArt(id){
  if(id==='atom'||id==='edge')return orbit('Ti',id==='edge'?2:3);
  const charts={
    source:['单色源','相对通量','谱线能量不变'],
    detector:['响应函数','光子能量','等面积 · 不同峰宽'],
    noise:['计数波动','采集时间','相对波动 ∝ 1/√N'],
    film:['Kα 强度','薄膜面密度','自吸收与饱和'],
    density:['面密度','厚度','斜率 = 密度'],
    process:['面密度','厚度','监控片 · 固定组成']
  };
  const [y,x,title]=charts[id];
  let line='',second='';
  for(let i=0;i<=400;i++){
    const t=i/400;
    const v={noise:1/Math.sqrt(1+40*t),film:1-Math.exp(-4*t),detector:Math.exp(-200*(t-.5)**2)}[id]??t;
    line+=(i?'L':'M')+(i+75)+' '+(243-175*v);
    second+=(i?'L':'M')+(i+75)+' '+(243-90*(id==='detector'?Math.exp(-50*(t-.5)**2):t));
  }
  return `<svg class="orbit" viewBox="0 0 560 303" role="img" aria-label="${title}"><g fill="#bcdaec" font-size="15"><text x="42" y="38">${y}</text><text x="415" y="272">${x}</text><text x="300" y="38" fill="#79edda">${title}</text></g><g stroke="#56758c"><path d="M75 58V243H498" fill="none"/><path d="M75 113H498M75 178H498" stroke-dasharray="3 6"/></g><path d="${line}" stroke="#5be2cc" stroke-width="3" fill="none"/>${['density','detector'].includes(id)?'<path d="'+second+'" stroke="#ffbd74" stroke-width="3" fill="none"/>':''}</svg>`;
}
