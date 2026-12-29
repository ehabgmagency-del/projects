(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  function trim(s){ if(s.indexOf('.')>=0){ s=s.replace(/0+$/,''); if(s.charAt(s.length-1)==='.') s=s.slice(0,-1);} return s; }
  function fixed(v,d){ var s=Number(v).toFixed(d); var p=s.split('.'); p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); return p.join('.'); }
  function fmt(v,d){ if(v==null||!isFinite(v)) return '—'; if(d==null) d=Math.abs(v)>=100?0:1; return trim(fixed(v,d)); }
  function LTR(x){ return '\u2066'+x+'\u2069'; }
  function FX(expr){ return '<span class="fx">'+expr+'</span>'; }
  function twoLines(prose,formula){ return '<span class="ar">'+prose+'</span><span class="fxl" dir="ltr">'+formula+'</span>'; }
  var PL={pallets:'pallet',pieces:'piece',bags:'bag',days:'day'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function money(v,d){ return uv(v, T('EGP','جنيه'), d==null?0:d); }
  function m2U(v,d){ return uv(v, T('m²','م²'), d==null?1:d); }
  function m3U(v,d){ return uv(v, T('m³','م³'), d==null?1:d); }
  function palU(v,d){ return uv(v, T('pallets','بالة'), d==null?0:d); }
  function pcU(v,d){ return uv(v, T('pieces','قطعة'), d==null?0:d); }

  /*MATH-START*/
  function perM2(lenCm,widCm){ return lenCm>0&&widCm>0?10000/(lenCm*widCm):0; }
  function withWaste(area,wastePct){ return area*(1+wastePct/100); }
  function palletsFor(areaWaste,palletM2){ return palletM2>0?Math.ceil(areaWaste/palletM2):0; }
  function sandM3(area,cm){ return area*cm/100; }
  function cementBags(sandVol,ratio){ return ratio>0?Math.ceil(sandVol*ratio):0; }
  function costPerM2(total,area){ return area>0?total/area:0; }
  /*MATH-END*/

  var elA=document.getElementById('area'), elL=document.getElementById('plen'), elW=document.getElementById('pwid');
  var elWa=document.getElementById('waste'), elPal=document.getElementById('pallet'), elPP=document.getElementById('pprice');
  var elS=document.getElementById('sandcm'), elSP=document.getElementById('sprice'), elRatio=document.getElementById('ratio');
  var elCP=document.getElementById('cprice'), elLab=document.getElementById('labour');
  var outP=document.getElementById('out-pavers'), noteP=document.getElementById('note-pavers'), wrapP=document.getElementById('wrap-pavers');
  var outB=document.getElementById('out-bed'), noteB=document.getElementById('note-bed'), wrapB=document.getElementById('wrap-bed');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var state={tab:'pavers'};

  function kpis(rows){ return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>'; }
  function verdict(cls,badge,h,p){ return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>'; }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {a:n(elA,100,5,5000), l:n(elL,20,10,60), w:n(elW,10,5,40),
      wa:n(elWa,5,0,15), pal:n(elPal,10,1,60), pp:n(elPP,1900,400,9000),
      scm:n(elS,3,1,10), sp:n(elSP,250,40,1200), ratio:n(elRatio,1,0,3),
      cp:n(elCP,120,40,400), lab:n(elLab,60,0,400)};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var per=perM2(s.l,s.w);
    var areaW=withWaste(s.a,s.wa);
    var pals=palletsFor(areaW,s.pal);
    var pieces=Math.ceil(areaW*per);
    var paverCost=pals*s.pp;
    var sand=sandM3(s.a,s.scm);
    var sandCost=sand*s.sp;
    var bags=cementBags(sand,s.ratio);
    var cementCost=bags*s.cp;
    var labCost=s.a*s.lab;
    var total=paverCost+sandCost+cementCost+labCost;
    var perM2Cost=costPerM2(total,s.a);
    return {per:per, areaW:areaW, pals:pals, pieces:pieces, paverCost:paverCost, sand:sand, sandCost:sandCost,
      bags:bags, cementCost:cementCost, labCost:labCost, total:total, perM2Cost:perM2Cost,
      palCovered:pals*s.pal, over:Math.max(0,pals*s.pal-areaW), paverShare:total>0?paverCost/total*100:0};
  }

  function renderPavers(s,c){
    outP.innerHTML = verdict('v-ok', T('The pavers','البلاط'),
        T(m2U(s.a)+' at '+pc(s.wa,0)+' waste is '+m2U(c.areaW)+', which is '+palU(c.pals)+' of '+m2U(s.pal)+' and '+pcU(c.pieces)+' at '+uv(Math.round(c.per),T('pavers','بلاطة'),0)+' a square metre.',
          m2U(s.a)+' على '+pc(s.wa,0)+' هدر تبقى '+m2U(c.areaW)+'، يعني '+palU(c.pals)+' من '+m2U(s.pal)+' و'+pcU(c.pieces)+' على '+uv(Math.round(c.per),T('pavers','بلاطة'),0)+' في المتر المربع.'),
        T('The pallets are the number you buy, so they are rounded up and the cost uses the rounded count: '+palU(c.pals)+' cover '+m2U(c.palCovered)+', which leaves '+m2U(c.over)+' spare. Pieces are rounded up too, because half a paver is a paver.',
          'البالات هي اللي بتشتريها، فبتتقرّب لفوق والتكلفة بتتحسب على العدد المقرّب: '+palU(c.pals)+' بتغطي '+m2U(c.palCovered)+'، فاضل منهم '+m2U(c.over)+'. والقطع بتتقرّب لفوق كمان، لأن نص بلاطة بلاطة.'))
      + kpis([
        [T('A m² takes','المتر بياخد'), pcU(Math.round(c.per)), T('pavers','بلاطة')],
        [T('Area with waste','المساحة بالهدر'), m2U(c.areaW), pc(s.wa,0)+T(' added',' زيادة')],
        [T('Pallets','البالات'), palU(c.pals), m2U(s.pal)+T(' a pallet',' للبالة')],
        [T('Pieces','القطع'), pcU(c.pieces), T('whole pavers','بلاطات صحيحة')]
      ]);
    noteP.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: المتر بياخد '+FX(fixed(c.per,1))+' بلاطة، والمساحة بالهدر '+FX(fixed(c.areaW,1))+' م²، والبالات '+FX(fixed(c.pals,0))+'، والقطع '+FX(fixed(c.pieces,0))+'، والزيادة '+FX(fixed(c.over,1))+' م².',
          'per m² 10000 ÷ ('+fixed(s.l,0)+' × '+fixed(s.w,0)+') = '+fixed(c.per,2)+' · area '+fixed(s.a,1)+' × '+fixed(1+s.wa/100,3)+' = '+fixed(c.areaW,2)+' m² · pallets ceil('+fixed(c.areaW,2)+' ÷ '+fixed(s.pal,0)+') = '+fixed(c.pals,0)+' · pieces ceil('+fixed(c.areaW,2)+' × '+fixed(c.per,2)+') = '+fixed(c.pieces,0))
      : 'With your numbers: a square metre takes 10,000 ÷ ('+LTR(fixed(s.l,0))+' × '+LTR(fixed(s.w,0))+') = '+LTR(fixed(c.per,2))+' pavers. '+LTR(fixed(s.a,1))+' m² plus '+LTR(fixed(s.wa,0))+'% is '+LTR(fixed(c.areaW,2))+' m², which is '+LTR(fixed(c.pals,0))+' pallets and '+LTR(fixed(c.pieces,0))+' whole pavers.';
    var list=[10,15,20,30,40], tr=[];
    list.forEach(function(sz){
      var per2=perM2(sz,sz/2), aw=withWaste(s.a,s.wa), pl=palletsFor(aw,s.pal);
      tr.push([{t:uv(sz,T('cm','سم'),0)+' × '+uv(sz/2,T('cm','سم'),0),hl:Math.abs(sz-s.l)<0.01},{t:pcU(Math.round(per2)),n:1},{t:pcU(Math.ceil(aw*per2)),n:1},{t:palU(pl),n:1}]);
    });
    wrapP.innerHTML = table([T('Paver','البلاطة'),T('A m²','في المتر'),T('Pieces','القطع'),T('Pallets','البالات')],tr);
  }

  function renderBed(s,c){
    outB.innerHTML = verdict('v-ok', T('The bed','الفرشة'),
        T('The sand bed is '+m3U(c.sand)+' at '+fmt(s.scm,1)+' cm, which costs '+money(c.sandCost)+', and the cement on it is '+uv(c.bags,T('bags','شيكارة'),0)+' at '+money(c.cementCost)+'.',
          'فرشة الرمل '+m3U(c.sand)+' بعمق '+fmt(s.scm,1)+' سم، وتكلف '+money(c.sandCost)+'، والأسمنت عليها '+uv(c.bags,T('شيكارة','شيكارة'),0)+' بـ'+money(c.cementCost)+'.'),
        T('Interlock sits on sand, not on concrete: three to five centimetres of clean sharp sand, screeded flat, and the pavers bed into it as they are compacted. The cement is for the edge restraint, which is what stops the field from walking apart, and a bag a cubic metre of sand is the rough rate.',
          'الانترلوك بيقعد على رمل مش على خرسانة: تلات لخمسة سنتيمتر رمل نضيف وحاد، مسوّى، والبلاط بيدخل فيه وهو بيتدمك. والأسمنت بيبقى للحديدة اللي على الطرف، وهي اللي بتمنع الشغل إنه يفتح، وشيكارة لكل متر مكعب رمل هي المعدل التقريبي.'))
      + kpis([
        [T('Sand','الرمل'), m3U(c.sand), fmt(s.scm,1)+T(' cm deep',' سم عمق')],
        [T('Sand cost','تكلفة الرمل'), money(c.sandCost), money(s.sp)+T(' a m³',' للمتر')],
        [T('Cement','الأسمنت'), uv(c.bags,T('bags','شيكارة'),0), money(c.cementCost)],
        [T('A m² of bed','متر الفرشة'), money(c.sandCost/s.a+c.cementCost/s.a,1), T('sand and cement','رمل وأسمنت')]
      ]);
    noteB.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الرمل '+FX(fixed(c.sand,2))+' م³، وتكلفته '+FX(fixed(c.sandCost,0))+' جنيه، والأسمنت '+FX(fixed(c.bags,0))+' شيكارة بـ'+FX(fixed(c.cementCost,0))+' جنيه.',
          'sand '+fixed(s.a,1)+' × '+fixed(s.scm,1)+' cm ÷ 100 = '+fixed(c.sand,2)+' m³ · × '+fixed(s.sp,0)+' = '+fixed(c.sandCost,0)+' EGP · cement '+fixed(c.sand,2)+' × '+fixed(s.ratio,1)+' = '+fixed(c.bags,0)+' bags × '+fixed(s.cp,0)+' = '+fixed(c.cementCost,0)+' EGP')
      : 'With your numbers: sand = '+LTR(fixed(s.a,1))+' × '+LTR(fixed(s.scm,1))+' cm ÷ 100 = '+LTR(fixed(c.sand,2))+' m³, which is '+LTR(fixed(c.sandCost,0))+' EGP. Cement = '+LTR(fixed(c.sand,2))+' m³ at '+LTR(fixed(s.ratio,1))+' bags a cubic metre = '+LTR(fixed(c.bags,0))+' bags, which is '+LTR(fixed(c.cementCost,0))+' EGP.';
    var list=[2,3,4,5,6], tr=[];
    list.forEach(function(cm){
      var sv=sandM3(s.a,cm), bg=cementBags(sv,s.ratio);
      tr.push([{t:uv(cm,T('cm','سم'),0),hl:Math.abs(cm-s.scm)<0.01},{t:m3U(sv),n:1},{t:money(sv*s.sp),n:1},{t:uv(bg,T('bags','شيكارة'),0),n:1}]);
    });
    wrapB.innerHTML = table([T('Bed depth','عمق الفرشة'),T('Sand','الرمل'),T('Cost','التكلفة'),T('Cement','الأسمنت')],tr);
  }

  function renderMoney(s,c){
    outM.innerHTML = verdict('v-ok', T('The money','الحساب'),
        T('The yard costs '+money(c.total)+' all in, which is '+money(c.perM2Cost)+' a square metre: '+money(c.paverCost)+' of pavers, '+money(c.sandCost+c.cementCost)+' of sand and cement, and '+money(c.labCost)+' of laying.',
          'الشغل كله بيتكلف '+money(c.total)+'، يعني '+money(c.perM2Cost)+' للمتر المربع: '+money(c.paverCost)+' بلاط و'+money(c.sandCost+c.cementCost)+' رمل وأسمنت و'+money(c.labCost)+' تركيب.'),
        T('The pavers are '+pc(c.paverShare)+' of the cost, so the paver price and the pallet size are what move this number, and the pallet size is the one people forget: a 10 m² pallet on 105 m² leaves 5 m² spare, and that spare is money in the store.',
          'البلاط '+pc(c.paverShare)+' من التكلفة، فسعر البلاط وحجم البالة هما اللي بيحركوا الرقم، وحجم البالة هو اللي الناس بتنساه: بالة 10 م² على 105 م² بتسيب 5 م² زيادة، والزيادة دي فلوس في المخزن.'))
      + kpis([
        [T('Pavers','البلاط'), money(c.paverCost), palU(c.pals)],
        [T('Sand and cement','رمل وأسمنت'), money(c.sandCost+c.cementCost), m3U(c.sand)],
        [T('Laying','التركيب'), money(c.labCost), money(s.lab)+T(' a m²',' للمتر')],
        [T('A m² all in','المتر بكل حاجة'), money(c.perM2Cost), T('material and work','خامة وشغل')]
      ]);
    noteM.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: التكلفة '+FX(fixed(c.total,0))+' جنيه، والمتر '+FX(fixed(c.perM2Cost,1))+' جنيه، والبلاط لوحده '+FX(fixed(c.paverCost,0))+' جنيه.',
          'pavers '+fixed(c.pals,0)+' × '+fixed(s.pp,0)+' = '+fixed(c.paverCost,0)+' · sand '+fixed(c.sandCost,0)+' + cement '+fixed(c.cementCost,0)+' · laying '+fixed(s.a,0)+' × '+fixed(s.lab,0)+' = '+fixed(c.labCost,0)+' · total '+fixed(c.total,0)+' EGP ÷ '+fixed(s.a,0)+' = '+fixed(c.perM2Cost,2)+' EGP/m²')
      : 'With your numbers: pavers = '+LTR(fixed(c.pals,0))+' pallets × '+LTR(fixed(s.pp,0))+' = '+LTR(fixed(c.paverCost,0))+' EGP. Sand and cement = '+LTR(fixed(c.sandCost+c.cementCost,0))+' EGP. Laying = '+LTR(fixed(s.a,0))+' × '+LTR(fixed(s.lab,0))+' = '+LTR(fixed(c.labCost,0))+' EGP. Total '+LTR(fixed(c.total,0))+' over '+LTR(fixed(s.a,0))+' m² is '+LTR(fixed(c.perM2Cost,2))+' EGP a square metre.';
    var list=[400,600,900,1200,1600], tr=[];
    list.forEach(function(pp2){
      var pl2=Math.ceil(s.a*(1+s.wa/100)/s.pal), tot=pl2*pp2+c.sandCost+c.cementCost+c.labCost;
      tr.push([{t:money(pp2),hl:Math.abs(pp2-s.pp)<1},{t:money(pl2*pp2),n:1},{t:money(tot),n:1},{t:money(tot/s.a),n:1}]);
    });
    wrapM.innerHTML = table([T('A pallet','البالة'),T('Pavers','البلاط'),T('The lot','الشغل'),T('A m²','المتر')],tr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderPavers(s,c); renderBed(s,c); renderMoney(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['pavers','bed','money'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elA,elL,elW,elWa,elPal,elPP,elS,elSP,elRatio,elCP,elLab].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['pavers','bed','money'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
