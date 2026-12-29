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
  function q(v,d){ var s=fmt(v,d); return L()==='ar'?ISOc+s+ISOE:s; }
  var PL={cans:'can',boxes:'box',bags:'bag',rolls:'roll',boards:'board',sheets:'sheet',tiles:'tile',blocks:'block',buckets:'bucket',coats:'coat',layers:'layer',showers:'shower',packs:'pack',bars:'bar',pieces:'piece',screws:'screw',sacks:'sack',tubes:'tube',pipes:'pipe',hours:'hour',days:'day',years:'year',rolls_:'roll',pans:'pan',pots:'pot',bottles:'bottle',cartons:'carton',boxes_:'box'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function money(v,d){ return uv(v, T('EGP','جنيه'), d==null?2:d); }
  function gU(v,d){ return uv(v, T('g','جرام'), d==null?2:d); }
  function kgU(v,d){ return uv(v, T('kg','كيلو'), d==null?2:d); }
  function mmU(v,d){ return uv(v, T('mm','مم'), d==null?0:d); }
  function m2U(v,d){ return uv(v, T('m²','م²'), d==null?4:d); }
  function sheetU(v,d){ return uv(v, T('sheets','فرخ'), d==null?0:d); }
  function reamU(v,d){ return uv(v, T('reams','رزمة'), d==null?0:d); }
  function LTR(x){ return '\u2066'+x+'\u2069'; }

  /*MATH-START*/
  function areaM2(w, h){ return (w/1000)*(h/1000); }
  function sheetG(w, h, gsm){ return areaM2(w,h)*gsm; }
  function reamKg(w, h, gsm, ream){ return sheetG(w,h,gsm)*ream/1000; }
  function sheetsPerTonne(w, h, gsm){ var g=sheetG(w,h,gsm); return g>0 ? 1e6/g : 0; }
  function perSheet(price, ream){ return ream>0 ? price/ream : 0; }
  function perM2(price, ream, w, h){ var a=areaM2(w,h); return a>0 ? perSheet(price,ream)/a : 0; }
  function perKg(price, w, h, gsm, ream){ var kg=reamKg(w,h,gsm,ream); return kg>0 ? price/kg : 0; }
  function sheetsPerCopy(pages){ return Math.ceil(pages/2); }
  function jobSheets(pages, copies, waste){ return Math.ceil(copies*sheetsPerCopy(pages)*(1+waste/100)); }
  /*MATH-END*/

  var elW=document.getElementById('w'), elH=document.getElementById('h'), elG=document.getElementById('gsm');
  var elR=document.getElementById('ream'), elP=document.getElementById('price');
  var elPg=document.getElementById('pages'), elC=document.getElementById('copies'), elWa=document.getElementById('waste');
  var outS=document.getElementById('out-sheet'), noteS=document.getElementById('note-sheet'), wrapS=document.getElementById('wrap-sheet');
  var outP=document.getElementById('out-price'), noteP=document.getElementById('note-price'), wrapP=document.getElementById('wrap-price');
  var outJ=document.getElementById('out-job'), noteJ=document.getElementById('note-job'), wrapJ=document.getElementById('wrap-job');
  var state={tab:'sheet'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {w:Math.round(n(elW,210,50,2000)), h:Math.round(n(elH,297,50,2000)), gsm:Math.round(n(elG,80,30,600)),
      ream:Math.round(n(elR,500,50,2000)), price:n(elP,250,1,100000),
      pages:Math.round(n(elPg,32,2,2000)), copies:Math.round(n(elC,500,1,1000000)), waste:Math.round(n(elWa,5,0,40))};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderSheet(s){
    var a=areaM2(s.w,s.h), g=sheetG(s.w,s.h,s.gsm), kg=reamKg(s.w,s.h,s.gsm,s.ream), spt=sheetsPerTonne(s.w,s.h,s.gsm);
    var heavy=kg>4;
    outS.innerHTML = verdict(heavy?'v-warn':'v-ok', T('The sheet','الفرخ'),
        T('A '+mmU(s.w,0)+' × '+mmU(s.h,0)+' sheet at '+q(s.gsm,0)+' gsm weighs '+gU(g)+', so a ream of '+q(s.ream,0)+' is '+kgU(kg)+' and a tonne is '+sheetU(spt,0)+'.',
          'فرخ '+mmU(s.w,0)+' × '+mmU(s.h,0)+' على '+q(s.gsm,0)+' جرام وزنه '+gU(g)+'، فالرزمة '+q(s.ream,0)+' ورقة تبقى '+kgU(kg)+' والطن '+sheetU(spt,0)+'.'),
        T('The sheet is '+m2U(a)+' of a square metre, and the gsm is grams of that metre, so one sheet is '+LTR(fixed(a,4))+' × '+q(s.gsm,0)+' grams. Everything else on this page is that one number multiplied or divided.',
          'الفرخ '+m2U(a)+' متر مربع، والجرام هو جرامات المتر ده، فالفرخ = '+LTR(fixed(a,4))+' × '+q(s.gsm,0)+' جرام. وكل حاجة تانية في الصفحة هي الرقم الواحد ده مضروب أو مقسوم.'))
      + kpis([
        [T('Sheet area','مساحة الفرخ'), m2U(a), T('of a square metre','من المتر المربع')],
        [T('One sheet','الفرخ'), gU(g), T('grams','جرام')],
        [T('A ream','الرزمة'), kgU(kg), T('to carry','تشيلها')],
        [T('A tonne','الطن'), sheetU(spt,0), T('of sheets','فرخ')]
      ]);
    noteS.textContent = T('With your numbers: '+LTR(fixed(s.w/1000,3))+' × '+LTR(fixed(s.h/1000,3))+' = '+LTR(fixed(a,4))+' m². One sheet = '+LTR(fixed(a,4))+' × '+q(s.gsm,0)+' = '+LTR(fixed(g,2))+' g. A ream = '+LTR(fixed(g,2))+' × '+q(s.ream,0)+' ÷ 1000 = '+LTR(fixed(kg,2))+' kg. A tonne = 1,000,000 ÷ '+LTR(fixed(g,2))+' = '+LTR(fixed(spt,0))+' sheets.',
      'بأرقامك: '+LTR(fixed(s.w/1000,3))+' × '+LTR(fixed(s.h/1000,3))+' = '+LTR(fixed(a,4))+' م². والفرخ = '+LTR(fixed(a,4))+' × '+q(s.gsm,0)+' = '+LTR(fixed(g,2))+' جرام. والرزمة = '+LTR(fixed(g,2))+' × '+q(s.ream,0)+' ÷ 1000 = '+LTR(fixed(kg,2))+' كيلو. والطن = 1,000,000 ÷ '+LTR(fixed(g,2))+' = '+LTR(fixed(spt,0))+' فرخ.');
    var list=[60,70,80,90,100,120,160,250,300], sr=[];
    list.forEach(function(wt){
      var gg=sheetG(s.w,s.h,wt), kk=reamKg(s.w,s.h,wt,s.ream);
      sr.push([{t:q(wt,0),hl:Math.abs(wt-s.gsm)<0.01},{t:gU(gg),n:1},{t:kgU(kk),n:1},{t:sheetU(sheetsPerTonne(s.w,s.h,wt),0),n:1}]);
    });
    wrapS.innerHTML = table([T('Paper (gsm)','الورق (جرام)'),T('One sheet','الفرخ'),T('A ream','الرزمة'),T('A tonne','الطن')],sr);
  }

  function renderPrice(s){
    var ps=perSheet(s.price,s.ream), pm=perM2(s.price,s.ream,s.w,s.h), pk=perKg(s.price,s.w,s.h,s.gsm,s.ream);
    var a=areaM2(s.w,s.h);
    outP.innerHTML = verdict('v-ok', T('The price','السعر'),
        T(money(s.price,0)+' a ream is '+money(ps)+' a sheet, '+money(pm)+' a square metre and '+money(pk)+' a kilogram.',
          'رزمة بـ'+money(s.price,0)+' يعني '+money(ps)+' في الفرخ، و'+money(pm)+' في المتر المربع، و'+money(pk)+' في الكيلو.'),
        T('A square metre is '+money(pm)+' because a sheet is '+m2U(a)+' of one, and the kilogram is the same price divided by the ream weight, which is how the paper arrived at the shop. Quoting a ream hides the size; quoting a metre does not.',
          'المتر المربع بـ'+money(pm)+' لأن الفرخ '+m2U(a)+' منه، والكيلو نفس السعر مقسوم على وزن الرزمة، وده اللي الورق وصل بيه المحل. وسعر الرزمة بيخفي المقاس، وسعر المتر لأ.'))
      + kpis([
        [T('A sheet','الفرخ'), money(ps), T('to print','للطباعة')],
        [T('A square metre','المتر المربع'), money(pm), T('the fair compare','المقارنة العادلة')],
        [T('A kilogram','الكيلو'), money(pk), T('how it is traded','زي ما بيتاجر')],
        [T('A ream','الرزمة'), money(s.price,0), T('as quoted','زي ما بيتقال')]
      ]);
    noteP.textContent = T('With your numbers: a sheet = '+LTR(fixed(s.price,0))+' ÷ '+q(s.ream,0)+' = '+LTR(fixed(ps,2))+'. A square metre = '+LTR(fixed(ps,2))+' ÷ '+LTR(fixed(a,4))+' = '+LTR(fixed(pm,2))+'. A kilogram = '+LTR(fixed(s.price,0))+' ÷ '+LTR(fixed(reamKg(s.w,s.h,s.gsm,s.ream),2))+' = '+LTR(fixed(pk,2))+'.',
      'بأرقامك: الفرخ = '+LTR(fixed(s.price,0))+' ÷ '+q(s.ream,0)+' = '+LTR(fixed(ps,2))+'. والمتر المربع = '+LTR(fixed(ps,2))+' ÷ '+LTR(fixed(a,4))+' = '+LTR(fixed(pm,2))+'. والكيلو = '+LTR(fixed(s.price,0))+' ÷ '+LTR(fixed(reamKg(s.w,s.h,s.gsm,s.ream),2))+' = '+LTR(fixed(pk,2))+'.');
    var list=[100,150,200,250,300,400], pr=[];
    list.forEach(function(p){
      pr.push([{t:money(p,0),hl:Math.abs(p-s.price)<0.01},{t:money(perSheet(p,s.ream)),n:1},{t:money(perM2(p,s.ream,s.w,s.h)),n:1},{t:money(perKg(p,s.w,s.h,s.gsm,s.ream)),n:1}]);
    });
    wrapP.innerHTML = table([T('A ream','الرزمة'),T('A sheet','الفرخ'),T('A square metre','المتر المربع'),T('A kilogram','الكيلو')],pr);
  }

  function renderJob(s){
    var spc=sheetsPerCopy(s.pages), sheets=jobSheets(s.pages,s.copies,s.waste);
    var reams=Math.ceil(sheets/s.ream), kg=sheets*sheetG(s.w,s.h,s.gsm)/1000;
    var cost=sheets*perSheet(s.price,s.ream), each=cost/s.copies;
    var big=s.waste>10;
    outJ.innerHTML = verdict(big?'v-warn':'v-ok', T('The job','الشغل'),
        T(q(s.pages,0)+' pages is '+sheetU(spc,0)+' a copy, so '+q(s.copies,0)+' copies is '+sheetU(sheets,0)+' with the waste, which is '+reamU(reams,0)+', '+kgU(kg)+' and '+money(cost)+': '+money(each)+' a copy.',
          q(s.pages,0)+' صفحة = '+sheetU(spc,0)+' في النسخة، فـ'+q(s.copies,0)+' نسخة تبقى '+sheetU(sheets,0)+' بالهدر، يعني '+reamU(reams,0)+'، و'+kgU(kg)+'، و'+money(cost)+': '+money(each)+' للنسخة.'),
        T('Pages ÷ 2 = sheets a copy, because both sides are printed. Add '+pc(s.waste,0)+' and round the reams up, because the paper is not sold in fractions. The paper cost a copy is the same at any run length: '+money(each)+' here.',
          'الصفحات ÷ 2 = فرخ في النسخة، لأن الوش والضهر مطبوعين. زود '+pc(s.waste,0)+' وقرّب الرزم لفوق، لأن الورق مش بيتباع بالكسور. وفلوس الورق في النسخة واحدة أي حجم شغل: '+money(each)+' هنا.'))
      + kpis([
        [T('Sheets to buy','الفرخ المطلوب'), sheetU(sheets,0), T('with waste','بالهدر')],
        [T('Reams','الرزم'), reamU(reams,0), T('rounded up','مقرّبة لفوق')],
        [T('Weight','الوزن'), kgU(kg), T('to move','تتحرك')],
        [T('Paper cost','تكلفة الورق'), money(cost), T('per copy ','للنسخة ')+money(each)]
      ]);
    noteJ.textContent = T('With your numbers: '+q(s.pages,0)+' ÷ 2 = '+LTR(fixed(spc,0))+' sheets a copy. '+q(s.copies,0)+' × '+LTR(fixed(spc,0))+' = '+LTR(fixed(s.copies*spc,0))+', plus '+pc(s.waste,0)+' = '+LTR(fixed(sheets,0))+'. Reams = '+LTR(fixed(sheets,0))+' ÷ '+q(s.ream,0)+' = '+LTR(fixed(sheets/s.ream,2))+', rounded up to '+LTR(fixed(reams,0))+'. Weight = '+LTR(fixed(sheets,0))+' × '+LTR(fixed(sheetG(s.w,s.h,s.gsm),2))+' g = '+LTR(fixed(kg,2))+' kg. Cost = '+LTR(fixed(sheets,0))+' × '+LTR(fixed(perSheet(s.price,s.ream),2))+' = '+LTR(fixed(cost,2))+'.',
      'بأرقامك: '+q(s.pages,0)+' ÷ 2 = '+LTR(fixed(spc,0))+' فرخ في النسخة. و'+q(s.copies,0)+' × '+LTR(fixed(spc,0))+' = '+LTR(fixed(s.copies*spc,0))+', وزود '+pc(s.waste,0)+' = '+LTR(fixed(sheets,0))+'. والرزم = '+LTR(fixed(sheets,0))+' ÷ '+q(s.ream,0)+' = '+LTR(fixed(sheets/s.ream,2))+', مقرّبة لفوق '+LTR(fixed(reams,0))+'. والوزن = '+LTR(fixed(sheets,0))+' × '+LTR(fixed(sheetG(s.w,s.h,s.gsm),2))+' جرام = '+LTR(fixed(kg,2))+' كيلو. والتكلفة = '+LTR(fixed(sheets,0))+' × '+LTR(fixed(perSheet(s.price,s.ream),2))+' = '+LTR(fixed(cost,2))+'.');
    var list=[100,250,500,1000,2000], jr=[];
    list.forEach(function(c){
      var sh=jobSheets(s.pages,c,s.waste), rm=Math.ceil(sh/s.ream);
      var kk=sh*sheetG(s.w,s.h,s.gsm)/1000, co=sh*perSheet(s.price,s.ream);
      jr.push([{t:q(c,0),hl:Math.abs(c-s.copies)<0.01},{t:sheetU(sh,0),n:1},{t:reamU(rm,0),n:1},{t:kgU(kk),n:1},{t:money(co),n:1},{t:money(co/c),n:1}]);
    });
    wrapJ.innerHTML = table([T('Copies','النسخ'),T('Sheets','الفرخ'),T('Reams','الرزم'),T('Weight','الوزن'),T('Paper cost','تكلفة الورق'),T('A copy','النسخة')],jr);
  }

  function render(){
    var s=read();
    renderSheet(s); renderPrice(s); renderJob(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['sheet','price','job'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elW,elH,elG,elR,elP,elPg,elC,elWa].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['sheet','price','job'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
