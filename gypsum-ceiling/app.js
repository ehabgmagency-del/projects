(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';

  function trim(s){ if(s.indexOf('.')>=0){ s=s.replace(/0+$/,''); if(s.charAt(s.length-1)==='.') s=s.slice(0,-1);} return s; }
  function fixed(v,d){ var s=Number(v).toFixed(d); var p=s.split('.'); p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); return p.join('.'); }
  function fmt(v,d){
    if(v==null||!isFinite(v)) return '—';
    if(d==null) d=Math.abs(v)>=100?0:1;
    return trim(fixed(v,d));
  }
  function LTR(x){ return '\u2066'+x+'\u2069'; }
  function FX(expr){ return '<span class="fx">'+expr+'</span>'; }
  function twoLines(prose,formula){ return '<span class="ar">'+prose+'</span><span class="fxl" dir="ltr">'+formula+'</span>'; }
  var PL={cans:'can',boxes:'box',bags:'bag',rolls:'roll',boards:'board',sheets:'sheet',tiles:'tile',blocks:'block',buckets:'bucket',coats:'coat',layers:'layer',showers:'shower',packs:'pack',bars:'bar',pieces:'piece',screws:'screw',sacks:'sack',tubes:'tube',pipes:'pipe',hours:'hour',days:'day',years:'year',rolls_:'roll',pans:'pan',pots:'pot',bottles:'bottle',cartons:'carton',boxes_:'box'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function money(v,d){ return uv(v, T('EGP','جنيه'), d==null?0:d); }
  function m2U(v,d){ return uv(v, T('m²','م²'), d==null?1:d); }
  function mU(v,d){ return uv(v, T('m','م'), d==null?1:d); }
  function bdU(v,d){ return uv(v, T('boards','لوح'), d==null?0:d); }
  function kgU(v,d){ return uv(v, T('kg','كجم'), d==null?1:d); }
  function pu(n,one,many,arOne,arMany){ var w=n===1?(L()==='ar'?arOne:one):(L()==='ar'?arMany:many); return uv(n,w,0); }

  /*MATH-START*/
  var SCREW_M2=25, COMPOUND_M2=0.4, TAPE_M2=1.2, BOX=1000, CBAG=25, TROLL=90;
  function area(len,wid){ return len*wid; }
  function boardArea(bl,bw){ return bl*bw; }
  function boardsNeed(a,bl,bw){ return a/boardArea(bl,bw); }
  function boardsBuy(a,bl,bw,waste){ return Math.ceil(boardsNeed(a,bl,bw)*(1+waste/100)); }
  /*MATH-END*/

  var elLen=document.getElementById('len'), elWid=document.getElementById('wid'), elBL=document.getElementById('bl'), elBW=document.getElementById('bw');
  var elWaste=document.getElementById('waste'), elBP=document.getElementById('bprice'), elPRate=document.getElementById('prate');
  var elPPrice=document.getElementById('pprice'), elSPrice=document.getElementById('sprice'), elCPrice=document.getElementById('cprice');
  var elLab=document.getElementById('labour'), elTPrice=document.getElementById('tprice');
  var outB=document.getElementById('out-boards'), noteB=document.getElementById('note-boards'), wrapB=document.getElementById('wrap-boards');
  var outM=document.getElementById('out-metal'), noteM=document.getElementById('note-metal'), wrapM=document.getElementById('wrap-metal');
  var outK=document.getElementById('out-money'), noteK=document.getElementById('note-money'), wrapK=document.getElementById('wrap-money');
  var state={tab:'boards'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {len:n(elLen,5,1,40), wid:n(elWid,4,1,40), bl:n(elBL,2.4,1.2,3.6), bw:n(elBW,1.2,0.6,1.5),
      waste:n(elWaste,10,0,25), bprice:n(elBP,190,60,900), prate:n(elPRate,2.2,1.2,4), pprice:n(elPPrice,25,5,200),
      sprice:n(elSPrice,250,50,1500), cprice:n(elCPrice,320,60,2000), labour:n(elLab,120,0,800), tprice:n(elTPrice,45,10,400)};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var a=area(s.len,s.wid);
    var ba=boardArea(s.bl,s.bw);
    var need=boardsNeed(a,s.bl,s.bw);
    var buy=boardsBuy(a,s.bl,s.bw,s.waste);
    var metalM=a*s.prate, metalCost=metalM*s.pprice;
    var screws=a*SCREW_M2, boxes=Math.ceil(screws/BOX), screwCost=boxes*s.sprice;
    var ckg=a*COMPOUND_M2, bags=Math.ceil(ckg/CBAG), compCost=bags*s.cprice;
    var tapeM=a*TAPE_M2, rolls=Math.ceil(tapeM/TROLL), tapeCost=rolls*s.tprice;
    var boardCost=buy*s.bprice, labCost=a*s.labour;
    var materials=boardCost+metalCost+screwCost+compCost+tapeCost;
    var total=materials+labCost;
    return {a:a, ba:ba, need:need, buy:buy, metalM:metalM, metalCost:metalCost, screws:screws, boxes:boxes, screwCost:screwCost,
      ckg:ckg, bags:bags, compCost:compCost, tapeM:tapeM, rolls:rolls, tapeCost:tapeCost,
      boardCost:boardCost, labCost:labCost, materials:materials, total:total,
      perM2:a>0?total/a:0, matShare:total>0?materials/total*100:0, labShare:total>0?labCost/total*100:0};
  }

  function renderBoards(s,c){
    outB.innerHTML = verdict('v-ok', T('The boards','الألواح'),
        T(m2U(c.a)+' of ceiling takes '+bdU(c.need)+' of '+uv(s.bl,T('m','م'),1)+' by '+uv(s.bw,T('m','م'),1)+', so you buy '+bdU(c.buy)+'.',
          m2U(c.a)+' سقف تاخد '+bdU(c.need)+' مقاس '+uv(s.bl,T('m','م'),1)+' في '+uv(s.bw,T('m','م'),1)+'، يعني بتشتري '+bdU(c.buy)+'.'),
        T('A board is '+m2U(c.ba,2)+', so the area divided by it is '+LTR(fixed(c.need,2))+' boards, and the waste of '+pc(s.waste,0)+' brings it to '+LTR(fixed(c.buy,0))+' to buy. The boards cost '+money(c.boardCost)+' at '+money(s.bprice)+' each.',
          'اللوح '+m2U(c.ba,2)+'، فالمساحة عليه تبقى '+LTR(fixed(c.need,2))+' لوح، والهدر '+pc(s.waste,0)+' بيوصلها لـ'+LTR(fixed(c.buy,0))+' تشتريهم. والألواح بـ'+money(c.boardCost)+' على '+money(s.bprice)+' للوح.'))
      + kpis([
        [T('Ceiling','السقف'), m2U(c.a), T('floor area','مساحة الأرضية')],
        [T('Boards needed','ألواح مطلوبة'), bdU(c.need), T('at '+fmt(c.ba,2)+' m² each','كل لوح '+fmt(c.ba,2)+' م²')],
        [T('Buy','تشتري'), bdU(c.buy), T('with '+fmt(s.waste,0)+'% waste','مع '+fmt(s.waste,0)+'% هدر')],
        [T('Boards cost','الألواح بيكلفوا'), money(c.boardCost), T('at this price','على السعر ده')]
      ]);
    noteB.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: المساحة = '+FX(fixed(c.a,1))+' م²، والمطلوب '+FX(fixed(c.need,2))+' لوح، وتشتري '+FX(fixed(c.buy,0))+'، والألواح بـ'+FX(fixed(c.boardCost,0))+' جنيه.',
          'area '+fixed(s.len,1)+' × '+fixed(s.wid,1)+' = '+fixed(c.a,1)+' m² · board '+fixed(s.bl,1)+' × '+fixed(s.bw,1)+' = '+fixed(c.ba,2)+' m² · boards '+fixed(c.a,1)+' ÷ '+fixed(c.ba,2)+' = '+fixed(c.need,2)+' · buy '+fixed(c.need,2)+' × '+fixed(1+s.waste/100,2)+' = '+fixed(c.buy,0))
      : 'With your numbers: area = '+LTR(fixed(s.len,1))+' × '+LTR(fixed(s.wid,1))+' = '+LTR(fixed(c.a,1))+' m². Board = '+LTR(fixed(c.ba,2))+' m². Boards = '+LTR(fixed(c.need,2))+'. Buy = '+LTR(fixed(c.buy,0))+' with waste.';
    var sizes=[[2.4,1.2],[3.0,1.2],[1.8,1.2],[2.4,0.9]], tr=[];
    sizes.forEach(function(sz){
      var n=boardsNeed(c.a,sz[0],sz[1]), b=boardsBuy(c.a,sz[0],sz[1],s.waste);
      tr.push([{t:LTR(fixed(sz[0],1))+' × '+LTR(fixed(sz[1],1)),hl:(sz[0]===s.bl&&sz[1]===s.bw)},{t:LTR(fixed(n,2)),n:1},{t:bdU(b),n:1},{t:money(b*s.bprice),n:1}]);
    });
    wrapB.innerHTML = table([T('Board (m)','اللوح (م)'),T('Needed','مطلوب'),T('Buy','تشتري'),T('Cost','تكلفة')],tr);
  }

  function renderMetal(s,c){
    outM.innerHTML = verdict('v-ok', T('Metal and fixing','الحديد والتثبيت'),
        T('The metal is '+mU(c.metalM)+' at '+uv(s.prate,T('m a m²','م للمتر'),1)+', which is '+money(c.metalCost)+', plus '+uv(c.screws,T('screws','برغي'),0)+', '+kgU(c.ckg)+' of compound and '+mU(c.tapeM)+' of tape.',
          'الحديد '+mU(c.metalM)+' على '+uv(s.prate,T('m a m²','م للمتر'),1)+'، يعني '+money(c.metalCost)+'، زائد '+uv(c.screws,T('screws','برغي'),0)+'، و'+kgU(c.ckg)+' معجون، و'+mU(c.tapeM)+' شريط.'),
        T('You buy it in whole units: '+pu(c.boxes,'box','boxes','علبة','علب')+' of screws, '+pu(c.bags,'bag','bags','شيكارة','شكاير')+' of compound, '+pu(c.rolls,'roll','rolls','رول','رولات')+' of tape. That rounding is the difference between a materials list and a shopping list.',
          'بتشتري بوحدات كاملة: '+pu(c.boxes,'box','boxes','علبة','علب')+' براغي، و'+pu(c.bags,'bag','bags','شيكارة','شكاير')+' معجون، و'+pu(c.rolls,'roll','rolls','رول','رولات')+' شريط. والتقريب ده هو الفرق بين قايمة مواد وقايمة مشتريات.'))
      + kpis([
        [T('Metal','الحديد'), mU(c.metalM), money(c.metalCost)],
        [T('Screws','البراغي'), uv(c.screws,T('screws','برغي'),0), pu(c.boxes,'box','boxes','علبة','علب')],
        [T('Compound','المعجون'), kgU(c.ckg), pu(c.bags,'bag','bags','شيكارة','شكاير')],
        [T('Tape','الشريط'), mU(c.tapeM), pu(c.rolls,'roll','rolls','رول','رولات')]
      ]);
    noteM.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الحديد '+FX(fixed(c.metalM,1))+' م بـ'+FX(fixed(c.metalCost,0))+' جنيه، والبراغي '+FX(fixed(c.boxes,0))+' علبة، والمعجون '+FX(fixed(c.bags,0))+' شيكارة، والشريط '+FX(fixed(c.rolls,0))+' رول.',
          'metal '+fixed(c.a,1)+' × '+fixed(s.prate,1)+' = '+fixed(c.metalM,1)+' m × '+fixed(s.pprice,0)+' = '+fixed(c.metalCost,0)+' EGP · screws '+fixed(c.a,1)+' × 25 = '+fixed(c.screws,0)+' → '+fixed(c.boxes,0)+' box · compound '+fixed(c.a,1)+' × 0.4 = '+fixed(c.ckg,1)+' kg → '+fixed(c.bags,0)+' bag · tape '+fixed(c.a,1)+' × 1.2 = '+fixed(c.tapeM,1)+' m → '+fixed(c.rolls,0)+' roll')
      : 'With your numbers: metal = '+LTR(fixed(c.a,1))+' × '+LTR(fixed(s.prate,1))+' = '+LTR(fixed(c.metalM,1))+' m, which is '+LTR(fixed(c.metalCost,0))+' EGP. Screws = '+LTR(fixed(c.screws,0))+', so '+LTR(fixed(c.boxes,0))+' box. Compound = '+LTR(fixed(c.ckg,1))+' kg, so '+LTR(fixed(c.bags,0))+' bag. Tape = '+LTR(fixed(c.tapeM,1))+' m, so '+LTR(fixed(c.rolls,0))+' roll.';
    var list=[1.8,2.2,2.6,3.0], tr=[];
    list.forEach(function(pr){
      var mm=c.a*pr;
      tr.push([{t:uv(pr,T('m a m²','م للمتر'),1),hl:Math.abs(pr-s.prate)<0.01},{t:mU(mm),n:1},{t:money(mm*s.pprice),n:1}]);
    });
    wrapM.innerHTML = table([T('Profile rate','معدل الحديد'),T('Metal','الحديد'),T('Cost','تكلفة')],tr);
  }

  function renderMoney(s,c){
    outK.innerHTML = verdict('v-ok', T('The money','الحساب'),
        T('The ceiling costs '+money(c.total)+', which is '+money(c.perM2,1)+' a square metre, and the materials are '+pc(c.matShare,0)+' of it.',
          'السقف بيكلف '+money(c.total)+'، يعني '+money(c.perM2,1)+' للمتر المربع، والمواد '+pc(c.matShare,0)+' منه.'),
        T('Boards '+money(c.boardCost)+', metal '+money(c.metalCost)+', screws, compound and tape '+money(c.screwCost+c.compCost+c.tapeCost)+', fitter '+money(c.labCost)+' ('+pc(c.labShare,0)+'). The fitter is the line that moves a quote, and the board price is the line people argue about.',
          'الألواح '+money(c.boardCost)+'، والحديد '+money(c.metalCost)+'، والبراغي والمعجون والشريط '+money(c.screwCost+c.compCost+c.tapeCost)+'، والصنايعي '+money(c.labCost)+' ('+pc(c.labShare,0)+'). والصنايعي هو السطر اللي بيحرك عرض السعر، وسعر اللوح هو اللي الناس بتجادل فيه.'))
      + kpis([
        [T('Materials','المواد'), money(c.materials), pc(c.matShare,0)],
        [T('Fitter','الصنايعي'), money(c.labCost), money(s.labour)+T(' a m²',' للمتر')],
        [T('Total','الإجمالي'), money(c.total), money(c.perM2,1)+T(' a m²',' للمتر')],
        [T('Boards','الألواح'), money(c.boardCost), bdU(c.buy)]
      ]);
    noteK.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: المواد '+FX(fixed(c.materials,0))+' جنيه، والصنايعي '+FX(fixed(c.labCost,0))+'، والإجمالي '+FX(fixed(c.total,0))+' جنيه، يعني '+FX(fixed(c.perM2,1))+' للمتر.',
          'boards '+fixed(c.buy,0)+' × '+fixed(s.bprice,0)+' = '+fixed(c.boardCost,0)+' EGP · metal '+fixed(c.metalCost,0)+' · screws '+fixed(c.screwCost,0)+' · compound '+fixed(c.compCost,0)+' · tape '+fixed(c.tapeCost,0)+' · materials '+fixed(c.materials,0)+' EGP · fitter '+fixed(c.labCost,0)+' EGP · total '+fixed(c.total,0)+' EGP ÷ '+fixed(c.a,1)+' = '+fixed(c.perM2,1)+' per m²')
      : 'With your numbers: materials = '+LTR(fixed(c.materials,0))+' EGP, fitter = '+LTR(fixed(c.labCost,0))+' EGP, total = '+LTR(fixed(c.total,0))+' EGP, which is '+LTR(fixed(c.perM2,1))+' a square metre.';
    var list=[150,190,230,260,300], tr=[];
    list.forEach(function(pr){
      var tot=c.buy*pr+c.metalCost+c.screwCost+c.compCost+c.tapeCost+c.labCost;
      tr.push([{t:money(pr),hl:Math.abs(pr-s.bprice)<0.5},{t:money(c.buy*pr),n:1},{t:money(tot),n:1},{t:money(tot/c.a,1),n:1}]);
    });
    wrapK.innerHTML = table([T('A board','سعر اللوح'),T('Boards','الألواح'),T('Total','الإجمالي'),T('A m²','للمتر')],tr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderBoards(s,c); renderMetal(s,c); renderMoney(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['boards','metal','money'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elLen,elWid,elBL,elBW,elWaste,elBP,elPRate,elPPrice,elSPrice,elCPrice,elLab,elTPrice].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['boards','metal','money'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
