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
  function ltU(v,d){ return uv(v, L()==='ar'?'لتر':'L', d==null?2:d); }
  function mlU(v,d){ return uv(v, L()==='ar'?'مل':'ml', d==null?1:d); }
  function m2U(v,d){ return uv(v, L()==='ar'?'م²':'m²', d==null?0:d); }
  function hrsU(v,d){ return uv(v, L()==='ar'?'ساعة':'hours', d==null?2:d); }
  function pc(v,d){ return ISOc+fmt(v,d==null?2:d)+'%'+ISOE; }

  /*MATH-START*/
  function waterFor(area, per100){ return area/100*per100; }
  function dosePct(doseMl, litres){ return litres>0 ? doseMl/(litres*1000)*100 : 0; }
  function mlPerTank(tank, doseMl){ return tank*doseMl/100; }
  function concentrateTotal(water, doseMl){ return water*doseMl/100; }
  function tankLoads(water, tank){ return tank>0 ? Math.ceil(water/tank) : 0; }
  function tankArea(tank, per100){ return per100>0 ? tank/per100*100 : 0; }
  function costTotal(concMl, priceL, hours, rate){ return concMl/1000*priceL + hours*rate; }
  /*MATH-END*/

  var elTank=document.getElementById('tank'), elDose=document.getElementById('dose'), elArea=document.getElementById('area');
  var elVol=document.getElementById('vol'), elPrice=document.getElementById('price'), elHours=document.getElementById('hours'), elRate=document.getElementById('rate');
  var outX=document.getElementById('out-mix'), noteX=document.getElementById('note-mix'), wrapX=document.getElementById('wrap-mix');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var outA=document.getElementById('out-area'), noteA=document.getElementById('note-area'), wrapA=document.getElementById('wrap-area');
  var state={tab:'mix'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      tank:n(elTank,20,1,1000), dose:n(elDose,200,1,5000), area:n(elArea,1000,10,1000000),
      vol:n(elVol,5,0.5,200), price:n(elPrice,400,1,5000), hours:n(elHours,2,0,200), rate:n(elRate,40,0,1000)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderMix(s){
    var water=waterFor(s.area,s.vol), loads=tankLoads(water,s.tank), perTank=mlPerTank(s.tank,s.dose);
    var conc=concentrateTotal(water,s.dose), pct=dosePct(s.dose,100);
    outX.innerHTML = verdict('v-ok', T('The mix','الخلطة'),
        T('Your '+m2U(s.area)+' takes '+ltU(water)+' of water, which is '+q(water/s.tank,2)+' tanks of '+ltU(s.tank)+', and '+mlU(conc,0)+' of concentrate in all.',
          'أرضك '+m2U(s.area)+' عايزة '+ltU(water)+' ماية، يعني '+q(water/s.tank,2)+' تانك '+ltU(s.tank)+'، و'+mlU(conc,0)+' مركز في الإجمالي.'),
        T('Each full tank takes '+mlU(perTank,1)+', because the label dose of '+mlU(s.dose,0)+' per 100 litres is '+pc(pct,2)+' of the water. You will fill '+q(loads,0)+' times and the last one is part full: mix it to the water you actually put in, not to the number of fills.',
          'كل تانك مليان بياخد '+mlU(perTank,1)+'، لأن جرعة اللافتة '+mlU(s.dose,0)+' لكل 100 لتر يعني '+pc(pct,2)+' من الماية. وهتعبي '+q(loads,0)+' مرات والأخيرة ناقصة: اخلط على الماية اللي بتحطها فعلاً، مش على عدد المرات.'))
      + kpis([
        [T('Water','الماية'), ltU(water), m2U(s.area)+T(' at '+ltU(s.vol)+' a 100 m²',' على '+ltU(s.vol)+' لكل 100 م²')],
        [T('Tanks','التانكات'), q(water/s.tank,2), ltU(s.tank)+T(' a tank',' للتانك')],
        [T('A full tank','التانك المليان'), mlU(perTank,1), pc(pct,2)+T(' of the water',' من الماية')],
        [T('Concentrate','المركز'), mlU(conc,0), q(loads,0)+T(' fills',' عبّات')]
      ]);
    noteX.textContent = T('With your numbers: '+q(s.area,0)+' m² ÷ 100 × '+q(s.vol,1)+' L = '+q(water,2)+' L of water. ÷ '+q(s.tank,1)+' = '+q(water/s.tank,2)+' tanks. Each tank: '+q(s.tank,1)+' L × '+q(s.dose,0)+' ÷ 100 = '+q(perTank,1)+' ml. The whole job: '+q(water,2)+' L × '+q(s.dose,0)+' ÷ 100 = '+q(conc,1)+' ml.',
      'بأرقامك: '+q(s.area,0)+' م² ÷ 100 × '+q(s.vol,1)+' لتر = '+q(water,2)+' لتر ماية. ÷ '+q(s.tank,1)+' = '+q(water/s.tank,2)+' تانك. وكل تانك: '+q(s.tank,1)+' لتر × '+q(s.dose,0)+' ÷ 100 = '+q(perTank,1)+' مل. والشغل كله: '+q(water,2)+' لتر × '+q(s.dose,0)+' ÷ 100 = '+q(conc,1)+' مل.');
    wrapX.innerHTML = table([T('What','إيه'),T('Value','القيمة')],[
      [{t:T('Area','المساحة'),hl:true},{t:m2U(s.area),n:1}],
      [{t:T('Spray volume','حجم الرش')},{t:ltU(s.vol)+T(' a 100 m²',' لكل 100 م²'),n:1}],
      [{t:T('Water','الماية')},{t:ltU(water),n:1}],
      [{t:T('Label dose','جرعة اللافتة')},{t:mlU(s.dose)+T(' a 100 L',' لكل 100 لتر'),n:1}],
      [{t:T('Dose as a share of the water','الجرعة كنسبة من الماية')},{t:pc(pct,2),n:1}],
      [{t:T('A full tank','التانك المليان')},{t:mlU(perTank,1),n:1}],
      [{t:T('Fills','العبّات')},{t:q(loads,0),n:1}],
      [{t:T('Concentrate in all','المركز كله')},{t:mlU(conc,0),n:1}]
    ]);
  }

  function renderMoney(s){
    var water=waterFor(s.area,s.vol), conc=concentrateTotal(water,s.dose);
    var chem=conc/1000*s.price, lab=s.hours*s.rate, total=chem+lab;
    var per100=total/(s.area/100), perM2=total/s.area, chemShare=total>0?chem/total*100:0;
    outM.innerHTML = verdict('v-ok', T('The money','الفلوس'),
        T('The concentrate costs '+mA(chem)+' and the time '+mA(lab)+', so the job is '+mA(total)+': '+mA(per100)+' for every 100 square metres.',
          'المركز بيتكلف '+mA(chem)+' والوقت '+mA(lab)+'، فالشغل كله '+mA(total)+': '+mA(per100)+' لكل 100 متر مربع.'),
        T('The chemical is only '+pc(chemShare,0)+' of what the job costs, so the money is in the hours and the passes, not in the bottle. Doubling the dose does not double the cost, but it does double what stays on the crop and what the pest gets used to.',
          'الكيماوي '+pc(chemShare,0)+' بس من تكلفة الشغل، فالفلوس في الساعات والمرات مش في الزجاجة. ومضاعفة الجرعة مش بتضاعف التكلفة، بس بتضاعف اللي بيفضل على المحصول واللي الحشرة بتتعود عليه.'))
      + kpis([
        [T('Concentrate','المركز'), mA(chem), mlU(conc,0)+T(' at '+mA(s.price)+' a litre',' على '+mA(s.price)+' للتر')],
        [T('Your time','وقتك'), mA(lab), hrsU(s.hours)+T(' at '+mA(s.rate),' على '+mA(s.rate))],
        [T('The job','الشغل كله'), mA(total), m2U(s.area)+T(' covered',' اتغطت')],
        [T('Every 100 m²','كل 100 م²'), mA(per100), mA(perM2)+T(' a square metre',' للمتر المربع')]
      ]);
    noteM.textContent = T('With your numbers: '+q(conc,1)+' ml ÷ 1000 × '+mA(s.price)+' = '+mA(chem)+'. Time '+q(s.hours,1)+' × '+mA(s.rate)+' = '+mA(lab)+'. Total '+mA(total)+' ÷ '+q(s.area/100,1)+' hundreds of square metres = '+mA(per100)+' each.',
      'بأرقامك: '+q(conc,1)+' مل ÷ 1000 × '+mA(s.price)+' = '+mA(chem)+'. والوقت '+q(s.hours,1)+' × '+mA(s.rate)+' = '+mA(lab)+'. الإجمالي '+mA(total)+' ÷ '+q(s.area/100,1)+' مية متر مربع = '+mA(per100)+' لكل واحدة.');
    wrapM.innerHTML = table([T('What','إيه'),T('Value','القيمة')],[
      [{t:T('Concentrate','المركز'),hl:true},{t:mlU(conc,0),n:1}],
      [{t:T('Concentrate in money','المركز بالفلوس')},{t:mA(chem),n:1}],
      [{t:T('Your time','وقتك')},{t:mA(lab),n:1}],
      [{t:T('The job','الشغل كله')},{t:mA(total),n:1}],
      [{t:T('Every 100 m²','كل 100 م²')},{t:mA(per100),n:1}],
      [{t:T('A square metre','المتر المربع')},{t:mA(perM2),n:1}]
    ]);
  }

  function renderArea(s){
    var one=tankArea(s.tank,s.vol), water=waterFor(s.area,s.vol);
    var loads=tankLoads(water,s.tank), conc=concentrateTotal(water,s.dose);
    outA.innerHTML = verdict('v-ok', T('The area','المساحة'),
        T('One full tank of '+ltU(s.tank)+' covers '+m2U(one)+' at '+ltU(s.vol)+' a 100 square metres.',
          'تانك مليان '+ltU(s.tank)+' بيغطي '+m2U(one)+' على '+ltU(s.vol)+' لكل 100 متر مربع.'),
        T('Your '+m2U(s.area)+' is '+q(s.area/one,2)+' tanks of work, which is why you fill '+q(loads,0)+' times: the tank is fixed and the plot is not. If the plot is long and narrow you will walk further and spray more than the book figure, so treat the volume as a floor.',
          'أرضك '+m2U(s.area)+' يعني '+q(s.area/one,2)+' تانك شغل، وعشان كده هتعبي '+q(loads,0)+' مرات: التانك ثابت والأرض لأ. ولو الأرض طويلة ورفيعة هتمشي أكتر وترش أكتر من رقم الكتاب، فخد الحجم كحد أدنى.'))
      + kpis([
        [T('One tank','التانك الواحد'), m2U(one), ltU(s.tank)+T(' at '+ltU(s.vol),' على '+ltU(s.vol))],
        [T('Your plot','أرضك'), q(s.area/one,2), T('tanks of work','تانك شغل')],
        [T('Fills','العبّات'), q(loads,0), ltU(s.tank)+T(' each',' لكل واحدة')],
        [T('Concentrate','المركز'), mlU(conc,0), T('for the whole plot','للأرض كلها')]
      ]);
    noteA.textContent = T('With your numbers: '+q(s.tank,1)+' L ÷ '+q(s.vol,1)+' L a 100 m² × 100 = '+q(one,0)+' m² a tank. '+q(s.area,0)+' ÷ '+q(one,0)+' = '+q(s.area/one,2)+' tanks, so '+q(loads,0)+' fills. Water '+q(water,2)+' L and concentrate '+q(conc,1)+' ml for the plot.',
      'بأرقامك: '+q(s.tank,1)+' لتر ÷ '+q(s.vol,1)+' لتر لكل 100 م² × 100 = '+q(one,0)+' م² للتانك. و'+q(s.area,0)+' ÷ '+q(one,0)+' = '+q(s.area/one,2)+' تانك، يعني '+q(loads,0)+' عبّة. والماية '+q(water,2)+' لتر والمركز '+q(conc,1)+' مل للأرض.');
    var tanks=[5,10,16,20,25], rows=[];
    tanks.forEach(function(t){
      var a=tankArea(t,s.vol), c=t*s.dose/100;
      rows.push([{t:ltU(t,0),hl:Math.abs(t-s.tank)<0.01},{t:m2U(a),n:1},{t:mlU(c,1),n:1},{t:mA(c/1000*s.price),n:1}]);
    });
    wrapA.innerHTML = table([T('Tank','التانك'),T('Covers','بيغطي'),T('Concentrate a tank','المركز للتانك'),T('Chemical a tank','الكيماوي للتانك')],rows);
  }

  function render(){
    var s=read();
    renderMix(s); renderMoney(s); renderArea(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['mix','money','area'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elTank,elDose,elArea,elVol,elPrice,elHours,elRate].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['mix','money','area'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
