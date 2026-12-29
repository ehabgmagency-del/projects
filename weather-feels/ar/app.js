(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';

  function trim(s){ if(s.indexOf('.')>=0){ s=s.replace(/0+$/,''); if(s.charAt(s.length-1)==='.') s=s.slice(0,-1);} return s; }
  function fmt(v,d){
    if(v==null||!isFinite(v)) return '—';
    if(d==null) d=1;
    var s=Number(v).toFixed(d);
    var neg=s.charAt(0)==='-'; if(neg) s=s.slice(1);
    var p=s.split('.'); p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); s=trim(p.join('.'));
    return (neg?'-':'')+s;
  }
  function q(v,d){ var s=fmt(v,d); return L()==='ar'?ISOc+s+ISOE:s; }
  var PL={cans:'can',boxes:'box',bags:'bag',rolls:'roll',boards:'board',sheets:'sheet',tiles:'tile',blocks:'block',buckets:'bucket',coats:'coat',layers:'layer',showers:'shower',packs:'pack',bars:'bar',pieces:'piece',screws:'screw',sacks:'sack',tubes:'tube',pipes:'pipe',hours:'hour',days:'day',years:'year',rolls_:'roll',pans:'pan',pots:'pot',bottles:'bottle',cartons:'carton',boxes_:'box'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function deg(v,d){ return uv(v,L()==='ar'?'°م':'°C',d); }
  function degF(v,d){ return uv(v,L()==='ar'?'°ف':'°F',d); }

  /*MATH-START*/
  function c2f(c){ return c*9/5+32; }
  function f2c(f){ return (f-32)*5/9; }
  function hiF(Tf,R){
    var hi=-42.379+2.04901523*Tf+10.14333127*R-0.22475541*Tf*R-0.00683783*Tf*Tf
      -0.05481717*R*R+0.00122874*Tf*Tf*R+0.00085282*Tf*R*R-0.00000199*Tf*Tf*R*R;
    if(R<13 && Tf>=80 && Tf<=112) hi-=((13-R)/4)*Math.sqrt((17-Math.abs(Tf-95))/17);
    if(R>85 && Tf>=80 && Tf<=87) hi+=((R-85)/10)*((87-Tf)/5);
    var simple=0.5*(Tf+61+(Tf-68)*1.2+R*0.094);
    if(Tf<80) return simple;
    if(hi<80) return (hi+simple)/2;
    return hi;
  }
  function windChillC(t,v){ var p=Math.pow(v,0.16); return 13.12+0.6215*t-11.37*p+0.3965*t*p; }
  function dewPointC(t,rh){ var a=17.625,b=243.04; var g=Math.log(rh/100)+a*t/(b+t); return b*g/(a-g); }
  function absHum(t,rh){ var es=6.112*Math.exp(17.62*t/(243.12+t)); return 216.7*(rh/100*es/(273.15+t)); }
  /*MATH-END*/

  var tempEl=document.getElementById('temp'), rhEl=document.getElementById('rh'), windEl=document.getElementById('wind');
  var outH=document.getElementById('out-heat'), noteH=document.getElementById('note-heat'), wrapH=document.getElementById('wrap-heat');
  var outC=document.getElementById('out-cold'), noteC=document.getElementById('note-cold'), wrapC=document.getElementById('wrap-cold');
  var outD=document.getElementById('out-dew'), noteD=document.getElementById('note-dew'), wrapD=document.getElementById('wrap-dew');
  var state={tab:'heat'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    var t=parseFloat(tempEl.value); if(!isFinite(t)) t=35;
    var rh=parseFloat(rhEl.value); if(!isFinite(rh)||rh<=0) rh=60; if(rh>100) rh=100;
    var w=parseFloat(windEl.value); if(!isFinite(w)||w<0) w=15;
    return {t:t,rh:rh,w:w};
  }

  function heatBand(hi){
    if(hi<27) return {cls:'v-ok',en:'Comfortable',ar:'مريح'};
    if(hi<32) return {cls:'v-warn',en:'Caution',ar:'خد بالك'};
    if(hi<41) return {cls:'v-warn',en:'Extreme caution',ar:'خد بالك جدًا'};
    if(hi<54) return {cls:'v-bad',en:'Danger',ar:'خطر'};
    return {cls:'v-bad',en:'Extreme danger',ar:'خطر شديد'};
  }
  function renderHeat(){
    var d=read();
    var Tf=c2f(d.t);
    var hiC=f2c(hiF(Tf,d.rh));
    var band=heatBand(hiC);
    var diff=hiC-d.t;
    var head=T(deg(d.t)+' at '+q(d.rh,0)+'% humidity feels like '+deg(hiC,1)+'.',
               deg(d.t)+' مع رطوبة '+q(d.rh,0)+'% بتحس بـ'+deg(hiC,1)+'.');
    var sub=T(diff>1?('That is '+uv(diff,'°',1)+' more than the thermometer, and it is the humidity doing it.'):'Close to the real temperature, because the air is dry enough for sweat to evaporate.',
              diff>1?('ده '+uv(diff,'°',1)+' أكتر من الترمومتر، والرطوبة هي السبب.'):'قريب من الحرارة الحقيقية، لأن الهوا ناشف كفاية للعرق يتبخر.');
    outH.innerHTML=verdict(band.cls, L()==='ar'?band.ar:band.en, head, sub)+
      kpis([
        [T('Feels like','حاسس بـ'), deg(hiC,1)],
        [T('Thermometer','الترمومتر'), deg(d.t,1)],
        [T('Difference','الفرق'), uv(diff,'°',1)],
        [T('In Fahrenheit','بالفهرنهايت'), degF(hiF(Tf,d.rh),1)]
      ]);
    noteH.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T('at '+fmt(d.t,1)+' °C the air is '+fmt(Tf,1)+' °F. The heat index regression on '+fmt(Tf,1)+' °F and '+fmt(d.rh,0)+'% gives '+fmt(hiF(Tf,d.rh),1)+' °F, which is '+fmt(hiC,1)+' °C.',
        'على '+q(d.t,1)+' °م الهوا '+q(Tf,1)+' °ف. معادلة مؤشر الحرارة على '+q(Tf,1)+' °ف و'+q(d.rh,0)+'% بتدّي '+q(hiF(Tf,d.rh),1)+' °ف، يعني '+q(hiC,1)+' °م.');
    var rows=[10,20,30,40,50,60,70,80,90].map(function(r){
      var v=f2c(hiF(Tf,r));
      var mark=Math.abs(r-d.rh)<5?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+q(r,0)+'%</td><td class="n">'+q(v,1)+'</td><td>'+(L()==='ar'?heatBand(v).ar:heatBand(v).en)+'</td></tr>';
    }).join('');
    wrapH.innerHTML='<table class="tbl"><thead><tr><th>'+T('Humidity','الرطوبة')+'</th><th>'+T('Feels like (°C)','حاسس بـ (°م)')+'</th><th>'+T('Band','التقييم')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('The same '+fmt(d.t,1)+' °C at nine humidities. Direct summer sun adds up to 8 °C on top of any of these numbers, and the formula is only defined from 27 °C upwards.','نفس '+q(d.t,1)+' °م على تسع نسب رطوبة. شمس الصيف المباشرة بتزوّد لحد 8 °م على أي رقم من دول، والمعادلة معرّفة من 27 °م وطالع بس.')+'</p>';
  }

  function coldBand(wc){
    if(wc>-10) return {cls:'v-ok',en:'Cold but safe',ar:'برد بس آمن'};
    if(wc>-25) return {cls:'v-warn',en:'Frostbite risk in 30 min',ar:'قرصة برد في 30 دقيقة'};
    if(wc>-35) return {cls:'v-warn',en:'Frostbite risk in 10 min',ar:'قرصة برد في 10 دقايق'};
    if(wc>-45) return {cls:'v-bad',en:'Frostbite risk in 5 min',ar:'قرصة برد في 5 دقايق'};
    if(wc>-60) return {cls:'v-bad',en:'Frostbite risk in 2 min',ar:'قرصة برد في دقيقتين'};
    return {cls:'v-bad',en:'Frostbite in 1 min',ar:'قرصة برد في دقيقة'};
  }
  function renderCold(){
    var d=read();
    var valid = d.t<=10 && d.w>4.8;
    var wc=windChillC(d.t,d.w);
    var band=coldBand(wc);
    var head=T(deg(d.t)+' with '+uv(d.w,L()==='ar'?'كم/س':'km/h',0)+' of wind feels like '+deg(wc,1)+'.',
               deg(d.t)+' مع هوا '+uv(d.w,L()==='ar'?'كم/س':'km/h',0)+' بتحس بـ'+deg(wc,1)+'.');
    var sub;
    if(!valid){
      sub=T('The formula is only defined at 10 °C or below with wind above 4.8 km/h, so this number is out of range. Bring the temperature under 10 °C to see it work.',
            'المعادلة معرّفة عند 10 °م أو أقل وهوا أسرع من 4.8 كم/س، فالرقم ده بره المدى. نزّل الحرارة تحت 10 °م عشان تشوفها شغالة.');
    } else {
      sub=T('Moving air strips the warm layer off your skin, so you lose heat as if the air were '+uv(Math.abs(wc-d.t),'°',1)+' colder.',
            'الهوا المتحرك بيشيل الطبقة الدافية من جلدك، فبتفقد حرارة كأن الهوا أبرد بـ'+uv(Math.abs(wc-d.t),'°',1)+'.');
    }
    outC.innerHTML=verdict(valid?band.cls:'v-warn', L()==='ar'?band.ar:band.en, head, sub)+
      kpis([
        [T('Feels like','حاسس بـ'), deg(wc,1)],
        [T('Thermometer','الترمومتر'), deg(d.t,1)],
        [T('Wind','الهوا'), uv(d.w,L()==='ar'?'كم/س':'km/h',0)],
        [T('Extra chill','برودة زيادة'), uv(wc-d.t,'°',1)]
      ]);
    var p=Math.pow(d.w,0.16);
    noteC.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T('13.12 + 0.6215 × '+fmt(d.t,1)+' − 11.37 × '+fmt(p,4)+' + 0.3965 × '+fmt(d.t,1)+' × '+fmt(p,4)+' = '+fmt(wc,1)+' °C, where '+fmt(d.w,0)+'^0.16 is '+fmt(p,4)+'.',
        '13.12 + 0.6215 × '+q(d.t,1)+' − 11.37 × '+q(p,4)+' + 0.3965 × '+q(d.t,1)+' × '+q(p,4)+' = '+q(wc,1)+' °م، حيث '+q(d.w,0)+'^0.16 = '+q(p,4)+'.');
    var rows=[5,10,20,30,40,50,60].map(function(v){
      var x=windChillC(d.t,v);
      var mark=Math.abs(v-d.w)<4?' style="font-weight:700"':'';
      return '<tr'+mark+'><td class="n">'+uv(v,L()==='ar'?'كم/س':'km/h',0)+'</td><td class="n">'+q(x,1)+'</td><td>'+(L()==='ar'?coldBand(x).ar:coldBand(x).en)+'</td></tr>';
    }).join('');
    wrapC.innerHTML='<table class="tbl"><thead><tr><th>'+T('Wind','الهوا')+'</th><th>'+T('Feels like (°C)','حاسس بـ (°م)')+'</th><th>'+T('Skin','الجلد')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('The same '+fmt(d.t,1)+' °C at seven wind speeds. Wind chill describes heat loss from exposed skin only: it never makes water freeze faster, and a covered body barely notices it.','نفس '+q(d.t,1)+' °م على سبع سرعات هوا. مؤشر البرودة بيوصف فقد الحرارة من الجلد المكشوف بس: عمره ما بيخلّي المية تتجمد أسرع، والجسم المغطى مش بيحس بيه تقريبًا.')+'</p>';
  }

  function dewBand(td){
    if(td<10) return {cls:'v-ok',en:'Dry',ar:'ناشف'};
    if(td<13) return {cls:'v-ok',en:'Comfortable',ar:'مريح'};
    if(td<16) return {cls:'v-ok',en:'Slightly humid',ar:'رطب شوية'};
    if(td<18) return {cls:'v-warn',en:'Humid',ar:'رطب'};
    if(td<21) return {cls:'v-warn',en:'Muggy',ar:'خانق'};
    if(td<24) return {cls:'v-bad',en:'Oppressive',ar:'خانق جدًا'};
    return {cls:'v-bad',en:'Miserable',ar:'لا يطاق'};
  }
  function renderDew(){
    var d=read();
    var td=dewPointC(d.t,d.rh);
    var ah=absHum(d.t,d.rh);
    var band=dewBand(td);
    var spread=d.t-td;
    var head=T('The dew point is '+deg(td,1)+', so the air is '+band.en.toLowerCase()+'.',
               'نقطة الندى '+deg(td,1)+'، يعني الهوا '+band.ar+'.');
    var sub=T('Water starts condensing at '+uv(td,'°',1)+'. Anything colder than that, a glass, a car roof at night, will fog up.',
              'المية بتبدأ تتكثف على '+uv(td,'°',1)+'. أي حاجة أبرد من كده، كوباية أو سطح عربية بالليل، بتعمل ندى.');
    outD.innerHTML=verdict(band.cls, L()==='ar'?band.ar:band.en, head, sub)+
      kpis([
        [T('Dew point','نقطة الندى'), deg(td,1)],
        [T('Air temperature','حرارة الهوا'), deg(d.t,1)],
        [T('Water in the air','مية في الهوا'), uv(ah,'g/m³',1)],
        [T('Comfort','الراحة'), L()==='ar'?band.ar:band.en]
      ]);
    var g=Math.log(d.rh/100)+17.625*d.t/(243.04+d.t);
    noteD.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      T('ln('+fmt(d.rh/100,2)+') + 17.625 × '+fmt(d.t,1)+' ÷ '+fmt(243.04+d.t,2)+' = '+fmt(g,4)+', then 243.04 × '+fmt(g,4)+' ÷ (17.625 − '+fmt(g,4)+') = '+fmt(td,1)+' °C.',
        'ln('+q(d.rh/100,2)+') + 17.625 × '+q(d.t,1)+' ÷ '+q(243.04+d.t,2)+' = '+q(g,4)+'، بعدين 243.04 × '+q(g,4)+' ÷ (17.625 − '+q(g,4)+') = '+q(td,1)+' °م.');
    var rows=[30,40,50,60,70,80,90].map(function(r){
      var x=dewPointC(d.t,r);
      var mark=Math.abs(r-d.rh)<5?' style="font-weight:bold"':'';
      return '<tr'+mark+'><td class="n">'+q(r,0)+'%</td><td class="n">'+q(x,1)+'</td><td>'+(L()==='ar'?dewBand(x).ar:dewBand(x).en)+'</td></tr>';
    }).join('');
    wrapD.innerHTML='<table class="tbl"><thead><tr><th>'+T('Humidity at '+fmt(d.t,1)+' °C','الرطوبة عند '+fmt(d.t,1)+' °م')+'</th><th>'+T('Dew point (°C)','نقطة الندى (°م)')+'</th><th>'+T('Feel','الإحساس')+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="note">'+T('At a fixed temperature, humidity and dew point move together. Across a day they do not: the dew point stays put while relative humidity falls through the afternoon, which is why the dew point is the honest number.','على درجة حرارة ثابتة، الرطوبة ونقطة الندى بيتحركوا مع بعض. على مدار يوم مش كده: نقطة الندى بتفضل زي ما هي والرطوبة النسبية بتنزل بعد الضهر، وعشان كده نقطة الندى هي الرقم الصادق.')+'</p>';
  }

  function render(){
    if(state.tab==='heat') renderHeat();
    if(state.tab==='cold') renderCold();
    if(state.tab==='dew') renderDew();
  }
  function show(tab){
    state.tab=tab;
    ['heat','cold','dew'].forEach(function(k){ document.getElementById('pane-'+k).hidden=(k!==tab); });
    Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
      b.setAttribute('aria-pressed', b.getAttribute('data-tab')===tab?'true':'false');
    });
    render();
  }
  Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
    b.addEventListener('click',function(){ show(b.getAttribute('data-tab')); });
  });
  [tempEl,rhEl,windEl].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',function(){ render(); });

  var p=new URLSearchParams(location.search);
  var tv=p.get('t'); if(tv!==null&&isFinite(parseFloat(tv))) tempEl.value=tv;
  var rv=p.get('rh'); if(rv!==null&&isFinite(parseFloat(rv))) rhEl.value=rv;
  var wv=p.get('w'); if(wv!==null&&isFinite(parseFloat(wv))) windEl.value=wv;
  var tab=p.get('tab'); show(tab==='cold'||tab==='dew'?tab:'heat');
})();
