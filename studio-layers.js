/* Shared navigation model. Routes keep their existing IDs so saved sessions
   and encrypted learning history remain compatible. */
(function(root){
'use strict';
const groups={
 today:{label:'Today',home:'Start',tabs:[]},
 learn:{label:'Learn',home:'Course',tabs:[['Course','Course'],['Wörter','Words'],['Grammatik','Grammar'],['Wissen','Knowledge'],['Teaching studio','Teaching studio'],['Mission studio','Missions']]},
 practice:{label:'Practice',home:'Training',tabs:[['Training','Overview'],['Skill studio','Skills'],['Coach','Coach'],['Review','Review'],['Workbook','Workbook'],['Assessment studio','Assessment'],['Fehler','Mistakes']]},
 progress:{label:'Progress',home:'Fortschritt',tabs:[['Fortschritt','Overview'],['Review','Review'],['Fehler','Mistakes']]},
 studio:{label:'Studio',home:'More',tabs:[['More','Overview'],['KI Tutor','AI tutor'],['Quellen','Sources & privacy']]}
};
const groupFor={Start:'today',Course:'learn',Wörter:'learn',Grammatik:'learn',Wissen:'learn',Reader:'learn','Teaching studio':'learn','Mission studio':'learn',
 'Assessment studio':'practice',Training:'practice','Skill studio':'practice',Coach:'practice',Review:'practice',Workbook:'practice',Fehler:'practice',
 Fortschritt:'progress',More:'studio','KI Tutor':'studio',Quellen:'studio'};
const labels={'Assessment studio':'Assessment','Mission studio':'Missions',Start:'Today',Course:'Course',Wörter:'Words',Grammatik:'Grammar',Wissen:'Knowledge',Reader:'Learning passage','Teaching studio':'Teaching studio',
 Training:'Practice','Skill studio':'Skill studio',Coach:'Coach',Review:'Review',Workbook:'Workbook',Fehler:'Mistakes',
 Fortschritt:'Progress',More:'More','KI Tutor':'AI tutor',Quellen:'Sources & privacy'};
const unitTabs=[['overview','Overview'],['phrases','Phrases'],['practice','Practice'],['reading','Read & write'],['grammar','Grammar'],['connections','Connections']];
function context(page,{unitTitle='',readerTitle=''}={}){
 const group=groups[groupFor[page]||'today'];
 const active=page==='Reader'?'Course':page;
 const crumbs=[{label:'Workspace',route:'Start'}];
 if(page!=='Start'){
  if(group.home!==active)crumbs.push({label:group.label,route:group.home});
  if(unitTitle||readerTitle)crumbs.push({label:labels[active],route:active});
  crumbs.push({label:readerTitle||unitTitle||labels[page]||page});
 }else crumbs[0]={label:'Today'};
 return {group:group.label,tabs:group.tabs,active,crumbs};
}
function validUnitTab(key){return unitTabs.some(t=>t[0]===key)?key:'overview'}
const validReaderTab=key=>['overview','read','vocabulary','write'].includes(key)?key:'overview';
const api={groups,context,unitTabs,validUnitTab,validReaderTab};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StudioLayers=api;
})(globalThis);
