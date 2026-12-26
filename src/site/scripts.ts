/**
 * Browser scripts for published sites (plain JS, no framework), talking to the platform API.
 * Kept as strings because published sites are static HTML.
 */

const HELPERS = `
function h(tag, attrs, kids){ var e=document.createElement(tag); if(attrs) for(var k in attrs){ var v=attrs[k]; if(v==null||v===false) continue; if(k==="class") e.className=v; else if(k.slice(0,2)==="on") e.addEventListener(k.slice(2),v); else if(k==="text") e.textContent=v; else e.setAttribute(k, v===true?"":v); } (kids||[]).forEach(function(c){ if(c!=null) e.appendChild(typeof c==="string"?document.createTextNode(c):c); }); return e; }
function money(c,cur,lang){ try { return new Intl.NumberFormat(lang==="el"?"el-GR":"en-IE",{style:"currency",currency:cur}).format(c/100); } catch(e){ return (c/100).toFixed(2)+" "+cur; } }
`;

export const BOOKING_SCRIPT = `
(function(){
${HELPERS}
var S={el:{service:"Υπηρεσία",date:"Ημέρα",time:"Ώρα",noTimes:"Δεν υπάρχουν ελεύθερες ώρες αυτή την ημέρα.",loading:"Φόρτωση...",name:"Ονοματεπώνυμο",email:"Email",phone:"Τηλέφωνο",people:"Άτομα",notes:"Σημειώσεις (προαιρετικά)",book:"Επιβεβαίωση κράτησης",back:"Πίσω",min:"λεπτά",done:"Η κράτησή σας έγινε!",pending:"Λάβαμε το αίτημά σας! Θα σας στείλουμε επιβεβαίωση σύντομα.",emailSent:"Θα λάβετε email με τις λεπτομέρειες.",taken:"Αυτή η ώρα μόλις κλείστηκε. Διαλέξτε άλλη.",error:"Κάτι πήγε στραβά. Δοκιμάστε ξανά.",off:"Οι online κρατήσεις δεν είναι διαθέσιμες αυτή τη στιγμή.",another:"Νέα κράτηση",reviewNote:"Μετά το ραντεβού μπορεί να σας στείλουμε μία φορά ένα email για να μας πείτε τη γνώμη σας.",noReview:"Δεν θέλω αυτό το email",closed:"Κλειστά",prevWeek:"Προηγούμενη εβδομάδα",nextWeek:"Επόμενη εβδομάδα"},
       en:{service:"Service",date:"Day",time:"Time",noTimes:"No free times on this day.",loading:"Loading...",name:"Full name",email:"Email",phone:"Phone",people:"People",notes:"Notes (optional)",book:"Confirm booking",back:"Back",min:"min",done:"You're booked!",pending:"We received your request! We'll confirm shortly.",emailSent:"You'll receive an email with the details.",taken:"This time was just booked. Please pick another.",error:"Something went wrong. Please try again.",off:"Online booking isn't available right now.",another:"New booking",reviewNote:"After your appointment we may email you once to ask for your opinion.",noReview:"I don't want this email",closed:"Closed",prevWeek:"Previous week",nextWeek:"Next week"}};
document.querySelectorAll("[data-bf-booking]").forEach(function(root){
  var api=root.getAttribute("data-api"), site=root.getAttribute("data-site"), lang=root.getAttribute("data-lang")==="en"?"en":"el", T=S[lang];
  var cfg=null, st={service:null,date:null,time:null,offset:0};
  var loc=lang==="el"?"el-GR":"en-GB";
  function clear(){ while(root.firstChild) root.removeChild(root.firstChild); }
  function label(t){ return h("div",{class:"bf-w-label",text:t}); }
  function msg(t,cls){ clear(); root.appendChild(h("p",{class:cls||"bf-muted",text:t})); }
  fetch(api+"/api/booking/"+site).then(function(r){ if(!r.ok) throw r; return r.json(); }).then(function(c){
    cfg=c; if(!c.enabled||!c.services.length) return msg(T.off);
    st.service=c.services[0]; st.date=null; render();
  }).catch(function(){ msg(T.error); });
  function addDays(d,n){ var x=new Date(d+"T12:00:00Z"); x.setUTCDate(x.getUTCDate()+n); return x.toISOString().slice(0,10); }
  function render(){
    clear();
    if(cfg.services.length>1){
      root.appendChild(label(T.service));
      root.appendChild(h("div",{class:"bf-w-row"}, cfg.services.map(function(s){
        return h("button",{type:"button",class:"bf-w-chip","aria-pressed":String(st.service.id===s.id),onclick:function(){ st.service=s; st.time=null; render(); if(st.date) loadSlots(); }},
          [h("strong",{text:s.name}), h("span",{class:"bf-w-sub",text:s.duration+" "+T.min+(s.price?" · "+s.price:"")})]);
      })));
    } else {
      var s0=cfg.services[0]; root.appendChild(h("div",{class:"bf-w-service"},[h("strong",{text:s0.name}),h("span",{class:"bf-w-sub",text:" · "+s0.duration+" "+T.min+(s0.price?" · "+s0.price:"")})]));
    }
    root.appendChild(label(T.date));
    var days=[], maxOff=cfg.daysAhead;
    for(var i=st.offset;i<Math.min(st.offset+7,maxOff+1);i++) days.push(addDays(cfg.today,i));
    var strip=h("div",{class:"bf-w-days"},[
      h("button",{type:"button",class:"bf-w-nav","aria-label":T.prevWeek,disabled:st.offset===0,onclick:function(){ st.offset=Math.max(0,st.offset-7); render(); }},["‹"])
    ].concat(days.map(function(d){
      var dt=new Date(d+"T12:00:00Z"), open=cfg.openDays.indexOf(dt.getUTCDay())>-1&&(cfg.closed||[]).indexOf(d)<0;
      return h("button",{type:"button",class:"bf-w-day",disabled:!open,"aria-pressed":String(st.date===d),onclick:function(){ st.date=d; st.time=null; render(); loadSlots(); }},
        [h("span",{class:"bf-w-sub",text:dt.toLocaleDateString(loc,{weekday:"short",timeZone:"UTC"})}),h("strong",{text:String(dt.getUTCDate())}),h("span",{class:"bf-w-sub",text:open?dt.toLocaleDateString(loc,{month:"short",timeZone:"UTC"}):T.closed})]);
    })).concat([h("button",{type:"button",class:"bf-w-nav","aria-label":T.nextWeek,disabled:st.offset+7>maxOff,onclick:function(){ st.offset+=7; render(); }},["›"])]));
    root.appendChild(strip);
    root.appendChild(h("div",{id:"bf-slots-"+site}));
    if(st.date) loadSlots(true);
  }
  function loadSlots(cached){
    var box=root.querySelector("#bf-slots-"+site); if(!box) return;
    if(cached && st.slots && st.slotsKey===st.date+st.service.id) return drawSlots(box);
    box.textContent=T.loading;
    fetch(api+"/api/booking/"+site+"/slots?date="+st.date+"&service="+encodeURIComponent(st.service.id)).then(function(r){ return r.json(); }).then(function(j){
      st.slots=j.slots||[]; st.slotsKey=st.date+st.service.id; drawSlots(box);
    }).catch(function(){ box.textContent=T.error; });
  }
  function drawSlots(box){
    while(box.firstChild) box.removeChild(box.firstChild);
    box.appendChild(label(T.time));
    if(!st.slots.length){ box.appendChild(h("p",{class:"bf-muted",text:T.noTimes})); return; }
    box.appendChild(h("div",{class:"bf-w-row"}, st.slots.map(function(t){
      return h("button",{type:"button",class:"bf-w-chip bf-w-time","aria-pressed":String(st.time===t),onclick:function(){ st.time=t; drawSlots(box); drawForm(box); }},[t]);
    })));
    if(st.time) drawForm(box);
  }
  function drawForm(box){
    var old=root.querySelector("form"); if(old) old.remove();
    var people=null;
    if(cfg.maxPeople>1){ people=h("select",{name:"people",class:"bf-w-input",required:true},[]); for(var i=1;i<=cfg.maxPeople;i++) people.appendChild(h("option",{value:String(i),text:String(i)})); }
    var err=h("p",{class:"bf-w-error"});
    var f=h("form",{class:"bf-w-form",onsubmit:function(e){
      e.preventDefault(); var btn=f.querySelector("button[type=submit]"); btn.disabled=true; err.textContent="";
      var d=Object.fromEntries(new FormData(f).entries()); d.service=st.service.id; d.date=st.date; d.time=st.time;
      fetch(api+"/api/booking/"+site,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(d)}).then(function(r){ return r.json().then(function(j){ return {ok:r.ok,status:r.status,j:j}; }); }).then(function(x){
        if(x.ok){ clear(); root.appendChild(h("div",{class:"bf-w-success"},[h("div",{class:"bf-w-check",text:"✓"}),h("h3",{text:x.j.status==="confirmed"?T.done:T.pending}),h("p",{class:"bf-muted",text:st.service.name+" · "+new Date(st.date+"T12:00:00Z").toLocaleDateString(loc,{weekday:"long",day:"numeric",month:"long",timeZone:"UTC"})+" · "+st.time}),h("p",{class:"bf-muted",text:T.emailSent}),h("button",{type:"button",class:"bf-w-btn-secondary",onclick:function(){ st.date=null; st.time=null; st.slots=null; render(); }},[T.another])])); }
        else if(x.status===409){ err.textContent=T.taken; st.slots=null; st.time=null; loadSlots(); }
        else { err.textContent=(x.j&&x.j.error)||T.error; btn.disabled=false; }
      }).catch(function(){ err.textContent=T.error; btn.disabled=false; });
    }},[
      h("div",{class:"bf-w-grid"},[
        h("input",{name:"name",required:true,placeholder:T.name,"aria-label":T.name,class:"bf-w-input",autocomplete:"name"}),
        h("input",{name:"phone",type:"tel",placeholder:T.phone,"aria-label":T.phone,class:"bf-w-input",autocomplete:"tel"}),
        h("input",{name:"email",type:"email",required:true,placeholder:T.email,"aria-label":T.email,class:"bf-w-input",autocomplete:"email"}),
        people?h("label",{class:"bf-w-inline"},[h("span",{text:T.people}),people]):null,
      ]),
      h("textarea",{name:"notes",rows:"2",placeholder:T.notes,"aria-label":T.notes,class:"bf-w-input"}),
      err,
      h("button",{type:"submit",class:"bf-w-btn"},[T.book+" · "+st.time]),
      cfg.reviewAsk?h("div",{class:"bf-note"},[h("p",{class:"bf-muted",text:T.reviewNote}),h("label",{class:"bf-w-inline bf-muted"},[h("input",{type:"checkbox",name:"noReview"}),h("span",{text:T.noReview})])]):null
    ]);
    root.appendChild(f);
    f.scrollIntoView({behavior:"smooth",block:"nearest"});
  }
});
})();
`;

export const CART_SCRIPT = `
(function(){
${HELPERS}
var cfgEl=document.getElementById("bf-shop"); if(!cfgEl) return;
var C=JSON.parse(cfgEl.textContent||"{}"), api=C.api, site=C.site, lang=C.lang==="en"?"en":"el", cur=C.currency||"EUR";
var RATES=(C.rates&&C.rates.length)?C.rates:[{id:"standard",name:"",price:C.shippingFee||0,freeOver:C.freeShippingOver||0}];
var S={el:{cart:"Καλάθι",empty:"Το καλάθι είναι άδειο.",subtotal:"Υποσύνολο",shipping:"Μεταφορικά",free:"Δωρεάν",total:"Σύνολο",checkout:"Ολοκλήρωση παραγγελίας",back:"Πίσω στο καλάθι",name:"Ονοματεπώνυμο",email:"Email",phone:"Τηλέφωνο",address:"Διεύθυνση",city:"Πόλη",postcode:"Τ.Κ.",notes:"Σημειώσεις",delivery:"Αποστολή",pickup:"Παραλαβή από το κατάστημα",card:"Πληρωμή με κάρτα",cod:"Πληρωμή στην παράδοση / παραλαβή",order:"Υποβολή παραγγελίας",pay:"Συνέχεια στην πληρωμή",thanks:"Ευχαριστούμε για την παραγγελία!",num:"Αριθμός παραγγελίας",emailSent:"Θα λάβετε email με τις λεπτομέρειες.",error:"Κάτι πήγε στραβά. Δοκιμάστε ξανά.",added:"Προστέθηκε στο καλάθι",close:"Κλείσιμο",remove:"Αφαίρεση",freeOver:"Δωρεάν μεταφορικά για παραγγελίες άνω των",coupon:"Κωδικός κουπονιού",apply:"Εφαρμογή",discount:"Έκπτωση",badCoupon:"Το κουπόνι δεν ισχύει.",minCoupon:"Ισχύει για παραγγελίες από",vat:"Περιλαμβάνεται ΦΠΑ",method:"Τρόπος αποστολής",soldOut:"Εξαντλήθηκε",noCombo:"Δεν είναι διαθέσιμο σε αυτόν τον συνδυασμό.",removeCoupon:"Αφαίρεση κουπονιού",reviewNote:"Όταν ολοκληρωθεί η παραγγελία, μπορεί να σας στείλουμε μία φορά ένα email για να μας πείτε τη γνώμη σας.",noReview:"Δεν θέλω αυτό το email"},
       en:{cart:"Cart",empty:"Your cart is empty.",subtotal:"Subtotal",shipping:"Shipping",free:"Free",total:"Total",checkout:"Checkout",back:"Back to cart",name:"Full name",email:"Email",phone:"Phone",address:"Address",city:"City",postcode:"Postcode",notes:"Notes",delivery:"Delivery",pickup:"Pick up from the store",card:"Pay by card",cod:"Pay on delivery / pickup",order:"Place order",pay:"Continue to payment",thanks:"Thank you for your order!",num:"Order number",emailSent:"You'll receive an email with the details.",error:"Something went wrong. Please try again.",added:"Added to cart",close:"Close",remove:"Remove",freeOver:"Free shipping on orders over",coupon:"Coupon code",apply:"Apply",discount:"Discount",badCoupon:"This coupon isn't valid.",minCoupon:"Valid for orders from",vat:"Includes VAT",method:"Shipping method",soldOut:"Sold out",noCombo:"Not available in this combination.",removeCoupon:"Remove coupon",reviewNote:"Once your order is completed, we may email you once to ask for your opinion.",noReview:"I don't want this email"}};
var T=S[lang], KEY="bf-cart-"+site, items=[], rateId=RATES[0].id, coupon=null;
try{ items=JSON.parse(localStorage.getItem(KEY)||"[]"); }catch(e){}
function key(i){ return i.id+"|"+(i.variant||""); }
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(items)); }catch(e){} fab(); }
function count(){ return items.reduce(function(a,i){return a+i.qty;},0); }
function subtotal(){ return items.reduce(function(a,i){return a+i.qty*i.price;},0); }
function discount(){ if(!coupon) return 0; var s=subtotal(); if(coupon.minSubtotal&&s<coupon.minSubtotal) return 0; return coupon.type==="percent"?Math.round(s*Math.min(100,coupon.value)/100):Math.min(s,coupon.value); }
function rate(){ for(var k=0;k<RATES.length;k++) if(RATES[k].id===rateId) return RATES[k]; return RATES[0]; }
function ship(f){ if(f==="pickup") return 0; var r=rate(), base=subtotal()-discount(); if(r.freeOver>0&&base>=r.freeOver) return 0; return r.price; }
var fabBtn=h("button",{type:"button",class:"bf-cart-fab","aria-label":T.cart,onclick:function(){ open("cart"); }});
var host=document.querySelector(".bf-site")||document.body; host.appendChild(fabBtn);
function fab(){ var n=count(); fabBtn.style.display=n?"flex":"none"; fabBtn.textContent=""; fabBtn.appendChild(h("span",{text:"🛒"})); fabBtn.appendChild(h("span",{class:"bf-cart-count",text:String(n)})); }
fab();
var overlay=null, panel=null, lastFocus=null;
function close(){ if(overlay){ overlay.remove(); overlay=null; if(lastFocus&&lastFocus.focus) lastFocus.focus(); } }
document.addEventListener("keydown",function(e){ if(e.key==="Escape") close(); });
function open(view,data){
  if(!overlay) lastFocus=document.activeElement;
  if(overlay){ overlay.remove(); overlay=null; }
  overlay=h("div",{class:"bf-cart-overlay",onclick:function(e){ if(e.target===overlay) close(); }});
  panel=h("div",{class:"bf-cart-panel",role:"dialog","aria-modal":"true","aria-label":T.cart,tabindex:"-1"});
  overlay.appendChild(panel); host.appendChild(overlay);
  if(view==="done") done(data); else view==="checkout"?checkout():cart();
  panel.focus();
}
function header(title){ return h("div",{class:"bf-cart-head"},[h("strong",{text:title}),h("button",{type:"button",class:"bf-cart-x","aria-label":T.close,onclick:close},["×"])]); }
function row(label,value,cls){ return h("div",cls?{class:cls}:{},[h("span",{text:label}),h("span",{text:value})]); }
function totals(f){
  var s=subtotal(), d=discount(), sh=(C.delivery&&f!=="pickup")?ship(f):0, t=s-d+sh, r=rate();
  var vat=C.vatRate>0?Math.round(t-t/(1+C.vatRate/100)):0;
  return h("div",{class:"bf-cart-totals"},[
    row(T.subtotal,money(s,cur,lang)),
    d?row(T.discount+(coupon?" ("+coupon.code+")":""),"−"+money(d,cur,lang),"bf-cart-discount"):null,
    (C.delivery&&f!=="pickup")?row(r.name||T.shipping,sh?money(sh,cur,lang):T.free):null,
    row(T.total,money(t,cur,lang),"bf-cart-total"),
    vat?h("p",{class:"bf-muted bf-cart-note",text:T.vat+" "+C.vatRate+"%: "+money(vat,cur,lang)}):null,
    (r.freeOver>0&&C.delivery&&f!=="pickup")?h("p",{class:"bf-muted bf-cart-note",text:T.freeOver+" "+money(r.freeOver,cur,lang)}):null
  ]);
}
function couponBox(redraw){
  if(!C.coupons) return null;
  if(coupon) return h("div",{class:"bf-cart-coupon"},[h("span",{class:"bf-chip",text:"🏷 "+coupon.code}),h("button",{type:"button",class:"bf-w-link",onclick:function(){ coupon=null; redraw(); }},[T.removeCoupon])]);
  var msg=h("p",{class:"bf-w-error",role:"status"});
  var inp=h("input",{class:"bf-w-input",placeholder:T.coupon,"aria-label":T.coupon,autocomplete:"off"});
  function go(){ var code=(inp.value||"").trim().toUpperCase(); if(!code) return; msg.textContent="";
    fetch(api+"/api/shop/"+site+"/coupon?code="+encodeURIComponent(code)+"&subtotal="+subtotal()).then(function(r){return r.json();}).then(function(j){
      if(!j.ok){ msg.textContent=(j.reason==="min"&&j.minSubtotal)?T.minCoupon+" "+money(j.minSubtotal,cur,lang):T.badCoupon; return; }
      coupon={code:j.code,type:j.type,value:j.value,minSubtotal:j.minSubtotal||0};
      redraw();
    }).catch(function(){ msg.textContent=T.error; }); }
  return h("div",{class:"bf-cart-coupon"},[h("div",{class:"bf-cart-coupon-row"},[inp,h("button",{type:"button",class:"bf-w-btn",onclick:go},[T.apply])]),msg]);
}
function cart(){
  panel.textContent=""; panel.appendChild(header(T.cart));
  if(!items.length){ panel.appendChild(h("p",{class:"bf-muted bf-cart-empty",text:T.empty})); return; }
  var list=h("div",{class:"bf-cart-items"}, items.map(function(it,idx){
    return h("div",{class:"bf-cart-item"},[
      it.image?h("img",{src:it.image,alt:""}):h("div",{class:"bf-cart-noimg"}),
      h("div",{class:"bf-cart-info"},[h("div",{class:"bf-cart-name",text:it.name}),h("div",{class:"bf-muted",text:money(it.price,cur,lang)}),
        h("div",{class:"bf-cart-qty"},[
          h("button",{type:"button","aria-label":"−",onclick:function(){ it.qty--; if(it.qty<1) items.splice(idx,1); save(); cart(); }},["−"]),
          h("span",{text:String(it.qty)}),
          h("button",{type:"button","aria-label":"+",onclick:function(){ it.qty=Math.min(99,it.qty+1); save(); cart(); }},["+"]),
          h("button",{type:"button",class:"bf-cart-remove",onclick:function(){ items.splice(idx,1); save(); cart(); }},[T.remove])
        ])]),
      h("strong",{text:money(it.price*it.qty,cur,lang)})
    ]);
  }));
  panel.appendChild(list); var cb=couponBox(cart); if(cb) panel.appendChild(cb); panel.appendChild(totals(C.delivery?"delivery":"pickup"));
  panel.appendChild(h("button",{type:"button",class:"bf-w-btn bf-cart-cta",onclick:checkout},[T.checkout]));
}
function radio(name,value,text,checked,onchange){ return h("label",{class:"bf-w-radio"},[h("input",{type:"radio",name:name,value:value,checked:checked,onchange:onchange}),h("span",{text:text})]); }
function checkout(){
  panel.textContent=""; panel.appendChild(header(T.checkout));
  var f=null, fulfil=C.delivery?"delivery":"pickup", pay=C.card?"card":"cod";
  var addr=h("div",{class:"bf-w-grid"},[
    h("input",{name:"address",placeholder:T.address,"aria-label":T.address,class:"bf-w-input bf-w-wide",required:true,autocomplete:"street-address"}),
    h("input",{name:"city",placeholder:T.city,"aria-label":T.city,class:"bf-w-input",required:true,autocomplete:"address-level2"}),
    h("input",{name:"postcode",placeholder:T.postcode,"aria-label":T.postcode,class:"bf-w-input",autocomplete:"postal-code"})
  ]);
  var rates=RATES.length>1?h("fieldset",{class:"bf-w-radios"},[h("legend",{class:"bf-muted",text:T.method})].concat(RATES.map(function(r){
    return radio("rate",r.id,(r.name||T.shipping)+" · "+(r.price?money(r.price,cur,lang):T.free),r.id===rateId,function(){ rateId=r.id; sync(); });
  }))):null;
  var tot=h("div");
  function sync(){ addr.style.display=fulfil==="delivery"?"grid":"none"; if(rates) rates.style.display=fulfil==="delivery"?"":"none"; addr.querySelectorAll("input").forEach(function(i){ if(i.name!=="postcode") i.required=fulfil==="delivery"; }); tot.textContent=""; tot.appendChild(totals(fulfil)); btn.textContent=pay==="card"?T.pay:T.order; }
  var err=h("p",{class:"bf-w-error",role:"alert"});
  var btn=h("button",{type:"submit",class:"bf-w-btn bf-cart-cta"},[T.order]);
  f=h("form",{class:"bf-w-form",onsubmit:function(e){
    e.preventDefault(); btn.disabled=true; err.textContent="";
    var d=Object.fromEntries(new FormData(f).entries());
    var body={items:items.map(function(i){return {id:i.id,variant:i.variant||null,qty:i.qty};}),fulfilment:fulfil,payment:pay,rate:rateId,coupon:coupon?coupon.code:null,returnUrl:location.href.split("?")[0],
      customer:{name:d.name,email:d.email,phone:d.phone,address:d.address,city:d.city,postcode:d.postcode,notes:d.notes},noReview:d.noReview==="on"};
    fetch(api+"/api/shop/"+site+"/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})
      .then(function(r){ return r.json().then(function(j){ return {ok:r.ok,j:j}; }); })
      .then(function(x){ if(!x.ok){ err.textContent=x.j.error||T.error; btn.disabled=false; return; }
        if(x.j.url){ location.href=x.j.url; return; }
        items=[]; coupon=null; save(); open("done",{number:x.j.number}); })
      .catch(function(){ err.textContent=T.error; btn.disabled=false; });
  }},[
    h("div",{class:"bf-w-grid"},[
      h("input",{name:"name",placeholder:T.name,"aria-label":T.name,class:"bf-w-input bf-w-wide",required:true,autocomplete:"name"}),
      h("input",{name:"email",type:"email",placeholder:T.email,"aria-label":T.email,class:"bf-w-input",required:true,autocomplete:"email"}),
      h("input",{name:"phone",type:"tel",placeholder:T.phone,"aria-label":T.phone,class:"bf-w-input",required:true,autocomplete:"tel"})
    ]),
    (C.delivery&&C.pickup)?h("div",{class:"bf-w-radios"},[radio("f","delivery",T.delivery,true,function(){ fulfil="delivery"; sync(); }),radio("f","pickup",T.pickup,false,function(){ fulfil="pickup"; sync(); })]):null,
    rates, addr,
    h("textarea",{name:"notes",rows:"2",placeholder:T.notes,"aria-label":T.notes,class:"bf-w-input"}),
    (C.card&&C.cod)?h("div",{class:"bf-w-radios"},[radio("p","card",T.card,true,function(){ pay="card"; sync(); }),radio("p","cod",T.cod,false,function(){ pay="cod"; sync(); })]):null,
    tot, err, btn,
    C.review?h("div",{class:"bf-note"},[h("p",{class:"bf-muted",text:T.reviewNote}),h("label",{class:"bf-w-inline bf-muted"},[h("input",{type:"checkbox",name:"noReview"}),h("span",{text:T.noReview})])]):null,
    h("button",{type:"button",class:"bf-w-link",onclick:cart},["← "+T.back])
  ]);
  panel.appendChild(f); sync();
}
function done(d){
  panel.textContent=""; panel.appendChild(header(T.cart));
  panel.appendChild(h("div",{class:"bf-w-success"},[h("div",{class:"bf-w-check",text:"✓"}),h("h3",{text:T.thanks}),h("p",{text:T.num+": #"+d.number}),h("p",{class:"bf-muted",text:T.emailSent})]));
}
document.addEventListener("click",function(e){
  var t=e.target.closest&&e.target.closest("[data-bf-thumb]");
  if(t){ var m=document.querySelector("[data-bf-main]"); if(m) m.src=t.getAttribute("data-bf-thumb"); return; }
  var b=e.target.closest&&e.target.closest("[data-bf-add]"); if(!b||b.disabled) return;
  var p=JSON.parse(b.getAttribute("data-bf-add")); var k=key(p); var ex=items.find(function(i){return key(i)===k;});
  if(ex) ex.qty=Math.min(99,ex.qty+1); else items.push({id:p.id,variant:p.variant||null,name:p.name,price:p.price,image:p.image,qty:1});
  save(); var old=b.textContent; b.textContent="✓ "+T.added; setTimeout(function(){ b.textContent=old; },1400);
});
document.querySelectorAll("[data-bf-product]").forEach(function(box){
  var P=JSON.parse(box.getAttribute("data-bf-product")); if(!P.variants||!P.variants.length) return;
  var sels=box.querySelectorAll("[data-bf-option]"), price=box.querySelector("[data-bf-price]"), btn=box.querySelector("[data-bf-add]"), msg=box.querySelector("[data-bf-variant-msg]");
  function pick(){
    var vals={}; sels.forEach(function(s){ vals[s.getAttribute("data-bf-option")]=s.value; });
    var v=P.variants.find(function(x){ return Object.keys(vals).every(function(n){ return x.values[n]===vals[n]; }); });
    if(!v){ btn.disabled=true; msg.textContent=T.noCombo; return; }
    price.textContent=money(v.price,cur,lang); btn.disabled=v.soldOut; msg.textContent=v.soldOut?T.soldOut:"";
    btn.setAttribute("data-bf-add",JSON.stringify({id:P.id,variant:v.id,name:P.name+" ("+v.label+")",price:v.price,image:P.image}));
  }
  sels.forEach(function(s){ s.addEventListener("change",pick); }); pick();
});
var q=new URLSearchParams(location.search);
if(q.get("order")){ items=[]; save(); open("done",{number:q.get("order")}); history.replaceState(null,"",location.pathname); }
})();
`;

/**
 * "Open now · closes at 21:00" in the opening-hours block, worked out in the visitor's browser in Cyprus time,
 * so it is right even when the page itself comes from the CDN cache. The block holds the hours as data and the
 * words in the site's language; without JavaScript the badge simply stays hidden.
 */
export const OPEN_NOW_SCRIPT = `
(function(){
var tz="Europe/Nicosia",WD=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
function now(){var o={};new Intl.DateTimeFormat("en-US",{timeZone:tz,weekday:"short",hour:"numeric",minute:"numeric",hourCycle:"h23"}).formatToParts(new Date()).forEach(function(x){o[x.type]=x.value});return{d:WD.indexOf(o.weekday),m:(Number(o.hour)%24)*60+Number(o.minute)}}
function hm(v){v=((v%1440)+1440)%1440;var h=Math.floor(v/60),m=v%60;return(h<10?"0":"")+h+":"+(m<10?"0":"")+m}
function paint(el){try{
var w=JSON.parse(el.getAttribute("data-bf-hours")),days=JSON.parse(el.getAttribute("data-days")),a=function(k){return el.getAttribute(k)||""};
var r=function(d){return w[((d%7)+7)%7]||[]},n=now(),close=null,next=null,i,txt;
r(n.d).forEach(function(x){if(n.m>=x[0]&&n.m<x[1])close=x[1]});
r(n.d-1).forEach(function(x){if(x[1]>1440&&n.m<x[1]-1440)close=x[1]-1440});
if(close!==null){var nonstop=close>=1440&&r(n.d+1).some(function(x){return x[0]===0});txt=a("data-open")+(nonstop?"":" \\u00b7 "+a("data-closes").replace("{t}",hm(close)))}
else{
r(n.d).forEach(function(x){if(x[0]>n.m&&(next===null||x[0]<next[1]))next=[0,x[0]]});
for(i=1;i<8&&next===null;i++){var rs=r(n.d+i);if(rs.length)next=[i,Math.min.apply(null,rs.map(function(x){return x[0]}))]}
txt=a("data-closed");
if(next)txt+=" \\u00b7 "+(next[0]===0?a("data-opens").replace("{t}",hm(next[1])):a("data-opens-day").replace("{d}",next[0]===1?a("data-tomorrow"):days[(n.d+next[0])%7]).replace("{t}",hm(next[1])));
}
var s=el.getElementsByTagName("span");s[0].style.background=close!==null?"#16a34a":"#dc2626";s[0].style.opacity="1";s[1].textContent=txt;el.hidden=false;
}catch(e){}}
function all(){var l=document.querySelectorAll("[data-bf-hours]");for(var i=0;i<l.length;i++)paint(l[i])}
all();setInterval(all,60000);
})();`;

/** Before/after comparison: dragging the slider (or the arrow keys) moves the dividing line. */
export const BEFORE_AFTER_SCRIPT = `
(function(){var l=document.querySelectorAll("[data-bf-ba]");for(var i=0;i<l.length;i++)(function(el){var inp=el.querySelector("input[type=range]");if(!inp)return;
function set(){el.style.setProperty("--bf-ba",inp.value+"%")}inp.addEventListener("input",set);set();})(l[i])})();`;
