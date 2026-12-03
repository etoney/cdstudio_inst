/* CD Music Theory 2.0.0 - lesson runtime.
 * Each lesson renders into a shadow root on its .cdm-course host. The lesson's own scripts
 * (cd-course.js, cd-level.js and the lesson code) run together with a document that points
 * at the shadow root. All five parts show as one scrolling page with a chapter bar.
 */
(function(){
"use strict";
function makeDoc(R){var d=document;return{
 querySelector:function(s){return R.querySelector(s)},querySelectorAll:function(s){return R.querySelectorAll(s)},getElementById:function(i){return R.getElementById(i)},
 createElement:function(t,o){return d.createElement(t,o)},createElementNS:function(n,t){return d.createElementNS(n,t)},createTextNode:function(t){return d.createTextNode(t)},createDocumentFragment:function(){return d.createDocumentFragment()},
 addEventListener:function(a,b,c){return d.addEventListener(a,b,c)},removeEventListener:function(a,b,c){return d.removeEventListener(a,b,c)},dispatchEvent:function(e){return d.dispatchEvent(e)},
 get activeElement(){return R.activeElement||d.activeElement},get body(){return d.body},get documentElement(){return d.documentElement},get hidden(){return d.hidden},get visibilityState(){return d.visibilityState},
 head:{insertAdjacentHTML:function(p,h){var t=d.createElement("template");t.innerHTML=h;R.appendChild(t.content)},appendChild:function(n){return R.appendChild(n)}}
}}
function AB(){var ab=document.getElementById("wpadminbar");return(ab&&getComputedStyle(ab).position==="fixed")?ab.offsetHeight:0}
function chapters(H,R,api){
 var views=[].slice.call(R.querySelectorAll(".view")),parts=R.getElementById("parts");if(!views.length)return null;
 H.classList.add("cdc-scroll");
 var bar=document.createElement("nav");bar.className="cdr-chbar";bar.setAttribute("aria-label","Lesson chapters");
 var links=views.map(function(v,i){var id=v.id.replace(/^v-/,""),a=document.createElement("a");a.href="#"+id;a.innerHTML="<b>"+("0"+(i+1)).slice(-2)+"</b><span>"+id+"</span>";a.addEventListener("click",function(e){e.preventDefault();go(i)});bar.appendChild(a);return a});
 document.body.appendChild(bar);
 function go(i){scrollTo({top:Math.max(0,views[i].getBoundingClientRect().top+scrollY-AB()-bar.offsetHeight-14),behavior:"smooth"})}
 function idx(id){for(var i=0;i<views.length;i++)if(views[i].id==="v-"+id)return i;return -1}
 var last=-1;
 function update(){var ab=AB();bar.style.top=ab+"px";var line=ab+bar.offsetHeight+innerHeight*.25,cur=0;
  views.forEach(function(v,i){if(v.getBoundingClientRect().top<=line)cur=i});
  var show=parts?parts.getBoundingClientRect().bottom<ab:true,hr=H.getBoundingClientRect();if(hr.bottom<ab+120)show=false;
  bar.classList.toggle("on",show);
  var done=api.done();
  links.forEach(function(a,i){a.classList.toggle("is-cur",i===cur);if(i===cur)a.setAttribute("aria-current","step");else a.removeAttribute("aria-current");a.classList.toggle("is-done",!!done[views[i].id.replace(/^v-/,"")])});
  if(cur!==last){last=cur;api.show(views[cur].id.replace(/^v-/,""))}}
 if(parts)parts.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-v]");if(!b)return;var i=idx(b.dataset.v);if(i>=0){e.preventDefault();e.stopPropagation();go(i)}},true);
 addEventListener("scroll",update,{passive:true});addEventListener("resize",update);setInterval(update,1200);update();
 var h=location.hash.slice(1);if(idx(h)>0)setTimeout(function(){go(idx(h))},350);
 return{go:go,sel:function(s){var i=-1;if(s==="#parts")i=idx(location.hash.slice(1));else{var el=R.querySelector(s);if(el){var v=el.closest(".view");i=views.indexOf(v)}}if(i>=0)go(i)}};
}
function linkCourses(R,H){var map={};try{map=JSON.parse(H.getAttribute("data-links")||"{}")}catch(e){}
 [].forEach.call(R.querySelectorAll("button[disabled]"),function(b){var m=/Lesson (\d+\.\d+)/.exec(b.textContent);if(!m||!map[m[1]])return;var a=document.createElement("a");a.className="cd-button big is-on";a.href=map[m[1]];a.textContent="Start Lesson "+m[1]+" →";b.parentNode.replaceChild(a,b)})}
function mount(H){
 if(H.shadowRoot)return;var tp=H.querySelector("template"),src=H.querySelector('script[type="text/x-cd-course"]');if(!tp||!src)return;
 var R=H.attachShadow({mode:"open"});R.appendChild(tp.content.cloneNode(true));
 var ch=null,api={show:function(){},done:function(){return{}}};
 var code=src.textContent.replace(/window\.scrollTo\(\{top:\$\('([^']+)'\)\.offsetTop-10,behavior:'smooth'\}\)/g,"CDGO('$1')");
 code+="\n;CDAPI.show=function(v){try{show(v)}catch(e){}};CDAPI.done=function(){try{return partsDone()}catch(e){return{}}};";
 try{new Function("document","CDGO","CDAPI",code)(makeDoc(R),function(s){if(ch)ch.sel(s)},api)}catch(e){if(window.console)console.error("CD lesson",e)}
 linkCourses(R,H);ch=chapters(H,R,api);
}
function all(){[].forEach.call(document.querySelectorAll(".cdm-course"),mount)}
all();if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",all);
})();
