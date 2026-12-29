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
  var PL={cans:'can',boxes:'box',bags:'bag',rolls:'roll',boards:'board',sheets:'sheet',tiles:'tile',blocks:'block',buckets:'bucket',coats:'coat',layers:'layer',showers:'shower',packs:'pack',bars:'bar',pieces:'piece',screws:'screw',sacks:'sack',tubes:'tube',pipes:'pipe',hours:'hour',days:'day',years:'year'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function money(v,d){ return uv(v, T('EGP','جنيه'), d==null?0:d); }
  function lU(v,d){ return uv(v, T('L','لتر'), d==null?0:d); }
  function kgU(v,d){ return uv(v, T('kg','كجم'), d==null?1:d); }
  function m3U(v,d){ return uv(v, T('m³','م³'), d==null?1:d); }
  function gU(v,d){ return uv(v, T('g','جم'), d==null?0:d); }
  function dayU(v,d){ return uv(v, T('days','يوم'), d==null?1:d); }
  function pu(n,one,many,arOne,arMany){ var w=n===1?(L()==='ar'?arOne:one):(L()==='ar'?arMany:many); return uv(n,w,0); }

  /*MATH-START*/
  function capacityG(resin,cap){ return resin*cap; }
  function loadG(use,hard){ return use*hard/1000; }
  function daysBetween(cap,load){ return load>0?cap/load:0; }
  function saltPerRegenKg(resin,saltg){ return resin*saltg/1000; }
  function regensPerMonth(days){ return days>0?30/days:0; }
  function m3Between(use,days){ return use/1000*days; }
  /*MATH-END*/

  var elResin=document.getElementById('resin'), elHard=document.getElementById('hard'), elUse=document.getElementById('use');
  var elCap=document.getElementById('cap'), elSaltg=document.getElementById('saltg'), elSPrice=document.getElementById('sprice'), elEff=document.getElementById('eff');
  var outR=document.getElementById('out-resin'), noteR=document.getElementById('note-resin'), wrapR=document.getElementById('wrap-resin');
  var outS=document.getElementById('out-salt'), noteS=document.getElementById('note-salt'), wrapS=document.getElementById('wrap-salt');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var state={tab:'resin'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {resin:n(elResin,10,2,120), hard:n(elHard,300,50,1200), use:n(elUse,500,50,5000),
      cap:n(elCap,60,20,100), saltg:n(elSaltg,120,60,250), sprice:n(elSPrice,12,2,80), eff:n(elEff,90,60,100)};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var cap=capacityG(s.resin,s.cap);
    var usable=cap*s.eff/100;
    var load=loadG(s.use,s.hard);
    var days=daysBetween(usable,load);
    var saltKg=saltPerRegenKg(s.resin,s.saltg);
    var regens=regensPerMonth(days);
    var saltMonth=saltKg*regens;
    var costMonth=saltMonth*s.sprice;
    var m3=m3Between(s.use,days);
    var costM3=m3>0?(saltKg*s.sprice)/m3:0;
    return {cap:cap, usable:usable, load:load, days:days, saltKg:saltKg, saltEff:saltKg*s.eff/100, regens:regens, saltMonth:saltMonth,
      costMonth:costMonth, costYear:costMonth*12, m3:m3, costM3:costM3, m3Month:s.use*30/1000};
  }

  function renderResin(s,c){
    outR.innerHTML = verdict('v-ok', T('The resin','الراتنج'),
        T(lU(s.resin,0)+' of resin holds '+gU(c.cap)+', and a regeneration at '+pc(s.eff,0)+' leaves '+gU(c.usable)+' of that usable, so at '+gU(c.load)+' a day it goes '+dayU(c.days)+' between regenerations.',
          lU(s.resin,0)+' راتنج بيشيلوا '+gU(c.cap)+'، والتنشيط على '+pc(s.eff,0)+' بيسيب '+gU(c.usable)+' منهم قابلين للاستخدام، فعلى '+gU(c.load)+' في اليوم بيقعد '+dayU(c.days)+' بين كل تنشيط.'),
        T('The capacity is '+LTR(fixed(s.resin,0))+' litres times '+LTR(fixed(s.cap,0))+' grams, and the load is '+LTR(fixed(s.use,0))+' litres at '+LTR(fixed(s.hard,0))+' milligrams, which is '+LTR(fixed(c.load,0))+' grams a day. Between two regenerations it treats '+m3U(c.m3)+'.',
          'السعة '+LTR(fixed(s.resin,0))+' لتر × '+LTR(fixed(s.cap,0))+' جرام، والحمل '+LTR(fixed(s.use,0))+' لتر على '+LTR(fixed(s.hard,0))+' ملليجرام، يعني '+LTR(fixed(c.load,0))+' جرام في اليوم. وبين كل تنشيط بيعالج '+m3U(c.m3)+'.'))
      + kpis([
        [T('Usable capacity','السعة المتاحة'), gU(c.usable), gU(c.cap)+T(' nominal',' اسمي')],
        [T('Coming in','الداخل'), gU(c.load), T('a day','في اليوم')],
        [T('Between salts','بين الملحين'), dayU(c.days), T('at this use','على الاستهلاك ده')],
        [T('Water between','مية بين التنشيطين'), m3U(c.m3), T('softened','ناعمة')]
      ]);
    noteR.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: السعة = '+FX(fixed(c.cap,0))+' جم، والحمل = '+FX(fixed(c.load,0))+' جم في اليوم، يعني '+FX(fixed(c.days,1))+' يوم بين كل تنشيط، و'+FX(fixed(c.m3,1))+' م³ بينهم.',
          'capacity '+fixed(s.resin,0)+' × '+fixed(s.cap,0)+' = '+fixed(c.cap,0)+' g × '+fixed(s.eff/100,2)+' = '+fixed(c.usable,0)+' g usable · load '+fixed(s.use,0)+' × '+fixed(s.hard,0)+' ÷ 1000 = '+fixed(c.load,0)+' g/day · days '+fixed(c.cap,0)+' ÷ '+fixed(c.load,0)+' = '+fixed(c.days,2)+' · water '+fixed(s.use,0)+' × '+fixed(c.days,2)+' ÷ 1000 = '+fixed(c.m3,2)+' m³')
      : 'With your numbers: capacity = '+LTR(fixed(s.resin,0))+' × '+LTR(fixed(s.cap,0))+' = '+LTR(fixed(c.cap,0))+' g. Load = '+LTR(fixed(s.use,0))+' × '+LTR(fixed(s.hard,0))+' ÷ 1000 = '+LTR(fixed(c.load,0))+' g a day. Days = '+LTR(fixed(c.days,2))+'. Water between = '+LTR(fixed(c.m3,2))+' m³.';
    var list=[150,200,300,400,500,600], tr=[];
    list.forEach(function(h){
      var d=daysBetween(c.cap,loadG(s.use,h));
      tr.push([{t:uv(h,T('mg/L','ملجم/لتر'),0),hl:Math.abs(h-s.hard)<0.5},{t:gU(loadG(s.use,h)),n:1},{t:dayU(d),n:1},{t:m3U(m3Between(s.use,d)),n:1}]);
    });
    wrapR.innerHTML = table([T('Hardness','العسرة'),T('A day','في اليوم'),T('Between salts','بين الملحين'),T('Water','مية')],tr);
  }

  function renderSalt(s,c){
    outS.innerHTML = verdict('v-ok', T('The salt','الملح'),
        T('Each regeneration takes '+kgU(c.saltKg,2)+' of salt, and at one every '+dayU(c.days)+' that is about '+pu(Math.round(c.regens),'regeneration','regenerations','تنشيط','تنشيط')+' a month and '+kgU(c.saltMonth)+'.',
          'كل تنشيط بياخد '+kgU(c.saltKg,2)+' ملح، وعلى تنشيط كل '+dayU(c.days)+' يبقوا حوالي '+pu(Math.round(c.regens),'regeneration','regenerations','تنشيط','تنشيط')+' في الشهر و'+kgU(c.saltMonth)+'.'),
        T('The salt dose is '+LTR(fixed(s.saltg,0))+' grams for every litre of resin, so '+kgU(c.saltKg,2)+', and the '+pc(s.eff,0)+' efficiency is how much of it the bed actually uses, which is '+kgU(c.saltEff,2)+'. The rest goes down the drain with the calcium.',
          'جرعة الملح '+LTR(fixed(s.saltg,0))+' جرام لكل لتر راتنج، يعني '+kgU(c.saltKg,2)+'، وكفاءة '+pc(s.eff,0)+' هي قد إيه الطبقة بتستخدمه فعلاً، يعني '+kgU(c.saltEff,2)+'. والباقي بينزل البالوعة مع الكالسيوم.'))
      + kpis([
        [T('A regeneration','التنشيط'), kgU(c.saltKg,2), T('of salt','ملح')],
        [T('A month','الشهر'), pu(Math.round(c.regens),'regeneration','regenerations','تنشيط','تنشيط'), T('at this use','على الاستهلاك ده')],
        [T('Salt a month','ملح الشهر'), kgU(c.saltMonth), T('in kilos','بالكيلو')],
        [T('Costs a month','بيكلف في الشهر'), money(c.costMonth), T('of salt','ملح')]
      ]);
    noteS.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الملح في التنشيط = '+FX(fixed(c.saltKg,2))+' كجم، والتنشيطات = '+FX(fixed(c.regens,1))+' في الشهر، وملح الشهر = '+FX(fixed(c.saltMonth,1))+' كجم بـ'+FX(fixed(c.costMonth,0))+' جنيه.',
          'salt '+fixed(s.resin,0)+' × '+fixed(s.saltg,0)+' ÷ 1000 = '+fixed(c.saltKg,2)+' kg · regenerations 30 ÷ '+fixed(c.days,2)+' = '+fixed(c.regens,2)+' · salt/month '+fixed(c.saltKg,2)+' × '+fixed(c.regens,2)+' = '+fixed(c.saltMonth,2)+' kg · cost '+fixed(c.saltMonth,2)+' × '+fixed(s.sprice,0)+' = '+fixed(c.costMonth,0)+' EGP')
      : 'With your numbers: salt a regeneration = '+LTR(fixed(s.resin,0))+' × '+LTR(fixed(s.saltg,0))+' ÷ 1000 = '+LTR(fixed(c.saltKg,2))+' kg. Regenerations a month = '+LTR(fixed(c.regens,2))+'. Salt a month = '+LTR(fixed(c.saltMonth,2))+' kg, which is '+LTR(fixed(c.costMonth,0))+' EGP.';
    var list=[5,10,15,20,30], tr=[];
    list.forEach(function(rs){
      var sk=saltPerRegenKg(rs,s.saltg), d=daysBetween(capacityG(rs,s.cap),c.load), rg=regensPerMonth(d), sm=sk*rg;
      tr.push([{t:lU(rs,0),hl:Math.abs(rs-s.resin)<0.5},{t:kgU(sk,2),n:1},{t:dayU(d),n:1},{t:kgU(sm),n:1},{t:money(sm*s.sprice),n:1}]);
    });
    wrapS.innerHTML = table([T('Resin','الراتنج'),T('A regeneration','التنشيط'),T('Between','بين الملحين'),T('Salt a month','ملح الشهر'),T('Cost','تكلفة')],tr);
  }

  function renderMoney(s,c){
    outM.innerHTML = verdict('v-ok', T('The money','الحساب'),
        T('Soft water costs '+money(c.costM3,2)+' a cubic metre in salt, which is '+money(c.costMonth)+' a month and '+money(c.costYear,0)+' a year.',
          'المية الناعمة بتكلف '+money(c.costM3,2)+' للمتر المكعب ملح، يعني '+money(c.costMonth)+' في الشهر و'+money(c.costYear,0)+' في السنة.'),
        T('That is the '+kgU(c.saltKg,2)+' of salt for one regeneration divided by the '+m3U(c.m3)+' it softens. The house uses '+m3U(c.m3Month)+' a month, so the salt line is the only running cost here, and it is small next to the resin, the valve and the tank that make up the rest.',
          'ده '+kgU(c.saltKg,2)+' ملح التنشيط على '+m3U(c.m3)+' اللي بينعّمهم. والبيت بيستهلك '+m3U(c.m3Month)+' في الشهر، فسطر الملح هو التكلفة الجارية الوحيدة هنا، وهو صغير جنب الراتنج والمحبس والخزان اللي بيعملوا الباقي.'))
      + kpis([
        [T('A cubic metre','المتر المكعب'), money(c.costM3,2), T('in salt','ملح')],
        [T('A month','الشهر'), money(c.costMonth), kgU(c.saltMonth)],
        [T('A year','السنة'), money(c.costYear,0), T('of salt','ملح')],
        [T('Water a month','مية في الشهر'), m3U(c.m3Month), T('through it','بتعدي عليه')]
      ]);
    noteM.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: تكلفة المتر = '+FX(fixed(c.costM3,2))+' جنيه، والشهر '+FX(fixed(c.costMonth,0))+' جنيه، والسنة '+FX(fixed(c.costYear,0))+' جنيه.',
          'salt '+fixed(c.saltKg,2)+' × '+fixed(s.sprice,0)+' = '+fixed(c.saltKg*s.sprice,2)+' EGP · per m³ '+fixed(c.saltKg*s.sprice,2)+' ÷ '+fixed(c.m3,2)+' = '+fixed(c.costM3,2)+' · month '+fixed(c.saltMonth,2)+' × '+fixed(s.sprice,0)+' = '+fixed(c.costMonth,0)+' EGP · year '+fixed(c.costMonth,0)+' × 12 = '+fixed(c.costYear,0)+' EGP')
      : 'With your numbers: salt a regeneration = '+LTR(fixed(c.saltKg*s.sprice,2))+' EGP. Per cubic metre = '+LTR(fixed(c.saltKg*s.sprice,2))+' ÷ '+LTR(fixed(c.m3,2))+' = '+LTR(fixed(c.costM3,2))+' EGP. A month = '+LTR(fixed(c.costMonth,0))+' EGP, and a year = '+LTR(fixed(c.costYear,0))+' EGP.';
    var list=[150,200,300,400,600], tr=[];
    list.forEach(function(h){
      var d=daysBetween(c.cap,loadG(s.use,h)), m3=m3Between(s.use,d), per=m3>0?(c.saltKg*s.sprice)/m3:0;
      tr.push([{t:uv(h,T('mg/L','ملجم/لتر'),0),hl:Math.abs(h-s.hard)<0.5},{t:dayU(d),n:1},{t:m3U(m3),n:1},{t:money(per,2),n:1}]);
    });
    wrapM.innerHTML = table([T('Hardness','العسرة'),T('Between salts','بين الملحين'),T('Water','مية'),T('A m³','للمتر')],tr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderResin(s,c); renderSalt(s,c); renderMoney(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['resin','salt','money'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elResin,elHard,elUse,elCap,elSaltg,elSPrice,elEff].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['resin','salt','money'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
