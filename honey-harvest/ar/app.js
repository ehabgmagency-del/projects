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
  function kgU(v,d){ return uv(v, L()==='ar'?'كجم':'kg', d==null?2:d); }
  function gU(v,d){ return uv(v, L()==='ar'?'جم':'g', d==null?0:d); }
  function hrsU(v,d){ return uv(v, L()==='ar'?'ساعة':'hours', d==null?2:d); }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function mA(v){ var r=Math.round(v); return money(v, Math.abs(v-r)<0.005?0:2); }

  /*MATH-START*/
  function grossKg(frames, perFrame){ return frames*perFrame; }
  function netKg(frames, perFrame, lossPct){ return grossKg(frames,perFrame)*(1-lossPct/100); }
  function jarsFrom(net, jarG){ return jarG>0 ? Math.floor(net*1000/jarG) : 0; }
  function leftoverKg(net, jars, jarG){ return Math.max(0, net - jars*jarG/1000); }
  function revenue(jars, jarG, priceKg){ return jars*jarG/1000*priceKg; }
  function jarSpend(jars, jarCost){ return jars*jarCost; }
  function labourCost(hours, rate){ return hours*rate; }
  function profitOf(jars, jarG, priceKg, jarCost, hours, rate){
    return revenue(jars,jarG,priceKg) - jarSpend(jars,jarCost) - labourCost(hours,rate);
  }
  function breakEvenKg(jars, jarCost, hours, rate, net){
    return net>0 ? (jarSpend(jars,jarCost)+labourCost(hours,rate))/net : 0;
  }
  function honeyFor(targetJars, jarG){ return targetJars*jarG/1000; }
  function framesFor(targetJars, jarG, perFrame, lossPct){
    if(perFrame<=0) return 0;
    return Math.ceil(honeyFor(targetJars,jarG)/(1-lossPct/100)/perFrame);
  }
  function hivesFor(frames, framesPerHive){
    if(framesPerHive<=0) return 0;
    return Math.ceil(frames/framesPerHive);
  }
  /*MATH-END*/

  var elFrames=document.getElementById('frames'), elPer=document.getElementById('per'), elLoss=document.getElementById('loss'), elJar=document.getElementById('jar');
  var elPrice=document.getElementById('price'), elJarCost=document.getElementById('jarcost'), elHours=document.getElementById('hours'), elRate=document.getElementById('rate');
  var elPerHive=document.getElementById('perhive'), elTarget=document.getElementById('target');
  var outH=document.getElementById('out-harvest'), noteH=document.getElementById('note-harvest'), wrapH=document.getElementById('wrap-harvest');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var outO=document.getElementById('out-order'), noteO=document.getElementById('note-order'), wrapO=document.getElementById('wrap-order');
  var state={tab:'harvest'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      frames:n(elFrames,8,1,200), per:n(elPer,1.8,0.5,4), loss:n(elLoss,3,0,20), jar:n(elJar,450,100,2000),
      price:n(elPrice,350,50,3000), jarcost:n(elJarCost,18,0,200), hours:n(elHours,3,0,200), rate:n(elRate,40,0,1000),
      perhive:n(elPerHive,8,1,40), target:n(elTarget,50,1,2000)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderHarvest(s){
    var gross=grossKg(s.frames,s.per), net=netKg(s.frames,s.per,s.loss);
    var jars=jarsFrom(net,s.jar), left=leftoverKg(net,jars,s.jar);
    outH.innerHTML = verdict('v-ok', T('The harvest','الحصاد'),
        T(q(s.frames,0)+' full frames at '+kgU(s.per)+' give '+kgU(gross)+' of honey, and '+kgU(net)+' once '+pc(s.loss,0)+' stays behind in the cappings and the extractor.',
          q(s.frames,0)+' برواز مليان على '+kgU(s.per)+' بيدّوا '+kgU(gross)+' عسل، و'+kgU(net)+' بعد ما '+pc(s.loss,0)+' يفضل في الشمع والفرّازة.'),
        T('That fills '+q(jars,0)+' jars of '+gU(s.jar,0)+' with '+gU(left*1000,0)+' left over, which is not worth a jar of its own.','ده بيملا '+q(jars,0)+' برطمان '+gU(s.jar,0)+' ويفضل '+gU(left*1000,0)+'، وده مش مستاهل برطمان لوحده.'))
      + kpis([
        [T('Off the frames','من البراويز'), kgU(gross), q(s.frames,0)+T(' × ',' × ')+kgU(s.per)],
        [T('After the loss','بعد الفقد'), kgU(net), pc(s.loss,0)+T(' lost',' فقد')],
        [T('Jars','البرطمانات'), q(jars,0), T('of '+gU(s.jar,0)+' each','كل واحد '+gU(s.jar,0))],
        [T('Left over','الفاضل'), gU(left*1000,0), T('not enough for a jar','مش كفاية لبرطمان')]
      ]);
    noteH.textContent = T('With your numbers: '+q(s.frames,0)+' × '+q(s.per,1)+' = '+q(gross,2)+' kg, × (1 − '+q(s.loss,0)+'/100) = '+q(net,3)+' kg. '+q(net,3)+' kg ÷ 0.45 kg a jar = '+q(net/s.jar*1000,2)+' jars, so '+q(jars,0)+' full jars, and the '+q(left*1000,0)+' g over is what did not fill the next one.',
      'بأرقامك: '+q(s.frames,0)+' × '+q(s.per,1)+' = '+q(gross,2)+' كجم، × (1 − '+q(s.loss,0)+'/100) = '+q(net,3)+' كجم. و'+q(net,3)+' كجم ÷ 0.45 كجم للبرطمان = '+q(net/s.jar*1000,2)+' برطمان، يعني '+q(jars,0)+' برطمان كامل، والـ'+q(left*1000,0)+' جم الباقيين هم اللي مكملوش البرطمان اللي بعده.');
    wrapH.innerHTML = table([T('What','إيه'),T('Value','القيمة')],[
      [{t:T('Frames harvested','البراويز المحصودة'),hl:true},{t:q(s.frames,0),n:1}],
      [{t:T('Honey a frame','العسل في البرواز')},{t:kgU(s.per),n:1}],
      [{t:T('Off the frames','من البراويز')},{t:kgU(gross),n:1}],
      [{t:T('Lost to cappings and the extractor','اللي يضيع في الشمع والفرّازة')},{t:pc(s.loss,0),n:1}],
      [{t:T('Honey to jar','العسل اللي بيتعبّى')},{t:kgU(net),n:1}],
      [{t:T('Jars of '+gU(s.jar,0),'برطمانات '+gU(s.jar,0))},{t:q(jars,0),n:1}],
      [{t:T('Left over','الفاضل')},{t:gU(left*1000,0),n:1}]
    ]);
  }

  function renderMoney(s){
    var net=netKg(s.frames,s.per,s.loss), jars=jarsFrom(net,s.jar);
    var rev=revenue(jars,s.jar,s.price), spend=jarSpend(jars,s.jarcost), lab=labourCost(s.hours,s.rate);
    var profit=profitOf(jars,s.jar,s.price,s.jarcost,s.hours,s.rate);
    var perJar=jars>0?profit/jars:0, margin=rev>0?profit/rev*100:0;
    var be=breakEvenKg(jars,s.jarcost,s.hours,s.rate,net);
    outM.innerHTML = verdict(profit>=0?'v-ok':'v-bad', T('The money','الفلوس'),
        T(q(jars,0)+' jars sell for '+mA(rev)+', cost '+mA(spend+lab)+' to put up, and leave '+mA(profit)+'.',
          q(jars,0)+' برطمان بيتباعوا بـ'+mA(rev)+'، وتكلفتهم '+money(spend+lab,0)+'، وبيسيبوا '+mA(profit)+'.'),
        T('That is '+mA(perJar)+' a jar and '+pc(margin,0)+' of what it sold for. Your break-even is '+mA(be)+' a kilo: sell below that and the batch loses money.',
          'يعني '+mA(perJar)+' للبرطمان و'+pc(margin,0)+' من اللي اتباع. ونقطة التعادل '+mA(be)+' للكيلو: تبيع تحت كده والدفعة تخسر.'))
      + kpis([
        [T('It sells for','بيتباع بـ'), mA(rev), q(jars,0)+T(' jars at ',' برطمان على ')+mA(s.jar/1000*s.price)],
        [T('Jars and lids','البرطمانات والأغطية'), mA(spend), money(s.jarcost,0)+T(' a jar',' للبرطمان')],
        [T('Your time','وقتك'), mA(lab), hrsU(s.hours)+T(' at ',' على ')+money(s.rate,0)],
        [T('Left for you','اللي يفضل لك'), mA(profit), mA(perJar)+T(' a jar',' للبرطمان')]
      ]);
    noteM.textContent = T('With your numbers: '+q(jars,0)+' jars × 0.45 kg × '+money(s.price,0)+' = '+money(rev,2)+'. Jars '+q(jars,0)+' × '+money(s.jarcost,0)+' = '+mA(spend)+'. Time '+q(s.hours,0)+' × '+money(s.rate,0)+' = '+mA(lab)+'. Profit '+money(profit,2)+'. Break-even = ('+mA(spend)+' + '+mA(lab)+') ÷ '+q(net,2)+' kg = '+mA(be)+' a kilo.',
      'بأرقامك: '+q(jars,0)+' برطمان × 0.45 كجم × '+money(s.price,0)+' = '+money(rev,2)+'. والبرطمانات '+q(jars,0)+' × '+money(s.jarcost,0)+' = '+mA(spend)+'. والوقت '+q(s.hours,0)+' × '+money(s.rate,0)+' = '+mA(lab)+'. المكسب '+money(profit,2)+'. ونقطة التعادل = ('+mA(spend)+' + '+mA(lab)+') ÷ '+q(net,2)+' كجم = '+mA(be)+' للكيلو.');
    wrapM.innerHTML = table([T('What','إيه'),T('A jar','البرطمان'),T('All '+q(jars,0),'الكل '+q(jars,0))],[
      [{t:T('Honey','العسل'),hl:true},{t:kgU(s.jar/1000,2),n:1},{t:kgU(jars*s.jar/1000,2),n:1}],
      [{t:T('Sells for','بيتباع بـ')},{t:mA(s.jar/1000*s.price),n:1},{t:mA(rev),n:1}],
      [{t:T('Jar and lid','البرطمان والغطا')},{t:money(s.jarcost,2),n:1},{t:mA(spend),n:1}],
      [{t:T('Your time','وقتك')},{t:money(jars>0?lab/jars:0,2),n:1},{t:mA(lab),n:1}],
      [{t:T('Left for you','اللي يفضل لك')},{t:mA(perJar),n:1},{t:mA(profit),n:1}]
    ]);
  }

  function renderOrder(s){
    var jars=s.target, honey=honeyFor(jars,s.jar);
    var frames=framesFor(jars,s.jar,s.per,s.loss), hives=hivesFor(frames,s.perhive);
    var gross=frames*s.per, net=gross*(1-s.loss/100);
    var value=revenue(jars,s.jar,s.price);
    var spare=Math.max(0,net-honey);
    outO.innerHTML = verdict('v-ok', T('The order','الطلب'),
        T(q(jars,0)+' jars is '+kgU(honey)+' of honey, which takes '+q(frames,0)+' full frames and '+q(hives,0)+' hive'+(hives===1?'':'s')+' at '+q(s.perhive,0)+' frames each.',
          q(jars,0)+' برطمان يعني '+kgU(honey)+' عسل، وده عايز '+q(frames,0)+' برواز مليان و'+q(hives,0)+' خلية على '+q(s.perhive,0)+' برواز للخلية.'),
        T('Those frames carry '+kgU(gross)+' off the comb and '+kgU(net)+' once the loss is off, so filling the order leaves '+gU(spare*1000,0)+' spare. It sells for '+mA(value)+'.',
          'البراويز دي بتدّي '+kgU(gross)+' من الشمع و'+kgU(net)+' بعد الفقد، فيبقى عندك '+gU(spare*1000,0)+' زيادة بعد ما تكمّل الطلب. وبيتباع بـ'+mA(value)+'.'))
      + kpis([
        [T('Honey in jars','العسل في البرطمانات'), kgU(honey), q(jars,0)+T(' × ',' × ')+gU(s.jar,0)],
        [T('Full frames','براويز مليانة'), q(frames,0), T('at '+kgU(s.per)+' each','كل واحد '+kgU(s.per))],
        [T('Hives','خلايا'), q(hives,0), q(s.perhive,0)+T(' frames a hive',' برواز للخلية')],
        [T('It sells for','بيتباع بـ'), mA(value), T('before jars and time','قبل البرطمانات والوقت')]
      ]);
    noteO.textContent = T('With your numbers: '+q(jars,0)+' × 0.45 kg = '+q(honey,2)+' kg in the jars. ÷ (1 − '+q(s.loss,0)+'/100) = '+q(honey/(1-s.loss/100),2)+' kg off the frames. ÷ '+q(s.per,1)+' kg a frame = '+q(honey/(1-s.loss/100)/s.per,2)+', so '+q(frames,0)+' frames. ÷ '+q(s.perhive,0)+' a hive = '+q(frames/s.perhive,2)+', so '+q(hives,0)+' hives.',
      'بأرقامك: '+q(jars,0)+' × 0.45 كجم = '+q(honey,2)+' كجم في البرطمانات. ÷ (1 − '+q(s.loss,0)+'/100) = '+q(honey/(1-s.loss/100),2)+' كجم من البراويز. ÷ '+q(s.per,1)+' كجم للبرواز = '+q(honey/(1-s.loss/100)/s.per,2)+'، يعني '+q(frames,0)+' برواز. ÷ '+q(s.perhive,0)+' للخلية = '+q(frames/s.perhive,2)+'، يعني '+q(hives,0)+' خلية.');
    var sizes=[12,24,50,100,200], rows=[];
    sizes.forEach(function(j){
      var f=framesFor(j,s.jar,s.per,s.loss), h=hivesFor(f,s.perhive);
      var isCur=(j===s.target);
      rows.push([{t:q(j,0),hl:isCur},{t:kgU(honeyFor(j,s.jar)),n:1},{t:q(f,0),n:1},{t:q(h,0),n:1},{t:mA(revenue(j,s.jar,s.price)),n:1}]);
    });
    wrapO.innerHTML = table([T('Jars','برطمانات'),T('Honey needed','العسل المطلوب'),T('Full frames','براويز مليانة'),T('Hives','خلايا'),T('Sells for','بيتباع بـ')],rows);
  }

  function render(){
    var s=read();
    renderHarvest(s); renderMoney(s); renderOrder(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['harvest','money','order'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elFrames,elPer,elLoss,elJar,elPrice,elJarCost,elHours,elRate,elPerHive,elTarget].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['harvest','money','order'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
