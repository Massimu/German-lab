/* Original guided speaking prompts. Recordings never enter the profile or
   network. Model answers are examples for self-comparison. */
(function(root){
'use strict';
const source=`
@A1
Introduce yourself|a1-address|Say your name, where you live and which language you speak.|Guten Tag, ich heiße Alex. Ich wohne in Bonn und spreche Deutsch.
Order a drink|a1-indef|Order a coffee politely and ask the price.|Ich möchte einen Kaffee, bitte. Wie viel kostet er?
Arrange a time|a1-time|Suggest meeting at nine tomorrow.|Treffen wir uns morgen um neun Uhr?
@A2
Explain an absence|a2-weil|Explain why you cannot come today.|Ich kann heute nicht kommen, weil ich krank bin.
Describe a journey|a2-direction|Describe how you get to the station and where you wait.|Ich gehe zum Bahnhof und warte dort auf den Zug.
Ask about a booking|a2-ob|Ask whether a room is still available.|Können Sie mir sagen, ob noch ein Zimmer frei ist?
@B1
Make a suggestion|b1-condition|Suggest what you would do with an extra free day.|Wenn ich einen Tag frei hätte, würde ich ans Meer fahren.
Explain a delay|b1-pluperf|Explain what had happened before you arrived late.|Ich hatte den Bus verpasst, bevor ich zum Bahnhof kam.
Discuss a plan|b1-concession|Acknowledge bad weather and suggest an activity anyway.|Obwohl es regnet, können wir spazieren gehen.
@B2
Report a statement|b2-reported|Report that a speaker says the measure is effective.|Die Sprecherin erklärt, die Maßnahme sei wirksam.
Weigh a proposal|b2-contrast|Acknowledge lower costs while mentioning extra work.|Die Kosten sinken zwar, allerdings steigt zunächst der Aufwand.
Express regret|b2-irrealis|Describe what you would have done if you had known.|Wenn ich das gewusst hätte, wäre ich früher gekommen.
@C1
Qualify a claim|c1-modal|Describe an inference from incomplete data with an appropriate modal.|Die Abweichung dürfte mit der Messdauer zusammenhängen.
Present a formal requirement|c1-seinzu|Explain that the figures must be checked before approval.|Die Zahlen sind vor der Freigabe zu prüfen.
Report an objection|c1-reportedtime|Report that a colleague says the team has already finished.|Die Kollegin erklärte, das Team habe die Arbeit bereits abgeschlossen.
@C2
Distinguish scope|c2-negscope|Clarify that the application, not the method, is disputed.|Nicht die Methode, sondern ihre Anwendung ist strittig.
Evaluate evidence|c2-modal|Explain cautiously that a finding supports a hypothesis without proving it.|Der Befund könnte die Hypothese stützen, ohne sie abschließend zu beweisen.
Reformulate a concession|c2-concess|Concede that a thesis is plausible while saying it remains unproven.|So plausibel die These auch sein mag, sie bleibt unbewiesen.
`;
function parse(){let level='',items=[];for(const line of source.trim().split('\n')){
 if(line.startsWith('@')){level=line.slice(1);continue}
 const [title,topic,prompt,model]=line.split('|');items.push({id:'speak:'+level+':'+items.filter(x=>x.level===level).length,level,title,topic,prompt,model});
}return items}
const items=parse();
const api={items};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioSpeaking=api;
})(globalThis);
