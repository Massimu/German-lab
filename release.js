/* Every shell URL includes the release ID. Old workers only have unversioned
   assets cached, so a new HTML document cannot get the old JavaScript. */
(function(root){
 'use strict';
 const version='v18';
 const asset=path=>{const url=new URL(path,document.baseURI);url.searchParams.set('release',version);return url.href};
 root.StudioRelease={version,asset};
})(globalThis);
