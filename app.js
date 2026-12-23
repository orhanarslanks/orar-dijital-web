(function(){
var CFG={
project:'gen-lang-client-0791999094',
db:'ai-studio-android-orarstud-ef0abb90-d9f0-402b-a22c-b21223c6595e',
owner:'uSACRToTORbaPnZnY6tXZo1YkjA3',
site:'site_main',
key:'orar_GmWZvhyluHV4BgURc2PJO2bx',
webhook:'',
defTheme:'dark',
ver:'my02ohfb'
};
var root=document.documentElement;
try{
var prevDef=localStorage.getItem('orar_theme_def');
if(prevDef!==CFG.defTheme){
localStorage.setItem('orar_theme_def',CFG.defTheme);
localStorage.removeItem('orar_theme');
root.setAttribute('data-theme',CFG.defTheme);
}else{
var saved=localStorage.getItem('orar_theme');
if(saved)root.setAttribute('data-theme',saved);
}
}catch(e){}
var themeBtn=document.getElementById('themeToggle');
if(themeBtn){
themeBtn.addEventListener('click',function(){
var cur=root.getAttribute('data-theme')==='light'?'dark':'light';
root.setAttribute('data-theme',cur);
try{localStorage.setItem('orar_theme',cur);}catch(e){}
});
}
var menuBtn=document.getElementById('menuToggle');
var nav=document.getElementById('navLinks');
if(menuBtn&&nav){
menuBtn.addEventListener('click',function(){nav.classList.toggle('open');});
}
document.querySelectorAll('.faq-q').forEach(function(btn){
btn.addEventListener('click',function(){
btn.parentElement.classList.toggle('open');
});
});
document.querySelectorAll('.blk-copy-btn[data-copy]').forEach(function(btn){
btn.addEventListener('click',function(){
var txt=btn.getAttribute('data-copy')||'';
if(navigator.clipboard&&txt){navigator.clipboard.writeText(txt).catch(function(){});}
var old=btn.textContent;
btn.textContent='Kopyalandı ✓';
setTimeout(function(){btn.textContent=old;},1800);
});
});
var chips=document.querySelectorAll('.chip[data-filter]');
var items=document.querySelectorAll('[data-category]');
chips.forEach(function(ch){
ch.addEventListener('click',function(){
var f=ch.getAttribute('data-filter');
chips.forEach(function(c){c.classList.remove('active');});
ch.classList.add('active');
items.forEach(function(it){
it.style.display=(f==='all'||it.getAttribute('data-category')===f)?'':'none';
});
});
});
var lb=document.getElementById('lightbox');
if(lb){
document.querySelectorAll('[data-lb-title]').forEach(function(el){
el.addEventListener('click',function(){
var img=el.getAttribute('data-lb-img')||'';
var title=el.getAttribute('data-lb-title')||'';
var desc=el.getAttribute('data-lb-desc')||'';
document.getElementById('lbTitle').textContent=title;
document.getElementById('lbDesc').textContent=desc;
var lbImg=document.getElementById('lbImg');
if(img){lbImg.src=img;lbImg.style.display='block';}else{lbImg.style.display='none';}
lb.classList.add('open');
});
});
lb.addEventListener('click',function(e){if(e.target===lb||e.target.id==='lbClose')lb.classList.remove('open');});
}
if(true&&'IntersectionObserver' in window){
var io=new IntersectionObserver(function(es){
es.forEach(function(en){if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}});
},{threshold:0.08});
document.querySelectorAll('.reveal').forEach(function(el){io.observe(el);});
}else{
document.querySelectorAll('.reveal').forEach(function(el){el.classList.add('in');});
}
var prog=document.getElementById('readProgress');
var bt=document.getElementById('backTop');
window.addEventListener('scroll',function(){
var s=window.scrollY;
var h=document.documentElement.scrollHeight-window.innerHeight;
if(true&&prog&&h>0)prog.style.width=Math.min(100,(s/h)*100)+'%';
if(true&&bt)bt.classList.toggle('show',s>320);
},{passive:true});
if(bt)bt.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});
if(false){
var cb=document.getElementById('cookieBanner');
try{
if(cb&&!localStorage.getItem('orar_cookie_ok'))cb.classList.add('show');
}catch(e){}
var cok=document.getElementById('cookieAccept');
if(cok&&cb)cok.addEventListener('click',function(){
try{localStorage.setItem('orar_cookie_ok','1');}catch(e){}
cb.classList.remove('show');
});
}
function deviceType(){
var w=window.innerWidth;
if(w<768)return 'mobile';
if(w<1024)return 'tablet';
return 'desktop';
}
function dayKey(){
var d=new Date();
return d.toISOString().slice(0,10);
}
function genId(prefix){
return prefix+'_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8);
}
function fsCommit(collection,fields){
if(!CFG.owner||!CFG.key)return Promise.resolve(false);
var docId=genId(collection==='analytics'?'ev':'ms');
var docPath='projects/'+CFG.project+'/databases/'+CFG.db+'/documents/users/'+CFG.owner+'/sites/'+CFG.site+'/'+collection+'/'+docId;
var url='https://firestore.googleapis.com/v1/projects/'+CFG.project+'/databases/'+CFG.db+'/documents:commit';
var payload={
writes:[{
update:{name:docPath,fields:fields},
updateTransforms:[{fieldPath:'createdAt',setToServerValue:'REQUEST_TIME'}]
}]
};
return fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),keepalive:true})
.then(function(r){return r.ok;}).catch(function(){return false;});
}
function track(evt){
if(location.protocol==='file:'||location.protocol==='about:')return;
var ref='';
try{if(document.referrer)ref=(new URL(document.referrer)).hostname.slice(0,120);}catch(e){}
var page=(location.pathname.split('/').pop()||'index.html').slice(0,100);
fsCommit('analytics',{
formKey:{stringValue:CFG.key},
eventType:{stringValue:evt},
pagePath:{stringValue:page},
device:{stringValue:deviceType()},
referrer:{stringValue:ref},
dayKey:{stringValue:dayKey()}
});
}
track('pageview');
document.querySelectorAll('[data-track]').forEach(function(el){
el.addEventListener('click',function(){track(el.getAttribute('data-track'));});
});
var form=document.getElementById('contactForm');
if(form){
form.addEventListener('submit',function(e){
e.preventDefault();
var st=document.getElementById('formStatus');
var btn=form.querySelector('button[type=submit]');
var name=(form.senderName.value||'').trim();
var email=(form.senderEmail.value||'').trim();
var phone=(form.senderPhone.value||'').trim();
var subj=(form.subject.value||'').trim();
var msg=(form.message.value||'').trim();
if(!name||!msg){
st.className='form-status err';
st.textContent='Lütfen adınızı ve mesajınızı girin.';
return;
}
btn.disabled=true;
st.className='form-status ok';
st.textContent='Mesajınız gönderiliyor...';
var page=(location.pathname.split('/').pop()||'iletisim.html').slice(0,75);
var fields={
formKey:{stringValue:CFG.key},
senderName:{stringValue:name.slice(0,100)},
message:{stringValue:msg.slice(0,2000)},
sourcePage:{stringValue:page},
status:{stringValue:'new'}
};
if(email)fields.senderEmail={stringValue:email.slice(0,120)};
if(phone)fields.senderPhone={stringValue:phone.slice(0,40)};
if(subj)fields.subject={stringValue:subj.slice(0,120)};
var p1=fsCommit('submissions',fields);
var p2=CFG.webhook?fetch(CFG.webhook,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:name,email:email,phone:phone,subject:subj,message:msg})}).catch(function(){}):Promise.resolve();
Promise.all([p1,p2]).then(function(res){
btn.disabled=false;
if(res[0]||CFG.webhook){
st.className='form-status ok';
st.textContent='Teşekkürler! Mesajınız başarıyla iletildi. En kısa sürede dönüş yapacağız.';
form.reset();
track('form_submit');
}else{
st.className='form-status err';
st.textContent='Mesaj gönderilemedi. Lütfen WhatsApp veya telefon butonundan ulaşın.';
}
});
});
}
if('serviceWorker' in navigator&&location.protocol==='https:'){
var metaVer=(document.querySelector('meta[name="orar-build"]')||{}).content||CFG.ver;
navigator.serviceWorker.addEventListener('message',function(ev){
if(ev.data&&ev.data.type==='ORAR_UPDATED'&&ev.data.v&&ev.data.v!==metaVer){
try{
var rk='orar_rel_'+ev.data.v;
if(!sessionStorage.getItem(rk)){sessionStorage.setItem(rk,'1');location.reload();}
}catch(e){}
}
});
navigator.serviceWorker.register('sw.js?v='+encodeURIComponent(CFG.ver),{updateViaCache:'none'}).then(function(reg){reg.update().catch(function(){});}).catch(function(){});
}
})();