(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var BREAKERS=[6,10,16,20,25,32,40,50,63,80,100];
  var CABLES=[[1.5,14],[2.5,19],[4,25],[6,32],[10,43],[16,57],[25,75],[35,92]];
  var RHO=0.0175;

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
  function amps(v,d){ return uv(v, L()==='ar'?'أمبير':'A', d==null?1:d); }
  function volts(v,d){ return uv(v, L()==='ar'?'فولت':'V', d==null?1:d); }
  function sqmm(v){ return uv(v, L()==='ar'?'مم²':'mm²', 2); }
  function watts(v,d){ return uv(v, L()==='ar'?'وات':'W', d==null?0:d); }
  function metres(v,d){ return uv(v, L()==='ar'?'متر':'m', d==null?0:d); }

  /*MATH-START*/
  function current(P,V,pf){ return V>0? P/(V*(pf||1)) : 0; }
  function breakerFor(I){
    var want=I*1.25;
    for(var i=0;i<BREAKERS.length;i++){ if(BREAKERS[i]>=want-1e-9) return BREAKERS[i]; }
    return Math.ceil(want/10)*10;
  }
  function cableForAmps(b){
    for(var i=0;i<CABLES.length;i++){ if(CABLES[i][1]>=b-1e-9) return CABLES[i][0]; }
    return CABLES[CABLES.length-1][0];
  }
  function dropVolts(len,I,A){ return 2*len*I*RHO/A; }
  function dropPct(len,I,A,V){ return V>0? dropVolts(len,I,A)/V*100 : 0; }
  function requiredArea(len,I,V,limit){ var maxV=V*limit/100; return maxV>0? 2*len*I*RHO/maxV : 0; }
  function pickCable(len,I,V,limit,b){
    var maxV=V*limit/100;
    for(var i=0;i<CABLES.length;i++){
      if(CABLES[i][1]>=b-1e-9 && dropVolts(len,I,CABLES[i][0])<=maxV+1e-9) return CABLES[i][0];
    }
    return CABLES[CABLES.length-1][0];
  }
  function maxRun(A,V,limit,I){ return I>0? A*V*limit/100/(2*I*RHO) : 0; }
  /*MATH-END*/

  var loadEl=document.getElementById('load'), voltEl=document.getElementById('volt'), pfEl=document.getElementById('pf');
  var runEl=document.getElementById('run'), dropEl=document.getElementById('drop'), divEl=document.getElementById('div'), houseEl=document.getElementById('house');
  var outC=document.getElementById('out-cable'), noteC=document.getElementById('note-cable'), wrapC=document.getElementById('wrap-cable');
  var outD=document.getElementById('out-drop'), noteD=document.getElementById('note-drop'), wrapD=document.getElementById('wrap-drop');
  var outM=document.getElementById('out-main'), noteM=document.getElementById('note-main'), wrapM=document.getElementById('wrap-main');
  var state={tab:'cable'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      load:n(loadEl,2000,50,30000), volt:n(voltEl,220,100,250), pf:n(pfEl,1,0.5,1),
      run:n(runEl,20,1,150), limit:n(dropEl,3,1,10), div:n(divEl,60,20,100), house:n(houseEl,8000,500,40000)
    };
  }

  function renderCable(){
    var d=read();
    var I=current(d.load,d.volt,d.pf);
    var b=breakerFor(I);
    var cable=pickCable(d.run,I,d.volt,d.limit,b);
    var byAmps=cableForAmps(b);
    var dp=dropPct(d.run,I,cable,d.volt);
    var why = cable>byAmps ? T('The length decided this one: the drop pushed the size up from '+sqmm(byAmps)+'.','المسافة هي اللي حددت هنا: الهبوط رفع المقاس من '+sqmm(byAmps)+'.')
                           : T('The breaker decided this one, and the drop fits inside the limit.','القطاعة هي اللي حددت هنا، والهبوط جوه الحد.');
    outC.innerHTML=verdict('v-ok',T('CABLE','السلك'),
      T(watts(d.load,0)+' at '+volts(d.volt,0)+' draws '+amps(I)+', so the breaker is '+amps(b,0)+' and the copper cable is '+sqmm(cable)+'.',
        watts(d.load,0)+' على '+volts(d.volt,0)+' بيسحبوا '+amps(I)+'، فالقطاعة '+amps(b,0)+' والسلك النحاس '+sqmm(cable)+'.'),
      why+' '+T('Over '+metres(d.run,0)+' that cable loses '+volts(dropVolts(d.run,I,cable))+' of the '+volts(d.volt,0)+'.',
        'على مسافة '+metres(d.run,0)+' السلك ده بيضيع '+volts(dropVolts(d.run,I,cable))+' من '+volts(d.volt,0)+'.'))+
      kpis([
        [T('Current','الأمبير'), amps(I)],
        [T('Breaker','القطاعة'), amps(b,0)],
        [T('Cable','السلك'), sqmm(cable)],
        [T('Drop','الهبوط'), uv(dp,'%',2)]
      ]);
    noteC.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T(fmt(d.load,0)+' W ÷ ('+fmt(d.volt,0)+' V × '+fmt(d.pf,2)+') = '+fmt(I,2)+' A. × 1.25 = '+fmt(I*1.25,2)+', and the next breaker size up is '+fmt(b,0)+' A. The smallest cable rated for '+fmt(b,0)+' A is '+fmt(byAmps,2)+' mm², and after the drop check the answer is '+fmt(cable,2)+' mm².',
        q(d.load,0)+' وات ÷ ('+q(d.volt,0)+' فولت × '+q(d.pf,2)+') = '+q(I,2)+' أمبير. × 1.25 = '+q(I*1.25,2)+'، وأول قطاعة أكبر هي '+q(b,0)+' أمبير. أصغر سلك تصنيفه '+q(b,0)+' أمبير هو '+q(byAmps,2)+' مم²، وبعد حساب الهبوط النتيجة '+q(cable,2)+' مم².');
    var rows=[1000,2000,3000,4000,5000,6000,8000].map(function(p){
      var i2=current(p,d.volt,d.pf), b2=breakerFor(i2), c2=pickCable(d.run,i2,d.volt,d.limit,b2);
      var mark=Math.abs(p-d.load)<1?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(p,0)+'</td><td class="n">'+q(i2,1)+'</td><td class="n">'+q(b2,0)+'</td><td class="n">'+q(c2,2)+'</td><td class="n">'+q(dropPct(d.run,i2,c2,d.volt),2)+'</td></tr>';
    }).join('');
    wrapC.innerHTML='<table class="tbl"><thead><tr><th>'+T('Load (W)','الحمل (وات)')+'</th><th>'+T('Amps','أمبير')+'</th><th>'+T('Breaker (A)','القطاعة (أمبير)')+'</th><th>'+T('Cable (mm²)','السلك (مم²)')+'</th><th>'+T('Drop (%)','الهبوط (%)')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('The same run and the same limits, from a fridge circuit to a small flat. Notice that the cable jumps a size when the breaker does, and that a heavy load on a long run ends up one size above what the amps alone would ask for.','نفس المسافة ونفس الحدود، من دايرة تلاجة لشقة صغيرة. لاحظ إن السلك بينط مقاس لما القطاعة تنط، وإن الحمل التقيل على مسافة طويلة بيطلع مقاس فوق اللي الأمبير لوحده بيطلبه.')+'</p>';
  }

  function renderDrop(){
    var d=read();
    var I=current(d.load,d.volt,d.pf);
    var b=breakerFor(I);
    var cable=pickCable(d.run,I,d.volt,d.limit,b);
    var dv=dropVolts(d.run,I,cable);
    var dp=dropPct(d.run,I,cable,d.volt);
    var maxV=d.volt*d.limit/100;
    var longest=maxRun(cable,d.volt,d.limit,I);
    var need=requiredArea(d.run,I,d.volt,d.limit);
    var cls = dp<=d.limit?'v-ok':(dp<=d.limit*1.5?'v-warn':'v-bad');
    outD.innerHTML=verdict(cls,T('DROP','الهبوط'),
      T('On '+sqmm(cable)+' over '+metres(d.run,0)+' the drop is '+volts(dv,2)+', which is '+uv(dp,'%',2)+' of the '+volts(d.volt,0)+'.',
        'على '+sqmm(cable)+' مسافة '+metres(d.run,0)+' الهبوط '+volts(dv,2)+'، يعني '+uv(dp,'%',2)+' من '+volts(d.volt,0)+'.'),
      T('The limit you set is '+volts(maxV,1)+'. This cable could run '+metres(longest,0)+' before it hits it, and the drop alone would ask for '+sqmm(Math.max(1.5,need))+'.',
        'الحد اللي حطيته '+volts(maxV,1)+'. السلك ده يقدر يمشي '+metres(longest,0)+' قبل ما يوصله، والهبوط لوحده بيطلب '+sqmm(Math.max(1.5,need))+'.'))+
      kpis([
        [T('Drop','الهبوط'), volts(dv,2)],
        [T('As a share','بالنسبة'), uv(dp,'%',2)],
        [T('Longest run','أطول مسافة'), metres(longest,0)],
        [T('Allowed','المسموح'), volts(maxV,1)]
      ]);
    noteD.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T('2 × '+fmt(d.run,0)+' m × '+fmt(I,2)+' A × 0.0175 ÷ '+fmt(cable,2)+' mm² = '+fmt(dv,2)+' V, and '+fmt(dv,2)+' ÷ '+fmt(d.volt,0)+' = '+fmt(dp,2)+'%. The longest run inside '+fmt(d.limit,1)+'% is '+fmt(cable,2)+' × '+fmt(maxV,1)+' ÷ (2 × '+fmt(I,2)+' × 0.0175) = '+fmt(longest,0)+' m.',
        '2 × '+q(d.run,0)+' متر × '+q(I,2)+' أمبير × 0.0175 ÷ '+q(cable,2)+' مم² = '+q(dv,2)+' فولت، و'+q(dv,2)+' ÷ '+q(d.volt,0)+' = '+q(dp,2)+'%. أطول مسافة جوه '+q(d.limit,1)+'% هي '+q(cable,2)+' × '+q(maxV,1)+' ÷ (2 × '+q(I,2)+' × 0.0175) = '+q(longest,0)+' متر.');
    var rows=[5,10,20,30,40,50,75,100].map(function(l){
      var v2=dropVolts(l,I,cable), p2=dropPct(l,I,cable,d.volt);
      var over=p2>d.limit;
      var mark=Math.abs(l-d.run)<0.1?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(l,0)+'</td><td class="n">'+q(v2,2)+'</td><td class="n">'+q(p2,2)+(over?' ⚠':'')+'</td><td class="n">'+q(pickCable(l,I,d.volt,d.limit,b),2)+'</td></tr>';
    }).join('');
    wrapD.innerHTML='<table class="tbl"><thead><tr><th>'+T('Run (m)','المسافة (م)')+'</th><th>'+T('Drop (V)','الهبوط (فولت)')+'</th><th>'+T('Drop (%)','الهبوط (%)')+'</th><th>'+T('Cable for it','السلك المناسب')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('The same current and the same breaker, on longer and longer runs. The last column is the one to take to the shop: on a long run the drop, not the amps, decides the size, and a warning mark is a length where the drop alone fails the limit.','نفس التيار ونفس القطاعة، على مسافات بتطول. العمود الأخير هو اللي تاخده للمحل: على المسافة الطويلة الهبوط، مش الأمبير، هو اللي بيحدد المقاس، وعلامة التحذير مسافة الهبوط لوحده بيفشل فيها.')+'</p>';
  }

  function renderMain(){
    var d=read();
    var demand=d.house*d.div/100;
    var I=current(demand,d.volt,d.pf);
    var b=breakerFor(I);
    var cable=pickCable(d.run,I,d.volt,d.limit,b);
    var dp=dropPct(d.run,I,cable,d.volt);
    outM.innerHTML=verdict('v-ok',T('MAIN','الرئيسية'),
      T('With '+uv(d.div,'%',0)+' of the house load of '+watts(d.house,0)+' on at once, that is '+watts(demand,0)+' and '+amps(I)+', so the main breaker is '+amps(b,0)+'.',
        'بـ'+uv(d.div,'%',0)+' من حمل البيت '+watts(d.house,0)+' شغالين مع بعض، يعني '+watts(demand,0)+' و'+amps(I)+'، فالقطاعة الرئيسية '+amps(b,0)+'.'),
      T('The incoming cable for it is '+sqmm(cable)+', and over '+metres(d.run,0)+' it drops '+uv(dp,'%',2)+'.',
        'سلك الداخل ليها '+sqmm(cable)+'، وعلى '+metres(d.run,0)+' بيهبط '+uv(dp,'%',2)+'.'))+
      kpis([
        [T('On at once','شغال مع بعض'), watts(demand,0)],
        [T('Current','الأمبير'), amps(I)],
        [T('Main breaker','القطاعة الرئيسية'), amps(b,0)],
        [T('Incoming cable','سلك الداخل'), sqmm(cable)]
      ]);
    noteM.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T(fmt(d.house,0)+' W × '+fmt(d.div,0)+'% = '+fmt(demand,0)+' W at once. ÷ ('+fmt(d.volt,0)+' × '+fmt(d.pf,2)+') = '+fmt(I,2)+' A, × 1.25 = '+fmt(I*1.25,2)+', so the breaker is '+fmt(b,0)+' A and the cable '+fmt(cable,2)+' mm².',
        q(d.house,0)+' وات × '+q(d.div,0)+'% = '+q(demand,0)+' وات في نفس اللحظة. ÷ ('+q(d.volt,0)+' × '+q(d.pf,2)+') = '+q(I,2)+' أمبير، × 1.25 = '+q(I*1.25,2)+'، فالقطاعة '+q(b,0)+' أمبير والسلك '+q(cable,2)+' مم².');
    var rows=[3000,5000,8000,10000,12000,15000].map(function(p){
      var dm=p*d.div/100, i2=current(dm,d.volt,d.pf), b2=breakerFor(i2), c2=pickCable(d.run,i2,d.volt,d.limit,b2);
      var mark=Math.abs(p-d.house)<1?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(p,0)+'</td><td class="n">'+q(dm,0)+'</td><td class="n">'+q(i2,1)+'</td><td class="n">'+q(b2,0)+'</td><td class="n">'+q(c2,2)+'</td></tr>';
    }).join('');
    wrapM.innerHTML='<table class="tbl"><thead><tr><th>'+T('Connected (W)','الموصّل (وات)')+'</th><th>'+T('At once (W)','مع بعض (وات)')+'</th><th>'+T('Amps','أمبير')+'</th><th>'+T('Main (A)','الرئيسية (أمبير)')+'</th><th>'+T('Cable (mm²)','السلك (مم²)')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('A flat with one air conditioner, a water heater, a kitchen and the usual lights sits around 6 to 10 kW connected, which lands on a 32 or 40 amp main. The house load field is separate from the circuit load on purpose, and remember that a main breaker larger than the incoming cable is the one mistake that a fire needs.','شقة بتكييف واحد وسخان ومطبخ والنور العادي بتبقى حوالي 6 لـ10 كيلووات موصّلة، وده بيقف على قطاعة رئيسية 32 أو 40 أمبير. خانة حمل البيت منفصلة عن حمل الدايرة بقصد، وافتكر إن القطاعة الرئيسية الأكبر من سلك الداخل هي الغلطة الوحيدة اللي الحريقة محتاجاها.')+'</p>';
  }

  function render(){
    if(state.tab==='cable') renderCable();
    if(state.tab==='drop') renderDrop();
    if(state.tab==='main') renderMain();
  }
  function show(tab){
    state.tab=tab;
    ['cable','drop','main'].forEach(function(k){ document.getElementById('pane-'+k).hidden=(k!==tab); });
    Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
      b.setAttribute('aria-pressed', b.getAttribute('data-tab')===tab?'true':'false');
    });
    render();
  }
  Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
    b.addEventListener('click',function(){ show(b.getAttribute('data-tab')); });
  });
  [loadEl,voltEl,pfEl,runEl,dropEl,divEl,houseEl].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',function(){ render(); });

  var p=new URLSearchParams(location.search);
  var tab=p.get('tab'); show(tab==='drop'||tab==='main'?tab:'cable');
})();
