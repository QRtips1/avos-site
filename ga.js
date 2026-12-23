window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
gtag('js',new Date());gtag('config','G-S6Y27FR4XR');
(function(){var lang=document.documentElement.lang||'';
document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a)return;
var h=a.getAttribute('href')||'';if(/^tel:/i.test(h))gtag('event','contact_phone',{language:lang});
else if(/wa\.me\/|api\.whatsapp\.com|whatsapp:/i.test(h))gtag('event','contact_whatsapp',{language:lang});},true);
var f=window.fetch;if(!f)return;window.fetch=function(i){var u=typeof i==='string'?i:(i&&i.url)||'';
return f.apply(this,arguments).then(function(r){try{if(/api\.web3forms\.com/.test(u)&&r.ok)gtag('event','generate_lead',{language:lang});}catch(_){}return r;});};})();
