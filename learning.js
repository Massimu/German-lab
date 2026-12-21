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
 const today=dayKey(now),counts={Wort:0,Wortformen:0,Grammatik:0,Lesen:0,Schreiben:0,Hören:0,Dialog:0,Satzbau:0,Schreibjournal:0,AtlasPractice:0};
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
const typos={gibht:'gibt',uwei:'zwei',zimer:'Zimmer',wihnung:'Wohnung',gesprächh:'Gespräch',vileicht:'vielleicht',vielleichtt:'vielleicht',warscheinlich:'wahrscheinlich',warscheinlig:'wahrscheinlich',nähmlich:'nämlich',nämlichh:'nämlich',garnicht:'gar nicht',immernoch:'immer noch',wiederspiegeln:'widerspiegeln',interesant:'interessant'};
function writingChecks(text){
 const out=[];
 const add=(start,original,replacement,reason)=>out.push({start,original,replacement,reason});
 // Context-specific correction of English "is" / informal "is" in standard German.
 for(const m of text.matchAll(/\b(es|er|das|ich|du|wir|ihr)\s+(is)\b/giu)){
  const proper={es:'ist',er:'ist',das:'ist',ich:'bin',du:'bist',wir:'sind',ihr:'seid'}[m[1].toLowerCase()];
  add(m.index+m[0].lastIndexOf(m[2]),m[2],proper,'Standard German form of sein with '+m[1]);
 }
 for(const m of text.matchAll(/\b([\p{L}]+)\s+\1\b/giu))add(m.index,m[0],m[1],'Repeated word');
 for(const m of text.matchAll(/[\p{L}]+/gu)){
  const correction=typos[m[0].toLowerCase()]||({zimmer:'Zimmer',wohnung:'Wohnung',bahnhof:'Bahnhof',fahrkarte:'Fahrkarte',kühlschrank:'Kühlschrank',wasserkocher:'Wasserkocher',zahnarzt:'Zahnarzt'})[m[0]];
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
 ['communication','Communication and language','Sprache Wort Satz Frage Antwort Gespräch erklären verstehen sprechen schreiben lesen hören Meinung Nachricht Beispiel'],
 ['family','Family and relationships','Familie Mutter Vater Schwester Bruder Tochter Sohn Eltern Kind Großmutter Großvater Ehe Freund Freundin Partner Hochzeit Beziehung Besuch'],
 ['shopping','Shopping and money','Laden Geschäft Markt Preis Rabatt Geld Kasse Rechnung kaufen bezahlen verkaufen bestellen Größe Kleidung Schuh Angebot Kunde'],
 ['time','Time and scheduling','Zeit Uhr Minute Stunde Tag Woche Monat Jahr Morgen Abend Nacht Termin Kalender heute morgen gestern bald später früher warten'],
 ['education','Education and training','Schule Universität Lehrer Lehrerin Schüler Student Studium Unterricht Kurs Prüfung Wissen Note lernen üben Aufgabe Hausaufgabe Abschluss'],
 ['technology','Technology and computing','Computer Telefon Internet Datei Programm Software Gerät Bildschirm Tastatur Nachricht Passwort Netzwerk Daten Anwendung speichern Verbindung'],
 ['science','Science and research','Forschung Wissenschaft Experiment Modell Theorie Messung Ergebnis Analyse Daten Methode Physik Ursache Wirkung Statistik Hypothese Erkenntnis'],
 ['politics','Politics and elections','Politik Regierung Parlament Wahl Partei Staat Gesetz Öffentlichkeit Demokratie Abstimmung Mehrheit Bürger Gesellschaft Entscheidung'],
 ['finance','Finance and economy','Wirtschaft Einkommen Gehalt Geld Bank Konto Steuer Kosten Preis Budget Kredit Zins Zahlung Vertrag Versicherung Investition'],
 ['feelings','Feelings and opinions','Gefühl Freude Angst Hoffnung Sorge Trauer Glück Meinung Interesse Vertrauen zufrieden müde ruhig traurig wütend angenehm'],
 ['housing','Housing and neighbourhood','Wohnung Haus Garten Terrasse Balkon Nachbar Miete Vermieter Eingang Treppe Aufzug Keller Zimmer Bad Straße Schlüssel'],
 ['culture','Culture and arts','Kultur Kunst Musik Film Theater Kino Museum Konzert Buch Roman Geschichte Sprache Literatur Veranstaltung Ausstellung'],
 ['media','Media and information','Zeitung Nachricht Bericht Artikel Interview Fernsehen Radio Internet Quelle Information Meinung Presse Meldung Gespräch'],
 ['law','Law and administration','Gesetz Recht Pflicht Antrag Erlaubnis Vertrag Behörde Amt Frist Formular Unterschrift Dokument Bescheid Regel Verfahren'],
 ['environment','Climate and sustainability','Klima Umwelt Energie Abfall Müll Wasser Luft Strom Verbrauch Recycling Verkehr Temperatur Zukunft Schutz Ressource Emission'],
 ['sports','Sport and recreation','Sport Spiel Mannschaft Training Bewegung laufen schwimmen Fahrrad Fußball Fitness Wettbewerb Sieg Freizeit Kraft Ziel'],
 ['public','Public services and directions','Rathaus Amt Polizei Feuerwehr Post Krankenhaus Bank Bahnhof Haltestelle Straße Weg Platz Kreuzung Richtung Hilfe Auskunft']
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
