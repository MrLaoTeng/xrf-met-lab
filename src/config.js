// keV, rounded NIST direct experimental values. Other coefficients are illustrative.
export const elements = {
  Al: {z:13, name:'铝', series:'K', edge:1.559893, a:1.486708, a2:1.486295, b:1.55757},
  Si: {z:14, name:'硅', series:'K', edge:1.84005, a:1.739985, a2:1.739394, b:1.83596},
  Ti: {z:22, name:'钛', series:'K', edge:4.96458, a:4.510899, a2:4.50492, b:4.931827},
  V: {z:23, name:'钒', series:'K', edge:5.463757, a:4.952216, a2:4.944671, b:5.42732},
  Cr: {z:24, name:'铬', series:'K', edge:5.989017, a:5.414804, a2:5.405538, b:5.946823},
  Mn: {z:25, name:'锰', series:'K', edge:6.537667, a:5.898801, a2:5.887686, b:6.490585},
  Fe: {z:26, name:'铁', series:'K', edge:7.110747, a:6.404006, a2:6.391026, b:7.058175},
  Co: {z:27, name:'钴', series:'K', edge:7.708776, a:6.930378, a2:6.915538, b:7.649445},
  Ni: {z:28, name:'镍', series:'K', edge:8.331486, a:7.478252, a2:7.461034, b:8.264775},
  Cu: {z:29, name:'铜', series:'K', edge:8.980476, a:8.047823, a2:8.027842, b:8.905413},
  Zn: {z:30, name:'锌', series:'K', edge:9.660755, a:8.638906, a2:8.615823, b:9.57203},
  Ge: {z:32, name:'锗', series:'K', edge:11.10376, a:9.88652, a2:9.85542, b:10.98219},
  Zr: {z:40, name:'锆', series:'L', edge:2.2223, a:2.042489, a2:2.04019, b:2.124394, betaEdge:2.30536},
  Mo: {z:42, name:'钼', series:'L', edge:2.52356, a:2.293187, a2:2.289875, b:2.394831, betaEdge:2.6273},
  Ru: {z:44, name:'钌', series:'L', edge:2.83777, a:2.558579, a2:2.55433, b:2.683263, betaEdge:2.9661},
  Pd: {z:46, name:'钯', series:'L', edge:3.17301, a:2.838638, a2:2.833312, b:2.99025, betaEdge:3.33035},
  Ag: {z:47, name:'银', series:'L', edge:3.35096, a:2.98434, a2:2.97824, b:3.150974, betaEdge:3.52583},
  Sn: {z:50, name:'锡', series:'L', edge:3.92884, a:3.444011, a2:3.437356, b:3.662839, betaEdge:4.15727},
  Hf: {z:72, name:'铪', series:'L', edge:9.558286, a:7.89908, a2:7.8447, b:9.0228, betaEdge:10.735875},
  Ta: {z:73, name:'钽', series:'L', edge:9.8767, a:8.14617, a2:8.08793, b:9.34319, betaEdge:11.1325},
  W: {z:74, name:'钨', series:'L', edge:10.2001, a:8.398242, a2:8.33534, b:9.672575, betaEdge:11.5386},
  Pt: {z:78, name:'铂', series:'L', edge:11.562755, a:9.44239, a2:9.36196, b:11.07084, betaEdge:13.271894},
  Au: {z:79, name:'金', series:'L', edge:11.919694, a:9.71344, a2:9.62805, b:11.44245, betaEdge:13.734194}
};
// Formula, signal element, training density, mass fraction, example.
export const films = {
  Ti:['Ti',4.50,1,'黏附层'], Cu:['Cu',8.95,1,'金属互连'], Al:['Al',2.70,1,'互连与焊盘'],
  W:['W',19.25,1,'接触孔填充监控片'], Co:['Co',8.9,1,'接触与互连'], Ru:['Ru',12.35,1,'电极与互连'],
  Ta:['Ta',16.65,1,'阻挡层'], Mo:['Mo',10.25,1,'金属电极'], Ni:['Ni',8.9,1,'接触金属'],
  Hf:['Hf',13.3,1,'铪金属对照'], Zr:['Zr',6.5,1,'锆金属对照'], Ge:['Ge',5.3,1,'锗薄膜'],
  TiN:['Ti',5.2,.774,'DRAM 电容电极'], TaN:['Ta',14.3,.928,'铜互连阻挡层'],
  WN:['W',15.6,.929,'氮化物阻挡层'], AlN:['Al',3.25,.658,'绝缘与散热层'],
  HfO2:['Hf',9.7,.848,'高介电常数栅介质'], ZrO2:['Zr',5.7,.740,'DRAM 电容介质'],
  Al2O3:['Al',3.2,.529,'介质与钝化层'], TiO2:['Ti',4.2,.599,'高介电常数介质'],
  Ta2O5:['Ta',8.2,.819,'电容介质'], ZnO:['Zn',5.6,.803,'氧化物半导体'],
  Au:['Au',19.3,1,'键合与电镀'], Ag:['Ag',10.5,1,'导电层'], Sn:['Sn',7.3,1,'焊料对照'],
  Pd:['Pd',12,1,'镀层'], Pt:['Pt',21.45,1,'电极'], Cr:['Cr',7.2,1,'黏附层'],
  V:['V',6.1,1,'金属对照'], Mn:['Mn',7.2,1,'金属对照'], Fe:['Fe',7.85,1,'金属对照'], Zn:['Zn',7.15,1,'金属镀层']
};
export const lineOf=film=>elements[films[film][0]];
export const edgeName=el=>el.series==='K'?'K':'L₃';
export function withFilm(p,metal){
  const density=films[metal][1];
  return {...p,metal,density,assumed:density};
}
export const suggested=metal=>Math.min(15,Math.ceil((lineOf(metal).betaEdge||lineOf(metal).edge)*1.15));
export const controls = {
  thickness:['薄膜厚度','nm',0,150,1,30],
  density:['样品密度','g/cm³',2,22,0.05,4.5],
  energy:['单色光子能量','keV',1,15,0.01,8],
  flux:['相对通量','×',0.1,3,0.1,1],
  time:['有效采集时间','s',1,120,1,10],
  width:['能量分辨率 FWHM','eV',60,300,5,135],
  assumed:['反演假设密度','g/cm³',2,22,0.05,4.5]
};
export const recipes = {
  film:['薄膜测厚','film','固定密度，将 Ti 厚度从 10 调到 100 nm。对比 Kα 净面积和反演值，观察强度增长逐渐放缓。',{}],
  edge:['跨越吸收边','edge','先观察 4.80 keV，再调到 5.50 keV。即使光子能量高于 Ti Kα，也可能无法激发 Ti K 壳。',{energy:4.8}],
  fingerprint:['元素识别','atom','保持 12 keV，切换 Ti 和 Cu。对照理论标记观察峰位，注意始终存在的 Si 衬底信号。',{energy:12}],
  resolution:['分辨相邻峰','detector','选取薄膜峰区，将 FWHM 从 60 调至 300 eV。观察 Kβ 与 Kα 的重叠和峰高变化。',{width:60}],
  noise:['计数与重复性','noise','分别用 1 s 和 60 s 连测十次，比较各批的膜厚标准差。小样本会波动。',{time:1}],
  density:['密度偏差','density','比较 20 nm × 4.50 和 25 nm × 3.60。保持假设密度 4.50，判断设备能否区分两者。',{thickness:20}],
  copper:['互连监控片','process','模拟平坦 Cu 监控片。比较不同厚度的信号，思考为什么不能据此判定图形晶圆的局部填充。',{metal:'Cu',density:8.95,assumed:8.95,energy:12}],
  electrode:['TiN 电极','process','固定 TiN 参考谱后切换到 Ti，将样品密度调回 5.20。保持厚度相同，观察 Ti 质量分数对峰面积的影响。',withFilm({thickness:15},'TiN')],
  highk:['高 k 介质','process','固定 HfO₂ 的光谱，再选 ZrO₂。查看两种金属 Lα 的位置。不能根据一条谱独立确定氧含量。',withFilm({thickness:8,energy:13},'HfO2')],
  tungsten:['钨接触层','edge','把能量从 10 调至 11、12 keV。分别观察 W Lα 和 Lβ₁ 的激发阈值。',withFilm({energy:10},'W')],
  source:['通量与计数','source','把相对通量从 1 调到 2。比较总计数和峰位，再检查归一化后的膜厚。',{}]
};
export function defaults(id='film'){
  if(!Object.hasOwn(recipes,id)) throw Error('未知实验');
  return {metal:'Ti',...Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,v[5]])),...recipes[id][3]};
}
export function validate(p){
  if(typeof p?.metal!=='string'||!Object.hasOwn(films,p.metal)) throw Error('样品无效');
  const out={metal:p.metal};
  for(const [key,[label,,lo,hi,step]] of Object.entries(controls)){
    const n=p[key];
    if(!Number.isFinite(n)||n<lo||n>hi||Math.abs(Math.round(n/step)-n/step)>1e-6) throw Error(label+' 超出范围或步长不符');
    out[key]=n;
  }
  return out;
}
