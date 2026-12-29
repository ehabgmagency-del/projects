(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';

  function trim(s){ if(s.indexOf('.')>=0){ s=s.replace(/0+$/,''); if(s.charAt(s.length-1)==='.') s=s.slice(0,-1);} return s; }
  function fmt(v){
    if(v==null||!isFinite(v)) return '—';
    if(v===0) return '0';
    var a=Math.abs(v);
    if(a>=1e12||a<1e-7) return trim(Number(v).toExponential(4).replace(/e\+/,'e'));
    var d = a>=1000?2:(a>=100?2:(a>=1?4:7));
    var s=Number(v).toFixed(d);
    var neg = s.charAt(0)==='-'; if(neg) s=s.slice(1);
    var p=s.split('.'); p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); s=trim(p.join('.'));
    return (neg?'-':'')+s;
  }
  function q(v){ return L()==='ar'?ISOc+fmt(v)+ISOE:fmt(v); }
  function uv(v,label){ return ISOc+fmt(v)+' '+label+ISOE; }
  function pct(v){ var s=trim(Number(v).toFixed(1)); return ISOc+s+'%'+ISOE; }

  var CATS={
    length:{en:'Length',ar:'الطول',u:[
      {id:'mm',f:0.001,en:'millimetre',ar:'مليمتر'},
      {id:'cm',f:0.01,en:'centimetre',ar:'سنتيمتر'},
      {id:'m',f:1,en:'metre',ar:'متر'},
      {id:'km',f:1000,en:'kilometre',ar:'كيلومتر'},
      {id:'in',f:0.0254,en:'inch',pl:'inches',ar:'بوصة'},
      {id:'ft',f:0.3048,en:'foot',pl:'feet',ar:'قدم'},
      {id:'yd',f:0.9144,en:'yard',ar:'ياردة'},
      {id:'mi',f:1609.344,en:'mile',ar:'ميل'},
      {id:'nmi',f:1852,en:'nautical mile',ar:'ميل بحري'}
    ]},
    mass:{en:'Weight',ar:'الوزن',u:[
      {id:'g',f:0.001,en:'gram',ar:'جرام'},
      {id:'kg',f:1,en:'kilogram',ar:'كيلوجرام'},
      {id:'t',f:1000,en:'metric tonne',ar:'طن متري'},
      {id:'oz',f:0.028349523125,en:'ounce',ar:'أونصة'},
      {id:'lb',f:0.45359237,en:'pound',ar:'رطل'},
      {id:'st',f:6.35029318,en:'stone',ar:'ستون'},
      {id:'shortton',f:907.18474,en:'US ton',ar:'طن أمريكي'},
      {id:'longton',f:1016.0469088,en:'UK ton',ar:'طن بريطاني'}
    ]},
    volume:{en:'Volume',ar:'الحجم',u:[
      {id:'ml',f:0.001,en:'millilitre',ar:'مليلتر'},
      {id:'l',f:1,en:'litre',ar:'لتر'},
      {id:'m3',f:1000,en:'cubic metre',ar:'متر مكعب'},
      {id:'tsp',f:0.00492892159375,en:'US teaspoon',ar:'ملعقة صغيرة أمريكية'},
      {id:'tbsp',f:0.01478676478125,en:'US tablespoon',ar:'ملعقة كبيرة أمريكية'},
      {id:'cup',f:0.2365882365,en:'US cup',ar:'كوب أمريكي'},
      {id:'uspt',f:0.473176473,en:'US pint',ar:'باينت أمريكي'},
      {id:'usqt',f:0.946352946,en:'US quart',ar:'كوارت أمريكي'},
      {id:'usgal',f:3.785411784,en:'US gallon',ar:'جالون أمريكي'},
      {id:'ukpt',f:0.56826125,en:'UK pint',ar:'باينت بريطاني'},
      {id:'ukgal',f:4.54609,en:'UK gallon',ar:'جالون بريطاني'}
    ]},
    area:{en:'Area',ar:'المساحة',u:[
      {id:'cm2',f:0.0001,en:'square centimetre',ar:'سنتيمتر مربع'},
      {id:'m2',f:1,en:'square metre',ar:'متر مربع'},
      {id:'ft2',f:0.09290304,en:'square foot',ar:'قدم مربع'},
      {id:'yd2',f:0.83612736,en:'square yard',ar:'ياردة مربعة'},
      {id:'acre',f:4046.8564224,en:'acre',ar:'فدان'},
      {id:'ha',f:10000,en:'hectare',ar:'هكتار'},
      {id:'km2',f:1000000,en:'square kilometre',ar:'كيلومتر مربع'},
      {id:'mi2',f:2589988.110336,en:'square mile',ar:'ميل مربع'}
    ]},
    speed:{en:'Speed',ar:'السرعة',u:[
      {id:'kmh',f:1,en:'km/h',nopl:1,ar:'كم/س'},
      {id:'ms',f:3.6,en:'m/s',nopl:1,ar:'م/ث'},
      {id:'mph',f:1.609344,en:'mph',nopl:1,ar:'ميل/س'},
      {id:'knot',f:1.852,en:'knot',ar:'عقدة'},
      {id:'fts',f:1.09728,en:'ft/s',nopl:1,ar:'قدم/ث'}
    ]},
    temp:{en:'Temperature',ar:'الحرارة',u:[
      {id:'c',en:'°C',nopl:1,ar:'°م'},
      {id:'f',en:'°F',nopl:1,ar:'°ف'},
      {id:'k',en:'K',nopl:1,ar:'كلفن'}
    ]}
  };
  var ORDER=['length','mass','volume','area','speed','temp'];
  var DEF={length:['mi','km'],mass:['kg','lb'],volume:['l','usgal'],area:['acre','m2'],speed:['kmh','mph'],temp:['c','f']};

  function unitOf(cat,id){
    var u=CATS[cat].u;
    for(var i=0;i<u.length;i++) if(u[i].id===id) return u[i];
    return u[0];
  }
  function label(cat,id){ var u=unitOf(cat,id); return L()==='ar'?u.ar:u.en; }
  function labelN(cat,id,v){
    var u=unitOf(cat,id);
    if(L()==='ar'||u.nopl) return L()==='ar'?u.ar:u.en;
    if(Math.abs(v-1)<1e-9) return u.en;
    return u.pl||u.en+'s';
  }
  function toBase(cat,id,v){
    if(cat==='temp'){ if(id==='c') return v; if(id==='f') return (v-32)*5/9; return v-273.15; }
    return v*unitOf(cat,id).f;
  }
  function fromBase(cat,id,b){
    if(cat==='temp'){ if(id==='c') return b; if(id==='f') return b*9/5+32; return b+273.15; }
    return b/unitOf(cat,id).f;
  }
  function conv(cat,v,from,to){ return fromBase(cat,to,toBase(cat,from,v)); }

  var TRAPS=[
    {id:'gal',en:'Gallon',ar:'جالون',us:3.785411784,uk:4.54609,enU:'L',arU:'لتر'},
    {id:'qt',en:'Quart',ar:'كوارت',us:0.946352946,uk:1.1365225,enU:'L',arU:'لتر'},
    {id:'pt',en:'Pint',ar:'باينت',us:0.473176473,uk:0.56826125,enU:'L',arU:'لتر'},
    {id:'floz',en:'Fluid ounce',ar:'أونصة سائلة',us:0.0295735295625,uk:0.0284130625,enU:'ml',arU:'ملي'},
    {id:'cup',en:'Cup',ar:'كوب',us:0.2365882365,uk:0.284130625,enU:'ml',arU:'ملي'},
    {id:'ton',en:'Ton',ar:'طن',us:907.18474,uk:1016.0469088,enU:'kg',arU:'كجم'},
    {id:'cwt',en:'Hundredweight',ar:'مئة وزن',us:45.359237,uk:50.80234544,enU:'kg',arU:'كجم'}
  ];
  function trapUnit(t){ return L()==='ar'?t.arU:t.enU; }

  var ANCHORS=[
    {v:1,cat:'length',from:'mi',to:'km',en:'A mile',ar:'الميل'},
    {v:1,cat:'length',from:'ft',to:'m',en:'A foot',ar:'القدم'},
    {v:6,cat:'length',from:'ft',to:'m',en:'Six feet, a tall person',ar:'ستة أقدام، شخص طويل'},
    {v:42.195,cat:'length',from:'km',to:'mi',en:'A marathon',ar:'ماراثون'},
    {v:1,cat:'mass',from:'kg',to:'lb',en:'A kilogram',ar:'الكيلوجرام'},
    {v:1,cat:'mass',from:'st',to:'kg',en:'A stone',ar:'الستون'},
    {v:75,cat:'mass',from:'kg',to:'st',en:'75 kg in stone',ar:'75 كجم بالستون'},
    {v:180,cat:'temp',from:'c',to:'f',en:'An oven at 180 °C',ar:'فرن على 180 °م'},
    {v:37,cat:'temp',from:'c',to:'f',en:'Body temperature',ar:'حرارة الجسم'},
    {v:100,cat:'speed',from:'kmh',to:'mph',en:'100 km/h',ar:'100 كم/س'},
    {v:1,cat:'speed',from:'knot',to:'kmh',en:'A knot',ar:'العقدة'},
    {v:1,cat:'area',from:'acre',to:'m2',en:'An acre',ar:'الفدان'},
    {v:1,cat:'area',from:'ha',to:'acre',en:'A hectare',ar:'الهكتار'},
    {v:1,cat:'volume',from:'usgal',to:'l',en:'A US gallon',ar:'جالون أمريكي'},
    {v:1,cat:'volume',from:'ukgal',to:'l',en:'A UK gallon',ar:'جالون بريطاني'}
  ];

  var amountEl=document.getElementById('amount'), catEl=document.getElementById('cat');
  var fromEl=document.getElementById('fromU'), toEl=document.getElementById('toU');
  var ukAmtEl=document.getElementById('ukAmt'), ukUnitEl=document.getElementById('ukUnit');
  var outC=document.getElementById('out-convert'), noteC=document.getElementById('note-convert'), wrapC=document.getElementById('wrap-convert');
  var outU=document.getElementById('out-uk'), noteU=document.getElementById('note-uk'), wrapU=document.getElementById('wrap-uk');
  var outA=document.getElementById('out-anchors'), wrapA=document.getElementById('wrap-anchors');
  var state={tab:'convert',cat:'length',from:'mi',to:'km',uk:'gal'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function fillSelect(el,items,sel){
    el.innerHTML=items.map(function(o){return '<option value="'+o.v+'"'+(o.v===sel?' selected':'')+'>'+o.t+'</option>';}).join('');
  }
  function buildCats(){
    fillSelect(catEl,ORDER.map(function(k){return {v:k,t:L()==='ar'?CATS[k].ar:CATS[k].en};}),state.cat);
  }
  function buildUnits(){
    var items=CATS[state.cat].u.map(function(u){return {v:u.id,t:L()==='ar'?u.ar:u.en};});
    fillSelect(fromEl,items,state.from);
    fillSelect(toEl,items,state.to);
  }
  function buildUk(){
    fillSelect(ukUnitEl,TRAPS.map(function(t){return {v:t.id,t:L()==='ar'?t.ar:t.en};}),state.uk);
  }

  function renderConvert(){
    var cat=state.cat;
    var v=parseFloat(amountEl.value); if(!isFinite(v)) v=0;
    var from=state.from, to=state.to;
    var res=conv(cat,v,from,to);
    var back=conv(cat,res,to,from);
    var fl=labelN(cat,from,v), tl=labelN(cat,to,res);
    var head=T(uv(v,fl)+' = '+uv(res,tl), uv(v,fl)+' = '+uv(res,tl));
    var sub;
    if(cat==='temp'){
      sub=T('Temperature is not a multiplication: the scales have different zero points as well as different step sizes.',
            'الحرارة مش ضرب: المقاييس ليها نقط صفر مختلفة وكمان حجم خطوة مختلف.');
    } else {
      var one=conv(cat,1,from,to);
      sub=T('One '+label(cat,from)+' is '+uv(one,labelN(cat,to,one))+', and that ratio is exact, not rounded.',
            'الواحد '+fl+' = '+uv(one,tl)+'، والنسبة دي دقيقة مش مقربة.');
    }
    outC.innerHTML=verdict('v-ok',T('RESULT','النتيجة'),head,sub)+
      kpis([
        [T('Answer','الناتج'), uv(res,tl)],
        [T('1 '+label(cat,from),'1 '+label(cat,from)), uv(conv(cat,1,from,to),labelN(cat,to,conv(cat,1,from,to)))],
        [T('The reverse','بالعكس'), uv(conv(cat,1,to,from),labelN(cat,from,conv(cat,1,to,from)))],
        [T('Back again','رجوع تاني'), uv(back,fl), T('check','تحقق')]
      ]);

    var work;
    if(cat==='temp'){
      if(from===to) work=T('Same scale, so the number does not change.','نفس المقياس، فالرقم ما بيتغيرش.');
      else if(from==='c'&&to==='f') work=T(fmt(v)+' × 9 ÷ 5 + 32 = '+fmt(res)+' °F',''+q(v)+' × 9 ÷ 5 + 32 = '+q(res)+' °ف');
      else if(from==='f'&&to==='c') work=T('('+fmt(v)+' − 32) × 5 ÷ 9 = '+fmt(res)+' °C','('+q(v)+' − 32) × 5 ÷ 9 = '+q(res)+' °م');
      else if(from==='c'&&to==='k') work=T(fmt(v)+' + 273.15 = '+fmt(res)+' K',''+q(v)+' + 273.15 = '+q(res)+' كلفن');
      else if(from==='k'&&to==='c') work=T(fmt(v)+' − 273.15 = '+fmt(res)+' °C',''+q(v)+' − 273.15 = '+q(res)+' °م');
      else if(from==='f'&&to==='k') work=T('('+fmt(v)+' − 32) × 5 ÷ 9 + 273.15 = '+fmt(res)+' K','('+q(v)+' − 32) × 5 ÷ 9 + 273.15 = '+q(res)+' كلفن');
      else work=T(fmt(v)+' − 273.15 = '+fmt((v-273.15))+' °C, × 9 ÷ 5 + 32 = '+fmt(res)+' °F',''+q(v)+' − 273.15 = '+q(v-273.15)+' °م، × 9 ÷ 5 + 32 = '+q(res)+' °ف');
    } else {
      var b=toBase(cat,from,v);
      work=T(fmt(v)+' × '+fmt(unitOf(cat,from).f)+' = '+fmt(b)+' (the base unit), then ÷ '+fmt(unitOf(cat,to).f)+' = '+fmt(res)+' '+tl+'.',
             ''+q(v)+' × '+q(unitOf(cat,from).f)+' = '+q(b)+' (الوحدة الأساسية)، بعدين ÷ '+q(unitOf(cat,to).f)+' = '+q(res)+' '+tl+'.');
    }
    noteC.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+work;

    var rows=CATS[cat].u.map(function(u){
      var r=conv(cat,v,from,u.id);
      var mark=u.id===to?' style="font-weight:700"':'';
      return '<tr'+mark+'><td>'+(L()==='ar'?u.ar:u.en)+'</td><td class="n">'+q(r)+'</td></tr>';
    }).join('');
    wrapC.innerHTML='<table class="tbl"><thead><tr><th>'+T('Unit','الوحدة')+'</th><th>'+T(uv(v,fl)+' in this unit',uv(v,fl)+' بالوحدة دي')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('The bold row is the unit you asked for. Every row is the same amount measured a different way, so the numbers should shrink and grow together.','السطر العريض هو الوحدة اللي طلبتها. كل سطر هو نفس المقدار مقيس بطريقة تانية، فالأرقام المفروض تصغر وتكبر مع بعض.')+'</p>';
  }

  function renderUk(){
    var a=parseFloat(ukAmtEl.value); if(!isFinite(a)||a<0) a=0;
    var t=null;
    for(var i=0;i<TRAPS.length;i++) if(TRAPS[i].id===state.uk) t=TRAPS[i];
    if(!t) t=TRAPS[0];
    var usv=a*t.us, ukv=a*t.uk;
    var diff=(t.uk-t.us)/t.us*100;
    var bigger = diff>0 ? T('UK','البريطاني') : T('US','الأمريكي');
    var tn=L()==='ar'?t.ar:t.en;
    var head=T(uv(a,tn)+' is '+uv(usv,trapUnit(t))+' in the US and '+uv(ukv,trapUnit(t))+' in the UK.',
               uv(a,tn)+' = '+uv(usv,trapUnit(t))+' في أمريكا و'+uv(ukv,trapUnit(t))+' في بريطانيا.');
    var sub=T('The '+bigger+' '+tn.toLowerCase()+' is '+pct(Math.abs(diff))+' bigger, from the same word on two different historical definitions.',
              tn+' ال'+bigger+' أكبر بـ'+pct(Math.abs(diff))+'، نفس الكلمة على تعريفين تاريخيين مختلفين.');
    outU.innerHTML=verdict('v-warn',T('TRAP','الفخ'),head,sub)+
      kpis([
        [T('US','أمريكا'), uv(usv,trapUnit(t))],
        [T('UK','بريطانيا'), uv(ukv,trapUnit(t))],
        [T('Difference','الفرق'), uv(Math.abs(ukv-usv),trapUnit(t))],
        [T('Ratio','النسبة'), uv(t.uk/t.us,'')]
      ]);
    noteU.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T(fmt(a)+' × '+fmt(t.us)+' = '+fmt(usv)+' and '+fmt(a)+' × '+fmt(t.uk)+' = '+fmt(ukv)+', so the two readings differ by '+fmt(Math.abs(ukv-usv))+' '+trapUnit(t)+'.',
        ''+q(a)+' × '+q(t.us)+' = '+q(usv)+' و'+q(a)+' × '+q(t.uk)+' = '+q(ukv)+'، يعني القراءتين بينهم فرق '+q(Math.abs(ukv-usv))+' '+trapUnit(t)+'.');
    var rows=TRAPS.map(function(r){
      var d=(r.uk-r.us)/r.us*100;
      var mark=r.id===t.id?' style="font-weight:700"':'';
      return '<tr'+mark+'><td>'+(L()==='ar'?r.ar:r.en)+'</td><td class="n">'+uv(a*r.us,trapUnit(r))+'</td><td class="n">'+uv(a*r.uk,trapUnit(r))+'</td><td class="n">'+pct(d>0?d:-d)+' '+T(d>0?'UK bigger':'US bigger',d>0?'البريطاني أكبر':'الأمريكي أكبر')+'</td></tr>';
    }).join('');
    wrapU.innerHTML='<table class="tbl"><thead><tr><th>'+T('Unit','الوحدة')+'</th><th>'+T('US','أمريكا')+'</th><th>'+T('UK','بريطانيا')+'</th><th>'+T('Gap','الفرق')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('The imperial cup here is the old 10 fluid ounce cup, 284 ml. British recipes today mostly use a 250 ml metric cup, and a US stick of butter is 113 g against 110 g in the UK, which is why a cake can come out different in another country.','الكوب الإمبراطوري هنا هو القديم بتاع 10 أونصات سائلة، 284 ملي. وصفات بريطانيا النهاردة غالبًا بتستخدم كوب متري 250 ملي، وإصبع الزبدة الأمريكي 113 جم مقابل 110 في بريطانيا، وعشان كده كيكة ممكن تطلع مختلفة في بلد تاني.')+'</p>';
  }

  function renderAnchors(){
    var rows=ANCHORS.map(function(x){
      var r=conv(x.cat,x.v,x.from,x.to);
      return '<tr><td>'+(L()==='ar'?x.ar:x.en)+'</td><td class="n">'+uv(x.v,labelN(x.cat,x.from,x.v))+'</td><td class="n">'+uv(r,labelN(x.cat,x.to,r))+'</td></tr>';
    }).join('');
    var v=parseFloat(amountEl.value); if(!isFinite(v)) v=0;
    var own=conv(state.cat,v,state.from,state.to);
    outA.innerHTML=verdict('v-ok',T('SHORTCUTS','اختصارات'),
      T('Fifteen conversions that cover most of the everyday cases.','خمستاشر تحويل بيغطوا أغلب الحالات اليومية.'),
      T('The list is computed each time the page loads, from the same factors the converter uses.','الستة بتتحسب كل مرة الصفحة تفتح، من نفس المعاملات اللي المحوّل بيستخدمها.'))+
      kpis([
        [T('Your amount','مقدارك'), uv(v,labelN(state.cat,state.from,v))],
        [T('In the other unit','بالوحدة التانية'), uv(own,labelN(state.cat,state.to,own))],
        [T('Categories here','أنواع هنا'), q(ORDER.length,0)],
        [T('Units here','وحدات هنا'), q(ORDER.reduce(function(s,k){return s+CATS[k].u.length;},0),0)]
      ]);
    wrapA.innerHTML='<table class="tbl"><thead><tr><th>'+T('Case','الحالة')+'</th><th>'+T('In','بـ')+'</th><th>'+T('Equals','يساوي')+'</th></tr></thead><tbody>'+rows+'</tbody></table>';
  }

  function render(){
    if(state.tab==='convert') renderConvert();
    if(state.tab==='uk') renderUk();
    if(state.tab==='anchors') renderAnchors();
  }
  function show(tab){
    state.tab=tab;
    ['convert','uk','anchors'].forEach(function(k){ document.getElementById('pane-'+k).hidden=(k!==tab); });
    var tg=document.getElementById('topGrid'); if(tg) tg.hidden=(tab==='uk');
    Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
      b.setAttribute('aria-pressed', b.getAttribute('data-tab')===tab?'true':'false');
    });
    render();
  }

  catEl.addEventListener('change',function(){
    state.cat=catEl.value;
    state.from=DEF[state.cat][0];
    state.to=DEF[state.cat][1];
    buildUnits(); render();
  });
  fromEl.addEventListener('change',function(){ state.from=fromEl.value; render(); });
  toEl.addEventListener('change',function(){ state.to=toEl.value; render(); });
  amountEl.addEventListener('input',render);
  ukAmtEl.addEventListener('input',render);
  ukUnitEl.addEventListener('change',function(){ state.uk=ukUnitEl.value; render(); });
  Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
    b.addEventListener('click',function(){ show(b.getAttribute('data-tab')); });
  });
  document.addEventListener('langchange',function(){ buildCats(); buildUnits(); buildUk(); render(); });

  var p=new URLSearchParams(location.search);
  var c=p.get('cat'); if(c&&CATS[c]) state.cat=c;
  var u0=CATS[state.cat].u;
  state.from=DEF[state.cat][0]; state.to=DEF[state.cat][1];
  var f=p.get('from'); if(f&&u0.some(function(x){return x.id===f;})) state.from=f;
  var t0=p.get('to'); if(t0&&u0.some(function(x){return x.id===t0;})) state.to=t0;
  var av=p.get('v'); if(av!==null&&isFinite(parseFloat(av))){ amountEl.value=av; ukAmtEl.value=av; }
  var uk=p.get('uk'); if(uk&&TRAPS.some(function(x){return x.id===uk;})) state.uk=uk;
  var tab=p.get('tab'); var start=(tab==='uk'||tab==='anchors')?tab:'convert';
  buildCats(); buildUnits(); buildUk(); show(start);
})();
