(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var CUR_EN='EGP', CUR_AR='جنيه';
  var STEEL=7.85;

  function trim(s){ if(s.indexOf('.')>=0){ s=s.replace(/0+$/,''); if(s.charAt(s.length-1)==='.') s=s.slice(0,-1);} return s; }
  function fmt(v,d){
    if(v==null||!isFinite(v)) return '—';
    if(d==null) d=Math.abs(v)>=100?0:1;
    var s=Number(v).toFixed(d);
    var neg=s.charAt(0)==='-'; if(neg) s=s.slice(1);
    var p=s.split('.'); p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); s=trim(p.join('.'));
    return (neg?'-':'')+s;
  }
  function q(v,d){ var s=fmt(v,d); return L()==='ar'?ISOc+s+ISOE:s; }
  var PL={cans:'can',boxes:'box',bags:'bag',rolls:'roll',boards:'board',sheets:'sheet',tiles:'tile',blocks:'block',buckets:'bucket',coats:'coat',layers:'layer',showers:'shower',packs:'pack',bars:'bar',pieces:'piece',screws:'screw',sacks:'sack',tubes:'tube',pipes:'pipe',hours:'hour',days:'day',years:'year',rolls_:'roll',pans:'pan',pots:'pot',bottles:'bottle',cartons:'carton',boxes_:'box'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function money(v,d){ return uv(v, L()==='ar'?CUR_AR:CUR_EN, d==null?0:d); }
  function kg(v,d){ return uv(v, L()==='ar'?'كجم':'kg', d==null?2:d); }
  function mmU(v,d){ return uv(v, L()==='ar'?'مم':'mm', d==null?1:d); }
  function mt(v,d){ return uv(v, L()==='ar'?'متر':'metres', d==null?1:d); }
  function hrs(v,d){ return uv(v, L()==='ar'?'ساعة':'hours', d==null?2:d); }
  function gU(v,d){ return uv(v, L()==='ar'?'جم':'g', d==null?0:d); }
  function areaMM(v,d){ return uv(v, L()==='ar'?'مم²':'mm²', d==null?1:d); }

  /*MATH-START*/
  function areaMm2(leg){ return 0.5*leg*leg; }
  function volCm3m(leg){ return areaMm2(leg)*1000/1000; }
  function steelKgM(leg){ return volCm3m(leg)*STEEL/1000; }
  function electrodeKgM(leg, eff){ return eff>0 ? steelKgM(leg)/eff : 0; }
  function hoursM(leg, eff, rate){ return rate>0 ? electrodeKgM(leg,eff)/rate : 0; }
  function costM(leg, eff, rate, price, labour, machine){
    return electrodeKgM(leg,eff)*price + hoursM(leg,eff,rate)*(labour+machine);
  }
  /*MATH-END*/

  var elLeg=document.getElementById('leg'), elLen=document.getElementById('len'), elPrice=document.getElementById('price');
  var elEff=document.getElementById('eff'), elRate=document.getElementById('rate'), elLabour=document.getElementById('labour'), elMachine=document.getElementById('machine');
  var outW=document.getElementById('out-weld'), noteW=document.getElementById('note-weld'), wrapW=document.getElementById('wrap-weld');
  var outC=document.getElementById('out-cost'), noteC=document.getElementById('note-cost'), wrapC=document.getElementById('wrap-cost');
  var outT=document.getElementById('out-table'), noteT=document.getElementById('note-table'), wrapT=document.getElementById('wrap-table');
  var state={tab:'weld'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      leg:n(elLeg,6,2,20), len:n(elLen,10,0.5,500), price:n(elPrice,90,10,1000),
      eff:n(elEff,0.7,0.3,1), rate:n(elRate,1.5,0.3,6), labour:n(elLabour,60,0,1000), machine:n(elMachine,15,0,500)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderWeld(s){
    var a=areaMm2(s.leg), v=volCm3m(s.leg), st=steelKgM(s.leg), el=electrodeKgM(s.leg,s.eff);
    var t=hoursM(s.leg,s.eff,s.rate);
    var throat = s.leg/Math.SQRT2;
    outW.innerHTML = verdict('v-ok', T('The weld','اللحام'),
        T('A '+mmU(s.leg)+' fillet weld is '+areaMM(a)+' of metal in section and '+gU(st*1000)+' of steel for every metre.',
          'لحام زاوية '+mmU(s.leg)+' مقطعه '+areaMM(a)+' ووزن الصلب فيه '+gU(st*1000)+' لكل متر.'),
        T('The throat is '+mmU(throat)+', which is the leg divided by the square root of two, and the electrode is '+gU(el*1000)+' a metre once the '+q(s.eff*100,0)+'% that actually lands is counted.','الحلق '+mmU(throat)+'، وهو الضلع ÷ جذر 2، والاليكترود '+gU(el*1000)+' للمتر بعد ما تحسب '+q(s.eff*100,0)+'% اللي بيلحم فعلاً.'))
      + kpis([
        [T('Section','المقطع'), areaMM(a), T('half the leg squared','نص الضلع تربيع')],
        [T('Throat','الحلق'), mmU(throat), T('the leg ÷ √2','الضلع ÷ جذر 2')],
        [T('Steel a metre','الصلب في المتر'), gU(st*1000), T('at 7.85 kg a litre','على 7.85 كجم للتر')],
        [T('Electrode a metre','الاليكترود في المتر'), gU(el*1000), T('at '+q(s.eff*100,0)+'% deposit','على '+q(s.eff*100,0)+'% ترسيب')]
      ]);
    noteW.textContent = T('With your numbers: 0.5 × '+q(s.leg,1)+'² = '+areaMM(a)+'. × 1000 mm of length = '+q(v,1)+' cm³ a metre, × 7.85 g = '+q(st*1000,0)+' g of steel. ÷ '+q(s.eff,2)+' deposit efficiency = '+q(el*1000,0)+' g of electrode a metre.',
      'بأرقامك: 0.5 × '+q(s.leg,1)+'² = '+areaMM(a)+'. × 1000 مم طول = '+q(v,1)+' سم³ في المتر، × 7.85 جم = '+q(st*1000,0)+' جم صلب. ÷ '+q(s.eff,2)+' كفاءة ترسيب = '+q(el*1000,0)+' جم اليكترود في المتر.');
    wrapW.innerHTML = table([T('What','إيه'),T('Value','القيمة')],[
      [{t:T('Leg','الضلع'),hl:true},{t:mmU(s.leg),n:1}],
      [{t:T('Throat','الحلق')},{t:mmU(throat),n:1}],
      [{t:T('Section area','مساحة المقطع')},{t:areaMM(a),n:1}],
      [{t:T('Volume a metre','الحجم في المتر')},{t:uv(v,'cm³',1),n:1}],
      [{t:T('Steel a metre','الصلب في المتر')},{t:gU(st*1000),n:1}],
      [{t:T('Electrode a metre','الاليكترود في المتر')},{t:gU(el*1000),n:1}]
    ]);
  }

  function renderCost(s){
    var el=electrodeKgM(s.leg,s.eff), t=hoursM(s.leg,s.eff,s.rate);
    var elCost=el*s.price, lab=t*(s.labour+s.machine), per=costM(s.leg,s.eff,s.rate,s.price,s.labour,s.machine);
    var total=per*s.len, elShare=per>0? elCost/per*100 : 0;
    outC.innerHTML = verdict('v-ok', T('The cost','التكلفة'),
        T('A metre of this weld costs '+money(per,2)+', and '+mt(s.len)+' of it costs '+money(total,1)+'.',
          'متر اللحام ده بيتكلف '+money(per,2)+'، و'+mt(s.len)+' منه بيتكلفوا '+money(total,1)+'.'),
        T('The electrode is '+money(elCost,2)+' and the time is '+money(lab,2)+', so the electrode is '+q(elShare,0)+'% of the metre: the wire is not what you are paying for.','الاليكترود '+money(elCost,2)+' والوقت '+money(lab,2)+'، يعني الاليكترود '+q(elShare,0)+'% من المتر: السلك مش هو اللي بتدفع فيه.'))
      + kpis([
        [T('A metre','المتر'), money(per,2), T('wire, time and machine','سلك ووقت وماكينة')],
        [T('The run','المشوار'), money(total,1), mt(s.len)+T(' of weld',' لحام')],
        [T('Electrode used','الاليكترود المستخدم'), kg(el*s.len,2), T('for '+mt(s.len),'لـ '+mt(s.len))],
        [T('Time','الوقت'), hrs(t*s.len,2), T('at '+kg(s.rate,2)+' an hour','على '+kg(s.rate,2)+' في الساعة')]
      ]);
    noteC.textContent = T('With your numbers: '+q(el*1000,0)+' g of electrode a metre × '+money(s.price,0)+' a kilo = '+money(elCost,2)+'. '+q(t,3)+' hours a metre × ('+money(s.labour,0)+' + '+money(s.machine,0)+') = '+money(lab,2)+'. Total '+money(per,2)+' a metre × '+mt(s.len)+' = '+money(total,1)+'.',
      'بأرقامك: '+q(el*1000,0)+' جم اليكترود في المتر × '+money(s.price,0)+' الكيلو = '+money(elCost,2)+'. و'+q(t,3)+' ساعة في المتر × ('+money(s.labour,0)+' + '+money(s.machine,0)+') = '+money(lab,2)+'. الإجمالي '+money(per,2)+' للمتر × '+mt(s.len)+' = '+money(total,1)+'.');
    wrapC.innerHTML = table([T('What','إيه'),T('A metre','المتر'),T('The run','المشوار')],[
      [{t:T('Electrode','الاليكترود'),hl:true},{t:kg(el,3),n:1},{t:kg(el*s.len,2),n:1}],
      [{t:T('Electrode in money','الاليكترود بالفلوس')},{t:money(elCost,2),n:1},{t:money(elCost*s.len,1),n:1}],
      [{t:T('Time','الوقت')},{t:hrs(t,3),n:1},{t:hrs(t*s.len,2),n:1}],
      [{t:T('Labour and machine','شغل وماكينة')},{t:money(lab,2),n:1},{t:money(lab*s.len,1),n:1}],
      [{t:T('Total','الإجمالي')},{t:money(per,2),n:1},{t:money(total,1),n:1}]
    ]);
  }

  function renderTable(s){
    var legs=[3,4,5,6,8,10], rows=[], best=null, bestCost=Infinity;
    legs.forEach(function(l){
      var per=costM(l,s.eff,s.rate,s.price,s.labour,s.machine), el=electrodeKgM(l,s.eff);
      var isCur=Math.abs(l-s.leg)<0.001;
      rows.push([{t:mmU(l),hl:isCur},{t:areaMM(areaMm2(l)),n:1},{t:gU(el*1000),n:1},{t:hrs(hoursM(l,s.eff,s.rate),3),n:1},{t:money(per,2),n:1},{t:money(per*s.len,1),n:1}]);
    });
    var per6=costM(6,s.eff,s.rate,s.price,s.labour,s.machine);
    var per10=costM(10,s.eff,s.rate,s.price,s.labour,s.machine);
    outT.innerHTML = verdict('v-ok', T('The sizes','المقاسات'),
        T('A '+mmU(10)+' weld is nearly three times the metal of a '+mmU(6)+': '+money(per10,2)+' a metre against '+money(per6,2)+'.',
          'لحام '+mmU(10)+' فيه تقريبًا تلات أضعاف معدن '+mmU(6)+': '+money(per10,2)+' للمتر مقابل '+money(per6,2)+'.'),
        T('The cost goes with the square of the leg, because the section is half the leg squared, so doubling the leg quadruples the weld.','التكلفة بتمشي مع مربع الضلع، لأن المقطع نص الضلع تربيع، فتضعيف الضلع بيربّع كمية اللحام.'))
      + kpis([
        [T('Your weld','لحامك'), mmU(s.leg), money(per6>0?costM(s.leg,s.eff,s.rate,s.price,s.labour,s.machine):0,2)+T(' a metre',' للمتر')],
        [T('A 4 mm weld','لحام 4 مم'), money(costM(4,s.eff,s.rate,s.price,s.labour,s.machine),2), T('a metre','للمتر')],
        [T('A 10 mm weld','لحام 10 مم'), money(per10,2), T('a metre','للمتر')],
        [T('The run at your leg','المشوار على ضلعك'), money(costM(s.leg,s.eff,s.rate,s.price,s.labour,s.machine)*s.len,1), mt(s.len)+T(' of weld',' لحام')]
      ]);
    noteT.textContent = T('With your numbers: the section is 0.5 × the leg squared, so 10 mm is '+q(areaMm2(10),0)+' mm² against '+q(areaMm2(6),0)+' at 6 mm, and the cost per metre goes with it. The wire price, the deposition rate and the hourly rates are the ones you entered, held for every size.',
      'بأرقامك: المقطع = 0.5 × الضلع تربيع، فعلى 10 مم بيبقى '+q(areaMm2(10),0)+' مم² مقابل '+q(areaMm2(6),0)+' على 6 مم، والتكلفة للمتر بتمشي معاه. سعر السلك ومعدل الترسيب وأسعار الساعة هي اللي دخلتها، مثبتة على كل المقاسات.');
    wrapT.innerHTML = table([T('Leg','الضلع'),T('Section','المقطع'),T('Electrode a metre','الاليكترود في المتر'),T('Time a metre','الوقت في المتر'),T('A metre','المتر'),T('The run','المشوار')],rows);
  }

  function render(){
    var s=read();
    renderWeld(s); renderCost(s); renderTable(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['weld','cost','table'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elLeg,elLen,elPrice,elEff,elRate,elLabour,elMachine].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['weld','cost','table'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
