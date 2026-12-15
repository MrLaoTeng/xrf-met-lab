import {header,$} from './common.js';
import {lessons} from './lessons.js';
import {lessonArt} from './diagrams.js';
import {recipes} from './config.js';
header(0);
const done=new Set();
try{for(const l of lessons)if(JSON.parse(localStorage.getItem('xrf.lessons.v1')||'[]').includes(l[0]))done.add(l[0])}catch{}
const idx=i=>String(i+1).padStart(2,'0');
function show(){
  const i=Math.max(0,lessons.findIndex(l=>l[0]===location.hash.slice(1)));
  const [id,title,en,q,a,b,formula,c,quiz,opts,key,why,r]=lessons[i];
  $('catalog').innerHTML=`<div class="row"><strong>课程目录</strong><small>${done.size} / ${lessons.length}</small></div><progress max="${lessons.length}" value="${done.size}"></progress>`+
    lessons.map(([slug,name],j)=>`<a class="${i===j?'selected':''}" href="#${slug}"><b>${done.has(slug)?'✓':idx(j)}</b>${name}</a>`).join('')+
    '<div class="note">完成状态保存在当前浏览器。<br>可随时独立进入实验。</div>';
  $('lesson').innerHTML=`<small>LESSON ${idx(i)}　/　${en}</small><h1>${title}</h1><p class="lead">${q}</p>
    <div class="hero"><div class="blueprint">${lessonArt(id)}</div><div class="explain"><small>核心概念</small><p>${a}</p><div class="formula">${formula}</div></div></div>
    <div class="row action"><span>教学示意 · 非等比例</span><div>${i<2?'<a class="btn" href="atom.html">原子实验 ↗</a> ':''}<a class="btn primary" href="sim.html?recipe=${r}">${recipes[r][0]}实验 ↗</a></div></div>
    <h2>从物理机制到量测</h2><p>${b}</p><p>${c}</p>
    <section class="quiz"><small>随堂自测</small><h3>${quiz}</h3>${opts.map((o,k)=>'<button data-opt="'+k+'">'+o+'</button>').join(' ')}<div id="feedback" role="status"></div></section>
    <div class="row action"><button id="done">${done.has(id)?'✓ 已完成 · 撤销':'标记完成'}</button><a href="#${lessons[(i+1)%lessons.length][0]}">${i===lessons.length-1?'回到第一课':'下一课'} →</a></div>
    <details><summary>参考资料与适用范围</summary><p><a href="https://physics.nist.gov/PhysRefData/XrayTrans/" target="_blank" rel="noopener">NIST · X 射线跃迁能量</a>　<a href="https://physics.nist.gov/PhysRefData/XrayMassCoef/chap2.html" target="_blank" rel="noopener">NIST · 衰减关系</a>　<a href="https://www.itl.nist.gov/div898/handbook/eda/section3/eda366j.htm" target="_blank" rel="noopener">NIST · 泊松分布</a></p>案例为教学设定，简化关系与参数见源码 MODEL.md。合成结果不可用于生产判定。</details>`;
  document.querySelectorAll('[data-opt]').forEach(el=>el.onclick=()=>{
    $('feedback').textContent=(+el.dataset.opt===key?'回答正确。':'再想一想。')+why;
  });
  $('done').onclick=()=>{
    if(done.has(id))done.delete(id);else done.add(id);
    show();
    try{localStorage.setItem('xrf.lessons.v1',JSON.stringify([...done]))}catch{$('done').textContent+='（仅本次）'}
  };
}
window.onhashchange=()=>{show();window.scrollTo(0,0)};
show();
