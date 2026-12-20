/* Original, reusable, offline Workbook. Each question has a stable ID for
   progress, error retries, and private sync across devices. */
(function(root){
 'use strict';
 const units=[
 ['A1','Everyday introductions',[
  ['Grammar','Ich ___ in Hannover.','wohne','Present tense: ich → wohne.'],
  ['Grammar','Das ist ___ Buch.','ein','Buch is neuter; ein in nominative.'],
  ['Grammar','Ich kaufe ___ Apfel.','einen','Apfel is masculine; einen in accusative.'],
  ['Writing','Translate: I have a question.','Ich habe eine Frage.','eine Frage · feminine accusative.'],
  ['Reading','Lena arbeitet von Montag bis Freitag. Am Samstag besucht sie ihre Eltern.\nWann besucht Lena ihre Eltern?','Am Samstag','Samstag = Saturday.',['Am Montag','Am Samstag','Am Freitag']],
  ['Listening','Listen and type the sentence.','Ich wohne in Deutschland.','Ich wohne in Deutschland. · I live in Germany.',null,'Ich wohne in Deutschland.']]],
 ['A2','Plans and daily routines',[
  ['Grammar','Gestern ___ ich einen Film gesehen.','habe','Perfekt: haben + gesehen.'],
  ['Grammar','Morgen fahre ich mit ___ Zug.','dem','mit always takes dative.'],
  ['Grammar','Wir bleiben zu Hause, weil es ___.','regnet','The finite verb goes to the end of a weil clause.'],
  ['Writing','Translate: I get up at seven.','Ich stehe um sieben auf.','aufstehen is separable.'],
  ['Reading','Am Dienstag hat Paul einen Arzttermin um neun Uhr. Deshalb beginnt er später mit der Arbeit.\nWarum beginnt Paul später?','Er hat einen Arzttermin.','deshalb connects cause and consequence.',['Er hat Urlaub.','Er hat einen Arzttermin.','Er verpasst den Zug.']],
  ['Listening','Listen and type the sentence.','Wir treffen uns vor dem Bahnhof.','vor dem Bahnhof · location, dative.',null,'Wir treffen uns vor dem Bahnhof.']]],
 ['B1','Reasons, experiences and opinions',[
  ['Grammar','Obwohl es kalt ist, ___ wir spazieren.','gehen','The main clause begins with the finite verb.'],
  ['Grammar','Ich freue mich ___ den Urlaub.','auf','sich freuen auf + accusative for a future event.'],
  ['Grammar','Wenn ich mehr Zeit hätte, ___ ich öfter lesen.','würde','Konjunktiv II: würde + infinitive.'],
  ['Writing','Translate: I am interested in learning languages.','Ich interessiere mich für das Lernen von Sprachen.','sich interessieren für + accusative.'],
  ['Reading','Die Bibliothek hat längere Öffnungszeiten eingeführt, damit Berufstätige nach Feierabend Bücher ausleihen können.\nWas ist das Ziel?','Auch Berufstätige sollen die Bibliothek nutzen können.','damit expresses purpose.',['Bücher werden teurer.','Auch Berufstätige sollen die Bibliothek nutzen können.','Die Bibliothek schließt früher.']],
  ['Listening','Listen and type the sentence.','Ich habe mich für einen Sprachkurs angemeldet.','sich anmelden für + accusative.',null,'Ich habe mich für einen Sprachkurs angemeldet.']]],
 ['B2','Work, argumentation and evidence',[
  ['Grammar','Der Antrag ___ gestern genehmigt.','wurde','Präteritum process passive: wurde + participle.'],
  ['Grammar','Das ist die Kollegin, mit ___ ich gearbeitet habe.','der','Relative pronoun after mit: feminine dative.'],
  ['Grammar','Je mehr man übt, ___ sicherer wird man.','desto','Comparative correlation: je … desto.'],
  ['Writing','Translate: Despite the difficulties, we continued to work.','Trotz der Schwierigkeiten arbeiteten wir weiter.','trotz + genitive in formal standard usage.'],
  ['Reading','Viele Unternehmen ermöglichen mobiles Arbeiten. Während manche Beschäftigte die Flexibilität schätzen, bemängeln andere fehlenden persönlichen Austausch.\nWelcher Gegensatz wird genannt?','Flexibilität und fehlender persönlicher Austausch','während marks contrast.',['Kosten und Gehalt','Flexibilität und fehlender persönlicher Austausch','Urlaub und Krankheit']],
  ['Listening','Listen and type the sentence.','Die Ergebnisse müssen sorgfältig überprüft werden.','Modal verb + passive infinitive.',null,'Die Ergebnisse müssen sorgfältig überprüft werden.']]],
 ['C1','Formal registers and precise claims',[
  ['Grammar','Die Sprecherin erklärte, die Maßnahme ___ notwendig.','sei','Konjunktiv I reports someone else’s statement.'],
  ['Grammar','Die Daten sind noch ___ überprüfen.','zu','sein + zu + infinitive expresses necessity or possibility.'],
  ['Grammar','Ungeachtet ___ Einwände wurde der Vorschlag angenommen.','der','ungeachtet is used with the genitive.'],
  ['Writing','Translate: The findings suggest that further investigations are necessary.','Die Ergebnisse deuten darauf hin, dass weitere Untersuchungen erforderlich sind.','darauf hindeuten, dass …'],
  ['Reading','Die Studie zeigt einen Zusammenhang, lässt jedoch keine Rückschlüsse auf einen ursächlichen Mechanismus zu. Eine robuste Prüfung erfordert daher weitere kontrollierte Untersuchungen.\nWelche Einschränkung wird betont?','Der Zusammenhang beweist keine Kausalität.','Zusammenhang ≠ Kausalität.',['Es liegen keine Daten vor.','Der Zusammenhang beweist keine Kausalität.','Weitere Studien sind unnötig.']],
  ['Listening','Listen and type the sentence.','Die Entscheidung bedarf einer nachvollziehbaren Begründung.','bedürfen + genitive.',null,'Die Entscheidung bedarf einer nachvollziehbaren Begründung.']]],
 ['C2','Nuance, rhetoric and advanced style',[
  ['Grammar','___ die Argumentation auf den ersten Blick plausibel erscheinen, so bleiben doch Zweifel.','Mag','Concessive inversion: Mag …, so …'],
  ['Grammar','Wäre der Einwand früher erhoben worden, ___ man ihn berücksichtigen können.','hätte','Counterfactual past with a modal verb: hätte + double infinitive.'],
  ['Grammar','Es bleibt abzuwarten, inwieweit sich diese Annahme ___ lässt.','bestätigen','sich lassen + infinitive is a passive alternative.'],
  ['Writing','Translate: The proposal should not be rejected outright.','Der Vorschlag sollte nicht von vornherein abgelehnt werden.','von vornherein · from the outset.'],
  ['Reading','Die Stellungnahme stellt die Tragweite der Reform nicht in Abrede, relativiert jedoch den behaupteten Automatismus zwischen gesetzlicher Regelung und gesellschaftlichem Wandel.\nWas wird relativiert?','Dass die Regelung zwangsläufig gesellschaftlichen Wandel bewirkt.','in Abrede stellen = deny; relativieren = qualify.',['Dass es eine Reform gibt.','Dass die Regelung zwangsläufig gesellschaftlichen Wandel bewirkt.','Dass eine Stellungnahme vorliegt.']],
  ['Listening','Listen and type the sentence.','Die Einwände sind keineswegs von der Hand zu weisen.','von der Hand weisen · dismiss.',null,'Die Einwände sind keineswegs von der Hand zu weisen.']]]
 ].map(([level,title,items])=>({level,title,questions:items.map(([category,prompt,answer,hint,choices,audio],i)=>({id:'workbook:'+level+':'+i,skill:({Grammar:'Grammatik',Writing:'Schreiben',Reading:'Lesen',Listening:'Hören'})[category],category,prompt,answer,hint,choices:choices||undefined,audio:audio||undefined}))}));
 const find=id=>units.flatMap(u=>u.questions).find(q=>q.id===id);
 const api={units,find};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioWorkbook=api;
})(globalThis);
