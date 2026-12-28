/* Original diagnostic screening items. Results describe performance on these
   tasks only. They are not standardized CEFR examinations. */
(function(root){
'use strict';
const source=`
@A1
Wort||Was bedeutet „das Fenster“?|window|door|floor|Das Fenster means window.|a1-gender
Wort||Welches Wort passt zu „to buy“?|kaufen|kochen|laufen|Kaufen means to buy.|a1-present
Grammatik||Ich sehe ___ Hund.|den|dem|der|Hund is masculine and the object of sehen takes accusative.|a1-acc
Grammatik||Heute ___ ich zu Hause.|arbeite|arbeiten|arbeitet|The finite verb follows Heute and agrees with ich.|a1-v2
Lesen|Die Bibliothek öffnet am Montag um neun Uhr. Am Sonntag ist sie geschlossen.|Wann ist die Bibliothek geschlossen?|Am Sonntag|Am Montag|Jeden Morgen|Geschlossen means closed.|a1-time
Lesen|Mara hat einen Bruder. Er heißt Leo und wohnt in Berlin.|Wo wohnt Leo?|In Berlin|In Hamburg|Bei Mara|The second sentence gives Leo's home city.|a1-pron
Hören|Der Bus kommt um acht Uhr, nicht um sieben.|Wann kommt der Bus?|Um acht Uhr|Um sieben Uhr|Um neun Uhr|Nicht negates sieben.|a1-time
Hören|Ich möchte keinen Tee. Ich nehme einen Kaffee.|Was nimmt die Person?|Einen Kaffee|Einen Tee|Ein Wasser|Keinen negates the tea order.|a1-neg
Dialog|Guten Tag, wie heißen Sie?|Welche Antwort passt?|Ich heiße Sam.|Mir geht es gestern.|Das ist ein Tisch.|The question asks for a name.|a1-address
Dialog|Entschuldigung, wo ist der Bahnhof?|Welche Antwort hilft?|Der Bahnhof ist dort links.|Ich bin am Montag.|Ich heiße Bahnhof.|Give a location to answer wo.|a1-sentence
Schreiben||Welche Nachricht ist korrekt geschrieben?|Ich lerne Deutsch.|ich lerne deutsch.|Ich Lerne deutsch.|Sentence beginnings and the noun Deutsch are capitalized.|a1-capital
Schreiben||Welche Frage ist richtig?|Wo wohnst du?|Wo du wohnst?|Wo wohnen du?|The finite verb follows the question word.|a1-question
@A2
Wort||Was bedeutet „die Umgebung“?|surroundings|appointment|ticket|Umgebung refers to the surrounding area.|a2-weak
Wort||Welches Verb bedeutet „to book a room“?|ein Zimmer buchen|ein Zimmer verlassen|ein Zimmer öffnen|Buchen means to book or reserve.|a2-prefix
Grammatik||Ich stelle die Tasche auf ___ Stuhl.|den|dem|der|A destination with auf takes accusative here.|a2-direction
Grammatik||Ich bleibe zu Hause, weil ich krank ___.|bin|sein|ist|The finite verb closes this weil clause.|a2-weil
Lesen|Die Praxis ist am Mittwoch nur bis zwölf Uhr geöffnet. Am Donnerstag gelten die normalen Zeiten.|Was gilt am Mittwoch?|Sie schließt um zwölf Uhr.|Sie öffnet erst um zwölf Uhr.|Sie ist ganztägig geschlossen.|Nur bis zwölf identifies the closing time.|a2-before
Lesen|Nina wollte mit dem Rad fahren. Weil es regnete, nahm sie die Straßenbahn.|Wie ist Nina gefahren?|Mit der Straßenbahn|Mit dem Rad|Mit dem Auto|Nahm is the past form of nehmen.|a2-past
Hören|Ich habe den Kuchen schon gebacken. Jetzt muss ich nur noch den Tisch decken.|Was fehlt noch?|Den Tisch decken|Den Kuchen backen|Den Kuchen kaufen|Nur noch identifies the remaining task.|a2-participle
Hören|Der Kurs ist voll. Ich frage, ob im Mai ein neuer Kurs beginnt.|Was fragt die Person?|Ob im Mai ein neuer Kurs beginnt|Ob der Kurs heute endet|Ob der Kurs billiger ist|Ob introduces a yes/no question indirectly.|a2-ob
Dialog|Warum bist du gestern nicht gekommen?|Welche Antwort passt?|Weil ich arbeiten musste.|Weil musste ich arbeiten.|Obwohl ich morgen.|The modal musste comes last in the weil clause.|a2-modalpast
Dialog|Kann ich die Jacke umtauschen?|Welche Antwort passt?|Ja, haben Sie den Kassenbon dabei?|Die Jacke ist gestern.|Ich kann nicht Jacke.|The reply asks for the receipt needed for an exchange.|a2-dative
Schreiben||Welche Form ist richtig?|Ein kleines Kind spielt.|Ein kleine Kind spielt.|Ein kleinen Kind spielt.|Ein lacks an ending here, so kleines marks neuter nominative.|a2-mixed
Schreiben||Welche Korrektur stimmt?|Gestern habe ich eingekauft.|Gestern ich habe eingekauft.|Gestern habe ich einkaufen.|The finite auxiliary is second and the participle is final.|a2-participle
@B1
Wort||Was bedeutet „eine Frist einhalten“?|meet a deadline|extend a break|cancel a meeting|Eine Frist einhalten means to meet a deadline.|b1-prepverb
Wort||Welche Verbindung bedeutet „to make a decision“?|eine Entscheidung treffen|eine Entscheidung tragen|eine Entscheidung ziehen|Treffen is the usual verb in this expression.|b1-verbvalency
Grammatik||Das ist der Kollege, mit ___ ich arbeite.|dem|den|der|Mit governs dative; the masculine relative form is dem.|b1-relprep
Grammatik||Wenn ich mehr Zeit hätte, ___ ich länger bleiben.|würde|werde|bin|Würde plus infinitive expresses the hypothetical result.|b1-condition
Lesen|Die Veranstaltung findet im Freien statt. Bei starkem Regen wird sie in die Aula verlegt.|Was passiert bei starkem Regen?|Sie findet in der Aula statt.|Sie fällt immer aus.|Sie beginnt später.|Verlegt means moved to another location.|b1-passive
Lesen|Der Kurs ist kostenlos, allerdings müssen die Teilnehmenden ihre Materialien selbst bezahlen.|Welche Aussage stimmt?|Der Kurs ist gratis, die Materialien kosten Geld.|Alles ist kostenlos.|Nur die Materialien sind gratis.|Allerdings introduces a qualification.|b1-concession
Hören|Ich hatte die Nachricht schon gelesen, bevor du mich angerufen hast.|Was geschah zuerst?|Die Nachricht wurde gelesen.|Der Anruf kam.|Beides geschah gleichzeitig.|Hatte gelesen marks the earlier past event.|b1-pluperf
Hören|Ich frage mich, ob wir den Termin verschieben können. Morgen bin ich leider nicht da.|Was möchte die Person wissen?|Ob eine Terminänderung möglich ist|Ob der Termin gestern war|Ob jemand Urlaub gebucht hat|Verschieben means to move the appointment.|b1-indirect
Dialog|Leider kann ich am Dienstag nicht. Wäre Donnerstag möglich?|Welche Antwort passt?|Ja, Donnerstag passt mir gut.|Nein, Dienstag ist ein Tag.|Ich war gestern möglich.|The response confirms the proposed alternative.|b1-condition
Dialog|Weshalb hast du den Bericht noch nicht geschickt?|Welche Antwort erklärt den Grund?|Ich warte noch auf die letzten Zahlen.|Ich schicke, obwohl die Zahlen.|Damit gestern der Bericht.|Auf etwas warten explains the delay.|b1-prepverb
Schreiben||Welche Form ist korrekt?|Das ist der Mann, den ich kenne.|Das ist der Mann, dem ich kenne.|Das ist der Mann, der ich kenne ihn.|Kennen takes an accusative object, den.|b1-relobj
Schreiben||Welche Form ist korrekt?|Ich lerne, um die Prüfung zu bestehen.|Ich lerne, damit die Prüfung zu bestehen.|Ich lerne, um ich bestehe die Prüfung.|Um … zu expresses purpose with an infinitive.|b1-purpose
@B2
Wort||Was bedeutet „einen Einwand erheben“?|raise an objection|withdraw money|collect evidence|Einwand erheben means to raise an objection.|b2-register
Wort||Was bedeutet „unter Vorbehalt“?|subject to a reservation|without any conditions|in advance|Unter Vorbehalt signals a qualification or reservation.|b2-contrast
Grammatik||Der Sprecher erklärt, die Maßnahme ___ sinnvoll.|sei|sind|seien|Sei is singular Konjunktiv I of sein in reported speech.|b2-reported
Grammatik||Je früher wir beginnen, ___ schneller sind wir fertig.|desto|obwohl|sobald|Je … desto links two comparatives.|b2-je
Lesen|Die Kosten sinken zwar im Betrieb, allerdings steigt zunächst der Aufwand für die Umstellung.|Welche Einschränkung nennt der Text?|Die Umstellung verursacht zunächst mehr Aufwand.|Die Betriebskosten steigen dauerhaft.|Es gibt keine Einsparungen.|Zwar … allerdings contrasts savings with initial effort.|b2-contrast
Lesen|Die Studie zeigt eine Korrelation zwischen Schlafdauer und Leistung. Ob ein Faktor den anderen verursacht, wurde nicht untersucht.|Was ist nicht belegt?|Ein ursächlicher Zusammenhang|Ein beobachteter Zusammenhang|Dass beide Größen untersucht wurden|Correlation alone does not establish causality.|b2-nominal
Hören|Die Unterlagen hätten bis Freitag vorliegen sollen. Nun rechnen wir erst am Montag mit ihnen.|Was ist tatsächlich zu erwarten?|Die Unterlagen kommen voraussichtlich Montag.|Sie kamen am Freitag.|Sie sind nicht mehr nötig.|Hätten … sollen describes an unfulfilled expectation.|b2-irrealis
Hören|Der Antrag kann erst nach Prüfung der Nachweise genehmigt werden.|Was ist Voraussetzung für die Genehmigung?|Die Prüfung der Nachweise|Die Ablehnung des Antrags|Eine mündliche Zusage|Erst nach marks a prerequisite.|b2-modalpass
Dialog|Ich halte den Zeitplan für zu knapp. Wie sehen Sie das?|Welche Antwort ist ausgewogen?|Ich teile die Sorge. Eine längere Testphase wäre sinnvoll.|Sie irren sich immer.|Der Zeitplan hat gestern gesprochen.|The response acknowledges the concern and proposes a change.|b2-register
Dialog|Könnten Sie Ihre Schlussfolgerung etwas genauer erläutern?|Welche Antwort passt?|Gern. Ich stütze mich vor allem auf die Messwerte.|Das hat nichts mit meiner Aussage zu tun.|Ich bin deshalb erläutern.|The answer identifies the basis of the conclusion.|b2-register
Schreiben||Welche indirekte Frage ist korrekt?|Ich möchte wissen, wann die Sitzung beginnt.|Ich möchte wissen, wann beginnt die Sitzung.|Ich möchte wissen, wann die Sitzung beginnen.|The embedded question puts the finite verb last.|b2-indirect
Schreiben||Welche Form ist korrekt?|Die Daten hätten geprüft werden müssen.|Die Daten hätten prüfen geworden müssen.|Die Daten hätten geprüft müssen werden sein.|The modal perfect passive uses hätten + participle + werden + müssen.|b2-double
@C1
Wort||Was bedeutet „die Tragweite einer Entscheidung“?|the scope and consequences|the speed of the decision|the wording alone|Tragweite refers to the extent and implications.|c1-nominal
Wort||Was bedeutet „einen Sachverhalt einordnen“?|put a matter into context|deny that it happened|repeat it word for word|Einordnen means to contextualize or classify.|c1-function
Grammatik||Die Daten ___ auf einen Zusammenhang hin.|deuten|deutet|deutest|Daten is plural; the separable verb is hindeuten.|c1-separable
Grammatik||Das Verfahren scheint zuverlässig ___ sein.|zu|um|dass|Scheinen takes a zu-infinitive in this construction.|c1-control
Lesen|Die Maßnahme dürfte kurzfristig entlasten. Ob sie langfristig wirkt, hängt von der Finanzierung ab.|Wie sicher ist die langfristige Wirkung?|Sie hängt von einer Bedingung ab.|Sie ist bereits nachgewiesen.|Sie ist grundsätzlich ausgeschlossen.|The second sentence explicitly conditions long-term effects.|c1-modal
Lesen|Die Auswertung berücksichtigt nur vollständige Datensätze. Da Ausfälle systematisch mit der Messdauer zusammenhängen, ist eine Verzerrung möglich.|Welche Einschränkung folgt?|Die Auswahl könnte die Ergebnisse verzerren.|Die Ergebnisse sind zwingend falsch.|Die Messdauer hat keinen Einfluss.|Systematic missingness may introduce bias.|c1-discourse
Hören|Die Autorin räumt ein, dass die Stichprobe klein sei, hält die Befunde jedoch für einen Ausgangspunkt weiterer Forschung.|Wie bewertet sie die Befunde?|Als Ausgangspunkt mit Einschränkung|Als abschließenden Beweis|Als völlig unbrauchbar|The concession acknowledges a limitation while retaining value.|c1-reportedtime
Hören|Die Umsetzung ist zwar vorgesehen, vorbehaltlich einer abschließenden Prüfung liegt aber noch keine Freigabe vor.|Was fehlt noch?|Die Freigabe|Die Planung|Die Prüfung ist bereits genehmigt|Vorgesehen does not mean approved.|c1-nomprep
Dialog|Könnten Sie den Unterschied zwischen Befund und Interpretation erläutern?|Welche Antwort ist präzise?|Der Befund beschreibt die Beobachtung; die Interpretation deutet sie.|Beides ist immer dasselbe.|Die Interpretation ersetzt die Beobachtung.|The reply distinguishes observation from interpretation.|c1-function
Dialog|Wie verlässlich ist die Prognose angesichts der Datenlücken?|Welche Antwort ist angemessen?|Sie ist nur eingeschränkt belastbar; zusätzliche Daten wären hilfreich.|Sie ist garantiert richtig.|Datenlücken sind nie relevant.|The response appropriately qualifies confidence.|c1-modal
Schreiben||Welche Form ist korrekt?|Die unter Berücksichtigung der Unsicherheit geschätzten Werte variieren.|Die unter Berücksichtigung der Unsicherheit geschätzte Werte variieren.|Die unter Berücksichtigung der Unsicherheit geschätzt Werte variieren.|The plural attributive participle after die takes -en.|c1-attribute
Schreiben||Welche Form ist korrekt?|Er erklärte, er habe die Prüfung abgeschlossen.|Er erklärte, er hätten die Prüfung abgeschlossen.|Er erklärte, er sei die Prüfung abgeschlossen.|Habe is third-person singular Konjunktiv I of haben.|c1-reportedtime
@C2
Wort||Was bedeutet „allenfalls vorläufig“?|at best provisional|definitively established|entirely impossible|Allenfalls limits the claim to a provisional status.|c2-scope
Wort||Was bedeutet „ein Argument entkräften“?|weaken or refute an argument|repeat an argument|conceal an argument|Entkräften means to undermine the force of a claim.|c2-contrast
Grammatik||Welche Form betont den Gegensatz am klarsten?|Nicht die Methode, sondern ihre Anwendung ist strittig.|Die Methode und ihre Anwendung sind beides nicht strittig.|Die Methode ist strittig, weil ihre Anwendung.|Nicht … sondern corrects the scope of the contrast.|c2-contrast
Grammatik||Welche Form wahrt die Einschränkung?|So plausibel die These auch sein mag, sie bleibt unbewiesen.|Die These ist deshalb zweifellos bewiesen.|Die These mag sein, weil auch.|So … auch introduces a concession without removing the main claim.|c2-concess
Lesen|Die Kritik betrifft weniger den Ansatz selbst als die Reichweite der daraus gezogenen Schlüsse. Eine Revision der Schlussfolgerung wäre daher ausreichend.|Was kritisiert der Text hauptsächlich?|Die Reichweite der Schlüsse|Den Ansatz an sich|Die sprachliche Länge|Weniger … als shifts emphasis to the scope of the conclusions.|c2-scopefocus
Lesen|Von einem Scheitern kann keine Rede sein. Ebenso verfrüht wäre es jedoch, von einem uneingeschränkten Erfolg zu sprechen.|Welche Position vertritt der Text?|Weder Scheitern noch uneingeschränkter Erfolg|Uneingeschränkter Erfolg|Vollständiges Scheitern|Both extreme judgments are rejected.|c2-negscope
Hören|Die Befunde mögen die Hypothese stützen; sie vermögen sie für sich genommen jedoch nicht zu beweisen.|Was wird unterschieden?|Unterstützung und Beweis|Beweis und Widerlegung|Hypothese und Datensatzgröße|Für sich genommen limits the evidential claim.|c2-modal
Hören|Soweit die Einwände die Kosten betreffen, sind sie berechtigt. Daraus folgt freilich noch nicht, dass die Maßnahme insgesamt abzulehnen wäre.|Welche Schlussfolgerung passt?|Die Kostenkritik ist berechtigt, die Gesamtentscheidung bleibt offen.|Die Maßnahme muss abgelehnt werden.|Die Kostenkritik ist unbegründet.|Soweit restricts the concession; the second sentence rejects an automatic inference.|c2-concess
Dialog|Sie sprechen von einem Beleg. Ist damit ein zwingender Nachweis gemeint?|Welche Antwort ist differenziert?|Eher ein Indiz, dessen Aussagekraft von weiteren Daten abhängt.|Ja, jedes Indiz ist ein Beweis.|Nein, die Daten sind bedeutungslos.|The response distinguishes an indication from proof.|c2-register
Dialog|Wie würden Sie die Gegenposition fair wiedergeben?|Welche Antwort passt?|Sie benennt einen realen Zielkonflikt, gewichtet die langfristigen Folgen aber anders.|Sie hat offensichtlich keinerlei Gründe.|Sie ist falsch, weil ich recht habe.|A fair summary preserves the opposing argument.|c2-paraphrase
Schreiben||Welche Formulierung ist präzise und zurückhaltend?|Die Ergebnisse legen einen Zusammenhang nahe, belegen ihn aber nicht abschließend.|Die Ergebnisse beweisen ohne jede Einschränkung alle Zusammenhänge.|Die Ergebnisse sind irgendwie vielleicht alles.|Legen nahe distinguishes an indication from conclusive proof.|c2-register
Schreiben||Welche Variante ist syntaktisch parallel?|Die Analyse dient der Prüfung der Annahmen und der Bewertung der Ergebnisse.|Die Analyse dient der Prüfung der Annahmen und um die Ergebnisse bewertet.|Die Analyse dient prüfen und der Bewertung.|Both coordinated complements use the same nominal structure.|c2-parallel
`;
function parse(raw){
 let level='',items=[],counts={};
 for(const line of raw.trim().split('\n')){
  if(line.startsWith('@')){level=line.slice(1);continue}
  if(!line.trim())continue;
  const [skill,stimulus,prompt,answer,a,b,hint,ref]=line.split('|');
  const key=level+':'+skill,n=counts[key]||0;counts[key]=n+1;
  items.push({id:'diagnostic:'+key+':'+n,level,skill,stimulus,prompt,answer,choices:[answer,a,b],hint,ref});
 }
 return items;
}
const items=parse(source),byId=new Map(items.map(q=>[q.id,q]));
const skills=['Wort','Grammatik','Lesen','Hören','Dialog','Schreiben'];
function find(id){return byId.get(id)||null}
function question(skill,id){
 const q=find(id);if(!q||q.skill!==skill)return null;
 return {...q,...(skill==='Lesen'?{kind:'passage',mode:'read',title:'Reading check',passage:q.stimulus}:{}),
  ...(skill==='Hören'?{audio:q.stimulus}:{}),...(skill==='Dialog'?{kind:'dialog',partner:q.stimulus,goal:'Choose an appropriate reply.'}:{})};
}
// A run samples each skill equally. Shuffle only choices, keeping the IDs and
// question order stable so an interrupted run can be resumed exactly.
function create(level,random=Math.random){
 const qs=items.filter(q=>q.level===level);if(!qs.length)return null;
 const choices=qs.map(q=>{const a=[...q.choices];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a});
 return {level,ids:qs.map(q=>q.id),choices,answers:[],finished:false};
}
function validRun(r){
 if(!r||!Array.isArray(r.ids)||!Array.isArray(r.choices)||!Array.isArray(r.answers)||r.ids.length!==items.filter(q=>q.level===r.level).length||!r.ids.length||r.choices.length!==r.ids.length||r.answers.length>r.ids.length)return false;
 return new Set(r.ids).size===r.ids.length&&r.ids.every((id,i)=>{
  const q=find(id),cs=r.choices[i];return q?.level===r.level&&Array.isArray(cs)&&cs.length===3&&new Set(cs).size===3&&cs.every(c=>q.choices.includes(c))&&
   (i>=r.answers.length||cs.includes(r.answers[i]));
 })&&typeof r.finished==='boolean'&&(!r.finished||r.answers.length===r.ids.length);
}
function report(r){
 if(!validRun(r))return null;
 const result=Object.fromEntries(skills.map(s=>[s,{correct:0,total:0,missed:[]}]));
 r.answers.forEach((a,i)=>{const q=find(r.ids[i]),s=result[q.skill];s.total++;if(a===q.answer)s.correct++;else s.missed.push(q.id)});
 return result;
}
// Latest distinct answers prevent repeated attempts at the same item from
// inflating the evidence count. Unattempted skills remain explicitly unknown.
function evidence(events,level){
 const latest=new Map();
 for(const e of events||[]){const q=find(e?.id);if(!q||q.level!==level||e.skill!==q.skill||e.mode!=='diagnostic'||!Number.isFinite(e.at))continue;
  if(!latest.has(q.id)||latest.get(q.id).at<=e.at)latest.set(q.id,e);
 }
 return skills.map(skill=>{
  const es=[...latest.values()].filter(e=>e.skill===skill),correct=es.filter(e=>e.ok).length;
  return {skill,attempted:es.length,correct,total:items.filter(q=>q.level===level&&q.skill===skill).length};
 });
}
// Build a small follow-up set from the latest distinct answers. A corrected
// item leaves the urgent queue. Unseen tasks provide variety after mistakes.
function plan(events,level,limit=8,now=Date.now()){
 const latest=new Map();
 for(const e of events||[]){
  const q=find(e?.id);
  if(!q||q.level!==level||e.skill!==q.skill||!Number.isFinite(e.at)||e.at>now||!['diagnostic','quiz'].includes(e.mode))continue;
  if(!latest.has(q.id)||latest.get(q.id).at<=e.at)latest.set(q.id,e);
 }
 const groups=skills.map(skill=>{
  const pool=items.filter(q=>q.level===level&&q.skill===skill).map(q=>{
   const e=latest.get(q.id),reason=!e?'Not yet sampled':!e.ok?'Previous error':'Refresh a correct answer';
   return {q,reason,priority:!e?2:!e.ok?3:1,at:e?.at||0};
  }).sort((a,b)=>b.priority-a.priority||a.at-b.at||a.q.id.localeCompare(b.q.id));
  const tried=pool.filter(x=>x.priority!==2),wrong=tried.filter(x=>x.priority===3).length;
  return {skill,pool,priority:wrong?3+wrong/Math.max(1,tried.length):tried.length?1:2};
 }).sort((a,b)=>b.priority-a.priority);
 const out=[],max=Math.max(1,Math.min(12,Math.floor(limit||8)));
 while(out.length<max&&groups.some(g=>g.pool.length)){
  for(const g of groups){if(g.pool.length&&out.length<max)out.push(g.pool.shift())}
 }
 return out;
}
const api={items,skills,find,question,create,validRun,report,evidence,plan};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioAssessment=api;
})(globalThis);
