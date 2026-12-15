// Build three self-contained HTML pages for offline use with file://.
// Static, named imports only. Production Pages continues to use native modules.
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const read=path=>readFileSync(path,'utf8');
const dir=process.argv[2]||'dist';
mkdirSync(dir,{recursive:true});
for(const [page,entry] of [['index','teach'],['atom','atom'],['sim','sim']]){
  const modules=new Set();
  function pack(file){
    if(modules.has(file))return '';
    modules.add(file);
    let before='';
    const body=read('src/'+file+'.js').replace(/^import .+ from '\.\/(\w+)\.js';/gm,(_,dep)=>{
      before+=pack(dep);
      return '';
    }).replace(/^export /gm,'');
    if(/^import |^export /m.test(body))throw Error(file+' 模块格式未支持');
    return before+'\n'+body+'\n';
  }
  const code=pack(entry);
  const html=read(page+'.html')
    .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
    .replace(/<script .*?<\/script>/,()=>'<script>"use strict";\n'+code+'</script>');
  writeFileSync(join(dir,page+'.html'),html);
}

writeFileSync(join(dir,'hub.html'),read('hub.html'));
