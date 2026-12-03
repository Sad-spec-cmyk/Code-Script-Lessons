import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import * as nodeModule from 'node:module';
import {spawnSync} from 'node:child_process';
import {JSDOM} from 'jsdom';
import {foundations} from '../tools/foundations.mjs';

const run=(command,args)=>spawnSync(command,args,{encoding:'utf8',timeout:20000,windowsHide:true});
function available(commands,args) {
  for(const command of commands) {
    const result=run(command,args);
    if(result.error?.code==='ENOENT')continue;
    assert.ifError(result.error);
    assert.equal(result.status,0,`${command}: ${result.stderr||result.stdout}`);
    return {command,output:result.stdout.trim()};
  }
  return null;
}
function succeeded(result) {
  assert.ifError(result.error);
  assert.equal(result.status,0,result.stderr||result.stdout);
}
async function scratch(callback) {
  const parent=await fs.realpath(os.tmpdir());
  const directory=await fs.mkdtemp(path.join(parent,'lessons-foundations-'));
  try {return await callback(directory);}
  finally {
    // Remove only this test's newly created, verified direct child of the temp directory.
    const resolved=await fs.realpath(directory);
    assert.equal(path.dirname(resolved),parent);
    assert.ok(path.basename(resolved).startsWith('lessons-foundations-'));
    await fs.rm(resolved,{recursive:true,force:true});
  }
}
function python(t) {
  const candidates=process.platform==='win32'?['python','python3']:['python3','python'];
  const runtime=available(candidates,['-c','import sys; print(sys.version_info.major * 100 + sys.version_info.minor)']);
  if(!runtime||Number(runtime.output)<310){t.skip('Python 3.10+ is not available');return null;}
  return runtime;
}

test('JavaScript basket example returns totals and preserves its input across repeated calls',()=>{
  const context=vm.createContext({console:{log(){}},assert});
  vm.runInContext(foundations.javascript.code,context);
  vm.runInContext(`
    assert.equal(basketTotal([250,400,150]),800);
    assert.equal(basketTotal([]),0);
    assert.equal(basketTotal([0]),0);
    const input=[125,250];
    assert.equal(basketTotal(input),375);
    assert.equal(basketTotal(input),375);
    assert.equal(JSON.stringify(input),'[125,250]');
  `,context);
});

test('TypeScript task-label example formats both states at runtime; this does not type-check the source',t=>{
  if(typeof nodeModule.stripTypeScriptTypes!=='function') {
    t.skip('This Node version does not expose stripTypeScriptTypes');return;
  }
  const context=vm.createContext({console:{log(){}},assert});
  vm.runInContext(nodeModule.stripTypeScriptTypes(foundations.typescript.code),context);
  vm.runInContext(`
    assert.equal(taskLabel({title:'Read the guide',done:false}),'[ ] Read the guide');
    assert.equal(taskLabel({title:'Write a test',done:true}),'[x] Write a test');
    const input={title:'Keep this title',done:false};
    taskLabel(input);
    assert.equal(JSON.stringify(input),'{'+'"title":"Keep this title","done":false}');
  `,context);
});

test('HTML and CSS examples are standalone documents with readable structure and valid local anchors',()=>{
  for(const page of ['html','css']) {
    const dom=new JSDOM(foundations[page].code);
    try {
      const doc=dom.window.document;
      assert.equal(doc.doctype?.name,'html',page);
      assert.equal(doc.documentElement.lang,'en',page);
      assert.ok(doc.querySelector('meta[charset]'),page);
      assert.ok(doc.querySelector('meta[name="viewport"]'),page);
      assert.ok(doc.title.trim(),page);
      assert.equal(doc.querySelectorAll('h1').length,1,page);
      assert.equal(doc.querySelectorAll('main').length,1,page);
      assert.ok(doc.querySelector('main').textContent.trim(),page);
      assert.equal(doc.querySelectorAll('script[src],link[rel="stylesheet"]').length,0,`${page}: undeclared external dependency`);
      const ids=[...doc.querySelectorAll('[id]')].map(element=>element.id);
      assert.equal(new Set(ids).size,ids.length,`${page}: duplicate IDs`);
      for(const link of doc.querySelectorAll('a[href^="#"]'))assert.ok(doc.getElementById(link.hash.slice(1)),`${page}: broken ${link.hash}`);
      if(page==='html') {
        assert.ok(doc.querySelector('nav[aria-label] a'),page);
        assert.equal(doc.querySelectorAll('main ul li').length,2,page);
      } else {
        assert.ok(doc.styleSheets[0]?.cssRules.length,`${page}: CSS cannot be parsed`);
        // JSDOM checks document/CSS structure, not viewport layout or rendered dimensions.
      }
    } finally {dom.window.close();}
  }
});

test('JSON reading-list example preserves numbers, booleans, arrays and explicit null',()=>{
  const value=JSON.parse(foundations.json.code);
  assert.equal(value.title,'Weekend reading');
  assert.ok(Array.isArray(value.books));
  assert.equal(value.books.length,1);
  assert.equal(value.books[0].title,'Small Programs');
  assert.equal(value.books[0].pages,80);
  assert.equal(typeof value.books[0].pages,'number');
  assert.equal(value.books[0].finished,true);
  assert.equal(value.notes,null);
  assert.deepEqual(JSON.parse(JSON.stringify(value)),value);
});

test('Python mean example separates empty input from a valid zero result',async t=>{
  const runtime=python(t);if(!runtime)return;
  await scratch(async directory=>{
    const filename=path.join(directory,'mean.py');
    await fs.writeFile(filename,foundations.python.code+String.raw`

def require(condition, message):
    if not condition:
        raise AssertionError(message)

require(mean([]) is None, 'empty input must return None')
require(mean([-2, 2]) == 0.0, 'zero mean is a valid result')
require(mean([7]) == 7.0, 'one measurement')
values = [10, 20, 30]
require(mean(values) == 20.0, 'mean of three values')
require(mean(values) == 20.0, 'repeat call')
require(values == [10, 20, 30], 'input was modified')
`);
    succeeded(run(runtime.command,[filename]));
  });
});

test('PHP unfinished-task example keeps input order, omits completed tasks and preserves records',async t=>{
  const runtime=available(['php'],['-r','echo PHP_VERSION_ID;']);
  if(!runtime||Number(runtime.output)<80100){t.skip('PHP 8.1+ is not available');return;}
  await scratch(async directory=>{
    const filename=path.join(directory,'unfinished.php');
    await fs.writeFile(filename,foundations.php.code+String.raw`

function requireCheck(bool $condition, string $message): void {
    if (!$condition) throw new RuntimeException($message);
}
$before = $tasks;
requireCheck(unfinishedTitles($tasks) === ['Read the guide', 'Write a test'], 'selection or order');
requireCheck(unfinishedTitles([]) === [], 'empty tasks');
requireCheck(unfinishedTitles([['title'=>'Done','done'=>true]]) === [], 'completed task retained');
requireCheck(unfinishedTitles([['title'=>'Later','done'=>false]]) === ['Later'], 'unfinished task omitted');
requireCheck($tasks === $before, 'input was changed');
`);
    succeeded(run(runtime.command,[filename]));
  });
});

test('PowerShell pipeline example produces sorted objects that remain serializable',async t=>{
  const runtime=available(['pwsh'],['-NoProfile','-Command','$PSVersionTable.PSVersion.Major']);
  if(!runtime||Number(runtime.output)<7){t.skip('PowerShell 7+ is not available');return;}
  await scratch(async directory=>{
    const filename=path.join(directory,'pipeline.ps1');
    await fs.writeFile(filename,"$ErrorActionPreference = 'Stop'\n"+foundations.powershell.code+String.raw`

if (@($result).Count -ne 2) { throw 'Wrong result count' }
if ($result[0].Name -ne 'Setup' -or $result[0].Minutes -ne 5) { throw 'Wrong first object' }
if ($result[1].Name -ne 'Read' -or $result[1].Minutes -ne 10) { throw 'Wrong second object' }
$restored = $result | ConvertTo-Json | ConvertFrom-Json
if ($restored[0].Name -ne 'Setup' -or $restored[1].Minutes -ne 10) { throw 'Structured fields were lost' }
if (@($tasks).Count -ne 3 -or $tasks[0].Name -ne 'Read') { throw 'Source objects were modified' }
`);
    succeeded(run(runtime.command,['-NoProfile','-File',filename]));
  });
});

test('SQL foundation totals, group thresholds and empty results work in SQLite (not a PostgreSQL integration test)',async t=>{
  const runtime=python(t);if(!runtime)return;
  const sqlite=run(runtime.command,['-c','import importlib.util; print(int(importlib.util.find_spec("sqlite3") is not None))']);
  succeeded(sqlite);
  if(sqlite.stdout.trim()!=='1'){t.skip('Python sqlite3 module is not available');return;}
  await scratch(async directory=>{
    const queryFile=path.join(directory,'sales.sql');
    const filename=path.join(directory,'sales.py');
    await fs.writeFile(queryFile,foundations.sql.code);
    await fs.writeFile(filename,String.raw`
import pathlib
import sqlite3
import sys

query = pathlib.Path(sys.argv[1]).read_text(encoding='utf-8')
connection = sqlite3.connect(':memory:')
try:
    result = connection.execute(query).fetchall()
    if result != [('books', 1500), ('stationery', 300)]:
        raise AssertionError(('paid totals and explicit order', result))
    grouped = query.replace('GROUP BY category', 'GROUP BY category\nHAVING SUM(amount_cents) >= 1000')
    result = connection.execute(grouped).fetchall()
    if result != [('books', 1500)]:
        raise AssertionError(('HAVING filters groups', result))
    empty = query.replace('WHERE paid = true', 'WHERE paid = true AND false')
    if connection.execute(empty).fetchall() != []:
        raise AssertionError('no paid rows should yield no groups')
finally:
    connection.close()
`);
    succeeded(run(runtime.command,[filename,queryFile]));
  });
});
