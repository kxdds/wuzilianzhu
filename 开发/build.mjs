// Single-file release, no npm packages, development server or CDN required.
import { readFileSync, writeFileSync } from 'node:fs';
const read=(path,enc='utf8')=>readFileSync(new URL(path,import.meta.url),enc);
const images=new Map();
function inline(path) {
  if(!images.has(path))images.set(path,'data:image/webp;base64,'+read(path,'base64'));
  return images.get(path);
}
let page=read('index.html')
  .replace('<meta charset="utf-8">',()=>'<meta charset="utf-8">\n<!--\n'+read('../LICENSE').trim()+'\n-->')
  .replace(/<link rel="stylesheet" href="([\w-]+\.css)">/g,(_,url)=>'<style>'+read(url)+'</style>')
  .replace(/<script src="(src\/[\w-]+\.js)"><\/script>/g,(_,url)=>'<script>\n'+read(url).replace(/<\/script/gi,'<\\/script')+'\n</script>');
// CSS variables share the same artwork between the board and the level map.
page=page.replace(/assets\/[\w-]+\.webp/g,inline);
if((page.match(/data:image\/webp;base64,/g)||[]).length!==images.size)throw Error('Duplicate image asset');
if (page.includes('assets/') || /<script src|<link rel="stylesheet"/.test(page))throw Error('Incomplete bundle');
const path=new URL('../五子连珠.html',import.meta.url);
writeFileSync(path,page);
console.log('已生成 '+decodeURI(path.pathname)+'，共 '+images.size+' 个内嵌图像，'+(Buffer.byteLength(page)/1048576).toFixed(2)+' MiB。');
