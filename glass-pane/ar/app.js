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
  function mmU(v,d){ return uv(v, L()==='ar'?'مم':'mm', d==null?0:d); }
  function m2U(v,d){ return uv(v, L()==='ar'?'م²':'m²', d==null?2:d); }
  function pc(v,d){ return ISOc+fmt(v,d==null?2:d)+'%'+ISOE; }
  function sz(w,h){ return ISOc+fmt(w,0)+' × '+fmt(h,0)+' mm'+ISOE; }
  function paneU(v,d){ var one=Math.abs(v-1)<1e-9; return uv(v, L()==='ar'?(one?'لوح':'ألواح'):(one?'pane':'panes'), d==null?0:d); }
  function sheetU(v,d){ var one=Math.abs(v-1)<1e-9; return uv(v, L()==='ar'?(one?'فرخ':'أفرخ'):(one?'sheet':'sheets'), d==null?0:d); }

  /*MATH-START*/
  function weightPane(pw, ph, t){ return pw*ph*t/1000000*2.5; }
  function areaPane(pw, ph){ return pw*ph/1000000; }
  function fitCount(w, h, sw, sh){ return Math.floor(sw/w)*Math.floor(sh/h); }
  function perSheet(pw, ph, sw, sh){ return Math.max(fitCount(pw,ph,sw,sh), fitCount(ph,pw,sw,sh)); }
  function sheetsFor(panes, per, waste){ return per>0 ? Math.ceil(panes/per*(1+waste/100)) : 0; }
  /*MATH-END*/

  var elPw=document.getElementById('pw'), elPh=document.getElementById('ph'), elThick=document.getElementById('thick');
  var elPanes=document.getElementById('panes'), elSw=document.getElementById('sw'), elSh=document.getElementById('sh');
  var elPrice=document.getElementById('price'), elWaste=document.getElementById('waste');
  var outP=document.getElementById('out-pane'), noteP=document.getElementById('note-pane'), wrapP=document.getElementById('wrap-pane');
  var outC=document.getElementById('out-cut'), noteC=document.getElementById('note-cut'), wrapC=document.getElementById('wrap-cut');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var state={tab:'pane'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      pw:n(elPw,1000,50,6000), ph:n(elPh,500,50,6000), thick:n(elThick,10,2,25),
      panes:n(elPanes,6,1,500), sw:n(elSw,3210,300,9000), sh:n(elSh,2250,300,9000),
      price:n(elPrice,900,1,20000), waste:n(elWaste,10,0,50)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var area=areaPane(s.pw,s.ph), w1=weightPane(s.pw,s.ph,s.thick);
    var per=perSheet(s.pw,s.ph,s.sw,s.sh), sheets=sheetsFor(s.panes,per,s.waste);
    var sheetArea=s.sw*s.sh/1000000, sheetCost=sheets*sheetArea*s.price;
    var used=s.panes*area;
    return {area:area, w1:w1, total:s.panes*w1, per:per, sheets:sheets, sheetArea:sheetArea, sheetCost:sheetCost,
      used:used, bought:sheets*sheetArea, perPane:s.panes>0?sheetCost/s.panes:0, perM2Used:used>0?sheetCost/used:0,
      usePct:(sheets*sheetArea)>0?used/(sheets*sheetArea)*100:0};
  }

  function renderPane(s){
    var c=calc(s);
    outP.innerHTML = verdict('v-ok', T('The pane','اللوح'),
        T('A '+sz(s.pw,s.ph)+' pane at '+mmU(s.thick,0)+' is '+m2U(c.area,2)+' and weighs '+kgU(c.w1,2)+'. '+paneU(s.panes,0)+' is '+m2U(c.used,2)+' and '+kgU(c.total,1)+'.',
          'لوح '+sz(s.pw,s.ph)+' على '+mmU(s.thick,0)+' مساحته '+m2U(c.area,2)+' ووزنه '+kgU(c.w1,2)+'. و'+paneU(s.panes,0)+' يعني '+m2U(c.used,2)+' و'+kgU(c.total,1)+'.'),
        T('The thickness is the whole weight: the same pane at 6 mm is 7.5 kg and at 15 mm it is 18.75, with nothing else changed. '+kgU(c.total,1)+' is not a one person lift, and the frame, the hinges and the fixings have to be told about it before the glass is ordered.',
          'التخانة هي الوزن كله: نفس اللوح على 6 مم يبقى 7.5 كجم وعلى 15 مم يبقى 18.75، ومفيش حاجة تانية اتغيرت. و'+kgU(c.total,1)+' مش شيلة واحد، والإطار والمفصلات والتثبيت لازم يبقوا عارفين قبل ما الزجاج يتطلب.'))
      + kpis([
        [T('A pane','اللوح'), kgU(c.w1,2), m2U(c.area,2)],
        [T('All the panes','كل الألواح'), kgU(c.total,1), paneU(s.panes,0)],
        [T('A m² at this thickness','المتر على التخانة دي'), kgU(s.thick*2.5,1), mmU(s.thick,0)+T(' thick',' تخانة')],
        [T('Area to order','المساحة المطلوبة'), m2U(c.used,2), T('before the cutting','قبل القص')]
      ]);
    noteP.textContent = T('With your numbers: '+q(s.pw,0)+' × '+q(s.ph,0)+' mm = '+q(c.area,3)+' m². Weight '+q(c.area,3)+' × '+q(s.thick,0)+' mm × 2.5 = '+q(c.w1,2)+' kg a pane, × '+q(s.panes,0)+' = '+q(c.total,2)+' kg.',
      'بأرقامك: '+q(s.pw,0)+' × '+q(s.ph,0)+' مم = '+q(c.area,3)+' م². والوزن '+q(c.area,3)+' × '+q(s.thick,0)+' مم × 2.5 = '+q(c.w1,2)+' كجم للوح، × '+q(s.panes,0)+' = '+q(c.total,2)+' كجم.');
    var rows=[
      [{t:T('Pane','اللوح'),hl:true},{t:sz(s.pw,s.ph),n:1}],
      [{t:T('Thickness','التخانة')},{t:mmU(s.thick,0),n:1}],
      [{t:T('Area a pane','مساحة اللوح')},{t:m2U(c.area,2),n:1}],
      [{t:T('A m² at this thickness','المتر على التخانة دي')},{t:kgU(s.thick*2.5,1),n:1}],
      [{t:T('A pane','اللوح')},{t:kgU(c.w1,2),n:1}],
      [{t:T('Panes','الألواح')},{t:paneU(s.panes,0),n:1}],
      [{t:T('The glass','الزجاج')},{t:m2U(c.used,2),n:1}],
      [{t:T('The weight','الوزن')},{t:kgU(c.total,1),n:1}]
    ];
    var ths=[4,6,8,10,12,15], tr=[];
    ths.forEach(function(t){
      tr.push([{t:mmU(t,0),hl:Math.abs(t-s.thick)<0.01},{t:kgU(t*2.5,1),n:1},{t:kgU(weightPane(s.pw,s.ph,t),2),n:1},{t:kgU(weightPane(s.pw,s.ph,t)*s.panes,1),n:1}]);
    });
    wrapP.innerHTML = table([T('What','إيه'),T('Value','القيمة')],rows)
      + '<div style="margin-top:26px"></div>'
      + table([T('Thickness','التخانة'),T('A m²','المتر'),T('A pane','اللوح'),T('All of them','كلهم')],tr);
  }

  function renderCut(s){
    var c=calc(s);
    var a1=fitCount(s.pw,s.ph,s.sw,s.sh), a2=fitCount(s.ph,s.pw,s.sw,s.sh);
    outC.innerHTML = verdict('v-ok', T('The cutting','القص'),
        T('A '+sz(s.sw,s.sh)+' sheet takes '+paneU(c.per,0)+' of these: '+q(Math.floor(s.sw/s.pw),0)+' across by '+q(Math.floor(s.sh/s.ph),0)+' up, and '+q(Math.floor(s.sw/s.ph),0)+' by '+q(Math.floor(s.sh/s.pw),0)+' turned. Your '+paneU(s.panes,0)+' take '+sheetU(c.sheets,0)+' with '+pc(s.waste,0)+' waste.',
          'فرخ '+sz(s.sw,s.sh)+' بياخد '+paneU(c.per,0)+' من دول: '+q(Math.floor(s.sw/s.pw),0)+' في العرض و'+q(Math.floor(s.sh/s.ph),0)+' في الطول، و'+q(Math.floor(s.sw/s.ph),0)+' في '+q(Math.floor(s.sh/s.pw),0)+' ملفوف. و'+paneU(s.panes,0)+' بتاخد '+sheetU(c.sheets,0)+' على '+pc(s.waste,0)+' هالك.'),
        T('The count is whole panes only, so it is the sheet edge divided by the pane edge and rounded down each way. When the two directions give different numbers the bigger one is the cut to use, and it is worth checking on every job: the same glass can be 20 per cent more panes one way round.',
          'العدد ألواح كاملة بس، يعني حرف الفرخ ÷ حرف اللوح ومقرّب لتحت في كل اتجاه. ولما الاتجاهين يدّوكا رقمين مختلفين الأكبر هو القص اللي تستخدمه، ويستاهل تشوفه في كل شغل: نفس الزجاج ممكن يطلع 20% ألواح أكتر في اتجاه.'))
      + kpis([
        [T('Panes a sheet','ألواح في الفرخ'), paneU(c.per,0), T('whole panes only','ألواح كاملة بس')],
        [T('Sheets to buy','أفرخ تشتريها'), sheetU(c.sheets,0), pc(s.waste,0)+T(' waste',' هالك')],
        [T('Glass you use','الزجاج اللي بتستخدمه'), m2U(c.used,2), T('of '+m2U(c.bought,2)+' bought','من '+m2U(c.bought,2)+' مشتراة')],
        [T('Used','المستخدم'), pc(c.usePct,0), T('the rest is offcut','الباقي هوالك')]
      ]);
    noteC.textContent = T('With your numbers: as drawn '+q(s.sw,0)+' ÷ '+q(s.pw,0)+' = '+q(Math.floor(s.sw/s.pw),0)+' and '+q(s.sh,0)+' ÷ '+q(s.ph,0)+' = '+q(Math.floor(s.sh/s.ph),0)+', so '+q(a1,0)+' panes. Turned '+q(s.sw,0)+' ÷ '+q(s.ph,0)+' = '+q(Math.floor(s.sw/s.ph),0)+' and '+q(s.sh,0)+' ÷ '+q(s.pw,0)+' = '+q(Math.floor(s.sh/s.pw),0)+', so '+q(a2,0)+'. Best '+q(c.per,0)+' a sheet, and '+q(s.panes,0)+' ÷ '+q(c.per,0)+' × (1 + '+q(s.waste,0)+' ÷ 100) = '+q(c.sheets,0)+' sheet.',
      'بأرقامك: زي ما هو '+q(s.sw,0)+' ÷ '+q(s.pw,0)+' = '+q(Math.floor(s.sw/s.pw),0)+' و'+q(s.sh,0)+' ÷ '+q(s.ph,0)+' = '+q(Math.floor(s.sh/s.ph),0)+'، يعني '+q(a1,0)+' لوح. وملفوف '+q(s.sw,0)+' ÷ '+q(s.ph,0)+' = '+q(Math.floor(s.sw/s.ph),0)+' و'+q(s.sh,0)+' ÷ '+q(s.pw,0)+' = '+q(Math.floor(s.sh/s.pw),0)+'، يعني '+q(a2,0)+'. والأفضل '+q(c.per,0)+' في الفرخ، و'+q(s.panes,0)+' ÷ '+q(c.per,0)+' × (1 + '+q(s.waste,0)+' ÷ 100) = '+q(c.sheets,0)+' فرخ.');
    var rows=[
      [{t:T('As drawn','زي ما هو'),hl:Math.abs(a1-a2)<0.001},{t:q(Math.floor(s.sw/s.pw),0),n:1},{t:q(Math.floor(s.sh/s.ph),0),n:1},{t:paneU(a1,0),n:1}],
      [{t:T('Turned','ملفوف'),hl:Math.abs(a2-a1)<0.001&&Math.abs(a1-a2)>0.001},{t:q(Math.floor(s.sw/s.ph),0),n:1},{t:q(Math.floor(s.sh/s.pw),0),n:1},{t:paneU(a2,0),n:1}]
    ];
    var brows=[
      [{t:T('Panes needed','ألواح مطلوبة'),hl:true},{t:paneU(s.panes,0),n:1}],
      [{t:T('Panes a sheet','ألواح في الفرخ')},{t:paneU(c.per,0),n:1}],
      [{t:T('Waste','الهالك')},{t:pc(s.waste,0),n:1}],
      [{t:T('Sheets to buy','أفرخ تشتريها')},{t:sheetU(c.sheets,0),n:1}],
      [{t:T('Glass bought','زجاج مشترى')},{t:m2U(c.bought,2),n:1}],
      [{t:T('Glass used','زجاج مستخدم')},{t:m2U(c.used,2),n:1}],
      [{t:T('Offcut','الهوالك')},{t:m2U(c.bought-c.used,2),n:1}]
    ];
    wrapC.innerHTML = table([T('Direction','الاتجاه'),T('Across','في العرض'),T('Up','في الطول'),T('Panes','الألواح')],rows)
      + '<div style="margin-top:26px"></div>'
      + table([T('What','إيه'),T('Value','القيمة')],brows);
  }

  function renderMoney(s){
    var c=calc(s);
    outM.innerHTML = verdict('v-ok', T('The money','الفلوس'),
        T(sheetU(c.sheets,0)+' at '+mA(s.price)+' a m² is '+mA(c.sheetCost)+', which is '+mA(c.perPane)+' a pane and '+mA(c.perM2Used)+' for every square metre you actually use.',
          sheetU(c.sheets,0)+' على '+mA(s.price)+' للمتر يعني '+mA(c.sheetCost)+'، وده '+mA(c.perPane)+' للوح و'+mA(c.perM2Used)+' لكل متر إنت بتستخدمه فعلاً.'),
        T('The list price is '+mA(s.price)+' and the real price is '+mA(c.perM2Used)+', because '+m2U(c.used,2)+' of the '+m2U(c.bought,2)+' you bought goes into the job and the rest is offcut. Fill the sheet and the two numbers meet; cut a few panes out of a corner and they are '+q(c.perM2Used/s.price,1)+' times apart.',
          'السعر المعلن '+mA(s.price)+' والسعر الحقيقي '+mA(c.perM2Used)+'، لأن '+m2U(c.used,2)+' من '+m2U(c.bought,2)+' اللي اشتريتهم بيروحوا للشغل والباقي هوالك. املا الفرخ والرقمين يتقابلوا؛ اقص كام لوح من الركن وهيبقوا بعيدين '+q(c.perM2Used/s.price,1)+' مرة.'))
      + kpis([
        [T('The sheet','الفرخ'), mA(c.sheetCost), sheetU(c.sheets,0)+T(' bought',' مشتراة')],
        [T('A pane','اللوح'), mA(c.perPane), T('cut from it','مقصوص منه')],
        [T('A m² you use','المتر المستخدم'), mA(c.perM2Used), T('list is '+mA(s.price),'المعلن '+mA(s.price))],
        [T('Offcut','الهوالك'), m2U(c.bought-c.used,2), pc(100-c.usePct,0)+T(' of what you bought',' من اللي اشتريته')]
      ]);
    noteM.textContent = T('With your numbers: sheet '+q(s.sw,0)+' × '+q(s.sh,0)+' = '+q(c.sheetArea,3)+' m² × '+q(s.price,0)+' = '+q(c.sheetCost,2)+' a sheet. ÷ '+q(s.panes,0)+' panes = '+q(c.perPane,2)+' a pane. ÷ '+q(c.used,2)+' m² used = '+q(c.perM2Used,2)+' a square metre.',
      'بأرقامك: الفرخ '+q(s.sw,0)+' × '+q(s.sh,0)+' = '+q(c.sheetArea,3)+' م² × '+q(s.price,0)+' = '+q(c.sheetCost,2)+' للفرخ. ÷ '+q(s.panes,0)+' لوح = '+q(c.perPane,2)+' للوح. ÷ '+q(c.used,2)+' م² مستخدمة = '+q(c.perM2Used,2)+' للمتر.');
    var rows=[
      [{t:T('The sheet','الفرخ'),hl:true},{t:mA(c.sheetCost),n:1},{t:m2U(c.bought,2),n:1}],
      [{t:T('A pane','اللوح')},{t:mA(c.perPane),n:1},{t:m2U(c.area,2),n:1}],
      [{t:T('A m² at list','المتر بالسعر المعلن')},{t:mA(s.price),n:1},{t:m2U(1,0),n:1}],
      [{t:T('A m² you use','المتر المستخدم')},{t:mA(c.perM2Used),n:1},{t:m2U(c.used,2),n:1}],
      [{t:T('Offcut','الهوالك')},{t:'—',n:1},{t:m2U(c.bought-c.used,2),n:1}]
    ];
    var prices=[600,750,900,1100,1400], pr=[];
    prices.forEach(function(p){
      var sc=c.sheets*c.sheetArea*p;
      pr.push([{t:mA(p),hl:Math.abs(p-s.price)<0.01},{t:mA(sc),n:1},{t:mA(s.panes>0?sc/s.panes:0),n:1},{t:mA(c.used>0?sc/c.used:0),n:1}]);
    });
    wrapM.innerHTML = table([T('What','إيه'),T('Money','الفلوس'),T('Glass','الزجاج')],rows)
      + '<div style="margin-top:26px"></div>'
      + table([T('A m² list','المتر المعلن'),T('The sheet','الفرخ'),T('A pane','اللوح'),T('A m² you use','المتر المستخدم')],pr);
  }

  function render(){
    var s=read();
    renderPane(s); renderCut(s); renderMoney(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['pane','cut','money'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elPw,elPh,elThick,elPanes,elSw,elSh,elPrice,elWaste].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['pane','cut','money'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
