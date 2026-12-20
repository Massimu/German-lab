/* Local learning tools. Exercises reuse existing case IDs so reviews and mistakes
   remain compatible with the profile database and encrypted backups. */
(function(root){
'use strict';
const articles=['der','die','das','den','dem','des'];
function caseExercise(word,forms,number,index){
 const r=forms?.[number]?.[index];if(!r||!articles.includes(r[1]))return null;
 const [caseName,article,noun]=r;
 const sentences=number==='plural'?
  ['___ '+noun+' sind hier.','Ich sehe ___ '+noun+'.','Das Bild von ___ '+noun+'.','Die Farbe ___ '+noun+'.']:
  ['___ '+noun+' ist hier.','Ich sehe ___ '+noun+'.','Das Bild von ___ '+noun+'.','Die Farbe ___ '+noun+'.'];
 return {skill:'Wortformen',id:'form|'+encodeURIComponent(word.id)+'|'+number+'|'+index,
  prompt:sentences[index]+'\n'+caseName+' · '+(number==='plural'?'Plural':'Singular'),
  answer:article,choices:[...articles],hint:article+' '+noun+' · '+caseName+' · '+word.en};
}
function dayKey(date){return date.getFullYear()+'-'+(date.getMonth()+1)+'-'+date.getDate()}
function dailySummary(events,now=new Date()){
 const today=dayKey(now),counts={Wort:0,Wortformen:0,Grammatik:0,Lesen:0,Schreiben:0,Hören:0};
 for(const e of events||[])if(dayKey(new Date(e.at))===today&&Object.hasOwn(counts,e.skill))counts[e.skill]++;
 return counts;
}
function streak(events,now=new Date()){
 const days=new Set((events||[]).map(e=>dayKey(new Date(e.at))));
 let d=new Date(now),n=0;
 if(!days.has(dayKey(d)))d.setDate(d.getDate()-1);
 while(days.has(dayKey(d))){n++;d.setDate(d.getDate()-1)}
 return n;
}
// Conservative suggestions only. Free text is processed in memory and never saved.
const typos={vileicht:'vielleicht',vielleichtt:'vielleicht',warscheinlich:'wahrscheinlich',warscheinlig:'wahrscheinlich',nähmlich:'nämlich',nämlichh:'nämlich',garnicht:'gar nicht',immernoch:'immer noch',wiederspiegeln:'widerspiegeln',interesant:'interessant'};
function writingChecks(text){
 const out=[];
 const add=(start,original,replacement,reason)=>out.push({start,original,replacement,reason});
 for(const m of text.matchAll(/\b([\p{L}]+)\s+\1\b/giu))add(m.index,m[0],m[1],'Repeated word');
 for(const m of text.matchAll(/[\p{L}]+/gu)){
  const correction=typos[m[0].toLowerCase()];
  if(correction){
   const replacement=m[0][0]===m[0][0].toUpperCase()?correction[0].toUpperCase()+correction.slice(1):correction;
   add(m.index,m[0],replacement,'Common spelling');
  }
 }
 for(const m of text.matchAll(/(?:^|[.!?]\s+)([a-zäöüß])/gu)){
  const c=m[1],start=m.index+m[0].length-c.length;
  add(start,c,c.toLocaleUpperCase('de-DE'),'Start of sentence');
 }
 return out.sort((a,b)=>a.start-b.start);
}
// Curated vocabulary links. Only words actually present in the local dictionary are shown.
const themes=[
 ['home','Home and everyday life','Wohnung Haus Zimmer Küche Tür Fenster Tisch Stuhl Bett Miete Haushalt Schlüssel Heizung Möbel Boden Wand'],
 ['travel','Travel and transport','Reise Bahnhof Zug Bus Auto Fahrrad Flug Flughafen Fahrkarte Gleis Richtung Verkehr Unterkunft Gepäck Urlaub'],
 ['food','Food and cooking','Brot Wasser Milch Kaffee Tee Apfel Gemüse Obst Kartoffel Salz Zucker Küche essen trinken kochen Frühstück'],
 ['work','Work and study','Arbeit Beruf Büro Firma Kollege Kollegin Bewerbung Gespräch Aufgabe Projekt Studium Universität Prüfung lernen Ergebnis Erfahrung'],
 ['health','Health and wellbeing','Gesundheit Arzt Ärztin Krankenhaus Apotheke Krankheit Schmerz Schmerzen Körper Schlaf Bewegung Hilfe Termin Medikament'],
 ['nature','Nature and environment','Natur Wetter Regen Schnee Sonne Wind Luft Baum Wald Wasser Umwelt Klima Energie Temperatur Entwicklung'],
 ['society','Society and ideas','Gesellschaft Politik Bildung Forschung Wissenschaft Gesetz Recht Freiheit Verantwortung Entscheidung Meinung Zusammenhang Entwicklung Bedeutung'],
 ['communication','Communication and language','Sprache Wort Satz Frage Antwort Gespräch erklären verstehen sprechen schreiben lesen hören Meinung Nachricht Beispiel']
].map(([id,title,words])=>({id,title,words:words.split(' ')}));
function themeWords(theme,words){
 const index=new Map(words.map(w=>[w.de,w]));
 return theme.words.map(w=>index.get(w)).filter(Boolean);
}
function matchesCategory(word,category){
 if(['der','die','das'].includes(category))return word.type==='n'&&word.article===category;
 const known=['n','vblex','adj','adv','pr','pron','det','conj'];
 return category==='other'?!known.includes(word.type):word.type===category;
}
const api={matchesCategory,caseExercise,dailySummary,streak,writingChecks,themes,themeWords};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioLearning=api;
})(globalThis);
