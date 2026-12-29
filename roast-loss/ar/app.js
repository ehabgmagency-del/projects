(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var CUR_EN='EGP', CUR_AR='جنيه';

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
  function mA(v){ var r=Math.round(v); return money(v, Math.abs(v-r)<0.005?0:2); }
  function kgU(v,d){ return uv(v, L()==='ar'?'كجم':'kg', d==null?2:d); }
  function gU(v,d){ return uv(v, L()==='ar'?'جم':'g', d==null?0:d); }
  function cupU(v,d){ return uv(v, L()==='ar'?'فنجان':'cups', d==null?0:d); }
  function hrsU(v,d){ return uv(v, L()==='ar'?'ساعة':'hours', d==null?2:d); }
  function daysU(v,d){ return uv(v, L()==='ar'?'يوم':'days', d==null?1:d); }
  function pc(v,d){ return ISOc+fmt(v,d==null?2:d)+'%'+ISOE; }

  /*MATH-START*/
  function roastedKg(greenKg, lossPct){ return greenKg*(1-lossPct/100); }
  function greenForRoasted(roastedKg, lossPct){ return roastedKg/(1-lossPct/100); }
  function cupsPerBatch(roasted, doseG){ return doseG>0 ? roasted*1000/doseG : 0; }
  function batchCost(greenKg, price, energy, mins, rate){ return greenKg*price + energy + mins/60*rate; }
  function costPerKg(total, roasted){ return roasted>0 ? total/roasted : 0; }
  function costPerCup(total, cups){ return cups>0 ? total/cups : 0; }
  function lossMoneyPerKg(price, lossPct){ return price*(1/(1-lossPct/100) - 1); }
  /*MATH-END*/

  var elBatch=document.getElementById('batch'), elLoss=document.getElementById('loss'), elPrice=document.getElementById('price');
  var elDose=document.getElementById('dose'), elEnergy=document.getElementById('energy'), elMins=document.getElementById('mins');
  var elRate=document.getElementById('rate'), elCups=document.getElementById('cups');
  var outR=document.getElementById('out-roast'), noteR=document.getElementById('note-roast'), wrapR=document.getElementById('wrap-roast');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var outW=document.getElementById('out-week'), noteW=document.getElementById('note-week'), wrapW=document.getElementById('wrap-week');
  var state={tab:'roast'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      batch:n(elBatch,1,0.1,120), loss:n(elLoss,15,1,40), price:n(elPrice,220,1,20000),
      dose:n(elDose,18,4,60), energy:n(elEnergy,15,0,5000), mins:n(elMins,20,1,600),
      rate:n(elRate,60,0,2000), cups:n(elCups,70,1,5000)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderRoast(s){
    var roasted=roastedKg(s.batch,s.loss), lost=s.batch-roasted;
    var need=greenForRoasted(1,s.loss), lossMoney=lossMoneyPerKg(s.price,s.loss);
    var beansPerKg=s.price+lossMoney;
    outR.innerHTML = verdict('v-ok', T('The roast','التحميصة'),
        T('Your '+kgU(s.batch,2)+' of green comes out at '+gU(roasted*1000,0)+' of roasted, '+gU(lost*1000,0)+' lighter: the roaster takes '+pc(s.loss,1)+' of the weight.',
          'الأخضر '+kgU(s.batch,2)+' بيطلع '+gU(roasted*1000,0)+' محمّص، أخف بـ'+gU(lost*1000,0)+'، يعني الحمّاصة بتاخد '+pc(s.loss,1)+' من الوزن.'),
        T('To put 1 kg of roasted on the shelf you buy '+kgU(need,2)+' of green, so the beans in that kilo cost '+mA(beansPerKg)+' before gas or your time. Weigh it once on your own machine: green in, roasted out after it cools.',
          'عشان تحط كيلو محمّص على الرف بتشتري '+kgU(need,2)+' أخضر، فبن الكيلو ده بيتكلف '+mA(beansPerKg)+' قبل الغاز وقبل وقتك. وزنها مرة على ماكينتك: الأخضر داخل، والمحمّص خارج بعد ما يبرد.'))
      + kpis([
        [T('Roasted out','المحمّص خارج'), gU(roasted*1000,0), T('from '+kgU(s.batch,2)+' of green','من '+kgU(s.batch,2)+' أخضر')],
        [T('Lost in the drum','اللي خرج من الحمّاصة'), gU(lost*1000,0), pc(s.loss,1)+T(' of the green',' من الأخضر')],
        [T('Green for 1 kg roasted','الأخضر لكيلو محمّص'), kgU(need,2), T('pay for '+kgU(need-1,2)+' extra','بتدفع '+kgU(need-1,2)+' زيادة')],
        [T('The loss in money','الفقد بالفلوس'), mA(lossMoney), T('per kg roasted','للكيلو المحمّص')]
      ]);
    noteR.textContent = T('With your numbers: '+q(s.batch,2)+' kg × (1 − '+q(s.loss,1)+' ÷ 100) = '+q(roasted,3)+' kg roasted. Reversed: 1 ÷ '+q(1-s.loss/100,2)+' = '+q(need,2)+' kg of green for a roasted kilo, so '+q((need-1)*1000,0)+' g leaves the drum, and at '+q(s.price,0)+' a kilo that is '+q(lossMoney,2)+'.',
      'بأرقامك: '+q(s.batch,2)+' كجم × (1 − '+q(s.loss,1)+' ÷ 100) = '+q(roasted,3)+' كجم محمّص. وبالعكس: 1 ÷ '+q(1-s.loss/100,2)+' = '+q(need,2)+' كجم أخضر للكيلو المحمّص، يعني '+q((need-1)*1000,0)+' جم بيخرجوا من الحمّاصة، وعلى '+q(s.price,0)+' للكيلو ده '+q(lossMoney,2)+'.');
    var rows=[
      [{t:T('Green in','الأخضر داخل'),hl:true},{t:kgU(s.batch,2),n:1}],
      [{t:T('Roast loss','فقد التحميص')},{t:pc(s.loss,1),n:1}],
      [{t:T('Roasted out','المحمّص خارج')},{t:gU(roasted*1000,0),n:1}],
      [{t:T('Lost in the drum','اللي خرج من الحمّاصة')},{t:gU(lost*1000,0),n:1}],
      [{t:T('Green for 1 kg roasted','الأخضر لكيلو محمّص')},{t:kgU(need,2),n:1}],
      [{t:T('Leaves the drum per roasted kilo','بيخرج من الحمّاصة لكل كيلو محمّص')},{t:gU((need-1)*1000,0),n:1}],
      [{t:T('The loss in money a roasted kilo','الفقد بالفلوس للكيلو المحمّص')},{t:mA(lossMoney),n:1}]
    ];
    var ladder=[10,12,14,16,18,20,22], lr=[];
    ladder.forEach(function(l){
      lr.push([{t:pc(l,1),hl:Math.abs(l-s.loss)<0.01},{t:gU(roastedKg(1,l)*1000,0),n:1},{t:kgU(greenForRoasted(1,l),2),n:1},{t:mA(lossMoneyPerKg(s.price,l)),n:1}]);
    });
    wrapR.innerHTML = table([T('What','إيه'),T('Value','القيمة')],rows)
      + '<div style="margin-top:26px"></div>'
      + table([T('Loss','الفقد'),T('Roasted from 1 kg green','المحمّص من كيلو أخضر'),T('Green for 1 kg roasted','الأخضر لكيلو محمّص'),T('Loss a roasted kilo','الفقد للكيلو المحمّص')],lr);
  }

  function renderMoney(s){
    var roasted=roastedKg(s.batch,s.loss), cups=cupsPerBatch(roasted,s.dose);
    var chem=s.batch*s.price, lab=s.mins/60*s.rate, total=batchCost(s.batch,s.price,s.energy,s.mins,s.rate);
    var kgCost=costPerKg(total,roasted), cupCost=costPerCup(total,cups);
    var greenShare=total>0?chem/total*100:0, gasShare=total>0?s.energy/total*100:0, labShare=total>0?lab/total*100:0;
    var lossMoney=lossMoneyPerKg(s.price,s.loss);
    var bigLab=s.mins/60*s.rate/(5*(1-s.loss/100));
    outM.innerHTML = verdict('v-ok', T('The money','الفلوس'),
        T('The batch costs '+mA(total)+': '+mA(chem)+' of green, '+mA(s.energy)+' of gas and '+mA(lab)+' of your time. That is '+mA(kgCost)+' a kilo roasted and '+mA(cupCost)+' a cup at '+gU(s.dose,0)+'.',
          'الشحنة بتتكلف '+mA(total)+': '+mA(chem)+' أخضر و'+mA(s.energy)+' غاز و'+mA(lab)+' من وقتك. يعني '+mA(kgCost)+' للكيلو المحمّص و'+mA(cupCost)+' للفنجان على '+gU(s.dose,0)+'.'),
        T('Green is '+pc(greenShare,0)+' of the bill, and the loss is '+mA(lossMoney)+' of that '+mA(kgCost)+' a roasted kilo. Your time is the only line that falls with size: the same '+q(s.mins,0)+' minutes over 5 kg adds '+mA(bigLab)+' a kilo instead of '+mA(lab/roasted)+'.',
          'الأخضر '+pc(greenShare,0)+' من الفاتورة، والفقد '+mA(lossMoney)+' من الـ'+mA(kgCost)+' بتوع الكيلو المحمّص. ووقتك هو السطر الوحيد اللي بيقل مع الحجم: نفس '+q(s.mins,0)+' دقيقة على 5 كجم بتضيف '+mA(bigLab)+' للكيلو بدل '+mA(lab/roasted)+'.'))
      + kpis([
        [T('The batch','الشحنة'), mA(total), gU(roasted*1000,0)+T(' roasted',' محمّص')],
        [T('A kilo roasted','الكيلو المحمّص'), mA(kgCost), mA(chem/roasted)+T(' of it green',' منهم أخضر')],
        [T('A cup','الفنجان'), mA(cupCost), T('at '+gU(s.dose,0)+' a cup','على '+gU(s.dose,0)+' للفنجان')],
        [T("Green's share",'نصيب الأخضر'), pc(greenShare,0), T('of the batch','من الشحنة')]
      ]);
    noteM.textContent = T('With your numbers: green '+q(s.batch,2)+' × '+q(s.price,0)+' = '+q(chem,2)+'. Gas '+q(s.energy,2)+'. Time '+q(s.mins,0)+' ÷ 60 × '+q(s.rate,0)+' = '+q(lab,2)+'. Batch '+q(total,2)+' ÷ '+q(roasted,3)+' kg = '+q(kgCost,2)+' a kilo, and ÷ '+q(cups,1)+' cups = '+q(cupCost,2)+' a cup.',
      'بأرقامك: الأخضر '+q(s.batch,2)+' × '+q(s.price,0)+' = '+q(chem,2)+'. والغاز '+q(s.energy,2)+'. والوقت '+q(s.mins,0)+' ÷ 60 × '+q(s.rate,0)+' = '+q(lab,2)+'. والشحنة '+q(total,2)+' ÷ '+q(roasted,3)+' كجم = '+q(kgCost,2)+' للكيلو، و÷ '+q(cups,1)+' فنجان = '+q(cupCost,2)+' للفنجان.');
    var rows=[
      [{t:T('Green','الأخضر'),hl:true},{t:mA(chem),n:1},{t:pc(greenShare,0),n:1}],
      [{t:T('Gas or power','غاز أو كهربا')},{t:mA(s.energy),n:1},{t:pc(gasShare,0),n:1}],
      [{t:T('Your time','وقتك')},{t:mA(lab),n:1},{t:pc(labShare,0),n:1}],
      [{t:T('The batch','الشحنة')},{t:mA(total),n:1},{t:pc(100,0),n:1}]
    ];
    var sizes=[0.5,1,2,5,12], sr=[];
    sizes.forEach(function(g){
      var ro=roastedKg(g,s.loss), cu=cupsPerBatch(ro,s.dose), tot=batchCost(g,s.price,s.energy,s.mins,s.rate);
      sr.push([{t:kgU(g,2),hl:Math.abs(g-s.batch)<0.001},{t:gU(ro*1000,0),n:1},{t:mA(tot),n:1},{t:mA(costPerKg(tot,ro)),n:1},{t:mA(costPerCup(tot,cu)),n:1}]);
    });
    wrapM.innerHTML = table([T('Line','السطر'),T('Money','الفلوس'),T('Share','النصيب')],rows)
      + '<div style="margin-top:26px"></div>'
      + table([T('Green a roast','أخضر في التحميصة'),T('Roasted out','المحمّص خارج'),T('The batch','الشحنة'),T('A kilo roasted','الكيلو المحمّص'),T('A cup','الفنجان')],sr);
  }

  function renderWeek(s){
    var roasted=roastedKg(s.batch,s.loss), cups=cupsPerBatch(roasted,s.dose);
    var total=batchCost(s.batch,s.price,s.energy,s.mins,s.rate);
    var bw=s.cups/cups, greenWeek=bw*s.batch, bm=bw*30/7, greenMonth=greenWeek*30/7;
    var hoursMonth=bm*s.mins/60, moneyMonth=bm*total, days=cups/s.cups*7;
    var c12=cupsPerBatch(roasted,12), c22=cupsPerBatch(roasted,22);
    outW.innerHTML = verdict('v-ok', T('The week','الأسبوع'),
        T(q(s.cups,0)+' cups a week is '+q(bw,2)+' batches: one roast of '+gU(roasted*1000,0)+' lasts '+daysU(days,1)+'.',
          q(s.cups,0)+' فنجان في الأسبوع يعني '+q(bw,2)+' تحميصة: التحميصة '+gU(roasted*1000,0)+' بتكفي '+daysU(days,1)+'.'),
        T('That is '+kgU(greenMonth,2)+' of green a month, '+hrsU(hoursMonth,1)+' at the machine and '+mA(moneyMonth)+' a month. The dose moves the cup count more than the price does: '+gU(12,0)+' gives '+q(c12,0)+' cups from the same batch and '+gU(22,0)+' gives '+q(c22,0)+', so '+mA(total/c12)+' against '+mA(total/c22)+' a cup.',
          'ده '+kgU(greenMonth,2)+' أخضر في الشهر، و'+hrsU(hoursMonth,1)+' على الماكينة و'+mA(moneyMonth)+' في الشهر. والجرعة بتحرك عدد الفناجين أكتر من السعر: '+gU(12,0)+' بتدي '+q(c12,0)+' فنجان من نفس التحميصة و'+gU(22,0)+' بتدي '+q(c22,0)+'، يعني '+mA(total/c12)+' مقابل '+mA(total/c22)+' للفنجان.'))
      + kpis([
        [T('Batches a week','تحميصة في الأسبوع'), q(bw,2), T('at '+cupU(cups,0)+' a batch','على '+cupU(cups,0)+' للتحميصة')],
        [T('Green a month','أخضر في الشهر'), kgU(greenMonth,2), T('30 days','30 يوم')],
        [T('Hours a month','ساعات في الشهر'), hrsU(hoursMonth,1), T('at '+q(s.mins,0)+' minutes','على '+q(s.mins,0)+' دقيقة')],
        [T('A month','الشهر'), mA(moneyMonth), T('coffee only','القهوة بس')]
      ]);
    noteW.textContent = T('With your numbers: '+q(cups,1)+' cups a batch, so '+q(s.cups,0)+' ÷ '+q(cups,1)+' = '+q(bw,2)+' batches a week. Green '+q(bw,2)+' × '+q(s.batch,2)+' kg = '+q(greenWeek,2)+' kg a week, × 30 ÷ 7 = '+q(greenMonth,2)+' kg a month. Money '+q(bm,2)+' batches × '+q(total,2)+' = '+q(moneyMonth,2)+'.',
      'بأرقامك: '+q(cups,1)+' فنجان للتحميصة، يعني '+q(s.cups,0)+' ÷ '+q(cups,1)+' = '+q(bw,2)+' تحميصة في الأسبوع. والأخضر '+q(bw,2)+' × '+q(s.batch,2)+' كجم = '+q(greenWeek,2)+' كجم في الأسبوع، × 30 ÷ 7 = '+q(greenMonth,2)+' كجم في الشهر. والفلوس '+q(bm,2)+' تحميصة × '+q(total,2)+' = '+q(moneyMonth,2)+'.');
    var doses=[12,14,16,18,20,22], dr=[];
    doses.forEach(function(d){
      var cu=cupsPerBatch(roasted,d), gm=(s.cups*30/7)*d/1000/(1-s.loss/100);
      dr.push([{t:gU(d,0),hl:Math.abs(d-s.dose)<0.01},{t:cupU(cu,0),n:1},{t:mA(total/cu),n:1},{t:kgU(gm,2),n:1}]);
    });
    wrapW.innerHTML = table([T('Coffee a cup','قهوة الفنجان'),T('Cups a batch','فنجان للتحميصة'),T('A cup','الفنجان'),T('Green a month','أخضر في الشهر')],dr);
  }

  function render(){
    var s=read();
    renderRoast(s); renderMoney(s); renderWeek(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['roast','money','week'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elBatch,elLoss,elPrice,elDose,elEnergy,elMins,elRate,elCups].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['roast','money','week'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
