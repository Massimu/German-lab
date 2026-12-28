/* Shared spaced-repetition rules and bilingual grammar labels. */
(function(root){
'use strict';
const english=`Main-clause word order
Yes/no questions
W-questions
Definite articles
Indefinite articles
Nominative and accusative
Personal pronouns
Regular present tense
Be and have
Separable verbs
Modal verbs
Negation with nicht and kein
Possessive articles
Dative prepositions
Two-way prepositions
Perfect with haben
Perfect with sein
Noun plurals
Dative objects
Dative and accusative objects
Two-way prepositions and direction
Clauses with weil
Dass and ob
Wenn and als
Past tense of sein and haben
Reflexive verbs
Comparatives
Superlatives
Adjectives after definite articles
Adjectives after ein-words
Infinitives with zu
Future I
Temporal clauses
Relative pronouns
Relative clauses with prepositions
Genitive
Weak noun declension
Subjunctive II with würde
Subjunctive II of sein and haben
Present passive
Past and perfect passive
Um zu and damit
Obwohl and trotzdem
Past perfect
Adjectives without articles
Verbs with prepositions
Pronominal adverbs
Indirect questions
Infinitive constructions
Subjunctive I
Alternative forms in reported speech
Unreal past
Future II
Stative passive
Passive with modal verbs
Participial modifiers
Nominalization
The more … the more
Concessive and result clauses
Double infinitives
Relative clauses with was
Prepositions with genitive
Modal verbs for assumptions
Impersonal passive
Passive alternatives
Expanded modifiers
Conditionals without wenn
Concessive alternatives
Perfect infinitive
Subjunctive in reporting
Nominal and verbal style
Noun-verb combinations
Prepositional relative connections
Infinitives with ohne
Modal distance
Double infinitives in subordinate clauses
Participial compression
Concessive modal particles
Information structure
Style and register
Ellipsis
Restrictive relative clauses
Complex conditions
Stylistic connections`.split('\n');
const explanations=["In a statement, the finite verb normally occupies the second sentence position.", "In a yes/no question, the finite verb usually comes first.", "A question word precedes the finite verb.", "Definite articles change with gender, number and case.", "Ein and eine change according to gender and case.", "The subject is usually nominative; a direct object is often accusative.", "Personal pronouns change form according to their case.", "Regular present endings are usually -e, -st, -t, -en, -t, -en.", "Sein and haben have irregular present forms.", "A separable prefix often moves to the end of a main clause.", "The modal verb is finite; the other verb usually goes at the end.", "Kein negates an indefinite noun; nicht negates other elements or the clause.", "Possessive articles such as mein take endings similar to ein.", "Aus, bei, mit, nach, seit, von and zu normally take the dative.", "Two-way prepositions often take dative for location and accusative for a destination.", "The perfect uses haben or sein plus the past participle.", "Many verbs of movement or change of state use sein in the perfect.", "Noun plurals vary and should be learned with the noun.", "Some verbs, such as helfen, require a dative object.", "With two noun objects, dative often precedes accusative; two pronouns usually reverse that order.", "A destination can take accusative; movement within a location can still take dative.", "In a clause introduced by weil, the finite verb usually comes last.", "Dass introduces a statement; ob introduces an indirect yes/no question.", "Als often marks a single past event; wenn marks a condition or repetition.", "War and hatte are common past forms in everyday German.", "A reflexive pronoun refers back to the subject.", "Comparatives often add -er, sometimes with an umlaut.", "The predicative superlative usually uses am plus -sten or -esten.", "After a definite article, adjective endings are mostly -e or -en.", "After ein-words, the adjective often carries the gender and case ending.", "With separable verbs, zu can appear between the prefix and verb stem.", "Werden plus an infinitive expresses the future or an assumption.", "Bevor, nachdem and während show how events relate in time.", "A relative pronoun agrees with its antecedent in gender and number; its role determines case.", "A preposition comes before the relative pronoun.", "Genitive can express possession; masculine and neuter nouns often add -s or -es.", "Many weak masculine nouns add -n or -en outside nominative singular.", "Würde plus an infinitive can express a hypothetical situation.", "Wäre and hätte are common forms for unreal situations.", "Werden plus a past participle forms the event passive.", "The past passive uses wurde; the perfect passive uses sein plus participle and worden.", "Um zu expresses purpose with a shared subject; damit can have different subjects.", "Obwohl introduces a subordinate clause; trotzdem is an adverb.", "Hatte or war plus a participle often marks an earlier past event.", "Without an article, the adjective usually carries the strong ending.", "Some verbs require a particular preposition and case.", "Darauf, damit and similar words can refer to things or situations.", "Indirect questions usually put the finite verb at the end.", "An expanded zu-infinitive requires a comma in certain constructions.", "Konjunktiv I often signals reported speech.", "Konjunktiv II can clarify reported speech when Konjunktiv I matches the indicative.", "Hätte or wäre plus a participle expresses an unreal past.", "Werden plus participle and haben or sein can express a completed future or assumption.", "Sein plus a participle often describes a resulting state.", "A modal passive combines a modal verb, a participle and werden.", "Participles before nouns take adjective endings.", "Verbs and adjectives can function as nouns and are then capitalized.", "Je introduces the first clause; desto or umso introduces the second.", "Obgleich marks a concession; sodass introduces a consequence.", "Modal verbs often use a replacement infinitive in the perfect.", "Was can refer to alles, etwas, nichts or an entire clause.", "Trotz, während and similar prepositions often take genitive in standard German.", "Modal verbs can express degrees of certainty; muss can mark a strong inference.", "Some intransitive activities allow an impersonal passive.", "Sich lassen plus an infinitive can express possibility.", "Expanded modifiers place extra information before the noun.", "Verb-first clauses can express a condition without wenn.", "Auch wenn and selbst wenn introduce a concession.", "A past participle with zu sein or zu haben forms a perfect infinitive.", "Formal reported speech often uses Konjunktiv I.", "Nominal style condenses actions into nouns; verbal style makes actions more explicit.", "Fixed noun-verb combinations are common in formal German.", "Woran, womit and worauf can refer to things or situations.", "Ohne zu and anstatt zu link actions to a missing or alternative circumstance.", "Konjunktiv II can signal distance, unreality or a cautious assessment.", "With an Ersatzinfinitiv, the finite auxiliary may precede the infinitives in a subordinate clause.", "Participial phrases can replace clauses when their reference is clear.", "Particles such as doch, eben and wohl affect the speaker’s stance.", "The first sentence position and stress help guide the listener’s focus.", "Formal writing often uses precise noun phrases and varied connections.", "Words may be omitted when their meaning is clear from context.", "Restrictive relative clauses identify a particular referent and are set off by commas.", "Verb-first clauses and vorausgesetzt, dass can express conditions.", "Indem often describes the means by which something happens."];
const ratings=['again','hard','good','easy'];
// Bounded, explainable intervals. Existing cards without history retain their
// current interval. Early practice cannot inflate a scheduled interval.
function schedule(old,rating,now=Date.now()){
 if(!ratings.includes(rating))throw Error('Ungültige Bewertung');
 const days=Math.max(0,Number(old?.days)||0);
 const ease=Math.min(3.1,Math.max(1.5,Number(old?.ease)||2.3));
 const lapses=Math.max(0,Number(old?.lapses)||0)+(rating==='again'?1:0);
 const reps=rating==='again'?0:Math.max(0,Number(old?.reps)||0)+1;
 const early=days>0&&Number.isFinite(old?.due)&&old.due>now&&Number.isFinite(old?.last);
 const adjustment=early&&rating==='easy'?0:({again:-.2,hard:-.15,good:0,easy:.15}[rating]);
 const nextEase=Math.min(3.1,Math.max(1.5,ease+adjustment));
 let next;
 if(rating==='again')next=0;
 else if(rating==='hard')next=Math.min(7,Math.max(1,Math.round((days||1)*.55)));
 else if(old?.rating==='again')next=rating==='easy'?3:1;
 else if(rating==='good')next=Math.max(3,Math.round((days||1)*nextEase));
 else next=Math.max(7,Math.round((days||1)*(nextEase+.9)));
 if(next&&early)
  next=Math.min(next,Math.max(1,Math.round(days)));
 next=Math.min(365,next);
 return {days:next,due:now+(next?next*86400000:600000),last:now,rating,ease:nextEase,lapses,reps};
}
function due(card,now=Date.now()){return !card||card.due<=now}
// Keep existing intervals and IDs. Scheduled cards have priority over new ones,
// even when they belong to an earlier study level.
function partition(items,cards,keyOf,now=Date.now()){
 const unique=[...new Map(items.map(q=>[keyOf(q),q])).values()],scheduled=[],fresh=[],later=[];
 for(const q of unique){const c=cards[keyOf(q)];if(!c)fresh.push(q);else if(c.due<=now)scheduled.push(q);else later.push(q)}
 scheduled.sort((a,b)=>cards[keyOf(a)].due-cards[keyOf(b)].due);
 return {scheduled,fresh,later};
}
function sessionPlan(groups,mode='mixed',limit=20){
 const n=Math.max(1,Math.min(30,Math.floor(limit)));
 if(mode==='due')return groups.scheduled.slice(0,n);
 if(mode==='new')return groups.fresh.slice(0,n);
 // Limit new material in a mixed review, leaving overdue material at the front.
 const scheduled=groups.scheduled.slice(0,n);
 return [...scheduled,...groups.fresh.slice(0,Math.min(8,n-scheduled.length))];
}
const api={english,explanations,schedule,due,ratings,partition,sessionPlan};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioReview=api;
})(globalThis);
