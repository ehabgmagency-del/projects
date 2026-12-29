(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var CUR_EN='EGP', CUR_AR='جنيه';
  var MILK_KG=1.03;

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
  function ltU(v,d){ return uv(v, L()==='ar'?'لتر':'L', d==null?2:d); }
  function hrsU(v,d){ return uv(v, L()==='ar'?'ساعة':'hours', d==null?2:d); }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }

  /*MATH-START*/
  function milkKg(litres){ return litres*MILK_KG; }
  function cheeseKg(litres, yieldPct){ return milkKg(litres)*yieldPct/100; }
  function wheyKg(litres, yieldPct){ return milkKg(litres)-cheeseKg(litres,yieldPct); }
  function batchCost(litres, priceL, culture, hours, rate){ return litres*priceL + culture + hours*rate; }
  function costPerKg(litres, priceL, culture, hours, rate, yieldPct){
    var c=cheeseKg(litres,yieldPct); return c>0 ? batchCost(litres,priceL,culture,hours,rate)/c : 0;
  }
  function litresFor(targetKg, yieldPct){ var y=MILK_KG*yieldPct/100; return y>0 ? targetKg/y : 0; }
  /*MATH-END*/

  var elL=document.getElementById('litres'), elPrice=document.getElementById('price'), elYield=document.getElementById('yield');
  var elCulture=document.getElementById('culture'), elHours=document.getElementById('hours'), elRate=document.getElementById('rate');
  var elSell=document.getElementById('sell'), elTarget=document.getElementById('target');
  var outB=document.getElementById('out-batch'), noteB=document.getElementById('note-batch'), wrapB=document.getElementById('wrap-batch');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var outO=document.getElementById('out-order'), noteO=document.getElementById('note-order'), wrapO=document.getElementById('wrap-order');
  var state={tab:'batch'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      litres:n(elL,100,5,5000), price:n(elPrice,22,1,200), yield:n(elYield,10,3,60),
      culture:n(elCulture,60,0,2000), hours:n(elHours,2,0,48), rate:n(elRate,40,0,1000),
      sell:n(elSell,320,10,3000), target:n(elTarget,20,1,2000)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderBatch(s){
    var mk=milkKg(s.litres), ck=cheeseKg(s.litres,s.yield), wk=wheyKg(s.litres,s.yield);
    outB.innerHTML = verdict('v-ok', T('The batch','الدفعة'),
        T(ltU(s.litres)+' of milk weighs '+kgU(mk)+', and at '+pc(s.yield,0)+' that gives '+kgU(ck)+' of cheese and '+kgU(wk)+' of whey.',
          ltU(s.litres)+' لبن وزنهم '+kgU(mk)+'، وعلى '+pc(s.yield,0)+' بيدّوا '+kgU(ck)+' جبنة و'+kgU(wk)+' شرش.'))
      + kpis([
        [T('Milk in','اللبن الداخل'), kgU(mk), ltU(s.litres)+T(' at 1.03 kg a litre',' على 1.03 كجم للتر')],
        [T('Cheese','الجبنة'), kgU(ck), pc(s.yield,0)+T(' of the milk','من اللبن')],
        [T('Whey','الشرش'), kgU(wk), T('what is left','اللي فاضل')],
        [T('Cheese a 100 L','جبنة من 100 لتر'), kgU(milkKg(100)*s.yield/100), T('at this yield','على النسبة دي')]
      ]);
    noteB.textContent = T('With your numbers: '+q(s.litres,0)+' L × 1.03 = '+q(mk,2)+' kg of milk. × '+q(s.yield,0)+'/100 = '+q(ck,2)+' kg of cheese. The rest, '+q(wk,2)+' kg, is whey: water, lactose and the whey proteins that did not go into the curd.',
      'بأرقامك: '+q(s.litres,0)+' لتر × 1.03 = '+q(mk,2)+' كجم لبن. × '+q(s.yield,0)+'/100 = '+q(ck,2)+' كجم جبنة. والباقي '+q(wk,2)+' كجم شرش: ماية ولاكتوز وبروتين الشرش اللي مدخلش الخثرة.');
    wrapB.innerHTML = table([T('What','إيه'),T('Value','القيمة')],[
      [{t:T('Milk in','اللبن الداخل'),hl:true},{t:ltU(s.litres),n:1}],
      [{t:T('Milk by weight','اللبن بالوزن')},{t:kgU(mk),n:1}],
      [{t:T('Yield','النسبة')},{t:pc(s.yield,0),n:1}],
      [{t:T('Cheese','الجبنة')},{t:kgU(ck),n:1}],
      [{t:T('Whey','الشرش')},{t:kgU(wk),n:1}],
      [{t:T('Cheese from 100 L','جبنة من 100 لتر')},{t:kgU(milkKg(100)*s.yield/100),n:1}]
    ]);
  }

  function renderMoney(s){
    var ck=cheeseKg(s.litres,s.yield), milkCost=s.litres*s.price, lab=s.hours*s.rate;
    var total=batchCost(s.litres,s.price,s.culture,s.hours,s.rate);
    var perKg=costPerKg(s.litres,s.price,s.culture,s.hours,s.rate,s.yield);
    var rev=s.sell*ck, profit=rev-total, perKgProfit=s.sell-perKg, margin=rev>0?profit/rev*100:0;
    var milkShare=total>0?milkCost/total*100:0;
    outM.innerHTML = verdict(profit>=0?'v-ok':'v-bad', T('The money','الفلوس'),
        T(kgU(ck)+' of cheese costs '+mA(total)+' to make, which is '+mA(perKg)+' a kilo, and sells for '+mA(rev)+'.',
          kgU(ck)+' جبنة بتتكلف '+mA(total)+' تعملها، يعني '+mA(perKg)+' للكيلو، وبتتباع بـ'+mA(rev)+'.'),
        T('That leaves '+mA(profit)+', or '+mA(perKgProfit)+' on every kilo, '+pc(margin,0)+' of the price. The milk is '+pc(milkShare,0)+' of the cost, which is why the yield, not the culture, is the number to fight for.',
          'ده بيسيب '+mA(profit)+'، يعني '+mA(perKgProfit)+' على كل كيلو، '+pc(margin,0)+' من السعر. واللبن '+pc(milkShare,0)+' من التكلفة، وعشان كده النسبة هي الرقم اللي تتخانق عليه مش الخميرة.'))
      + kpis([
        [T('The milk','اللبن'), mA(milkCost), ltU(s.litres)+T(' at '+mA(s.price),' على '+mA(s.price))],
        [T('Culture and labour','الخميرة والشغل'), mA(s.culture+lab), hrsU(s.hours)+T(' at '+mA(s.rate),' على '+mA(s.rate))],
        [T('A kilo of cheese','كيلو الجبنة'), mA(perKg), T('all costs in','كل التكاليف')],
        [T('Left over','اللي يفضل'), mA(profit), mA(perKgProfit)+T(' a kilo',' للكيلو')]
      ]);
    noteM.textContent = T('With your numbers: milk '+q(s.litres,0)+' × '+mA(s.price)+' = '+mA(milkCost)+', culture '+mA(s.culture)+', labour '+q(s.hours,0)+' × '+mA(s.rate)+' = '+mA(lab)+'. Total '+mA(total)+' ÷ '+q(ck,2)+' kg = '+mA(perKg)+' a kilo. Sold at '+mA(s.sell)+' that is '+mA(perKgProfit)+' a kilo and '+mA(profit)+' on the batch.',
      'بأرقامك: لبن '+q(s.litres,0)+' × '+mA(s.price)+' = '+mA(milkCost)+'، خميرة '+mA(s.culture)+'، شغل '+q(s.hours,0)+' × '+mA(s.rate)+' = '+mA(lab)+'. الإجمالي '+mA(total)+' ÷ '+q(ck,2)+' كجم = '+mA(perKg)+' للكيلو. وعلى سعر '+mA(s.sell)+' يبقى '+mA(perKgProfit)+' للكيلو و'+mA(profit)+' على الدفعة.');
    wrapM.innerHTML = table([T('What','إيه'),T('A kilo','الكيلو'),T('The batch','الدفعة')],[
      [{t:T('Milk','اللبن'),hl:true},{t:mA(s.litres*s.price/ck),n:1},{t:mA(milkCost),n:1}],
      [{t:T('Culture and rennet','الخميرة والمنفحة')},{t:mA(s.culture/ck),n:1},{t:mA(s.culture),n:1}],
      [{t:T('Labour','الشغل')},{t:mA(lab/ck),n:1},{t:mA(lab),n:1}],
      [{t:T('Cost','التكلفة')},{t:mA(perKg),n:1},{t:mA(total),n:1}],
      [{t:T('Sells for','بيتباع بـ')},{t:mA(s.sell),n:1},{t:mA(rev),n:1}],
      [{t:T('Left over','اللي يفضل')},{t:mA(perKgProfit),n:1},{t:mA(profit),n:1}]
    ]);
  }

  function renderOrder(s){
    var litres=litresFor(s.target,s.yield), milkCost=litres*s.price;
    var perKg=costPerKg(litres,s.price,s.culture,s.hours,s.rate,s.yield);
    var profitPerKg=s.sell-perKg, profit=profitPerKg*s.target;
    outO.innerHTML = verdict('v-ok', T('The order','الطلب'),
        T(kgU(s.target)+' of cheese takes '+ltU(litres)+' of milk, which is '+mA(milkCost)+' of milk before anything else.',
          kgU(s.target)+' جبنة عايزين '+ltU(litres)+' لبن، يعني '+mA(milkCost)+' لبن قبل أي حاجة تانية.'),
        T('The cost comes to '+mA(perKg)+' a kilo at that size and leaves '+mA(profit)+' on the order. A bigger batch costs less a kilo, because the culture and the hours are the same whatever the litres are.',
          'التكلفة تطلع '+mA(perKg)+' للكيلو على الحجم ده وتسيبلك '+mA(profit)+' على الطلب. والدفعة الأكبر بتكلف أقل للكيلو، لأن الخميرة والساعات هي هي مهما كانت اللترات.'))
      + kpis([
        [T('Milk needed','اللبن المطلوب'), ltU(litres), T('for '+kgU(s.target),'لـ'+kgU(s.target))],
        [T('Milk money','فلوس اللبن'), mA(milkCost), mA(s.price)+T(' a litre',' للتر')],
        [T('Cost a kilo','تكلفة الكيلو'), mA(perKg), T('with culture and time','مع الخميرة والوقت')],
        [T('Left on the order','اللي يفضل في الطلب'), mA(profit), mA(profitPerKg)+T(' a kilo',' للكيلو')]
      ]);
    noteO.textContent = T('With your numbers: '+q(s.target,0)+' kg ÷ ('+q(MILK_KG,2)+' × '+q(s.yield,0)+'/100) = '+q(litres,2)+' L. × '+mA(s.price)+' = '+mA(milkCost)+'. Add culture '+mA(s.culture)+' and labour '+q(s.hours,0)+' × '+mA(s.rate)+' = '+mA(s.hours*s.rate)+', and the cost a kilo is '+mA(perKg)+'.',
      'بأرقامك: '+q(s.target,0)+' كجم ÷ ('+q(MILK_KG,2)+' × '+q(s.yield,0)+'/100) = '+q(litres,2)+' لتر. × '+mA(s.price)+' = '+mA(milkCost)+'. وزوّد خميرة '+mA(s.culture)+' وشغل '+q(s.hours,0)+' × '+mA(s.rate)+' = '+mA(s.hours*s.rate)+'، والتكلفة للكيلو تطلع '+mA(perKg)+'.');
    var sizes=[50,100,200,500], rows=[];
    sizes.forEach(function(l){
      var c=cheeseKg(l,s.yield), t=batchCost(l,s.price,s.culture,s.hours,s.rate), per=t/c;
      rows.push([{t:ltU(l,0),hl:Math.abs(l-s.litres)<0.5},{t:kgU(c),n:1},{t:mA(t),n:1},{t:mA(per),n:1},{t:mA((s.sell-per)*c),n:1}]);
    });
    wrapO.innerHTML = table([T('Milk','اللبن'),T('Cheese','الجبنة'),T('Cost','التكلفة'),T('A kilo','الكيلو'),T('Left over','اللي يفضل')],rows);
  }

  function render(){
    var s=read();
    renderBatch(s); renderMoney(s); renderOrder(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['batch','money','order'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elL,elPrice,elYield,elCulture,elHours,elRate,elSell,elTarget].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['batch','money','order'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
