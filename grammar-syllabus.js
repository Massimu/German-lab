/* Original teaching syllabus. Level placement is a suggested learning order.
   Each topic has a stable ID, an example and a checked retrieval prompt.
   The map is a curriculum inventory, not an official CEFR grammar checklist. */
(function(root){
'use strict';
const data=`
@A1
gender|Nouns|Noun gender|Learn nouns with their article. Endings can help, but gender is not always predictable.|Das Fenster ist offen.|___ Fenster ist offen. (neuter definite article)|Das|def
plural|Nouns|Plural patterns|German plurals vary by noun. Learn the plural alongside the singular and article.|Der Apfel – die Äpfel.|Der Apfel – die ___. (plural)|Äpfel|def
nom|Cases|Nominative subjects|The subject normally takes nominative. Identify who or what performs the action.|Der Lehrer spricht.|___ Lehrer spricht. (masculine definite)|Der|def
acc|Cases|Accusative objects|Many transitive verbs take an accusative object. Masculine der changes to den.|Ich sehe den Lehrer.|Ich sehe ___ Lehrer. (definite)|den|def
articles|Cases|Definite article forms|Definite articles vary by gender, number and case. In the nominative use der, die, das, die.|Die Kinder spielen.|___ Kinder spielen. (plural definite)|Die|def
indef|Cases|Indefinite articles|Ein and eine introduce a non-specific singular noun. There is no plural of ein.|Ein Kind spielt.|Ich sehe ___ Hund. (indefinite masculine)|einen|ein
neg|Meaning|Nicht and kein|Kein negates a noun phrase with an indefinite or zero article. Nicht can negate a statement or constituent.|Ich habe kein Auto.|Ich habe ___ Auto. (negate the noun)|kein|kein
pron|Pronouns|Personal pronouns|Personal pronouns change with role. Ich is nominative; mich is accusative and mir is dative.|Er sieht mich.|Er sieht ___. (I as object)|mich|personal
present|Verbs|Regular present tense|For lernen, remove -en and add -e, -st, -t, -en, -t, -en. Some verbs have spelling adjustments.|Du lernst Deutsch.|Du ___ Deutsch. (lernen)|lernst|verb-lernen
stem|Verbs|Stem-changing present verbs|Some strong verbs change the stem vowel in du and er/sie/es forms.|Er liest ein Buch.|Du ___ ein Buch. (lesen)|liest|verb-lesen
sein|Verbs|Sein and haben|Sein and haben have irregular present forms. Learn the full paradigms for everyday statements.|Wir sind zu Hause.|Wir ___ zu Hause. (sein)|sind|verb-sein
modal|Verbs|Modal verbs|A finite modal verb often takes an infinitive at the end of the main clause.|Ich kann heute kommen.|Ich kann heute ___. (kommen)|kommen|verb-können
v2|Word order|Main-clause verb position|The finite verb occupies the second position in a statement. A multiword phrase can occupy the first position.|Heute lerne ich Deutsch.|Heute ___ ich Deutsch. (lernen)|lerne|v2
question|Word order|Yes/no and W-questions|A yes/no question commonly starts with the finite verb. A W-question starts with the question word, then the verb.|Wo wohnst du?|Wo ___ du? (wohnen)|wohnst|questions
separate|Verbs|Separable verbs|In a main clause a separable prefix often moves to the end of the sentence.|Ich stehe um sieben Uhr auf.|Ich stehe um sieben Uhr ___. (aufstehen)|auf|bracket
poss|Pronouns|Possessive determiners|Possessive stems identify the possessor and take endings according to the noun phrase.|Das ist meine Tasche.|Das ist ___ Tasche. (my, feminine nominative)|meine|poss-mein
prep|Cases|Mit and für|Mit takes dative and für takes accusative. Learn the case with each preposition.|Ich fahre mit dem Bus.|Das Geschenk ist für ___ Vater. (definite)|den|prep-dat
perfect|Verbs|Conversational perfect|The perfect uses haben or sein plus a past participle. Learn the auxiliary with the verb.|Ich habe Deutsch gelernt.|Ich ___ Deutsch gelernt. (auxiliary)|habe|bracket
motion|Verbs|Perfect with sein|Many verbs of directed movement or change of state use sein in the perfect. Learn exceptions with each verb.|Wir sind nach Hause gegangen.|Wir ___ nach Hause gegangen. (auxiliary)|sind|verb-gehen
location|Cases|Location with in|With two-way prepositions, a location generally takes dative. A destination can take accusative.|Ich bin in der Küche.|Ich bin in ___ Küche. (definite)|der|two-way
time|Meaning|Time expressions|Use am with weekdays and many parts of the day, um with clock times, and im with months.|Der Kurs beginnt um neun Uhr.|Der Kurs beginnt ___ neun Uhr. (clock time)|um|v2
@A2
weak|Adjectives|Adjectives after definite articles|After a definite article, attributive adjectives generally use weak endings -e or -en.|Der kleine Hund schläft.|Ich sehe den klein___ Hund. (ending)|en|adj-weak
mixed|Adjectives|Adjectives after ein-words|After ein-words, the adjective supplies a strong ending where the determiner lacks one.|Ein kleines Kind spielt.|Ein klein___ Kind spielt. (ending)|es|adj-mixed
strong|Adjectives|Adjectives without an article|Without a determiner, attributive adjectives usually carry strong case and gender endings.|Frischer Kaffee ist fertig.|Frisch___ Kaffee ist fertig. (masculine nominative)|er|adj-strong
dative|Cases|Dative objects|Some verbs govern a dative object, including helfen. The case is part of the verb’s pattern.|Ich helfe dem Kind.|Ich helfe ___ Kind. (definite)|dem|objects
pluraldat|Cases|Dative plural nouns|Dative plural often adds -n to a plural noun unless it already ends in -n or -s.|Ich fahre mit den Kindern.|Ich fahre mit den ___. (Kinder)|Kindern|def
direction|Cases|Two-way prepositions: direction|A directed destination with in, auf and other two-way prepositions generally takes accusative.|Ich stelle die Tasche auf den Tisch.|Ich stelle die Tasche auf ___ Tisch. (definite)|den|two-way
past|Verbs|Simple past of sein and haben|War and hatte are common in speech as well as writing. Their forms differ from the present.|Gestern war ich krank.|Gestern ___ ich krank. (sein, past)|war|past
modalpast|Verbs|Past modal verbs|Modal verbs often use the simple past in everyday speech. Musste expresses past obligation.|Ich musste früh gehen.|Ich ___ früh gehen. (müssen, past)|musste|verb-können
prefix|Verbs|Inseparable prefixes|Verbs with prefixes such as be-, ver- and ent- do not separate and normally lack ge- in the participle.|Ich habe die Frage beantwortet.|Ich habe die Frage ___. (beantworten)|beantwortet|bracket
ieren|Verbs|Participles ending in -iert|Verbs ending in -ieren form the participle with -iert and no ge-.|Sie hat studiert.|Sie hat ___. (studieren)|studiert|bracket
reflex|Pronouns|Reflexive pronouns|A reflexive pronoun refers back to the subject. Some patterns use dative when another accusative object is present.|Ich wasche mir die Hände.|Ich wasche ___ die Hände. (reflexive, ich)|mir|objects
weil|Clauses|Reasons with weil|Weil introduces a subordinate clause whose finite verb normally comes last in standard written German.|Ich bleibe, weil es regnet.|Ich bleibe, weil es ___. (regnen)|regnet|subordinate
dass|Clauses|Statements with dass|Dass introduces a content clause. The finite verb normally comes at the end.|Ich weiß, dass er kommt.|Ich weiß, dass er ___. (kommen)|kommt|subordinate
ob|Clauses|Indirect yes/no questions|Use ob to introduce an indirect yes/no question. The finite verb goes to the end.|Ich frage, ob du Zeit hast.|Ich frage, ___ du Zeit hast. (whether)|ob|subordinate
als|Clauses|Als and wenn|Als commonly introduces a single past situation. Wenn is used for repeated events and conditions.|Als ich klein war, spielte ich hier.|___ ich klein war, spielte ich hier. (one past period)|Als|time-clauses
compare|Adjectives|Comparatives and superlatives|Comparatives often add -er and use als for unequal comparisons. Some forms also change the vowel.|Dieses Haus ist größer als das andere.|Dieses Haus ist größer ___ das andere. (unequal)|als|comparison
poss|Pronouns|Possessive endings|Possessive determiners follow the ein-word pattern. Their endings reflect the possessed noun’s case, gender and number.|Ich helfe meinem Bruder.|Ich helfe ___ Bruder. (my, dative masculine)|meinem|poss-mein
inf|Clauses|Infinitive with zu|Many verbs and expressions take a zu-infinitive. With separable verbs, zu comes between prefix and stem.|Ich versuche aufzustehen.|Ich versuche ___. (aufstehen with zu)|aufzustehen|subordinate
preps|Cases|Accusative prepositions|Durch, für, gegen, ohne and um normally govern accusative.|Wir gehen durch den Park.|Wir gehen durch ___ Park. (definite)|den|prep-acc
@B1
gen|Cases|Genitive possession|The genitive can express possession. Masculine and neuter singular nouns often add -s or -es.|Die Tür des Hauses ist offen.|Die Tür ___ Hauses ist offen. (definite genitive)|des|genitive
weaknoun|Nouns|Weak masculine nouns|Many masculine nouns such as Student take -(e)n in all singular cases except nominative.|Ich sehe den Studenten.|Ich sehe den ___. (Student)|Studenten|genitive
relsub|Clauses|Relative subjects|A relative pronoun agrees with its antecedent in gender and number. Its case comes from its role in the relative clause.|Das ist die Frau, die hier arbeitet.|Das ist die Frau, ___ hier arbeitet. (relative subject)|die|relative
relobj|Clauses|Relative objects|For a masculine singular accusative relative object, use den. The finite verb normally closes the clause.|Das ist der Mann, den ich kenne.|Das ist der Mann, ___ ich kenne. (accusative)|den|relative
relprep|Clauses|Relative clauses with prepositions|Keep the preposition required by the verb or meaning before the relative pronoun.|Das ist die Kollegin, mit der ich arbeite.|Das ist die Kollegin, mit ___ ich arbeite.|der|relative-clause
paststrong|Verbs|Strong simple past|Strong verbs change their stem in the simple past. Learn forms such as gehen – ging and sehen – sah.|Er ging nach Hause.|Er ___ nach Hause. (gehen, past)|ging|verb-gehen
pluperf|Verbs|Pluperfect|The pluperfect uses hatte or war plus a participle for an event before another past event.|Sie hatte schon gegessen.|Sie ___ schon gegessen. (past auxiliary)|hatte|past
future|Verbs|Future with werden|Werden plus an infinitive can express future events or assumptions. Present tense often also refers to the future.|Wir werden morgen ankommen.|Wir werden morgen ___. (ankommen)|ankommen|future
passive|Verbs|Process passive|Werden plus a past participle forms the process passive. The active accusative object can become the subject.|Der Brief wird geschrieben.|Der Brief ___ geschrieben. (werden, present)|wird|passive
condition|Clauses|Hypothetical conditions|Wenn plus Konjunktiv II can express an unreal condition. The result can use würde plus infinitive.|Wenn ich Zeit hätte, würde ich kommen.|Wenn ich Zeit ___, würde ich kommen. (hypothetical haben)|hätte|conditional
purpose|Clauses|Purpose clauses|Um … zu expresses purpose with an understood subject; damit introduces a finite clause with its own subject.|Ich lerne, um die Prüfung zu bestehen.|Ich lerne, ___ die Prüfung zu bestehen. (purpose)|um|purpose
concession|Clauses|Obwohl and trotzdem|Obwohl introduces a subordinate clause. Trotzdem can occupy the first position of a main clause.|Obwohl es regnet, gehen wir raus.|Es regnet. Trotzdem ___ wir raus. (gehen)|gehen|concessive
prepverb|Verbs|Verbs with fixed prepositions|Some verbs require a particular preposition and case. Learn sich erinnern an as a complete pattern.|Ich erinnere mich an den Urlaub.|Ich erinnere mich ___ den Urlaub. (fixed preposition)|an|prepositional-verb
da|Pronouns|Da-compounds|Da plus a preposition can refer to things or situations. Insert r before a vowel-initial preposition.|Ich denke daran.|Ich denke ___ . (da + an)|daran|da-wo
indirect|Clauses|Indirect questions|An embedded W-question normally keeps its question word and puts the finite verb at the end.|Ich weiß nicht, wann er kommt.|Ich weiß nicht, wann er ___. (kommen)|kommt|nclause
strongadj|Adjectives|Strong adjective endings|Without a determiner, adjective endings often mark case and gender themselves. Check the full paradigm.|Mit kaltem Wasser geht es besser.|Mit kalt___ Wasser geht es besser. (ending)|em|adj-strong
genname|Cases|Names in the genitive|Names often add -s for possession. Names ending in an s-sound commonly use an apostrophe in writing.|Marias Buch liegt hier.|Das ist ___ Buch. (book belonging to Maria; name)|Marias|genitive
@B2
reported|Verbs|Reported speech with Konjunktiv I|Konjunktiv I can mark reported statements, especially in formal writing. Sei is the third-person singular form of sein.|Er sagt, er sei müde.|Er sagt, er ___ müde. (Konjunktiv I of sein)|sei|reported
replacement|Verbs|Reported speech alternatives|When Konjunktiv I is identical to the indicative, Konjunktiv II can make reported speech clearer.|Sie sagen, sie hätten keine Zeit.|Sie sagen, sie ___ keine Zeit. (reported haben, distinct form)|hätten|reported
irrealis|Verbs|Past counterfactuals|A past unreal condition often uses hätte or wäre plus the past participle.|Wenn ich gewusst hätte, wäre ich gekommen.|Wenn ich gewusst ___, wäre ich gekommen. (auxiliary)|hätte|conditional
future2|Verbs|Future perfect|Futur II uses werden plus a past participle and haben or sein. It can describe completion or a supposition.|Sie wird angekommen sein.|Sie wird angekommen ___. (auxiliary)|sein|future
statepass|Verbs|State passive|Sein plus a participle can describe a resulting state. Werden plus participle describes a process.|Die Tür ist geschlossen.|Die Tür ___ geschlossen. (state, sein)|ist|passive
modalpass|Verbs|Passive with a modal|A modal combines with the passive infinitive werden plus participle. The modal is finite in the main clause.|Der Antrag muss geprüft werden.|Der Antrag muss geprüft ___. (passive infinitive)|werden|passive-modal
double|Verbs|Modal perfect and Ersatzinfinitiv|A modal with another infinitive commonly uses two infinitives in the perfect: hat arbeiten müssen.|Er hat arbeiten müssen.|Er hat arbeiten ___. (modal infinitive)|müssen|complex-order
participle|Adjectives|Participles as modifiers|Present and past participles can function as adjectives and take adjective endings.|Die wartende Frau liest.|Die wartend___ Frau liest. (ending)|e|participle
nominal|Word formation|Nominalization with -ung|Many action nouns ending in -ung are feminine. Check the actual noun and its meaning before forming it.|Die Prüfung dauert eine Stunde.|Die ___ dauert eine Stunde. (prüfen, action noun)|Prüfung|nominal
je|Clauses|Je … desto|A je-clause uses subordinate order. The desto phrase introduces the main clause, followed by the finite verb.|Je mehr du übst, desto besser sprichst du.|Je mehr du übst, desto besser ___ du. (sprechen)|sprichst|correlative
purpose|Clauses|Purpose with damit|Damit introduces a purpose clause with a finite verb. It is useful when the two clauses have different subjects.|Ich schreibe es auf, damit du es liest.|Ich schreibe es auf, ___ du es liest.|damit|purpose
result|Clauses|Consequences with sodass|Sodass introduces a consequence and sends the finite verb to the end of the clause.|Es regnet stark, sodass wir zu Hause bleiben.|Es regnet stark, sodass wir zu Hause ___. (bleiben)|bleiben|concessive
contrast|Clauses|Concession and contrast|Obwohl introduces a subordinate concession. Dennoch can introduce a main clause with verb-second order.|Es regnet. Dennoch gehen wir hinaus.|Es regnet. Dennoch ___ wir hinaus. (gehen)|gehen|concessive
relwas|Clauses|Relative clauses with was|Was can refer to an indefinite antecedent such as etwas or alles, or to a whole preceding clause.|Alles, was ich weiß, steht hier.|Alles, ___ ich weiß, steht hier.|was|relative-was
pronorder|Word order|Two object pronouns|When both objects are personal pronouns, accusative commonly precedes dative in neutral order.|Ich gebe es ihm.|Ich gebe ___ ihm. (it, accusative)|es|pronoun-order
prepgen|Cases|Genitive prepositions|Formal prepositions such as trotz and während often govern genitive. Variation occurs in speech and regional use.|Trotz des Regens gehen wir.|Trotz ___ Regens gehen wir. (definite genitive)|des|preposition-gen
part1|Adjectives|Present participles|The present participle is formed with -end or -nd and often describes an ongoing action when used attributively.|Der lachende Mann winkt.|Der ___ Mann winkt. (lachen, attributive participle)|lachende|participle
nomadj|Word formation|Nominalized adjectives|Adjectives used as nouns are capitalized and retain adjective endings.|Die Reisenden warten.|Die ___ warten. (reisend, plural noun)|Reisenden|nominal-style
pairs|Meaning|Correlative conjunctions|Nicht nur … sondern auch joins two additions. Keep the connected parts parallel.|Sie spricht nicht nur Deutsch, sondern auch Englisch.|Sie spricht nicht nur Deutsch, ___ auch Englisch.|sondern|correlative
indirect|Clauses|Embedded ob questions|An embedded yes/no question uses ob and subordinate word order.|Sie fragt, ob er kommt.|Sie fragt, ob er ___. (kommen)|kommt|nclause
register|Meaning|Formal causal phrases|Formal causal prepositions such as aufgrund and infolge introduce a reason, often with genitive.|Aufgrund des Wetters fällt der Termin aus.|Aufgrund ___ Wetters fällt der Termin aus. (definite genitive)|des|preposition-gen
`;
const advanced=`
@C1
modal|Meaning|Epistemic modals|Müssen can express a strong inference, while dürfte often signals a probable assumption.|Er muss schon zu Hause sein.|Er ___ schon zu Hause sein. (strong inference, müssen)|muss|nominal
soll|Meaning|Reported claims with sollen|Sollen can attribute a claim to another source without endorsing it.|Der Zug soll verspätet sein.|Der Zug ___ verspätet sein. (reported claim, sollen)|soll|reported
subjectless|Verbs|Impersonal passive|An intransitive activity can appear in an impersonal passive. A fronted element replaces initial es.|Heute wird getanzt.|Heute ___ getanzt. (werden, present)|wird|passive-alternatives
bekommen|Verbs|Recipient passive|Bekommen plus a participle can foreground the recipient of an action.|Sie bekommt die Unterlagen geschickt.|Sie bekommt die Unterlagen ___. (schicken, participle)|geschickt|passive-alternatives
seinzu|Verbs|Sein plus zu|Sein plus zu and infinitive can express necessity or possibility depending on context.|Der Antrag ist bis Freitag einzureichen.|Der Antrag ist bis Freitag ___. (einreichen with zu)|einzureichen|passive-alternatives
attribute|Adjectives|Expanded participial attributes|A participle before a noun can carry additional modifiers. Its ending follows adjective declension.|Die gestern veröffentlichten Daten sind wichtig.|Die gestern veröffentlicht___ Daten sind wichtig. (ending)|en|extended-attribute
nominal|Word formation|Verbal and nominal style|Nominalization can condense information. Check whether the participants remain clear when transforming a clause.|Nach der Prüfung der Daten folgt die Auswertung.|Nach der ___ der Daten folgt die Auswertung. (prüfen, noun)|Prüfung|nominal
function|Verbs|Noun–verb combinations|Conventional noun–verb combinations have established partners. In Betracht ziehen means to consider.|Wir ziehen eine Änderung in Betracht.|Wir ziehen eine Änderung in ___. (fixed expression)|Betracht|function-verb
focus|Word order|Information structure|The first position can introduce a topic or contrast. The finite verb remains second in a declarative main clause.|Den Bericht lesen wir morgen.|Den Bericht ___ wir morgen. (lesen)|lesen|focus
particles|Meaning|Modal particles|Doch can remind the listener of shared information or challenge an assumption. Its effect depends on context and intonation.|Das weißt du doch.|Das weißt du ___. (particle reminding the listener)|doch|modal-particles
correlates|Pronouns|Da and wo compounds|Da-compounds refer to things or situations with a preposition. Wo-compounds introduce corresponding questions.|Woran denkst du? Ich denke daran.|Ich denke ___. (da + an)|daran|da-wo
control|Clauses|Infinitive subject reference|The understood subject of an infinitive depends on the governing construction. Bitten often points to the object as the actor.|Ich bitte ihn, die Tür zu schließen.|Ich bitte ihn, die Tür ___ schließen. (infinitive marker)|zu|infinitive-control
modalperf|Verbs|Modal perfect in subordinate clauses|With a modal and another infinitive, the perfect often uses an Ersatzinfinitiv. The finite auxiliary can precede the infinitive cluster in a subordinate clause.|Ich weiß, dass er hat arbeiten müssen.|Ich weiß, dass er hat arbeiten ___. (müssen)|müssen|modal-perfect
irrealis|Clauses|Unreal conditions without wenn|A verb-first conditional clause can express an unreal condition. The following main clause gives the result.|Hätte ich Zeit, würde ich kommen.|___ ich Zeit, würde ich kommen. (haben, Konjunktiv II)|Hätte|irrealis-past
reportedtime|Verbs|Time in reported speech|Reported speech preserves the time relation of the original claim. Sei and habe plus participle can report a past event.|Er sagt, er habe den Brief gelesen.|Er sagt, er ___ den Brief gelesen. (haben, Konjunktiv I)|habe|reported-time
discourse|Meaning|Discourse connectors|Folglich introduces a consequence and can occupy the first position of a main clause. Choose connectors for the logical relation.|Die Daten fehlen. Folglich bleibt die Frage offen.|Die Daten fehlen. Folglich ___ die Frage offen. (bleiben)|bleibt|discourse
focuspart|Meaning|Focusing particles|Sogar highlights an unexpected inclusion. Only and sogar change the focus of a statement.|Sogar die Expertin war überrascht.|___ die Expertin war überrascht. (even)|Sogar|focus
nomprep|Cases|Formal causal prepositions|Aufgrund and infolge often take genitive in formal writing. Keep the relation between cause and consequence clear.|Infolge des Sturms fiel der Zug aus.|Infolge ___ Sturms fiel der Zug aus. (definite genitive)|des|nominal-prep
altern|Word formation|Nominal suffixes|The suffix -heit forms many feminine nouns from adjectives. Learn established forms and their meanings.|Die Freiheit ist wichtig.|Die ___ ist wichtig. (frei, noun with -heit)|Freiheit|nominal
separable|Verbs|Stress and separability|Many separable prefixes carry stress and split in main clauses. Compare aufstehen with verstehen, which does not split.|Er steht früh auf.|Er steht früh ___. (aufstehen)|auf|complex-order
punct|Writing|Commas with infinitive groups|A zu-infinitive group introduced by um, ohne, statt, anstatt, außer or als is separated by a comma.|Sie ging, ohne sich zu verabschieden.|Sie ging, ohne sich ___ verabschieden. (marker)|zu|infinitive
@C2
scope|Meaning|Scope of negation|Nicht can negate a whole statement or a selected constituent. Use sondern to make a correction explicit.|Nicht der Preis, sondern die Qualität zählt.|Nicht der Preis, ___ die Qualität zählt. (correction)|sondern|precision
cleft|Word order|Clefts and focus|A cleft with es ist or es war highlights an element and follows it with a relative clause.|Es war die Kollegin, die den Bericht schrieb.|Es war die Kollegin, ___ den Bericht schrieb. (relative subject)|die|focus
nominal|Word formation|Unpacking dense noun phrases|An action noun can conceal who does what. Restore a finite verb and name the participants to clarify the relation.|Die Prüfung der Daten durch das Team begann.|Das Team ___ die Daten. (prüfen, past)|prüfte|nominal-style
mood|Verbs|Subtle Konjunktiv II|Konjunktiv II can mark counterfactuality, distance or a polite suggestion. Context determines the interpretation.|Das wäre eine mögliche Lösung.|Das ___ eine mögliche Lösung. (sein, Konjunktiv II)|wäre|subtle-mood
report|Meaning|Source attribution and distance|A source phrase identifies the origin of a claim. Konjunktiv I can signal reported speech without asserting truth or falsity.|Dem Bericht zufolge sei die Lage stabil.|Dem Bericht zufolge ___ die Lage stabil. (sein, Konjunktiv I)|sei|complex-report
ellipsis|Word order|Parallel ellipsis|In coordinated clauses, repeated material can be omitted when the remaining structure makes the relation clear.|Anna prüft die Zahlen, Ben die Texte.|Anna prüft die Zahlen, Ben ___ Texte. (definite plural)|die|parallel
register|Meaning|Register and reformulation|Register depends on audience and purpose. A formal request can use a polite Konjunktiv II form.|Könnten Sie mir die Unterlagen zusenden?|___ Sie mir die Unterlagen zusenden? (können, polite)|Könnten|register
negscope|Meaning|Negation of quantifiers|Nicht alle means the claim does not hold for all. Keine means it holds for none. Choose wording that fixes the intended scope.|Nicht alle Messungen sind gültig.|Nicht ___ Messungen sind gültig. (not all)|alle|scope-negation
genrel|Clauses|Genitive relative phrases|Dessen and deren express a genitive relation to an antecedent. The antecedent determines gender and number.|Das ist der Forscher, dessen Arbeit wir lesen.|Das ist der Forscher, ___ Arbeit wir lesen. (masculine genitive relative)|dessen|relative-genitive
clusters|Verbs|Complex verb clusters|In a subordinate clause with a modal perfect, the finite auxiliary often precedes the two infinitives in standard usage.|Sie sagt, dass er hat gehen müssen.|Sie sagt, dass er ___ gehen müssen. (haben, present)|hat|complex-order
concess|Clauses|Concessive verb-first clauses|A verb-first clause with auch can express a concession. The main clause states the unexpected outcome.|Ist die Aufgabe auch schwierig, wir schaffen sie.|Ist die Aufgabe ___ schwierig, wir schaffen sie. (concessive particle)|auch|concession-style
contrast|Clauses|Adversative links|Während can contrast two situations. In a subordinate während-clause, the finite verb normally comes last.|Während die Kosten steigen, sinkt der Nutzen.|Während die Kosten ___, sinkt der Nutzen. (steigen)|steigen|concession-style
attribute|Adjectives|Restrictive participial attributes|A participial attribute can identify a subset of a group. Check which noun it modifies and whether the paraphrase preserves scope.|Die für den Versuch ausgewählten Proben wurden gekühlt.|Die für den Versuch ausgewählt___ Proben wurden gekühlt. (ending)|en|nominal-style
parallel|Clauses|Parallel structure|When coordinating phrases, use compatible grammatical forms to make the relation easy to follow.|Das Ziel ist, Daten zu prüfen und Fehler zu vermeiden.|Das Ziel ist, Daten zu prüfen und Fehler ___ vermeiden. (marker)|zu|parallel
correlate|Pronouns|Correlate es|Es can anticipate a following clause. In some constructions the correlate is optional, depending on structure and emphasis.|Ich finde es wichtig, dass wir prüfen.|Ich finde ___ wichtig, dass wir prüfen. (anticipatory pronoun)|es|embedded-questions
modal|Meaning|Counterfactual modal nuance|Hätte plus infinitive and modal infinitive can express an unreal past possibility or obligation.|Wir hätten früher beginnen können.|Wir hätten früher beginnen ___. (können, infinitive)|können|register-modals
genitive-chains|Cases|Genitive chains|Long genitive chains can obscure relationships. Recast one relation with a preposition or clause and preserve the meaning.|Die Bewertung der Qualität der Daten ist abgeschlossen.|Die Bewertung der Qualität ___ Daten ist abgeschlossen. (plural genitive)|der|nominal-style
scopeverb|Word order|Fronting and scope|Fronting a phrase changes the information structure. Keep agreement with the actual subject even when an object comes first.|Den Bericht haben die Kolleginnen geprüft.|Den Bericht ___ die Kolleginnen geprüft. (haben, plural)|haben|focus
infgroup|Writing|Punctuation of infinitive groups|A comma is required with certain introduced infinitive groups and when a group depends on a noun or is announced by a correlate.|Der Wunsch, früher zu gehen, blieb unerfüllt.|Der Wunsch, früher ___ gehen, blieb unerfüllt. (marker)|zu|embedded-questions
hyphen|Writing|Hyphens in complex compounds|Hyphens can clarify compounds containing abbreviations or numbers. Follow current spelling rules for obligatory hyphens.|Die EU-Richtlinie gilt ab morgen.|Die ___ gilt ab morgen. (EU + Richtlinie)|EU-Richtlinie|compound-hyphens
capital|Writing|Nominalized infinitives|An infinitive used as a noun is capitalized. Articles and prepositions can help identify the nominal use.|Beim Lesen hilft ein Wörterbuch.|Beim ___ hilft ein Wörterbuch. (lesen, nominalized)|Lesen|nominalized-infinitives
`;
const supplements=`
@A1
alphabet|Writing|German spelling and umlauts|Umlauts are distinct letters. In contexts without umlaut keys, ae, oe and ue can be used as substitutes.|Die Tür ist offen.|Die ___ ist offen. (Tür, singular)|Tür|spelling-umlauts
capital|Writing|Capitalization of nouns|German nouns begin with a capital letter. Capitalize the noun even in the middle of a sentence.|Ich lese ein Buch.|Ich lese ein ___. (book)|Buch|noun-capitals
address|Pronouns|Formal Sie and informal du|Formal Sie takes plural verb agreement. The polite pronoun and its possessive are capitalized.|Wie heißen Sie?|Wie ___ Sie? (heißen)|heißen|personal
sentence|Word order|Sentence elements|A subject can follow the finite verb when another element starts a main clause.|Im Garten spielt das Kind.|Im Garten ___ das Kind. (spielen)|spielt|v2
@A2
participle|Verbs|Regular participle formation|Many regular verbs form a participle with ge- and -t. Separable and inseparable prefixes affect its position.|Ich habe gearbeitet.|Ich habe ___. (arbeiten, participle)|gearbeitet|bracket
equal|Adjectives|Equal comparisons|Use so or genauso with an adjective and wie for an equal comparison.|Sie ist genauso groß wie ich.|Sie ist genauso groß ___ ich. (equal comparison)|wie|comparison
possplural|Pronouns|Possessives in the plural|Possessive determiners agree with the possessed noun. Unsere is nominative or accusative plural.|Unsere Freunde kommen.|___ Freunde kommen. (our, nominative plural)|Unsere|poss-unser
before|Cases|Temporal prepositions|Seit with dative describes a period continuing to the reference time. Vor with dative can locate an earlier event.|Ich wohne seit einem Jahr hier.|Ich wohne seit einem ___ hier. (Jahr)|Jahr|prep-dat
@B1
infcomma|Writing|Commas with um … zu|An infinitive group introduced by um is separated from its governing clause with a comma.|Ich gehe hinaus, um frische Luft zu bekommen.|Ich gehe hinaus, ___ frische Luft zu bekommen. (purpose)|um|purpose
verbvalency|Verbs|Verb valency|Learn a verb together with its required complements. Helfen takes dative; sehen takes accusative.|Ich helfe dem Nachbarn.|Ich helfe ___ Nachbarn. (definite article)|dem|objects
beforeafter|Clauses|Before and after|Nachdem introduces an earlier event relative to the main clause. Choose tense forms that make the sequence clear.|Nachdem sie gegessen hatte, ging sie raus.|Nachdem sie gegessen ___, ging sie raus. (past auxiliary)|hatte|sequence
pronomperson|Pronouns|Questions about people|For a person after a preposition, use the preposition plus wen or wem as required. Wo-compounds often refer to things.|Mit wem sprichst du?|Mit ___ sprichst du? (person)|wem|da-wo
@B2
passperf|Verbs|Perfect process passive|The perfect process passive uses sein plus participle plus worden. Geworden belongs to the lexical change-of-state verb.|Der Brief ist geschrieben worden.|Der Brief ist geschrieben ___. (passive perfect)|worden|passive-perfect
infalt|Clauses|Without and instead of|Ohne … zu and anstatt … zu introduce infinitive groups with an understood subject. Check who performs the action.|Er ging, ohne sich zu verabschieden.|Er ging, ohne sich ___ verabschieden. (marker)|zu|infinitive
nomadj-extra|Adjectives|Nominalized adjectives|An adjective used as a noun is capitalized and keeps its adjective endings.|Die Arbeitslosen suchen Stellen.|Die ___ suchen Stellen. (arbeitslos, plural noun)|Arbeitslosen|nominal-style
consequence-extra|Meaning|Cause and consequence|Deshalb and folglich can introduce a consequence in a main clause. The finite verb follows the connector in first position.|Es fehlt Zeit. Deshalb verschieben wir den Termin.|Es fehlt Zeit. Deshalb ___ wir den Termin. (verschieben)|verschieben|discourse
@C1
wordorder|Word order|Object order and emphasis|With two noun objects, dative before accusative is common. With two personal pronouns, accusative before dative is common.|Ich gebe dem Kind das Buch. Ich gebe es ihm.|Ich gebe es ___. (to him)|ihm|pronoun-order
nomverb|Word formation|Verb–noun transformations|A nominalization can turn a clause into a noun phrase. Preserve the semantic roles when rewriting.|Weil die Preise steigen, ändern wir den Plan. Wegen des Preisanstiegs ändern wir den Plan.|Wegen des ___ ändern wir den Plan. (noun: Preisanstieg, genitive)|Preisanstiegs|nominal
doch-extra|Meaning|Doch in context|Doch can contradict a negative statement or signal shared knowledge. Listen to the surrounding context and stress.|Du kommst nicht? – Doch!|Du kommst nicht? – ___! (contradiction)|Doch|modal-particles
spelling|Writing|Punctuation of subordinate clauses|Finite subordinate clauses are separated by commas from the main clause. Check both boundaries when embedded.|Der Bericht, den sie schrieb, ist fertig.|Der Bericht___ den sie schrieb, ist fertig. (punctuation)|,|relative-clause
@C2
scopefocus|Meaning|Only and even|Nur and sogar focus a constituent. Moving the particle changes what is restricted or presented as surprising.|Nur die Leitung darf entscheiden.|___ die Leitung darf entscheiden. (only)|Nur|focus
paraphrase|Word order|Information-preserving reformulation|When moving a phrase to the first position, preserve grammatical roles and finite verb agreement. Compare what becomes the topic.|Den Vorschlag prüfen wir morgen.|Den Vorschlag ___ wir morgen. (prüfen)|prüfen|focus
ellipsis-extra|Clauses|Ellipsis in parallel clauses|A repeated verb may be omitted in a coordinated clause if its form and meaning are recoverable.|Mara prüft den Text, Paul die Zahlen.|Mara prüft den Text, Paul ___ Zahlen. (definite plural)|die|parallel
nominal-extra|Word formation|Complex nominal groups|A noun can be modified by a genitive, prepositional phrase or participial attribute. Unpack each relation before rewriting.|Die von der Kommission geprüften Anträge liegen vor.|Die von der Kommission geprüft___ Anträge liegen vor. (ending)|en|nominal-style
`;
const bridge=`
@A2
imperative-ihr|Verbs|Imperative with ihr|For an informal plural command, use the present ihr form without ihr. Sein has the special form seid.|Kommt bitte herein.|___ bitte herein. (kommen, ihr imperative)|Kommt|questions
ordinal|Writing|Dates and ordinal endings|Dates use ordinal numbers. After am, the ordinal normally ends in -en.|Der Kurs beginnt am dritten Mai.|Der Kurs beginnt am ___ Mai. (third, written out)|dritten|v2
@B1
order-adverb|Word order|Time, cause, manner and place|A common neutral order for adverbials is time, cause, manner, place. Information focus can change the order.|Ich fahre morgen mit dem Zug nach Berlin.|Ich fahre morgen mit dem Zug ___ Berlin. (destination)|nach|v2
reflex-prep|Verbs|Reflexive verbs with prepositions|Some reflexive verbs select a fixed preposition and case. Sich freuen auf looks forward to something; über often reacts to it.|Ich freue mich auf den Urlaub.|Ich freue mich ___ den Urlaub. (looking forward to)|auf|prepositional-verb
brauchen|Clauses|Brauchen plus zu|In the sense of not needing to, brauchen often appears with nicht or nur and a zu-infinitive.|Du brauchst nicht zu warten.|Du brauchst nicht ___ warten. (infinitive marker)|zu|infinitive
paired|Meaning|Weder … noch|Weder … noch negates both coordinated alternatives. Keep the two linked elements parallel.|Sie trinkt weder Kaffee noch Tee.|Sie trinkt weder Kaffee ___ Tee. (paired connector)|noch|correlative
`;
function parse(...blocks){
 const items=[];let level='';
 for(const line of blocks.join('\n').split('\n')){
  if(line.startsWith('@')){level=line.slice(1);continue}
  if(!line.trim())continue;
  const [slug,domain,title,rule,example,prompt,answer,chartRef]=line.split('|');
  const id=level.toLowerCase()+'-'+slug;
  items.push({id,level,domain,title,rule,example,prompt,answer,chartRef:chartRef||null});
 }
 return items;
}
const items=parse(data,advanced,supplements,bridge),byId=new Map(items.map(x=>[x.id,x]));
function find(id){return byId.get(id)||null}
function question(id,variant='form'){
 const item=find(id);if(!item)return null;
 if(variant==='order'){
  const tokens=item.example.split(/\s+/),bank=[...tokens.slice(1),tokens[0]].reverse().join(' · ');
  return {skill:'Grammatik',id:'syllabus:'+id+':order',level:item.level,
   prompt:'Rebuild the example in German from these parts:\n'+bank,
   answer:item.example,hint:'Use the grammar pattern: '+item.rule};
 }
 return {skill:'Grammatik',id:'syllabus:'+id,level:item.level,prompt:item.prompt,answer:item.answer,hint:item.rule};
}
function fromQuestion(id){
 if(typeof id!=='string'||!id.startsWith('syllabus:'))return null;
 const [key,variant]=id.slice(9).split(':');
 return variant&&variant!=='order'?null:question(key,variant);
}
function lesson(id){
 const x=find(id);if(!x)return null;
 return {id:'map-'+id,syllabus:x,authored:true,
  chart:{id:'map-'+id,title:x.title,level:x.level,topic:x.domain,rule:x.rule,example:x.example,english:''},
  goal:x.rule,steps:['Identify the grammatical pattern in the example.','Compare the form with the rule and any linked reference.','Try the check, then rebuild the example from its parts.'],
  contrast:null,checks:[question(id),question(id,'order')],forms:[],
  transfer:'Write a new sentence using this pattern. Change the situation or participants.',
  model:x.example,criteria:['Use the target structure accurately.','Check the meaning, endings and word order against the rule.']};
}
function summary(level){
 const selected=items.filter(x=>!level||x.level===level),domains={};
 for(const x of selected)domains[x.domain]=(domains[x.domain]||0)+1;
 return {total:selected.length,domains};
}
const api={items,find,question,fromQuestion,lesson,summary};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioSyllabus=api;
})(globalThis);
