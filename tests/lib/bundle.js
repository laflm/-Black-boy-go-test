// Test helper: turns the ES modules back into ONE script, in the exact order a browser evaluates them
// (depth-first through the imports of src/main.js). The bot tests run this script inside Node's vm.
const fs=require('fs'),path=require('path');
function bundle(root){
 const seen=new Set(),order=[];
 (function visit(f){if(seen.has(f))return;seen.add(f);const t=fs.readFileSync(f,'utf8');
  for(const m of t.matchAll(/^import\s+(?:[^'"]*from\s+)?['"]([^'"]+)['"];?\s*$/gm))visit(path.resolve(path.dirname(f),m[1]));
  order.push(f)})(path.resolve(root,'src/main.js'));
 const parts=order.map(f=>{let t=fs.readFileSync(f,'utf8');
  t=t.replace(/^import\s+(?:[^'"]*from\s+)?['"][^'"]+['"];?\s*$/gm,'');
  t=t.replace(/(^|[;}\s])export (?=(?:const|let|function|class|async function) )/g,'$1');
  if(/^\s*(import|export)\s/m.test(t))throw new Error('unhandled import/export in '+f);
  return '// ===== '+path.relative(root,f)+'\n'+t});
 return {code:parts.join('\n'),order:order.map(f=>path.relative(root,f))};
}
module.exports={bundle};
if(require.main===module){const r=bundle(process.argv[2]||'.');process.stdout.write(r.code)}
