/* Original contextual checks. Each row has a syllabus slug, a new sentence
   with a gap, and its expected form. Level placement is a teaching choice. */
(function(root){
'use strict';
const data=`
@A1
gender|___ Brot ist frisch. (definite, neuter)|Das
plural|Ein Buch, zwei ___. (plural)|Bücher
nom|___ Hund schläft. (definite subject)|Der
acc|Ich sehe ___ Hund. (definite masculine)|den
articles|___ Kinder spielen draußen. (definite plural)|Die
indef|Sie kauft ___ Apfel. (indefinite masculine)|einen
neg|Ich trinke ___ Kaffee. (no coffee)|keinen
pron|Der Lehrer sieht ___. (me)|mich
present|Du ___ jeden Abend. (lernen)|lernst
stem|Du ___ die Zeitung. (lesen)|liest
sein|Wir ___ heute zu Hause. (sein)|sind
modal|Ich muss heute früh ___. (gehen)|gehen
v2|Morgen ___ ich Deutsch. (lernen, present)|lerne
question|Wann ___ du nach Hause? (gehen, present)|gehst
separate|Ich rufe dich morgen ___. (anrufen, prefix)|an
poss|Das ist ___ Jacke. (my, nominative feminine)|meine
prep|Ich fahre mit ___ Zug. (definite masculine)|dem
perfect|Ich ___ gestern viel gelernt. (haben, perfect)|habe
motion|Wir ___ nach Hause gefahren. (sein, perfect)|sind
location|Das Bild hängt an ___ Wand. (definite feminine, location)|der
time|Der Film beginnt ___ acht Uhr. (clock time)|um
alphabet|Die ___ ist geschlossen. (Tür, singular)|Tür
capital|Er liest eine ___. (Zeitung, correct capitalization)|Zeitung
address|Wo wohnen ___, Frau Weber? (formal you)|Sie
sentence|Am Montag ___ der Kurs. (beginnen, present)|beginnt
@A2
weak|Ich sehe den klein___ Hund. (adjective ending)|en
mixed|Das ist ein neu___ Fahrrad. (adjective ending)|es
strong|Mit frisch___ Milch schmeckt es gut. (adjective ending)|er
dative|Sie hilft ___ Mann. (definite masculine)|dem
pluraldat|Wir spielen mit den ___. (Kinder, dative plural)|Kindern
direction|Ich lege das Buch auf ___ Tisch. (definite masculine, destination)|den
past|Gestern ___ wir zu Hause. (sein, simple past)|waren
modalpast|Er ___ gestern arbeiten. (müssen, simple past)|musste
prefix|Sie hat das Fenster ___. (schließen, with prefix ver-)|verschlossen
ieren|Wir haben in Köln ___. (studieren, participle)|studiert
reflex|Ich putze ___ die Zähne. (reflexive, ich)|mir
weil|Ich bleibe zu Hause, weil ich krank ___. (sein)|bin
dass|Sie sagt, dass sie morgen ___. (kommen)|kommt
ob|Ich weiß nicht, ___ er Zeit hat. (whether)|ob
als|___ ich zehn war, zog ich um. (single past occasion)|Als
compare|Der Bus ist langsamer ___ der Zug. (unequal)|als
poss|Ich danke ___ Mutter. (my, dative feminine)|meiner
inf|Er versucht, früher ___. (aufstehen with zu)|aufzustehen
preps|Wir gehen ohne ___ Regenschirm. (definite masculine)|den
participle|Ich habe gestern lange ___. (arbeiten, participle)|gearbeitet
equal|Sie ist so schnell ___ du. (equal comparison)|wie
possplural|___ Bücher liegen hier. (our, nominative plural)|Unsere
before|Ich lerne seit ___ Monat Deutsch. (one, dative)|einem
imperative-ihr|___ bitte leise! (sein, ihr imperative)|Seid
ordinal|Wir treffen uns am ___ Juni. (fourth, written out)|vierten
@B1
gen|Die Farbe ___ Autos ist blau. (definite genitive singular)|des
weaknoun|Ich spreche mit dem ___. (Student, singular)|Studenten
relsub|Das ist das Kind, ___ dort spielt. (relative subject)|das
relobj|Das ist der Film, ___ wir sehen. (relative accusative)|den
relprep|Das ist der Kollege, mit ___ ich arbeite. (relative dative)|dem
paststrong|Sie ___ den Brief gestern. (schreiben, simple past)|schrieb
pluperf|Als ich kam, ___ er schon gegangen. (sein, pluperfect)|war
future|Morgen ___ wir ankommen. (werden, future)|werden
passive|Die Tür ___ geöffnet. (process passive, present)|wird
condition|Wenn ich mehr Geld ___, würde ich reisen. (haben, K II)|hätte
purpose|Ich spare, ___ ein Rad zu kaufen. (purpose marker)|um
concession|Es ist kalt. Trotzdem ___ sie draußen. (bleiben)|bleibt
prepverb|Ich erinnere mich ___ die Reise. (fixed preposition)|an
da|Ich denke oft ___. (da + an)|daran
indirect|Weißt du, wann der Zug ___? (ankommen, present)|ankommt
strongadj|Bei gut___ Wetter gehen wir raus. (strong ending)|em
genname|Das ist ___ Fahrrad. (Lena, possession)|Lenas
infcomma|Sie lernt, ___ die Prüfung zu bestehen. (purpose marker)|um
verbvalency|Der Arzt hilft ___ Patientin. (definite dative)|der
beforeafter|Nachdem er gegessen ___, ging er spazieren. (haben, pluperfect)|hatte
pronomperson|Für ___ ist das Geschenk? (person, interrogative)|wen
order-adverb|Ich fahre morgen mit dem Bus ___ Bonn. (destination)|nach
reflex-prep|Wir freuen uns ___ das Konzert morgen. (anticipation)|auf
brauchen|Du brauchst heute nicht ___ arbeiten. (infinitive marker)|zu
paired|Er trinkt weder Tee ___ Kaffee. (paired connector)|noch
@B2
reported|Die Ministerin sagt, sie ___ bereit. (sein, Konjunktiv I)|sei
replacement|Sie sagen, sie ___ keine Zeit. (haben, distinct K II report)|hätten
irrealis|Wenn du angerufen ___, wäre ich gekommen. (haben, unreal past)|hättest
future2|Bis morgen wird sie angekommen ___. (future perfect auxiliary)|sein
statepass|Die Tür ___ seit gestern geschlossen. (state passive)|ist
modalpass|Der Antrag muss geprüft ___. (passive infinitive)|werden
double|Er hat länger arbeiten ___. (müssen, modal perfect)|müssen
participle|Die lachend___ Kinder laufen weg. (adjective ending)|en
nominal|Die ___ der Daten dauert lange. (prüfen, noun with -ung)|Prüfung
je|Je länger du übst, desto sicherer ___ du. (werden)|wirst
purpose|Ich erkläre es, ___ du es verstehst. (purpose, different subjects)|damit
result|Es schneite stark, sodass die Züge ausfielen. (complete connector) ___ fielen die Züge aus. (use deshalb)|Deshalb
contrast|Obwohl es regnet, ___ wir spazieren. (gehen)|gehen
relwas|Alles, ___ er sagt, stimmt. (relative pronoun)|was
pronorder|Ich gebe das Buch dem Kind. Ich gebe es ___. (to the child)|ihm
prepgen|Wegen ___ Wetters bleiben wir hier. (definite genitive)|des
part1|Der wartend___ Gast liest. (adjective ending)|e
nomadj|Die ___ helfen einander. (arbeitslos, nominalized plural)|Arbeitslosen
pairs|Er ist sowohl freundlich ___ auch geduldig. (paired connector)|als
indirect|Ich frage mich, ob er morgen ___. (kommen)|kommt
register|Könnten Sie mir bitte ___? (helfen, infinitive)|helfen
passperf|Der Brief ist gestern geschrieben ___. (perfect passive)|worden
infalt|Sie ging, ohne sich ___ verabschieden. (marker)|zu
nomadj-extra|Viele ___ suchen Arbeit. (arbeitslos, nominalized plural)|Arbeitslose
consequence-extra|Es fehlt Zeit. Deshalb ___ wir ab. (reisen)|reisen
@C1
modal|Er behauptet, er ___ helfen. (können, K I)|könne
soll|Sie ___ den Bericht verfasst haben. (sollen, reported claim)|soll
subjectless|Mir ist kalt, weil ___ zieht. (impersonal subject)|es
bekommen|Er bekommt den Brief ___. (zustellen, participle)|zugestellt
seinzu|Die Regeln sind zu ___. (beachten)|beachten
attribute|Die von uns geprüft___ Daten fehlen. (adjective ending)|en
nominal|Die Prüfung ___ Daten dauert. (definite plural genitive)|der
function|Wir ziehen die Änderung in ___. (fixed expression)|Betracht
focus|Den Bericht ___ wir morgen. (prüfen, present)|prüfen
particles|Du kommst nicht? – ___, natürlich! (contradiction)|Doch
correlates|Je früher wir starten, ___ besser. (correlate)|desto
control|Sie geht, um frische Luft ___ bekommen. (marker)|zu
modalperf|Er hat nicht kommen ___. (können, modal perfect)|können
irrealis|Wenn ich das gewusst hätte, ___ ich geblieben. (sein, K II)|wäre
reportedtime|Sie sagt, sie ___ schon abgereist. (sein, K I perfect)|sei
discourse|Es schneit. Dennoch ___ er hinaus. (gehen)|geht
focuspart|Nicht Paul, ___ Anna hat angerufen. (contrastive connector)|sondern
nomprep|Aufgrund ___ Verzögerung bitten wir um Geduld. (this, genitive feminine)|dieser
altern|Sie ist größer ___ ich. (standard comparative connector)|als
separable|Ich weiß, dass er morgen ___. (ankommen, subordinate present)|ankommt
punct|Sie blieb___ um den Bericht zu lesen. (required punctuation)|,
wordorder|Ich habe es ___ gegeben. (to him)|ihm
nomverb|Weil die Preise steigen, ändern wir den Plan. Wegen des ___ ändern wir den Plan. (Preisanstieg, genitive)|Preisanstiegs
doch-extra|Du sagst, er kommt nicht? – ___, er kommt! (contradiction)|Doch
spelling|Das ist der Bericht, ___ sie schrieb. (relative pronoun)|den
@C2
scope|Nur Lena hat den Text geprüft. (restrict the person) ___ Lena hat den Text geprüft.|Nur
cleft|Es ist die Kollegin, ___ den Bericht schrieb. (relative subject)|die
nominal|Die Auswertung der Messungen durch ___ Kommission dauert. (definite accusative)|die
mood|Hätte er mehr Zeit, ___ er helfen. (werden, K II)|würde
report|Er sagt, er ___ morgen abreisen. (werden, K I)|werde
ellipsis|Mara prüft den Text, Paul die ___. (plural of Zahl)|Zahlen
register|Die Daten legen nahe, dass die Annahme ___ sein könnte. (use adjective zutreffend)|zutreffend
negscope|Sie kommt nicht heute, ___ morgen. (contrast)|sondern
genrel|Der Autor, ___ Buch erscheint, liest vor. (genitive relative)|dessen
clusters|Ich weiß, dass er hat arbeiten ___. (müssen, Ersatzinfinitiv)|müssen
concess|Selbst wenn er käme, ___ ich hier. (bleiben, K II)|bliebe
contrast|Die These ist plausibel. Gleichwohl fehlen ___ Belege. (its, plural)|ihre
attribute|Die sorgfältig geprüft___ Ergebnisse liegen vor. (adjective ending)|en
parallel|Das Ziel ist, Daten zu prüfen und Fehler ___ vermeiden. (marker)|zu
correlate|Ich finde ___ wichtig, dass wir prüfen. (anticipatory pronoun)|es
modal|Wir hätten früher beginnen ___. (können, infinitive)|können
genitive-chains|Die Bewertung der Qualität ___ Messungen beginnt. (definite plural genitive)|der
scopeverb|Den Bericht ___ die Kolleginnen geprüft. (haben, perfect)|haben
infgroup|Der Wunsch, früher ___ gehen, blieb unerfüllt. (marker)|zu
hyphen|Die ___ gilt ab morgen. (EU + Richtlinie, spelling)|EU-Richtlinie
capital|Beim ___ hilft ein Wörterbuch. (lesen, nominalized)|Lesen
scopefocus|Nicht die Kosten, ___ die Risiken sind entscheidend. (contrastive connector)|sondern
paraphrase|Den Vorschlag ___ wir morgen. (prüfen, present)|prüfen
ellipsis-extra|Anna liest den Bericht, Ben die ___. (plural of Notiz)|Notizen
nominal-extra|Die von der Leitung geprüft___ Anträge liegen vor. (adjective ending)|en
`;
function parse(){const out=new Map();let level='';for(const line of data.trim().split('\n')){
 if(line.startsWith('@')){level=line.slice(1).toLowerCase();continue}
 const [slug,prompt,answer]=line.split('|');out.set(level+'-'+slug,{prompt,answer});
}return out}
const contexts=parse(),api={contexts};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioGrammarContexts=api;
})(globalThis);
