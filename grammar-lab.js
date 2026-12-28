/* Structured reference paradigms and original examples for interactive study. */
(function(root){
'use strict';
const cases=['Nominativ','Akkusativ','Dativ','Genitiv'], genders=['Maskulin','Feminin','Neutrum','Plural'];
const charts=[];
function add(id,level,topic,title,rule,cols,rows,example,english,checks=[]){
 charts.push({id,level,topic,title,rule,cols,rows,example,english,checks});
}
const def=[['der','die','das','die'],['den','die','das','die'],['dem','der','dem','den'],['des','der','des','der']];
const ein=[['ein','eine','ein','—'],['einen','eine','ein','—'],['einem','einer','einem','—'],['eines','einer','eines','—']];
const kein=[['kein','keine','kein','keine'],['keinen','keine','kein','keine'],['keinem','keiner','keinem','keinen'],['keines','keiner','keines','keiner']];
function caseChart(id,level,title,rule,m,example,english){
 add(id,level,'Cases & articles',title,rule,['Kasus',...genders],cases.map((c,i)=>[c,...m[i]]),example,english,
  m.flatMap((r,i)=>r.map((v,j)=>v==='—'?null:[i,j+1]).filter(Boolean)));
}
caseChart('def','A1','Definite articles','The article signals case, gender and number. In the dative plural, the noun often also takes -n.',def,'Ich gebe dem Kind das Buch.','I give the child the book.');
caseChart('ein','A1','Indefinite articles','Ein has no plural. Use a plural noun without an article or with a suitable determiner.',ein,'Ich sehe einen Hund.','I see a dog.');
caseChart('kein','A1','Negative articles','Kein follows the ein pattern in the singular and has plural forms.',kein,'Sie hat keine Zeit.','She has no time.');
for(const [id,stem,base] of [['mein','mein','mein'],['dein','dein','dein'],['sein','sein','sein'],['ihr','ihr','ihr'],['unser','unser','unser'],['euer','eur','euer'],['Ihr','Ihr','Ihr']]){
 let forms=kein.map((r,i)=>r.map(v=>id==='euer'&&v==='kein'?'euer':stem+v.slice(4)));
 caseChart('poss-'+id,'A2','Possessive article · '+id,'Possessive articles agree with the possessed noun in case, gender and number. The stem identifies the possessor.',forms,'Das ist '+forms[0][1]+' Tasche.','That is '+(id==='mein'?'my':'the corresponding possessive')+' bag.');
}
const adjective={
 weak:[['e','e','e','en'],['en','e','e','en'],['en','en','en','en'],['en','en','en','en']],
 mixed:[['er','e','es','en'],['en','e','es','en'],['en','en','en','en'],['en','en','en','en']],
 strong:[['er','e','es','e'],['en','e','es','e'],['em','er','em','en'],['en','er','en','er']]
};
for(const [id,label,rule] of [
 ['weak','Weak adjective endings','After a definite article, adjectives mostly use -e or -en.'],
 ['mixed','Mixed adjective endings','After ein-words, the adjective supplies a strong ending where the determiner lacks one. Plural kein and possessives take weak endings.'],
 ['strong','Strong adjective endings','Without a determiner, the adjective usually marks case, gender and number itself. Genitive masculine and neuter commonly use -en.']
]){
 const rows=adjective[id].map((r,i)=>[cases[i],...r.map(v=>'klein'+v)]);
 add('adj-'+id,'A2','Adjectives',label,rule,['Kasus',...genders],rows,
  id==='weak'?'Der kleine Hund schläft.':id==='mixed'?'Ein kleines Kind schläft.':'Kalter Kaffee schmeckt anders.',
  id==='weak'?'The small dog is sleeping.':id==='mixed'?'A small child is sleeping.':'Cold coffee tastes different.',
  rows.flatMap((r,i)=>r.slice(1).map((_,j)=>[i,j+1])));
}
const pers=[['ich','du','er / sie / es','wir','ihr','sie / Sie'],['mich','dich','ihn / sie / es','uns','euch','sie / Sie'],['mir','dir','ihm / ihr / ihm','uns','euch','ihnen / Ihnen'],['meiner','deiner','seiner / ihrer / seiner','unser','euer','ihrer / Ihrer']];
add('personal','A1','Pronouns','Personal pronouns · four cases','Nominative often marks the subject; accusative and dative depend on the verb or preposition. Genitive pronouns are less common.', ['Kasus','1 Sg.','2 Sg.','3 Sg.','1 Pl.','2 Pl.','3 Pl. / höflich'],cases.map((c,i)=>[c,...pers[i]]),'Sie hilft mir.','She helps me.',pers.flatMap((r,i)=>r.map((_,j)=>[i,j+1])));
const rel=[['der','die','das','die'],['den','die','das','die'],['dem','der','dem','denen'],['dessen','deren','dessen','deren']];
add('relative','B1','Pronouns','Relative pronouns','Gender and number follow the antecedent. Case comes from the pronoun’s role inside the relative clause.', ['Kasus',...genders],cases.map((c,i)=>[c,...rel[i]]),'Das ist der Mann, dem ich helfe.','That is the man I am helping.',rel.flatMap((r,i)=>r.map((_,j)=>[i,j+1])));
const dieser=[['dieser','diese','dieses','diese'],['diesen','diese','dieses','diese'],['diesem','dieser','diesem','diesen'],['dieses','dieser','dieses','dieser']];
caseChart('dieser','A2','Demonstrative dieser','Dieser takes endings like a definite article.',dieser,'Mit diesem Zug fahren wir.','We are taking this train.');
const persons=['ich','du','er / sie / es','wir','ihr','sie / Sie'];
// Explicit paradigms avoid guessing irregular stems or auxiliaries.
const verbs={
 sein:['bin|bist|ist|sind|seid|sind','war|warst|war|waren|wart|waren','gewesen','sein','sei|seiest|sei|seien|seiet|seien','wäre|wärest|wäre|wären|wäret|wären'],
 haben:['habe|hast|hat|haben|habt|haben','hatte|hattest|hatte|hatten|hattet|hatten','gehabt','haben','habe|habest|habe|haben|habet|haben','hätte|hättest|hätte|hätten|hättet|hätten'],
 werden:['werde|wirst|wird|werden|werdet|werden','wurde|wurdest|wurde|wurden|wurdet|wurden','geworden','sein','werde|werdest|werde|werden|werdet|werden','würde|würdest|würde|würden|würdet|würden'],
 gehen:['gehe|gehst|geht|gehen|geht|gehen','ging|gingst|ging|gingen|gingt|gingen','gegangen','sein','gehe|gehest|gehe|gehen|gehet|gehen','ginge|gingest|ginge|gingen|ginget|gingen'],
 sprechen:['spreche|sprichst|spricht|sprechen|sprecht|sprechen','sprach|sprachst|sprach|sprachen|spracht|sprachen','gesprochen','haben','spreche|sprechest|spreche|sprechen|sprechet|sprechen','spräche|sprächest|spräche|sprächen|sprächet|sprächen'],
 schreiben:['schreibe|schreibst|schreibt|schreiben|schreibt|schreiben','schrieb|schriebst|schrieb|schrieben|schriebt|schrieben','geschrieben','haben','schreibe|schreibest|schreibe|schreiben|schreibet|schreiben','schriebe|schriebest|schriebe|schrieben|schriebet|schrieben'],
 lesen:['lese|liest|liest|lesen|lest|lesen','las|last|las|lasen|last|lasen','gelesen','haben','lese|lesest|lese|lesen|leset|lesen','läse|läsest|läse|läsen|läset|läsen'],
 lernen:['lerne|lernst|lernt|lernen|lernt|lernen','lernte|lerntest|lernte|lernten|lerntet|lernten','gelernt','haben','lerne|lernest|lerne|lernen|lernet|lernen','lernte|lerntest|lernte|lernten|lerntet|lernten'],
 können:['kann|kannst|kann|können|könnt|können','konnte|konntest|konnte|konnten|konntet|konnten','gekonnt','haben','könne|könnest|könne|können|könnet|können','könnte|könntest|könnte|könnten|könntet|könnten']
};
const haben=verbs.haben[0].split('|'),hatte=['hatte','hattest','hatte','hatten','hattet','hatten'];
const sein=verbs.sein[0].split('|'),war=verbs.sein[1].split('|'),werden=verbs.werden[0].split('|');
const verbExamples={
 sein:['Wenn ich zu Hause wäre, könnte ich helfen.','If I were at home, I could help.'],
 haben:['Sie sagt, sie habe Zeit.','She says she has time.'],
 werden:['Er sagt, er werde morgen kommen.','He says he will come tomorrow.'],
 gehen:['Sie sagt, sie gehe nach Hause.','She says she is going home.'],
 sprechen:['Er sagt, er spreche Deutsch.','He says he speaks German.'],
 schreiben:['Sie sagt, sie schreibe einen Brief.','She says she is writing a letter.'],
 lesen:['Er sagt, er lese ein Buch.','He says he is reading a book.'],
 lernen:['Sie sagt, sie lerne Deutsch.','She says she is learning German.'],
 können:['Er sagt, er könne helfen.','He says he can help.']
};
for(const [verb,[pres,past,part,aux,k1,k2]] of Object.entries(verbs)){
 const a=aux==='sein'?sein:haben,ap=aux==='sein'?war:hatte;
 const forms=[pres.split('|'),past.split('|'),a.map(x=>x+' '+part),ap.map(x=>x+' '+part),werden.map(x=>x+' '+verb),k1.split('|'),k2.split('|')];
 const rows=persons.map((p,i)=>[p,...forms.map(f=>f[i])]);
 add('verb-'+verb,'B1','Verbs','Verb forms · '+verb,'Compare tense and mood. The perfect uses '+aux+' for this sense. Konjunktiv I often marks reported speech; Konjunktiv II can express distance or hypothetical meaning.',
 ['Person','Präsens','Präteritum','Perfekt','Plusquamperfekt','Futur I','Konjunktiv I','Konjunktiv II'],rows,
 ...verbExamples[verb],
 rows.flatMap((r,i)=>r.slice(1).map((_,j)=>[i,j+1])));
}
const patterns=[
 ['v2','A1','Sentence structure','Verb second','In a statement, the finite verb occupies the second constituent position.',[
  ['Subject first','Ich lerne heute Deutsch.','Subject + finite verb','Ich ___ heute Deutsch.','lerne'],
  ['Time first','Heute lerne ich Deutsch.','Time + finite verb + subject','Heute ___ ich Deutsch.','lerne']]],
 ['questions','A1','Sentence structure','Questions','Yes/no questions normally begin with the finite verb. A W-question begins with a question word.',[
  ['Yes/no','Kommst du morgen?','Verb first','___ du morgen?','Kommst'],
  ['W-question','Wo wohnst du?','Question word + verb','Wo ___ du?','wohnst']]],
 ['bracket','A1','Verbs','The verb bracket','A separable prefix or non-finite verb often closes the sentence bracket.',[
  ['Separable','Ich stehe früh auf.','Finite verb + prefix','Ich stehe früh ___.','auf'],
  ['Modal','Wir müssen heute arbeiten.','Modal + infinitive','Wir müssen heute ___.','arbeiten'],
  ['Perfect','Sie hat viel gelernt.','Auxiliary + participle','Sie hat viel ___.','gelernt']]],
 ['negation','A1','Cases & articles','Nicht and kein','Kein negates an indefinite noun phrase. Nicht can negate a constituent or the clause.',[
  ['Noun','Ich habe kein Auto.','Kein before noun','Ich habe ___ Auto. (ein → negative)','kein'],
  ['Predicate','Das ist nicht teuer.','Nicht before adjective','Das ist ___ teuer.','nicht']]],
 ['prep-dat','A1','Prepositions','Dative prepositions','Aus, bei, mit, nach, seit, von and zu govern the dative in these uses.',[
  ['mit','Ich fahre mit dem Bus.','Dative masculine','Ich fahre mit ___ Bus. (der)','dem'],
  ['zu','Wir gehen zur Schule.','zu + der → zur','Wir gehen ___ Schule. (zu + der)','zur']]],
 ['prep-acc','A1','Prepositions','Accusative prepositions','Durch, für, gegen, ohne and um normally govern the accusative.',[
  ['für','Das ist für den Gast.','Accusative masculine','Das ist für ___ Gast. (der)','den'],
  ['ohne','Er geht ohne seinen Mantel.','Accusative possessive','Er geht ohne ___ Mantel. (sein)','seinen']]],
 ['two-way','A2','Prepositions','Two-way prepositions','An, auf, hinter, in, neben, über, unter, vor and zwischen take dative for location and accusative for a directed destination in spatial use.',[
  ['Location','Das Buch liegt auf dem Tisch.','Wo?','Das Buch liegt auf ___ Tisch. (der)','dem'],
  ['Destination','Ich lege es auf den Tisch.','Wohin?','Ich lege es auf ___ Tisch. (der)','den']]],
 ['objects','A2','Cases & articles','Dative and accusative objects','With geben, the recipient is dative and the thing given is accusative. Two pronouns usually appear accusative before dative.',[
  ['Nouns','Ich gebe dem Kind das Buch.','Recipient before thing','Ich gebe ___ Kind das Buch. (das)','dem'],
  ['Pronouns','Ich gebe es ihm.','Accusative before dative','Ich gebe es ___. (er, dative)','ihm']]],
 ['subordinate','A2','Sentence structure','Subordinate clauses','Weil, dass and ob introduce subordinate clauses whose finite verb normally comes last.',[
  ['Reason','Ich bleibe, weil es regnet.','Finite verb at end','Ich bleibe, weil es ___. (regnen)','regnet'],
  ['Statement','Ich weiß, dass sie kommt.','Dass introduces a statement','Ich weiß, dass sie ___. (kommen)','kommt'],
  ['Indirect question','Ich frage, ob er kommt.','Ob introduces a yes/no question','Ich frage, ___ er kommt.','ob']]],
 ['time-clauses','A2','Sentence structure','Als, wenn and wann','Als usually marks a single past situation. Wenn marks conditions or repeated events. Wann introduces a time question.',[
  ['Single past','Als ich klein war, spielte ich hier.','Single past situation','___ ich klein war, spielte ich hier.','Als'],
  ['Condition','Wenn es regnet, bleibe ich daheim.','Condition','___ es regnet, bleibe ich daheim.','Wenn'],
  ['Question','Wann beginnt der Kurs?','Time question','___ beginnt der Kurs?','Wann']]],
 ['comparison','A2','Adjectives','Comparison','The comparative often uses -er. Use als for inequality and wie for equality.',[
  ['Comparative','Der Zug ist schneller als der Bus.','Comparative + als','Der Zug ist ___ als der Bus. (schnell)','schneller'],
  ['Equality','Der Bus ist so teuer wie der Zug.','so … wie','Der Bus ist so teuer ___ der Zug.','wie'],
  ['Irregular','Heute ist es besser.','gut → besser','Heute ist es ___. (gut)','besser']]],
 ['past','A2','Verbs','Past tenses in use','The perfect is common in conversation. The preterite is frequent in written narration and with sein, haben and modals.',[
  ['Perfect','Ich habe gestern gearbeitet.','haben + participle','Ich habe gestern ___. (arbeiten)','gearbeitet'],
  ['Movement','Sie ist nach Hause gegangen.','sein + participle','Sie ___ nach Hause gegangen.','ist'],
  ['Narration','Er war müde.','Preterite of sein','Er ___ müde. (sein, past)','war']]],
 ['reflexive','A2','Pronouns','Reflexive verbs','The reflexive pronoun refers back to the subject. Some constructions use dative when there is another accusative object.',[
  ['Accusative','Ich freue mich auf den Urlaub.','Reflexive accusative','Ich freue ___ auf den Urlaub.','mich'],
  ['Dative','Ich wasche mir die Hände.','Dative + accusative object','Ich wasche ___ die Hände. (ich, dative)','mir']]],
 ['genitive','B1','Cases & articles','Genitive and noun forms','The genitive often marks possession. Masculine and neuter singular nouns commonly add -s or -es. Weak nouns follow a different pattern.',[
  ['Strong noun','Die Tür des Hauses ist offen.','Genitive singular','Die Tür des ___ ist offen. (Haus)','Hauses'],
  ['Weak noun','Das Auto des Studenten ist neu.','Weak masculine noun','Das Auto des ___ ist neu. (Student)','Studenten']]],
 ['relative-clause','B1','Pronouns','Relative clauses','A relative pronoun agrees with its antecedent in gender and number. Its case depends on its role in the relative clause.',[
  ['Subject','Das ist die Frau, die hier arbeitet.','Nominative feminine','Das ist die Frau, ___ hier arbeitet.','die'],
  ['Object','Das ist der Mann, den ich kenne.','Accusative masculine','Das ist der Mann, ___ ich kenne.','den'],
  ['Dative','Das ist das Kind, dem ich helfe.','Dative neuter','Das ist das Kind, ___ ich helfe.','dem']]],
 ['passive','B1','Verbs','Process and state passive','The process passive uses werden + participle. The state passive uses sein + participle for a resulting state.',[
  ['Process','Die Tür wird geöffnet.','werden + participle','Die Tür ___ geöffnet. (process, present)','wird'],
  ['State','Die Tür ist geöffnet.','sein + participle','Die Tür ___ geöffnet. (state, present)','ist'],
  ['Perfect passive','Die Tür ist geöffnet worden.','sein + participle + worden','Die Tür ist geöffnet ___.','worden']]],
 ['conditional','B1','Verbs','Hypothetical situations','Konjunktiv II expresses hypothetical or polite situations. Würde + infinitive is common; wäre, hätte and modal forms often stand alone.',[
  ['Condition','Wenn ich Zeit hätte, käme ich mit.','Hypothetical condition','Wenn ich Zeit ___, käme ich mit. (haben)','hätte'],
  ['Polite request','Könnten Sie mir helfen?','Polite modal','___ Sie mir helfen? (können, polite)','Könnten'],
  ['Would form','Ich würde gern bleiben.','würde + infinitive','Ich ___ gern bleiben.','würde']]],
 ['infinitive','B1','Sentence structure','Infinitives with zu','Many verbs and expressions introduce a zu-infinitive. Modal verbs normally take a bare infinitive. With separable verbs, zu comes between prefix and stem.',[
  ['Zu infinitive','Ich versuche, mehr zu lernen.','zu + infinitive','Ich versuche, mehr ___ lernen.','zu'],
  ['Separable','Er plant, früh aufzustehen.','Prefix + zu + stem','Er plant, früh ___ . (aufstehen + zu)','aufzustehen'],
  ['Modal','Ich muss früh aufstehen.','No zu after müssen','Ich muss früh ___. (aufstehen)','aufstehen']]],
 ['nclause','B1','Sentence structure','Indirect questions','Indirect questions use subordinate-clause word order, with the finite verb at the end.',[
  ['W-question','Ich weiß, wo er wohnt.','Question word + clause','Ich weiß, wo er ___. (wohnen)','wohnt'],
  ['Yes/no','Sie fragt, ob wir kommen.','Ob + clause','Sie fragt, ___ wir kommen.','ob']]],
 ['concessive','B2','Sentence structure','Concession and contrast','Obwohl introduces a subordinate clause. Trotzdem is a sentence adverb and occupies a constituent position.',[
  ['Subordinate','Obwohl es regnet, gehen wir raus.','Verb final in obwohl clause','Obwohl es ___, gehen wir raus. (regnen)','regnet'],
  ['Adverb','Es regnet. Trotzdem gehen wir raus.','Verb second after trotzdem','Es regnet. Trotzdem ___ wir raus. (gehen)','gehen']]],
 ['purpose','B2','Sentence structure','Purpose clauses','Um … zu generally shares its understood subject with the main clause. Damit introduces a finite purpose clause and can have a different subject.',[
  ['Infinitive','Ich lerne, um die Prüfung zu bestehen.','Shared subject','Ich lerne, um die Prüfung ___ bestehen.','zu'],
  ['Finite clause','Ich spreche langsam, damit du mich verstehst.','Different subjects possible','Ich spreche langsam, ___ du mich verstehst.','damit']]],
 ['reported','B2','Verbs','Reported speech','Konjunktiv I can signal reported speech. If it is identical to the indicative, a suitable Konjunktiv II form can clarify the report.',[
  ['Sein','Er sagt, er sei müde.','Konjunktiv I','Er sagt, er ___ müde. (sein, K I)','sei'],
  ['Haben','Sie sagt, sie habe Zeit.','Konjunktiv I','Sie sagt, sie ___ Zeit. (haben, K I)','habe'],
  ['Fallback','Sie sagten, sie hätten keine Zeit.','Konjunktiv II when K I is ambiguous','Sie sagten, sie ___ keine Zeit. (haben, K II)','hätten']]],
 ['passive-modal','B2','Verbs','Passive with modal verbs','A modal verb can combine with the passive infinitive werden + participle.',[
  ['Present','Der Antrag muss geprüft werden.','Modal + passive infinitive','Der Antrag muss geprüft ___.','werden'],
  ['Past report','Der Antrag musste geprüft werden.','Past modal','Der Antrag ___ geprüft werden. (müssen, past)','musste']]],
 ['participle','B2','Adjectives','Participles as adjectives','Present participles often describe an ongoing action. Past participles can describe a resulting state. Both take adjective endings before nouns.',[
  ['Present participle','Der wartende Gast liest.','Participle + adjective ending','Der ___ Gast liest. (warten)','wartende'],
  ['Past participle','Die geschlossene Tür ist schwer.','Resulting state','Die ___ Tür ist schwer. (schließen)','geschlossene']]],
 ['correlative','B2','Sentence structure','Correlative constructions','Je … desto/umso connects two changing quantities. The je-clause has subordinate word order.',[
  ['Comparison','Je mehr du übst, desto sicherer sprichst du.','Correlated comparison','Je mehr du übst, ___ sicherer sprichst du.','desto'],
  ['Addition','Sowohl Anna als auch Ben kommen.','Paired conjunction','Sowohl Anna ___ auch Ben kommen.','als']]],
 ['future','B2','Verbs','Future and inference','Futur I uses werden + infinitive. Futur II uses werden + participle + haben/sein and may express an assumption about completion.',[
  ['Future','Sie wird morgen ankommen.','werden + infinitive','Sie ___ morgen ankommen.','wird'],
  ['Completed','Er wird schon angekommen sein.','Future perfect with sein','Er wird schon angekommen ___.','sein']]],
 ['nominal','C1','Style','Nominal and verbal style','Nominalization can compress information. A verbal clause often makes the actor and action clearer.',[
  ['Nominal phrase','Nach der Prüfung der Daten folgt die Freigabe.','Noun phrase','Nach der ___ der Daten folgt die Freigabe. (prüfen, noun)','Prüfung'],
  ['Verbal clause','Nachdem wir die Daten geprüft haben, geben wir sie frei.','Explicit action','Nachdem wir die Daten geprüft ___, geben wir sie frei.','haben']]],
 ['relative-was','C1','Pronouns','Relative clauses with was','Was can refer to an indefinite expression such as alles or etwas, or to an entire preceding clause.',[
  ['Indefinite','Alles, was er sagt, stimmt.','Alles + was','Alles, ___ er sagt, stimmt.','was'],
  ['Clause reference','Sie kam zu spät, was mich ärgerte.','Whole-clause reference','Sie kam zu spät, ___ mich ärgerte.','was']]],
 ['complex-order','C1','Sentence structure','Complex verb clusters','In some subordinate clauses with a modal and an Ersatzinfinitiv, the finite auxiliary precedes the infinitives.',[
  ['Perfect + modal','Ich weiß, dass er hat arbeiten müssen.','Auxiliary before double infinitive','Ich weiß, dass er ___ arbeiten müssen.','hat'],
  ['Perfect passive','Sie sagt, dass der Brief geschrieben worden ist.','Finite auxiliary at end','Sie sagt, dass der Brief geschrieben worden ___.','ist']]],
 ['prepositional-verb','C1','Prepositions','Verbs with fixed prepositions','Learn a verb together with its governed preposition and case. A da-compound can refer to a thing or proposition.',[
  ['Warten auf','Ich warte auf den Zug.','auf + accusative','Ich warte ___ den Zug.','auf'],
  ['Teilnehmen an','Sie nimmt an der Sitzung teil.','an + dative','Sie nimmt ___ der Sitzung teil.','an'],
  ['Da-compound','Ich freue mich darauf, dich zu sehen.','darauf + infinitive clause','Ich freue mich ___, dich zu sehen.','darauf']]],
 ['focus','C1','Style','Information structure','The first constituent often establishes the topic. Moving a constituent can change emphasis while preserving verb-second order.',[
  ['Time as topic','Morgen besprechen wir den Plan.','Time + verb + subject','Morgen ___ wir den Plan. (besprechen)','besprechen'],
  ['Object as topic','Den Plan besprechen wir morgen.','Object + verb + subject','Den Plan ___ wir morgen. (besprechen)','besprechen']]],
 ['modal-particles','C1','Style','Modal particles in conversation','Particles such as doch, ja and eben add pragmatic meaning. Their effect depends on context and intonation.',[
  ['Reminder','Das weißt du doch.','Doch can appeal to shared knowledge','Das weißt du ___! (reminder, use doch)','doch'],
  ['Shared knowledge','Du bist ja schon da.','Ja can mark shared or newly noticed information','Du bist ___ schon da! (use ja)','ja']]],
 ['concession-style','C2','Style','Concessive and formal alternatives','Formal alternatives can preserve a concession while changing syntax. Despite the similar meaning, check the case and clause structure.',[
  ['Clause','Obwohl die Daten unsicher sind, …','Subordinate clause','___ die Daten unsicher sind, … (although)','Obwohl'],
  ['Noun phrase','Trotz der Unsicherheit der Daten …','Trotz often takes genitive in formal writing','Trotz ___ Unsicherheit der Daten … (definite article)','der']]],
 ['complex-report','C2','Style','Distance and source attribution','Use reporting verbs, source phrases and appropriate mood to distinguish a claim from your own position.',[
  ['Reported claim','Die Autorin erklärt, die Methode sei geeignet.','Konjunktiv I','Die Autorin erklärt, die Methode ___ geeignet. (sein, K I)','sei'],
  ['Source phrase','Laut dem Bericht fehlen Daten.','Laut + dative is common','Laut ___ Bericht fehlen Daten. (dative article)','dem']]],
 ['nominal-style','C2','Style','Dense noun phrases','Extended attributes can compress clauses. Unpack them into relative clauses when clarity matters.',[
  ['Attribute','Die von der Gruppe geprüften Daten fehlen.','Participial attribute','Die von der Gruppe ___ Daten fehlen. (prüfen)','geprüften'],
  ['Relative clause','Die Daten, die die Gruppe geprüft hat, fehlen.','Finite relative clause','Die Daten, die die Gruppe geprüft ___, fehlen.','hat']]],
 ['subtle-mood','C2','Verbs','Mood and counterfactuality','Konjunktiv II can express an unreal past with hätte/wäre + participle. Distinguish this from reported speech.',[
  ['Unreal past','Mit mehr Zeit hätten wir geholfen.','hätte + participle','Mit mehr Zeit ___ wir geholfen.','hätten'],
  ['Unreal movement','Sie wäre früher gekommen.','wäre + participle','Sie ___ früher gekommen. (unreal)','wäre']]],
 ['precision','C2','Style','Precision with scope','The position of nicht or nur affects what is negated or restricted. Rewrite the sentence if scope remains ambiguous.',[
  ['Restriction','Nur die Leitung entscheidet.','Only the leadership','___ die Leitung entscheidet. (only)','Nur'],
  ['Contrast','Nicht die Kosten, sondern die Zeit ist entscheidend.','Contrast with sondern','Nicht die Kosten, ___ die Zeit ist entscheidend.','sondern']]],
 ['parallel','C2','Sentence structure','Parallelism and ellipsis','Parallel structures help readers follow comparisons. Ellipsis omits recoverable material without changing the intended relation.',[
  ['Contrast','Die Planung war sorgfältig, die Umsetzung hingegen hastig.','Omitted repeated war','Die Planung war sorgfältig, die Umsetzung hingegen ___. (repeat adjective from context: hastig)','hastig'],
  ['Paired structure','Weder die Kosten noch die Dauer sind bekannt.','weder … noch','Weder die Kosten ___ die Dauer sind bekannt.','noch']]],
 ['register','C2','Style','Register and paraphrase','Choose a formulation appropriate to audience and purpose. Formal requests often use a polite modal or indirect construction.',[
  ['Polite request','Wären Sie so freundlich, die Datei zu senden?','Polite conditional','___ Sie so freundlich, die Datei zu senden?','Wären'],
  ['Formal wording','Die Frist ist einzuhalten.','sein + zu infinitive','Die Frist ist ___ einzuhalten. (remove the extra word: no)',null]]]
];
patterns.push(
 ['valency','B1','Prepositions','Verb government','A verb determines the case or preposition of its complement. Learn the verb and complement together.',[
  ['Dative','Sie hilft ihrem Bruder.','helfen + dative','Sie hilft ___ Bruder. (ihr, dative)','ihrem'],
  ['Accusative','Sie besucht ihren Bruder.','besuchen + accusative','Sie besucht ___ Bruder. (ihr, accusative)','ihren']]],
 ['sequence','B1','Sentence structure','Temporal sequence','Nachdem marks an earlier event. Bevor marks an event that happens later than the main-clause event.',[
  ['Earlier','Nachdem sie gegessen hatte, ging sie los.','Earlier past with Plusquamperfekt','Nachdem sie gegessen ___, ging sie los.','hatte'],
  ['Later','Bevor er geht, ruft er an.','Bevor + subordinate clause','___ er geht, ruft er an. (before)','Bevor']]],
 ['passive-perfect','B2','Verbs','Perfect passive forms','The perfect process passive uses sein + participle + worden. Geworden belongs to the lexical verb werden.',[
  ['Process','Der Brief ist verschickt worden.','Perfect passive','Der Brief ist verschickt ___.','worden'],
  ['Change of state','Der Himmel ist dunkel geworden.','Lexical werden','Der Himmel ist dunkel ___.','geworden']]],
 ['conditional-inversion','B2','Sentence structure','Conditional inversion','A conditional clause can start with the finite verb instead of wenn. The main clause follows with verb-first order.',[
  ['Without wenn','Hätte ich Zeit, würde ich kommen.','Verb-first condition','___ ich Zeit, würde ich kommen. (haben, K II)','Hätte'],
  ['With wenn','Wenn ich Zeit hätte, würde ich kommen.','Verb-final condition','Wenn ich Zeit ___, würde ich kommen. (haben, K II)','hätte']]],
 ['pronoun-order','B2','Pronouns','Object order and emphasis','Unstressed pronouns usually precede full noun objects. Two unstressed object pronouns commonly occur accusative before dative. Focus can change the order.',[
  ['Two pronouns','Ich gebe es ihr.','Accusative before dative','Ich gebe es ___. (sie, dative)','ihr'],
  ['Pronoun and noun','Ich gebe ihm das Buch.','Pronoun before noun','Ich gebe ___ das Buch. (er, dative)','ihm']]],
 ['preposition-gen','B2','Prepositions','Genitive prepositions','Während, wegen and trotz often govern genitive in formal writing. Dative also occurs in usage, especially informally.',[
  ['Wegen','Wegen des Wetters bleiben wir zu Hause.','Genitive neuter','Wegen ___ Wetters bleiben wir zu Hause. (genitive article)','des'],
  ['Während','Während der Sitzung blieb es ruhig.','Genitive feminine','Während ___ Sitzung blieb es ruhig. (genitive article)','der']]],
 ['nominal-prep','C1','Style','Prepositions in nominal style','Expressions such as aufgrund and angesichts often take genitive. Check the governed case when converting between clauses and noun phrases.',[
  ['Cause','Aufgrund des Wetters fällt der Termin aus.','Genitive noun phrase','Aufgrund ___ Wetters fällt der Termin aus.','des'],
  ['Circumstances','Angesichts der Lage warten wir.','Genitive feminine','Angesichts ___ Lage warten wir.','der']]],
 ['function-verb','C1','Verbs','Noun–verb combinations','A Funktionsverbgefüge combines a noun and a verb into a conventional expression. Learn the whole expression and its complements.',[
  ['Decision','Wir treffen eine Entscheidung.','eine Entscheidung treffen','Wir ___ eine Entscheidung. (treffen)','treffen'],
  ['Consideration','Wir ziehen die Kosten in Betracht.','in Betracht ziehen','Wir ___ die Kosten in Betracht. (ziehen)','ziehen']]],
 ['passive-alternatives','C1','Verbs','Alternatives to passive','Sich lassen + infinitive and sein + zu-infinitive can express possibility or necessity. Interpretation depends on context.',[
  ['Possibility','Die Datei lässt sich öffnen.','sich lassen + infinitive','Die Datei ___ sich öffnen. (lassen, present)','lässt'],
  ['Necessity','Der Antrag ist zu prüfen.','sein + zu-infinitive','Der Antrag ist ___ prüfen.','zu']]],
 ['extended-attribute','C1','Adjectives','Extended participial attributes','A participial attribute can include complements before the noun. Its ending follows the usual adjective rules.',[
  ['Present participle','Die seit Jahren arbeitende Gruppe tagt.','Ongoing action','Die seit Jahren ___ Gruppe tagt. (arbeiten, participial adjective)','arbeitende'],
  ['Past participle','Die gestern veröffentlichte Studie ist zugänglich.','Completed action','Die gestern ___ Studie ist zugänglich. (veröffentlichen)','veröffentlichte']]],
 ['da-wo','C1','Prepositions','Da- and wo-compounds','For things and propositions, da- + preposition can refer back and wo- + preposition can introduce a question. For people, use the preposition with a pronoun.',[
  ['Reference','Ich freue mich darauf.','auf → darauf','Ich freue mich ___. (auf + da)','darauf'],
  ['Question','Worüber sprecht ihr?','über → worüber','___ sprecht ihr? (über + wo)','Worüber']]],
 ['infinitive-control','C1','Sentence structure','Infinitive subjects','An infinitive often shares its understood subject with a participant in the main clause. A damit-clause can make a different subject explicit.',[
  ['Subject control','Sie versucht, pünktlich zu kommen.','Sie is the understood subject','Sie versucht, pünktlich ___ kommen.','zu'],
  ['Different subject','Sie öffnet die Tür, damit er eintreten kann.','Explicit subject er','Sie öffnet die Tür, ___ er eintreten kann.','damit']]],
 ['reported-time','C1','Verbs','Reported speech across time','Konjunktiv I perfect uses habe or sei + participle. Use an appropriate alternative when the form is indistinguishable from the indicative.',[
  ['Earlier action','Er sagt, er habe gearbeitet.','Reported perfect','Er sagt, er ___ gearbeitet. (haben, K I)','habe'],
  ['Earlier arrival','Sie sagt, sie sei angekommen.','Reported perfect with sein','Sie sagt, sie ___ angekommen. (sein, K I)','sei']]],
 ['discourse','C1','Style','Discourse connectors','Folglich and dennoch connect propositions and occupy a position in the main clause. A subordinate conjunction such as sodass changes the clause structure.',[
  ['Consequence','Es schneit. Folglich bleibt er zu Hause.','Adverb + verb second','Es schneit. Folglich ___ er zu Hause. (bleiben)','bleibt'],
  ['Result clause','Es schneit, sodass er zu Hause bleibt.','Subordinate result','Es schneit, sodass er zu Hause ___. (bleiben)','bleibt']]],
 ['modal-perfect','C1','Verbs','Perfect with modal verbs','With a dependent infinitive, modal verbs commonly use a double infinitive in the perfect. In a subordinate clause the finite auxiliary often precedes the infinitives.',[
  ['Main clause','Er hat länger arbeiten müssen.','Ersatzinfinitiv','Er ___ länger arbeiten müssen. (haben)','hat'],
  ['Subordinate','Ich weiß, dass er hat arbeiten müssen.','Auxiliary before infinitives','Ich weiß, dass er ___ arbeiten müssen. (haben)','hat']]],
 ['irrealis-past','C1','Verbs','Unreal past conditions','Konjunktiv II past uses hätte or wäre + participle. The auxiliary follows the perfect auxiliary choice of the verb.',[
  ['Haben','Wenn ich es gewusst hätte, wäre ich geblieben.','Unreal past knowledge','Wenn ich es gewusst ___, wäre ich geblieben. (haben, K II)','hätte'],
  ['Sein','Sie wäre früher gekommen.','Unreal arrival','Sie ___ früher gekommen. (sein, K II)','wäre']]],
 ['cleft','C2','Style','Clefts and focus','An es-ist construction can foreground one constituent. A relative clause supplies the remaining information. Use it when the contrast is useful.',[
  ['Person focus','Es ist die Forscherin, die den Bericht schrieb.','Focus on the researcher','Es ist die Forscherin, ___ den Bericht schrieb.','die'],
  ['Time focus','Es war gestern, als sie anrief.','Focus on time','Es war gestern, ___ sie anrief.','als']]],
 ['scope-negation','C2','Style','Negation and scope','Moving nicht changes the focused constituent. Contrastive nicht … sondern can make the intended scope explicit.',[
  ['Contrast','Sie kommt nicht heute, sondern morgen.','Time is contrasted','Sie kommt nicht heute, ___ morgen.','sondern'],
  ['Sentence negation','Sie kommt heute nicht.','Negation of coming today','Sie kommt heute ___.','nicht']]],
 ['concessive-irrealis','C2','Sentence structure','Concessive hypothetical clauses','Selbst wenn introduces a condition that does not change the conclusion. Konjunktiv II can mark a hypothetical situation.',[
  ['Hypothesis','Selbst wenn er käme, bliebe ich hier.','Hypothetical concession','Selbst wenn er ___, bliebe ich hier. (kommen, K II)','käme'],
  ['Factual concession','Obwohl er da ist, wartet sie.','Factual contrast','___ er da ist, wartet sie. (although)','Obwohl']]],
 ['embedded-questions','C2','Sentence structure','Embedded questions and register','An embedded question uses subordinate word order. Indirect phrasing can soften a request while retaining the question word.',[
  ['Indirect request','Könnten Sie mir sagen, wann der Zug kommt?','Verb final','Könnten Sie mir sagen, wann der Zug ___? (kommen)','kommt'],
  ['Yes/no','Ich möchte wissen, ob das möglich ist.','Ob-clause','Ich möchte wissen, ___ das möglich ist.','ob']]],
 ['nominal-unpack','C2','Style','Unpacking complex nominalizations','A nominal phrase can hide the actor or time relationship. Rewrite as a clause and make those relations explicit.',[
  ['Nominal phrase','Nach der Freigabe durch die Leitung beginnt die Arbeit.','Actor in a prepositional phrase','Nach der Freigabe ___ die Leitung beginnt die Arbeit.','durch'],
  ['Clause','Nachdem die Leitung den Plan freigegeben hat, beginnt die Arbeit.','Explicit actor and action','Nachdem die Leitung den Plan freigegeben ___, beginnt die Arbeit.','hat']]],
 ['ellipsis','C2','Sentence structure','Ellipsis and parallel clauses','Repeated material can be omitted when the remaining structure makes the relation clear. Keep parallel complements in comparable positions.',[
  ['Shared verb','Anna liest den Bericht, Ben die Notizen.','Liest is understood in the second clause','Anna liest den Bericht, Ben die ___. (plural of Notiz)','Notizen'],
  ['Paired alternatives','Entweder wir warten oder wir gehen.','Entweder … oder','Entweder wir warten ___ wir gehen.','oder']]],
 ['register-modals','C2','Style','Epistemic modality','Müssen and sollen can express inference or reported information. Context distinguishes these readings from obligation.',[
  ['Inference','Er muss schon zu Hause sein.','Strong inference in context','Er muss schon zu Hause ___.','sein'],
  ['Reported claim','Sie soll den Bericht verfasst haben.','Reported claim','Sie soll den Bericht verfasst ___.','haben']]],
 ['relative-genitive','C2','Pronouns','Genitive relative phrases','Dessen and deren mark a possessive relationship within a relative clause. Their form reflects the antecedent.',[
  ['Masculine','Der Autor, dessen Buch erscheint, liest vor.','Masculine antecedent','Der Autor, ___ Buch erscheint, liest vor.','dessen'],
  ['Feminine plural','Die Forschenden, deren Daten fehlen, warten.','Plural antecedent','Die Forschenden, ___ Daten fehlen, warten.','deren']]]
);
for(const [id,level,topic,title,rule,items] of patterns){
 const rows=items.map(([label,example,detail])=>[label,example,detail]);
 const checks=items.map(([, , ,gap,answer],i)=>answer?[i,gap,answer]:null).filter(Boolean);
 add(id,level,topic,title,rule,['Pattern','Beispiel','Funktion'],rows,items[0][1],'Study the examples and compare their structures.',checks);
}
// Writing references use worked contrasts rather than inflection grids.
for(const [id,level,title,rule,examples] of [
 ['spelling-umlauts','A1','Umlauts and spelling','Ä, ö and ü distinguish words. Without an umlaut keyboard, ae, oe and ue are common substitutions. In normal German spelling use the umlaut.',[
  ['Tür','Die Tür ist offen.','Umlaut ü','Die T___r ist offen. (ü)','ü'],
  ['Bär','Der Bär schläft.','Umlaut ä','Der B___r schläft. (ä)','ä'],
  ['Öl','Das Öl ist warm.','Umlaut ö','Das ___l ist warm. (Ö)','Ö']]],
 ['noun-capitals','A1','Capitalization of nouns','German nouns and nominalized words are capitalized. A word can have a different function in another context.',[
  ['Noun','Ich lese ein Buch.','Buch is a noun','Ich lese ein ___. (book, spelling)','Buch'],
  ['Adjective','Das Buch ist interessant.','Predicative adjective','Das Buch ist ___. (interesting, spelling)','interessant'],
  ['Noun in context','Die Kinder spielen im Garten.','Garten is a noun','Die Kinder spielen im ___. (garden, spelling)','Garten']]],
 ['compound-hyphens','C2','Hyphens in complex compounds','Use a hyphen in compounds with abbreviations or numbers. Longer compounds may also use a clarifying hyphen where spelling rules permit it.',[
  ['Abbreviation','Die EU-Richtlinie gilt ab morgen.','Abbreviation + noun','Die ___ gilt ab morgen. (EU + Richtlinie)','EU-Richtlinie'],
  ['Number','Ein 10-Minuten-Takt ist geplant.','Number group joined by hyphens','Ein ___ ist geplant. (10 + Minuten + Takt)','10-Minuten-Takt']]],
 ['nominalized-infinitives','C2','Nominalized infinitives','An infinitive used as a noun is capitalized and normally neuter. A contraction such as beim can signal the nominal use.',[
  ['After beim','Beim Lesen hilft ein Wörterbuch.','Beim = bei dem','Beim ___ hilft ein Wörterbuch. (lesen, nominalized)','Lesen'],
  ['With an article','Das Schreiben fällt mir leicht.','Neuter nominalization','Das ___ fällt mir leicht. (schreiben, nominalized)','Schreiben'],
  ['Verb contrast','Wir wollen schreiben.','Infinitive as verb','Wir wollen ___. (schreiben, verb)','schreiben']]]
]){
 add(id,level,'Writing',title,rule,['Pattern','Beispiel','Funktion'],examples.map(x=>x.slice(0,3)),examples[0][1],'Compare spelling and grammatical function in context.',
  examples.map((x,i)=>[i,x[3],x[4]]));
}
const byId=new Map(charts.map(c=>[c.id,c]));
function question(id){
 const m=/^lab:([\p{L}\p{N}_-]+):(\d+):(\d+)$/u.exec(id);if(!m)return null;
 const c=byId.get(m[1]);if(!c)return null;
 const i=+m[2],j=+m[3];let prompt,answer;
 if(c.cols[0]==='Pattern'){
  const check=c.checks.find(x=>x[0]===i);if(!check||j!==0)return null;
  [,prompt,answer]=check;
 }else{
  if(!c.checks.some(([r,col])=>r===i&&col===j))return null;
  answer=c.rows[i][j];prompt=c.title+' · '+c.rows[i][0]+' · '+c.cols[j]+'\nComplete the form.';
 }
 return {skill:'Grammatik',id,prompt,answer,hint:c.rule,level:c.level};
}
function questions(c){
 return c.checks.map(([i,j])=>question('lab:'+c.id+':'+i+':'+(c.cols[0]==='Pattern'?0:j))).filter(Boolean);
}
const api={charts,question,questions,cases,genders,byId};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioGrammarLab=api;
})(globalThis);
