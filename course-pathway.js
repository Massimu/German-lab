/* Evidence-based course planning. Self-practice and flashcard ratings are
   deliberately separate from assessed answers. All times are milliseconds. */
(function(root){
'use strict';
const transfers={
'A1-introductions':['Introduce yourself to a new neighbour in three sentences.','Hallo, ich heiße Sam. Ich komme aus Spanien. Woher kommen Sie?','Use a name and a place.','Ask a polite question.'],
'A1-home':['Describe one room and say who lives with you.','Meine Küche ist klein. Ich wohne mit meiner Schwester.','Name a room with its article.','Use a possessive or family word.'],
'A1-shopping':['Order a drink and ask its price.','Ich möchte einen Tee, bitte. Wie viel kostet er?','Use a polite request.','Ask a price question.'],
'A1-day':['Describe your morning and ask when a bus leaves.','Ich stehe um sieben Uhr auf. Wann fährt der Bus ab?','Place the time in the sentence.','Use a separable verb.'],
'A2-appointments':['Write a short message to move an appointment.','Leider kann ich am Dienstag nicht kommen. Können wir uns am Donnerstag treffen?','Give a reason or apology.','Suggest another time.'],
'A2-journeys':['Explain that your train is late and ask for an alternative.','Mein Zug hat Verspätung. Gibt es eine andere Verbindung nach Hannover?','Describe the problem.','Ask for a useful alternative.'],
'A2-stories':['Tell a short story about last weekend.','Am Samstag bin ich nach Hamburg gefahren. Danach habe ich meine Freunde besucht.','Use two past tense forms.','Connect the events in order.'],
'A2-choices':['Compare two ways to travel and choose one.','Der Zug ist schneller als der Bus. Ich nehme den Zug, weil ich wenig Zeit habe.','Use a comparative.','Give a reason for your choice.'],
'B1-work':['Introduce your work and describe a responsibility to a colleague.','Ich arbeite in der Datenanalyse. Zu meinen Aufgaben gehört es, Berichte zu prüfen.','Describe a specific responsibility.','Use a professional introduction.'],
'B1-opinions':['Give an opinion on remote work and acknowledge another view.','Meiner Meinung nach spart Homeoffice Zeit. Allerdings fehlt manchmal der persönliche Austausch.','State your position.','Include a contrasting point.'],
'B1-services':['Write to a service provider about a missing document.','Ich habe die Bestätigung noch nicht erhalten. Könnten Sie mir mitteilen, wann sie verschickt wird?','Identify the missing document.','Make a polite request.'],
'B1-experiences':['Describe a travel problem and how you solved it.','Als ich am Bahnhof ankam, war mein Zug schon abgefahren. Schließlich nahm ich einen anderen Zug.','Use a past sequence.','Explain the outcome.'],
'B2-discussion':['Argue for a change at work while addressing a counterargument.','Für flexible Arbeitszeiten spricht die höhere Eigenverantwortung. Zwar ist die Abstimmung aufwendiger, dennoch überwiegen die Vorteile.','Give a supported argument.','Address an objection explicitly.'],
'B2-news':['Summarize a news claim while distinguishing it from your opinion.','Laut dem Bericht soll die Zahl der Fahrgäste gestiegen sein. Ob der Trend anhält, bleibt abzuwarten.','Attribute the claim.','Express uncertainty accurately.'],
'B2-process':['Explain a process with a condition and a consequence.','Zunächst werden die Daten geprüft. Falls Werte fehlen, wird die Berechnung wiederholt.','Sequence the steps.','State a condition and consequence.'],
'B2-decisions':['Evaluate two options and recommend one with a caveat.','Obwohl die erste Lösung günstiger ist, empfehle ich die zweite. Sie ist zuverlässiger, erfordert jedoch mehr Zeit.','Compare relevant criteria.','Include a limitation.'],
'C1-research':['Explain a research finding and distinguish evidence from inference.','Die Ergebnisse deuten auf einen Zusammenhang hin. Daraus lässt sich jedoch keine Kausalität ableiten.','Qualify the strength of the evidence.','Distinguish correlation and causation.'],
'C1-formal':['Draft a concise formal request for an extension.','Aufgrund unvorhersehbarer Verzögerungen bitten wir Sie, die Frist bis zum 15. Mai zu verlängern. Für Ihr Verständnis danken wir Ihnen.','Use an appropriate formal register.','State the request and its reason clearly.'],
'C1-negotiation':['Propose a compromise with a condition and concession.','Sofern die Finanzierung gesichert ist, könnten wir dem Vorschlag zustimmen. Ungeachtet der Mehrkosten wäre eine Übergangsfrist sinnvoll.','Specify a condition.','Offer a realistic concession.'],
'C1-systems':['Explain how an institution handles an appeal.','Für die Prüfung ist die zuständige Stelle verantwortlich. Nach Eingang des Antrags wird der Bescheid schriftlich mitgeteilt.','Identify the responsible body.','Describe the procedure precisely.'],
'C2-nuance':['Rephrase a criticism so that it acknowledges merit while implying a limitation.','So nachvollziehbar der Einwand auch sein mag, er lässt die entscheidende Frage offen.','Express a genuine concession.','Preserve the implied criticism.'],
'C2-style':['Rewrite a wordy claim with precise emphasis and balanced structure.','Entscheidend ist weniger der Umfang der Daten als die Nachvollziehbarkeit ihrer Auswertung.','Remove unnecessary wording.','Control emphasis with a parallel structure.'],
'C2-hypotheticals':['Discuss a past alternative and its possible present consequence.','Hätte man die Risiken früher erkannt, wäre die Entscheidung heute vermutlich anders ausgefallen.','Use a counterfactual condition.','Qualify the consequence.'],
'C2-rhetoric':['Make a nuanced recommendation and disclose its assumptions.','Indem wir die Annahmen offenlegen, machen wir die Empfehlung überprüfbar. Sie gilt allerdings nur, sofern die Rahmenbedingungen unverändert bleiben.','Make the reasoning explicit.','State the scope of the recommendation.']
};
const key=q=>q.skill+'|'+q.id;
const cardKey=q=>q.skill==='Wort'?q.id:'review:'+q.skill+':'+q.id;
function build(unit,chapters,coach=[],state={},now=Date.now(),course=root.StudioCourse||(typeof require==='function'?require('./course.js'):null)){
 const all=[...unit.questions,...course.grammarQuestions(unit,chapters),...coach],unique=[...new Map(all.map(q=>[key(q),q])).values()];
 const keys=new Set(unique.map(key)),latest=new Map();
 for(const e of state.events||[]){
  const k=key(e);
  if(!keys.has(k)||e.mode==='review'||e.mode==='self-practice'||!Number.isFinite(e.at))continue;
  if(!latest.has(k)||latest.get(k).at<=e.at)latest.set(k,e);
 }
 const due=q=>{const c=state.cards?.[cardKey(q)];return !!c&&Number.isFinite(c.due)&&c.due<=now};
 const missed=q=>latest.has(key(q))&&!latest.get(key(q)).ok;
 const unseen=q=>!latest.has(key(q));
 const prioritized=qs=>[...qs].sort((a,b)=>(Number(missed(b))*4+Number(due(b))*2+Number(unseen(b)))-(Number(missed(a))*4+Number(due(a))*2+Number(unseen(a))));
 const definitions=[
  ['notice','Read & notice',q=>q.skill==='Lesen'||q.skill==='Grammatik'],
  ['listen','Listen',q=>q.skill==='Hören'],
  ['apply','Apply',q=>!['Lesen','Grammatik','Hören'].includes(q.skill)]
 ];
 const stages=definitions.map(([id,label,match])=>{
  const qs=unique.filter(match),attempted=qs.filter(q=>!unseen(q)).length,correct=qs.filter(q=>latest.get(key(q))?.ok).length;
  return {id,label,questions:prioritized(qs),total:qs.length,attempted,correct};
 });
 const transferId='course-transfer:'+unit.id;
 const practiced=(state.events||[]).some(e=>e.skill==='Schreibjournal'&&e.id===transferId&&e.mode==='self-practice'&&e.ok);
 const review=prioritized(unique.filter(q=>missed(q)||due(q)));
 const counts={total:unique.length,attempted:latest.size,correct:[...latest.values()].filter(e=>e.ok).length,review:review.length};
 const status=review.length?'review':!counts.attempted?'new':counts.attempted===counts.total&&practiced?'practiced':'active';
 const next=stages.find(s=>s.questions.some(unseen))||(!practiced?{id:'transfer',label:'Use it yourself',questions:[]}:null);
 const repairs=prioritized(unique.filter(missed));
 const recommendation=repairs.length?{id:'repair',label:'Retry missed activities',questions:repairs}:review.length?{id:'review',label:'Review due flashcards',questions:review}:next||{id:'review',label:'Refresh this unit',questions:prioritized(unique)};
 return {stages,counts,status,practiced,transferId,transfer:transfers[unit.id]||null,recommendation,review};
}
function filter(plans,mode){return plans.filter(p=>mode==='all'||p.plan.status===mode)}
const api={build,filter,transfers,key,cardKey};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioPathway=api;
})(globalThis);
