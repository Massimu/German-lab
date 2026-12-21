/* Original scenario curriculum. Stable IDs make every exercise compatible
   with the existing encrypted progress, flashcards and mistake records. */
(function(root){
'use strict';
const levels=['A1','A2','B1','B2','C1','C2'];
const descriptions=['Introduce yourself and handle everyday essentials.','Manage daily plans, appointments and simple experiences.','Communicate independently in everyday and work situations.','Discuss complex topics, explain and defend opinions.','Use precise, flexible German in professional and academic contexts.','Refine nuance, rhetoric and sophisticated written expression.'];
const content=[
 ['A1','introductions','Meet someone new','Introduce yourself, ask questions and speak politely.','communication',[0,1,2,6,7,8,120,123],[
 ['Guten Morgen! Ich heiße Anna.','Good morning! My name is Anna.'],
 ['Woher kommen Sie?','Where are you from?'],
 ['Ich komme aus Deutschland und wohne in Hannover.','I come from Germany and live in Hanover.']]],
 ['A1','home','At home and with family','Describe people, rooms and belongings.','family',[3,4,12,17,84,121,126],[
 ['Das ist meine Schwester.','This is my sister.'],
 ['Wir haben eine kleine Wohnung.','We have a small apartment.'],
 ['Die Küche ist neben dem Wohnzimmer.','The kitchen is next to the living room.']]],
 ['A1','shopping','Shopping and ordering','Buy groceries, ask prices and order food.','shopping',[5,10,11,85,87,122,127],[
 ['Ich hätte gern einen Kaffee.','I would like a coffee.'],
 ['Was kostet das Brot?','How much does the bread cost?'],
 ['Ich brauche keine Tüte, danke.','I do not need a bag, thanks.']]],
 ['A1','day','Getting around and daily routines','Ask directions, tell the time and explain a simple routine.','travel',[9,13,14,15,16,86,88,89,124,125],[
 ['Der Zug fährt um acht Uhr ab.','The train leaves at eight o’clock.'],
 ['Wie komme ich zum Bahnhof?','How do I get to the station?'],
 ['Gestern bin ich mit dem Bus gefahren.','Yesterday I travelled by bus.']]],
 ['A2','appointments','Make and change appointments','Arrange a visit, give reasons and ask politely.','time',[21,22,25,90,91,129],[
 ['Ich möchte einen Termin vereinbaren.','I would like to make an appointment.'],
 ['Könnten wir den Termin verschieben?','Could we postpone the appointment?'],
 ['Ich komme später, weil ich arbeiten muss.','I will come later because I have to work.']]],
 ['A2','journeys','Travel and solve everyday problems','Give directions, describe problems and find alternatives.','travel',[18,19,20,95,130,131,132],[
 ['Ich habe meinen Anschlusszug verpasst.','I missed my connecting train.'],
 ['Gibt es eine andere Verbindung?','Is there another connection?'],
 ['Sie müssen an der nächsten Haltestelle aussteigen.','You have to get off at the next stop.']]],
 ['A2','stories','Tell stories about your life','Describe past events and connect them in order.','family',[23,24,32,92,93,128,134,135],[
 ['Als ich klein war, wohnte ich auf dem Land.','When I was little, I lived in the countryside.'],
 ['Am Wochenende haben wir Freunde besucht.','At the weekend we visited friends.'],
 ['Danach sind wir zusammen spazieren gegangen.','After that we went for a walk together.']]],
 ['A2','choices','Compare and make plans','Compare options, describe preferences and make future plans.','shopping',[26,27,28,29,30,31,94,133],[
 ['Diese Jacke ist günstiger als die andere.','This jacket is cheaper than the other one.'],
 ['Ich habe vor, im Sommer einen Kurs zu besuchen.','I plan to attend a course in summer.'],
 ['Das ist die beste Lösung für uns.','That is the best solution for us.']]],
 ['B1','work','Work and professional introductions','Describe experience, tasks and qualifications.','work',[33,34,35,36,99,100,141,143],[
 ['Ich suche eine Stelle, die zu meiner Erfahrung passt.','I am looking for a position that matches my experience.'],
 ['Ich bin für die Planung des Projekts verantwortlich.','I am responsible for planning the project.'],
 ['Die Kollegin, mit der ich arbeite, hilft mir oft.','The colleague I work with often helps me.']]],
 ['B1','opinions','Express and negotiate opinions','Offer suggestions, disagree respectfully and name goals.','communication',[37,38,41,42,98,137,142],[
 ['Meiner Meinung nach sollten wir früher anfangen.','In my opinion we should start earlier.'],
 ['Obwohl ich deine Bedenken verstehe, sehe ich das anders.','Although I understand your concerns, I see it differently.'],
 ['Wir könnten uns darauf einigen, es zunächst auszuprobieren.','We could agree to try it out first.']]],
 ['B1','services','Deal with services and paperwork','Understand procedures, ask for information and describe processes.','law',[39,40,45,46,47,96,101,138],[
 ['Könnten Sie mir sagen, welche Unterlagen ich brauche?','Could you tell me which documents I need?'],
 ['Der Antrag wird innerhalb einer Woche bearbeitet.','The application is processed within a week.'],
 ['Ich möchte mich nach dem Stand meines Antrags erkundigen.','I would like to inquire about the status of my application.']]],
 ['B1','experiences','Narrate experiences and problems','Explain chronological events and reactions.','feelings',[43,44,48,97,136,139,140],[
 ['Nachdem ich die Nachricht gelesen hatte, rief ich sofort an.','After I had read the message, I called immediately.'],
 ['Es hat mich überrascht, so schnell eine Antwort zu bekommen.','I was surprised to get an answer so quickly.'],
 ['Ich ließ das Fahrrad reparieren.','I had the bicycle repaired.']]],
 ['B2','discussion','Build a convincing argument','Connect evidence, consequences and contrasting opinions.','society',[57,58,60,61,105,145,149,151],[
 ['Je genauer wir die Daten betrachten, desto deutlicher wird der Unterschied.','The more closely we examine the data, the clearer the difference becomes.'],
 ['Trotz der Vorteile bleiben einige Fragen offen.','Despite the advantages, some questions remain open.'],
 ['Daraus folgt, dass weitere Maßnahmen erforderlich sind.','It follows that further measures are necessary.']]],
 ['B2','news','Understand and report the news','Report statements accurately and distinguish fact from claim.','media',[49,50,52,103,107,148],[
 ['Die Sprecherin erklärte, die Lage sei unter Kontrolle.','The spokesperson stated that the situation was under control.'],
 ['Der Bericht gehe davon aus, dass die Kosten sinken.','The report assumes that costs will fall.'],
 ['Es bleibt unklar, ob die Maßnahme erfolgreich war.','It remains unclear whether the measure was successful.']]],
 ['B2','process','Explain complex processes','Describe actions, results and technical procedures.','technology',[53,54,55,102,104,144,147,150],[
 ['Die Unterlagen müssen vor der Abgabe geprüft werden.','The documents must be checked before submission.'],
 ['Das Gerät ist bereits angeschlossen.','The device is already connected.'],
 ['Die Daten werden mittels eines Algorithmus ausgewertet.','The data are analysed using an algorithm.']]],
 ['B2','decisions','Evaluate decisions and alternatives','Reflect on choices, consequences and formal expression.','finance',[51,56,59,106,146],[
 ['Bei rechtzeitiger Planung hätten wir Kosten sparen können.','With timely planning we could have saved costs.'],
 ['Anlässlich der Sitzung wurden neue Regeln vereinbart.','New rules were agreed on the occasion of the meeting.'],
 ['Die Einführung der Regelung hat Vorteile für alle Beteiligten.','The introduction of the regulation has benefits for everyone involved.']]],
 ['C1','research','Explain scientific evidence','Qualify claims, uncertainty and methodological limitations.','science',[62,65,68,109,110,155],[
 ['Die Ergebnisse dürften auf einen systematischen Effekt hinweisen.','The results are likely to point to a systematic effect.'],
 ['Die bislang erhobenen Daten erlauben keine eindeutige Schlussfolgerung.','The data collected so far do not permit an unambiguous conclusion.'],
 ['Die Studie behauptet, den Zusammenhang nachgewiesen zu haben.','The study claims to have demonstrated the relationship.']]],
 ['C1','formal','Write formally and concisely','Use professional register and nominal constructions.','work',[70,71,108,113,153,158],[
 ['Wir stellen Ihnen die erforderlichen Unterlagen zur Verfügung.','We will make the necessary documents available to you.'],
 ['Aufgrund der Verzögerung bitten wir um Verständnis.','Due to the delay, we ask for your understanding.'],
 ['Ungeachtet der Einwände wurde der Antrag angenommen.','Despite the objections, the application was accepted.']]],
 ['C1','negotiation','Negotiate complex proposals','Express conditions, concessions and alternatives.','law',[66,67,69,111,152,154,156],[
 ['Sollte der Vorschlag angenommen werden, treten die Regeln sofort in Kraft.','Should the proposal be accepted, the rules take effect immediately.'],
 ['Selbst wenn die Kosten steigen, bleibt die Maßnahme notwendig.','Even if costs rise, the measure remains necessary.'],
 ['Die Leitung erklärte, man müsse die Optionen sorgfältig abwägen.','Management stated that the options had to be carefully weighed.']]],
 ['C1','systems','Describe institutions and responsibilities','Explain obligations, procedures and relationships.','society',[63,64,72,73,112,157,159],[
 ['Hier ist auf die Einhaltung der Vorschriften zu achten.','Compliance with the regulations must be ensured here.'],
 ['Es wurde ausführlich über den Vorschlag diskutiert.','The proposal was discussed in detail.'],
 ['Jeder bekommt die Ergebnisse schriftlich mitgeteilt.','Everyone receives the results in writing.']]],
 ['C2','nuance','Interpret nuance and implication','Recognise distance, subtle contrast and implied criticism.','culture',[74,77,79,116,161,163],[
 ['Mag der Einwand berechtigt sein, so greift er dennoch zu kurz.','The objection may be justified, yet it still falls short.'],
 ['Der Vorschlag ist zwar mutig, keineswegs jedoch ausgereift.','The proposal is bold, but by no means mature.'],
 ['Diese Schlussfolgerung wäre wohl zu voreilig.','This conclusion would probably be too hasty.']]],
 ['C2','style','Refine sophisticated written style','Control information structure, emphasis and concise wording.','media',[76,78,80,81,114,117,119,160,162,166],[
 ['Was uns fehlt, ist eine überzeugende Begründung.','What we lack is a convincing justification.'],
 ['Die auf langjährigen Erfahrungen beruhende Einschätzung ist nachvollziehbar.','The assessment based on many years of experience is understandable.'],
 ['Je präziser die Formulierung, desto geringer das Risiko eines Missverständnisses.','The more precise the wording, the lower the risk of a misunderstanding.']]],
 ['C2','hypotheticals','Reason through complex alternatives','Handle counterfactuals, modal sequences and layered conditions.','science',[75,82,115,167],[
 ['Hätte man früher reagiert, hätte sich das Problem vermeiden lassen.','Had action been taken earlier, the problem could have been avoided.'],
 ['Es ist bedauerlich, dass man dies nicht hat verhindern können.','It is regrettable that this could not be prevented.'],
 ['Unter der Voraussetzung, dass beide Seiten zustimmen, wäre eine Einigung möglich.','Provided that both sides agree, an agreement would be possible.']]],
 ['C2','rhetoric','Persuade with precision','Use sophisticated connections, evidence and punctuation.','communication',[83,118,164,165],[
 ['Dem Bericht zufolge wurde die Entwicklung unterschätzt.','According to the report, the development was underestimated.'],
 ['Indem man die Annahmen offenlegt, macht man die Argumentation nachvollziehbar.','By disclosing the assumptions, one makes the argument comprehensible.'],
 ['Es geht darum, die Folgen abzuwägen, statt voreilig zu urteilen.','The point is to weigh the consequences rather than judge prematurely.']]]
];
const units=content.map(([level,slug,title,goal,theme,grammar,phrases])=>{
 const id=level+'-'+slug;
 const questions=phrases.flatMap(([de,en],i)=>[
  {id:'course:'+id+':'+i+':meaning',skill:'Lesen',prompt:de+'\nChoose the closest English meaning.',answer:en,choices:phrases.map(p=>p[1]),hint:de+' — '+en,level},
  {id:'course:'+id+':'+i+':write',skill:'Schreiben',prompt:'Translate into German:\n'+en,answer:de,hint:'Reference answer: '+de,level,reference:true},
  {id:'course:'+id+':'+i+':listen',skill:'Hören',prompt:'Listen and select what you heard.',audio:de,answer:de,choices:phrases.map(p=>p[0]),hint:de+' — '+en,level}
 ]);
 return {id,level,title,goal,theme,grammar,phrases,questions};
});
const questionIndex=new Map(units.flatMap(u=>u.questions.map(q=>[q.id,q])));
const find=id=>questionIndex.get(id);
function grammarQuestions(unit,chapters){
 const ids=new Set(unit.grammar.map(n=>'gram:'+n));
 return chapters.filter(g=>ids.has(g.id)).map(g=>({skill:'Grammatik',id:g.id,prompt:g.gap,answer:g.answer,hint:g.rule,level:g.level}));
}
function progress(unit,chapters,state){
 const qs=[...unit.questions,...grammarQuestions(unit,chapters)],keys=new Set(qs.map(q=>q.skill+'|'+q.id)),latest=new Map();
 for(const e of state.events||[]){if(e.mode==='review')continue;const k=e.skill+'|'+e.id;if(keys.has(k)&&(!latest.has(k)||latest.get(k).at<=e.at))latest.set(k,e);}
 const correct=[...latest.values()].filter(e=>e.ok).length;
 return {total:qs.length,attempted:latest.size,correct,percent:Math.round(100*correct/Math.max(1,qs.length))};
}
function nextUnit(level,chapters,state){const list=units.filter(u=>u.level===level);return list.find(u=>progress(u,chapters,state).percent!==100)||list[0];}
// Prefer outstanding mistakes, then unseen material, then scheduled reviews.
function practiceOrder(questions,state,now=Date.now(),random=Math.random){
 const latest=new Map();for(const e of state.events||[]){if(e.mode==='review')continue;const k=e.skill+'|'+e.id;if(!latest.has(k)||latest.get(k).at<=e.at)latest.set(k,e)}
 return questions.map(q=>{
  const k=q.skill+'|'+q.id,e=latest.get(k),c=state.cards?.[q.skill==='Wort'?q.id:'review:'+q.skill+':'+q.id];
  return {q,score:(state.mistakes?.[k]||e&&!e.ok?40:!e?25:0)+(c&&c.due<=now?5:0)+random()};
 }).sort((a,b)=>b.score-a.score).map(x=>x.q);
}
const api={practiceOrder,levels,descriptions,units,find,grammarQuestions,progress,nextUnit};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioCourse=api;
})(globalThis);
