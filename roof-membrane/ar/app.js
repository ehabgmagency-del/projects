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
  function lU(v,d){ return uv(v, T('L','لتر'), d==null?1:d); }
  function pu(n,one,many,arOne,arMany){ var w=n===1?(L()==='ar'?arOne:one):(L()==='ar'?arMany:many); return uv(n,w,0); }

  /*MATH-START*/
  function membraneArea(area,lap,coats){ return area*(1+lap/100)*coats; }
  function rollsFor(m2,roll){ return m2/roll; }
  function primerLitres(area,rate){ return area*rate; }
  function cansFor(litres,can){ return Math.ceil(litres/can); }
  /*MATH-END*/

  var elArea=document.getElementById('area'), elRoll=document.getElementById('roll'), elLap=document.getElementById('lap');
  var elRPrice=document.getElementById('rprice'), elPRate=document.getElementById('prate'), elPCan=document.getElementById('pcan');
  var elPPrice=document.getElementById('pprice'), elLab=document.getElementById('labour'), elCoats=document.getElementById('coats');
  var outR=document.getElementById('out-rolls'), noteR=document.getElementById('note-rolls'), wrapR=document.getElementById('wrap-rolls');
  var outP=document.getElementById('out-primer'), noteP=document.getElementById('note-primer'), wrapP=document.getElementById('wrap-primer');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var state={tab:'rolls'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {area:n(elArea,40,5,2000), roll:n(elRoll,10,5,30), lap:n(elLap,10,5,30), rprice:n(elRPrice,950,200,6000),
      prate:n(elPRate,0.3,0.1,1), pcan:n(elPCan,20,5,60), pprice:n(elPPrice,700,100,5000),
      labour:n(elLab,60,0,500), coats:n(elCoats,1,1,3)};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var mem=membraneArea(s.area,s.lap,s.coats);
    var need=rollsFor(mem,s.roll);
    var buy=Math.ceil(need);
    var memCost=buy*s.rprice;
    var primer=primerLitres(s.area,s.prate);
    var cans=cansFor(primer,s.pcan);
    var primerCost=cans*s.pprice;
    var labCost=s.area*s.labour;
    var total=memCost+primerCost+labCost;
    var single=s.area*(1+s.lap/100);
    return {mem:mem, need:need, buy:buy, memCost:memCost, primer:primer, cans:cans, primerCost:primerCost,
      labCost:labCost, total:total, perM2:s.area>0?total/s.area:0,
      memShare:total>0?memCost/total*100:0, labShare:total>0?labCost/total*100:0,
      singleRolls:Math.ceil(single/s.roll), singleTotal:Math.ceil(single/s.roll)*s.rprice+primerCost+labCost,
      twoRolls:Math.ceil(single*2/s.roll), twoTotal:Math.ceil(single*2/s.roll)*s.rprice+primerCost+labCost};
  }

  function renderRolls(s,c){
    outR.innerHTML = verdict('v-ok', T('The rolls','الرولات'),
        T(m2U(s.area)+' of roof takes '+m2U(c.mem)+' of membrane with the lap, which is '+LTR(fixed(c.need,1))+' rolls, so you buy '+pu(c.buy,'roll','rolls','رول','رولات')+'.',
          m2U(s.area)+' سطح ياخدوا '+m2U(c.mem)+' رول مع التراكب، يعني '+LTR(fixed(c.need,1))+' رول، فبتشتري '+pu(c.buy,'roll','rolls','رول','رولات')+'.'),
        T('The lap of '+pc(s.lap,0)+' is what turns '+m2U(s.area)+' into '+m2U(c.mem)+', and the rolls cost '+money(c.memCost)+' at '+money(s.rprice)+' each. A second layer doubles the membrane and not the labour: the same roof at two layers is '+money(c.twoTotal)+' against '+money(c.singleTotal)+' for one.',
          'التراكب '+pc(s.lap,0)+' هو اللي بيحول '+m2U(s.area)+' لـ'+m2U(c.mem)+'، والرولات بـ'+money(c.memCost)+' على '+money(s.rprice)+' للرول. والطبقة التانية بتضاعف الرول مش المصنعية: نفس السطح بطبقتين '+money(c.twoTotal)+' مقابل '+money(c.singleTotal)+' لطبقة واحدة.'))
      + kpis([
        [T('Roof','السطح'), m2U(s.area), T('as measured','زي ما اتقاس')],
        [T('Membrane','الرول'), m2U(c.mem), T('with the lap','مع التراكب')],
        [T('Buy','تشتري'), pu(c.buy,'roll','rolls','رول','رولات'), LTR(fixed(c.need,1))+T(' needed',' مطلوب')],
        [T('Membrane costs','الرول بيكلف'), money(c.memCost), T('at this price','على السعر ده')]
      ]);
    noteR.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الرول المطلوب = '+FX(fixed(c.mem,1))+' م²، والرولات = '+FX(fixed(c.need,1))+'، وتشتري '+FX(fixed(c.buy,0))+'، والرول بـ'+FX(fixed(c.memCost,0))+' جنيه.',
          'membrane '+fixed(s.area,0)+' × '+fixed(1+s.lap/100,2)+' × '+fixed(s.coats,0)+' = '+fixed(c.mem,1)+' m² · rolls '+fixed(c.mem,1)+' ÷ '+fixed(s.roll,0)+' = '+fixed(c.need,2)+' → '+fixed(c.buy,0)+' · cost '+fixed(c.buy,0)+' × '+fixed(s.rprice,0)+' = '+fixed(c.memCost,0)+' EGP')
      : 'With your numbers: membrane = '+LTR(fixed(s.area,0))+' × '+LTR(fixed(1+s.lap/100,2))+' × '+LTR(fixed(s.coats,0))+' = '+LTR(fixed(c.mem,1))+' m². Rolls = '+LTR(fixed(c.need,2))+', so '+LTR(fixed(c.buy,0))+' to buy, which is '+LTR(fixed(c.memCost,0))+' EGP.';
    var sizes=[10,15,20], tr=[];
    sizes.forEach(function(rs){
      var n=rollsFor(c.mem,rs), b=Math.ceil(n);
      tr.push([{t:m2U(rs,0),hl:Math.abs(rs-s.roll)<0.01},{t:LTR(fixed(n,2)),n:1},{t:pu(b,'roll','rolls','رول','رولات'),n:1},{t:money(b*s.rprice),n:1}]);
    });
    wrapR.innerHTML = table([T('Roll','الرول'),T('Needed','مطلوب'),T('Buy','تشتري'),T('Cost','تكلفة')],tr);
  }

  function renderPrimer(s,c){
    outP.innerHTML = verdict('v-ok', T('The primer','البرايمر'),
        T(m2U(s.area)+' takes '+lU(c.primer)+' of primer, which is '+pu(c.cans,'can','cans','علبة','علب')+' of '+lU(s.pcan,0)+' at '+money(s.pprice)+' each.',
          m2U(s.area)+' بياخدوا '+lU(c.primer)+' برايمر، يعني '+pu(c.cans,'can','cans','علبة','علب')+' مقاس '+lU(s.pcan,0)+' على '+money(s.pprice)+' للعلبة.'),
        T('The rate is '+uv(s.prate,T('L a m²','لتر للمتر'),2)+', which is thin on purpose: the primer is there to bind the dust, not to build a film. It costs '+money(c.primerCost)+' and it is the cheapest line on the roof, and the one whose absence shows up a year later.',
          'المعدل '+uv(s.prate,T('L a m²','لتر للمتر'),2)+'، وهو خفيف بقصد: البرايمر وظيفته يمسك التراب مش يبني طبقة. وبيكلف '+money(c.primerCost)+' وهو أرخص سطر على السطح، وهو اللي غيابه بيبان بعد سنة.'))
      + kpis([
        [T('Primer','البرايمر'), lU(c.primer), T('for the area','للمساحة')],
        [T('Cans','العلب'), pu(c.cans,'can','cans','علبة','علب'), lU(s.pcan,0)+T(' each',' للعلبة')],
        [T('Costs','بيكلف'), money(c.primerCost), T('at this price','على السعر ده')],
        [T('Per m²','للمتر'), lU(c.primer/s.area,2), T('of roof','من السطح')]
      ]);
    noteP.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: البرايمر = '+FX(fixed(c.primer,1))+' لتر، يعني '+FX(fixed(c.cans,0))+' علبة، وبيكلف '+FX(fixed(c.primerCost,0))+' جنيه.',
          'primer '+fixed(s.area,0)+' × '+fixed(s.prate,2)+' = '+fixed(c.primer,1)+' L · cans '+fixed(c.primer,1)+' ÷ '+fixed(s.pcan,0)+' = '+fixed(c.primer/s.pcan,2)+' → '+fixed(c.cans,0)+' · cost '+fixed(c.cans,0)+' × '+fixed(s.pprice,0)+' = '+fixed(c.primerCost,0)+' EGP')
      : 'With your numbers: primer = '+LTR(fixed(s.area,0))+' × '+LTR(fixed(s.prate,2))+' = '+LTR(fixed(c.primer,1))+' L, so '+uv(c.cans,'cans',0)+' and '+LTR(fixed(c.primerCost,0))+' EGP.';
    var rates=[0.2,0.3,0.4,0.5], tr=[];
    rates.forEach(function(rt){
      var l=primerLitres(s.area,rt), cn=cansFor(l,s.pcan);
      tr.push([{t:uv(rt,T('L a m²','لتر للمتر'),2),hl:Math.abs(rt-s.prate)<0.001},{t:lU(l),n:1},{t:pu(cn,'can','cans','علبة','علب'),n:1},{t:money(cn*s.pprice),n:1}]);
    });
    wrapP.innerHTML = table([T('Rate','المعدل'),T('Primer','البرايمر'),T('Cans','العلب'),T('Cost','تكلفة')],tr);
  }

  function renderMoney(s,c){
    outM.innerHTML = verdict('v-ok', T('The money','الحساب'),
        T('The roof costs '+money(c.total)+', which is '+money(c.perM2,1)+' a square metre, and the membrane is '+pc(c.memShare,0)+' of it.',
          'السطح بيكلف '+money(c.total)+'، يعني '+money(c.perM2,1)+' للمتر المربع، والرول '+pc(c.memShare,0)+' منه.'),
        T('Membrane '+money(c.memCost)+', primer '+money(c.primerCost)+', fitter '+money(c.labCost)+' ('+pc(c.labShare,0)+'). On a roof the material is the big line, unlike a ceiling or a paint job, so a better membrane is where the money goes and the labour is the part you should not shop for.',
          'الرول '+money(c.memCost)+'، والبرايمر '+money(c.primerCost)+'، والصنايعي '+money(c.labCost)+' ('+pc(c.labShare,0)+'). وفي السطح المادة هي السطر الكبير، عكس السقف الجبس أو الدهان، فرول أحسن هو مكان الفلوس والمصنعية هي اللي متساومش عليها.'))
      + kpis([
        [T('Membrane','الرول'), money(c.memCost), pc(c.memShare,0)],
        [T('Primer','البرايمر'), money(c.primerCost), pu(c.cans,'can','cans','علبة','علب')],
        [T('Fitter','الصنايعي'), money(c.labCost), money(s.labour)+T(' a m²',' للمتر')],
        [T('Total','الإجمالي'), money(c.total), money(c.perM2,1)+T(' a m²',' للمتر')]
      ]);
    noteM.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الرول '+FX(fixed(c.memCost,0))+' جنيه، والبرايمر '+FX(fixed(c.primerCost,0))+'، والصنايعي '+FX(fixed(c.labCost,0))+'، والإجمالي '+FX(fixed(c.total,0))+' جنيه، يعني '+FX(fixed(c.perM2,1))+' للمتر.',
          'membrane '+fixed(c.buy,0)+' × '+fixed(s.rprice,0)+' = '+fixed(c.memCost,0)+' EGP · primer '+fixed(c.cans,0)+' × '+fixed(s.pprice,0)+' = '+fixed(c.primerCost,0)+' EGP · labour '+fixed(s.area,0)+' × '+fixed(s.labour,0)+' = '+fixed(c.labCost,0)+' EGP · total '+fixed(c.total,0)+' EGP ÷ '+fixed(s.area,0)+' = '+fixed(c.perM2,1)+' per m²')
      : 'With your numbers: membrane = '+LTR(fixed(c.memCost,0))+' EGP, primer = '+LTR(fixed(c.primerCost,0))+' EGP, labour = '+LTR(fixed(c.labCost,0))+' EGP, total = '+LTR(fixed(c.total,0))+' EGP, which is '+LTR(fixed(c.perM2,1))+' a square metre.';
    var list=[700,950,1200,1500], tr=[];
    list.forEach(function(pr){
      var tot=c.buy*pr+c.primerCost+c.labCost;
      tr.push([{t:money(pr),hl:Math.abs(pr-s.rprice)<0.5},{t:money(c.buy*pr),n:1},{t:money(tot),n:1},{t:money(tot/s.area,1),n:1}]);
    });
    wrapM.innerHTML = table([T('A roll','سعر الرول'),T('Membrane','الرول'),T('Total','الإجمالي'),T('A m²','للمتر')],tr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderRolls(s,c); renderPrimer(s,c); renderMoney(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['rolls','primer','money'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elArea,elRoll,elLap,elRPrice,elPRate,elPCan,elPPrice,elLab,elCoats].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['rolls','primer','money'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
