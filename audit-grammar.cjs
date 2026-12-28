/* Rebuild the human-readable inventory with: node audit-grammar.cjs */
const fs=require('node:fs'),vm=require('node:vm');
const S=require('./grammar-syllabus.js'),L=require('./grammar-lab.js'),T=require('./teaching-studio.js');
const ctx={};vm.createContext(ctx);
for(const f of ['review.js','grammar.js','extra-grammar.js','advanced-grammar.js'])
 vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'),ctx,{filename:f});
const M=require('./grammar-mastery.js'),C=require('./grammar-contexts.js');
const chapters=ctx.GrammarStudio.chapters,levels=['A1','A2','B1','B2','C1','C2'];
const out=['# Grammar coverage inventory','',
 'Generated from the application sources with `node audit-grammar.cjs`.','',
 '## Scope','',
 'This is an inventory of implemented material. Level placement is a suggested teaching sequence. The CEFR describes communicative proficiency and does not define an exhaustive German grammar syllabus. The map has not been independently certified by a German-language teaching specialist. Regional, historical, specialist and usage variation extends beyond it.','',
 '| Level | Grammar chapters | Interactive references | Guided references | Syllabus topics | Mastery checks | Linked topics |',
 '|---|---:|---:|---:|---:|---:|---:|'];
for(const l of levels){
 const items=S.items.filter(x=>x.level===l);
 out.push('| '+[l,chapters.filter(x=>x.level===l).length,L.charts.filter(x=>x.level===l).length,
  T.all().filter(x=>x.level===l&&x.authored).length,items.length,items.length*M.variants.length,items.filter(x=>L.byId.has(x.chartRef)).length].join(' | ')+' |');
}
out.push('','## Syllabus topics','',
 'Each topic has a rule, example, form check, reconstruction, an original contextual check and a linked reference. Writing references use worked contrasts. Mastery requires all three checks correct, with each repeated successfully at least 24 hours later for the retention indicator. Self-assessment and flashcard ratings do not count as assessed answers. These checks do not establish CEFR proficiency.','');
for(const l of levels){
 out.push('### '+l,'','| Topic | Domain | Interactive reference |','|---|---|---|');
 for(const x of S.items.filter(x=>x.level===l))out.push('| '+x.title+' | '+x.domain+' | '+(x.chartRef||'No direct chart')+' |');
 out.push('');
}
out.push('## Existing grammar chapters','');
for(const l of levels){
 out.push('### '+l,'');
 for(const g of chapters.filter(x=>x.level===l))out.push('- '+g.id+' · '+g.title);
 out.push('');
}
out.push('## Reference framework','',
 '- [Council of Europe CEFR descriptors](https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors-search)',
 '- [IDS Mannheim Systematische Grammatik](https://grammis.ids-mannheim.de/systematische-grammatik)',
 '- [Goethe-Institut levels](https://www.goethe.de/de/spr/kur/stu.html)','',
 'These sources inform the scope and level descriptions. The application examples and exercises are original teaching material.');
fs.writeFileSync(__dirname+'/GRAMMAR_COVERAGE.md',out.join('\n')+'\n');

const invalid=S.items.filter(x=>!L.byId.has(x.chartRef)||!C.contexts.get(x.id)?.prompt.includes('___')||!M.question(x.id,'context'));
if(invalid.length){console.error('Incomplete topic links:',invalid.map(x=>x.id));process.exitCode=1}
