/* Original, situation-based lessons. The public topic outline informed the
   scope. Examples, questions and tasks are independently written. Stable IDs
   connect this material to the existing review and encrypted event history. */
(function(root){
'use strict';
// Fields: level, key, title, explanation, example, question, answer,
// distractors, reference chart, vocabulary, transfer task.
const source=`
A1|sounds|From sounds to spelling|Listen for vowel length and umlauts. In schön, ö differs from o. The letter ß usually follows a long vowel or diphthong, while ss follows a short vowel.|Die Straße ist breit.|Which spelling completes: Die Stra__e ist breit?|ß|ss|s|spelling-umlauts|die Straße=street;breit=wide|Say Straße and Wasser aloud. Write both and compare the vowel lengths.
A1|introductions|Meeting a new neighbour|Use du for familiar address and Sie for formal address. Both take different verb forms. Capitalize the formal pronoun Sie.|Guten Tag, ich heiße Noor. Wie heißen Sie?|Wie ___ Sie? (heißen)|heißen|heißt|heiße|personal|heißen=be called;der Nachbar=neighbour|Introduce yourself to a neighbour and then to a new colleague formally.
A1|present|Describing a daily routine|Regular present verbs use -e, -st, -t, -en, -t, -en. Haben and sein have irregular forms. Some verbs also change their stem.|Du lernst Deutsch und hast heute Zeit.|Du ___ heute Zeit. (haben)|hast|habe|hat|verb-lernen|lernen=learn;die Zeit=time|Describe two things you do each morning using ich and du.
A1|numbers|Appointments and prices|Use um for clock times, am for weekdays and im for months. German numbers often put the unit before the tens, as in vierundzwanzig.|Der Termin ist am Dienstag um neun Uhr.|Der Kurs beginnt ___ zehn Uhr.|um|am|im|v2|der Termin=appointment;beginnen=begin|Say a price, a weekday and a clock time in a short invitation.
A1|gender|Nouns and their plurals|Learn each noun with its article and plural. Endings can offer clues, but plural patterns vary. Nouns are capitalized.|Der Stuhl steht neben den Stühlen.|Der Stuhl – die ___.|Stühle|Stuhlen|Stuhls|def|der Stuhl=chair;das Fenster=window|Choose three objects in your room and write singular and plural forms.
A1|articles|Who sees what?|The subject usually takes nominative. A direct object often takes accusative. Masculine der changes to den and ein to einen.|Der Gast kauft einen Kaffee.|Ich sehe ___ Gast. (definite)|den|der|dem|def|der Gast=guest;der Kaffee=coffee|Describe someone buying two things. Mark the subject and direct objects.
A1|questions|Asking for directions|In a neutral statement the finite verb is second. In a yes/no question it comes first. A W-question begins with the question word.|Wo ist die Haltestelle? Fährt der Bus hier?|Wo ___ die Haltestelle?|ist|sein|sind|questions|die Haltestelle=stop;wo=where|Ask where the station is and whether a train stops there.
A1|negation|Choosing nicht or kein|Use kein to negate a noun with an indefinite or absent article. Use nicht to negate a statement or a particular element. Its position can change the focus.|Ich habe kein Fahrrad. Es ist nicht teuer.|Ich habe ___ Fahrrad. (negate the noun)|kein|nicht ein|keinen|kein|das Fahrrad=bicycle;teuer=expensive|Write one negative sentence about an object and one about its price.
A1|modals|What is possible today?|A modal verb is conjugated and the other verb often appears as an infinitive at the end of the main clause. Können expresses ability or possibility.|Heute kann ich länger bleiben.|Ich kann heute länger ___.|bleiben|bleibe|geblieben|verb-können|können=be able to;bleiben=stay|Ask a colleague whether they can meet tomorrow.
A1|prefixes|Verbs that open and close|Separable prefixes move to the end of a main clause with a finite verb. Man is an indefinite subject and takes a third-person singular verb.|Man steigt hier um. Der Zug fährt gleich ab.|Der Zug fährt gleich ___. (abfahren)|ab|an|auf|bracket|umsteigen=change trains;abfahren=depart|Explain where people change trains using man and a separable verb.
A2|dative|Giving and helping|Some verbs take a dative object, including helfen. With two objects, the recipient often takes dative. Learn the case with the verb.|Ich helfe dem Kind und gebe ihm ein Buch.|Ich helfe ___ Kind. (definite)|dem|das|des|objects|helfen=help;geben=give|Say what you give someone and whom you help.
A2|determiners|Pointing and possession|Dieser and welcher take endings that mark case, gender and number. Possessive determiners such as mein follow the ein-word pattern.|Welchen Bus nimmst du? Ich nehme meinen Bus.|Ich nehme ___ Bus. (my, accusative)|meinen|mein|meinem|poss-mein|welcher=which;mein=my|Ask which bag belongs to a friend and identify your own.
A2|perfect|Talking about yesterday|The conversational perfect uses haben or sein plus a past participle. Learn the auxiliary with each verb. The participle usually closes the main clause.|Gestern bin ich früh aufgestanden.|Gestern ___ ich früh aufgestanden.|bin|habe|war|bracket|aufstehen=get up;gestern=yesterday|Describe yesterday using one haben verb and one sein verb.
A2|time-place|Where and when?|Use am for days and um for clock times. Prepositions govern cases, so learn the preposition together with the form. Seit often describes an ongoing period.|Seit Montag arbeite ich im Büro.|Der Kurs beginnt ___ acht Uhr.|um|am|im|v2|seit=since;der Morgen=morning|Give the start time and duration of a class.
A2|two-way|Location and destination|With two-way prepositions such as in and auf, a location generally takes dative and a directed destination takes accusative. Movement within a location can still use dative.|Das Glas steht auf dem Tisch. Ich stelle es auf den Tisch.|Ich stelle das Glas auf ___ Tisch.|den|dem|des|two-way|das Glas=glass;stellen=put upright|Describe where a bag is and where you put it.
A2|reflexive|Actions referring back to the subject|Reflexive pronouns refer to the subject. In ich wasche mir die Hände, mir is dative because die Hände is the accusative object.|Ich wasche mir die Hände.|Ich wasche ___ die Hände.|mir|mich|mein|objects|sich erinnern=remember;die Hände=hands|Describe getting ready in the morning using two reflexive verbs.
A2|imperative|Requests and conversational particles|For a familiar singular request, use the imperative such as Komm! For formal requests use the verb plus Sie. Particles such as mal can soften a request.|Warten Sie bitte hier. Komm mal her!|Formal request: ___ Sie bitte hier.|Warten|Wartest|Wartet|questions|warten=wait;bitte=please|Give a friend a short instruction, then make it polite for a stranger.
A2|clauses|Joining reasons and statements|Weil and dass introduce subordinate clauses, normally with the finite verb at the end. Denn joins main clauses and keeps main-clause word order.|Ich bleibe hier, weil ich müde bin.|Ich bleibe hier, weil ich müde ___.|bin|sein|ist|subordinate|weil=because;dass=that|Explain a change of plans with weil, then report what someone says with dass.
A2|adjectives|Adjective endings in use|Before a noun, adjective endings depend on case, gender and the determiner. After definite articles, weak endings dominate. Without a determiner, strong endings carry more information.|Ein kleines Haus steht neben dem alten Garten.|Ein klein___ Haus steht dort. (ending)|es|en|er|adj-mixed|klein=small;alt=old|Describe a new phone and an old bag with and without a definite article.
A2|comparison|Comparing options|Many comparatives add -er and use als for unequal comparisons. Use wie for equality. Some forms are irregular, including besser and am besten.|Der Bus ist langsamer als der Zug.|Der Zug ist schneller ___ der Bus.|als|wie|denn|comparison|schnell=fast;langsam=slow|Compare two journeys and say which you prefer.
B1|past-stories|Setting events in the past|Präteritum is common in written narratives and with sein, haben and modals in speech. Plusquamperfekt uses hatte or war plus a participle for an earlier event.|Als ich ankam, war der Zug schon abgefahren.|Als ich ankam, ___ der Zug schon abgefahren.|war|hat|wird|past|ankommen=arrive;abfahren=depart|Tell a short story in which something had already happened before you arrived.
B1|werden|Future plans and assumptions|Werden plus an infinitive can express a future event or a supposition. Present tense with a time expression is often natural for plans.|Morgen werde ich zu Hause arbeiten.|Morgen werde ich zu Hause ___.|arbeiten|arbeite|gearbeitet|future|morgen=tomorrow;arbeiten=work|Describe a plan in the present tense and a prediction with werden.
B1|wishes|Advice and unreal wishes|Konjunktiv II expresses hypothetical situations, polite requests and advice. Hätte, wäre and könnte are common forms. Würde plus an infinitive is another option.|Wenn ich mehr Zeit hätte, würde ich öfter lesen.|Wenn ich mehr Zeit ___, würde ich lesen.|hätte|habe|hat|conditional|öfter=more often;der Rat=advice|Give a friend advice about learning and describe an imaginary free day.
B1|genitive|Possession and weak nouns|Genitive often marks possession. Masculine and neuter nouns may add -s or -es. Weak masculine nouns such as Student take -(e)n outside nominative singular.|Die Tür des Hauses ist offen. Ich sehe den Studenten.|Die Tür ___ Hauses ist offen.|des|dem|den|genitive|das Haus=house;der Student=student|Describe the door of a building and use a weak masculine noun as an object.
B1|verb-preps|Verbs and their prepositions|Learn a verb together with its preposition and case. Questions about things often use wo(r) plus the preposition, while answers may use da(r).|Ich warte auf den Bus. Worauf wartest du?|Ich warte ___ den Bus.|auf|an|mit|prepositional-verb|warten auf=wait for;denken an=think of|Ask what someone is waiting for and answer using darauf.
B1|relatives|Adding information about a noun|A relative pronoun agrees with its antecedent in gender and number. Its case depends on its role inside the relative clause. The finite verb normally comes last.|Das ist der Kollege, mit dem ich arbeite.|Das ist der Kollege, mit ___ ich arbeite.|dem|den|der|relative|der Kollege=colleague;arbeiten=work|Describe a person who helps you and a person you work with.
B1|indirect|Questions within statements|Use ob for indirect yes/no questions and retain the W-word for other indirect questions. The finite verb normally comes last. Both entweder … oder and weder … noch connect alternatives.|Ich weiß nicht, ob der Laden offen ist.|Ich frage, ___ der Laden offen ist.|ob|dass|als|nclause|ob=whether;offen=open|Ask indirectly whether a shop is open and offer two alternatives.
B1|infinitives|Purpose and infinitive groups|Um … zu expresses purpose when the understood subject is shared. Damit introduces a finite purpose clause and can have a different subject. Check who performs each action.|Ich lerne, um die Prüfung zu bestehen.|Ich lerne, ___ die Prüfung zu bestehen.|um|damit|dass|purpose|bestehen=pass;die Prüfung=exam|Explain why you learn German using um … zu and a different subject with damit.
B1|passive|Describing a process|The process passive uses werden plus the past participle. The original accusative object can become the nominative subject. An agent can be added with von plus dative.|Der Bericht wird von der Kollegin geprüft.|Der Bericht ___ von der Kollegin geprüft.|wird|ist|hat|passive|prüfen=check;der Bericht=report|Describe how a document is checked without naming the person doing it.
B1|order|Ordering sentence information|Time, manner and place often appear in that order in a neutral middle field. TeKaMoLo is a useful tendency, not a rigid rule. Lassen can express arranging for something to be done.|Ich fahre morgen mit dem Zug nach Bonn.|Ich lasse mein Fahrrad ___. (repair)|reparieren|repariert|repariere|v2|morgen=tomorrow;lassen=have something done|Describe a journey with time, manner and place, then say what you have repaired.
`;
const advanced=`
B2|reported|Reporting another person's claim|Konjunktiv I often marks reported speech in formal writing. Sei and habe clearly differ from the indicative. Attribution alone does not imply disbelief.|Die Sprecherin erklärt, der Plan sei fertig.|Die Sprecherin sagt, der Plan ___ fertig. (Konjunktiv I)|sei|ist|wäre gewesen|reported|die Sprecherin=spokesperson;der Plan=plan|Report a colleague's statement without taking a position on it.
B2|verb-cluster|Ordering several verbs|A perfect modal with another infinitive commonly uses two infinitives. In a subordinate clause the finite auxiliary often precedes the infinitive cluster.|Ich weiß, dass er hat länger arbeiten müssen.|Ich weiß, dass er hat länger arbeiten ___.|müssen|gemusst|muss|complex-order|müssen=have to;die Frist=deadline|Write a main clause and a dass clause about having to work late.
B2|inference|Making a qualified inference|Modals can express degrees and sources of certainty. Muss can signal a strong deduction, dürfte a tentative one and soll a reported claim. Futur II can express a supposition about the past.|Er dürfte schon angekommen sein.|Er dürfte schon angekommen ___.|sein|werden|ist|future|dürfte=probably is;ankommen=arrive|Make one strong deduction and one tentative assumption about an absent colleague.
B2|attributes|Expanding a noun phrase|A participle can modify a noun and takes an adjective ending. A present participle often describes an ongoing action. Expanded attributes can be unpacked into relative clauses.|Die auf eine Antwort wartende Person fragt erneut.|Die auf eine Antwort wartend___ Person fragt erneut.|e|en|er|extended-attribute|warten auf=wait for;die Antwort=reply|Rewrite a relative clause about a waiting person as a participial attribute.
B2|indirect-report|Choosing a reported form|Where Konjunktiv I matches the indicative, writers may use Konjunktiv II or an explicit reporting frame. Keep the time relation of the original statement.|Sie sagen, sie hätten keine Zeit.|Sie sagen, sie ___ keine Zeit. (distinct reported form of haben)|hätten|haben|hat|reported|berichten=report;die Aussage=statement|Report a plural statement about having no time and explain your form choice.
B2|particles|Particles and conversational stance|Modal particles add attitude or shared context. Doch can remind or challenge, and denn can make a question sound engaged. Meaning depends on stress and context.|Wie heißt du denn?|Which word often marks an engaged question: Wie geht es dir ___?|denn|deshalb|obwohl|modal-particles|denn=question particle;doch=reminder or contradiction|Say the same question with and without denn. Describe the difference in tone.
B2|passive-alternatives|Expressing possibility without werden|Sich lassen plus infinitive can express feasibility. Sein plus zu-infinitive can express necessity or possibility depending on context. A suffix such as -bar can also express possibility.|Der Fehler lässt sich beheben.|Der Fehler lässt sich ___.|beheben|behoben|behebt|passive-alternatives|der Fehler=error;beheben=remedy|Rephrase Das Problem kann gelöst werden in two ways.
B2|formation|Building nouns and adjectives|Suffixes often signal word class and gender. Nouns ending in -ung are usually feminine. Adjectives in -lich or -bar have different meanings and cannot be formed freely from every word.|Die Lösung ist verständlich.|Die Lös___ dauert lange. (noun from lösen)|ung|lich|bar|nominal|die Lösung=solution;verständlich=understandable|Find a verb and a related noun. Check the noun's gender and use both in sentences.
B2|prefix-stress|Prefixes and changing meanings|Some prefixes can be separable or inseparable depending on meaning and stress. With separable prefixes the prefix often receives stress. Check the dictionary entry and past participle.|Er setzt mit der Fähre über.|Er ist mit der Fähre ___. (übersetzen, cross)|übergesetzt|übersetzt|übersetzen|bracket|die Fähre=ferry;übersetzen=transport across or translate|Contrast übersetzen meaning ferry across with übersetzen meaning translate. Say both aloud.
B2|collocations|Formal noun–verb combinations|Expressions such as eine Entscheidung treffen are conventional combinations. A simple verb may be more direct. Learn the whole expression and its case patterns.|Wir treffen morgen eine Entscheidung.|Wir ___ morgen eine Entscheidung.|treffen|machen sich|stellen|function-verb|die Entscheidung=decision;treffen=make a decision|Rewrite a formal noun–verb expression with a simpler verb where the meaning allows.
B2|connectors|Connecting means and consequences|Indem introduces a means or manner clause. Sodass introduces a consequence. Both normally place the finite verb at the end of their clause.|Sie spart Zeit, indem sie Daten automatisch prüft.|Sie spart Zeit, ___ sie Daten automatisch prüft.|indem|sodass|obwohl|subordinate|indem=by doing;die Folge=consequence|Describe a process with indem and one consequence with sodass.
B2|formal-contact|Communication with institutions|A formal request identifies the issue, desired action and relevant deadline. Use Sie and an appropriate greeting. In a call, confirm the next step and any reference number.|Bitte teilen Sie mir mit, welche Unterlagen fehlen.|Bitte teilen Sie mir ___, welche Unterlagen fehlen.|mit|an|auf|register|die Unterlagen=documents;mitteilen=inform|Write a short request to an office and rehearse a phone follow-up.
C1|nominal-style|Moving between clauses and noun phrases|Nominal style can compress information but may hide actors or timing. Expand a noun phrase into a clause to check who does what. Choose the form that suits the audience.|Nach der Prüfung der Daten wurde der Bericht freigegeben.|Nachdem die Daten ___ worden waren, wurde der Bericht freigegeben.|geprüft|prüfen|prüfte|nominal-style|die Prüfung=review;freigeben=release|Turn a short process description into nominal style, then expand it again.
C1|academic|Careful academic wording|Academic prose often uses qualifications and expanded attributes. A gerundive such as die zu prüfenden Daten expresses a requirement or task. Avoid implying certainty beyond the evidence.|Die noch zu prüfenden Werte fehlen.|Die noch ___ prüfenden Werte fehlen.|zu|um|bei|extended-attribute|der Wert=value;zu prüfen=to be checked|Expand die zu prüfenden Daten into a clause and qualify a research claim.
C1|sources|Integrating sources responsibly|Separate quotation, paraphrase and your own inference. A paraphrase changes wording and structure while preserving meaning and attribution. Mark uncertainty present in the source.|Der Autorin zufolge bleibt die Ursache ungeklärt.|Der Autorin ___ bleibt die Ursache ungeklärt.|zufolge|wegen|trotz|complex-report|zufolge=according to;ungeklärt=unresolved|Summarize a claim in your own words and identify its source.
C1|data-description|Explaining a chart|Describe the measure, period and unit before interpreting a trend. Distinguish a rise by an amount from a rise to a value. Avoid claiming causation from a chart alone.|Der Anteil stieg von 20 auf 25 Prozent.|Der Anteil stieg von 20 ___ 25 Prozent.|auf|um|bis zu|v2|der Anteil=share;steigen=rise|Describe a change from 20 to 25 percent and state the difference in percentage points.
C1|argument|Building a nuanced argument|A concession acknowledges a point before a limitation or counterargument. Zwar … aber and obwohl can help. Make the conclusion follow from stated reasons.|Zwar ist die Lösung günstig, aber sie ist wartungsintensiv.|Zwar ist die Lösung günstig, ___ sie ist wartungsintensiv.|aber|weil|damit|concessive|wartungsintensiv=maintenance-intensive;der Einwand=objection|Write a claim, one concession and a conclusion about a workplace proposal.
C1|colloquial|Understanding everyday spoken forms|Spoken German may use reductions, particles and ellipsis. What sounds natural depends on the relationship. In formal writing, restore omitted material where needed.|Hast du mal kurz Zeit? Klar, einen Moment.|Which request sounds conversational?|Hast du mal kurz Zeit?|Hiermit beantrage ich einen Termin.|Es wird hiermit verfügt.|modal-particles|kurz=briefly;klar=of course|Make an informal request and a formal request with the same purpose.
C1|regional|Recognizing German in Austria and Switzerland|Standard varieties differ in vocabulary and spelling. Austrian Jänner corresponds to Januar. Swiss Standard German uses ss in place of ß. Regional speech varies further.|In der Schweiz schreibt man Strasse.|Which spelling is standard in Switzerland?|Strasse|Straße|Strase|spelling-umlauts|der Jänner=January in Austria;die Strasse=street in Swiss spelling|Compare Januar and Jänner, and Straße and Strasse. Identify the regional conventions.
C1|idioms|Interpreting idioms and sayings|An idiom may have a meaning beyond its literal words. Learn it in a situation and check register. Proverbs express a general observation and need not fit every case.|Jetzt haben wir den Salat.|What does Jetzt haben wir den Salat! usually suggest?|We have a problem now.|We are ordering salad.|The meal is ready.|register|den Salat haben=be in a mess;das Sprichwort=proverb|Use an idiom about a difficult situation and explain its literal and intended meanings.
C1|career|Interviews and employment references|In an interview, describe a specific responsibility and outcome. An Arbeitszeugnis uses conventional formal phrasing. Its overall meaning depends on context and should be checked carefully.|Zu meinen Aufgaben gehörte die Prüfung der Daten.|Zu meinen Aufgaben ___ die Prüfung der Daten.|gehörte|gehören|gehört haben|register|das Arbeitszeugnis=employment reference;die Aufgabe=responsibility|Answer an interview question with a task, action and result. Summarize it in formal reference style.
C1|cohesion|Following references across a text|Pronouns, demonstratives and repeated concepts connect sentences. Es can serve several functions. Check the antecedent and use a clearer noun if a reference is ambiguous.|Die Prüfung dauerte lange. Sie endete am Freitag.|What does Sie refer to here?|die Prüfung|der Freitag|die Daten|focus|enden=end;der Bezug=reference|Write three linked sentences and replace an ambiguous pronoun with a clear noun.
C2|paraphrase|Reformulating without losing meaning|A precise paraphrase preserves the actor, time, scope and degree of certainty. Changing emphasis can subtly change the message. Compare the original and rewrite before accepting it.|Möglicherweise wurde der Antrag zu spät eingereicht.|Which rewrite preserves uncertainty?|Der Antrag wurde möglicherweise zu spät eingereicht.|Der Antrag wurde sicher zu spät eingereicht.|Der Antrag wurde nie eingereicht.|focus|möglicherweise=possibly;einreichen=submit|Rewrite one claim in a shorter and a more formal form without changing its certainty.
C2|connotation|Choosing words for their associations|Near-synonyms differ in evaluation and register. Sparsam can be approving, while geizig is usually negative. Check collocation and audience before substituting a word.|Sie ist sparsam, aber nicht geizig.|Which adjective usually has a negative association?|geizig|sparsam|wirtschaftlich|register|geizig=stingy;sparsam=frugal|Compare three words for spending habits and explain their connotations.
C2|rhetoric|Controlling emphasis and rhythm|Parallel structures can make a contrast memorable. Word order and sentence length affect emphasis. Use rhetorical devices only when they serve the argument.|Nicht die Menge zählt, sondern die Qualität.|Nicht die Menge zählt, ___ die Qualität.|sondern|aber|oder|parallel|sondern=but rather;die Qualität=quality|Write a concise contrast, then vary the sentence rhythm for spoken delivery.
C2|literature|Reading figurative prose|Distinguish literal description from figurative interpretation. A metaphor can support several readings. Ground an interpretation in wording and context, and acknowledge uncertainty.|Die Stadt erwachte unter einem grauen Himmel.|What is figurative in Die Stadt erwachte?|The city is described as waking up.|A person is asleep in the city.|The city has become a person legally.|register|erwachen=awaken;die Deutung=interpretation|Interpret a metaphor in a short passage and cite the words supporting your reading.
C2|administration|Reading institutional language|Administrative and contract language often specifies parties, duties, conditions and deadlines. Unpack nominal phrases and identify exceptions. Consult the actual document for its legal meaning.|Die Frist verlängert sich nur bei schriftlicher Zustimmung.|Die Frist verlängert sich ___ bei schriftlicher Zustimmung.|nur|immer|trotzdem|nominal-style|die Frist=deadline;die Zustimmung=consent|Rewrite a condition in plain German, keeping the responsible party and exception explicit.
C2|mediation|Mediating between languages|When relaying information across languages, preserve the relevant meaning, purpose and uncertainty. Explain culture-specific terms if necessary. Avoid adding claims absent from the source.|Mit Meldebescheinigung ist hier ein Nachweis des Wohnsitzes gemeint.|What should a helpful explanation preserve?|The document's purpose and relevant conditions.|Only its spelling.|An invented legal requirement.|register|die Meldebescheinigung=registration certificate;der Nachweis=proof|Explain a German administrative term in English, then relay the key instruction back in German.
C2|irony|Recognizing irony and wordplay|Irony can create a gap between literal wording and intended meaning. Look at context, contrast and delivery. Wordplay may rely on multiple meanings and may need a different device in translation.|Das war ja eine kurze Sitzung, sagte sie nach drei Stunden.|What signals a possible ironic reading?|The contrast with three hours.|The word Sitzung alone.|The past tense alone.|modal-particles|die Ironie=irony;das Wortspiel=wordplay|Write a light ironic remark and explain the context that makes the intended meaning clear.
C2|speeches|Speaking to an audience|A speech benefits from a clear opening, a small number of points and a closing. A toast can be brief and personal. Adapt formality and pauses to the audience.|Ich danke Ihnen für Ihre Unterstützung und wünsche uns einen guten Austausch.|Which opening is suitable for a formal farewell?|Ich danke Ihnen für Ihre Unterstützung.|Gib mal her!|Was soll das denn?|register|die Ansprache=address;der Abschied=farewell|Prepare a one-minute farewell and a short toast. Read them aloud and review the tone.
`;
// Original listening scenarios. Audio is rendered by the device's German voice.
// Questions test meaning rather than dictation or pronunciation scoring.
const listeningSource=`
A1-sounds|Die Straße ist nass. Das Wasser steht vor dem Haus.|What is wet?|The street|The house|The window
A1-introductions|Guten Morgen, ich heiße Noor. Und wie heißen Sie?|How does the speaker address the listener?|Formally|As a child|By first name only
A1-present|Heute lerne ich Deutsch. Morgen arbeite ich zu Hause.|What does the speaker do today?|Studies German|Works at home|Travels
A1-numbers|Der Termin ist am Mittwoch um halb zehn.|When is the appointment?|Wednesday at 9:30|Wednesday at 10:30|Monday at 9
A1-gender|Das Fenster ist offen. Die Türen sind geschlossen.|What is open?|The window|The doors|The house
A1-articles|Der Gast bestellt einen Tee. Die Frau bringt den Tee.|What does the guest order?|Tea|Coffee|Water
A1-questions|Fährt der Bus zum Bahnhof? Nein, er fährt zum Markt.|Where does the bus go?|To the market|To the station|To the airport
A1-negation|Ich habe kein Auto. Ich fahre mit dem Rad.|How does the speaker travel?|By bicycle|By car|By train
A1-modals|Ich kann heute kommen, aber morgen muss ich arbeiten.|When can the speaker come?|Today|Tomorrow|Next week
A1-prefixes|Wir steigen am Rathaus um. Der Bus fährt gleich ab.|Where do they change?|At the town hall|At the station|At home
A2-dative|Ich helfe meinem Bruder. Danach gebe ich ihm den Schlüssel.|What does the speaker give the brother?|A key|A book|A ticket
A2-determiners|Welcher Mantel ist deiner? Meiner ist der blaue.|Which coat belongs to the speaker?|The blue one|The red one|The black one
A2-perfect|Gestern bin ich spät angekommen. Danach habe ich noch gekocht.|What happened after arrival?|The speaker cooked|The speaker left|The speaker slept
A2-time-place|Seit Montag wohnt sie in Bonn. Am Freitag fährt sie nach Köln.|Where does she live?|In Bonn|In Cologne|In Berlin
A2-two-way|Das Buch liegt auf dem Tisch. Stell die Tasse daneben.|Where is the book?|On the table|Under the table|In the bag
A2-reflexive|Ich wasche mir die Hände. Dann setze ich mich an den Tisch.|What happens first?|The speaker washes their hands|The speaker sits down|The speaker eats
A2-imperative|Kommen Sie bitte herein. Warten Sie dort einen Moment.|What should the listener do after entering?|Wait a moment|Leave immediately|Call someone
A2-clauses|Wir bleiben zu Hause, weil es regnet. Ich hoffe, dass es morgen sonnig ist.|Why do they stay home?|It is raining|They are working|The sun is shining
A2-adjectives|Ich nehme die kleine Tasche, nicht den großen Koffer.|What does the speaker take?|The small bag|The large suitcase|Both
A2-comparison|Der Bus ist langsamer als der Zug, aber günstiger.|Which is cheaper?|The bus|The train|They cost the same
B1-past-stories|Als ich am Bahnhof ankam, war der Zug schon abgefahren.|What happened first?|The train left|The speaker arrived|Both happened together
B1-werden|Morgen werde ich zu Hause arbeiten. Heute bin ich noch im Büro.|Where will the speaker work tomorrow?|At home|At the office|At the station
B1-wishes|Wenn ich mehr Zeit hätte, würde ich öfter schwimmen.|What prevents more swimming?|A lack of time|A lack of water|A closed pool
B1-genitive|Die Tür des Hauses ist offen. Den Studenten kenne ich nicht.|What is open?|The house door|The window|The office
B1-verb-preps|Ich warte auf den Bus. Worauf wartest du? Auf meine Schwester.|Who is the second speaker waiting for?|Their sister|The bus|A colleague
B1-relatives|Das ist die Kollegin, mit der ich arbeite. Sie hilft mir oft.|How does the speaker know her?|They work together|She is a neighbour|She is a relative
B1-indirect|Ich frage, ob der Laden offen ist. Vielleicht ist er heute geschlossen.|What is still uncertain?|Whether the shop is open|Where the shop is|Who owns the shop
B1-infinitives|Ich lerne Deutsch, um die Prüfung zu bestehen. Meine Schwester lernt, damit sie im Ausland studieren kann.|What is the first speaker's goal?|Passing the exam|Studying abroad|Teaching a class
B1-passive|Der Bericht wird heute geprüft. Morgen wird er verschickt.|When will the report be sent?|Tomorrow|Today|Next month
B1-order|Ich fahre morgen mit dem Zug nach Bonn. Mein Fahrrad lasse ich reparieren.|What will happen to the bicycle?|It will be repaired|It will be sold|It will be rented
B2-reported|Die Sprecherin erklärt, der Plan sei fertig. Eine Bestätigung fehlt noch.|What is attributed to the spokesperson?|The plan is ready|The plan was cancelled|The confirmation arrived
B2-verb-cluster|Ich weiß, dass er gestern länger hat arbeiten müssen. Heute hat er frei.|What happened yesterday?|He had to work longer|He had a day off|He finished early
B2-inference|Das Licht ist aus. Sie dürfte schon gegangen sein.|How certain is the speaker?|Making a tentative inference|Reporting a confirmed fact|Giving permission
B2-attributes|Die auf eine Antwort wartende Person fragt erneut nach.|What is the person doing before asking again?|Waiting for a reply|Writing a reply|Leaving the building
B2-indirect-report|Sie sagen, sie hätten keine Zeit. Ob das morgen anders ist, wissen wir nicht.|What is reported?|They have no time|They have finished|They will arrive tomorrow
B2-particles|Wie geht es dir denn heute? Du hast gestern müde gewirkt.|What makes the question contextually engaged?|The speaker noticed yesterday's tiredness|The speaker is giving an order|The speaker asks for a price
B2-passive-alternatives|Der Fehler lässt sich beheben. Wir brauchen dafür eine Stunde.|What does the first sentence suggest?|The error can be fixed|The error is permanent|The error was never found
B2-formation|Die Prüfung ist abgeschlossen. Die Entscheidung folgt morgen.|When will the decision follow?|Tomorrow|Yesterday|Immediately
B2-prefix-stress|Die Fähre setzt uns über. Die Kollegin übersetzt den Brief ins Englische.|What does the colleague do?|Translates the letter|Ferries people across|Writes the letter by hand
B2-collocations|Wir treffen morgen eine Entscheidung. Heute prüfen wir noch die Unterlagen.|What happens today?|The documents are checked|The decision is made|The documents are destroyed
B2-connectors|Sie spart Zeit, indem sie Daten automatisch prüft. Dadurch bleibt mehr Zeit für die Auswertung.|How does she save time?|By checking data automatically|By cancelling the analysis|By entering data twice
B2-formal-contact|Guten Tag, bitte teilen Sie mir mit, welche Unterlagen fehlen. Die Frist endet am Freitag.|What information is requested?|Which documents are missing|Who will attend a meeting|The price of a ticket
C1-nominal-style|Nach Prüfung der Daten wurde der Bericht freigegeben. Die Prüfung erfolgte am Montag.|What preceded release?|The data review|The report's publication|The next meeting
C1-academic|Die noch zu prüfenden Werte fehlen in der Tabelle. Aussagen zur Ursache wären verfrüht.|Why avoid a causal claim?|The values still need checking|The cause is proven|The table is complete
C1-sources|Der Autorin zufolge bleibt die Ursache ungeklärt. Eine zweite Untersuchung ist geplant.|Who says the cause remains unclear?|The author|The second investigation|The listener
C1-data-description|Der Anteil stieg von zwanzig auf fünfundzwanzig Prozent. Über die Ursache sagt die Grafik nichts aus.|What can be concluded?|An increase of five percentage points|A proven cause|A decrease of five percent
C1-argument|Zwar ist die Lösung günstig, aber die Wartung kostet viel. Deshalb sollten wir die Folgekosten prüfen.|What should be checked?|Ongoing costs|Only the purchase price|The date of the meeting
C1-colloquial|Hast du mal kurz Zeit? Klar, einen Moment. Ich bin gleich so weit.|What is the likely situation?|An informal request for a moment|A formal legal notice|A request for directions
C1-regional|In Österreich sagt man häufig Jänner. In Deutschland ist Januar üblich.|Which word is common in Austria here?|Jänner|Juni|Februar
C1-idioms|Jetzt haben wir den Salat. Der Zug ist weg und unser Gepäck steht noch im Taxi.|What does the idiom convey?|There is a problem|They bought food|They are eating
C1-career|Zu meinen Aufgaben gehörte die Prüfung der Daten. Dadurch konnten wir Fehler früh erkennen.|What result is described?|Errors were detected early|The team hired a colleague|The deadline was cancelled
C1-cohesion|Die Prüfung dauerte lange. Sie endete am Freitag. Danach wurde der Bericht versandt.|What does Sie refer to?|The review|Friday|The report
C2-paraphrase|Möglicherweise wurde der Antrag zu spät eingereicht. Ein Beleg dafür fehlt noch.|How certain is the claim?|Unconfirmed|Certain|Definitely false
C2-connotation|Sie ist sparsam, aber nicht geizig. Sie vergleicht Preise und spendet regelmäßig.|Which word is rejected?|Geizig|Sparsam|Regelmäßig
C2-rhetoric|Nicht die Menge zählt, sondern die Qualität. Entscheidend ist, ob die Ergebnisse stimmen.|What is emphasized?|Quality|Quantity|Speed
C2-literature|Die Stadt erwachte unter einem grauen Himmel. Hinter den Fenstern flackerte Licht.|What is figurative?|The city is said to awaken|The sky is grey|Lights appear in windows
C2-administration|Die Frist verlängert sich nur bei schriftlicher Zustimmung. Ohne diese bleibt das Datum bestehen.|What is required for an extension?|Written consent|A phone call alone|No action
C2-mediation|Mit Meldebescheinigung ist hier ein Nachweis des Wohnsitzes gemeint. Bitte reichen Sie ihn bis Freitag ein.|Which detail must a relay preserve?|The proof is due Friday|The document is optional|The deadline is Monday
C2-irony|Das war ja eine kurze Sitzung, sagte sie nach drei Stunden.|What suggests irony?|The session lasted three hours|The word Sitzung alone|The use of past tense
C2-speeches|Ich danke Ihnen für Ihre Unterstützung. Lassen Sie uns auf die weitere Zusammenarbeit anstoßen.|What is the closing doing?|Proposing a toast|Rejecting cooperation|Requesting an invoice
`;
const listening=new Map(listeningSource.trim().split('\n').map(line=>{const [id,audio,prompt,answer,...wrong]=line.split('|');return [id,{audio,prompt,answer,choices:[answer,...wrong]}]}));
// Short contrasts for common English-to-German transfer errors and advanced use.
const usageNotes={
 'A1-sounds':'In Germany and Austria, Straße uses ß. Swiss Standard German uses Strasse.',
 'A1-introductions':'Formal Sie and Ihr are capitalized. The everyday plural ihr takes a different verb form.',
 'A1-gender':'Das Mädchen is grammatically neuter. Learn the article with the noun even when natural gender differs.',
 'A1-negation':'Ich kaufe nicht das rote Buch can contrast the red book with another one. Ich kaufe kein Buch denies buying a book.',
 'A2-time-place':'English since often corresponds to seit. German commonly uses the present for an action continuing now.',
 'A2-clauses':'Weil places the verb at the end in standard written German. Denn keeps main-clause order.',
 'B1-werden':'Bekommen means receive. Become usually translates as werden.',
 'B1-order':'TeKaMoLo is a useful neutral ordering guide. Context and emphasis can change the order.',
 'B2-particles':'Doch can contradict a negative statement or signal shared knowledge. Listen to the surrounding exchange.',
 'B2-prefix-stress':'Die Fähre setzt über → ist übergesetzt. Sie übersetzt den Brief → hat übersetzt.',
 'B2-collocations':'Eine Entscheidung treffen and sich entscheiden are related. Choose the form that fits the sentence.',
 'B2-formal-contact':'Betreff identifies the purpose of an email. Include a reference number only when one is available.',
 'C1-data-description':'From 20% to 25% is five percentage points, or a 25% relative increase. State which measure you mean.',
 'C1-regional':'In Switzerland, ss replaces ß in standard spelling. Regional vocabulary varies within all German-speaking countries.',
 'C1-idioms':'Das geht mir auf den Keks expresses annoyance. Its literal wording will not reliably convey the meaning in English.',
 'C1-career':'Ein gutes Arbeitszeugnis uses conventional formulations. Check the complete wording and seek qualified advice for legal interpretation.',
 'C2-connotation':'Aktuell means current or topical. English actual often corresponds to tatsächlich.',
 'C2-literature':'For an interpretation, identify a short phrase, explain its effect and consider another plausible reading.',
 'C2-administration':'Distinguish muss, darf and kann when paraphrasing conditions. Check the original document for exceptions.',
 'C2-irony':'Ein Schloss can be a castle or a lock. Wordplay may exploit both senses; context determines whether both are intended.',
 'C2-speeches':'Auf etwas anstoßen takes auf plus accusative. In a formal farewell, name the person and their contribution.'
};
const levels=['A1','A2','B1','B2','C1','C2'];
// Non-grammar topics are tracked under the skill actually checked.
const skills={
 'A1-sounds':'Grammatik','A1-introductions':'Dialog','A1-numbers':'Dialog',
 'A2-time-place':'Dialog','A2-imperative':'Dialog',
 'B2-formal-contact':'Schreiben','B2-particles':'Dialog',
 'C1-sources':'Lesen','C1-data-description':'Lesen','C1-argument':'Schreiben',
 'C1-colloquial':'Dialog','C1-regional':'Wort','C1-idioms':'Wort',
 'C1-career':'Dialog','C1-cohesion':'Lesen','C1-academic':'Schreiben',
 'C2-paraphrase':'Schreiben','C2-connotation':'Wort','C2-rhetoric':'Schreiben',
 'C2-literature':'Lesen','C2-administration':'Lesen','C2-mediation':'Dialog',
 'C2-irony':'Lesen','C2-speeches':'Dialog'
};
const items=(source+'\n'+advanced).split('\n').filter(Boolean).map(line=>{
 const [level,key,title,rule,example,prompt,answer,wrong1,wrong2,chartRef,words,task]=line.split('|');
 const id=level+'-'+key;
 return {id,level,title,rule,example,prompt,answer,usageNote:usageNotes[id]||null,choices:[answer,wrong1,wrong2],chartRef,
  words:words.split(';').map(w=>{const [de,en]=w.split('=');return {de,en}}),task,skill:skills[id]||'Grammatik'};
});
const byId=new Map(items.map(t=>[t.id,t]));
function find(id){return byId.get(id)||null}
function question(id,variant='check'){
 const t=find(id);if(!t)return null;
 if(variant==='check')return {skill:t.skill,id:'journey:'+id+':check',level:t.level,prompt:t.prompt,
  answer:t.answer,choices:t.choices,hint:t.rule};
 if(variant==='listen'){
  const l=listening.get(id);if(!l)return null;
  return {skill:'Hören',id:'journey:'+id+':listen',level:t.level,prompt:l.prompt,
   answer:l.answer,choices:l.choices,audio:l.audio,kind:'listening',hint:'Listen again and identify the key information in the dialogue.'};
 }
 if(variant==='word'){
  const [word]=t.words;if(!word)return null;
  const alternatives=[...new Set(items.filter(x=>x.level===t.level&&x.id!==id).flatMap(x=>x.words.map(w=>w.en)))].filter(x=>x!==word.en);
  // Deterministic alternatives keep resumed sessions and saved cards stable.
  const offset=items.indexOf(t)%Math.max(1,alternatives.length-1);
  const choices=[word.en,alternatives[offset],alternatives[offset+1]].filter(Boolean);
  return {skill:'Wort',id:'journey:'+id+':word',level:t.level,prompt:'What does “'+word.de+'” mean?',
   answer:word.en,choices,hint:word.de+' · '+word.en,audio:word.de};
 }
 return null;
}
function resolve(skill,id){
 if(typeof id!=='string'||!id.startsWith('journey:'))return null;
 const parts=id.split(':'),q=question(parts[1],parts[2]);return q?.skill===skill?q:null;
}
function progress(id,events=[]){
 const checks=['check','word','listen'].map(v=>question(id,v)).filter(Boolean);
 const latest=new Map();let practiced=false;
 for(const e of events){if(e.mode==='self-practice'&&e.id==='journey-transfer:'+id&&e.ok)practiced=true;
  if(e.mode==='review'||e.mode==='self-practice')continue;
  const q=checks.find(q=>q.id===e.id&&q.skill===e.skill);if(q&&(!latest.has(q.id)||latest.get(q.id).at<=e.at))latest.set(q.id,e);
 }
 return {attempted:latest.size,correct:[...latest.values()].filter(e=>e.ok).length,practiced,total:checks.length};
}
// Preserve ß versus ss in spelling questions, unlike the general search key.
function correct(q,value){return typeof value==='string'&&value.normalize('NFC').trim().toLowerCase()===String(q.answer).normalize('NFC').trim().toLowerCase()}
const api={levels,items,find,question,resolve,progress,correct};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioJourney=api;
})(globalThis);
