/* Guided, offline conversational missions and sentence construction.
   The stable question IDs reuse the existing learning history and backup. */
(function(root){
'use strict';
const course=typeof module!=='undefined'&&module.exports?require('./course.js'):root.StudioCourse;
// Each unit contains two original conversation turns. Alternatives are real
// German expressions, but the question/user's stated goal determines the reply.
const dialogues=[
 ['A1-introductions','At a language class','Classmate',[
 ['Hallo! Wie heißt du?','Introduce yourself.','Ich heiße Alex.','Ich komme um acht Uhr.','Der Kurs ist teuer.','Wie heißt du? asks for your name. Ich heiße introduces yourself.'],
 ['Woher kommst du?','Say where you are from.','Ich komme aus Spanien.','Ich bin im Supermarkt.','Ich habe zwei Bücher.','Woher? asks about origin. Use aus + country.']]],
 ['A1-home','A visit at home','Visitor',[
 ['Wer ist das auf dem Foto?','Introduce your brother.','Das ist mein Bruder.','Das ist ein Fenster.','Ich wohne in Berlin.','Wer? asks about a person; mein Bruder uses masculine mein.'],
 ['Wo ist das Bad?','Say it is next to the kitchen.','Es ist neben der Küche.','Die Küche ist groß.','Ich habe kein Brot.','For a fixed location, neben takes the dative: der Küche.']]],
 ['A1-shopping','At the bakery','Shop assistant',[
 ['Guten Tag! Was darf es sein?','Order two rolls.','Ich hätte gern zwei Brötchen.','Der Kaffee ist heiß.','Ich wohne hier.','Ich hätte gern … is a useful polite ordering phrase.'],
 ['Möchten Sie eine Tüte?','Decline politely.','Nein, danke.','Ja, ich bin neu hier.','Wie spät ist es?','Nein, danke is a natural polite refusal.']]],
 ['A1-day','Finding your train','Station employee',[
 ['Der Zug nach Hannover fährt heute von Gleis drei.','Confirm the platform.','Also von Gleis drei?','Wie viel kostet Milch?','Ich bin müde.','Gleis is the platform/track. Also …? confirms a detail.'],
 ['Wann möchten Sie fahren?','Say at nine o’clock.','Um neun Uhr.','Am Bahnhof.','Mit meiner Schwester.','Use um for a specific clock time.']]],
 ['A2-appointments','Rescheduling a visit','Receptionist',[
 ['Ihr Termin ist am Dienstag um zehn Uhr.','Say you cannot come because you work.','Ich kann nicht kommen, weil ich arbeiten muss.','Ich komme, weil ich Urlaub habe.','Der Termin war gestern.','weil sends the finite verb (muss) to the end.'],
 ['Wie wäre es mit Donnerstag?','Accept and thank them.','Donnerstag passt mir gut, vielen Dank.','Donnerstag ist leider unmöglich.','Ich war am Donnerstag dort.','passt mir gut is a natural way to accept a proposed time.']]],
 ['A2-journeys','A missed connection','Travel information',[
 ['Was ist passiert?','Explain that you missed your train.','Ich habe meinen Zug verpasst.','Ich steige gleich aus.','Ich fahre jeden Morgen.','Perfekt: haben + verpasst. Meinen Zug is accusative.'],
 ['Der nächste Zug fährt um 14 Uhr.','Ask whether you need a new ticket.','Brauche ich eine neue Fahrkarte?','Wo ist mein Hotelzimmer?','Ich habe morgen frei.','A yes/no question begins with the conjugated verb.']]],
 ['A2-stories','Talking about the weekend','Friend',[
 ['Was hast du am Wochenende gemacht?','Say you visited friends.','Ich habe Freunde besucht.','Ich besuche morgen Freunde.','Ich besuche oft meine Eltern.','Use Perfekt for a completed conversational past event.'],
 ['Und was habt ihr danach gemacht?','Describe what happened next.','Danach sind wir spazieren gegangen.','Vorher gehen wir einkaufen.','Wir werden nächste Woche umziehen.','Danach occupies position one; sind follows as the finite verb.']]],
 ['A2-choices','Choosing a course','Friend',[
 ['Der Abendkurs kostet 180 Euro, der Wochenendkurs 240 Euro.','Point out the cheaper option.','Der Abendkurs ist günstiger.','Der Wochenendkurs ist günstiger.','Beide Kurse kosten gleich viel.','Komparativ: günstig → günstiger.'],
 ['Welchen Kurs möchtest du besuchen?','Say you plan to attend the evening course.','Ich habe vor, den Abendkurs zu besuchen.','Ich habe den Abendkurs schon beendet.','Ich möchte keinen Kurs besuchen.','vorhaben + zu + infinitive expresses a plan.']]],
 ['B1-work','A job interview','Interviewer',[
 ['Welche Aufgaben haben Sie in Ihrem bisherigen Beruf übernommen?','Describe responsibility for planning.','Ich war für die Planung von Projekten verantwortlich.','Ich möchte künftig weniger Verantwortung übernehmen.','Ich habe mich noch nicht beworben.','für etwas verantwortlich sein is a useful professional construction.'],
 ['Was erwarten Sie von Ihrer neuen Stelle?','Say you want a position matching your experience.','Ich suche eine Stelle, die zu meiner Erfahrung passt.','Ich habe die alte Stelle bereits gekündigt.','Das Vorstellungsgespräch findet morgen statt.','The relative clause die … passt describes eine Stelle.']]],
 ['B1-opinions','Planning a team activity','Colleague',[
 ['Ich finde, wir sollten sofort anfangen.','Disagree politely and suggest waiting.','Ich verstehe deinen Vorschlag, würde aber lieber abwarten.','Ich bin ganz deiner Meinung.','Ich habe den Vorschlag schon umgesetzt.','würde lieber expresses a cautious preference.'],
 ['Was hältst du davon, zunächst einen kleinen Test zu machen?','Agree to try the idea.','Das klingt vernünftig. Lass uns das ausprobieren.','Ich möchte den Test auf keinen Fall machen.','Der Test ist gestern gescheitert.','Das klingt vernünftig is a natural way to accept a suggestion.']]],
 ['B1-services','At an administration office','Official',[
 ['Wie kann ich Ihnen helfen?','Ask which documents you need.','Könnten Sie mir sagen, welche Unterlagen ich brauche?','Ich habe die Unterlagen gestern abgeholt.','Ich brauche keine Informationen.','An indirect question has verb-final order.'],
 ['Ihr Antrag wird nächste Woche bearbeitet.','Ask when you will receive the decision.','Wann kann ich mit dem Bescheid rechnen?','Wo habe ich den Antrag abgegeben?','Der Antrag ist bereits genehmigt.','mit etwas rechnen here means to expect something.']]],
 ['B1-experiences','Explaining an unexpected event','Friend',[
 ['Warum bist du so spät gekommen?','Say you had the bicycle repaired.','Ich musste mein Fahrrad reparieren lassen.','Ich habe das Fahrrad selbst verkauft.','Ich komme morgen früher.','lassen + infinitive expresses having someone perform an action.'],
 ['Was hast du gemacht, nachdem du die Nachricht bekommen hattest?','Say you called immediately.','Nachdem ich die Nachricht bekommen hatte, rief ich sofort an.','Bevor ich die Nachricht bekam, werde ich anrufen.','Ich lese die Nachricht gerade.','Plusquamperfekt marks the earlier event.']]],
 ['B2-discussion','A discussion about remote work','Colleague',[
 ['Mobiles Arbeiten hat viele Vorteile. Gibt es aus Ihrer Sicht auch Nachteile?','Acknowledge advantages but raise a concern.','Trotz der Vorteile fehlt mitunter der persönliche Austausch.','Mobiles Arbeiten ist ausschließlich vorteilhaft.','Der persönliche Austausch wurde gestern abgesagt.','trotz signals concession; mitunter means sometimes.'],
 ['Welche Schlussfolgerung ziehen Sie daraus?','Suggest more research.','Daraus folgt, dass weitere Untersuchungen sinnvoll wären.','Daraus folgt, dass wir die Frage nie untersucht haben.','Dazu habe ich gestern einen Termin vereinbart.','Daraus folgt, dass links a conclusion to preceding evidence.']]],
 ['B2-news','Discussing a news report','Reporter',[
 ['Die Ministerin sagte: „Die Lage ist stabil.“','Report the statement without endorsing it.','Die Ministerin sagte, die Lage sei stabil.','Die Lage ist nachweislich stabil.','Die Ministerin wird morgen sprechen.','Konjunktiv I sei marks reported speech.'],
 ['Der Bericht lässt den tatsächlichen Nutzen offen.','Express the uncertainty.','Es bleibt unklar, ob die Maßnahme erfolgreich war.','Der Erfolg ist zweifelsfrei belegt.','Die Maßnahme wurde noch nicht angekündigt.','ob introduces an indirect yes/no question.']]],
 ['B2-process','Describing a technical procedure','Supervisor',[
 ['Was muss vor der Abgabe der Unterlagen geschehen?','Explain mandatory review.','Die Unterlagen müssen vor der Abgabe geprüft werden.','Die Unterlagen sind schon abgegeben worden.','Die Unterlagen dürfen ungeprüft bleiben.','Modalverb + Passiv: müssen geprüft werden.'],
 ['Ist das Gerät bereits angeschlossen?','Confirm its current state.','Ja, das Gerät ist angeschlossen.','Nein, das Gerät wird noch angeschlossen.','Wir schließen es erst morgen an.','Zustandspassiv describes the resulting state.']]],
 ['B2-decisions','A project retrospective','Project manager',[
 ['Die Kosten waren deutlich höher als erwartet. Was hätten wir anders machen können?','Say earlier planning could have reduced costs.','Bei rechtzeitiger Planung hätten wir Kosten sparen können.','Wir haben von Anfang an sämtliche Kosten vermieden.','Die Kosten werden künftig bestimmt höher sein.','hätten … sparen können expresses an unreal past possibility.'],
 ['Welchen Vorteil bringt die neue Regelung?','Describe the benefit for everyone.','Die Einführung der Regelung hat Vorteile für alle Beteiligten.','Die Einführung ist schon gescheitert.','Alle Beteiligten lehnen die Regelung ab.','Nominalisation (Einführung) allows compact formal style.']]],
 ['C1-research','Discussing a research paper','Research colleague',[
 ['Beweisen die Daten einen kausalen Zusammenhang?','Qualify the conclusion cautiously.','Die bislang erhobenen Daten erlauben keine eindeutige Schlussfolgerung.','Die Kausalität ist damit zweifelsfrei bewiesen.','Wir haben die Daten noch nicht gespeichert.','erlauben keine eindeutige Schlussfolgerung limits the strength of the claim.'],
 ['Wie würden Sie den beobachteten Effekt einordnen?','Express that it is likely systematic.','Die Ergebnisse dürften auf einen systematischen Effekt hinweisen.','Die Ergebnisse haben den Effekt vollständig ausgeschlossen.','Die Ergebnisse müssen morgen erhoben werden.','dürfte expresses probability rather than an obligation.']]],
 ['C1-formal','Professional correspondence','Business partner',[
 ['Könnten Sie uns die fehlenden Unterlagen zusenden?','Promise to provide them formally.','Wir stellen Ihnen die erforderlichen Unterlagen zur Verfügung.','Wir haben die Unterlagen endgültig vernichtet.','Wir verlangen die Unterlagen von Ihnen.','zur Verfügung stellen is a formal fixed expression.'],
 ['Die Lieferung verzögert sich erneut.','Give a formal apology and explanation.','Aufgrund der Verzögerung bitten wir um Verständnis.','Die Lieferung traf früher als vereinbart ein.','Die Lieferung wurde pünktlich bestätigt.','aufgrund + genitive expresses cause.']]],
 ['C1-negotiation','Negotiating a proposal','Committee chair',[
 ['Was geschieht, wenn beide Seiten dem Vorschlag zustimmen?','Describe the consequence formally.','Sollte der Vorschlag angenommen werden, treten die Regeln sofort in Kraft.','Die Regeln wurden gestern aufgehoben.','Die Regeln treten nur bei Ablehnung in Kraft.','Conditional verb-first clause with sollte.'],
 ['Die Kosten könnten steigen. Würde das Ihre Position ändern?','Say the measure remains necessary.','Selbst wenn die Kosten steigen, bleibt die Maßnahme notwendig.','Sobald die Kosten steigen, entfällt jede Notwendigkeit.','Die Kosten sind bereits gesunken.','selbst wenn marks a concession that does not alter the conclusion.']]],
 ['C1-systems','Discussing organisational procedures','Auditor',[
 ['Welche Vorgabe ist in diesem Verfahren besonders wichtig?','Say compliance must be ensured.','Hier ist auf die Einhaltung der Vorschriften zu achten.','Die Vorschriften wurden ersatzlos gestrichen.','Die Einhaltung der Vorschriften ist freiwillig.','sein + zu + infinitive expresses necessity in formal instructions.'],
 ['Wie erfahren die Beteiligten von den Ergebnissen?','Explain written notification.','Jeder bekommt die Ergebnisse schriftlich mitgeteilt.','Die Ergebnisse werden geheim gehalten.','Niemand darf die Ergebnisse erfahren.','bekommen + participle is a recipient-focused passive alternative.']]],
 ['C2-nuance','Assessing an editorial','Editor',[
 ['Der Autor macht einen berechtigten Einwand. Reicht er für die Schlussfolgerung aus?','Concede the point but say it falls short.','Mag der Einwand berechtigt sein, so greift er dennoch zu kurz.','Der Einwand widerlegt die These abschließend.','Der Autor hat keinerlei Einwand erhoben.','Mag … so … expresses a nuanced concession.'],
 ['Wie beurteilen Sie den Reifegrad des Entwurfs?','Say it is bold but not fully developed.','Der Vorschlag ist zwar mutig, keineswegs jedoch ausgereift.','Der Entwurf ist in jeder Hinsicht ausgereift.','Der Vorschlag ist weder mutig noch interessant.','zwar … jedoch creates contrast; keineswegs strengthens the negative.']]],
 ['C2-style','Revising an academic text','Editor',[
 ['Welche Formulierung legt den Schwerpunkt auf die fehlende Begründung?','Use a focused cleft-like structure.','Was uns fehlt, ist eine überzeugende Begründung.','Die Begründung liegt bereits vollständig vor.','Die Begründung wurde ausführlich zitiert.','Was uns fehlt foregrounds the missing element.'],
 ['Wie können wir das Verhältnis zwischen Präzision und Missverständnissen knapp formulieren?','Express that greater precision lowers risk.','Je präziser die Formulierung, desto geringer das Risiko eines Missverständnisses.','Je präziser die Formulierung, desto größer das Risiko.','Präzision hat grundsätzlich keinen Einfluss.','The elliptical je–desto construction is concise and balanced.']]],
 ['C2-hypotheticals','Evaluating a failed project','Reviewer',[
 ['Wäre der Fehler mit früherem Eingreifen vermeidbar gewesen?','State the counterfactual.','Hätte man früher reagiert, hätte sich das Problem vermeiden lassen.','Man hat früher reagiert und den Fehler behoben.','Das Problem lässt sich unter keinen Umständen vermeiden.','Verb-first counterfactual condition and Konjunktiv II perfect.'],
 ['Unter welcher Voraussetzung wäre eine Einigung denkbar?','Say both sides must agree.','Unter der Voraussetzung, dass beide Seiten zustimmen, wäre eine Einigung möglich.','Eine Einigung wäre selbst bei vollständiger Ablehnung garantiert.','Beide Seiten haben die Einigung bereits unterzeichnet.','Unter der Voraussetzung, dass introduces an explicit condition.']]],
 ['C2-rhetoric','Discussing a public argument','Moderator',[
 ['Was ergibt sich aus dem Bericht über die bisherige Einschätzung?','Attribute the finding to the report.','Dem Bericht zufolge wurde die Entwicklung unterschätzt.','Der Bericht widerlegt jede Unterschätzung.','Die Entwicklung wurde nie untersucht.','zufolge follows its dative complement in this construction.'],
 ['Wie lässt sich die Argumentation nachvollziehbarer machen?','Suggest disclosing assumptions.','Indem man die Annahmen offenlegt, macht man die Argumentation nachvollziehbar.','Indem man die Annahmen verschweigt, wird die Argumentation transparenter.','Die Annahmen sind für die Argumentation ohne Bedeutung.','indem expresses the means by which something is achieved.']]]
];
function chunks(sentence){
 const words=sentence.trim().split(/\s+/);
 // Long advanced sentences remain comfortable on mobile; retain punctuation.
 if(words.length<=13)return words;
 const out=[];for(let i=0;i<words.length;i+=2)out.push(words.slice(i,i+2).join(' '));return out;
}
const situations=dialogues.map(([unitId,title,partner,turns])=>{
 const unit=course.units.find(u=>u.id===unitId);
 return {unitId,title,partner,level:unit.level,questions:turns.map(([line,goal,answer,b,c,explanation],i)=>({
 id:'mission:'+unitId+':dialog:'+i,skill:'Dialog',level:unit.level,kind:'dialog',prompt:line,goal,partner,answer,choices:[answer,b,c],hint:explanation,audio:line
 }))};
});
const builders=course.units.flatMap(u=>u.phrases.map(([de,en],i)=>({
 id:'mission:'+u.id+':order:'+i,skill:'Satzbau',level:u.level,kind:'order',prompt:en,answer:de,chunks:chunks(de),hint:'Reference word order: '+de,reference:true,unitId:u.id
})));
const items=[...situations.flatMap(s=>s.questions),...builders],index=new Map(items.map(q=>[q.id,q]));
const forUnit=id=>items.filter(q=>q.id.startsWith('mission:'+id+':'));
const find=id=>index.get(id);
function stats(qs,state){
 const keys=new Set(qs.map(q=>q.skill+'|'+q.id)),latest=new Map();
 for(const e of state.events||[]){if(e.mode==='review')continue;const k=e.skill+'|'+e.id;if(keys.has(k)&&(!latest.has(k)||latest.get(k).at<=e.at))latest.set(k,e)}
 return {total:keys.size,attempted:latest.size,correct:[...latest.values()].filter(e=>e.ok).length};
}
const skills=['Wort','Wortformen','Grammatik','Lesen','Hören','Schreiben','Dialog','Satzbau'];
// Plan from the selected level, not random global errors. Reserve skill diversity
// before adding more tasks from the weaker pools. No model or internet needed.
function plan({pools,state,limit=10,now=Date.now(),random=Math.random}){
 const seen=new Set(),result=[],recent=(state.events||[]).filter(e=>e.mode!=='review'&&e.at<=now&&e.at>=now-14*86400000);
 const available=skills.map(skill=>{
  const qs=(pools[skill]||[]).filter(q=>q.skill===skill);
  const keys=new Set(qs.map(q=>q.skill+'|'+q.id)),history=recent.filter(e=>keys.has(e.skill+'|'+e.id)),n=history.length,accuracy=n?history.filter(e=>e.ok).length/n:null;
  return {skill,qs:course.practiceOrder(qs,state,now,random),priority:(accuracy===null?0.65:1-accuracy)+1/(n+2),n};
 }).filter(x=>x.qs.length).sort((a,b)=>b.priority-a.priority);
 const max=Math.min(20,Math.max(1,Math.floor(limit)));
 while(result.length<max&&available.some(x=>x.qs.length)){
  for(const p of available){
   let q;while(p.qs.length){const next=p.qs.shift(),key=next.skill+'|'+next.id;if(!seen.has(key)){seen.add(key);q=next;break}}
   if(q)result.push(q);if(result.length>=max)break;
  }
 }
 return result;
}
const api={situations,builders,items,forUnit,find,stats,skills,plan,chunks};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioCoach=api;
})(globalThis);
