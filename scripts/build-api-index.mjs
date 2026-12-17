import fs from 'node:fs/promises';
import fss from 'node:fs';
import path from 'node:path';

const ROOT = process.env.UE_ROOT || 'C:/Users/exode/Epic Games/UE_5.9/Engine';
const entries = [];
const skipDir = new Set(['Intermediate','Binaries','ThirdParty','Content','Config','Resources','Tests','Test','Private','Classes','Public','Internal','Generated']);
const reClass = /^\s*(?:class|struct)\s+(?:[A-Z0-9_]+_API\s+)?([AUFTES]?[A-Za-z_][A-Za-z0-9_]*)\s*(?:final\s*)?(?::\s*(?:public|protected|private)\s+([A-Za-z0-9_:, ]+?))?\s*(?:\{|$|\/\/)/;
const reEnum = /^\s*enum\s+(?:class\s+)?([A-Za-z_][A-Za-z0-9_]*)/;

async function walk(dir) {
  let out = [];
  let ents;
  try { ents = await fs.readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of ents) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (['Intermediate','Binaries','Content','Resources','ThirdParty','Tests'].includes(e.name)) continue;
      out = out.concat(await walk(p));
    } else if (e.name.endsWith('.h') && !e.name.endsWith('.generated.h') && !e.name.includes('Template') && !e.name.startsWith('DEPRECATED')) out.push(p);
  }
  return out;
}

function classify(abs) {
  const rel = path.relative(ROOT, abs).replaceAll('\\', '/');
  let m;
  if ((m = rel.match(/^Source\/(Runtime|Editor|Developer|Programs)\/([^/]+)\/(.*)$/))) {
    const area = m[1], mod = m[2]; let rest = m[3];
    rest = rest.replace(/^(Public|Classes|Internal)\//, '');
    const parts = rest.split('/'); const file = parts.pop().replace(/\.h$/, '');
    const sub = parts.join('/');
    const url = `https://dev.epicgames.com/documentation/en-us/unreal-engine/API/${area}/${mod}/${sub ? sub + '/' : ''}`;
    return { area, module: mod, group: `${area}/${mod}`, sub, file, url, header: `Engine/Source/${area}/${mod}/${m[3]}` };
  }
  if ((m = rel.match(/^Plugins\/(?:([^/]+)\/([^/]+)|([^/]+))\/Source\/([^/]+)\/(.*)$/))) {
    const cat = m[1] || '', plugin = m[1] ? m[2] : m[3], mod = m[4]; let rest = m[5];
    rest = rest.replace(/^(Public|Classes|Internal|Private)\//, '');
    const parts = rest.split('/'); const file = parts.pop().replace(/\.h$/, '');
    const sub = parts.join('/');
    return { area: 'Plugins', module: mod, group: `Plugins/${plugin}`, sub, file, url: `https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/${mod}/`, header: `Engine/Plugins/${cat ? cat + '/' : ''}${plugin}/Source/${mod}/${m[5]}`, plugin };
  }
  return null;
}

async function scan() {
  const dirs = ['Source/Runtime','Source/Editor','Source/Developer','Source/Programs','Plugins/Runtime','Plugins/Experimental','Plugins/Editor','Plugins/Developer','Plugins/EnhancedInput','Plugins/GaussianSplat','Plugins/AI','Plugins/Animation','Plugins/FX','Plugins/GameplayAbilities','Plugins/Online','Plugins/PCG','Plugins/Web'].map(d => path.join(ROOT, d));
  let files = [];
  for (const d of dirs) files = files.concat(await walk(d));
  console.log('headers', files.length);
  let i = 0;
  async function worker() {
    while (i < files.length) {
      const f = files[i++];
      const info = classify(f); if (!info) continue;
      let text;
      try { text = await fs.readFile(f, 'utf8'); } catch { continue; }
      if (text.length > 6000000) continue;
      const lines = text.split(/\r?\n/);
      for (let n = 0; n < lines.length; n++) {
        const line = lines[n];
        if (!/^\s*(class|struct|enum)\b/.test(line)) continue;
        const prefix = line.slice(0, 2);
        if (prefix === '//' || prefix === ' *') continue;
        let mc = line.match(reClass);
        if (mc) {
          const name = mc[1];
          if (!/^[AUFTES]/.test(name) && !/^I[A-Z]/.test(name)) continue;
          // check preceding 12 lines for UCLASS/USTRUCT
          let macro = 'plain';
          for (let k = Math.max(0, n - 14); k < n; k++) {
            if (/^\s*UCLASS\s*\(/.test(lines[k])) { macro = 'UCLASS'; break; }
            if (/^\s*USTRUCT\s*\(/.test(lines[k])) { macro = 'USTRUCT'; break; }
            if (/^\s*UINTERFACE\s*\(/.test(lines[k])) { macro = 'UINTERFACE'; break; }
          }
          // skip forward decls, template-ish, or definitions with API macro mismatch in other files
          const isForward = /;\s*$/.test(line.replace(/\/\/.*$/, '').trim()) && !line.includes('{');
          if (isForward) continue;
          if (/^\s*(class|struct)\s+[AUFTES]?[A-Za-z0-9_]+_(API|DEPRECATED)/.test(line)) continue;
          const kind = line.trim().startsWith('struct') ? 'struct' : (name.startsWith('I') && macro === 'UINTERFACE') ? 'interface' : 'class';
          entries.push({ n: name, k: kind, m: macro === 'plain' ? (name.startsWith('U') ? 'class' : name.startsWith('A') ? 'class' : name.startsWith('F') ? 'struct' : 'class') : (macro === 'USTRUCT' ? 'struct' : macro === 'UINTERFACE' ? 'interface' : 'class'), mac: macro, a: info.area === 'Runtime' || info.area === 'Editor' || info.area === 'Developer' ? info.area : 'Plugins', mod: info.module, grp: info.group, sub: info.sub, h: info.header, u: info.url + name, p: mc[2] ? mc[2].split(',')[0].replace(/\b(public|protected|private)\s+/g, '').trim() : '' });
        }
        const me = line.match(reEnum);
        if (me && /^E[A-Z]/.test(me[1])) {
          // only UENUM if previous 8 lines mention UENUM
          let uenum = false;
          for (let k = Math.max(0, n - 8); k < n; k++) if (/^\s*UENUM\s*\(/.test(lines[k])) { uenum = true; break; }
          if (!uenum) continue;
          entries.push({ n: me[1], k: 'enum', m: 'enum', mac: 'UENUM', a: info.area === 'Runtime' || info.area === 'Editor' || info.area === 'Developer' ? info.area : 'Plugins', mod: info.module, grp: info.group, sub: info.sub, h: info.header, u: info.url + me[1], p: '' });
        }
      }
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker));
}
await scan();
// dedupe by name+module, prefer Runtime/Editor top-level
const rank = (e) => (e.mac === 'UCLASS' || e.mac === 'USTRUCT' || e.mac === 'UINTERFACE' || e.mac === 'UENUM' ? 0 : 2) + (e.a === 'Plugins' ? 1 : 0);
const seen = new Map();
for (const e of entries) {
  const key = e.n + '|' + (e.a === 'Plugins' ? e.grp : e.a);
  if (!seen.has(key) || rank(e) < rank(seen.get(key))) seen.set(key, e);
}
// prefer primary module name when duplicate class name exists across modules (keep both modules but drop same-name plugin dupes if a non-plugin exists)
const hasPrimary = new Set([...seen.values()].filter(e=>e.a!=='Plugins').map(e=>e.n));
let list = [...seen.values()];
// remove names starting with deprecated prefixes, anonymous, or impl names
list = list.filter(e => e.n.length > 2 && !/^(UClass|UStruct|UEnum|UFunction|FArchive|FMemory)/.test(e.n));
list = list.filter(e => e.a !== 'Plugins' || !hasPrimary.has(e.n));
list.sort((a, b) => a.n.localeCompare(b.n));
console.log('api entries', list.length);
await fs.writeFile('research/api-index.json', JSON.stringify(list));
const byArea = {}; for (const e of list) byArea[e.a] = (byArea[e.a]||0)+1; console.log(byArea);
const byKind = {}; for (const e of list) byKind[e.k] = (byKind[e.k]||0)+1; console.log(byKind);
console.log(list.filter(e => /^(AActor|APawn|ACharacter|UObject|UActorComponent|USceneComponent|UGameplayStatics|AGameModeBase|APlayerController|UWorld|UGameInstance|UUserWidget|UEnhancedInputComponent|UAbilitySystemComponent|UStaticMeshComponent|UCharacterMovementComponent|UNiagaraComponent)$/.test(e.n)).map(e=>`${e.n} ${e.grp} ${e.sub} ${e.u}`).join('\n'));
