/* Reference paradigms and interactive grammar practice. All content is local. */
(function(root){
'use strict';
const cases=['Nominativ','Akkusativ','Dativ','Genitiv'];
const articles={
 bestimmt:[['der','die','das','die'],['den','die','das','die'],['dem','der','dem','den'],['des','der','des','der']],
 unbestimmt:[['ein','eine','ein','—'],['einen','eine','ein','—'],['einem','einer','einem','—'],['eines','einer','eines','—']],
 kein:[['kein','keine','kein','keine'],['keinen','keine','kein','keine'],['keinem','keiner','keinem','keinen'],['keines','keiner','keines','keiner']]
};
const personal=[['ich','du','er / sie / es','wir','ihr','sie / Sie'],['mich','dich','ihn / sie / es','uns','euch','sie / Sie'],['mir','dir','ihm / ihr / ihm','uns','euch','ihnen / Ihnen'],['meiner','deiner','seiner / ihrer / seiner','unser','euer','ihrer / Ihrer']];
const endings={
 schwach:[['e','e','e','en'],['en','e','e','en'],['en','en','en','en'],['en','en','en','en']],
 gemischt:[['er','e','es','en'],['en','e','es','en'],['en','en','en','en'],['en','en','en','en']],
 stark:[['er','e','es','e'],['en','e','es','e'],['em','er','em','en'],['en','er','en','er']]
};
const verbRows={
 'sein':['bin','bist','ist','sind','seid','sind'],
 'haben':['habe','hast','hat','haben','habt','haben'],
 'werden':['werde','wirst','wird','werden','werdet','werden'],
 'gehen':['gehe','gehst','geht','gehen','geht','gehen'],
 'fahren':['fahre','fährst','fährt','fahren','fahrt','fahren'],
 'können':['kann','kannst','kann','können','könnt','können'],
 'müssen':['muss','musst','muss','müssen','müsst','müssen'],
 'dürfen':['darf','darfst','darf','dürfen','dürft','dürfen'],
 'sollen':['soll','sollst','soll','sollen','sollt','sollen'],
 'wollen':['will','willst','will','wollen','wollt','wollen'],
 'mögen':['mag','magst','mag','mögen','mögt','mögen']
};
const persons=['ich','du','er / sie / es','wir','ihr','sie / Sie'];
// level | title | explanation | example | cloze | answer
const lessons=`A1|Satzstellung im Hauptsatz|Das finite Verb steht im Aussagesatz an zweiter Satzgliedposition.|Heute lerne ich Deutsch.|Heute ___ ich Deutsch.|lerne
A1|Ja-Nein-Fragen|Bei Entscheidungsfragen steht das finite Verb meist zuerst.|Kommst du morgen?|___ du morgen?|Kommst
A1|W-Fragen|Das Fragewort steht vor dem finiten Verb.|Wo wohnst du?|Wo ___ du?|wohnst
A1|Bestimmte Artikel|Der Artikel zeigt Genus, Numerus und Kasus.|Der Mann sieht die Frau.|___ Mann sieht die Frau.|Der
A1|Unbestimmte Artikel|Ein und eine werden nach Genus und Kasus verändert.|Ich kaufe einen Apfel.|Ich kaufe ___ Apfel.|einen
A1|Nominativ und Akkusativ|Das Subjekt steht meist im Nominativ, das direkte Objekt oft im Akkusativ.|Der Hund sieht den Ball.|Der Hund sieht ___ Ball.|den
A1|Personalpronomen|Pronomen ersetzen Nomen und ändern ihre Form je nach Kasus.|Er hilft mir.|Er hilft ___. (ich, Dativ)|mir
A1|Präsens regelmäßig|Bei regelmäßigen Verben lauten die Endungen meist -e, -st, -t, -en, -t, -en.|Du lernst schnell.|Du ___ schnell. (lernen)|lernst
A1|Sein und haben|Sein und haben haben im Präsens unregelmäßige Formen.|Ich bin müde.|Ich ___ müde. (sein)|bin
A1|Trennbare Verben|Im Hauptsatz steht die betonte Vorsilbe oft am Ende.|Ich stehe früh auf.|Ich stehe früh ___.|auf
A1|Modalverben|Das Modalverb steht finit, der Infinitiv meist am Satzende.|Ich kann schwimmen.|Ich ___ schwimmen. (können)|kann
A1|Negation mit nicht und kein|Kein verneint meist ein Nomen mit unbestimmtem Artikel. Nicht verneint andere Satzteile oder den Satz.|Ich habe kein Auto.|Ich habe ___ Auto. (ein verneint)|kein
A1|Possessivartikel|Mein, dein und ähnliche Wörter erhalten Endungen wie ein.|Das ist meine Tasche.|Das ist ___ Tasche. (ich)|meine
A1|Präpositionen mit Dativ|Aus, bei, mit, nach, seit, von und zu verlangen normalerweise den Dativ.|Ich fahre mit dem Bus.|Ich fahre mit ___ Bus.|dem
A1|Wechselpräpositionen|Bei räumlicher Lage steht oft Dativ, bei einer gerichteten Ortsveränderung Akkusativ.|Das Buch liegt auf dem Tisch.|Das Buch liegt auf ___ Tisch.|dem
A1|Perfekt mit haben|Das Perfekt besteht aus haben oder sein und dem Partizip II.|Ich habe gekocht.|Ich ___ gekocht.|habe
A1|Perfekt mit sein|Viele Verben der Orts- oder Zustandsveränderung bilden das Perfekt mit sein.|Sie ist gegangen.|Sie ___ gegangen.|ist
A1|Plural der Nomen|Pluralformen sind lexikalisch verschieden. Lerne sie zusammen mit dem Artikel.|Das Kind, die Kinder.|Das Kind, die ___.|Kinder
A2|Dativobjekt|Manche Verben, etwa helfen, verlangen den Dativ.|Ich helfe dem Nachbarn.|Ich helfe ___ Nachbarn.|dem
A2|Akkusativ und Dativ zusammen|Bei zwei nominalen Objekten steht häufig Dativ vor Akkusativ. Zwei Pronomen stehen meist Akkusativ vor Dativ.|Ich gebe ihm das Buch.|Ich gebe ___ das Buch. (er, Dativ)|ihm
A2|Wechselpräpositionen Bewegung|Wohin fragt nach einem Ziel. Bloße Bewegung innerhalb eines Ortes kann Dativ haben.|Ich lege das Buch auf den Tisch.|Ich lege das Buch auf ___ Tisch.|den
A2|Nebensätze mit weil|Im eingeleiteten Nebensatz steht das finite Verb gewöhnlich am Ende.|Ich bleibe, weil es regnet.|Ich bleibe, weil es ___. (regnen)|regnet
A2|Dass und ob|Dass leitet Aussagen ein, ob indirekte Ja-Nein-Fragen.|Ich weiß nicht, ob er kommt.|Ich weiß nicht, ___ er kommt.|ob
A2|Wenn und als|Als bezeichnet meist ein einmaliges Ereignis in der Vergangenheit. Wenn gilt für Bedingungen oder Wiederholung.|Als ich klein war, spielte ich hier.|___ ich klein war, spielte ich hier.|Als
A2|Präteritum von sein und haben|Im Alltag sind war und hatte häufig.|Wir waren zu Hause.|Wir ___ zu Hause. (sein, Präteritum)|waren
A2|Reflexive Verben|Das Reflexivpronomen bezieht sich auf das Subjekt.|Ich freue mich auf den Urlaub.|Ich freue ___ auf den Urlaub.|mich
A2|Komparativ|Der Komparativ wird oft mit -er gebildet. Einige Formen haben Umlaut.|Dieses Haus ist größer als das andere.|Dieses Haus ist ___ als das andere.|größer
A2|Superlativ|Prädikativ steht meist am mit -sten oder -esten.|Sie läuft am schnellsten.|Sie läuft am ___. (schnell)|schnellsten
A2|Adjektive nach der-Wörtern|Nach bestimmtem Artikel stehen überwiegend schwache Endungen -e und -en.|Der kleine Hund schläft.|Der klein___ Hund schläft.|e
A2|Adjektive nach ein-Wörtern|Fehlt am Artikel eine eindeutige Endung, trägt das Adjektiv oft die stärkere Endung.|Ein gutes Buch liegt hier.|Ein gut___ Buch liegt hier.|es
A2|Infinitiv mit zu|Nach vielen Verben steht zu beim Infinitiv. Bei trennbaren Verben steht es zwischen Präfix und Stamm.|Ich versuche aufzustehen.|Ich versuche auf___stehen.|zu
A2|Futur I|Werden und Infinitiv können Zukunft oder Vermutung ausdrücken.|Morgen werde ich reisen.|Morgen ___ ich reisen.|werde
A2|Temporale Nebensätze|Bevor, nachdem und während ordnen Ereignisse zeitlich ein.|Bevor ich gehe, rufe ich an.|___ ich gehe, rufe ich an. (vorher)|Bevor
B1|Relativpronomen|Genus und Numerus folgen dem Bezugswort, der Kasus der Funktion im Relativsatz.|Das ist der Mann, dem ich helfe.|Das ist der Mann, ___ ich helfe.|dem
B1|Relativsätze mit Präposition|Die Präposition steht vor dem Relativpronomen.|Das ist die Kollegin, mit der ich arbeite.|Das ist die Kollegin, mit ___ ich arbeite.|der
B1|Genitiv|Der Genitiv kann Zugehörigkeit ausdrücken. Maskuline und neutrale Nomen erhalten oft -s oder -es.|Die Tür des Hauses ist offen.|Die Tür ___ Hauses ist offen.|des
B1|N-Deklination|Viele maskuline Nomen erhalten außerhalb des Nominativ Singular ein -n oder -en.|Ich sehe den Studenten.|Ich sehe den Student___.|en
B1|Konjunktiv II würde|Würde mit Infinitiv kann hypothetische Situationen ausdrücken.|Ich würde gern reisen.|Ich ___ gern reisen.|würde
B1|Konjunktiv II sein und haben|Wäre und hätte sind häufige irreale Formen.|Wenn ich Zeit hätte, käme ich.|Wenn ich Zeit ___, käme ich.|hätte
B1|Passiv Präsens|Werden plus Partizip II bildet das Vorgangspassiv.|Das Haus wird gebaut.|Das Haus ___ gebaut.|wird
B1|Passiv Präteritum und Perfekt|Im Präteritum steht wurde, im Perfekt ist plus Partizip II plus worden.|Das Haus ist gebaut worden.|Das Haus ist gebaut ___.|worden
B1|Um zu und damit|Um zu drückt einen Zweck bei gleichem Subjekt aus. Damit erlaubt unterschiedliche Subjekte.|Ich lerne, um die Prüfung zu bestehen.|Ich lerne, ___ die Prüfung zu bestehen.|um
B1|Obwohl und trotzdem|Obwohl leitet einen Nebensatz ein. Trotzdem ist ein Satzadverb.|Obwohl es regnet, gehen wir raus.|___ es regnet, gehen wir raus.|Obwohl
B1|Plusquamperfekt|Hatte oder war und Partizip II bezeichnen oft Vorzeitigkeit in der Vergangenheit.|Ich hatte schon gegessen.|Ich ___ schon gegessen.|hatte
B1|Adjektive ohne Artikel|Ohne Artikel trägt das Adjektiv meist die starke Endung.|Frischer Kaffee duftet.|Frisch___ Kaffee duftet.|er
B1|Verben mit Präpositionen|Viele Verben verlangen eine feste Präposition mit bestimmtem Kasus.|Ich warte auf den Zug.|Ich warte ___ den Zug.|auf
B1|Pronominaladverbien|Bei Sachen ersetzen darauf, damit und ähnliche Formen oft Präposition plus Pronomen.|Ich freue mich darauf.|Ich freue mich ___. (auf die Reise)|darauf
B1|Indirekte Fragen|In indirekten Fragen steht das finite Verb meist am Ende.|Weißt du, wann er kommt?|Weißt du, wann er ___?|kommt
B1|Infinitivkonstruktionen|Bei einem erweiterten Infinitiv mit zu steht das Komma in bestimmten Konstruktionen verpflichtend.|Es ist wichtig, pünktlich zu sein.|Es ist wichtig, pünktlich ___ sein.|zu
B2|Konjunktiv I|Der Konjunktiv I kennzeichnet häufig indirekte Rede.|Er sagt, er sei krank.|Er sagt, er ___ krank. (sein, Konjunktiv I)|sei
B2|Ersatzformen der indirekten Rede|Ist Konjunktiv I mit dem Indikativ identisch, kann Konjunktiv II die Distanz verdeutlichen.|Sie sagten, sie hätten keine Zeit.|Sie sagten, sie ___ keine Zeit.|hätten
B2|Irreale Vergangenheit|Hätte oder wäre plus Partizip II bildet den irrealen Vergangenheitssatz.|Ich wäre früher gekommen.|Ich ___ früher gekommen.|wäre
B2|Futur II|Werden plus Partizip II plus haben oder sein kann abgeschlossene Zukunft oder Vermutung ausdrücken.|Er wird angekommen sein.|Er wird angekommen ___.|sein
B2|Zustandspassiv|Sein plus Partizip II beschreibt häufig einen resultierenden Zustand.|Die Tür ist geschlossen.|Die Tür ___ geschlossen.|ist
B2|Passiv mit Modalverb|Modalverb plus Partizip II und werden bildet ein modales Vorgangspassiv.|Das muss erklärt werden.|Das muss erklärt ___.|werden
B2|Partizipialattribute|Partizipien können vor Nomen wie Adjektive flektiert werden.|Die gestern veröffentlichte Studie ist wichtig.|Die gestern veröffentlicht___ Studie ist wichtig.|e
B2|Nominalisierung|Verben und Adjektive können als Nomen gebraucht und großgeschrieben werden.|Das Lesen macht Spaß.|Das ___ macht Spaß. (lesen als Nomen)|Lesen
B2|Je desto|Je leitet den Nebensatz ein, desto oder umso den Hauptsatz.|Je länger ich warte, desto unruhiger werde ich.|Je länger ich warte, ___ unruhiger werde ich.|desto
B2|Konzessive und konsekutive Sätze|Obgleich drückt einen Gegengrund aus, sodass eine Folge.|Es schneite, sodass die Straße glatt wurde.|Es schneite, ___ die Straße glatt wurde.|sodass
B2|Doppelinfinitiv|Bei Modalverben im Perfekt ersetzt oft ein Infinitiv das Partizip.|Ich habe arbeiten müssen.|Ich habe arbeiten ___.|müssen
B2|Relativsatz mit was|Was kann sich auf alles, etwas, nichts oder einen ganzen Satz beziehen.|Alles, was er sagt, stimmt.|Alles, ___ er sagt, stimmt.|was
B2|Nominale Präpositionen|Trotz und während stehen standardsprachlich häufig mit Genitiv.|Trotz des Regens gingen wir hinaus.|Trotz ___ Regens gingen wir hinaus.|des
C1|Modalverben als Vermutung|Modalverben können den Grad der Gewissheit markieren. Muss signalisiert eine starke Schlussfolgerung.|Er muss schon zu Hause sein.|Er ___ schon zu Hause sein. (starke Schlussfolgerung)|muss
C1|Subjektlose Passive|Auch intransitive Tätigkeitsverben können ein unpersönliches Passiv bilden.|Heute wird getanzt.|Heute ___ getanzt.|wird
C1|Passiversatzformen|Sich lassen plus Infinitiv kann eine Möglichkeit ausdrücken.|Das Problem lässt sich lösen.|Das Problem lässt sich ___.|lösen
C1|Erweiterte Attribute|Ergänzungen vor einem Partizip verdichten Informationen in einer Nominalgruppe.|Die von ihr verfasste Studie erschien gestern.|Die von ihr verfasst___ Studie erschien gestern.|e
C1|Konditionale ohne wenn|Ein Verb an erster Stelle kann eine Bedingung einleiten.|Hätte ich Zeit, würde ich kommen.|___ ich Zeit, würde ich kommen.|Hätte
C1|Konzessive Alternativen|Auch wenn und selbst wenn markieren eine Einräumung.|Selbst wenn es regnet, gehen wir.|Selbst ___ es regnet, gehen wir.|wenn
C1|Infinitiv im Perfekt|Um eine frühere Handlung auszudrücken, stehen Partizip II und haben oder sein.|Er behauptet, gegangen zu sein.|Er behauptet, gegangen zu ___.|sein
C1|Konjunktiv in der Berichterstattung|In formeller indirekter Rede wird häufig Konjunktiv I verwendet.|Die Sprecherin erklärt, man habe geprüft.|Die Sprecherin erklärt, man ___ geprüft.|habe
C1|Nominalstil und Verbalstil|Nominalisierungen verdichten Aussagen. Verbalstil macht Handlungen oft leichter lesbar.|Wegen der Verzögerung entfällt der Termin.|Wegen ___ Verzögerung entfällt der Termin.|der
C1|Funktionsverbgefüge|Feste Verbindungen aus Nomen und Verb bilden häufig formelle Ausdrücke.|Sie stellt einen Antrag.|Sie stellt einen ___.|Antrag
C1|Präpositionale Relativanschlüsse|Woran, womit und worauf können sich auf Sachen oder Sachverhalte beziehen.|Das ist das Ziel, worauf wir hinarbeiten.|Das ist das Ziel, ___ wir hinarbeiten.|worauf
C1|Konsekutive Infinitive|Ohne zu und anstatt zu verbinden Handlungen mit einem fehlenden oder ersetzten Begleitumstand.|Er ging, ohne sich zu verabschieden.|Er ging, ___ sich zu verabschieden.|ohne
C2|Modalitätsdistanz|Konjunktiv II kann Distanz, Irrealität oder vorsichtige Bewertung ausdrücken. Der Kontext entscheidet.|Das wäre eine mögliche Erklärung.|Das ___ eine mögliche Erklärung.|wäre
C2|Doppelter Infinitiv im Nebensatz|Bei bestimmten Verbgruppen steht das finite Hilfsverb vor dem Ersatzinfinitiv.|Ich weiß, dass er hat gehen müssen.|Ich weiß, dass er ___ gehen müssen.|hat
C2|Partizipiale Verdichtung|Partizipialgruppen können Nebensätze ersetzen. Ihr Bezug muss eindeutig bleiben.|Von den Ergebnissen überrascht, schwieg sie.|Von den Ergebnissen ___, schwieg sie.|überrascht
C2|Konzessive Modalpartikeln|Partikeln wie doch, eben und wohl verändern je nach Kontext die Gesprächshaltung.|Das ist wohl eine Ausnahme.|Das ist ___ eine Ausnahme. (vermutlich)|wohl
C2|Informationsstruktur|Vorfeld und Betonung lenken den Fokus. Unterschiedliche Satzglieder können im Vorfeld stehen.|Den Bericht hat sie gestern gelesen.|Den Bericht ___ sie gestern gelesen.|hat
C2|Stil und Register|Formelle Texte verwenden häufig präzise Nominalgruppen und differenzierte Verknüpfungen.|Hinsichtlich der Kosten besteht Klärungsbedarf.|Hinsichtlich ___ Kosten besteht Klärungsbedarf.|der
C2|Ellipsen|Auslassungen sind möglich, wenn fehlende Bestandteile aus dem Kontext eindeutig ergänzt werden können.|Er fährt nach Bonn, sie nach Köln.|Er fährt nach Bonn, sie ___ Köln.|nach
C2|Restriktive Relativsätze|Restriktive Relativsätze grenzen die Referenz ein. Die Zeichensetzung bleibt im Deutschen durch Kommas markiert.|Die Daten, die fehlen, werden ergänzt.|Die Daten, ___ fehlen, werden ergänzt.|die
C2|Komplexe Bedingungen|Verberstsätze und vorausgesetzt, dass können Bedingungen unterschiedlicher Sicherheit ausdrücken.|Vorausgesetzt, dass alles klappt, starten wir.|Vorausgesetzt, ___ alles klappt, starten wir.|dass
C2|Stilistische Verknüpfung|Indem beschreibt häufig ein Mittel. Dadurch, dass kann denselben Zusammenhang ausdrücken.|Sie lernte, indem sie täglich las.|Sie lernte, ___ sie täglich las.|indem`;
const chapters=lessons.split('\n').map((line,i)=>{let [level,title,rule,example,gap,answer]=line.split('|');return {id:'gram:'+i,level,title,rule,example,gap,answer}});
function matrices(){
 const out=[];
 const cols=['Kasus','Maskulin','Feminin','Neutrum','Plural'];
 for(const [key,title,desc] of [['bestimmt','Bestimmter Artikel','der, die, das'],['unbestimmt','Unbestimmter Artikel','ein, eine · kein Plural'],['kein','Kein','Verneinung und Endungen']]){
  out.push({id:key,title,level:'A1',desc,cols,rows:cases.map((c,i)=>[c,...articles[key][i]])});
 }
 out.push({id:'personal',title:'Personalpronomen',level:'A1',desc:'Alle vier Fälle',cols:['Kasus',...persons],rows:cases.map((c,i)=>[c,...personal[i]])});
 for(const [key,title,level] of [['schwach','Adjektive nach bestimmten Artikeln','A2'],['gemischt','Adjektive nach ein-Wörtern','A2'],['stark','Adjektive ohne Artikel','B1']]){
  out.push({id:key,title,level,desc:'Endungen an klein-',cols,rows:cases.map((c,i)=>[c,...endings[key][i].map(e=>'klein'+e)])});
 }
 for(const [verb,forms] of Object.entries(verbRows))out.push({id:'verb:'+verb,title:'Präsens · '+verb,level:'A1',desc:'Konjugation im Präsens',cols:['Person','Form'],rows:persons.map((p,i)=>[p,forms[i]])});
 const preps=[
 ['Dativ','aus, außer, bei, mit, nach, seit, von, zu','mit dem Zug'],
 ['Akkusativ','durch, für, gegen, ohne, um','für den Kurs'],
 ['Wechselpräpositionen','an, auf, hinter, in, neben, über, unter, vor, zwischen','in der Stadt / in die Stadt'],
 ['Genitiv','trotz, während, wegen, statt, innerhalb, außerhalb','wegen des Wetters']
 ];
 out.push({id:'prep',title:'Präpositionen und Kasus',level:'A2',desc:'Rektion und Beispiele',cols:['Kasus','Präpositionen','Beispiel'],rows:preps});
 // Declension tables use the same case order throughout.
 const rel=[['der','die','das','die'],['den','die','das','die'],['dem','der','dem','denen'],['dessen','deren','dessen','deren']];
 out.push({id:'relative',title:'Relativpronomen',level:'B1',desc:'Bezug und Kasus',cols,rows:cases.map((c,i)=>[c,...rel[i]])});
 const demonstrative=[['dieser','diese','dieses','diese'],['diesen','diese','dieses','diese'],['diesem','dieser','diesem','diesen'],['dieses','dieser','dieses','dieser']];
 out.push({id:'dieser',title:'Demonstrativartikel dieser',level:'A2',desc:'Deklination',cols,rows:cases.map((c,i)=>[c,...demonstrative[i]])});
 const possessive={mein:'mein',dein:'dein',sein:'sein',ihr:'ihr',unser:'unser',euer:'eur',Ihr:'Ihr'};
 const suffix=[['','e','','e'],['en','e','','e'],['em','er','em','en'],['es','er','es','er']];
 for(const [name,stem] of Object.entries(possessive)){
  out.push({id:'poss:'+name,title:'Possessivartikel · '+name,level:'A2',desc:'Alle Fälle und Genera',cols,rows:cases.map((c,i)=>[c,...suffix[i].map((e,j)=>name==='euer'&&e===''?'euer':stem+e)])});
 }
 out.push({id:'reflexive',title:'Reflexivpronomen',level:'A2',desc:'Akkusativ und Dativ',cols:['Kasus',...persons],rows:[['Akkusativ','mich','dich','sich','uns','euch','sich'],['Dativ','mir','dir','sich','uns','euch','sich']]});
 // Full representative paradigms. Perfect forms use the intransitive sense of fahren.
 const paradigms={
  lernen:['lerne|lernst|lernt|lernen|lernt|lernen','lernte|lerntest|lernte|lernten|lerntet|lernten','gelernt','haben','lerne|lernest|lerne|lernen|lernet|lernen','lernte|lerntest|lernte|lernten|lerntet|lernten'],
  arbeiten:['arbeite|arbeitest|arbeitet|arbeiten|arbeitet|arbeiten','arbeitete|arbeitetest|arbeitete|arbeiteten|arbeitetet|arbeiteten','gearbeitet','haben','arbeite|arbeitest|arbeite|arbeiten|arbeitet|arbeiten','arbeitete|arbeitetest|arbeitete|arbeiteten|arbeitetet|arbeiteten'],
  gehen:['gehe|gehst|geht|gehen|geht|gehen','ging|gingst|ging|gingen|gingt|gingen','gegangen','sein','gehe|gehest|gehe|gehen|gehet|gehen','ginge|gingest|ginge|gingen|ginget|gingen'],
  fahren:['fahre|fährst|fährt|fahren|fahrt|fahren','fuhr|fuhrst|fuhr|fuhren|fuhrt|fuhren','gefahren','sein','fahre|fahrest|fahre|fahren|fahret|fahren','führe|führest|führe|führen|führet|führen'],
  schreiben:['schreibe|schreibst|schreibt|schreiben|schreibt|schreiben','schrieb|schriebst|schrieb|schrieben|schriebt|schrieben','geschrieben','haben','schreibe|schreibest|schreibe|schreiben|schreibet|schreiben','schriebe|schriebest|schriebe|schrieben|schriebet|schrieben'],
  sein:['bin|bist|ist|sind|seid|sind','war|warst|war|waren|wart|waren','gewesen','sein','sei|seiest|sei|seien|seiet|seien','wäre|wärest|wäre|wären|wäret|wären'],
  haben:['habe|hast|hat|haben|habt|haben','hatte|hattest|hatte|hatten|hattet|hatten','gehabt','haben','habe|habest|habe|haben|habet|haben','hätte|hättest|hätte|hätten|hättet|hätten'],
  werden:['werde|wirst|wird|werden|werdet|werden','wurde|wurdest|wurde|wurden|wurdet|wurden','geworden','sein','werde|werdest|werde|werden|werdet|werden','würde|würdest|würde|würden|würdet|würden']
 };
 const aux={
  haben:['habe|hast|hat|haben|habt|haben','hatte|hattest|hatte|hatten|hattet|hatten'],
  sein:['bin|bist|ist|sind|seid|sind','war|warst|war|waren|wart|waren'],
  werden:['werde|wirst|wird|werden|werdet|werden']
 };
 for(const [verb,[pres,past,part,a,k1,k2]] of Object.entries(paradigms)){
  let split=x=>x.split('|'),have=split(aux[a][0]),had=split(aux[a][1]),fut=split(aux.werden[0]);
  let forms=[split(pres),split(past),have.map(x=>x+' '+part),had.map(x=>x+' '+part),
   fut.map(x=>x+' '+verb),fut.map(x=>x+' '+part+' '+a),split(k1),split(k2)];
  let names=['Präsens','Präteritum','Perfekt','Plusquamperfekt','Futur I','Futur II','Konjunktiv I','Konjunktiv II'];
  out.push({id:'tenses:'+verb,title:'Zeitformen und Modi · '+verb,level:'B1',desc:'Indikativ und Konjunktiv in allen Personen',cols:['Person',...names],rows:persons.map((p,i)=>[p,...forms.map(f=>f[i])])});
 }
 return out;
}
const tables=matrices();
function render(ctx){
 const {body,el,add,btn,card,note,row,state,save,event,quiz,levelSelect,go}=ctx;
 const open=(title,content)=>{
  let d=el('dialog','','grammar-dialog');let close=btn('Schließen',()=>d.close());add(d,row(el('h2',title),close),content);
  d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
 };
 function tableView(t){
  let wrap=el('div','','table-scroll'),table=el('table'),head=el('thead'),hr=el('tr');
  t.cols.forEach(c=>hr.append(el('th',c)));head.append(hr);let tb=el('tbody');
  t.rows.forEach(r=>{let tr=el('tr');r.forEach(v=>tr.append(el('td',v)));tb.append(tr)});add(table,head,tb);wrap.append(table);
  return wrap;
 }
 function tableQuestions(t){
  // Practice actual table cells, with stable IDs for the mistake and progress history.
  if(t.id==='prep')return chapters.filter(x=>['A1','B1','B2'].includes(x.level)&&/Präpositionen|Genitiv|Wechselpräpositionen/.test(x.title)).map(toQ);
  return t.rows.flatMap((r,i)=>r.slice(1).map((v,j)=>({skill:'Grammatik',id:'table:'+t.id+':'+i+':'+j,prompt:t.title+' · '+r[0]+' · '+t.cols[j+1]+'\nErgänze die Form'+(t.id.startsWith('verb:')?'':' aus der Tabelle')+'.',answer:v,hint:v})).filter(q=>q.answer!=='—'));
 }
 const toQ=g=>({skill:'Grammatik',id:g.id,prompt:g.gap,answer:g.answer,hint:g.rule});
 function session(items,title){
  if(!items.length)return;
  let d=el('dialog','','grammar-dialog'),i=0,score=0;
  function draw(){
   d.replaceChildren();let top=row(el('span',title+' · '+Math.min(i+1,items.length)+' / '+items.length,'eyebrow'),btn('Beenden',()=>d.close()));d.append(top);
   if(i>=items.length){d.append(card(el('h2','Sitzung beendet'),note(score+' von '+items.length+' richtig.')));return}
   let q=items[i],answer=el('input');answer.placeholder='Deine Antwort';answer.autocomplete='off';
   let feedback=note(''),next=btn('Weiter',()=>{i++;draw()},'primary');next.hidden=true;
   let check=btn('Prüfen',()=>{if(!answer.value.trim())return;let normalize=x=>x.trim().toLowerCase().replace(/ß/g,'ss');let ok=normalize(answer.value)===normalize(q.answer);if(ok)score++;event('Grammatik',q.id,ok,q.answer);feedback.textContent=(ok?'✓ Richtig. ':'Lösung: '+q.answer+' · ')+q.hint;answer.disabled=check.disabled=true;next.hidden=false},'primary');
   answer.onkeydown=e=>{if(e.key==='Enter'){if(next.hidden)check.click();else next.click()}};
   add(d,card(el('p',q.prompt,'st-output'),answer,row(check,next),feedback,ctx.aiButton('Grammar practice',q.prompt+' · Rule: '+q.hint)));
  }
  d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);draw();d.showModal();
 }
 function shuffled(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 function flashcards(items,title){
  ctx.reviewDeck(items.map(q=>({...q,front:q.prompt,back:q.answer,extra:q.hint,english:q.id.startsWith('gram:')?StudioReview.english[Number(q.id.slice(5))]:title})),title);
 }
 add(body,el('h1','Grammatikstudio'),note('Regeln, Tabellen und Übungen von A1 bis C2. Wähle eine Karte zum Öffnen.'),row(levelSelect(),btn('Grammatik-Karteikarten',()=>flashcards(lessonsFor().map(toQ),'Grammatik'),'primary')));
 function lessonsFor(){return chapters.filter(g=>g.level===state.level)}
 let all=el('input');all.type='checkbox';let allLabel=el('label',' Alle Niveaus anzeigen');allLabel.prepend(all);let search=el('input');search.type='search';search.placeholder='Thema suchen, z. B. Dativ';let list=el('div','','grammar-grid');
 function draw(){
  list.replaceChildren();let q=search.value.toLowerCase();
  [...tables.filter(t=>all.checked||t.level===state.level).map(t=>({t,table:true})),...(all.checked?chapters:lessonsFor()).map(t=>({t,table:false}))].filter(({t})=>(t.title+' '+(t.desc||t.rule)).toLowerCase().includes(q)).forEach(({t,table})=>{
   let action=()=>{
    if(table){
     let qs=tableQuestions(t);
     open(t.title,add(el('div','','grammar-content'),note(t.desc),(ctx.interactiveTable?ctx.interactiveTable(t):tableView(t)),row(btn('Tabelle üben',()=>session(shuffled(qs).slice(0,20),t.title),'primary'),btn('Karteikarten',()=>flashcards(qs,t.title)),ctx.aiButton('Grammar table',t.title+' · '+t.desc)),ctx.atlasLinks?.('paradigm:'+t.id)));
    }else{
     const related=StudioKnowledge.topicIdsForQuestion(toQ(t)).slice(0,2).map(id=>StudioKnowledge.topics.find(x=>x.id===id)).filter(Boolean);
     const unit=StudioCourse.units.find(u=>u.grammar.includes(Number(t.id.slice(5))));
     open(t.title,add(el('div','','grammar-content'),note('English · '+(StudioReview.english[Number(t.id.slice(5))]||t.title)),el('p',StudioReview.explanations[Number(t.id.slice(5))]||'','translation'),el('p',t.rule),(ctx.sentenceText?ctx.sentenceText(t.example,'st-output'):el('p',t.example,'st-output')),ctx.grammarVisual?.(t),row(btn('Übung starten',()=>session([toQ(t)],t.title),'primary'),btn('Karteikarte',()=>flashcards([toQ(t)],t.title)),btn(state.saved['grammar:'+t.id]?'Bookmarked':'Bookmark rule',()=>{state.saved['grammar:'+t.id]=true;save()}),ctx.aiButton('Grammar lesson',t.title+' · '+t.rule+' · '+t.example)),ctx.atlasLinks?.(t.id),related.length?row(...related.map(topic=>btn('Related topic: '+topic.title,()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());ctx.topicDetail(topic)}))):null,unit?btn('Study in context: '+unit.title,()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());state.level=unit.level;save();ctx.openUnit(unit)},'primary'):null));
    }
   };
   let b=btn('',action,'grammar-tile '+(table?'table-tile':'rule-tile')+' level-'+t.level.toLowerCase());add(b,el('span',(table?'Table':'Rule')+' · '+t.level,'eyebrow'),el('strong',t.title),note(t.desc||t.rule));list.append(b);
  });
 }
 search.oninput=draw;all.onchange=draw;add(body,search,allLabel,list);draw();
}
function tableQuestion(id){
 let m=/^table:(.+):(\d+):(\d+)$/.exec(id);if(!m)return null;
 let t=tables.find(x=>x.id===m[1]),r=t?.rows[+m[2]],j=+m[3];if(!r||!t.cols[j+1])return null;
 let v=r[j+1];return {skill:'Grammatik',id,prompt:t.title+' · '+r[0]+' · '+t.cols[j+1]+'\nErgänze die Form.',answer:v,hint:v};
}
root.GrammarStudio={render,chapters,tables,tableQuestion};
})(globalThis);
