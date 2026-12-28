/* Guided sentence production. Each task has curated reference answers and a
   syllabus link. Exact matching is intentionally conservative. */
(function(root){
'use strict';
const S=typeof module!=='undefined'&&module.exports?require('./grammar-syllabus.js'):root.StudioSyllabus;
const source=`
@A1
gender|repair|Correct the noun and article: Das Fenster ist offen. → use the plural of Fenster with sind.|Die Fenster sind offen.|Plural definite article is die; use sind.
acc|translate|Translate: I see the dog.|Ich sehe den Hund.|Hund is masculine and the object takes accusative.|Den Hund sehe ich.
v2|reorder|Put in order: heute / ich / Deutsch / lerne|Heute lerne ich Deutsch.|Start with Heute. Put the finite verb second.|Ich lerne heute Deutsch.
modal|reorder|Put in order: heute / ich / kommen / kann. Start with Ich.|Ich kann heute kommen.|The modal is finite; the other verb goes at the end.
separate|translate|Translate: I get up at seven.|Ich stehe um sieben Uhr auf.|The prefix auf goes to the end of the main clause.|Ich stehe um sieben auf.
neg|repair|Correct: Ich habe nicht Auto. Use kein.|Ich habe kein Auto.|Auto is neuter; kein negates the noun.|Ein Auto habe ich nicht.
perfect|translate|Translate: I have learned German.|Ich habe Deutsch gelernt.|Use habe plus the participle at the end.
question|reorder|Make a question: du / wo / wohnst|Wo wohnst du?|Start with the question word, then the verb.
@A2
weak|repair|Correct the adjective ending: Ich sehe den kleine Hund.|Ich sehe den kleinen Hund.|After den, the adjective takes -en here.
direction|translate|Translate: I put the bag on the table. Use auf.|Ich stelle die Tasche auf den Tisch.|A destination takes accusative with auf.|Die Tasche stelle ich auf den Tisch.
weil|reorder|Put in order: Ich bleibe zu Hause / weil / ich / krank / bin|Ich bleibe zu Hause, weil ich krank bin.|In a weil clause the finite verb goes last.
pluraldat|repair|Correct: Ich fahre mit den Kinder.|Ich fahre mit den Kindern.|Dative plural often adds -n.
ob|translate|Translate: I do not know whether he is coming.|Ich weiß nicht, ob er kommt.|Ob introduces an indirect yes/no question.|Ich weiß nicht, ob er kommen wird.
mixed|repair|Correct: Ein klein Kind spielt.|Ein kleines Kind spielt.|Ein has no ending here, so the adjective marks neuter nominative.
als|translate|Translate: When I was young, I lived in Bonn. Use als.|Als ich jung war, wohnte ich in Bonn.|The subordinate verb goes last; the main clause follows with the verb.|Als ich jung war, habe ich in Bonn gewohnt.
inf|reorder|Join with zu: Ich versuche / früher / kommen|Ich versuche, früher zu kommen.|Place zu before the infinitive.
@B1
relobj|translate|Translate: That is the man I know.|Das ist der Mann, den ich kenne.|The relative pronoun is the object of kenne.|Das ist der Mann, welchen ich kenne.
condition|repair|Correct the hypothetical form: Wenn ich mehr Zeit hätte, werde ich länger bleiben.|Wenn ich mehr Zeit hätte, würde ich länger bleiben.|Use würde plus infinitive in the result.
passive|translate|Translate: The report is being written.|Der Bericht wird geschrieben.|Use werden plus the past participle.
purpose|reorder|Join using um … zu: Ich lerne / die Prüfung / bestehen|Ich lerne, um die Prüfung zu bestehen.|The purpose infinitive shares the subject.
concession|repair|Join using trotzdem: Es regnet. Ich gehe spazieren.|Es regnet. Trotzdem gehe ich spazieren.|Trotzdem occupies the first position of the second sentence.
prepverb|translate|Translate: I am waiting for the bus.|Ich warte auf den Bus.|Warten auf takes accusative.|Auf den Bus warte ich.
pluperf|translate|Translate: I had already eaten.|Ich hatte schon gegessen.|Use hatte plus the past participle.
relprep|repair|Correct: Das ist die Kollegin, mit die ich arbeite.|Das ist die Kollegin, mit der ich arbeite.|Mit governs dative; feminine relative pronoun is der.
@B2
reported|repair|Rewrite in Konjunktiv I: Der Sprecher erklärt, die Maßnahme ist sinnvoll.|Der Sprecher erklärt, die Maßnahme sei sinnvoll.|Sei is the singular Konjunktiv I of sein.
irrealis|translate|Translate: If I had known, I would have stayed. Use a wenn clause.|Wenn ich es gewusst hätte, wäre ich geblieben.|Use hätte/ wäre plus participle for an unreal past.|Wenn ich das gewusst hätte, wäre ich geblieben.
je|reorder|Complete the structure: Je früher wir beginnen / desto / schneller / sind / wir / fertig|Je früher wir beginnen, desto schneller sind wir fertig.|Desto introduces the second comparative phrase.
modalpass|translate|Translate: The data must be checked.|Die Daten müssen geprüft werden.|The modal precedes the participle and werden.|Die Daten müssen kontrolliert werden.
double|repair|Correct the perfect modal: Ich habe lange gearbeitet müssen.|Ich habe lange arbeiten müssen.|With a modal and another verb, use the replacement infinitive.
statepass|translate|Translate: The door is closed. Describe its state.|Die Tür ist geschlossen.|Sein plus participle describes a resulting state.
indirect|reorder|Put in order: Ich möchte wissen / wann / die Sitzung / beginnt|Ich möchte wissen, wann die Sitzung beginnt.|The embedded question puts the finite verb last.
purpose|translate|Translate: I speak slowly so that everyone understands. Use damit.|Ich spreche langsam, damit alle mich verstehen.|Damit introduces a subordinate clause.|Ich spreche langsam, damit mich alle verstehen.
@C1
modalperf|repair|Correct the subordinate clause: Ich weiß, dass er hat arbeiten gemusst.|Ich weiß, dass er hat arbeiten müssen.|With an Ersatzinfinitiv the finite auxiliary can precede the infinitives.
seinzu|translate|Translate in formal style: The data are to be checked.|Die Daten sind zu prüfen.|Sein plus zu can express a passive requirement.|Die Daten sind zu überprüfen.
nominal|repair|Rewrite verbally: Wegen der Verzögerung der Lieferung verschiebt sich der Termin.|Weil sich die Lieferung verzögert, verschiebt sich der Termin.|Turn the nominalization into a weil clause.
bekommen|translate|Translate with bekommen: She received the book as a gift.|Sie bekam das Buch geschenkt.|Bekommen plus participle can foreground the recipient.
irrealis|reorder|Join without wenn: Hätte ich / mehr Zeit / würde ich / teilnehmen|Hätte ich mehr Zeit, würde ich teilnehmen.|A verb-first conditional can replace wenn.
reportedtime|repair|Use Konjunktiv I: Er erklärte, er hat die Prüfung abgeschlossen.|Er erklärte, er habe die Prüfung abgeschlossen.|Habe marks reported speech.
nomprep|translate|Translate formally: Due to the lack of evidence, the decision was postponed. Use mangels.|Mangels Beweisen wurde die Entscheidung verschoben.|Mangels can take genitive or dative plural when the genitive is not marked.|Mangels Beweises wurde die Entscheidung verschoben.
control|repair|Rewrite with the same subject: Sie versucht, dass sie pünktlich kommt.|Sie versucht, pünktlich zu kommen.|With a shared subject, an infinitive is natural here.
@C2
negscope|repair|Express the contrast with nicht … sondern: Die Methode ist nicht strittig, ihre Anwendung ist strittig.|Nicht die Methode, sondern ihre Anwendung ist strittig.|Place nicht and sondern directly before the contrasted elements.
concess|translate|Translate with so … auch: However plausible the thesis may be, it remains unproven.|So plausibel die These auch sein mag, sie bleibt unbewiesen.|The concessive clause does not establish the claim.
parallel|repair|Make the coordination parallel: Die Analyse dient der Prüfung der Annahmen und um die Ergebnisse zu bewerten.|Die Analyse dient der Prüfung der Annahmen und der Bewertung der Ergebnisse.|Use two matching nominal complements.
scopefocus|translate|Translate: Only the scope of the conclusions is disputed. Use lediglich.|Lediglich die Reichweite der Schlüsse ist strittig.|Place lediglich next to the restricted phrase.
clusters|reorder|Put in order: Sie sagte / dass sie / hätte / früher / abreisen / müssen|Sie sagte, dass sie hätte früher abreisen müssen.|The finite auxiliary precedes the replacement infinitives.
paraphrase|repair|Reformulate with nahelegen: Die Ergebnisse zeigen möglicherweise einen Zusammenhang.|Die Ergebnisse legen einen Zusammenhang nahe.|Legen … nahe signals an indication rather than proof.
cleft|translate|Translate as a cleft: It is the interpretation that is controversial.|Es ist die Interpretation, die umstritten ist.|The cleft foregrounds die Interpretation.
genitive-chains|repair|Unpack: Die Prüfung der Bewertung der Ergebnisse erfolgte durch das Team. Use a verbal clause.|Das Team prüfte, wie die Ergebnisse bewertet wurden.|Make the actions explicit while preserving who performed the review.
@B2
prepgen|translate|Translate formally: Despite the difficulties, the project continued. Use trotz.|Trotz der Schwierigkeiten wurde das Projekt fortgesetzt.|Trotz commonly takes genitive. The passive focuses on the project.|Trotz der Schwierigkeiten ging das Projekt weiter.
passperf|repair|Correct the perfect passive: Die Daten sind gestern geprüft geworden.|Die Daten sind gestern geprüft worden.|The perfect process passive uses worden, without ge-.
nominal|reorder|Reformulate with a noun: Dass die Lieferung verspätet ist / führt zu Problemen.|Die Verspätung der Lieferung führt zu Problemen.|Nominalize verspätet as Verspätung and use a genitive complement.
pairs|translate|Translate with weder … noch: Neither the data nor the explanation is convincing.|Weder die Daten noch die Erklärung sind überzeugend.|Weder … noch coordinates two subjects; use plural sind here.
pronorder|repair|Rewrite with two unstressed object pronouns: Ich gebe dem Kollegen das Buch. Replace both objects with pronouns.|Ich gebe es ihm.|With two unstressed object pronouns, accusative usually comes first.
result|translate|Translate with sodass: The server failed, so that the test could not run.|Der Server fiel aus, sodass der Test nicht laufen konnte.|Sodass introduces a consequence and sends the finite verb to the end.
double|translate|Translate: We had to postpone the meeting. Use the perfect with a modal.|Wir haben die Sitzung verschieben müssen.|The modal perfect uses two infinitives.|Wir haben das Treffen verschieben müssen.
indirect|repair|Correct: Sie fragte, ob war der Termin bestätigt.|Sie fragte, ob der Termin bestätigt war.|The finite verb goes last in an embedded ob question.
@C1
nomverb|translate|Translate formally: The team made a decision after the review. Use Entscheidung treffen.|Das Team traf nach der Prüfung eine Entscheidung.|Eine Entscheidung treffen is a common noun–verb combination.|Das Team hat nach der Prüfung eine Entscheidung getroffen.
correlates|repair|Correct the reference to a thing: Ich erinnere mich an dass wir gewartet haben.|Ich erinnere mich daran, dass wir gewartet haben.|Daran can introduce a dass clause after sich erinnern an.
attribute|reorder|Expand the modifier: Die Ergebnisse / die gestern veröffentlicht wurden / sind vorläufig. Use a participle before Ergebnisse.|Die gestern veröffentlichten Ergebnisse sind vorläufig.|The participle takes the plural adjective ending after die.
discourse|translate|Translate: The sample is small. Nevertheless, the findings are useful. Use dennoch.|Die Stichprobe ist klein. Dennoch sind die Befunde nützlich.|Dennoch occupies the first position of the second sentence.
focus|repair|Move the time phrase to the first position: Wir haben die Daten erst gestern geprüft.|Erst gestern haben wir die Daten geprüft.|The finite auxiliary stays in second position.
modalperf|translate|Translate: She says that he had to leave early. Use a dass clause and the modal perfect.|Sie sagt, dass er hat früh gehen müssen.|The auxiliary can precede the two infinitives in this subordinate clause.
nominal|translate|Translate into a verbal style: After the data had been checked, the team published the results. Use nachdem.|Nachdem die Daten geprüft worden waren, veröffentlichte das Team die Ergebnisse.|Nachdem links the earlier completed action to the later one.
seinzu|repair|Rewrite as a formal requirement: Man muss die Angaben prüfen. Use sein + zu.|Die Angaben sind zu prüfen.|Sein plus zu can express a passive requirement.|Die Angaben sind zu überprüfen.
@C2
report|translate|Translate with reported speech: The author claims that the effect has been demonstrated. Use Konjunktiv I.|Die Autorin behauptet, der Effekt sei nachgewiesen worden.|Sei … worden marks a reported completed passive.|Der Autor behauptet, der Effekt sei nachgewiesen worden.
scope|repair|Clarify that the team did not check every result: Das Team hat alle Ergebnisse nicht geprüft. Use nicht alle.|Das Team hat nicht alle Ergebnisse geprüft.|Nicht alle limits the quantifier.
genrel|reorder|Join with a genitive relative pronoun: Das ist die Studie. Ihre Ergebnisse wurden veröffentlicht.|Das ist die Studie, deren Ergebnisse veröffentlicht wurden.|Deren refers to the feminine antecedent Studie.
concess|translate|Translate with verb-first concession: However convincing the argument may be, it needs evidence.|Mag das Argument auch überzeugend sein, es braucht Belege.|Mag … auch can introduce a concession.
parallel|repair|Make the structure parallel: Die Studie zielt auf die Prüfung der Daten und darauf, die Hypothesen zu bewerten.|Die Studie zielt auf die Prüfung der Daten und die Bewertung der Hypothesen.|Use coordinated noun phrases after auf.
correlate|translate|Translate: It surprised me that the results differed so much.|Es überraschte mich, dass die Ergebnisse so stark voneinander abwichen.|Es can correlate with the following dass clause.
ellipsis|repair|Remove the repeated verb while preserving parallelism: Die erste Gruppe prüfte die Daten, die zweite Gruppe prüfte die Methoden.|Die erste Gruppe prüfte die Daten, die zweite die Methoden.|A comma can mark the omitted verb in a parallel clause.
paraphrase|translate|Translate precisely: The findings suggest a link but do not establish causality. Use belegen.|Die Befunde legen einen Zusammenhang nahe, belegen aber keine Kausalität.|Legen … nahe signals an indication; belegen makes the evidential contrast explicit.|Die Befunde legen einen Zusammenhang nahe, aber sie belegen keine Kausalität.

@B2
register|collocation|Translate using aufgrund: Due to the delay, the meeting was postponed.|Aufgrund der Verzögerung wurde die Sitzung verschoben.|Aufgrund introduces a formal reason and commonly takes genitive.
@B2
prepgen|collocation|Translate using berücksichtigen: We must take the costs into account.|Wir müssen die Kosten berücksichtigen.|Berücksichtigen takes an accusative object directly.
@B2
contrast|collocation|Translate using zwar … aber: The solution is expensive, but it is reliable.|Die Lösung ist zwar teuer, aber sie ist zuverlässig.|Zwar introduces a concession and aber the contrast.|Die Lösung ist zwar teuer, aber zuverlässig.
@B2
nominal|collocation|Translate using zur Folge haben: The delay resulted in additional costs.|Die Verzögerung hatte zusätzliche Kosten zur Folge.|Etwas zur Folge haben expresses a consequence.
@C1
function|collocation|Translate using Rechnung tragen: The analysis takes the uncertainty into account.|Die Analyse trägt der Unsicherheit Rechnung.|Rechnung tragen takes a dative complement.|Der Unsicherheit trägt die Analyse Rechnung.
@C1
nomverb|collocation|Translate using Stellung nehmen: The committee commented on the proposal.|Der Ausschuss nahm zu dem Vorschlag Stellung.|Zu etwas Stellung nehmen takes zu plus dative.|Der Ausschuss nahm zum Vorschlag Stellung.
@C1
modal|collocation|Translate using in Betracht kommen: Only two explanations are possible.|Nur zwei Erklärungen kommen in Betracht.|In Betracht kommen means to be a possibility.
@C1
nomprep|collocation|Translate using im Hinblick auf: The criteria were revised with regard to transparency.|Die Kriterien wurden im Hinblick auf die Transparenz überarbeitet.|Im Hinblick auf introduces the aspect being considered.
@C2
paraphrase|collocation|Translate using unter Vorbehalt: The approval remains subject to review.|Die Genehmigung steht unter dem Vorbehalt einer Prüfung.|Unter dem Vorbehalt einer Prüfung expresses a condition.|Die Genehmigung bleibt von einer Prüfung abhängig.
@C2
scopefocus|collocation|Translate using keineswegs: The evidence is by no means conclusive.|Die Beweislage ist keineswegs eindeutig.|Keineswegs strongly negates the predicate.|Keineswegs ist die Beweislage eindeutig.
@C2
register|collocation|Translate using in Zweifel ziehen: The report calls the assumption into question.|Der Bericht zieht die Annahme in Zweifel.|In Zweifel ziehen is a fixed verb phrase.|Der Bericht stellt die Annahme in Zweifel.
@C2
nominal|collocation|Translate using in Ermangelung: In the absence of reliable data, the assessment remains tentative.|In Ermangelung verlässlicher Daten bleibt die Einschätzung vorläufig.|In Ermangelung is formal and commonly takes genitive.

`;
function parse(text){
 let level='',items=[];
 for(const line of text.trim().split('\n')){
  if(line.startsWith('@')){level=line.slice(1);continue}
  if(!line)continue;
  const [topic,type,prompt,answer,hint,alternatives='']=line.split('|');
  const id='production:'+level.toLowerCase()+':'+items.filter(q=>q.level===level).length;
  items.push({id,skill:'Schreiben',level,topic:level.toLowerCase()+'-'+topic,type,prompt,answer:[answer,...(alternatives?alternatives.split('~'):[])],hint,reference:true,production:true});
 }
 return items;
}
const items=parse(source),byId=new Map(items.map(q=>[q.id,q]));
const find=id=>byId.get(id)||null;
const exact=s=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' ').replace(/[.!?]$/,'');
function correct(q,value){return q.answer.some(a=>exact(a)===exact(value))}
function words(s){return String(s??'').normalize('NFC').trim().split(/\s+/).filter(Boolean).slice(0,100)}
// Token edit distance with alignment. This is a comparison to a reference,
 // not a claim that every differing word is grammatically wrong.
function diff(input,reference){
 const a=words(input),b=words(reference),norm=s=>s.replace(/[.!?]$/,'');
 const d=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
 for(let i=0;i<=a.length;i++)d[i][0]=i;
 for(let j=0;j<=b.length;j++)d[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)
  d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(norm(a[i-1])===norm(b[j-1])?0:1));
 const ops=[];let i=a.length,j=b.length;
 while(i||j){
  if(i&&j&&d[i][j]===d[i-1][j-1]+(norm(a[i-1])===norm(b[j-1])?0:1)){
   ops.push({kind:norm(a[i-1])===norm(b[j-1])?'same':'change',given:a[--i],reference:b[--j]});
  }else if(j&&d[i][j]===d[i][j-1]+1)ops.push({kind:'missing',reference:b[--j]});
  else ops.push({kind:'extra',given:a[--i]});
 }
 return ops.reverse();
}
function closest(q,value){
 return [...q.answer].map(answer=>({answer,ops:diff(value,answer)}))
  .sort((a,b)=>a.ops.filter(x=>x.kind!=='same').length-b.ops.filter(x=>x.kind!=='same').length)[0];
}
function plan(level,events=[],cards={},options={}){
 const now=options.now??Date.now(),limit=Math.max(1,Math.min(16,options.limit||8)),latest=new Map();
 for(const e of events){if(e.skill!=='Schreiben'||!find(e.id)||!Number.isFinite(e.at)||e.at>now||e.mode==='review')continue;
  if(!latest.has(e.id)||latest.get(e.id).at<=e.at)latest.set(e.id,e);
 }
 return items.filter(q=>q.level===level&&(!options.type||options.type===q.type)&&(!options.topic||options.topic===q.topic))
  .map(q=>{const e=latest.get(q.id),c=cards['review:Schreiben:'+q.id];
   const due=c&&Number.isFinite(c.due)&&c.due<=now;
   const refresh=e&&now-e.at>=7*86400000;
   const reason=e&&!e.ok?'Previous error':due?'Flashcard due':!e?'New task':refresh?'Ready for a later review':'Previously correct';
   return {q,reason,score:e&&!e.ok?4:due?3:!e?2:refresh?1:0,at:e?.at||0};
  }).sort((a,b)=>b.score-a.score||a.at-b.at||a.q.id.localeCompare(b.q.id)).slice(0,limit);
}
const api={items,find,correct,diff,closest,plan};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioProduction=api;
})(globalThis);
