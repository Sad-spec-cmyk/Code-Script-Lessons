import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

export async function optimizeImages(root,out) {
  await fs.mkdir(path.join(out,'icon'),{recursive:true});
  const assets={};
  for(const name of await fs.readdir(path.join(root,'icon'))) {
    if(!name.endsWith('.png'))continue;
    const source=path.join(root,'icon',name);
    const metadata=await sharp(source).metadata();
    const stem=name.slice(0,-4);
    const originalBytes=(await fs.stat(source)).size;
    const widths=[Math.min(252,metadata.width),Math.min(504,metadata.width)];
    const variants=[];
    for(const width of [...new Set(widths)]) {
      const filename=`${stem}-${width}.webp`;
      const info=await sharp(source).resize({width,withoutEnlargement:true}).webp({lossless:true,effort:6}).toFile(path.join(out,'icon',filename));
      variants.push({file:filename,width,bytes:info.size});
    }
    assets[`icon/${name}`]={width:metadata.width,height:metadata.height,originalBytes,variants};
  }
  await sharp(path.join(root,'icon','index.png')).resize({width:1200,height:630,fit:'contain',background:'#f6f7f8'}).png({compressionLevel:9}).toFile(path.join(out,'icon','social.png'));
  return assets;
}
export function applyImages(doc,prefix,assets) {
  for(const img of doc.querySelectorAll('img[src]')) {
    const original=img.getAttribute('src');const key=original.replace(/^(\.\.\/)+/,'');const asset=assets[key];
    if(!asset)continue;
    img.src=prefix+'icon/'+asset.variants[0].file;
    img.setAttribute('srcset',asset.variants.map(v=>`${prefix}icon/${v.file} ${v.width}w`).join(', '));
    img.setAttribute('sizes',`${img.getAttribute('width')||252}px`);
    if(!img.hasAttribute('width'))img.width=asset.width;
    if(!img.hasAttribute('height'))img.height=asset.height;
  }
}
