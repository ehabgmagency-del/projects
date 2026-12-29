(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var CUR_EN='EGP', CUR_AR='جنيه';
  var RSI=0.13, RSE=0.04, K_BRICK=0.6, T_PLASTER=0.02, K_PLASTER=0.5, K_INS=0.04, DAYS=30;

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
  function watts(v,d){ return uv(v, L()==='ar'?'وات':'W', d==null?0:d); }
  function kwh(v,d){ return uv(v, L()==='ar'?'كيلوواط ساعة':'kWh', d==null?0:d); }
  function cmu(v,d){ return uv(v, L()==='ar'?'سم':'cm', d==null?0:d); }
  function area(v,d){ return uv(v, L()==='ar'?'م²':'m²', d==null?1:d); }
  function monthsU(v,d){ return uv(v, L()==='ar'?'شهر':'months', d==null?1:d); }
  function uVal(v,d){ return uv(v, L()==='ar'?'واط/م²·كلفن':'W/m²K', d==null?2:d); }

  /*MATH-START*/
  function rTotal(brickCm, insCm){
    return RSI + RSE + (brickCm/100)/K_BRICK + T_PLASTER/K_PLASTER + (insCm/100)/K_INS;
  }
  function uValue(brickCm, insCm){ return 1/rTotal(brickCm, insCm); }
  function heatW(areaM2, dT, brickCm, insCm){ return uValue(brickCm,insCm)*areaM2*dT; }
  function thermalKwhMonth(areaM2, dT, hours, brickCm, insCm){ return heatW(areaM2,dT,brickCm,insCm)*hours*DAYS/1000; }
  function elecKwhMonth(areaM2, dT, hours, cop, brickCm, insCm){
    return cop>0 ? thermalKwhMonth(areaM2,dT,hours,brickCm,insCm)/cop : 0;
  }
  function billMonth(areaM2, dT, hours, cop, price, brickCm, insCm){
    return elecKwhMonth(areaM2,dT,hours,cop,brickCm,insCm)*price;
  }
  function insCost(areaM2, priceM2, insCm){ return areaM2*priceM2*(insCm/5); }
  function paybackMonths(areaM2, dT, hours, cop, price, brickCm, insCm, priceM2){
    var save = billMonth(areaM2,dT,hours,cop,price,brickCm,0) - billMonth(areaM2,dT,hours,cop,price,brickCm,insCm);
    var cost = insCost(areaM2, priceM2, insCm);
    return save>0 ? cost/save : Infinity;
  }
  /*MATH-END*/

  var elA=document.getElementById('area'), elDT=document.getElementById('dt'), elBrick=document.getElementById('brick');
  var elIns=document.getElementById('ins'), elHours=document.getElementById('hours'), elCop=document.getElementById('cop');
  var elPrice=document.getElementById('price'), elInsPrice=document.getElementById('insprice');
  var outW=document.getElementById('out-wall'), noteW=document.getElementById('note-wall'), wrapW=document.getElementById('wrap-wall');
  var outI=document.getElementById('out-ins'), noteI=document.getElementById('note-ins'), wrapI=document.getElementById('wrap-ins');
  var outT=document.getElementById('out-table'), noteT=document.getElementById('note-table'), wrapT=document.getElementById('wrap-table');
  var state={tab:'wall'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      area:n(elA,40,5,1000), dt:n(elDT,14,1,30), brick:n(elBrick,25,10,50),
      ins:n(elIns,5,0,15), hours:n(elHours,24,1,24), cop:n(elCop,3,1,6),
      price:n(elPrice,1.75,0.2,20), insprice:n(elInsPrice,120,10,2000)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderWall(s){
    var R=rTotal(s.brick,s.ins), U=uValue(s.brick,s.ins), W=heatW(s.area,s.dt,s.brick,s.ins);
    var th=thermalKwhMonth(s.area,s.dt,s.hours,s.brick,s.ins), el=elecKwhMonth(s.area,s.dt,s.hours,s.cop,s.brick,s.ins);
    var bill=billMonth(s.area,s.dt,s.hours,s.cop,s.price,s.brick,s.ins);
    outW.innerHTML = verdict(U>1?'v-warn':'v-ok', T('The wall','الحيطة'),
        T('This wall lets '+watts(W)+' through at '+q(s.dt,0)+' degrees of difference, which is '+kwh(el)+' of electricity a month.',
          'الحيطة دي بتسمح بمرور '+watts(W)+' على فرق '+q(s.dt,0)+' درجة، يعني '+kwh(el)+' كهربا في الشهر.'),
        T('Its U-value is '+uVal(U)+', so every square metre carries '+watts(U*s.dt)+' at this difference, and the month costs '+money(bill,1)+'.','الـ U بتاعها '+uVal(U)+'، يعني كل متر مربع بيشيل '+watts(U*s.dt)+' على الفرق ده، والشهر بيتكلف '+money(bill,1)+'.'))
      + kpis([
        [T('Resistance','المقاومة'), uv(R, L()==='ar'?'م²·كلفن/واط':'m²K/W', 2), T('the whole build-up','كل طبقات الحيطة')],
        [T('U-value','قيمة U'), uVal(U), T('lower is better','الأقل أحسن')],
        [T('Heat through','الحرارة الداخلة'), watts(W), T('at '+q(s.dt,0)+' degrees','على '+q(s.dt,0)+' درجة')],
        [T('The bill a month','الفاتورة في الشهر'), money(bill,1), kwh(el)+T(' of electricity','كهربا')]
      ]);
    noteW.textContent = T('With your numbers: 0.13 outside + 0.04 inside + '+q((s.brick/100)/K_BRICK,3)+' of brick + '+q(T_PLASTER/K_PLASTER,2)+' of plaster + '+q((s.ins/100)/K_INS,3)+' of insulation = '+uv(R,'m²K/W',2)+'. U = 1 ÷ '+q(R,3)+' = '+uVal(U)+'. '+q(U,2)+' × '+q(s.area,0)+' m² × '+q(s.dt,0)+' = '+watts(W)+', × '+q(s.hours,0)+' h × 30 = '+kwh(th)+' of heat, ÷ '+q(s.cop,1)+' for the unit = '+kwh(el)+', × '+money(s.price,2)+' = '+money(bill,1)+'.',
      'بأرقامك: 0.13 بره + 0.04 جوه + '+q((s.brick/100)/K_BRICK,3)+' طوب + '+q(T_PLASTER/K_PLASTER,2)+' محارة + '+q((s.ins/100)/K_INS,3)+' عزل = '+uv(R,'m²K/W',2)+'. وU = 1 ÷ '+q(R,3)+' = '+uVal(U)+'. و'+q(U,2)+' × '+q(s.area,0)+' م² × '+q(s.dt,0)+' = '+watts(W)+'، × '+q(s.hours,0)+' ساعة × 30 = '+kwh(th)+' حرارة، ÷ '+q(s.cop,1)+' للجهاز = '+kwh(el)+'، × '+money(s.price,2)+' = '+money(bill,1)+'.');
    wrapW.innerHTML = table([T('Layer','الطبقة'),T('Resistance','المقاومة'),T('Share','النصيب')],[
      [{t:T('Outside air film','غشاء الهوا بره')},{t:uv(RSI,'m²K/W',2),n:1},{t:q(RSI/R*100,0)+'%',n:1}],
      [{t:T('Brick, '+q(s.brick,0)+' cm','طوب '+q(s.brick,0)+' سم')},{t:uv((s.brick/100)/K_BRICK,'m²K/W',2),n:1},{t:q(((s.brick/100)/K_BRICK)/R*100,0)+'%',n:1}],
      [{t:T('Plaster, 2 cm','محارة 2 سم')},{t:uv(T_PLASTER/K_PLASTER,'m²K/W',2),n:1},{t:q((T_PLASTER/K_PLASTER)/R*100,0)+'%',n:1}],
      [{t:T('Insulation, '+q(s.ins,0)+' cm','عزل '+q(s.ins,0)+' سم'),hl:true},{t:uv((s.ins/100)/K_INS,'m²K/W',2),n:1},{t:q(((s.ins/100)/K_INS)/R*100,0)+'%',n:1}],
      [{t:T('Inside air film','غشاء الهوا جوه')},{t:uv(RSE,'m²K/W',2),n:1},{t:q(RSE/R*100,0)+'%',n:1}],
      [{t:T('Total','الإجمالي')},{t:uv(R,'m²K/W',2),n:1},{t:'100%',n:1}]
    ]);
  }

  function renderIns(s){
    var bare=billMonth(s.area,s.dt,s.hours,s.cop,s.price,s.brick,0);
    var now=billMonth(s.area,s.dt,s.hours,s.cop,s.price,s.brick,s.ins);
    var save=bare-now, cost=insCost(s.area,s.insprice,s.ins);
    var pb=paybackMonths(s.area,s.dt,s.hours,s.cop,s.price,s.brick,s.ins,s.insprice);
    var U0=uValue(s.brick,0), U1=uValue(s.brick,s.ins);
    outI.innerHTML = verdict(save>0?'v-ok':'v-warn', T('Adding it','لو زوّدت عزل'),
        s.ins>0
          ? T(q(s.ins,0)+' cm takes the wall from '+uVal(U0)+' to '+uVal(U1)+' and the bill from '+money(bare,1)+' to '+money(now,1)+' a month.',
              q(s.ins,0)+' سم بتنزّل الحيطة من '+uVal(U0)+' لـ '+uVal(U1)+' والفاتورة من '+money(bare,1)+' لـ '+money(now,1)+' في الشهر.')
          : T('With no insulation the wall is at '+uVal(U0)+' and the bill is '+money(bare,1)+' a month. Put a thickness in and this tab prices it.','من غير عزل الحيطة على '+uVal(U0)+' والفاتورة '+money(bare,1)+' في الشهر. حطّ سماكة والتاب دي هتحسبها.'),
        save>0
          ? T('It saves '+money(save,1)+' a month, the insulation costs '+money(cost,1)+', so it pays back in '+monthsU(pb)+'.','بتوفر '+money(save,1)+' في الشهر، والعزل بيتكلف '+money(cost,1)+'، يعني بيرجّع تمنه في '+monthsU(pb)+'.')
          : T('Add a thickness to see the saving and the payback.','حطّ سماكة عشان تشوف التوفير والاسترداد.'))
      + kpis([
        [T('Without insulation','من غير عزل'), money(bare,1), uVal(U0)],
        [T('With it','بالعزل'), money(now,1), uVal(U1)],
        [T('Saved a month','التوفير في الشهر'), money(save,1), T('on the same wall','على نفس الحيطة')],
        [T('Pays back in','بيرجّع تمنه في'), isFinite(pb)?monthsU(pb):'—', T('at '+money(cost,0)+' of insulation','على '+money(cost,0)+' عزل')]
      ]);
    noteI.textContent = T('With your numbers: the bare wall costs '+money(bare,1)+' a month and the insulated one '+money(now,1)+', so '+money(save,1)+' saved. '+area(s.area)+' × '+money(s.insprice,0)+' × '+q(s.ins/5,2)+' = '+money(cost,1)+' of insulation, ÷ '+money(save,1)+' = '+(isFinite(pb)?monthsU(pb):'—')+'.',
      'بأرقامك: الحيطة من غير عزل بتتكلف '+money(bare,1)+' في الشهر وبالعزل '+money(now,1)+'، يعني توفير '+money(save,1)+'. و'+area(s.area)+' × '+money(s.insprice,0)+' × '+q(s.ins/5,2)+' = '+money(cost,1)+' عزل، ÷ '+money(save,1)+' = '+(isFinite(pb)?monthsU(pb):'—')+'.');
    wrapI.innerHTML = table([T('What','إيه'),T('Without','من غير'),T('With','بالعزل')],[
      [{t:T('U-value','قيمة U'),hl:true},{t:uVal(U0),n:1},{t:uVal(U1),n:1}],
      [{t:T('Heat through','الحرارة الداخلة')},{t:watts(heatW(s.area,s.dt,s.brick,0)),n:1},{t:watts(heatW(s.area,s.dt,s.brick,s.ins)),n:1}],
      [{t:T('Electricity a month','الكهربا في الشهر')},{t:kwh(elecKwhMonth(s.area,s.dt,s.hours,s.cop,s.brick,0)),n:1},{t:kwh(elecKwhMonth(s.area,s.dt,s.hours,s.cop,s.brick,s.ins)),n:1}],
      [{t:T('The bill a month','الفاتورة في الشهر')},{t:money(bare,1),n:1},{t:money(now,1),n:1}],
      [{t:T('The bill a year','الفاتورة في السنة')},{t:money(bare*12,0),n:1},{t:money(now*12,0),n:1}]
    ]);
  }

  function renderTable(s){
    var list=[0,2,4,6,8,10]; if(list.indexOf(s.ins)<0) list.push(s.ins); list.sort(function(x,y){return x-y;});
    var rows=[], best=null, bestPb=Infinity;
    list.forEach(function(t){
      var U=uValue(s.brick,t), bill=billMonth(s.area,s.dt,s.hours,s.cop,s.price,s.brick,t);
      var save=billMonth(s.area,s.dt,s.hours,s.cop,s.price,s.brick,0)-bill;
      var cost=insCost(s.area,s.insprice,t), pb=t>0?paybackMonths(s.area,s.dt,s.hours,s.cop,s.price,s.brick,t,s.insprice):Infinity;
      if(t>0&&pb<bestPb){ bestPb=pb; best=t; }
      var isCur=Math.abs(t-s.ins)<0.001;
      rows.push([{t:t===0?T('none','من غير'):cmu(t),hl:isCur},{t:uVal(U),n:1},{t:money(bill,1),n:1},{t:t===0?'—':money(save,1),n:1},{t:t===0?'—':(isFinite(pb)?monthsU(pb):'—'),n:1}]);
    });
    outT.innerHTML = verdict('v-ok', T('The thickness','السماكة'),
        T('Every two centimetres of this insulation adds half a square metre kelvin a watt to the wall, so the first ones do the most work.',
          'كل 2 سم من العزل ده بيزوّدوا نص متر مربع كلفن لكل واط على الحيطة، فأول سنتيمترات هي اللي بتعمل أغلب الشغل.'),
        T('At these prices the fastest payback is '+cmu(best)+', in '+monthsU(bestPb)+'.','بالأسعار دي أسرع استرداد عند '+cmu(best)+'، في '+monthsU(bestPb)+'.'))
      + kpis([
        [T('Bare wall','من غير عزل'), money(billMonth(s.area,s.dt,s.hours,s.cop,s.price,s.brick,0),1), uVal(uValue(s.brick,0))],
        [T('At 5 cm','على 5 سم'), money(billMonth(s.area,s.dt,s.hours,s.cop,s.price,s.brick,5),1), uVal(uValue(s.brick,5))],
        [T('At 10 cm','على 10 سم'), money(billMonth(s.area,s.dt,s.hours,s.cop,s.price,s.brick,10),1), uVal(uValue(s.brick,10))],
        [T('Best payback','أسرع استرداد'), cmu(best), monthsU(bestPb)]
      ]);
    noteT.textContent = T('With your numbers: resistance is 0.17 + brick + 0.04 + thickness ÷ 0.04, so each centimetre of insulation adds 0.25 to the resistance, and U is 1 over that. The bill is U × '+q(s.area,0)+' m² × '+q(s.dt,0)+' × '+q(s.hours,0)+' h × 30 ÷ '+q(s.cop,1)+' ÷ 1000 × '+money(s.price,2)+'.',
      'بأرقامك: المقاومة = 0.17 + الطوب + 0.04 + السماكة ÷ 0.04، فكل سنتيمتر عزل بيزوّد 0.25 على المقاومة، وU = 1 ÷ كده. والفاتورة = U × '+q(s.area,0)+' م² × '+q(s.dt,0)+' × '+q(s.hours,0)+' ساعة × 30 ÷ '+q(s.cop,1)+' ÷ 1000 × '+money(s.price,2)+'.');
    wrapT.innerHTML = table([T('Insulation','العزل'),T('U-value','قيمة U'),T('The bill a month','الفاتورة في الشهر'),T('Saved a month','التوفير في الشهر'),T('Pays back in','بيرجّع تمنه في')],rows);
  }

  function render(){
    var s=read();
    renderWall(s); renderIns(s); renderTable(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['wall','ins','table'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elA,elDT,elBrick,elIns,elHours,elCop,elPrice,elInsPrice].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['wall','ins','table'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
