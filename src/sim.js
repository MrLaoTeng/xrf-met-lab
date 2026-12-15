import {header,$,fmt,save} from './common.js';
import {defaults,validate,recipes,controls,films,lineOf,edgeName,withFilm,suggested} from './config.js';
import {forward,acquire,bin} from './physics.js';
import {analyze,settings,summary} from './analysis.js';
import {plot} from './plot.js';
header(2);
const url=new URLSearchParams(location.search);
let recipe=Object.hasOwn(recipes,url.get('recipe'))?url.get('recipe'):'film';
let p=defaults(recipe),y,ref=null,seed=0,readAt,log=false,zoom=false,roi=true,records=[];
if(Object.hasOwn(films,url.get('film')))p=withFilm(p,url.get('film'));
if(url.has('energy')){
  try{p=validate({...p,energy:+url.get('energy'),thickness:url.has('bare')?0:p.thickness})}catch{}
}
$('lab').innerHTML=`<div class="row bar"><label>实验 <select id="recipe">${Object.entries(recipes).map(([id,[name]],i)=>'<option value="'+id+'">'+String(i+1).padStart(2,'0')+' · '+name+'</option>').join('')}</select></label>
<div class="buttons"><button id="pin">固定对比</button><button id="ten">连测 10 次</button><button id="acquire" class="primary">▶　采集</button></div></div>
<div class="work"><div class="observation"><div class="screen">
<div class="row"><strong>能量光谱 <small id="state"></small></strong><div class="buttons"><button id="roi" aria-pressed="true">ROI</button><button id="log">Log</button><button id="zoom">峰区</button></div></div>
<canvas id="chart" aria-label="XRF 光谱，横轴能量，纵轴计数。虚线标记理论峰位"></canvas>
<div class="row legend"><span id="cursor">移动或轻触光谱读取能道</span><span id="compare"></span></div></div>
<section class="out">
<div class="metrics"><div><label id="area">α 净面积</label><b id="net"></b></div><div><label>总计数率</label><b id="cps"></b></div><div><label>反演膜厚</label><b id="nm"></b></div><div><label>估计值 − 真值</label><b id="error"></b></div></div>
<div class="row"><span id="status" role="status"></span><button id="results">记录 (0)</button></div></section></div>
<section class="panel"><div class="row"><h2>实验参数</h2><button id="reset">恢复预设</button></div>
<div id="task"></div><div id="params"></div>
<details open><summary>谱峰分析</summary><p id="analysis"></p></details>
<details><summary>模型说明</summary><p>Si 衬底上的单层膜。化合物按固定目标元素质量分数计算，不生成 N/O 谱线，不反演未知成分。单色激发，固定几何。NIST 谱线能量 + 教学饱和曲线 + 高斯响应。虚线为参考能量，不代表检出。预览为期望谱，采集按有效时间瞬时生成泊松计数。</p><p>α₁ ±0.20 keV 窗口扣除已知连续背景与拟合 Si 贡献，再按预设模板校正，净值须大于 3√背景。使用预设响应曲线和假设密度反演。仅限教学，不能用于生产。</p></details>
<details><summary>文件与导出</summary><div class="buttons"><button id="csv">光谱 CSV</button><button id="png">谱图 PNG</button><button id="export">导出 Recipe</button><button id="import">导入 Recipe</button><input type="file" id="file" accept=".json" hidden></div><p id="fileInfo" role="status"></p></details>
</section></div>
<dialog id="modal"><div class="row"><h2>本次会话 · 采集记录</h2><button id="close">关闭</button></div><p id="stats"></p><div class="scroll"><table><thead><tr><th>序号</th><th>材料</th><th>真值 nm</th><th>反演 nm</th><th>误差 nm</th><th>α 净面积</th></tr></thead><tbody id="rows"></tbody></table></div><p>仅保留最近 1000 条，刷新页面清空。失败项不参加统计。</p><button id="report" class="primary">导出记录 CSV</button></dialog>`;
const canvas=$('chart');
let batch=[];
function draw(){
  readAt=plot(canvas,y,p,ref?.y,zoom,log,roi);
}
function display(acquired=false){
  if(!acquired)y=forward(p);
  const a=analyze(y,settings(p));
  $('state').textContent=acquired?'采集 #'+seed:'实时预览';
  $('net').textContent=fmt(a.net,0);
  $('cps').textContent=fmt(y.reduce((s,v)=>s+v,0)/p.time,0)+' cps';
  $('nm').textContent=fmt(a.nm)+' nm';
  $('status').parentElement.dataset.value=$('nm').textContent;
  $('error').textContent=(a.reason?'—':fmt(a.nm-p.thickness))+' nm';
  $('status').textContent=a.reason||('真值 '+p.thickness+' nm · '+(acquired?'已记录':'教学期望谱'));
  const el=lineOf(p.metal),[target,,weight,use]=films[p.metal];
  $('area').textContent=target+' '+el.series+'α 净面积';
  $('filmInfo').textContent=use+' · '+target+' 质量分数 '+fmt(weight*100,1)+'%（预设） · '+edgeName(el)+' 边 '+fmt(el.edge,3)+' keV'+(el.betaEdge?' · L₂ 边 '+fmt(el.betaEdge,3)+' keV':'')+(weight<1?'。只模拟金属信号，未模拟 N/O 谱线。':'');
  $('excite').hidden=p.energy>(el.betaEdge||el.edge);
  $('excite').textContent='调至 '+suggested(p.metal)+' keV 激发';
  $('analysis').textContent=target+' '+el.series+'α₁ '+fmt(el.a,3)+' keV　·　'+edgeName(el)+' 边 '+fmt(el.edge,3)+' keV。ROI 总计数 '+fmt(a.gross,1)+'，背景含 Si 贡献 '+fmt(a.bg,1)+'。反演面密度 '+fmt(a.mass,3)+' μg/cm²。';
  $('compare').textContent=ref?'━ 对比 '+ref.label:'';
  $('pin').textContent=ref?'取消对比':'固定对比';
  $('cursor').textContent='虚线 · 理论峰位';
  $('results').textContent='记录 ('+records.length+')';
  draw();
}
function input(key){
  const [label,unit,lo,hi,step]=controls[key];
  return `<div class="control"><label for="${key}">${label}</label><div><input aria-label="${label} 数值" id="${key}Val" type="number" min="${lo}" max="${hi}" step="${step}" value="${p[key]}"> ${unit}</div><input id="${key}" type="range" min="${lo}" max="${hi}" step="${step}" value="${p[key]}"></div>`;
}
function init(){
  $('recipe').value=recipe;
  const [,lesson,note]=recipes[recipe];
  const task=p.metal===defaults(recipe).metal||['electrode','highk'].includes(recipe)?note:
    '自选膜层 '+p.metal+' / Si · 保持入射能量不变，比较峰位与强度。切换材料会重设密度，恢复预设可回到原实验。';
  $('task').innerHTML=task+' <a href="index.html#'+lesson+'">相关课程 ↗</a>';
  $('params').innerHTML=`<h4>01　样品真值</h4><label class="row">膜层 / 衬底<select id="metal">${['半导体与互连','氮化物与氧化物','封装与常见金属'].map((group,i)=>'<optgroup label="'+group+'">'+Object.keys(films).slice([0,12,22][i],[12,22,32][i]).map(m=>'<option value="'+m+'">'+m+' / Si</option>').join('')+'</optgroup>').join('')}</select></label><p id="filmInfo" class="muted"></p><button id="excite"></button>
  ${input('thickness')}${input('density')}<h4>02　激发与采集</h4>${input('energy')}${input('flux')}${input('time')}${input('width')}<h4>03　量测模型</h4>${input('assumed')}`;
  $('metal').value=p.metal;
  $('metal').onchange=()=>{p=withFilm(p,$('metal').value);init()};
  $('excite').onclick=()=>{p.energy=suggested(p.metal);init()};
  for(const key of Object.keys(controls)){
    const slider=$(key),field=$(key+'Val');
    slider.oninput=()=>{p[key]=+slider.value;field.value=p[key];display()};
    field.onchange=()=>{
      if(!field.value||!field.validity.valid){field.value=p[key];$('status').textContent='超出范围或步长不符，已恢复';return}
      slider.value=field.value;slider.oninput();
    };
  }
  display();
}
function reset(){
  recipe=$('recipe').value;
  p=defaults(recipe);ref=null;init();
}
$('recipe').onchange=reset;$('reset').onclick=reset;
function collect(n){
  const expected=forward(p);
  batch=[];
  for(let i=0;i<n;i++){
    y=acquire(expected,++seed);
    const a=analyze(y,settings(p));
    const row={seed,recipe,...p,...a,error:a.reason?null:a.nm-p.thickness};
    batch.push(row);records.push(row);
  }
  records=records.slice(-1000);display(true);
  if(n>1)showRecords();
}
$('ten').onclick=()=>collect(10);
$('acquire').onclick=()=>collect(1);
function showRecords(){
  const {n,mean,sd}=summary(batch.map(r=>r.nm));
  $('stats').textContent='最近一批 · 有效 '+n+' / '+batch.length+'　均值 '+fmt(mean,3)+' nm　样本标准差 '+fmt(sd,3)+' nm';
  $('rows').innerHTML=records.slice().reverse().map(r=>'<tr>'+[r.seed,r.metal,r.thickness,r.reason||fmt(r.nm),fmt(r.error),fmt(r.net,0)].map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
  $('report').disabled=!records.length;
  $('modal').showModal();
}
$('results').onclick=showRecords;$('close').onclick=()=>$('modal').close();
$('pin').onclick=()=>{
  ref=ref?null:{y:y.slice(),label:p.metal+' '+p.thickness+' nm · '+p.time+' s'};
  $('pin').textContent=ref?'取消对比':'固定对比';
  $('compare').textContent=ref?'━ 对比 '+ref.label:'';
  draw();
};
for(const key of ['log','roi','zoom'])$(key).onclick=()=>{
  const v=key==='log'?(log=!log):key==='zoom'?(zoom=!zoom):(roi=!roi);
  $(key).setAttribute('aria-pressed',v);draw();
};
canvas.onpointermove=canvas.onpointerdown=e=>{
  if(!readAt)return;
  const i=readAt(e.clientX-canvas.getBoundingClientRect().left);
  $('cursor').textContent=fmt(i*bin)+' keV · '+fmt(y[i],1)+' ct';
};
$('csv').onclick=()=>save('xrf-spectrum.csv','energy_keV,counts,mode,seed,model\n'+Array.from(y,(v,i)=>[fmt(i*bin),v,$('state').textContent.startsWith('采集')?'sample':'expected',$('state').textContent.startsWith('采集')?seed:'','teaching-v1.0-preview2'].join(',')).join('\n'),'text/csv');
$('png').onclick=()=>{
  const copy=document.createElement('canvas');copy.width=canvas.width;copy.height=canvas.height+44;
  const ctx=copy.getContext('2d');ctx.fillStyle='#10263a';ctx.fillRect(0,0,copy.width,copy.height);
  ctx.drawImage(canvas,0,0);ctx.fillStyle='white';ctx.font='13px sans-serif';
  ctx.fillText('XRF MET Lab · 教学合成 · '+$('state').textContent+' · '+p.metal+' / Si '+(log?'Log':'Linear')+' '+$('compare').textContent,10,canvas.height+24,canvas.width-20);
  const a=document.createElement('a');a.href=copy.toDataURL();a.download='xrf-spectrum.png';a.click();
};
$('report').onclick=()=>save('xrf-teaching-records.csv','\ufeff'+Object.keys(records[0]).join(',')+'\n'+records.map(r=>Object.values(r).join(',')).join('\n'),'text/csv');
$('export').onclick=()=>save('xrf-recipe.json',JSON.stringify({schema:'xrf-1',recipe,p},null,2),'application/json');
$('import').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  try{
    const file=e.target.files[0];
    if(!file||file.size>100000)throw Error('文件过大或为空');
    const data=JSON.parse(await file.text());
    if(data.schema!=='xrf-1'||typeof data.recipe!=='string'||!Object.hasOwn(recipes,data.recipe))throw Error('不支持的 Recipe');
    p=validate(data.p);recipe=data.recipe;ref=null;init();$('fileInfo').textContent='已加载本地参数';
  }catch(err){$('fileInfo').textContent='导入失败 · '+err.message}
  e.target.value='';
};
init();
new ResizeObserver(draw).observe(canvas);
