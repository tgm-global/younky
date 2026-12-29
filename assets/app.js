(function(){
var S=window.SITE,R=document.documentElement.dataset.root||'';
var $=function(s,e){return(e||document).querySelector(s)},$$=function(s){return[].slice.call(document.querySelectorAll(s))};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
function get(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var mem=get('cart',{});
function count(){var n=0;for(var k in mem)n+=mem[k];$$('.cart-n').forEach(function(e){e.textContent=n})}
function save(){set('cart',mem);count()}
function wa(t){return'https://wa.me/'+S.whatsapp+(t?'?text='+encodeURIComponent(t):'')}
function money(n){return'₹'+Number(n).toLocaleString('en-IN')}
/* settings from config.js */
$$('[data-cfg]').forEach(function(e){var v=S[e.dataset.cfg];if(v!=null&&v!=='')e.textContent=v;else if(e.dataset.opt!=null)(e.closest('[data-row]')||e).hidden=true});
$$('[data-tel]').forEach(function(a){a.href='tel:+'+S.phone.replace(/\D/g,'').replace(/^(\d{10})$/,'91$1')});
$$('[data-wa]').forEach(function(a){a.href=wa('Hi '+S.name+', I have a query.')});
$$('[data-mail]').forEach(function(a){if(S.email){a.href='mailto:'+S.email}});
if(S.logo)$$('.logo').forEach(function(a){var i=new Image();i.src=/^(data:|https?:)/.test(S.logo)?S.logo:R+S.logo;i.alt=S.name;a.innerHTML='';a.appendChild(i)});
var path=document.documentElement.dataset.path;
if(S.domain&&path!=null){var l=document.createElement('link');l.rel='canonical';l.href=S.domain.replace(/\/$/,'')+'/'+path;document.head.appendChild(l)}
if(S.name!==S.builtName)document.title=document.title.split(S.builtName).join(S.name);
function toast(t){var d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},1800)}
document.addEventListener('click',function(e){var b=e.target.closest('[data-add]');if(b){var c=b.dataset.add;mem[c]=Math.min((mem[c]||0)+1,10);save();toast('Cart mein add ho gaya');if(b.dataset.buy!=null)location.href=R+'cart.html'}
 var t=e.target.closest('.thumbs img');if(t)$('.main-img').src=t.src});
count();
if(!get('cookieOK',0)){var c=document.createElement('div');c.className='cookie';c.innerHTML='We use your browser storage to remember your cart and order. No advertising cookies. <a href="'+R+'cookies.html">Cookie Policy</a> <button class="btn sm">OK</button>';document.body.appendChild(c);$('button',c).onclick=function(){set('cookieOK',1);c.remove()}}
/* catalogue: [code,slug,name,price,mrp,image,shapes,colors,pack,women] */
var P=window.PRODUCTS,map={};if(P)P.forEach(function(p){map[p[0]]=p});
function card(p){var off=p[4]>p[3]?Math.round(100-p[3]*100/p[4]):0;return'<article class="card"><a href="'+R+'p/'+p[1]+'.html"><img loading="lazy" src="'+esc(p[5])+'" alt="'+esc(p[2])+'"></a><h3><a href="'+R+'p/'+p[1]+'.html">'+esc(p[2])+'</a></h3><div class="price"><b>'+money(p[3])+'</b>'+(off?'<s>'+money(p[4])+'</s><em>'+off+'% off</em>':'')+'</div><button class="btn sm" data-add="'+p[0]+'">Add to cart</button></article>'}
/* shop search */
if($('#shop')){var q=new URLSearchParams(location.search),page=1,f=['q','shape','color','pack','sort'];
 f.forEach(function(k){if(q.get(k))$('#f-'+k).value=q.get(k)});
 var draw=function(){var v={};f.forEach(function(k){v[k]=$('#f-'+k).value.trim()});var words=v.q.toLowerCase().split(/\s+/).filter(Boolean);
  var L=P.filter(function(p){var t=(p[2]+' '+p[0]).toLowerCase();return words.every(function(w){return t.indexOf(w)>-1})&&(!v.shape||p[6].indexOf(v.shape)>-1)&&(!v.color||p[7].indexOf(v.color)>-1)&&(!v.pack||p[8]==v.pack)});
  if(v.sort)L.sort(function(a,b){return v.sort=='lo'?a[3]-b[3]:b[3]-a[3]});
  var n=Math.max(1,Math.ceil(L.length/24));page=Math.min(page,n);$('#count').textContent=L.length+' products';$('#shop').innerHTML=L.slice((page-1)*24,page*24).map(card).join('')||'<p>Koi product nahi mila.</p>';
  $('#pager').innerHTML='<a href="#" data-go="-1">‹ Prev</a><span>'+page+' / '+n+'</span><a href="#" data-go="1">Next ›</a>'};
 f.forEach(function(k){$('#f-'+k).addEventListener('input',function(){page=1;draw()})});
 $('#pager').onclick=function(e){var g=e.target.dataset.go;if(g){e.preventDefault();page=Math.max(1,page+ +g);draw();scrollTo(0,0)}};draw()}
/* cart + checkout */
function lines(){return Object.keys(mem).filter(function(k){return map[k]}).map(function(k){var p=map[k];return{c:k,n:p[2],p:p[3],q:mem[k],img:p[5],slug:p[1]}})}
function totals(L){var sub=L.reduce(function(a,x){return a+x.p*x.q},0),ship=(!sub||(+S.freeAbove&&sub>=+S.freeAbove))?0:+S.shippingFee||0;return{sub:sub,ship:ship,total:sub+ship}}
function summary(L){var t=totals(L);return'<p>Subtotal: <b>'+money(t.sub)+'</b><br>Shipping: <b>'+(t.ship?money(t.ship):'Free')+'</b><br>Total: <b style="font-size:1.3rem">'+money(t.total)+'</b></p>'}
if($('#cart')){var drawCart=function(){var L=lines();$('#cart').innerHTML=L.length?'<table><tr><th>Product</th><th>Qty</th><th>Amount</th></tr>'+L.map(function(x){return'<tr><td><img src="'+esc(x.img)+'" width="56" alt=""> <a href="p/'+x.slug+'.html">'+esc(x.n)+'</a></td><td><button class="btn sm" data-q="-1" data-c="'+x.c+'">−</button> '+x.q+' <button class="btn sm" data-q="1" data-c="'+x.c+'">+</button></td><td>'+money(x.p*x.q)+'</td></tr>'}).join('')+'</table>'+summary(L)+'<a class="btn" href="checkout.html">Checkout →</a>':'<p>Cart khali hai. <a href="shop.html">Shop karein</a></p>'};
 $('#cart').onclick=function(e){var d=e.target.dataset;if(d.q){mem[d.c]=Math.min(10,mem[d.c]+ +d.q);if(mem[d.c]<1)delete mem[d.c];save();drawCart()}};drawCart()}
if($('#checkout')){var L=lines();if(!L.length){$('#checkout').innerHTML='<p>Cart khali hai. <a href="shop.html">Shop karein</a></p>'}else{
 var T=totals(L),form=$('#order-form');$('#sum').innerHTML=L.map(function(x){return'<p>'+x.q+' × '+esc(x.n)+' — '+money(x.p*x.q)+'</p>'}).join('')+summary(L);
 $('#pay').href=S.paymentLink;$('#amt').textContent=money(T.total);
 $('#copy').onclick=function(){if(navigator.clipboard)navigator.clipboard.writeText(String(T.total));toast('Amount: '+T.total)};
 var old=get('cust',{});for(var k in old)if(form.elements[k]&&k!='txn')form.elements[k].value=old[k];
 form.onsubmit=function(e){e.preventDefault();var c={};new FormData(form).forEach(function(v,k){c[k]=String(v).replace(/\s+/g,' ').trim()});
  var d=new Date(),z=function(n){return('0'+n).slice(-2)},id='YK'+String(d.getFullYear()).slice(2)+z(d.getMonth()+1)+z(d.getDate())+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
  var o={id:id,date:d.toLocaleDateString('en-IN'),items:L,t:T,c:c};set('cust',c);set('order',o);
  var m='*NEW ORDER* '+id+'\n'+L.map(function(x){return'['+x.c+'] x'+x.q+' @'+x.p+' - '+x.n.slice(0,60)}).join('\n')+'\nShipping: '+T.ship+'\n*Total: '+T.total+'*\nName: '+c.name+'\nMobile: '+c.mobile+'\nEmail: '+(c.email||'-')+'\nAddress: '+c.address+'\nCity: '+c.city+'\nState: '+c.state+'\nPincode: '+c.pin+'\nPayment Txn ID: '+(c.txn||'not given');
  o.msg=m;set('order',o);window.open(wa(m),'_blank');mem={};save();location.href='invoice.html'}}}
if($('#invoice')){var o=get('order',null);if(!o){$('#invoice').innerHTML='<p>Abhi koi order nahi hai.</p>';$('#inv-actions').hidden=true}else{
 $('#invoice').innerHTML='<h2>'+esc(S.name)+' — Order Invoice</h2><p>'+[S.legalName,S.address,S.gstin&&'GSTIN: '+S.gstin,'Phone: '+S.phone,S.email].filter(Boolean).map(esc).join('<br>')+'</p><p><b>Order No:</b> '+esc(o.id)+'<br><b>Date:</b> '+esc(o.date)+'</p><p><b>Bill / Ship to:</b><br>'+[o.c.name,o.c.address,o.c.city+', '+o.c.state+' - '+o.c.pin,'Mobile: '+o.c.mobile].map(esc).join('<br>')+'</p><table><tr><th>Code</th><th>Item</th><th>Qty</th><th>Rate</th><th>Amount</th></tr>'+o.items.map(function(x){return'<tr><td>'+esc(x.c)+'</td><td>'+esc(x.n)+'</td><td>'+x.q+'</td><td>'+money(x.p)+'</td><td>'+money(x.p*x.q)+'</td></tr>'}).join('')+'</table><p>Shipping: '+money(o.t.ship)+'<br><b>Total: '+money(o.t.total)+'</b><br>Payment: '+(o.c.txn?'Txn ID '+esc(o.c.txn)+' (verification pending)':'Pending verification')+'</p><p><small>Computer generated order invoice. Prices are inclusive of applicable taxes.</small></p>';
 $('#resend').href=wa(o.msg);
 $('#dl').onclick=function(){var h='<!doctype html><meta charset="utf-8"><title>Invoice '+esc(o.id)+'</title><style>body{font-family:sans-serif;max-width:760px;margin:30px auto;padding:0 16px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ccc;padding:6px;text-align:left}</style>'+$('#invoice').innerHTML;var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([h],{type:'text/html'}));a.download='Invoice-'+o.id+'.html';a.click()}}}
})();
[].forEach.call(document.querySelectorAll('a[href^="https://wa.me/"]:not(#resend)'),function(a){a.href=a.href.replace(/wa\.me\/\d+/,'wa.me/'+window.SITE.whatsapp)});
