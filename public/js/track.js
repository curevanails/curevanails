(function(d,n){
if(n.doNotTrack=="1"||n.globalPrivacyControl)return;
function s(a,m){try{n.sendBeacon("/api/event",JSON.stringify({name:a,path:location.pathname,q:location.search.slice(0,200),meta:m}))}catch(e){}}
d.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest("[data-ev]");t&&s(t.getAttribute("data-ev"),t.getAttribute("data-ev-m")||void 0)});
d.addEventListener("cv:track",function(e){var x=e.detail||{};x.name&&s(x.name,x.meta)});
})(document,navigator);
