// keV, rounded NIST direct experimental values. Other coefficients are illustrative.
export const elements = {
  Si: {z:14, edge:1.84005, a:1.739985, a2:1.739394, b:1.83596},
  Ti: {z:22, edge:4.96458, a:4.510899, a2:4.504920, b:4.931827},
  Cu: {z:29, edge:8.980476, a:8.047823, a2:8.027842, b:8.905413}
};
export const controls = {
  thickness:['薄膜厚度','nm',0,150,1,30],
  density:['样品密度','g/cm³',2,10,0.05,4.5],
  energy:['单色光子能量','keV',1,15,0.01,8],
  flux:['相对通量','×',0.1,3,0.1,1],
  time:['有效采集时间','s',1,120,1,10],
  width:['能量分辨率 FWHM','eV',60,300,5,135],
  assumed:['反演假设密度','g/cm³',2,10,0.05,4.5]
};
export const recipes = {
  film:['薄膜测厚','film','固定密度，将 Ti 厚度从 10 调到 100 nm。对比 Kα 净面积和反演值，观察强度增长逐渐放缓。',{}],
  edge:['跨越吸收边','edge','先观察 4.80 keV，再调到 5.50 keV。即使光子能量高于 Ti Kα，也可能无法激发 Ti K 壳。',{energy:4.8}],
  fingerprint:['元素识别','atom','保持 12 keV，切换 Ti 和 Cu。对照理论标记观察峰位，注意始终存在的 Si 衬底信号。',{energy:12}],
  resolution:['分辨相邻峰','detector','选取薄膜峰区，将 FWHM 从 60 调至 300 eV。观察 Kβ 与 Kα 的重叠和峰高变化。',{width:60}],
  noise:['计数与重复性','noise','分别用 1 s 和 60 s 连测十次，比较各批的膜厚标准差。小样本会波动。',{time:1}],
  density:['密度偏差','density','比较 20 nm × 4.50 和 25 nm × 3.60。保持假设密度 4.50，判断设备能否区分两者。',{thickness:20}],
  copper:['互连监控片','process','模拟平坦 Cu 监控片。比较不同厚度的信号，思考为什么不能据此判定图形晶圆的局部填充。',{metal:'Cu',density:8.95,assumed:8.95,energy:12}],
  source:['通量与计数','source','把相对通量从 1 调到 2。比较总计数和峰位，再检查归一化后的膜厚。',{}]
};
export function defaults(id='film'){
  if(!Object.hasOwn(recipes,id)) throw Error('未知实验');
  return {metal:'Ti',...Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,v[5]])),...recipes[id][3]};
}
export function validate(p){
  if(!['Ti','Cu'].includes(p?.metal)) throw Error('样品无效');
  const out={metal:p.metal};
  for(const [key,[label,,lo,hi,step]] of Object.entries(controls)){
    const n=p[key];
    if(!Number.isFinite(n)||n<lo||n>hi||Math.abs(Math.round(n/step)-n/step)>1e-6) throw Error(label+' 超出范围或步长不符');
    out[key]=n;
  }
  return out;
}
