/* Original A1–C2 curriculum extensions. Each lesson is linked to a knowledge domain. */
(function(root){
'use strict';
const data=`A1|sentences|Berufe ohne Artikel|Professions after sein|Names of professions after sein commonly omit the article.|Sie ist Ärztin.|Sie ___ Ärztin. (sein)|ist
A1|articles|Genus und Nomen|Noun gender|Learn each noun with its article; -ung nouns are usually feminine.|Die Wohnung ist frei.|___ Wohnung ist frei.|Die
A1|sentences|Konjunktionen und, oder, aber|Coordinating conjunctions|Und, oder and aber connect main clauses without changing the usual verb-second order.|Ich lese, aber er arbeitet.|Ich lese, aber er ___. (arbeiten)|arbeitet
A1|pronouns|Höfliche Anrede|Formal address|Sie as a formal form of address uses the third-person plural verb form and capital S.|Wie heißen Sie?|Wie ___ Sie? (heißen)|heißen
A1|verbs|Verben mit Stammwechsel|Stem-changing verbs|Several strong verbs change their vowel in second and third person singular.|Du liest ein Buch.|Du ___ ein Buch. (lesen)|liest
A1|prepositions|Wochentage mit am|Days of the week|Use am before weekdays and certain times of day.|Am Montag arbeite ich.|___ Montag arbeite ich.|Am
A1|adjectives|Prädikative Adjektive|Predicate adjectives|An adjective after sein, werden or bleiben normally has no declension ending.|Das Zimmer ist klein.|Das Zimmer ist ___. (klein)|klein
A1|negation|Kein im Plural|Negating plural nouns|Use keine to negate an indefinite plural noun in nominative or accusative.|Ich habe keine Geschwister.|Ich habe ___ Geschwister. (Verneinung)|keine
A2|verbs|Partizip II auf -ieren|Verbs ending in -ieren|Verbs in -ieren usually have a participle ending in -t without ge-.|Wir haben studiert.|Wir haben ___. (studieren)|studiert
A2|sentences|Deshalb und deswegen|Consequence connectors|Deshalb can fill the first position of a main clause; the finite verb follows.|Ich bin müde. Deshalb bleibe ich zu Hause.|Ich bin müde. Deshalb ___ ich zu Hause. (bleiben)|bleibe
A2|prepositions|Akkusativpräpositionen|Accusative prepositions|Durch, für, gegen, ohne and um normally require accusative.|Wir gehen durch den Park.|Wir gehen durch ___ Park.|den
A2|pronouns|Indefinitpronomen man|Impersonal man|Man refers to people generally and takes third-person singular verb agreement.|Hier darf man nicht parken.|Hier ___ man nicht parken. (dürfen)|darf
A2|articles|Dativ Plural mit -n|Dative plural|Most plural nouns take an additional -n in the dative if their plural does not already end in -n or -s.|Ich fahre mit den Kindern.|Ich fahre mit den ___. (Kinder)|Kindern
A2|adjectives|Vergleich mit wie|Equality comparisons|Use so … wie for equality; als with the comparative.|Er ist so groß wie sein Bruder.|Er ist so groß ___ sein Bruder.|wie
A2|sentences|Satzklammer im Perfekt|Verb bracket in perfect tense|The finite auxiliary occupies position two; the participle is at the end of the main clause.|Heute habe ich viel gelernt.|Heute ___ ich viel gelernt.|habe
A2|verbs|Modalverb im Präteritum|Past forms of modals|Modal verbs often use simple past in everyday accounts.|Ich musste gestern arbeiten.|Ich ___ gestern arbeiten. (müssen, Präteritum)|musste
B1|pronouns|Demonstrativpronomen der|Demonstrative pronouns|Demonstrative pronouns can stand alone and often emphasize a previously mentioned person or thing.|Der hier ist meiner.|___ hier ist meiner. (maskulin)|Der
B1|sentences|Während als Gegensatz|Contrasting clauses with während|Während can mark contrast, not only simultaneous time.|Während sie liest, hört er Musik.|___ sie liest, hört er Musik. (Gegensatz)|Während
B1|prepositions|Präpositionalobjekt mit Person|Prepositional pronouns for people|For a person use the preposition with a personal pronoun, not da(r)- compounds.|Ich warte auf ihn.|Ich warte auf ___. (er)|ihn
B1|verbs|Starke Verben im Präteritum|Strong verbs in narrative past|Strong verbs often change their stem vowel in the simple past.|Sie schrieb einen Brief.|Sie ___ einen Brief. (schreiben, Präteritum)|schrieb
B1|sentences|Infinitiv ohne zu nach lassen|Bare infinitives after lassen|Lassen is followed by a bare infinitive in constructions expressing permission or causation.|Sie lässt das Kind spielen.|Sie lässt das Kind ___. (spielen)|spielen
B1|articles|Genitiv bei Eigennamen|Genitive of names|Many personal names mark possession with -s, without an apostrophe unless the name ends in a sibilant.|Das ist Lenas Tasche.|Das ist ___ Tasche. (Lena)|Lenas
B1|subjunctive|Höfliche Bitten|Polite requests|Konjunktiv II can make a request sound less direct.|Könnten Sie mir helfen?|___ Sie mir helfen? (können, höflich)|Könnten
B1|style|Kommas bei Relativsätzen|Relative-clause punctuation|Relative clauses are separated from the main clause by commas.|Das Buch, das ich lese, ist spannend.|Das Buch___ das ich lese, ist spannend.|,
B2|passive|Vorgang und Zustand|Process versus state passive|Werden describes an action or process; sein describes the resulting state.|Die Tür wird gerade geöffnet.|Die Tür ___ gerade geöffnet. (Vorgang)|wird
B2|sentences|Daraus folgt, dass|Introducing a conclusion|Daraus folgt can introduce an inferred conclusion through a dass clause.|Daraus folgt, dass wir handeln müssen.|Daraus folgt, ___ wir handeln müssen.|dass
B2|adjectives|Substantivierte Adjektive|Nominalized adjectives|After etwas, nichts and viel, nominalized adjectives are capitalized and commonly end in -es.|Etwas Neues beginnt.|Etwas ___ beginnt. (neu)|Neues
B2|prepositions|Zwecks und mittels|Formal genitive prepositions|Mittels can introduce the means used and normally takes the genitive.|Mittels eines Tests prüfen wir das.|Mittels ___ Tests prüfen wir das.|eines
B2|subjunctive|Konjunktiv I im Perfekt|Reported completed actions|Reported earlier actions use the subjunctive of haben or sein plus the past participle.|Er sagte, er habe gewonnen.|Er sagte, er ___ gewonnen.|habe
B2|style|Nominale Kausalität|Nominal cause expressions|Wegen introduces a nominal reason and is commonly used with the genitive in formal writing.|Wegen des Streiks fällt der Zug aus.|Wegen ___ Streiks fällt der Zug aus.|des
B2|verbs|Verben mit doppeltem Präfix|Separable versus inseparable prefixes|Some prefixes are separable or inseparable depending on stress and meaning, e.g. umfahren.|Er fährt das Hindernis um. (umstoßen)|Er fährt das Hindernis ___.|um
B2|sentences|Nicht nur, sondern auch|Paired conjunctions|Nicht nur … sondern auch joins two coordinated, typically parallel elements.|Sie spricht nicht nur Deutsch, sondern auch Englisch.|Sie spricht nicht nur Deutsch, ___ auch Englisch.|sondern
C1|style|Fokuspartikeln|Focus particles|Sogar emphasizes an unexpected item; nur restricts the focus.|Sogar die Expertin war überrascht.|___ die Expertin war überrascht. (selbst)|Sogar
C1|prepositions|Infolge und aufgrund|Formal reasons|Aufgrund and infolge introduce nominal reasons and usually take genitive.|Aufgrund der Ergebnisse ändern wir den Plan.|Aufgrund ___ Ergebnisse ändern wir den Plan.|der
C1|sentences|Weder noch|Negative coordination|Weder … noch coordinates two negated alternatives without an additional nicht.|Er hat weder Zeit noch Geld.|Er hat weder Zeit ___ Geld.|noch
C1|verbs|Subjektive Modalität mit dürfte|Tentative inference|Dürfte often expresses a qualified assumption rather than legal permission.|Das dürfte stimmen.|Das ___ stimmen. (dürfen, Konjunktiv II)|dürfte
C1|subjunctive|Konjunktiv II mit Modalverb|Past counterfactual with modal|With a modal in past counterfactuals, use hätte and a double infinitive.|Wir hätten früher gehen können.|Wir ___ früher gehen können. (Konjunktiv II Vergangenheit)|hätten
C1|passive|Passiv mit bekommen|Recipient passive|Bekommen plus participle turns the recipient of a dative object into the subject.|Sie bekommt das Ergebnis erklärt.|Sie bekommt das Ergebnis ___. (erklären)|erklärt
C1|style|Funktionsverbgefüge zur Verfügung|Formal collocations|Zur Verfügung stehen means to be available; zur Verfügung stellen means to make available.|Die Daten stehen zur Verfügung.|Die Daten stehen zur ___.|Verfügung
C1|articles|Indefinitpronomen jeder|Each and every|Jeder is declined like der-words and agrees with gender and case.|Mit jedem Schritt wächst die Erfahrung.|Mit ___ Schritt wächst die Erfahrung. (jeder)|jedem
C2|sentences|Vorweggenommene Objekte|Correlates and clause objects|Da(r)- compounds can anticipate a following dass clause or infinitive group.|Es kommt darauf an, dass wir pünktlich sind.|Es kommt ___ an, dass wir pünktlich sind.|darauf
C2|style|Adversative Verknüpfungen|Adversative connectors|Hingegen contrasts two propositions; it occupies a normal sentence field.|Er stimmt zu; sie hingegen lehnt ab.|Er stimmt zu; sie ___ lehnt ab. (Gegensatz)|hingegen
C2|pronouns|Korrelat es|Anticipatory es|Es can anticipate a subject clause, especially when that clause comes later.|Es freut mich, dass du kommst.|___ freut mich, dass du kommst.|Es
C2|subjunctive|Konzessiver Verb-Erst-Satz|Concessive verb-first clause|Mag … can introduce a concession followed by a counterpoint.|Mag er recht haben, wir bleiben vorsichtig.|___ er recht haben, wir bleiben vorsichtig.|Mag
C2|style|Komma bei Infinitivgruppen|Infinitive punctuation|A comma is mandatory with infinitive groups introduced by um, ohne or statt.|Sie arbeitet, um das Ziel zu erreichen.|Sie arbeitet___ um das Ziel zu erreichen.|,
C2|prepositions|Nachgestellte Präposition zufolge|Postposition zufolge|Zufolge after a noun normally takes dative; it attributes information to a source.|Dem Bericht zufolge sinken die Kosten.|___ Bericht zufolge sinken die Kosten.|Dem
C2|adjectives|Komplexe Nominalgruppen|Complex nominal modifiers|An expanded modifier still follows the adjective endings determined by the noun group.|Die unter hohem Druck entstandenen Schäden.|Die unter hohem Druck entstanden___ Schäden.|en
C2|style|Konnte und hätte können|Distinguishing factual and counterfactual past|Konnte states past ability; hätte können marks an unrealized possibility.|Sie hätte teilnehmen können, war aber verhindert.|Sie ___ teilnehmen können, war aber verhindert.|hätte`;
const chapters=data.split('\n').map((line,i)=>{const [level,topic,title,english,explanation,example,gap,answer]=line.split('|');return {id:'gram:'+(120+i),level,topic,title,english,explanation,rule:explanation,example,gap,answer}});
if(typeof module!=='undefined'&&module.exports)module.exports=chapters;else{
 root.GrammarStudio.chapters.push(...chapters);
 chapters.forEach(g=>{const i=Number(g.id.slice(5));root.StudioReview.english[i]=g.english;root.StudioReview.explanations[i]=g.explanation;});
}
})(globalThis);
