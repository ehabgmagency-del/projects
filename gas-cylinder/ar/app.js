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
  function hrU(v,d){ return uv(v, T('h','ساعة'), d==null?1:d); }
  function kgU(v,d){ return uv(v, T('kg','كجم'), d==null?2:d); }
  function kwU(v,d){ return uv(v, T('kW','كيلووات'), d==null?2:d); }
  function kwhU(v,d){ return uv(v, T('kWh','ك.و.س'), d==null?1:d); }
  function dayU(v,d){ return uv(v, T('days','يوم'), d==null?0:d); }

  /*MATH-START*/
  var KWHKG=12.8;
  function energyKwh(kg){ return kg*KWHKG; }
  function hoursOf(kg,kw,eff){ return energyKwh(kg)*(eff/100)/kw; }
  function kgPerHour(kg,kw,eff){ var h=hoursOf(kg,kw,eff); return h>0?kg/h:0; }
  function costPerHour(price,kg,kw,eff){ var h=hoursOf(kg,kw,eff); return h>0?price/h:0; }
  function usefulKw(kw,eff){ return kw*(eff/100); }
  function elecKw(useful,eapp){ return useful/(eapp/100); }
  /*MATH-END*/

  var elKg=document.getElementById('kg'), elPrice=document.getElementById('price'), elKw=document.getElementById('kw');
  var elEff=document.getElementById('eff'), elDay=document.getElementById('day'), elEP=document.getElementById('eprice'), elEApp=document.getElementById('eapp');
  var outC=document.getElementById('out-cylinder'), noteC=document.getElementById('note-cylinder'), wrapC=document.getElementById('wrap-cylinder');
  var outF=document.getElementById('out-flame'), noteF=document.getElementById('note-flame'), wrapF=document.getElementById('wrap-flame');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var state={tab:'cylinder'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {kg:n(elKg,12.5,2,50), price:n(elPrice,150,20,1500), kw:n(elKw,2.5,0.8,6),
      eff:n(elEff,55,25,90), day:n(elDay,1.5,0.2,12), eprice:n(elEP,2.2,0.3,20), eapp:n(elEApp,90,50,100)};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var kwh=energyKwh(s.kg);
    var hours=hoursOf(s.kg,s.kw,s.eff);
    var days=hours/s.day;
    var kgh=kgPerHour(s.kg,s.kw,s.eff);
    var cph=costPerHour(s.price,s.kg,s.kw,s.eff);
    var useful=usefulKw(s.kw,s.eff);
    var ekw=elecKw(useful,s.eapp);
    var ecph=ekw*s.eprice;
    return {kwh:kwh, hours:hours, days:days, kgh:kgh, cph:cph, useful:useful, ekw:ekw, ecph:ecph,
      diff:cph-ecph, kgCost:s.price/s.kg, monthGas:cph*s.day*30, monthElec:ecph*s.day*30};
  }

  function renderCylinder(s,c){
    outC.innerHTML = verdict('v-ok', T('The cylinder','الأنبوبة'),
        T(kgU(s.kg,1)+' of gas at '+kwU(s.kw,1)+' and '+pc(s.eff,0)+' into the pot gives '+hrU(c.hours,1)+' of full flame, which at '+uv(s.day,T('hours','ساعة'),1)+' a day is about '+dayU(c.days,0)+'.',
          kgU(s.kg,1)+' غاز على شعلة '+kwU(s.kw,1)+' وكفاءة '+pc(s.eff,0)+' للحلة بيدوا '+hrU(c.hours,1)+' لهب كامل، وعلى '+uv(s.day,T('ساعة','ساعة'),1)+' في اليوم يبقوا حوالي '+dayU(c.days,0)+'.'),
        T('The gas holds '+kwhU(c.kwh,0)+' of heat, and the burner spends '+kwU(s.kw,1)+' of it while it runs, so the flame is '+kgU(c.kgh,3)+' of gas an hour and the hour costs '+money(c.cph,2)+'. A kilo of gas is '+money(c.kgCost,1)+'.',
          'الغاز شايل '+kwhU(c.kwh,0)+' حرارة، والشعلة بتصرف '+kwU(s.kw,1)+' منها وهي شغالة، فالحرق '+kgU(c.kgh,3)+' في الساعة والساعة بـ'+money(c.cph,2)+'. وكيلو الغاز بـ'+money(c.kgCost,1)+'.'))
      + kpis([
        [T('Full flame','لهب كامل'), hrU(c.hours,1), T('in this cylinder','في الأنبوبة دي')],
        [T('Lasts you','تكفيك'), dayU(c.days,0), T('at '+fmt(s.day,1)+' h a day','على '+fmt(s.day,1)+' س في اليوم')],
        [T('Gas an hour','غاز في الساعة'), kgU(c.kgh,3), T('burnt','بيتحرق')],
        [T('An hour costs','الساعة بـ'), money(c.cph,2), T('of gas','غاز')]
      ]);
    noteC.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الحرارة = '+FX(fixed(c.kwh,0))+' ك.و.س، والساعات = '+FX(fixed(c.hours,1))+'، والأيام = '+FX(fixed(c.days,0))+'، والساعة بـ'+FX(fixed(c.cph,2))+' جنيه.',
          'kWh '+fixed(s.kg,1)+' × 12.8 = '+fixed(c.kwh,0)+' kWh · hours '+fixed(c.kwh,0)+' × '+fixed(s.eff/100,2)+' ÷ '+fixed(s.kw,1)+' = '+fixed(c.hours,1)+' h · days '+fixed(c.hours,1)+' ÷ '+fixed(s.day,1)+' = '+fixed(c.days,0)+' · kg/h '+fixed(s.kg,1)+' ÷ '+fixed(c.hours,1)+' = '+fixed(c.kgh,3)+' kg')
      : 'With your numbers: energy = '+LTR(fixed(s.kg,1))+' × 12.8 = '+LTR(fixed(c.kwh,0))+' kWh. Hours = '+LTR(fixed(c.kwh,0))+' × '+LTR(fixed(s.eff/100,2))+' ÷ '+LTR(fixed(s.kw,1))+' = '+LTR(fixed(c.hours,1))+' h. Days = '+LTR(fixed(c.days,0))+'. Gas an hour = '+LTR(fixed(c.kgh,3))+' kg.';
    var list=[1.5,2,2.5,3,4,5], tr=[];
    list.forEach(function(kw){
      var h=hoursOf(s.kg,kw,s.eff);
      tr.push([{t:kwU(kw,1),hl:Math.abs(kw-s.kw)<0.01},{t:hrU(h,1),n:1},{t:dayU(h/s.day,0),n:1},{t:money(costPerHour(s.price,s.kg,kw,s.eff),2),n:1}]);
    });
    wrapC.innerHTML = table([T('Burner','الشعلة'),T('Full flame','لهب كامل'),T('Lasts','تكفي'),T('An hour','الساعة')],tr);
  }

  function renderFlame(s,c){
    outF.innerHTML = verdict('v-ok', T('The flame','اللهب'),
        T('At '+kwU(s.kw,1)+' the pot gets '+kwU(c.useful,2)+' and the kitchen gets the rest, so '+pc(s.eff,0)+' is the number that decides how far the cylinder goes.',
          'على '+kwU(s.kw,1)+' الحلة بتاخد '+kwU(c.useful,2)+' والمطبخ بياخد الباقي، فـ'+pc(s.eff,0)+' هو الرقم اللي بيحدد الأنبوبة توصل لفين.'),
        T('At twice this power the same cylinder gives '+hrU(hoursOf(s.kg,s.kw*2,s.eff),1)+' instead of '+hrU(c.hours,1)+', so a 5 kW burner halves it. Efficiency moves the same way: from 45 to 65 per cent is almost half as many hours again, without buying anything.',
          'على ضعف القدرة دي نفس الأنبوبة بتدي '+hrU(hoursOf(s.kg,s.kw*2,s.eff),1)+' بدل '+hrU(c.hours,1)+'، فشعلة 5 كيلووات بتقطعها نصين. والكفاءة بتمشي نفس الاتجاه: من 45 لـ65% ساعات زيادة تقرب من النص من غير ما تشتري حاجة.'))
      + kpis([
        [T('Into the pot','للحلة'), kwU(c.useful,2), T('of '+fmt(s.kw,1)+' kW','من '+fmt(s.kw,1)+' ك.و')],
        [T('Up the side','على الجنب'), kwU(s.kw-c.useful,2), T('lost heat','حرارة ضايعة')],
        [T('Gas an hour','غاز في الساعة'), kgU(c.kgh,3), T('at this flame','على اللهب ده')],
        [T('An hour costs','الساعة بـ'), money(c.cph,2), T('of gas','غاز')]
      ]);
    noteF.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: اللي يدخل الحلة = '+FX(fixed(c.useful,2))+' كيلووات، واللي على الجنب = '+FX(fixed(s.kw-c.useful,2))+' كيلووات، والغاز في الساعة '+FX(fixed(c.kgh,3))+' كجم.',
          'useful '+fixed(s.kw,1)+' × '+fixed(s.eff/100,2)+' = '+fixed(c.useful,2)+' kW · lost '+fixed(s.kw,1)+' − '+fixed(c.useful,2)+' = '+fixed(s.kw-c.useful,2)+' kW · gas/h '+fixed(s.kw,1)+' ÷ (12.8 × '+fixed(s.eff/100,2)+') = '+fixed(c.kgh,3)+' kg')
      : 'With your numbers: into the pot = '+LTR(fixed(s.kw,1))+' × '+LTR(fixed(s.eff/100,2))+' = '+LTR(fixed(c.useful,2))+' kW. Lost = '+LTR(fixed(s.kw-c.useful,2))+' kW. Gas an hour = '+LTR(fixed(c.kgh,3))+' kg.';
    var list=[35,45,55,65,75], tr=[];
    list.forEach(function(e){
      var h=hoursOf(s.kg,s.kw,e);
      tr.push([{t:pc(e,0),hl:Math.abs(e-s.eff)<0.5},{t:hrU(h,1),n:1},{t:dayU(h/s.day,0),n:1},{t:money(costPerHour(s.price,s.kg,s.kw,e),2),n:1}]);
    });
    wrapF.innerHTML = table([T('Into the pot','للحلة'),T('Full flame','لهب كامل'),T('Lasts','تكفي'),T('An hour','الساعة')],tr);
  }

  function renderMoney(s,c){
    var cheaper=c.ecph<c.cph;
    outM.innerHTML = verdict('v-ok', T('The money','الحساب'),
        T('An hour of gas is '+money(c.cph,2)+' and the same heat from electricity is '+money(c.ecph,2)+', so electricity is the cheaper hour by '+money(Math.abs(c.diff),2)+'.',
          'ساعة الغاز بـ'+money(c.cph,2)+' ونفس الحرارة من الكهربا بـ'+money(c.ecph,2)+'، يعني الكهربا أرخص بساعة فرق '+money(Math.abs(c.diff),2)+'.'),
        T(cheaper?'The electric side wins because a plate puts 90 per cent of its power into the pot against 55 for gas, and the tariff is low next to the cylinder price. Change either number above and the answer can turn over.'
            :'The gas side wins on these prices, which happens when the cylinder is cheap or the tariff is high. The useful heat is '+kwU(c.useful,2)+', so the plate draws '+kwU(c.ekw,2)+' from the meter.',
          cheaper?'الكهربا كسبانة لأن الطباخة الكهربا بتحط 90% من قدرتها في الحلة مقابل 55 للغاز، والتعريفة منخفضة جنب سعر الأنبوبة. غيّر أي رقم فوق والنتيجة ممكن تتقلب.'
            :'الغاز كسبان على الأسعار دي، وده بيحصل لما الأنبوبة تبقى رخيصة أو التعريفة عالية. الحرارة المفيدة '+kwU(c.useful,2)+'، فالبوتاجاز الكهربا بيسحب '+kwU(c.ekw,2)+' من العداد.'))
      + kpis([
        [T('An hour of gas','ساعة غاز'), money(c.cph,2), T('at this price','على السعر ده')],
        [T('An hour electric','ساعة كهربا'), money(c.ecph,2), T('same heat','نفس الحرارة')],
        [T('A month of gas','شهر غاز'), money(c.monthGas,0), T('at '+fmt(s.day,1)+' h a day','على '+fmt(s.day,1)+' س يوميًا')],
        [T('A month electric','شهر كهربا'), money(c.monthElec,0), T('same cooking','نفس الطبخ')]
      ]);
    noteM.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: ساعة الغاز '+FX(fixed(c.cph,2))+' جنيه، وساعة الكهربا '+FX(fixed(c.ecph,2))+' جنيه، والفرق '+FX(fixed(Math.abs(c.diff),2))+' جنيه في الساعة.',
          'gas '+fixed(s.price,0)+' ÷ '+fixed(c.hours,1)+' = '+fixed(c.cph,2)+' EGP/h · useful '+fixed(s.kw,1)+' × '+fixed(s.eff/100,2)+' = '+fixed(c.useful,2)+' kW · electric '+fixed(c.useful,2)+' ÷ '+fixed(s.eapp/100,2)+' = '+fixed(c.ekw,2)+' kW · '+fixed(c.ekw,2)+' × '+fixed(s.eprice,2)+' = '+fixed(c.ecph,2)+' EGP/h')
      : 'With your numbers: gas = '+LTR(fixed(s.price,0))+' ÷ '+LTR(fixed(c.hours,1))+' = '+LTR(fixed(c.cph,2))+' EGP an hour. Useful = '+LTR(fixed(c.useful,2))+' kW. Electric = '+LTR(fixed(c.useful,2))+' ÷ '+LTR(fixed(s.eapp/100,2))+' = '+LTR(fixed(c.ekw,2))+' kW, which is '+LTR(fixed(c.ecph,2))+' EGP an hour.';
    var list=[100,150,200,250,300], tr=[];
    list.forEach(function(pr){
      var g=costPerHour(pr,s.kg,s.kw,s.eff);
      tr.push([{t:money(pr),hl:Math.abs(pr-s.price)<0.5},{t:money(g,2),n:1},{t:money(c.ecph,2),n:1},
        {t:(g<c.ecph?T('gas','غاز'):T('electric','كهربا'))}]);
    });
    wrapM.innerHTML = table([T('Cylinder','الأنبوبة'),T('An hour gas','ساعة غاز'),T('An hour electric','ساعة كهربا'),T('Cheaper','الأرخص')],tr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderCylinder(s,c); renderFlame(s,c); renderMoney(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['cylinder','flame','money'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elKg,elPrice,elKw,elEff,elDay,elEP,elEApp].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['cylinder','flame','money'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
