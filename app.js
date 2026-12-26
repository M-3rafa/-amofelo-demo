'use strict';
const $ = (id) => document.getElementById(id);
// WhatsApp expects an international number without the leading +.
const WHATSAPP_NUMBER = '201153178897';
const categories = ['مختاراتنا','كل الأصناف','كريب حادق','بطاطس سوري','مكرونات','سندوتشات','حواوشي','فرايز تيكو','كريب حلو','حلويات','إضافات'];
const categoryImages = {'كريب حادق':'crepe','بطاطس سوري':'syrian','مكرونات':'pasta','سندوتشات':'syrian','حواوشي':'hawawshi','فرايز تيكو':'fries','كريب حلو':'','حلويات':'','إضافات':'sauces'};
const products = [];
function item(cat,name,price,options={}) {
  const variants = Array.isArray(price) ? price.map(([name,price])=>({name,price})) : price === null ? [] : [{name:'عادي',price}];
  products.push({id:'p'+products.length,cat,name,variants,img:categoryImages[cat],...options});
}
[
 ['بطاطس',50],['برجر',70],['كفتة',70],['سجق',70],['بانيه',70],['هوت دوج',70],['فاهيتا فراخ',85],['استربس',80],['ميكس لحوم',85],['ميكس فراخ',95],['ميكس جبنة',70]
].forEach(([n,p])=>item('كريب حادق','كريب '+n,p,{featured:['ميكس فراخ','استربس'].includes(n),desc:'كريب حادق بحشوة '+n}));
[
 ['بطاطس',25],['بطاطس كبير',30],['بطاطس جبنة',35],['بطاطس دبل',40],['بطاطس دبل جبنة موتزاريلا',40],['بطاطس دبل شيدر',40],['بطاطس جبنة شيدر',35],['ميكس جبن عمو فيلو',null]
].forEach(([n,p])=>item('بطاطس سوري',n,p,{featured:n==='بطاطس دبل جبنة موتزاريلا',desc:'من ملوك السوري',priceDisplay:n==='ميكس جبن عمو فيلو'?'٥٠ / ٦٠ ج.م':null}));
[
 ['مفروم',60,70],['سجق',60,70],['استربس',60,70],['فراخ',65,75],['ميكس فراخ',65,75],['ميكس لحوم',65,75]
].forEach(([n,s,m])=>item('مكرونات','مكرونة '+n,[['صغير',s],['وسط',m],['كبير',120]],{featured:n==='فراخ',desc:'اختار الحجم المناسب ليك'}));
[
 ['برجر',15,50],['كفتة',15,50],['سجق',15,50],['بانيه',15,50],['كبدة',15,50],['استربس',40,70],['فاهيتا فراخ',40,70]
].forEach(([n,f,s])=>item('سندوتشات','سندوتش '+n,[['فينو',f],['سوري',s]],{desc:'اختار عيش فينو أو سوري'}));
['لحمة','سجق','ميكس'].forEach(n=>item('حواوشي','حواوشي '+n,null,{featured:n==='لحمة',desc:'عيش ردة'}));
['برجر','سجق','استربس','فاهيتا فراخ'].forEach(n=>item('فرايز تيكو','فرايز تيكو '+n,null,{featured:n==='استربس',desc:'استفسر عن السعر والتوفر'}));
[['شوكليت مكسرات',55],['شوكليت أوريو',55],['لوتس',65]].forEach(([n,p])=>item('كريب حلو','كريب '+n,p,{desc:'حلو عمو فيلو'}));
item('حلويات','وافل',null,{img:'waffle',featured:true,desc:'اسألنا عن النكهات والأسعار'});
item('حلويات','فريسكا',null,{img:'freska',featured:true,desc:'اسألنا عن النكهات والأسعار'});
[['تومية',10],['بطاطس',10],['وش كونو كريب',20],['جبن',20]].forEach(([n,p])=>item('إضافات',n,p,{desc:'كمّل أكلتك'}));
item('إضافات','صوصات عمو فيلو',null,{desc:'اسألنا عن الاختيارات المتاحة'});
let active = categories[0];
let cart = [];
// Only retain address and notes in memory while the current page is open.
const delivery = {address:'',notes:''};
try {
  const stored=JSON.parse(localStorage.getItem('felo-demo-cart-v1')||'[]');
  if (Array.isArray(stored)) cart=stored.filter(x=>products.some(p=>p.id===x.id&&p.variants.some(v=>v.name===x.variant))&&Number.isInteger(x.qty)&&x.qty>0&&x.qty<=99).map(x=>({id:x.id,variant:x.variant,qty:x.qty}));
} catch {}
const money=n=>n.toLocaleString('ar-EG')+' ج.م';
const photoPositions = {crepe:'center 65%',syrian:'center 39%',pasta:'center 48%',hawawshi:'center 76%',fries:'center 78%',waffle:'center 77%',freska:'center 79%',sauces:'center 65%'};
const imageMarkup=p=>p.img ? `<div class="photo-wrap"><img class="product-img" src="assets/${p.img}.webp" alt="صورة توضيحية لقسم ${p.cat}" style="object-position:${photoPositions[p.img]}" loading="lazy"></div>` : `<div class="photo-wrap no-photo"><span>${p.cat}</span></div>`;
function renderCategories(){ 
  $('categories').innerHTML=categories.map(c=>`<button type="button" class="category" data-category="${c}" aria-pressed="${active===c}">${c}</button>`).join('');
}
function renderProducts(){
  const term=$('menu-search').value.trim().replace(/[أإآ]/g,'ا').toLowerCase();
  const filter = p => {
    const matchCat = active==='كل الأصناف'||(active==='مختاراتنا'?(term?true:p.featured):p.cat===active);
    return matchCat && (p.name+' '+p.cat+' '+(p.desc||'')).replace(/[أإآ]/g,'ا').toLowerCase().includes(term);
  };
  const list=products.filter(filter);
  $('results-status').textContent=list.length+' صنف';
  $('products').innerHTML=list.length?list.map(p=>{
    const min=p.variants.length?Math.min(...p.variants.map(v=>v.price)):null;
    return `<article class="product">${imageMarkup(p)}<div class="product-body"><span class="product-category">${p.cat}</span><h3>${p.name}</h3><p>${p.desc||''}</p><div class="product-bottom"><span class="price">${min===null?(p.priceDisplay||'السعر عند الطلب'):(p.variants.length>1?'<small>من </small>':'')+money(min)}</span>${min===null?'<a href="tel:01153178897" class="add-btn ask-btn" aria-label="اتصل للاستفسار عن '+p.name+'">استفسر</a>':'<button class="add-btn" data-add="'+p.id+'" aria-label="أضف '+p.name+' للسلة">+</button>'}</div></div></article>`;
  }).join('') : '<div class="empty">ملقيناش أصناف بالكلمة دي. جرب بحث تاني أو قسم مختلف.</div>';
}
function selectCategory(c){active=c;$('menu-search').value='';renderCategories();renderProducts();}
$('categories').addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(b)selectCategory(b.dataset.category);});
$('menu-search').addEventListener('input',renderProducts);
$('sweet-menu').addEventListener('click',()=>{selectCategory('حلويات');$('menu').scrollIntoView({behavior:'smooth'});});
$('full-menu-open').addEventListener('click',()=>$('menu-dialog').showModal());
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.close).close()));
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
let toastTimer;
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2100);}
function updateCart(){ 
  const rows=cartDetails();
  const count=rows.reduce((sum,r)=>sum+r.qty,0);
  $('cart-count').textContent=count;
  $('mobile-cart-bar').hidden=!count;
  $('mobile-cart-count').textContent=count.toLocaleString('ar-EG')+' قطعة';
  $('mobile-cart-total').textContent=money(cartSubtotal(rows));
  document.body.classList.toggle('has-cart',count>0);
  try{localStorage.setItem('felo-demo-cart-v1',JSON.stringify(cart));}catch{}
  renderCart();
}
function add(p,variant){
  const found=cart.find(x=>x.id===p.id&&x.variant===variant.name);
  if(found)found.qty=Math.min(found.qty+1,99);else cart.push({id:p.id,variant:variant.name,qty:1});
  updateCart();toast('اتضاف للسلة ✓');
}
$('products').addEventListener('click',e=>{
  const btn=e.target.closest('[data-add]');if(!btn)return;
  const p=products.find(x=>x.id===btn.dataset.add);if(!p||!p.variants.length)return;
  if(p.variants.length===1){add(p,p.variants[0]);return;}
  $('product-title').textContent=p.name;
  $('product-options').innerHTML=`<form id="product-form"><p>اختار النوع أو الحجم:</p><div class="option-list">${p.variants.map((v,i)=>`<label><input type="radio" name="variant" value="${i}" ${i===0?'checked':''}><span>${v.name}</span><strong>${money(v.price)}</strong></label>`).join('')}</div><button class="btn primary" type="submit">أضف للسلة</button></form>`;
  $('product-form').addEventListener('submit',e=>{e.preventDefault();const i=Number(new FormData(e.target).get('variant'));if(p.variants[i])add(p,p.variants[i]);$('product-dialog').close();});
  $('product-dialog').showModal();
});
function cartDetails(){return cart.map(r=>{const p=products.find(p=>p.id===r.id),v=p?.variants.find(v=>v.name===r.variant);return p&&v?{...r,name:p.name,price:v.price}:null;}).filter(Boolean);}
function cartSubtotal(rows){return rows.reduce((sum,r)=>sum+r.qty*r.price,0);}
function buildOrderMessage(rows,address,notes=''){
  const lines=rows.map((r,i)=>`${i+1}. ${r.name}${r.variant==='عادي'?'':' - '+r.variant}\nالكمية: ${r.qty} | السعر: ${money(r.price*r.qty)}`);
  return [
    'أهلاً عمو فيلو، عايز أطلب الأوردر ده:',
    '',
    ...lines,
    '',
    'إجمالي الأصناف: '+money(cartSubtotal(rows)),
    'مصاريف التوصيل: تُحدد مع المطعم',
    '',
    'عنوان التوصيل: '+address.trim(),
    ...(notes.trim()?['ملاحظات: '+notes.trim()]:[]),
    '',
    'يرجى تأكيد الطلب والتوصيل. شكراً!'
  ].join('\n');
}
function whatsappOrderUrl(rows,address,notes=''){
  return 'https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent(buildOrderMessage(rows,address,notes));
}
function renderCart(){
  const rows=cartDetails();
  if(!rows.length){$('cart-content').innerHTML='<div class="empty">لسه سلتك فاضية. اختار أكلك من المنيو.</div><button type="button" class="btn primary browse-menu" id="browse-menu">اختار أكلك</button>';return;}
  const total=cartSubtotal(rows);
  $('cart-content').innerHTML=`<div>${rows.map((r,i)=>`<div class="cart-row"><div><strong>${r.name}</strong><small>${r.variant==='عادي'?'':r.variant+' · '}${money(r.price*r.qty)}</small></div><div class="quantity"><button type="button" data-qty="${i}" data-change="-1" aria-label="قلل كمية ${r.name}">−</button><span>${r.qty}</span><button type="button" data-qty="${i}" data-change="1" aria-label="زود كمية ${r.name}">+</button></div></div>`).join('')}</div><div class="cart-total"><span>إجمالي الأصناف</span><span>${money(total)}</span></div><p class="cart-message">مصاريف التوصيل غير مشمولة وسيتم تأكيدها مع المطعم.</p><form id="checkout-form" class="checkout-form"><h3>عنوان التوصيل</h3><label for="delivery-address">العنوان بالتفصيل <span class="required-mark">*</span></label><textarea id="delivery-address" name="address" autocomplete="street-address" rows="3" maxlength="350" required placeholder="المنطقة، الشارع، رقم العمارة، الدور وأقرب علامة مميزة"></textarea><label for="delivery-notes">ملاحظات الطلب (اختياري)</label><textarea id="delivery-notes" name="notes" rows="2" maxlength="250" placeholder="أي تعليمات إضافية للمطعم أو التوصيل"></textarea><button type="submit" class="btn whatsapp checkout-submit">إرسال الطلب على واتساب</button><p class="cart-message checkout-hint">هنفتح واتساب برسالة جاهزة بالطلب والعنوان. راجعها واضغط إرسال بنفسك لتأكيد الطلب مع المطعم.</p></form>`;
  $('delivery-address').value=delivery.address;
  $('delivery-notes').value=delivery.notes;
}
function openCart(){renderCart();if(!$('cart-dialog').open)$('cart-dialog').showModal();}
function browseMenu(){
  if($('cart-dialog').open)$('cart-dialog').close();
  $('menu').scrollIntoView({behavior:'smooth'});
}
function orderAction(){
  if(cartDetails().length)openCart();
  else browseMenu();
}
$('cart-open').addEventListener('click',openCart);
document.querySelectorAll('[data-order-cta]').forEach(btn=>btn.addEventListener('click',orderAction));
$('cart-content').addEventListener('input',e=>{
  if(e.target.id==='delivery-address'){delivery.address=e.target.value;e.target.setCustomValidity('');}
  if(e.target.id==='delivery-notes')delivery.notes=e.target.value;
});
$('cart-content').addEventListener('click',e=>{
  const b=e.target.closest('[data-qty]');
  if(b){const i=Number(b.dataset.qty);if(cart[i]){cart[i].qty=Math.min(99,cart[i].qty+Number(b.dataset.change));if(cart[i].qty<=0)cart.splice(i,1);updateCart();}return;}
  if(e.target.closest('#browse-menu'))browseMenu();
});
$('cart-content').addEventListener('submit',e=>{
  if(e.target.id!=='checkout-form')return;
  e.preventDefault();
  const rows=cartDetails(),address=$('delivery-address'),notes=$('delivery-notes');
  if(!rows.length)return;
  if(!address.value.trim()){
    address.setCustomValidity('اكتب عنوان التوصيل بالتفصيل.');
    address.reportValidity();
    return;
  }
  delivery.address=address.value;
  delivery.notes=notes.value;
  // Opening this URL is triggered only by the customer's explicit action.
  // WhatsApp displays a draft; the customer must press Send.
  window.location.assign(whatsappOrderUrl(rows,delivery.address,delivery.notes));
});
document.querySelectorAll('.nav-link').forEach(a=>a.addEventListener('click',()=>{document.querySelectorAll('.nav-link').forEach(x=>x.classList.remove('active'));a.classList.add('active');}));
renderCategories();renderProducts();updateCart();
