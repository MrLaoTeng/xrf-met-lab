import {header,$,fmt} from './common.js';
import {elements,edgeName} from './config.js';
import {orbit,levels} from './diagrams.js';
header(1);
$('atomLab').innerHTML=`<small>ATOMIC LAB　 /　 单事件观察</small><h1>从空穴到特征峰</h1>
<div class="atomGrid"><div><div class="blueprint" id="scene"></div>
<section><div class="row"><strong id="stage"></strong><small id="count"></small></div><p id="info" role="status"></p>
<div class="buttons"><button id="next" class="primary">下一步 →</button><button id="auto">连续演示</button><button id="clear">重置</button><button id="view">查看能级图</button></div></section></div>
<div><section><h2>激发条件</h2><div class="row"><label for="element">元素</label><select id="element">${Object.entries(elements).map(([id,el])=>'<option value="'+id+'" '+(id==='Ti'?'selected':'')+'>'+id+' · '+el.name+' / '+el.series+'</option>').join('')}</select></div>
<label for="incident" class="row">单色光子能量 <b id="energyLabel"></b></label><input id="incident" type="range" min="1" max="15" value="6" step="0.01">
<div class="buttons"><button id="low">边下</button><button id="high">边上</button></div>
<p id="edgeState"></p>
<label class="row">退激路径<select id="path"><option>Kα₁ 发射</option><option>Auger 电子</option></select></label></section>
<section><small>累计事件　/　理想能道</small><div id="mini"></div><button id="batch">再演示 100 次</button><p class="muted">每次指定一次允许的退激事件，假设发射光子全部被接收。未按荧光产额抽样。调整条件后清空累计。</p></section></div></div>
<div class="row action"><a href="index.html#edge">← 理解吸收边</a><a id="toLab" class="btn primary">观察仪器光谱 ↗</a></div>`;
let step=0,count=0,timer,levelView=false;
$('view').onclick=()=>{
  levelView=!levelView;
  $('view').textContent=levelView?'查看壳层图':'查看能级图';
  render();
};
function render(){
  const m=$('element').value, el=elements[m], energy=+$('incident').value, ok=energy>el.edge, auger=$('path').selectedIndex===1;
  const inner=edgeName(el),upper=el.series==='K'?'L₃':'M₅';
  $('path').options[0].textContent=el.series+'α₁ 发射';
  $('scene').innerHTML=levelView?levels(m,step,auger):orbit(m,step,auger);
  $('energyLabel').textContent=fmt(energy)+' keV';
  $('edgeState').textContent=inner+' 边 '+fmt(el.edge,3)+' keV · '+(ok?'允许激发':'能量不足');
  $('stage').textContent=['01　初始状态','02　光子入射','03　光电吸收','04　原子退激'][step];
  $('info').textContent=!ok?'能量不足以产生 '+inner+' 空穴。点击「边上」跨越吸收边。':[
    '观察 '+m+' 原子内层电子。按下一步，让单色光子入射。',
    '光子能量超过 '+inner+' 边。接下来选取一个发生 '+inner+' 壳光电吸收的事件。',
    '光电子离开，动能约 '+fmt(energy-el.edge,3)+' keV。'+inner+' 留下一个空穴。',
    auger?'一颗电子填补空穴，能量传给另一颗逸出的电子。光子计数不变。':upper+' 电子填补 '+inner+' 空穴，发射 '+fmt(el.a,3)+' keV 光子。对应能道增加计数。'][step];
  $('count').textContent=count+' 光子';
  $('mini').innerHTML=`<svg viewBox="0 0 300 120" width="100%"><path d="M15 92H284" stroke="#7b969f"/><path d="M${15+22*el.a} 92v-${Math.min(64,Math.log2(1+count)*8)}" stroke="#078773" stroke-width="5"/><g font-size="12" fill="#426477"><text x="15" y="110">0</text><text x="240" y="110">12 keV</text><text x="15" y="17">${m} ${el.series}α₁ · ${fmt(el.a,3)} keV　× ${count}</text></g></svg>`;
  for(const k of ['next','auto','batch'])$(k).disabled=!ok;
  $('toLab').href='sim.html?recipe='+(m==='Cu'?'copper':'fingerprint')+'&film='+m+'&energy='+energy+(m==='Si'?'&bare=1':'');
}
function advance(){
  step=(step+1)%4;
  if(step===3&&!$('path').selectedIndex)count++;
  render();
}
function stop(){
  clearInterval(timer);timer=null;$('auto').textContent='连续演示';
}
function reset(){stop();step=0;count=0;render()}
$('auto').onclick=()=>{if(timer)stop();else{timer=setInterval(advance,850);$('auto').textContent='暂停'}};
$('next').onclick=()=>{stop();advance()};
$('batch').onclick=()=>{stop();step=3;if(!$('path').selectedIndex)count+=100;render()};
$('clear').onclick=reset;
for(const k of ['element','path','incident'])$(k).oninput=reset;
for(const k of ['low','high'])$(k).onclick=()=>{
  $('incident').value=elements[$('element').value].edge+(k==='low'?-.2:.2);
  reset();
};
window.addEventListener('pagehide',stop);
render();
