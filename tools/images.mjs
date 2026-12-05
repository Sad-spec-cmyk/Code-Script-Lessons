import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import sharp from 'sharp';

const iconWidths=[128,192,252,504];
const transparent={r:0,g:0,b:0,alpha:0};

export async function optimizeImages(root,out) {
  await fs.mkdir(path.join(out,'icon'),{recursive:true});
  const assets={};
  for(const name of await fs.readdir(path.join(root,'icon'))) {
    if(!name.endsWith('.png'))continue;
    const source=path.join(root,'icon',name);
    const metadata=await sharp(source).metadata();
    const stem=name.slice(0,-4);
    const originalBytes=(await fs.stat(source)).size;
    // Keep the existing square card slot, but contain non-square artwork rather
    // than stretching it. Cap the canvas at the longest source side: small
    // source icons do not gain detail from an artificially upscaled 2x file.
    const sourceSide=Math.max(metadata.width,metadata.height);
    const widths=iconWidths.map(width=>Math.min(width,sourceSide));
    const variants=[];
    for(const width of [...new Set(widths)]) {
      const resized=sharp(source).resize({width,height:width,fit:'contain',background:transparent,withoutEnlargement:true});
      const [lossy,lossless]=await Promise.all([
        resized.clone().webp({quality:82,alphaQuality:100,smartSubsample:true,effort:4}).toBuffer({resolveWithObject:true}),
        resized.clone().webp({lossless:true,effort:4}).toBuffer({resolveWithObject:true})
      ]);
      // Flat-color artwork sometimes compresses better losslessly; photo-like
      // icons benefit from quality-controlled lossy RGB with intact alpha.
      const encoded=lossless.data.length<lossy.data.length?lossless:lossy;
      const hash=createHash('sha256').update(encoded.data).digest('hex').slice(0,10);
      const filename=`${stem}-${width}-${hash}.webp`;
      await fs.writeFile(path.join(out,'icon',filename),encoded.data);
      const {info}=encoded;
      variants.push({file:filename,width:info.width,height:info.height,bytes:encoded.data.length,lossless:encoded===lossless});
    }
    const favicon=await sharp(source)
      .resize({width:32,height:32,fit:'contain',background:transparent})
      .png({compressionLevel:9,palette:true,quality:90})
      .toBuffer();
    const faviconHash=createHash('sha256').update(favicon).digest('hex').slice(0,10);
    const faviconFile=`${stem}-favicon-32-${faviconHash}.png`;
    await fs.writeFile(path.join(out,'icon',faviconFile),favicon);
    assets[`icon/${name}`]={width:metadata.width,height:metadata.height,originalBytes,variants,faviconFile,faviconBytes:favicon.length};
  }
  await sharp(path.join(root,'icon','index.png')).resize({width:1200,height:630,fit:'contain',background:'#f6f7f8'}).png({compressionLevel:9}).toFile(path.join(out,'icon','social.png'));
  // Keep the existing generic alias for integrations using the site logo.
  await fs.copyFile(path.join(out,'icon',assets['icon/index.png'].faviconFile),path.join(out,'icon','favicon-32.png'));
  return assets;
}
export function applyImages(doc,prefix,assets) {
  for(const link of doc.querySelectorAll('link[rel~="icon"][href]')) {
    const key=link.getAttribute('href').replace(/^(\.\.\/)+/,'');
    const asset=assets[key];
    if(!asset?.faviconFile)continue;
    link.setAttribute('href',prefix+'icon/'+asset.faviconFile);
    link.setAttribute('type','image/png');
    link.setAttribute('sizes','32x32');
  }
  for(const img of doc.querySelectorAll('img[src]')) {
    const original=img.getAttribute('src');const key=original.replace(/^(\.\.\/)+/,'');const asset=assets[key];
    if(!asset)continue;
    const declaredWidth=Number.parseInt(img.getAttribute('width'),10);
    const displayWidth=Number.isFinite(declaredWidth)&&declaredWidth>0?declaredWidth:252;
    const fallback=asset.variants.find(variant=>variant.width>=displayWidth)||asset.variants.at(-1);
    img.src=prefix+'icon/'+fallback.file;
    img.setAttribute('srcset',asset.variants.map(v=>`${prefix}icon/${v.file} ${v.width}w`).join(', '));
    // Mobile: section padding 24px + card borders 2px + visual padding 36px.
    // At the two/three-column breakpoints the slot is already wider than 252px.
    img.setAttribute('sizes',img.closest('.language-visual')
      ? `(max-width: ${displayWidth+62}px) calc(100vw - 62px), ${displayWidth}px`
      : `${displayWidth}px`);
    img.width=displayWidth;
    img.height=displayWidth;
  }
}
