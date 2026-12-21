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
var S={el:{service:"Υπηρεσία",date:"Ημέρα",time:"Ώρα",noTimes:"Δεν υπάρχουν ελεύθερες ώρες αυτή την ημέρα.",loading:"Φόρτωση...",name:"Ονοματεπώνυμο",email:"Email",phone:"Τηλέφωνο",people:"Άτομα",notes:"Σημειώσεις (προαιρετικά)",book:"Επιβεβαίωση κράτησης",back:"Πίσω",min:"λεπτά",done:"Η κράτησή σας έγινε!",pending:"Λάβαμε το αίτημά σας! Θα σας στείλουμε επιβεβαίωση σύντομα.",emailSent:"Θα λάβετε email με τις λεπτομέρειες.",taken:"Αυτή η ώρα μόλις κλείστηκε. Διαλέξτε άλλη.",error:"Κάτι πήγε στραβά. Δοκιμάστε ξανά.",off:"Οι online κρατήσεις δεν είναι διαθέσιμες αυτή τη στιγμή.",another:"Νέα κράτηση",closed:"Κλειστά",prevWeek:"Προηγούμενη εβδομάδα",nextWeek:"Επόμενη εβδομάδα"},
       en:{service:"Service",date:"Day",time:"Time",noTimes:"No free times on this day.",loading:"Loading...",name:"Full name",email:"Email",phone:"Phone",people:"People",notes:"Notes (optional)",book:"Confirm booking",back:"Back",min:"min",done:"You're booked!",pending:"We received your request! We'll confirm shortly.",emailSent:"You'll receive an email with the details.",taken:"This time was just booked. Please pick another.",error:"Something went wrong. Please try again.",off:"Online booking isn't available right now.",another:"New booking",closed:"Closed",prevWeek:"Previous week",nextWeek:"Next week"}};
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
      h("button",{type:"submit",class:"bf-w-btn"},[T.book+" · "+st.time])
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
var S={el:{cart:"Καλάθι",empty:"Το καλάθι είναι άδειο.",subtotal:"Υποσύνολο",shipping:"Μεταφορικά",free:"Δωρεάν",total:"Σύνολο",checkout:"Ολοκλήρωση παραγγελίας",back:"Πίσω στο καλάθι",name:"Ονοματεπώνυμο",email:"Email",phone:"Τηλέφωνο",address:"Διεύθυνση",city:"Πόλη",postcode:"Τ.Κ.",notes:"Σημειώσεις",delivery:"Αποστολή",pickup:"Παραλαβή από το κατάστημα",card:"Πληρωμή με κάρτα",cod:"Πληρωμή στην παράδοση / παραλαβή",order:"Υποβολή παραγγελίας",pay:"Συνέχεια στην πληρωμή",thanks:"Ευχαριστούμε για την παραγγελία!",num:"Αριθμός παραγγελίας",emailSent:"Θα λάβετε email με τις λεπτομέρειες.",error:"Κάτι πήγε στραβά. Δοκιμάστε ξανά.",added:"Προστέθηκε στο καλάθι",close:"Κλείσιμο",remove:"Αφαίρεση",freeOver:"Δωρεάν μεταφορικά για παραγγελίες άνω των"},
       en:{cart:"Cart",empty:"Your cart is empty.",subtotal:"Subtotal",shipping:"Shipping",free:"Free",total:"Total",checkout:"Checkout",back:"Back to cart",name:"Full name",email:"Email",phone:"Phone",address:"Address",city:"City",postcode:"Postcode",notes:"Notes",delivery:"Delivery",pickup:"Pick up from the store",card:"Pay by card",cod:"Pay on delivery / pickup",order:"Place order",pay:"Continue to payment",thanks:"Thank you for your order!",num:"Order number",emailSent:"You'll receive an email with the details.",error:"Something went wrong. Please try again.",added:"Added to cart",close:"Close",remove:"Remove",freeOver:"Free shipping on orders over"}};
var T=S[lang], KEY="bf-cart-"+site, items=[];
try{ items=JSON.parse(localStorage.getItem(KEY)||"[]"); }catch(e){}
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(items)); }catch(e){} fab(); }
function count(){ return items.reduce(function(a,i){return a+i.qty;},0); }
function subtotal(){ return items.reduce(function(a,i){return a+i.qty*i.price;},0); }
function ship(f){ if(f==="pickup") return 0; if(C.freeShippingOver>0&&subtotal()>=C.freeShippingOver) return 0; return C.shippingFee; }
var fabBtn=h("button",{type:"button",class:"bf-cart-fab","aria-label":T.cart,onclick:function(){ open("cart"); }});
var host=document.querySelector(".bf-site")||document.body; host.appendChild(fabBtn);
function fab(){ var n=count(); fabBtn.style.display=n?"flex":"none"; fabBtn.textContent=""; fabBtn.appendChild(h("span",{text:"🛒"})); fabBtn.appendChild(h("span",{class:"bf-cart-count",text:String(n)})); }
fab();
var overlay=null, panel=null;
function close(){ if(overlay){ overlay.remove(); overlay=null; } }
function open(view,data){
  close();
  overlay=h("div",{class:"bf-cart-overlay",onclick:function(e){ if(e.target===overlay) close(); }});
  panel=h("div",{class:"bf-cart-panel",role:"dialog","aria-label":T.cart});
  overlay.appendChild(panel); host.appendChild(overlay);
  if(view==="done") return done(data);
  view==="checkout"?checkout():cart();
}
function header(title){ return h("div",{class:"bf-cart-head"},[h("strong",{text:title}),h("button",{type:"button",class:"bf-cart-x","aria-label":T.close,onclick:close},["×"])]); }
function totals(f){
  var s=subtotal(), sh=ship(f||"delivery");
  return h("div",{class:"bf-cart-totals"},[
    h("div",{},[h("span",{text:T.subtotal}),h("span",{text:money(s,cur,lang)})]),
    (C.delivery&&f!=="pickup")?h("div",{},[h("span",{text:T.shipping}),h("span",{text:sh?money(sh,cur,lang):T.free})]):null,
    h("div",{class:"bf-cart-total"},[h("span",{text:T.total}),h("span",{text:money(s+(C.delivery&&f!=="pickup"?sh:0),cur,lang)})]),
    (C.freeShippingOver>0&&C.delivery)?h("p",{class:"bf-muted bf-cart-note",text:T.freeOver+" "+money(C.freeShippingOver,cur,lang)}):null
  ]);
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
  panel.appendChild(list); panel.appendChild(totals("delivery"));
  panel.appendChild(h("button",{type:"button",class:"bf-w-btn bf-cart-cta",onclick:checkout},[T.checkout]));
}
function radio(name,value,text,checked,onchange){ return h("label",{class:"bf-w-radio"},[h("input",{type:"radio",name:name,value:value,checked:checked,onchange:onchange}),h("span",{text:text})]); }
function checkout(){
  panel.textContent=""; panel.appendChild(header(T.checkout));
  var f=null, fulfil=C.delivery?"delivery":"pickup", pay=C.card?"card":"cod";
  var addr=h("div",{class:"bf-w-grid"},[
    h("input",{name:"address",placeholder:T.address,class:"bf-w-input bf-w-wide",required:true,autocomplete:"street-address"}),
    h("input",{name:"city",placeholder:T.city,class:"bf-w-input",required:true,autocomplete:"address-level2"}),
    h("input",{name:"postcode",placeholder:T.postcode,class:"bf-w-input",autocomplete:"postal-code"})
  ]);
  var tot=h("div");
  function sync(){ addr.style.display=fulfil==="delivery"?"grid":"none"; addr.querySelectorAll("input[required],input").forEach(function(i){ if(i.name!=="postcode") i.required=fulfil==="delivery"; }); tot.textContent=""; tot.appendChild(totals(fulfil)); btn.textContent=pay==="card"?T.pay:T.order; }
  var err=h("p",{class:"bf-w-error"});
  var btn=h("button",{type:"submit",class:"bf-w-btn bf-cart-cta"},[T.order]);
  f=h("form",{class:"bf-w-form",onsubmit:function(e){
    e.preventDefault(); btn.disabled=true; err.textContent="";
    var d=Object.fromEntries(new FormData(f).entries());
    var body={items:items.map(function(i){return {id:i.id,qty:i.qty};}),fulfilment:fulfil,payment:pay,returnUrl:location.href.split("?")[0],
      customer:{name:d.name,email:d.email,phone:d.phone,address:d.address,city:d.city,postcode:d.postcode,notes:d.notes}};
    fetch(api+"/api/shop/"+site+"/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})
      .then(function(r){ return r.json().then(function(j){ return {ok:r.ok,j:j}; }); })
      .then(function(x){ if(!x.ok){ err.textContent=x.j.error||T.error; btn.disabled=false; return; }
        if(x.j.url){ location.href=x.j.url; return; }
        items=[]; save(); open("done",{number:x.j.number}); })
      .catch(function(){ err.textContent=T.error; btn.disabled=false; });
  }},[
    h("div",{class:"bf-w-grid"},[
      h("input",{name:"name",placeholder:T.name,class:"bf-w-input bf-w-wide",required:true,autocomplete:"name"}),
      h("input",{name:"email",type:"email",placeholder:T.email,class:"bf-w-input",required:true,autocomplete:"email"}),
      h("input",{name:"phone",type:"tel",placeholder:T.phone,class:"bf-w-input",required:true,autocomplete:"tel"})
    ]),
    (C.delivery&&C.pickup)?h("div",{class:"bf-w-radios"},[radio("f","delivery",T.delivery,true,function(){ fulfil="delivery"; sync(); }),radio("f","pickup",T.pickup,false,function(){ fulfil="pickup"; sync(); })]):null,
    addr,
    h("textarea",{name:"notes",rows:"2",placeholder:T.notes,class:"bf-w-input"}),
    (C.card&&C.cod)?h("div",{class:"bf-w-radios"},[radio("p","card",T.card,true,function(){ pay="card"; sync(); }),radio("p","cod",T.cod,false,function(){ pay="cod"; sync(); })]):null,
    tot, err, btn,
    h("button",{type:"button",class:"bf-w-link",onclick:cart},["← "+T.back])
  ]);
  panel.appendChild(f); sync();
}
function done(d){
  panel.textContent=""; panel.appendChild(header(T.cart));
  panel.appendChild(h("div",{class:"bf-w-success"},[h("div",{class:"bf-w-check",text:"✓"}),h("h3",{text:T.thanks}),h("p",{text:T.num+": #"+d.number}),h("p",{class:"bf-muted",text:T.emailSent})]));
}
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-bf-add]"); if(!b||b.disabled) return;
  var p=JSON.parse(b.getAttribute("data-bf-add")); var ex=items.find(function(i){return i.id===p.id;});
  if(ex) ex.qty=Math.min(99,ex.qty+1); else items.push({id:p.id,name:p.name,price:p.price,image:p.image,qty:1});
  save(); var old=b.textContent; b.textContent="✓ "+T.added; setTimeout(function(){ b.textContent=old; },1400);
});
var q=new URLSearchParams(location.search);
if(q.get("order")){ items=[]; save(); open("done",{number:q.get("order")}); history.replaceState(null,"",location.pathname); }
})();
`;
