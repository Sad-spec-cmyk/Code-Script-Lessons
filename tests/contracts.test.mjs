import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import * as nodeModule from 'node:module';
import {spawnSync} from 'node:child_process';
import {curriculum} from '../tools/curriculum.mjs';

const lesson=id=>{
  const found=Object.values(curriculum).flat().find(item=>item.id===id);
  assert.ok(found,`Missing curriculum lesson: ${id}`);
  return found;
};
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
  const parent=path.resolve(os.tmpdir());
  const directory=await fs.mkdtemp(path.join(parent,'lessons-contracts-'));
  try {return await callback(directory);}
  finally {
    // Delete only the newly created direct child of the system temp directory.
    const resolved=path.resolve(directory);
    assert.equal(path.dirname(resolved),parent);
    assert.ok(path.basename(resolved).startsWith('lessons-contracts-'));
    await fs.rm(resolved,{recursive:true,force:true});
  }
}
function typescript(t,id,exports) {
  if(typeof nodeModule.stripTypeScriptTypes!=='function') {
    t.skip('This Node version does not expose stripTypeScriptTypes');return null;
  }
  const javascript=nodeModule.stripTypeScriptTypes(lesson(id).code);
  return new Function(`${javascript}\nreturn {${exports}};`)();
}

test('money-boundary example rejects invalid runtime data before constructing a domain value',t=>{
  const functions=typescript(t,'runtime-domain-boundary','cents,parseAmount');if(!functions)return;
  const {cents,parseAmount}=functions;
  for(const value of [0,1250,Number.MAX_SAFE_INTEGER])assert.equal(cents(value),value);
  for(const value of [-1,1.5,NaN,Infinity,-Infinity,Number.MAX_SAFE_INTEGER+1,'1250',null,undefined,{},[]]) {
    assert.throws(()=>cents(value),`Accepted invalid money value: ${String(value)}`);
  }
  for(const input of ['null','[]','{}','{"amount":"1250"}','{"amount":1.5}','{"amount":-1}','{"amount":9007199254740993}','NaN','{']) {
    assert.throws(()=>parseAmount(input),`Accepted invalid JSON amount: ${input}`);
  }
  assert.equal(parseAmount('{"amount":0}'),0);
  assert.equal(parseAmount('{"amount":1250}'),1250);
});

test('union example handles every documented state and rejects an unknown runtime state',t=>{
  const functions=typescript(t,'exhaustive-unions','message');if(!functions)return;
  const {message}=functions;
  assert.equal(message({kind:'loading'}),'Loading');
  assert.equal(message({kind:'success',value:'Ready'}),'Ready');
  assert.equal(message({kind:'failure',error:'Offline'}),'Offline');
  assert.throws(()=>message({kind:'unknown'}),/Unhandled state/);
  // Runtime tests intentionally do not claim to verify tsc's exhaustiveness diagnostics.
});

test('versioned event example preserves a large identifier as a JSON string',()=>{
  const source=lesson('contract-evolution').code;
  const event=JSON.parse(source);
  const restored=JSON.parse(JSON.stringify(event));
  assert.equal(event.eventId,'9007199254740993');
  assert.equal(typeof event.eventId,'string');
  assert.equal(restored.eventId,event.eventId);
  assert.equal(restored.schemaVersion,1);
  assert.equal(restored.payload.currency,'USD');
  assert.equal(restored.payload.amountMinor,1250);
});

test('Python streaming examples preserve validation context, bounded consumption and worker failures',async t=>{
  const names=process.platform==='win32'?['python','python3']:['python3','python'];
  const runtime=available(names,['-c','import sys; print(sys.version_info.major * 100 + sys.version_info.minor)']);
  if(!runtime||Number(runtime.output)<310){t.skip('Python 3.10+ is not available');return;}
  await scratch(async directory=>{
    const filename=path.join(directory,'contracts.py');
    const source=[lesson('streaming-records').code,lesson('bounded-futures').code].join('\n\n');
    await fs.writeFile(filename,source+String.raw`

def require(condition, message):
    if not condition:
        raise AssertionError(message)

require(list(amounts(['{"amount":3}', '', '{"amount":7}'])) == [3, 7], 'valid amounts')
require(list(amounts([])) == [], 'empty amounts')
for invalid in ['{"amount":true}', '{"amount":-1}', '{}', '[]', 'null', '{']:
    try:
        list(amounts(['{"amount":1}', invalid]))
    except ValueError as error:
        require('line 2:' in str(error), 'line number missing')
        require(error.__cause__ is not None, 'original parsing cause missing')
    else:
        raise AssertionError('invalid record accepted: ' + invalid)

require(list(bounded_map(lambda value: value, [], 2)) == [], 'empty work')
try:
    list(bounded_map(lambda value: value, [1], 0))
except ValueError:
    pass
else:
    raise AssertionError('zero limit accepted')

read = []
def source():
    for value in range(12):
        read.append(value)
        yield value

observed = []
for result in bounded_map(lambda value: value * 2, source(), 2):
    # This invariant measures the real source consumption at each yield. No sleeps or timing guesses.
    require(len(read) - len(observed) <= 2, 'source consumed beyond the in-flight budget')
    observed.append(result)
require(sorted(observed) == list(range(0, 24, 2)), 'missing or duplicated worker result')

class WorkerFailure(Exception):
    pass
def fail(value):
    if value == 1:
        raise WorkerFailure('worker failed')
    return value
try:
    list(bounded_map(fail, range(4), 2))
except WorkerFailure as error:
    require(str(error) == 'worker failed', 'worker error changed')
else:
    raise AssertionError('worker failure was swallowed')

read.clear()
stream = bounded_map(lambda value: value, source(), 2)
try:
    next(stream)
    require(len(read) == 2, 'initial work was not bounded')
finally:
    stream.close()
require(len(read) == 2, 'closing the generator consumed more source items')
print('Python contract checks passed')
`);
    succeeded(run(runtime.command,[filename]));
  });
});

test('PHP examples reject bad IDs and preserve the original failure when rollback also fails',async t=>{
  const runtime=available(['php'],['-r','echo PHP_VERSION_ID;']);
  if(!runtime||Number(runtime.output)<80100){t.skip('PHP 8.1+ is not available');return;}
  await scratch(async directory=>{
    const filename=path.join(directory,'contracts.php');
    const source=['prepared-queries','transaction-boundary'].map(id=>lesson(id).code.replace(/^<\?php\s*/, '')).join('\n\n');
    await fs.writeFile(filename,'<?php\n'+source+String.raw`

function requireCheck(bool $condition, string $message): void {
    if (!$condition) throw new RuntimeException($message);
}

// PDO doubles model driver outcomes, not SQL execution or transaction isolation.
class ContractPDO extends PDO {
    public bool $active = false;
    public array $calls = [];
    public array $parameters = [];
    public int $affected = 1;
    public ?Throwable $executionFailure = null;
    public ?Throwable $rollbackFailure = null;
    public function __construct() {}
    public function inTransaction(): bool { return $this->active; }
    public function beginTransaction(): bool {
        $this->calls[] = 'begin'; $this->active = true; return true;
    }
    public function prepare(string $query, array $options = []): PDOStatement|false {
        $this->calls[] = 'prepare'; return new ContractStatement($this);
    }
    public function commit(): bool {
        $this->calls[] = 'commit'; $this->active = false; return true;
    }
    public function rollBack(): bool {
        $this->calls[] = 'rollback';
        if ($this->rollbackFailure) throw $this->rollbackFailure;
        $this->active = false; return true;
    }
}
class ContractStatement extends PDOStatement {
    public function __construct(private ContractPDO $owner) {}
    public function execute(?array $params = null): bool {
        $this->owner->calls[] = 'execute'; $this->owner->parameters = $params ?? [];
        if ($this->owner->executionFailure) throw $this->owner->executionFailure;
        return true;
    }
    public function rowCount(): int { return $this->owner->affected; }
}

foreach ([0, -1, 1.5, true, [], '1 OR 1=1'] as $input) {
    $db = new ContractPDO(); $rejected = false;
    try { findUser($db, $input); } catch (InvalidArgumentException $expected) { $rejected = true; }
    requireCheck($rejected && $db->calls === [], 'bad ID reached the database');
}
$db = new ContractPDO();
requireCheck(reserve($db, 7, 2) === true, 'successful reservation result');
requireCheck($db->calls === ['begin', 'prepare', 'execute', 'commit'], 'success did not commit once');
requireCheck($db->parameters === ['qty'=>2, 'id'=>7, 'minimum'=>2], 'bound reservation values');
requireCheck(!$db->active, 'transaction left active after success');

$db = new ContractPDO(); $db->affected = 0;
requireCheck(reserve($db, 7, 2) === false, 'unavailable stock result');
requireCheck($db->calls === ['begin', 'prepare', 'execute', 'rollback'], 'unavailable stock did not roll back');
requireCheck(!$db->active, 'transaction left active after unavailable stock');

$db = new ContractPDO(); $db->active = true; $rejected = false;
try { reserve($db, 7, 1); } catch (LogicException $expected) { $rejected = true; }
requireCheck($rejected && $db->active && $db->calls === [], 'nested call modified the caller transaction');
$db = new ContractPDO(); $rejected = false;
try { reserve($db, 7, 0); } catch (InvalidArgumentException $expected) { $rejected = true; }
requireCheck($rejected && $db->calls === [], 'invalid quantity started a transaction');

$db = new ContractPDO(); $original = new RuntimeException('Primary query failed');
$db->executionFailure = $original; $caught = null;
try { reserve($db, 7, 2); } catch (Throwable $error) { $caught = $error; }
requireCheck($caught === $original, 'original failure was replaced');
requireCheck(!$db->active && $db->calls === ['begin','prepare','execute','rollback'], 'query failure did not roll back');

$db = new ContractPDO(); $original = new RuntimeException('Primary query failed');
$db->executionFailure = $original;
$db->rollbackFailure = new RuntimeException('Rollback transport failed'); $caught = null;
try { reserve($db, 7, 2); } catch (Throwable $error) { $caught = $error; }
requireCheck($caught instanceof RuntimeException, 'rollback failure missing');
requireCheck($caught->getPrevious() === $original, 'rollback failure lost the primary cause');
requireCheck(str_contains($caught->getMessage(), 'Rollback transport failed'), 'rollback diagnostic missing');
requireCheck($db->calls === ['begin','prepare','execute','rollback'], 'unexpected transaction calls after rollback failure');
echo "PHP contract checks passed\n";
`);
    succeeded(run(runtime.command,[filename]));
  });
});

test('PowerShell examples preserve file content during WhatIf and reject destination collisions',async t=>{
  const names=process.platform==='win32'?['pwsh.exe','powershell.exe']:['pwsh'];
  const runtime=available(names,['-NoLogo','-NoProfile','-NonInteractive','-Command','$PSVersionTable.PSVersion.Major']);
  if(!runtime||Number(runtime.output)<7){t.skip('PowerShell 7+ is not available');return;}
  await scratch(async directory=>{
    const filename=path.join(directory,'contracts.ps1');
    const source=['pipeline-functions','shouldprocess-contract'].map(id=>lesson(id).code).join('\n\n');
    await fs.writeFile(filename,'param([string] $FixtureRoot)\n'+source+String.raw`

$ErrorActionPreference = 'Stop'
$firstPath = Join-Path $FixtureRoot 'sample[1].txt'
$secondPath = Join-Path $FixtureRoot 'second.txt'
[System.IO.File]::WriteAllText($firstPath, 'abc')
[System.IO.File]::WriteAllText($secondPath, '12345')
$items = @(@($firstPath, $secondPath) | Get-FileSummary)
if ($items.Count -ne 2 -or $items[0].Bytes -ne 3 -or $items[1].Bytes -ne 5) { throw 'Pipeline object failure' }
if ($items[0].Name -ne 'sample[1].txt') { throw 'Literal path failure' }
$beforeHash = (Get-FileHash -LiteralPath $firstPath).Hash
Add-BackupSuffix -Path $firstPath -WhatIf
if (!(Test-Path -LiteralPath $firstPath) -or (Test-Path -LiteralPath ($firstPath + '.bak'))) { throw 'WhatIf mutated file names' }
if ((Get-FileHash -LiteralPath $firstPath).Hash -ne $beforeHash) { throw 'WhatIf changed content' }
Add-BackupSuffix -Path $firstPath -Confirm:$false
if ((Test-Path -LiteralPath $firstPath) -or !(Test-Path -LiteralPath ($firstPath + '.bak'))) { throw 'Rename failed' }
if ((Get-FileHash -LiteralPath ($firstPath + '.bak')).Hash -ne $beforeHash) { throw 'Rename changed content' }
[System.IO.File]::WriteAllText(($secondPath + '.bak'), 'existing')
$sourceHash = (Get-FileHash -LiteralPath $secondPath).Hash
$collisionHash = (Get-FileHash -LiteralPath ($secondPath + '.bak')).Hash
$rejected = $false
try { Add-BackupSuffix -Path $secondPath -Confirm:$false } catch { $rejected = $true }
if (!$rejected -or !(Test-Path -LiteralPath $secondPath)) { throw 'Collision not rejected' }
if ((Get-FileHash -LiteralPath $secondPath).Hash -ne $sourceHash) { throw 'Collision changed source' }
if ((Get-FileHash -LiteralPath ($secondPath + '.bak')).Hash -ne $collisionHash) { throw 'Collision overwrote destination' }
$rejected = $false
try { Get-FileSummary -Path $FixtureRoot } catch { $rejected = $true }
if (!$rejected) { throw 'Directory not rejected' }
$rejected = $false
try { Get-FileSummary -Path (Join-Path $FixtureRoot 'missing.txt') } catch { $rejected = $true }
if (!$rejected) { throw 'Missing file not rejected' }
'PowerShell contract checks passed'
`);
    succeeded(run(runtime.command,['-NoLogo','-NoProfile','-NonInteractive','-File',filename,directory]));
  });
});
