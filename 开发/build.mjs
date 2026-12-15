// Build both distributions from the same HTML, styles and game code.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const read=(path,enc='utf8')=>readFileSync(new URL(path,import.meta.url),enc);
const images=new Map();
function inline(path) {
  if(!images.has(path))images.set(path,'data:image/webp;base64,'+read(path,'base64'));
  return images.get(path);
}
const template=read('index.html')
  .replace('<meta charset="utf-8">',()=>'<meta charset="utf-8">\n<!--\n'+read('../LICENSE').trim()+'\n-->')
  .replace(/<link rel="stylesheet" href="([\w-]+\.css)">/g,(_,url)=>'<style>'+read(url)+'</style>')
  .replace(/<script src="(src\/[\w-]+\.js)"><\/script>/g,(_,url)=>'<script>\n'+read(url).replace(/<\/script/gi,'<\\/script')+'\n</script>');
// The site paints the board before large images arrive. CSS requests only
// the active scene, and the picker thumbnails are fetched on first use.
if(process.argv.includes('--pages')){
  const out=new URL('./output/pages/',import.meta.url);
  mkdirSync(new URL('assets/',out),{recursive:true});
  const page=template.replace(/assets\/[\w-]+\.webp/g,file=>{
    const data=read(file,null);
    const hash=createHash('sha256').update(data).digest('hex').slice(0,12);
    const path=file.replace('.webp','-'+hash+'.webp');
    writeFileSync(new URL(path,out),data);
    images.set(file,path);
    return path;
  });
  writeFileSync(new URL('index.html',out),page);
  writeFileSync(new URL('.nojekyll',out),'');
  writeFileSync(new URL('LICENSE',out),read('../LICENSE'));
  console.log('已生成网页版，首页 '+(Buffer.byteLength(page)/1024).toFixed(1)+' KiB，'+images.size+' 个独立图像。');
}else{
  const page=template.replace(/assets\/[\w-]+\.webp/g,inline);
  if((page.match(/data:image\/webp;base64,/g)||[]).length!==images.size)throw Error('Duplicate image asset');
  if (page.includes('assets/') || /<script src|<link rel="stylesheet"/.test(page))throw Error('Incomplete bundle');
  const path=new URL('../五子连珠.html',import.meta.url);
  writeFileSync(path,page);
  console.log('已生成 '+decodeURI(path.pathname)+'，共 '+images.size+' 个内嵌图像，'+(Buffer.byteLength(page)/1048576).toFixed(2)+' MiB。');
}
