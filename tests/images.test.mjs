import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import {JSDOM} from 'jsdom';
import {optimizeImages,applyImages} from '../tools/images.mjs';

// libvips' file cache can retain fixture handles on Windows after metadata reads.
sharp.cache(false);

async function scratch(callback) {
  const parent=await fs.realpath(os.tmpdir());
  const directory=await fs.mkdtemp(path.join(parent,'lessons-images-'));
  try {return await callback(directory);}
  finally {
    const resolved=await fs.realpath(directory);
    assert.equal(path.dirname(resolved),parent);
    assert.ok(path.basename(resolved).startsWith('lessons-images-'));
    await fs.rm(resolved,{recursive:true,force:true,maxRetries:3,retryDelay:50});
  }
}

test('responsive icon files keep transparent square slots without stretching artwork or upscaling small sources',async()=>{
  await scratch(async root=>{
    const icon=path.join(root,'icon');const out=path.join(root,'dist');
    await fs.mkdir(icon,{recursive:true});
    await sharp({create:{width:300,height:150,channels:4,background:{r:255,g:0,b:0,alpha:1}}}).png().toFile(path.join(icon,'Wide.png'));
    await sharp({create:{width:96,height:48,channels:4,background:{r:0,g:128,b:255,alpha:1}}}).png().toFile(path.join(icon,'Tiny.png'));
    await sharp({create:{width:600,height:600,channels:4,background:{r:0,g:0,b:0,alpha:0}}})
      .composite([{input:Buffer.from('<svg width="600" height="600"><defs><linearGradient id="g"><stop stop-color="#ffaf22"/><stop offset="1" stop-color="#924eff"/></linearGradient></defs><rect x="30" y="30" width="540" height="540" rx="25" fill="url(#g)"/></svg>')}])
      .png().toFile(path.join(icon,'index.png'));
    const assets=await optimizeImages(root,out);
    for(const asset of Object.values(assets)) {
      const faviconBytes=await fs.readFile(path.join(out,'icon',asset.faviconFile));
      const faviconMetadata=await sharp(faviconBytes).metadata();
      assert.equal(faviconMetadata.width,32);assert.equal(faviconMetadata.height,32);
      assert.equal(faviconMetadata.format,'png');
      const faviconHash=createHash('sha256').update(faviconBytes).digest('hex').slice(0,10);
      assert.ok(asset.faviconFile.endsWith(`-${faviconHash}.png`),'favicon name must follow its own encoded content');
      const widths=asset.variants.map(v=>v.width);
      assert.equal(new Set(widths).size,widths.length,'duplicate srcset candidates');
      assert.deepEqual(widths,[...widths].sort((a,b)=>a-b));
      for(const variant of asset.variants) {
        const metadata=await sharp(path.join(out,'icon',variant.file)).metadata();
        assert.equal(metadata.width,variant.width,'descriptor differs from encoded pixels');
        assert.equal(metadata.height,variant.width,'non-square encoded slot');
        assert.ok(variant.width<=Math.max(asset.width,asset.height),'source artwork was upscaled');
        assert.ok(variant.bytes>0);
        const bytes=await fs.readFile(path.join(out,'icon',variant.file));
        const hash=createHash('sha256').update(bytes).digest('hex').slice(0,10);
        assert.ok(variant.file.endsWith(`-${hash}.webp`),'asset name must invalidate cached bytes when the image changes');
      }
    }
    assert.deepEqual(assets['icon/Tiny.png'].variants.map(v=>v.width),[96]);
    assert.ok(assets['icon/index.png'].variants.some(v=>v.width===504),'missing 2x candidate for a 252px slot');
    const wide=assets['icon/Wide.png'].variants.find(v=>v.width===252);
    const {data,info}=await sharp(path.join(out,'icon',wide.file)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    const pixel=(x,y)=>Array.from(data.subarray((y*info.width+x)*4,(y*info.width+x)*4+4));
    assert.equal(pixel(126,0)[3],0,'transparent padding was filled');
    assert.equal(pixel(126,62)[3],0,'wide artwork was stretched vertically');
    assert.equal(pixel(126,64)[3],255,'wide artwork was cropped or shifted');
    assert.ok(pixel(126,126)[0]>240,'artwork color changed unexpectedly');
    const large=assets['icon/index.png'].variants.find(v=>v.width===252);
    const lossless=await sharp(path.join(icon,'index.png')).resize(252,252).webp({lossless:true}).toBuffer();
    assert.ok(large.bytes<lossless.length,'optimized icon should be smaller than its lossless counterpart');
    const social=await sharp(path.join(out,'icon','social.png')).metadata();
    assert.equal(social.width,1200);assert.equal(social.height,630);
    const favicon=await sharp(path.join(out,'icon','favicon-32.png')).metadata();
    assert.equal(favicon.width,32);assert.equal(favicon.height,32);
    const wideFavicon=await sharp(path.join(out,'icon',assets['icon/Wide.png'].faviconFile)).ensureAlpha().raw().toBuffer();
    const tinyFavicon=await sharp(path.join(out,'icon',assets['icon/Tiny.png'].faviconFile)).ensureAlpha().raw().toBuffer();
    const center=(16*32+16)*4;
    assert.ok(wideFavicon[center]>240&&wideFavicon[center+2]<10,'wide favicon must use its red source');
    assert.ok(tinyFavicon[center]<10&&tinyFavicon[center+2]>240,'tiny favicon must use its blue source');
  });
});

test('favicon links retain each guide artwork and leave existing SVG icons untouched',()=>{
  const dom=new JSDOM('<head><link rel="icon" href="../icon/Wide.png"><link rel="shortcut icon" href="../icon/Tiny.png"><link rel="icon" type="image/svg+xml" href="../icon/Ruby.svg"></head>');
  try {
    applyImages(dom.window.document,'../',{
      'icon/Wide.png':{faviconFile:'Wide-favicon-32-red.png'},
      'icon/Tiny.png':{faviconFile:'Tiny-favicon-32-blue.png'}
    });
    const [wide,tiny,svg]=dom.window.document.querySelectorAll('link[rel~="icon"]');
    assert.equal(wide.getAttribute('href'),'../icon/Wide-favicon-32-red.png');
    assert.equal(tiny.getAttribute('href'),'../icon/Tiny-favicon-32-blue.png');
    for(const link of [wide,tiny]){assert.equal(link.type,'image/png');assert.equal(link.getAttribute('sizes'),'32x32');}
    assert.equal(svg.getAttribute('href'),'../icon/Ruby.svg');
    assert.equal(svg.type,'image/svg+xml');
    assert.equal(svg.hasAttribute('sizes'),false);
  } finally {dom.window.close();}
});

test('image markup chooses a sharp fallback, correct square dimensions and responsive localized URLs',()=>{
  const dom=new JSDOM('<div class="language-visual"><img src="../icon/Wide.png" alt="Assembly" width="252" height="252"></div><img src="../icon/Tiny.png" width="252" height="126"><img src="../icon/Ruby.svg" width="252" height="252">');
  const assets={
    'icon/Wide.png':{width:600,height:300,variants:[128,192,252,504].map(width=>({file:`Wide-${width}.webp`,width,height:width,bytes:100}))},
    'icon/Tiny.png':{width:96,height:48,variants:[{file:'Tiny-96.webp',width:96,height:96,bytes:100}]}
  };
  try {
    applyImages(dom.window.document,'../',assets);
    const [wide,tiny,svg]=dom.window.document.images;
    assert.equal(wide.getAttribute('src'),'../icon/Wide-252.webp','fallback should not default to the smallest thumbnail');
    assert.equal(wide.getAttribute('sizes'),'(max-width: 314px) calc(100vw - 62px), 252px');
    assert.equal(wide.getAttribute('srcset'),'../icon/Wide-128.webp 128w, ../icon/Wide-192.webp 192w, ../icon/Wide-252.webp 252w, ../icon/Wide-504.webp 504w');
    assert.equal(wide.width,252);assert.equal(wide.height,252);
    assert.equal(wide.alt,'Assembly');
    assert.equal(tiny.getAttribute('src'),'../icon/Tiny-96.webp');
    assert.equal(tiny.height,252,'reserved dimensions should match the generated square canvas');
    assert.equal(svg.getAttribute('src'),'../icon/Ruby.svg','existing vector icons must remain intact');
  } finally {dom.window.close();}
});
