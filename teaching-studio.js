/* Teaching sequences use the existing grammar references. Authored checks have
   stable IDs so mistakes, flashcards and encrypted progress can be revisited. */
(function(root){
'use strict';
const lab=typeof module!=='undefined'&&module.exports?require('./grammar-lab.js'):root.StudioGrammarLab;
// Each check contains a prompt, choices, correct answer, hint and explanation.
// Transfer tasks are self-assessed against a model and a short checklist.
const packs={
 def:{
 goal:'Choose a definite article using the noun’s gender and role.',
 steps:['Identify the noun and its dictionary gender.','Find its role in the sentence.','Read the matching case and gender in the table.'],
 contrast:['Der Hund sieht den Mann.','Den Hund sieht der Mann.','The first noun is not always the subject. Der marks the masculine subject and den the direct object.'],
 checks:[
 ['Ich sehe ___ Hund.',['der','den','dem'],'den','Look for the direct object.','Hund is masculine and is the direct object, so use den.'],
 ['Ich helfe ___ Kind.',['das','dem','des'],'dem','Helfen takes a dative object.','Kind is neuter. The dative definite article is dem.']],
 transfer:'Write two sentences about a person and a dog. Make the dog the subject once and the object once.',
 model:'Der Hund sieht den Mann. Der Mann sieht den Hund.',criteria:['Use der for the masculine subject.','Use den for the masculine direct object.']
 },
 v2:{
 goal:'Place the finite verb in the second position of a main clause.',
 steps:['Choose the first sentence element. It can contain several words.','Put the conjugated verb immediately after that element.','Place the remaining elements after the verb.'],
 contrast:['Am Montag lerne ich Deutsch.','Ich lerne am Montag Deutsch.','Both sentences are possible. Am Montag occupies one position, so lerne remains second.'],
 checks:[
 ['Start with Heute.',['Heute ich arbeite.','Heute arbeite ich.','Heute ich arbeiten.'],'Heute arbeite ich.','The finite verb belongs after Heute.','Heute occupies the first position and arbeite the second.'],
 ['Which sentence has correct main-clause order?',['Im Büro arbeitet sie.','Im Büro sie arbeitet.','Im Büro sie arbeiten.'],'Im Büro arbeitet sie.','Treat Im Büro as one element.','Im Büro is one element followed by the finite verb arbeitet.']],
 transfer:'Write a sentence about your day beginning with a time expression.',
 model:'Am Abend lerne ich Deutsch.',criteria:['Start with a time expression.','Place the finite verb second.']
 },
 ein:{
 goal:'Use an indefinite article for a singular noun introduced as non-specific.',
 steps:['Check the noun’s gender.','Identify the case.','Choose the ein-form; there is no plural of ein.'],
 contrast:['Ein Hund wartet.','Ich sehe einen Hund.','The masculine nominative ein becomes einen in the accusative.'],
 checks:[
 ['Ich kaufe ___ Apfel.',['ein','einen','einem'],'einen','Apfel is masculine and is being bought.','The direct object takes the masculine accusative einen.'],
 ['___ Kind spielt.',['Ein','Einen','Einem'],'Ein','The child is the subject.','Neuter nominative uses ein.']],
 transfer:'Introduce a new object and then say where it is.',
 model:'Ein Buch liegt hier. Das Buch liegt auf dem Tisch.',criteria:['Use an indefinite article on first mention.','Use a definite article when referring back.']
 },
 'two-way':{
 goal:'Distinguish location from a directed destination with two-way prepositions.',
 steps:['Identify the preposition, such as in or auf.','Ask whether the phrase describes a location or a destination.','Use dative for location and accusative for a directed destination.'],
 contrast:['Ich bin in der Küche.','Ich gehe in die Küche.','The first describes a location. The second describes movement into the kitchen. Movement within a location can still take dative.'],
 checks:[
 ['Ich bin in ___ Küche.',['die','der','den'],'der','Where are you?','A location with in takes dative here: in der Küche.'],
 ['Ich stelle die Tasse auf ___ Tisch.',['dem','den','des'],'den','The cup is placed onto the table.','A directed destination uses accusative: auf den Tisch.']],
 transfer:'Describe where a book is and where you put it.',
 model:'Das Buch liegt auf dem Tisch. Ich lege es auf den Tisch.',criteria:['Use dative for the location.','Use accusative for the destination.']
 },
 subordinate:{
 goal:'Place the finite verb at the end of a subordinate clause introduced by weil or dass.',
 steps:['Identify the subordinating conjunction.','Find the finite verb in the subordinate clause.','Move it to the end of that clause.'],
 contrast:['Ich bleibe zu Hause, weil es regnet.','Es regnet, deshalb bleibe ich zu Hause.','Weil introduces a subordinate clause. Deshalb occupies the first position in a main clause.'],
 checks:[
 ['Ich bleibe hier, weil …',['ich bin müde.','ich müde bin.','bin ich müde.'],'ich müde bin.','Weil sends the finite verb to the end.','Bin is the finite verb and closes the subordinate clause.'],
 ['Ich weiß, dass …',['er kommt morgen.','er morgen kommt.','kommt er morgen.'],'er morgen kommt.','Find the finite verb kommt.','In the dass-clause, kommt normally comes last.']],
 transfer:'Explain a decision with weil.',
 model:'Ich lerne Deutsch, weil ich in Deutschland arbeite.',criteria:['Use weil to give a reason.','Put the finite verb at the end of the subordinate clause.']
 },
 'adj-mixed':{
 goal:'Choose adjective endings after ein-words.',
 steps:['Identify case, gender and number.','Check whether the determiner already marks the case and gender.','Use a strong ending where the ein-word lacks one, otherwise use the weak ending.'],
 contrast:['Ein kleines Kind schläft.','Das kleine Kind schläft.','Ein has no neuter nominative ending here, so kleines supplies -es. After das, use -e.'],
 checks:[
 ['Ich sehe einen klein___ Hund.',['er','en','es'],'en','Einen already marks masculine accusative.','The adjective takes the weak ending -en.'],
 ['Ein klein___ Kind spielt.',['es','en','e'],'es','Ein has no visible neuter nominative ending.','Kleines supplies the strong ending -es.']],
 transfer:'Describe a small house and a small dog using ein.',
 model:'Ein kleines Haus steht dort. Ich sehe einen kleinen Hund.',criteria:['Use -es with neuter nominative after ein.','Use -en with masculine accusative after einen.']
 },
 relative:{
 goal:'Choose a relative pronoun from the antecedent and its role in the relative clause.',
 steps:['Find the noun being described.','Determine the pronoun’s role inside the relative clause.','Choose the matching gender and case, then put the finite verb last.'],
 contrast:['Das ist der Mann, der mich kennt.','Das ist der Mann, den ich kenne.','The antecedent is masculine in both. The pronoun is a subject in the first clause and an object in the second.'],
 checks:[
 ['Das ist die Frau, ___ mir hilft.',['die','der','den'],'die','The woman is the subject of hilft.','Feminine nominative is die.'],
 ['Das ist der Mann, ___ ich helfe.',['der','den','dem'],'dem','Helfen takes dative.','The masculine dative relative pronoun is dem.']],
 transfer:'Describe a person who helps you using a relative clause.',
 model:'Das ist die Kollegin, die mir hilft.',criteria:['Match the pronoun to the antecedent.','Place the finite verb at the end.']
 },
 passive:{
 goal:'Distinguish a process passive from a state passive.',
 steps:['Decide whether you describe an action or a resulting state.','For a process use werden plus past participle.','For a state use sein plus past participle.'],
 contrast:['Die Tür wird geöffnet.','Die Tür ist geöffnet.','Wird geöffnet describes the action. Ist geöffnet describes the resulting state.'],
 checks:[
 ['The door is being opened.',['Die Tür ist geöffnet.','Die Tür wird geöffnet.','Die Tür hat geöffnet.'],'Die Tür wird geöffnet.','The action is in progress.','Werden plus participle expresses the process passive.'],
 ['The window is already closed.',['Das Fenster wird schon geschlossen.','Das Fenster ist schon geschlossen.','Das Fenster hat schon schließen.'],'Das Fenster ist schon geschlossen.','The sentence describes the result.','Sein plus participle describes the state.']],
 transfer:'Describe a document being checked and its checked state.',
 model:'Das Dokument wird geprüft. Das Dokument ist geprüft.',criteria:['Use werden for the process.','Use sein for the resulting state.']
 },
 conditional:{
 goal:'Express hypothetical situations with Konjunktiv II.',
 steps:['Decide whether the situation is hypothetical.','Choose a Konjunktiv II form or würde plus infinitive.','In a wenn-clause put the finite verb at the end.'],
 contrast:['Wenn ich Zeit habe, komme ich.','Wenn ich Zeit hätte, käme ich.','Habe describes an open condition. Hätte and käme mark a hypothetical situation.'],
 checks:[
 ['If I had time …',['Wenn ich Zeit habe …','Wenn ich Zeit hätte …','Wenn ich Zeit haben …'],'Wenn ich Zeit hätte …','Use the hypothetical form of haben.','Hätte marks the hypothetical condition.'],
 ['Choose a hypothetical request.',['Könnten Sie mir helfen?','Können Sie mir geholfen?','Könnten Sie mir helfen würden?'],'Könnten Sie mir helfen?','Use the Konjunktiv II of können.','Könnten Sie is a conventional polite request.']],
 transfer:'Write a hypothetical sentence about having more time.',
 model:'Wenn ich mehr Zeit hätte, würde ich öfter lesen.',criteria:['Use hätte or another Konjunktiv II form.','Use a suitable hypothetical result.']
 },
 reported:{
 goal:'Report another speaker’s statement with Konjunktiv I where appropriate.',
 steps:['Identify the original speaker and statement.','Use a reporting frame if needed.','Choose Konjunktiv I, often sei or habe, to signal reported speech.'],
 contrast:['Er sagt: „Ich bin müde.“','Er sagt, er sei müde.','Sei reports the statement. In everyday speech, indicative forms are also common.'],
 checks:[
 ['Sie sagt: „Ich bin krank.“',['Sie sagt, sie sei krank.','Sie sagt, sie wäre gewesen krank.','Sie sagt, sie sind krank.'],'Sie sagt, sie sei krank.','Use Konjunktiv I of sein.','Sei is the third-person singular Konjunktiv I form.'],
 ['Er sagt: „Ich habe Zeit.“',['Er sagt, er habe Zeit.','Er sagt, er hätten Zeit.','Er sagt, er bin Zeit.'],'Er sagt, er habe Zeit.','Use Konjunktiv I of haben.','Habe is the third-person singular form.']],
 transfer:'Report a colleague’s statement about a deadline.',
 model:'Die Kollegin erklärt, sie brauche mehr Zeit.',criteria:['Identify the source.','Use an appropriate reported-speech form.']
 },
 purpose:{
 goal:'Express purpose using damit or um … zu.',
 steps:['Identify the intended goal.','Use um … zu when the understood subject is shared.','Use damit for a finite purpose clause, especially with a different subject.'],
 contrast:['Ich spreche langsam, um zu helfen.','Ich spreche langsam, damit du mich verstehst.','The second clause has its own subject, du.'],
 checks:[
 ['Ich lerne, ___ die Prüfung zu bestehen.',['um','weil','obwohl'],'um','The infinitive with zu expresses purpose.','Um introduces a purpose infinitive.'],
 ['Ich schreibe auf, ___ du es später liest.',['damit','um','denn zu'],'damit','The subordinate clause has its own subject.','Damit introduces a finite purpose clause.']],
 transfer:'Explain why you write down new words.',
 model:'Ich schreibe neue Wörter auf, um sie später zu wiederholen.',criteria:['State the intended goal.','Use um … zu or damit correctly.']
 },
 concessive:{
 goal:'Express a concession while retaining the main claim.',
 steps:['Identify the expected obstacle.','Introduce the concession with obwohl or a suitable alternative.','Keep the main claim clear and check verb position.'],
 contrast:['Obwohl es regnet, gehen wir hinaus.','Es regnet. Trotzdem gehen wir hinaus.','Obwohl introduces a subordinate clause; trotzdem can introduce a main clause.'],
 checks:[
 ['Obwohl es ___, gehen wir hinaus.',['regnet','es regnet','regnen'],'regnet','The finite verb ends the obwohl clause.','Regnet is the finite verb and comes last.'],
 ['Es ist kalt. Trotzdem ___ .',['wir gehen hinaus','gehen wir hinaus','wir hinaus gehen'],'gehen wir hinaus','Trotzdem occupies the first position.','The finite verb gehen follows trotzdem.']],
 transfer:'Write a concession about a difficult task.',
 model:'Obwohl die Aufgabe schwierig ist, versuche ich es noch einmal.',criteria:['Name the obstacle.','State the unexpected result with correct word order.']
 },
 nominal:{
 goal:'Move between verbal and nominal styles while preserving meaning.',
 steps:['Identify the action and its participants.','Choose a suitable noun for the action.','Express participants clearly and check whether a verb is easier to read.'],
 contrast:['Wir prüfen die Daten.','Die Prüfung der Daten erfolgt morgen.','The nominal version packages the action as Prüfung. The verbal version is often more direct.'],
 checks:[
 ['Choose the noun corresponding to prüfen.',['die Prüfung','die Prüfen','der geprüft'],'die Prüfung','Look for the action noun.','Prüfung names the process of checking.'],
 ['Which version uses a verbal style?',['Die Durchführung der Prüfung erfolgt morgen.','Wir prüfen morgen.','Die Prüfung erfolgt morgen.'],'Wir prüfen morgen.','Find a finite action verb.','Prüfen expresses the action directly.']],
 transfer:'Rewrite a sentence about evaluating results in both styles.',
 model:'Wir bewerten die Ergebnisse. Die Bewertung der Ergebnisse erfolgt durch das Team.',criteria:['Preserve the action and participants.','Compare clarity and information focus.']
 },
 focus:{
 goal:'Use the first position to manage information focus.',
 steps:['Identify what the listener already knows.','Choose the element to foreground.','Keep the finite verb in second position in the main clause.'],
 contrast:['Wir besprechen den Plan morgen.','Den Plan besprechen wir morgen.','Fronting den Plan makes it the topic without changing its accusative role.'],
 checks:[
 ['Front den Plan.',['Den Plan wir besprechen morgen.','Den Plan besprechen wir morgen.','Den Plan besprechen morgen wir.'],'Den Plan besprechen wir morgen.','The finite verb stays second.','Den Plan occupies the first position, besprechen the second.'],
 ['In “Morgen prüfen wir die Daten”, what is foregrounded?',['Time','The object','The agent'],'Time','Look at the first element.','Morgen sets the time frame.']],
 transfer:'Rewrite a sentence with the object in first position.',
 model:'Wir prüfen den Bericht heute. Den Bericht prüfen wir heute.',criteria:['Front the object.','Keep the finite verb second.']
 },
 'complex-order':{
 goal:'Read and build subordinate clauses with modal perfect verb clusters.',
 steps:['Identify the finite auxiliary and the infinitives.','Recognize the Ersatzinfinitiv in a modal perfect.','In standard subordinate order, place the finite auxiliary before the infinitive cluster in this construction.'],
 contrast:['Ich habe arbeiten müssen.','… weil ich habe arbeiten müssen.','The modal perfect uses two infinitives. In this subordinate construction habe precedes them.'],
 checks:[
 ['Choose the standard order after weil.',['weil ich arbeiten müssen habe','weil ich habe arbeiten müssen','weil ich arbeiten gemusst habe'],'weil ich habe arbeiten müssen','Look for the auxiliary before the two infinitives.','With the Ersatzinfinitiv, habe precedes arbeiten müssen.'],
 ['Complete: Er hat lange arbeiten ___.',['gemusst','müssen','müsste'],'müssen','The modal accompanies another infinitive.','The modal uses the Ersatzinfinitiv müssen.']],
 transfer:'Write a main clause and a weil-clause with a modal in the perfect.',
 model:'Ich habe länger arbeiten müssen. Ich bin müde, weil ich länger habe arbeiten müssen.',criteria:['Use the auxiliary haben.','Place the auxiliary before the infinitive cluster in the weil-clause.']
 },
 precision:{
 goal:'Distinguish the scope of a modifier or negation.',
 steps:['Identify the phrase the modifier applies to.','Compare plausible alternative scopes.','Rephrase explicitly when the intended reading is ambiguous.'],
 contrast:['Nicht alle Ergebnisse sind zuverlässig.','Alle Ergebnisse sind nicht zuverlässig.','Nicht alle explicitly means at least some may be unreliable. The second can be ambiguous and benefits from a clearer formulation.'],
 checks:[
 ['Which sentence explicitly means some results may be unreliable?',['Nicht alle Ergebnisse sind zuverlässig.','Kein Ergebnis ist zuverlässig.','Alle Ergebnisse sind zuverlässig.'],'Nicht alle Ergebnisse sind zuverlässig.','Look for negation of the universal quantifier.','Nicht alle denies that every result is reliable.'],
 ['Which wording clearly denies reliability for every result?',['Nicht alle Ergebnisse sind zuverlässig.','Keines der Ergebnisse ist zuverlässig.','Einige Ergebnisse sind zuverlässig.'],'Keines der Ergebnisse ist zuverlässig.','Choose an explicit universal negative.','Keines denies reliability for any result.']],
 transfer:'Write two unambiguous claims with different scopes of negation.',
 model:'Nicht alle Messungen sind gültig. Keine der Kontrollmessungen ist gültig.',criteria:['Make the scope of negation explicit.','Preserve the intended distinction between some and none.']
 },
 'scope-negation':{
 goal:'Clarify which part of a statement is negated.',
 steps:['Identify the claim and the focus of nicht.','Compare sentence negation with constituent negation.','Use a contrast with sondern when it clarifies the focus.'],
 contrast:['Ich habe das Buch nicht gelesen.','Ich habe nicht das Buch, sondern den Artikel gelesen.','The second explicitly contrasts the object.'],
 checks:[
 ['Which sentence explicitly contrasts the object?',['Ich habe das Buch nicht gelesen.','Ich habe nicht das Buch, sondern den Artikel gelesen.','Ich lese heute nicht.'],'Ich habe nicht das Buch, sondern den Artikel gelesen.','Look for sondern and a replacement object.','Nicht das Buch is contrasted with den Artikel.'],
 ['Complete the contrast: nicht heute, ___ morgen.',['aber','sondern','weil'],'sondern','A negated alternative is replaced.','Sondern introduces the replacement after negation.']],
 transfer:'Correct a mistaken detail using nicht … sondern.',
 model:'Ich komme nicht am Dienstag, sondern am Mittwoch.',criteria:['Negate the incorrect detail.','Introduce the replacement with sondern.']
 },
 'complex-report':{
 goal:'Attribute claims while maintaining appropriate distance.',
 steps:['Identify who makes the claim.','Choose a reporting verb or source phrase.','Use an appropriate mood and make uncertainty explicit when needed.'],
 contrast:['Die Studie zeigt, dass die Werte steigen.','Laut dem Bericht seien die Werte gestiegen.','The second attributes the claim to the report and marks reported speech. The first presents the finding more directly.'],
 checks:[
 ['Which wording explicitly attributes a claim?',['Die Werte steigen bestimmt.','Laut dem Bericht seien die Werte gestiegen.','Die Werte sind einfach gestiegen.'],'Laut dem Bericht seien die Werte gestiegen.','Look for the source phrase.','Laut dem Bericht identifies the source; seien marks reported speech.'],
 ['Choose the Konjunktiv I form.',['er ist','er sei','er wäre gewesen'],'er sei','Find the reported-speech form of sein.','Sei is Konjunktiv I; wäre is Konjunktiv II.']],
 transfer:'Report a claim from a hypothetical report with clear attribution.',
 model:'Dem Bericht zufolge sei die Stichprobe zu klein gewesen.',criteria:['Name the source.','Use a consistent reporting form and preserve the time reference.']
 }
};
function all(){return lab.charts.map(c=>({id:c.id,level:c.level,title:c.title,authored:!!packs[c.id]}))}
function lesson(id){
 const chart=lab.byId.get(id);if(!chart)return null;
 const p=packs[id];
 const checks=(p?.checks||[]).map(([prompt,choices,answer,hint,explanation],i)=>({
  skill:'Grammatik',id:'teach:'+id+':'+i,level:chart.level,prompt,choices,answer,hint,explanation
 }));
 return {id,chart,authored:!!p,goal:p?.goal||'Understand and apply '+chart.title.toLowerCase()+'.',
  steps:p?.steps||['Read the rule and identify the form in the example.','Find the matching row and column in the reference.','Try a form without looking, then compare your answer.'],
  contrast:p?.contrast||null,checks,forms:lab.questions(chart),
  transfer:p?.transfer||'Write a new sentence using the pattern in the example.',
  model:p?.model||chart.example,criteria:p?.criteria||['Use the target pattern accurately.','Compare your sentence with the reference and check word order.']};
}
function find(id){
 const m=/^teach:([\p{L}\p{N}_-]+):(\d+)$/u.exec(id||'');if(!m)return null;
 return lesson(m[1])?.checks[Number(m[2])]||null;
}
const api={all,lesson,find};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioTeaching=api;
})(globalThis);
