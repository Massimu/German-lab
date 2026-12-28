/* Original, offline learning missions. Stable IDs connect mission checks to the
   existing assessment history, mistake notebook and encrypted sync. */
(function(root){
'use strict';
// Each block contains a title and grammar references, a reading check, a
// listening script and check, a dialogue turn, and a writing transfer task.
// Check fields are prompt, three choices, correct index and explanation.
const source = `
@A1
shopping|At the bakery|a1-articles,a1-acc
Im Laden gibt es heute nur noch zwei Brote. Die Brötchen sind schon ausverkauft.|Was ist ausverkauft?|Die Brote|Die Brötchen|Der Laden|1|Nur die Brötchen sind ausverkauft. Zwei Brote sind noch da.
Guten Morgen! Die Bäckerei öffnet morgen um acht Uhr, heute aber schon um sieben.|Wann öffnet die Bäckerei heute?|Um sieben Uhr|Um acht Uhr|Um neun Uhr|0|Heute öffnet sie um sieben Uhr. Morgen öffnet sie später.
Verkäuferin: Was möchten Sie?|Ein Brot, bitte.|Ich bin Brot.|Es ist gestern.|0|Ein Brot, bitte is a polite way to order.
Bestelle zwei Dinge in der Bäckerei.|Ich hätte gern ein Brot und zwei Brötchen, bitte.|Name two items|Use a polite request
@
appointment|Make an appointment|a1-time,a1-v2
Der Termin bei Frau Weber ist am Dienstag um zehn Uhr. Bitte kommen Sie fünf Minuten früher.|Wann soll man kommen?|Dienstag um 9:55 Uhr|Dienstag um 10:05 Uhr|Mittwoch um 10 Uhr|0|Fünf Minuten früher means five minutes before ten.
Hallo, am Montag habe ich keine Zeit. Geht es am Mittwoch um drei Uhr?|Welcher Termin wird vorgeschlagen?|Montag um drei|Mittwoch um drei|Mittwoch um eins|1|The speaker proposes Wednesday at three.
Mitarbeiter: Passt Ihnen Donnerstag?|Ja, Donnerstag passt mir gut.|Ich heiße Donnerstag.|Es ist acht Brot.|0|Passt Ihnen asks whether the day suits you.
Schreibe eine kurze Nachricht und bitte um einen Termin.|Guten Tag, haben Sie am Freitag einen Termin frei?|Mention a day|Ask for an appointment
@A2
journey|A changed train|a2-past,a2-direction
Der Zug nach Hannover fährt heute von Gleis 4 statt Gleis 2. Die Abfahrt ist zehn Minuten später.|Was hat sich geändert?|Gleis und Abfahrtszeit|Nur der Preis|Das Ziel|0|Statt signals the new platform. Später signals a delay.
Wir haben unseren Zug verpasst. Der nächste fährt in einer halben Stunde vom Hauptbahnhof.|Was ist passiert?|Der Zug wurde abgesagt.|Die Reisenden haben den Zug verpasst.|Der Zug kam zu früh am Ziel an.|1|Verpasst means missed. Another train leaves in half an hour.
Reisender: Entschuldigung, wie komme ich zum Bahnhof?|Gehen Sie geradeaus und dann links.|Der Bahnhof ist gestern.|Ich fahre gern Brot.|0|The answer gives directions.
Beschreibe eine Fahrt, die anders lief als geplant.|Gestern habe ich den Zug verpasst und musste warten.|Use a past tense|Explain what changed
@
flat|Viewing an apartment|a2-mixed,a2-weil
Die Wohnung hat zwei helle Zimmer. Der Balkon ist klein, aber die Küche ist neu. Haustiere sind nicht erlaubt.|Welche Aussage stimmt?|Haustiere sind erlaubt.|Die Küche ist neu.|Die Wohnung hat drei Zimmer.|1|The description says the kitchen is new.
Die Besichtigung ist am Samstag. Bitte bringen Sie keine Unterlagen mit. Wir schicken Ihnen danach ein Formular.|Was soll man mitbringen?|Den Ausweis|Keine Unterlagen|Ein Formular|1|Keine Unterlagen means no documents.
Vermieterin: Warum suchen Sie eine Wohnung?|Weil ich in der Nähe arbeite.|Weil ich arbeite in der Nähe.|Weil die Wohnung klein.|0|In standard written German, arbeite goes at the end of the weil clause.
Beschreibe eine Wohnung und nenne einen Grund für deine Wahl.|Die Wohnung ist hell. Ich mag sie, weil die Küche neu ist.|Describe a feature|Give a reason with weil
@B1
meeting|Reschedule a meeting|b1-indirect,b1-purpose
Die Besprechung wurde auf Donnerstag verschoben, damit auch Frau Aydin teilnehmen kann. Die Unterlagen sollen bis Mittwoch vorliegen.|Bis wann braucht das Team die Unterlagen?|Bis Mittwoch|Bis Donnerstagabend|Bis Freitag|0|Bis Mittwoch gives the deadline for the documents.
Ich kann am Donnerstag erst ab elf Uhr. Könnten wir die Besprechung auf halb zwölf legen?|Wann ist die neue Uhrzeit?|10:30 Uhr|11:30 Uhr|12:30 Uhr|1|Halb zwölf means 11:30.
Kollegin: Könnten Sie den Entwurf vorher schicken?|Ja, ich schicke ihn Ihnen bis Mittwoch.|Ja, weil der Entwurf morgen.|Ich schicke gestern ihn.|0|Ihn refers to the masculine Entwurf and bis Mittwoch gives a deadline.
Schreibe eine kurze E-Mail zur Terminänderung.|Guten Tag, könnten wir die Besprechung auf Donnerstag verschieben? Ich schicke die Unterlagen vorher.|Propose a new time|Mention the documents
@
complaint|A delivery problem|b1-passive,b1-relobj
Ihre Bestellung wurde am Montag versandt. Falls das Paket bis Freitag nicht ankommt, wenden Sie sich bitte an den Kundenservice.|Wann soll man den Kundenservice kontaktieren?|Sofort am Montag|Wenn das Paket bis Freitag nicht ankommt|Erst nächsten Monat|1|Falls introduces the condition for contacting support.
Das Gerät, das Sie bestellt haben, ist derzeit nicht lieferbar. Wir können Ihnen entweder das Geld erstatten oder ein ähnliches Modell anbieten.|Welche Möglichkeiten gibt es?|Erstattung oder ähnliches Modell|Nur eine Reparatur|Ein kostenloses zweites Gerät|0|Entweder … oder presents two alternatives.
Service: Welche Lösung bevorzugen Sie?|Ich möchte lieber eine Erstattung erhalten.|Ich möchte weil Geld.|Das Paket hat geliefert mich.|0|The request clearly states the preferred solution.
Schreibe eine höfliche Reklamation.|Mein Paket ist noch nicht angekommen. Könnten Sie bitte den Lieferstatus prüfen?|Describe the problem|Make a polite request
@B2
proposal|Discuss a project proposal|b2-contrast,b2-reported
Der Vorschlag sieht vor, die Testphase zu verlängern. Während das Entwicklungsteam mehr Zeit begrüßt, befürchtet die Leitung höhere Kosten.|Worin besteht der Konflikt?|Zeitgewinn gegen mögliche Mehrkosten|Zwei unterschiedliche Testorte|Ein Streit über die Sprache|0|Während contrasts the team's preference with management's concern.
Die Projektleiterin erklärt, die bisherigen Ergebnisse seien vielversprechend. Eine Freigabe komme allerdings erst nach der Sicherheitsprüfung infrage.|Was steht noch aus?|Die erste Messung|Die Sicherheitsprüfung vor der Freigabe|Die Auswahl des Teams|1|The release is conditional on the safety review.
Leitung: Wie lässt sich das Kostenrisiko begrenzen?|Wir könnten die zusätzliche Testzeit auf zwei Wochen beschränken.|Die Kosten sind deshalb gestern.|Obwohl wir keine Tests durchführen.|0|The conditional proposal addresses the concern with a concrete limit.
Formuliere eine ausgewogene Empfehlung für das Team.|Eine längere Testphase wäre sinnvoll. Allerdings sollten wir die Mehrkosten begrenzen, indem wir einen festen Endtermin setzen.|Acknowledge both sides|Offer a concrete recommendation
@
report|Summarize survey results|b2-nominal,b2-indirect
Die Befragung zeigt eine höhere Zufriedenheit mit flexiblen Arbeitszeiten. Zugleich wünschen sich viele Beschäftigte verlässlichere Absprachen im Team. Ein ursächlicher Zusammenhang wurde nicht untersucht.|Was lässt sich aus der Befragung nicht ableiten?|Dass flexible Zeiten die Zufriedenheit verursacht haben|Dass viele bessere Absprachen wünschen|Dass die Zufriedenheit höher war|0|The study did not investigate causality.
Die Sprecherin betont, dass die Stichprobe klein sei. Die Ergebnisse sollten deshalb als erste Hinweise verstanden werden.|Wie bewertet sie die Ergebnisse?|Als endgültigen Beweis|Als erste Hinweise|Als völlig wertlos|1|Erste Hinweise signals a cautious interpretation.
Kollege: Können wir daraus eine allgemeine Regel ableiten?|Dafür ist die Stichprobe vermutlich zu klein.|Ja, die Daten beweisen alles.|Die Stichprobe ist deswegen sprechen.|0|The answer qualifies the inference based on the sample size.
Fasse die Ergebnisse in drei sachlichen Sätzen zusammen.|Die Befragung deutet auf höhere Zufriedenheit hin. Zugleich besteht Bedarf an klareren Absprachen. Die kleine Stichprobe begrenzt die Aussagekraft.|Separate findings from interpretation|Mention a limitation
@C1
policy|Evaluate a policy brief|c1-modal,c1-discourse
Die Maßnahme dürfte kurzfristig entlasten. Ob sie langfristig zur Stabilisierung beiträgt, hängt jedoch von der Finanzierung ab. Der Bericht empfiehlt daher eine begleitende Evaluation.|Welche Schlussfolgerung ist angemessen?|Der langfristige Erfolg ist gesichert.|Die langfristige Wirkung bleibt von Bedingungen abhängig.|Die Finanzierung ist irrelevant.|1|Dürfte and hängt … ab mark uncertainty and a condition.
Zwar sinken die laufenden Ausgaben, doch fallen zunächst erhebliche Umstellungskosten an. Eine Bilanz lässt sich erst nach zwei Jahren ziehen.|Wann ist eine Bilanz laut Aussage möglich?|Sofort|Nach zwei Jahren|Vor der Umstellung|1|Erst signals that evaluation must wait.
Referentin: Wie würden Sie die Aussage vorsichtiger formulieren?|Die Maßnahme könnte unter bestimmten Voraussetzungen wirken.|Die Maßnahme wirkt garantiert immer.|Die Voraussetzungen sind völlig bedeutungslos.|0|Könnte and unter bestimmten Voraussetzungen avoid an unsupported certainty.
Schreibe eine kurze Stellungnahme mit einer Einschränkung.|Die Maßnahme erscheint aussichtsreich. Ihre langfristige Wirkung dürfte jedoch von einer gesicherten Finanzierung abhängen.|Qualify your claim|State a relevant condition
@
academic|Discuss an abstract|c1-attribute,c1-nominal
Die Untersuchung weist auf einen Zusammenhang zwischen Lernzeit und Testergebnis hin. Aufgrund der Selbstselektion der Teilnehmenden sind kausale Schlüsse nur eingeschränkt möglich.|Was begrenzt die Aussagekraft?|Die Selbstselektion|Die fehlende Lernzeit|Ein zu langer Titel|0|Self-selection can introduce selection bias.
Die Autorin räumt ein, dass die Messung wiederholt werden müsste, bevor die Befunde verallgemeinert werden könnten.|Was fordert die Autorin vor einer Verallgemeinerung?|Eine erneute Messung|Eine neue Überschrift|Eine kürzere Diskussion|0|Bevor introduces the prerequisite.
Moderator: Welche methodische Einschränkung sehen Sie?|Die Stichprobe könnte durch Selbstselektion verzerrt sein.|Die Methode ist ohne Zweifel fehlerfrei.|Die Ergebnisse beweisen die Ursache.|0|The conditional wording identifies a plausible limitation without overstating it.
Formuliere eine methodische Rückfrage zum Abstract.|Inwiefern könnte die Selbstselektion die Ergebnisse beeinflusst haben?|Ask a precise question|Refer to the study limitation
@C2
nuance|Interpret an ambiguous statement|c2-scope,c2-register
Die Reform ist keineswegs gescheitert, auch wenn ihre Ziele bislang nur teilweise erreicht wurden. Die Autorin wendet sich damit gegen ein pauschales Urteil.|Welche Lesart trifft zu?|Die Reform war uneingeschränkt erfolgreich.|Ein pauschales Scheitern wird zurückgewiesen.|Die Ziele wurden vollständig erreicht.|1|Keineswegs negates the blanket judgment, while nur teilweise limits success.
Von einer abschließenden Klärung kann kaum die Rede sein. Die Indizien sprechen allenfalls für eine vorläufige Deutung.|Wie sicher ist die Deutung?|Sie ist abschließend bewiesen.|Sie bleibt vorläufig.|Sie wurde eindeutig widerlegt.|1|Allenfalls restricts the claim to a tentative interpretation.
Redakteurin: Ist die These damit bewiesen?|Die Befunde legen sie nahe, reichen aber für einen Nachweis kaum aus.|Ja, nahelegen und beweisen sind gleichbedeutend.|Die These ist zwangsläufig falsch.|0|The response distinguishes suggestive evidence from proof.
Formuliere das Urteil differenziert und mit angemessenem Register.|Die Befunde legen die These nahe, ohne sie bereits hinreichend zu belegen.|Distinguish evidence from proof|Use a precise formal register
@
argument|Weigh competing arguments|c2-concess,c2-paraphrase
Selbst wenn man dem Einwand in seiner stärksten Form folgt, bleibt die Frage der Umsetzbarkeit offen. Daraus allein lässt sich jedoch keine Ablehnung des Ziels ableiten.|Was folgt aus dem Einwand laut Text?|Das Ziel ist abzulehnen.|Die Umsetzung muss weiter geprüft werden.|Das Ziel ist bereits erreicht.|1|The objection leaves feasibility open without invalidating the goal.
Die Gegenposition ist insofern plausibel, als sie auf reale Zielkonflikte hinweist. Sie unterschätzt allerdings, wie stark sich die Rahmenbedingungen verändert haben.|Welche Funktion hat allerdings?|Es schränkt die Zustimmung ein.|Es wiederholt die Zustimmung unverändert.|Es führt ein Beispiel für dasselbe Argument an.|0|Allerdings introduces a qualification of the preceding concession.
Diskussionsleiter: Wie würden Sie die Gegenposition fair zusammenfassen?|Sie macht auf Zielkonflikte aufmerksam, berücksichtigt die veränderten Bedingungen aber kaum.|Sie hat offensichtlich überhaupt kein Argument.|Sie beweist, dass jedes Ziel falsch ist.|0|A fair summary preserves the valid point and identifies the limitation.
Schreibe eine differenzierte Erwiderung auf den Einwand.|Der Einwand ist insofern berechtigt, als die Umsetzung Ressourcen bindet. Gleichwohl bleibt zu prüfen, ob der langfristige Nutzen die Kosten überwiegt.|Concede a specific point|Develop a qualified counterargument
@A1
cafe|Order at a café|a1-indef,a1-neg
Im Café gibt es Tee und Kaffee. Heute gibt es keinen Kuchen. Die Milch ist kostenlos.|Was gibt es heute nicht?|Tee|Kuchen|Milch|1|Keinen Kuchen negates the availability of cake.
Ihr Kaffee kommt gleich. Möchten Sie den Tee auch jetzt oder erst später?|Wann kommt der Kaffee?|Gleich|Morgen|Erst später|0|Gleich means shortly.
Bedienung: Möchten Sie Milch in den Kaffee?|Ja, bitte, mit Milch.|Nein, ich heiße Milch.|Ich bin gestern.|0|Mit Milch answers the offer politely.
Bestelle ein Getränk und sage, ob du Milch möchtest.|Ich nehme einen Kaffee, bitte. Milch möchte ich nicht.|Name a drink|Accept or decline milk
@A2
recipe|Follow a recipe|a2-past,a2-direction
Für die Suppe schneiden Sie zuerst das Gemüse. Geben Sie es dann in einen Topf mit Wasser.|Was macht man zuerst?|Das Gemüse schneiden|Das Wasser wegschütten|Die Suppe servieren|0|Zuerst identifies the first step.
Die Kartoffeln sind schon gekocht. Jetzt müssen Sie nur noch die Suppe pürieren.|Was muss man noch tun?|Die Kartoffeln schälen|Die Suppe pürieren|Wasser kaufen|1|Nur noch identifies the remaining action.
Gast: Wie lange müssen die Nudeln kochen?|Etwa zehn Minuten.|Ich koche gestern.|Die Nudeln sind Zeit.|0|The answer gives a duration.
Beschreibe zwei Schritte eines einfachen Rezepts.|Zuerst habe ich die Zwiebel geschnitten. Dann habe ich sie in die Pfanne gegeben.|Put the steps in order|Use a past participle
@B1
course|Choose a course|b1-indirect,b1-concession
Der Abendkurs beginnt im Mai. Obwohl er nur einmal pro Woche stattfindet, müssen die Teilnehmenden zu Hause üben.|Was wird zu Hause erwartet?|Die Teilnehmenden sollen üben.|Der Kurs findet täglich statt.|Der Kurs endet im Mai.|0|Obwohl contrasts the weekly meeting with the need for home practice.
Ich wollte fragen, ob es noch freie Plätze gibt. Falls der Kurs voll ist, würde ich mich gern auf die Warteliste setzen lassen.|Was möchte die Person bei einem vollen Kurs?|Den Kurs absagen|Auf die Warteliste|Den Preis erhöhen|1|Falls introduces the condition for joining the waiting list.
Anmeldung: Möchten Sie auf die Warteliste?|Ja, bitte. Können Sie mir sagen, ob noch Plätze frei werden?|Ja, weil ich eine Liste bin.|Die Plätze haben mich.|0|The indirect question uses verb-final order.
Schreibe eine Anfrage nach einem freien Kursplatz.|Guten Tag, ich möchte fragen, ob es noch einen freien Platz gibt. Falls nicht, würde ich gern auf die Warteliste.|Ask about availability|Offer an alternative
@B2
negotiation|Negotiate a deadline|b2-result,b2-pairs
Die Lieferung verzögert sich um eine Woche, sodass der bisherige Zeitplan nicht eingehalten werden kann. Eine Teillieferung wäre jedoch bereits am Montag möglich.|Welche Option besteht?|Eine Teillieferung am Montag|Die ganze Lieferung heute|Eine Stornierung ohne Anfrage|0|Jedoch introduces the available partial delivery.
Wenn wir am Montag zumindest die ersten Geräte erhalten, könnten wir mit der Installation beginnen. Die restlichen Geräte benötigen wir erst am Freitag.|Was wird bis Freitag benötigt?|Nur die Rechnung|Die restlichen Geräte|Die Installation muss fertig sein|1|Erst am Freitag places the remaining devices at Friday.
Lieferant: Wäre eine Teillieferung für Sie ausreichend?|Für den Beginn ja, sofern die restlichen Geräte bis Freitag eintreffen.|Ja, obwohl die Geräte niemals kommen.|Die Frist ist deshalb montags gewesen.|0|Sofern states the condition for accepting the offer.
Formuliere eine höfliche Antwort mit einer Bedingung.|Eine Teillieferung wäre hilfreich, sofern die restlichen Geräte bis Freitag eintreffen.|Acknowledge the offer|State the deadline and condition
@C1
public|Assess a public statement|c1-focus,c1-function
In der Stellungnahme wird die Zuständigkeit zwar geklärt, die Frage nach der Finanzierung bleibt jedoch ausgespart. Gerade diese dürfte für die Umsetzung entscheidend sein.|Was bleibt ungeklärt?|Die Zuständigkeit|Die Finanzierung|Die Veröffentlichung|1|Jedoch and ausgespart identify the omission.
Es wäre irreführend, aus der Ankündigung bereits auf eine gesicherte Finanzierung zu schließen. Eine entsprechende Zusage liegt bislang nicht vor.|Welche Aussage wäre irreführend?|Die Finanzierung sei gesichert.|Eine Zusage fehle bislang.|Die Ankündigung sei veröffentlicht.|0|The speaker warns against inferring a commitment.
Redakteur: Was sollte in der Meldung stehen?|Die Zuständigkeit ist geklärt; eine Finanzierungszusage steht noch aus.|Die Finanzierung ist garantiert.|Die Meldung beweist sämtliche Kosten.|0|The response separates the confirmed point from the open issue.
Fasse die Stellungnahme sachlich zusammen.|Die Zuständigkeit wurde geklärt. Eine Zusage zur Finanzierung steht bislang aus.|Distinguish confirmed and open points|Use a neutral register
@C2
editorial|Edit a nuanced review|c2-parallel,c2-scopefocus
Der Essay überzeugt weniger durch seine These als durch die Genauigkeit seiner Beobachtungen. Die zugespitzte Schlussfolgerung geht indes über das zuvor Entwickelte hinaus.|Worin sieht die Rezension die Stärke?|In den genauen Beobachtungen|In der Schlussfolgerung|In der Länge des Essays|0|Weniger … als shifts emphasis to the observations.
Die Einwände richten sich nicht gegen die Fragestellung an sich, sondern gegen die Art, wie der Autor seine Belege gewichtet.|Wogegen richten sich die Einwände?|Gegen jede Fragestellung|Gegen die Gewichtung der Belege|Gegen die Existenz des Essays|1|Nicht … sondern corrects the scope of the criticism.
Lektor: Wie lässt sich das präziser ausdrücken?|Die Beobachtungen sind präzise, die Schlussfolgerung ist jedoch nur teilweise gedeckt.|Der Essay ist einfach schlecht.|Die Belege machen jede Kritik unmöglich.|0|The formulation retains the distinction between observation and inference.
Formuliere eine knappe, differenzierte Rezension.|Die Stärke des Essays liegt in der präzisen Beobachtung. Die weitreichende Schlussfolgerung wird von den Belegen jedoch nur teilweise getragen.|Identify a strength|Qualify the conclusion
`;
function parse(raw){
 const out=[];let level='',lines=[];
 function flush(){
  if(!lines.length)return;
  if(lines.length!==5)throw Error('Invalid mission block: '+lines[0]);
  const [id,title,refs]=lines[0].split('|');
  function check(line){const [text,prompt,a,b,c,index,explanation]=line.split('|');return {text,prompt,choices:[a,b,c],answer:[a,b,c][Number(index)],explanation}}
  const [prompt,a,b,c,index,explanation]=lines[3].split('|');
  const [task,model,...criteria]=lines[4].split('|');
  out.push({id,title,level,refs:refs.split(','),read:check(lines[1]),listen:check(lines[2]),
   dialog:{prompt,choices:[a,b,c],answer:[a,b,c][Number(index)],explanation},write:{task,model,criteria}});
  lines=[];
 }
 for(const line of raw.trim().split('\n')){if(line.startsWith('@')){flush();if(line.length>1)level=line.slice(1)}else if(line.trim())lines.push(line)}
 flush();return out;
}
// A second conversational turn follows the appropriate first reply. Incorrect
// replies receive a repair prompt and can be retried before continuing.
const followups={
 shopping:['Sonst noch etwas?','Nein, danke. Das ist alles.','Ich heiße alles.','Es ist Montag.','A polite closing declines another item.'],
 appointment:['Um wie viel Uhr am Donnerstag?','Um zehn Uhr, bitte.','Am Donnerstag ist Zeit.','Ich komme mit Uhr.','Give a clock time after um.'],
 journey:['An der Kreuzung links?','Ja, genau. Dann sehen Sie den Bahnhof.','Nein, der Zug ist teuer.','Ich habe eine Kreuzung.','Confirm the route clearly.'],
 flat:['Warum möchten Sie die Wohnung besichtigen?','Weil ich eine größere Küche brauche.','Weil ich brauche mehr Küche.','Die Wohnung weil schön.','The finite verb goes last after weil.'],
 meeting:['Könnten Sie auch die Zahlen mitschicken?','Ja, ich füge sie dem Entwurf bei.','Ja, weil die Zahlen.','Die Zahlen schicken mich.','Sie refers to the plural Zahlen.'],
 complaint:['Sollen wir die Erstattung veranlassen?','Ja, bitte erstatten Sie den Kaufpreis.','Ich habe das Paket erstattet.','Nein, das Geld ist veranlassen.','The response confirms the refund request.'],
 proposal:['Was geschieht, wenn die Prüfung länger dauert?','Dann müssten wir den Termin erneut abstimmen.','Dann wir müssen den Termin.','Der Termin ist deshalb gestern.','The conditional müssten expresses a possible consequence.'],
 report:['Wie sollten wir die Ergebnisse darstellen?','Als vorläufige Hinweise mit einem Hinweis auf die Stichprobengröße.','Als Beweis für einen ursächlichen Zusammenhang.','Ohne jede Einschränkung als Tatsache.','The summary retains the limits of the evidence.'],
 policy:['Wie ließe sich die Wirkung prüfen?','Durch eine begleitende Evaluation anhand klarer Kriterien.','Indem man die Finanzierung ignoriert.','Die Wirkung ist bereits bewiesen.','The answer proposes an evaluation with criteria.'],
 academic:['Was müsste vor einer Verallgemeinerung geschehen?','Die Messung müsste unter geeigneten Bedingungen wiederholt werden.','Man müsste den Zusammenhang als Ursache bezeichnen.','Die Stichprobe müsste nicht erwähnt werden.','The answer identifies replication as a prerequisite.'],
 nuance:['Wie formulieren wir die Überschrift?','Indizien sprechen für eine vorläufige Deutung.','Reform endgültig gescheitert.','These zweifelsfrei bewiesen.','The heading preserves the original degree of certainty.'],
 argument:['Wie würden Sie weiter argumentieren?','Zunächst wäre zu prüfen, ob der Nutzen die Kosten überwiegt.','Der Einwand erledigt jede Frage endgültig.','Die Bedingungen spielen keinerlei Rolle.','The response proposes a test of the competing considerations.'],
 cafe:['Möchten Sie hier trinken oder zum Mitnehmen?','Zum Mitnehmen, bitte.','Ich trinke gestern.','Hier ist ein Tee morgen.','The answer chooses takeaway.'],
 recipe:['Was haben Sie danach gemacht?','Dann habe ich das Gemüse in den Topf gegeben.','Dann das Gemüse ich geben.','Das Gemüse hat gegessen mich.','The perfect uses haben plus the participle.'],
 course:['Welche Uhrzeit wäre Ihnen lieber?','Ein Termin am Abend wäre ideal.','Ich bin die Uhrzeit.','Die Uhr fragt gestern.','The answer states a preferred time.'],
 negotiation:['Was machen wir bei einer weiteren Verzögerung?','Dann sollten wir den Installationstermin neu abstimmen.','Dann wir stimmen neu den.','Die Verzögerung ist gestern sein.','The modal proposal uses verb-second order.'],
 public:['Welche Information benötigen wir noch?','Wir benötigen eine verbindliche Zusage zur Finanzierung.','Die Finanzierung ist ohne Zusage sicher.','Wir benötigen keine Information niemals.','The requested evidence is a binding commitment.'],
 editorial:['Welche Formulierung wäre als Überschrift geeignet?','Präzise Beobachtung, nur teilweise gestützte These.','Eine These ohne jeden Bezug zum Text.','Ein endgültiger Beweis für alle Fragen.','The heading preserves the qualified judgment.']
};
const items=parse(source),byId=new Map(items.map(m=>[m.id,m]));
const stages=['read','listen','dialog','followup','write'],skills={read:'Lesen',listen:'Hören',dialog:'Dialog',followup:'Dialog',write:'Schreiben'};
function question(id,stage){
 const m=byId.get(id);if(!m||stage==='write'||!stages.includes(stage))return null;
 const f=followups[id],s=stage==='followup'&&f?{prompt:f[0],choices:f.slice(1,4),answer:f[1],explanation:f[4]}:m[stage];
 if(!s)return null;
 return {id:'mission:'+id+':'+stage,skill:skills[stage],level:m.level,
  prompt:stage==='dialog'?s.prompt:s.prompt,choices:s.choices,answer:s.answer,
  hint:s.explanation,...(stage==='read'?{kind:'passage',mode:'read',title:m.title,passage:s.text}:{}),
  ...(stage==='listen'?{audio:s.text}:{}),...(['dialog','followup'].includes(stage)?{kind:'dialog',partner:s.prompt,goal:'Choose an appropriate reply.'}:{})};
}
function resolve(skill,id){
 if(typeof id!=='string')return null;const p=id.split(':');if(p.length!==3||p[0]!=='mission')return null;
 const q=question(p[1],p[2]);return q?.skill===skill?q:null;
}
function progress(id,events=[]){
 const done={};for(const e of events){if(e.id?.startsWith('mission:'+id+':')&&stages.includes(e.id.split(':')[2])&&
  e.skill===skills[e.id.split(':')[2]]&&(e.ok||e.mode==='self-practice'))done[e.id.split(':')[2]]=true}
 const next=stages.find(s=>!done[s])||null;
 return {done,count:Object.keys(done).length,next};
}
function recommend(level,events=[]){
 const pool=items.filter(m=>m.level===level);
 const ranked=pool.map((m,i)=>{
  const p=progress(m.id,events);
  const related=events.filter(e=>e.skill==='Grammatik'&&m.refs.some(r=>e.id==='syllabus:'+r||e.id==='syllabus:'+r+':order')&&e.mode!=='review'&&e.mode!=='self-practice');
  const latest=new Map();for(const e of related)if(!latest.has(e.id)||latest.get(e.id).at<=e.at)latest.set(e.id,e);
  const weak=[...latest.values()].filter(e=>!e.ok).length;
  return {m,i,score:(p.count>0&&p.next?100:0)+(p.count===0?30:0)+Math.min(10,weak)*5};
 });
 ranked.sort((a,b)=>b.score-a.score||a.i-b.i);return ranked[0]?.m||null;
}
const api={items,byId,stages,skills,question,resolve,progress,recommend};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioMissions=api;
})(globalThis);
