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
  // Small first-paint copies sit behind the opaque WebPs. The browser hides
  // them automatically once each full-size background has decoded.
  const looks=['wood','orbit','coast','ink'],rules=[];
  const preview=(selector,front,name)=>{
    const data=read('art/quick/'+name+'.webp','base64');
    rules.push(selector+"{background-image:"+front+",url('data:image/webp;base64,"+data+"')}");
  };
  for(const name of looks)preview('body.studio[data-skin='+name+'] .scene','var(--picture)',name);
  for(let i=1;i<=4;i++)preview('body[data-skin=cloud][data-scene="'+(i-1)+'"] .scene','var(--bg'+i+')','bg'+i);
  for(const name of [...looks,'cloud']){
    const url=images.get('assets/pick-'+name+'.webp');
    preview('#skinDeck [data-look='+name+'] .skin-thumb',"url('"+url+"')",'pick-'+name);
  }
  const tiny=id=>'data:image/webp;base64,'+read('art/quick/'+id+'.webp','base64');
  rules.push('body[data-skin=cloud] .brand img{aspect-ratio:3/1}',
    'body[data-skin=cloud] .brand img:not(.ready){opacity:0}',
    'body[data-skin=cloud] .brand:has(img:not(.ready)):before{content:"";position:absolute;left:0;width:90%;aspect-ratio:3/1;background:center/contain no-repeat url('+tiny('word')+')}');
  preview('body[data-skin=cloud] .spell:after',"url('"+images.get('assets/skills.webp')+"')",'skills');
  const firstPaint='<style id="quick-art">'+rules.join('\n')+'</style>';
  const loader='<script id="page-art">'+read('src/page-art.js')+'</script>';
  const web=page.replace('</head>',()=>firstPaint+'</head>').replace('<script>',()=>loader+'<script>')
    .replace(/(assets|foxes|regalia)\.src='(assets\/(toys|foxes|regalia)-[a-f0-9]+\.webp)'/g,(_,target,url,id)=>{
      const dims={toys:'',foxes:',780,390',regalia:',1086,362'};
      return "SiteArt.image("+target+",'"+url+"','"+tiny(id)+"'"+dims[id]+")";
    });
  writeFileSync(new URL('index.html',out),web);
  writeFileSync(new URL('.nojekyll',out),'');
  writeFileSync(new URL('LICENSE',out),read('../LICENSE'));
  console.log('已生成网页版，首页 '+(Buffer.byteLength(web)/1024).toFixed(1)+' KiB，'+images.size+' 个独立图像。');
}else{
  const page=template.replace(/assets\/[\w-]+\.webp/g,inline);
  if((page.match(/data:image\/webp;base64,/g)||[]).length!==images.size)throw Error('Duplicate image asset');
  if (page.includes('assets/') || /<script src|<link rel="stylesheet"/.test(page))throw Error('Incomplete bundle');
  const path=new URL('../五子连珠.html',import.meta.url);
  writeFileSync(path,page);
  console.log('已生成 '+decodeURI(path.pathname)+'，共 '+images.size+' 个内嵌图像，'+(Buffer.byteLength(page)/1048576).toFixed(2)+' MiB。');
}
