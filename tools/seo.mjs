import path from 'node:path';
import {guides,locales} from './ui.mjs';

export const guideTopics={
  html:['теги, форми й адаптивні зображення','tags, accessible forms and responsive images','теги, формы и адаптивные изображения','tag, formulir dan gambar responsif','タグ・フォーム・レスポンシブ画像'],
  css:['селектори, Grid і шари каскаду','selectors, Grid and cascade layers','селекторы, Grid и слои каскада','selektor, Grid dan lapisan cascade','セレクター・Grid・カスケードレイヤー'],
  javascript:['DOM, Promise та асинхронні запити','DOM, promises and async requests','DOM, Promise и асинхронные запросы','DOM, Promise dan permintaan asinkron','DOM・Promise・非同期リクエスト'],
  python:['синтаксис, генератори й потоки','syntax, generators and thread pools','синтаксис, генераторы и потоки','sintaks, generator dan thread pool','構文・ジェネレーター・スレッドプール'],
  csharp:['LINQ, колекції та async/await','LINQ, collections and async/await','LINQ, коллекции и async/await','LINQ, koleksi dan async/await','LINQ・コレクション・async/await'],
  cpp:['STL, RAII та безпека винятків','STL, RAII and exception safety','STL, RAII и безопасность исключений','STL, RAII dan keamanan pengecualian','STL・RAII・例外安全性'],
  java:['класи, Stream і пули потоків','classes, streams and thread pools','классы, Stream и пулы потоков','kelas, Stream dan thread pool','クラス・Stream・スレッドプール'],
  rust:['ownership, Result і канали','ownership, Result and channels','ownership, Result и каналы','ownership, Result dan kanal','所有権・Result・チャネル'],
  go:['помилки, goroutine та HTTP','errors, goroutines and HTTP','ошибки, goroutine и HTTP','error, goroutine dan HTTP','エラー・goroutine・HTTP'],
  ruby:['Enumerable, блоки та Mutex','Enumerable, blocks and Mutex','Enumerable, блоки и Mutex','Enumerable, blok dan Mutex','Enumerable・ブロック・Mutex'],
  swift:['Optional, Codable та actor','optionals, Codable and actors','Optional, Codable и actor','Optional, Codable dan actor','Optional・Codable・actor'],
  dart:['null safety, JSON та Future','null safety, JSON and futures','null safety, JSON и Future','null safety, JSON dan Future','null安全・JSON・Future'],
  assembler:['NASM x86-64, ABI та системні виклики','NASM x86-64, ABI and system calls','NASM x86-64, ABI и системные вызовы','NASM x86-64, ABI dan system call','NASM x86-64・ABI・システムコール'],
  c:['вказівники, strtol і керування пам’яттю','pointers, strtol and memory management','указатели, strtol и управление памятью','pointer, strtol dan manajemen memori','ポインター・strtol・メモリ管理'],
  sql:['JOIN, віконні функції й транзакції','joins, window functions and transactions','JOIN, оконные функции и транзакции','JOIN, fungsi window dan transaksi','JOIN・ウィンドウ関数・トランザクション'],
  json:['синтаксис, Schema та контракти API','syntax, Schema and API contracts','синтаксис, Schema и контракты API','sintaks, Schema dan kontrak API','構文・Schema・API契約'],
  typescript:['типи, union та перевірка даних','types, unions and runtime validation','типы, union и проверка данных','tipe, union dan validasi runtime','型・union・実行時検証'],
  php:['форми, PDO та транзакції','forms, PDO and transactions','формы, PDO и транзакции','formulir, PDO dan transaksi','フォーム・PDO・トランザクション'],
  powershell:['конвеєр, об’єкти й ShouldProcess','pipelines, objects and ShouldProcess','конвейер, объекты и ShouldProcess','pipeline, objek dan ShouldProcess','パイプライン・オブジェクト・ShouldProcess']
};
export const seoUi={
  uk:{read:'Читати урок',related:'Пов’язані матеріали',guide:'Довідник',breadcrumb:'Шлях сторінки',practice:'Перейти до практики',home:'Усі довідники',description:'Пояснення, приклади коду та практичні завдання від основ до складних рішень.'},
  en:{read:'Read the lesson',related:'Related learning materials',guide:'Guide',breadcrumb:'Breadcrumbs',practice:'Open practice',home:'All guides',description:'Explanations, code examples and practical exercises from fundamentals to advanced solutions.'},
  ru:{read:'Читать урок',related:'Связанные материалы',guide:'Справочник',breadcrumb:'Путь страницы',practice:'Перейти к практике',home:'Все справочники',description:'Объяснения, примеры кода и практические задания от основ до сложных решений.'},
  id:{read:'Baca pelajaran',related:'Materi terkait',guide:'Panduan',breadcrumb:'Jejak navigasi',practice:'Buka latihan',home:'Semua panduan',description:'Penjelasan, contoh kode dan latihan praktis dari dasar hingga solusi lanjutan.'},
  ja:{read:'レッスンを読む',related:'関連する教材',guide:'ガイド',breadcrumb:'パンくずリスト',practice:'練習問題へ',home:'すべてのガイド',description:'基礎から高度な問題解決まで、解説、コード例、実践課題で学べます。'}
};
export const route=(page,lang,lesson)=>`${lang==='uk'?'/':`/${lang}/`}${lesson?`lessons/${page}/${lesson}.html`:page==='index'?'':`${page}.html`}`;
export const fileRoute=(page,lang,lesson)=>route(page,lang,lesson).slice(1)+(page==='index'?'index.html':'');
export function relativeUrl(from,to) {
  const target=to.endsWith('/')?to+'index.html':to;
  const result=path.posix.relative(path.posix.dirname(from),target)||path.posix.basename(target);
  return result.endsWith('index.html')?result.slice(0,-10)||'./':result;
}
export function guideMetadata(page,lang,copy) {
  if(page==='index')return {title:copy.homeTitle,description:copy.description};
  const topic=guideTopics[page][locales.indexOf(lang)];
  return {title:`${guides[page]}: ${topic}`,description:`${guides[page]}: ${topic}. ${seoUi[lang].description}`};
}
const add=(doc,tag,attrs={},text)=>{
  const el=doc.createElement(tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
  if(text!==undefined)el.textContent=text;doc.head.append(el);return el;
};
export function applySeo(doc,{origin,page,lang,title,description,lesson,lessons=[],indexable=true}) {
  const url=origin+route(page,lang,lesson?.id);
  doc.title=title;
  doc.querySelectorAll('meta[name="description"],meta[name="keywords"],meta[name="robots"],meta[property^="og:"],meta[name^="twitter:"],link[rel="canonical"],link[hreflang],script[type="application/ld+json"]').forEach(el=>el.remove());
  add(doc,'meta',{name:'description',content:description});
  add(doc,'meta',{name:'robots',content:indexable?'index, follow, max-image-preview:large':'noindex, follow'});
  add(doc,'link',{rel:'canonical',href:url});
  for(const locale of [...locales,'x-default'])add(doc,'link',{rel:'alternate',hreflang:locale,href:origin+route(page,locale==='x-default'?'en':locale,lesson?.id)});
  for(const [property,content] of Object.entries({'og:type':lesson?'article':'website','og:site_name':'Programming Lessons','og:title':title,'og:description':description,'og:url':url,'og:locale':({uk:'uk_UA',en:'en_US',ru:'ru_RU',id:'id_ID',ja:'ja_JP'})[lang],'og:image':origin+'/icon/social.png','og:image:width':'1200','og:image:height':'630','og:image:alt':'Programming Lessons'}))add(doc,'meta',{property,content});
  for(const [name,content] of Object.entries({'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description,'twitter:image':origin+'/icon/social.png'}))add(doc,'meta',{name,content});
  const graph=[
    {'@type':'WebSite','@id':origin+'/#website',url:origin+'/',name:'Programming Lessons',inLanguage:locales},
    {'@type':page==='index'?'CollectionPage':'LearningResource','@id':url+'#page',url,name:title,description,inLanguage:lang,isAccessibleForFree:true,isPartOf:{'@id':lesson?origin+route(page,lang)+'#page':origin+'/#website'},...(page==='index'?{}:{learningResourceType:'Tutorial',educationalLevel:lesson?[{beginner:'Beginner',intermediate:'Intermediate',professional:'Advanced'}[lesson.level]]:['Beginner','Intermediate','Advanced'],about:guides[page]}),...(lesson?{teaches:lesson.notes?.goal||lesson.text.title,competencyRequired:lesson.text.prerequisites}:lessons.length?{hasPart:lessons.map(l=>({'@type':'LearningResource',name:l.text.title,url:origin+route(page,lang,l.id)}))}:{})}
  ];
  if(page!=='index') {
    const items=[{name:seoUi[lang].home,item:origin+route('index',lang)},{name:guides[page],item:origin+route(page,lang)}];
    if(lesson)items.push({name:lesson.text.title,item:url});
    graph.push({'@type':'BreadcrumbList',itemListElement:items.map((item,i)=>({'@type':'ListItem',position:i+1,...item}))});
  }
  add(doc,'script',{type:'application/ld+json'},JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c'));
  return url;
}
