(function(){
var i=document.getElementById('gsearch');if(!i)return;
var sec=i.closest('.sec'),res=document.getElementById('gres'),clr=document.getElementById('gclear'),c2=document.getElementById('gclear2');
var mq=matchMedia('(max-width:480px)'),tot=+(res.getAttribute('data-total')||0);
function A(n){return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
function N(s){return String(s).replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase().trim()}
function C(){return [].slice.call(sec.querySelectorAll('details.role'))}
function ap(){
var s=N(i.value),c=0,h=decodeURIComponent(location.hash.slice(1)),t=h&&h!=='gsearch'?document.getElementById(h.indexOf('g-')===0?h:'g-'+h):null;
C().forEach(function(d){var ok=!s||(d.getAttribute('data-q')||'').indexOf(s)>-1;d.hidden=!ok;var w=d.parentElement;if(w&&w!==sec)w.hidden=!ok;if(ok)c++});
if(mq.matches)C().forEach(function(d){if(!d.hidden)d.open=!!(s&&c===1)||d===t});
var ix=sec.querySelector('.gindex');if(ix)ix.hidden=!!s;
res.textContent=s?(c?A(c)+' نتيجة':'مفيش مصطلح بالاسم ده. جرّب كلمة أقصر.'):A(tot)+' مصطلح';
clr.hidden=!i.value;c2.hidden=!!(c||!s);
}
function cl(){i.value='';ap();i.focus()}
i.addEventListener('input',ap);
i.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();cl()}});
clr.addEventListener('click',cl);
c2.addEventListener('click',cl);
mq.addEventListener('change',ap);
addEventListener('hashchange',function(){var h=decodeURIComponent(location.hash.slice(1));if(!h)return;if(h==='gsearch'){i.focus();return}if(i.value){i.value='';ap()}});
if(location.hash==='#gsearch')i.focus();
ap();
})();
