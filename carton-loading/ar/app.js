(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  var CUR_EN='EGP', CUR_AR='جنيه';
  var PL=120, PW=100, PH=15, PKG=1000;
  var VEHICLES=[
    [600,240,250,6000,'6 m truck','عربية 6 متر'],
    [589,235,239,28200,'20 ft container','كونتينر 20 قدم'],
    [1203,235,239,26700,'40 ft container','كونتينر 40 قدم']
  ];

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
  function ct(v){ return uv(v, L()==='ar'?'كرتونة':'cartons', 0); }
  function kgw(v){ return uv(v, L()==='ar'?'كجم':'kg', 0); }
  function pal(v){ return uv(v, L()==='ar'?'طبليّة':'pallets', 0); }
  function cm(v){ return uv(v, L()==='ar'?'سم':'cm', 0); }

  /*MATH-START*/
  function perLayer(a,b,l,w){
    var x=Math.floor(a/l+1e-9)*Math.floor(b/w+1e-9);
    var y=Math.floor(a/w+1e-9)*Math.floor(b/l+1e-9);
    return Math.max(x,y);
  }
  function palletPlan(cl,cw,ch,ckg,stack){
    var per=perLayer(PL,PW,cl,cw);
    var byHeight=Math.max(0,Math.floor((stack-PH)/ch+1e-9));
    var byWeight=Math.floor(PKG/ckg+1e-9);
    var layersByWeight=per>0?Math.floor(byWeight/per):0;
    var layers=Math.min(byHeight,layersByWeight);
    var cartons=per*layers, weight=cartons*ckg;
    var limit=layersByWeight<byHeight ? 'weight' : 'height';
    return {per:per,layers:layers,byHeight:byHeight,cartons:cartons,weight:weight,byWeight:byWeight,limit:limit};
  }
  function vehiclePlan(fa,fb,fh,payload,cl,cw,ch,ckg){
    var per=perLayer(fa,fb,cl,cw);
    var layers=Math.floor(fh/ch+1e-9);
    var byVol=per*layers;
    var byWt=Math.floor(payload/ckg+1e-9);
    return {per:per,layers:layers,byVol:byVol,byWt:byWt,ships:Math.min(byVol,byWt),
      pallets:perLayer(fa,fb,PL,PW)};
  }
  /*MATH-END*/

  var clEl=document.getElementById('cl'), cwEl=document.getElementById('cw'), chEl=document.getElementById('ch');
  var ckgEl=document.getElementById('ckg'), stackEl=document.getElementById('stack'), frEl=document.getElementById('freight');
  var outP=document.getElementById('out-pallet'), noteP=document.getElementById('note-pallet'), wrapP=document.getElementById('wrap-pallet');
  var outV=document.getElementById('out-vehicle'), noteV=document.getElementById('note-vehicle'), wrapV=document.getElementById('wrap-vehicle');
  var outC=document.getElementById('out-cost'), noteC=document.getElementById('note-cost'), wrapC=document.getElementById('wrap-cost');
  var state={tab:'pallet'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      cl:n(clEl,40,5,200), cw:n(cwEl,30,5,200), ch:n(chEl,25,2,200),
      ckg:n(ckgEl,12,0.1,500), stack:n(stackEl,150,30,400), fr:n(frEl,6000,200,200000)
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function renderPallet(s){
    var p=palletPlan(s.cl,s.cw,s.ch,s.ckg,s.stack);
    var byH=p.limit==='height';
    outP.innerHTML = verdict(byH?'v-ok':'v-warn', T('The pallet','الطبليّة'),
        T('A pallet takes '+ct(p.cartons)+' in '+q(p.layers,0)+' layers of '+q(p.per,0)+', weighing '+kgw(p.weight)+'.',
          'الطبليّة بتاخد '+ct(p.cartons)+' في '+q(p.layers,0)+' دورات، كل دورة '+q(p.per,0)+'، بوزن '+kgw(p.weight)+'.'),
        byH
          ? T('The height stops it: the stack is full and the pallet is still '+kgw(PKG-p.weight)+' under its tonne.','الارتفاع هو اللي وقفها: الرصة اتملت والطبليّة لسه فاضي منها '+kgw(PKG-p.weight)+' من الطن.')
          : T('The weight stops it: '+q(p.cartons,0)+' cartons reach '+kgw(p.weight)+' of the tonne, so the stack stops short of the height.','الوزن هو اللي وقفها: '+q(p.cartons,0)+' كرتونة بتوصل '+kgw(p.weight)+' من الطن، فالرصة بتقف قبل الارتفاع.'))
      + kpis([
        [T('A layer','الدورة'), q(p.per,0), T('cartons a layer','كرتونة في الدورة')],
        [T('Layers','الدورات'), q(p.layers,0), T('under '+cm(s.stack)+' with '+cm(PH)+' of wood','تحت '+cm(s.stack)+' وفيها '+cm(PH)+' خشب')],
        [T('Cartons','الكراتين'), q(p.cartons,0), T('on one pallet','على طبليّة واحدة')],
        [T('The load','الحمل'), kgw(p.weight), T('of the '+kgw(PKG)+' allowed','من '+kgw(PKG)+' مسموح')]
      ]);
    noteP.textContent = T('With your carton: '+cm(s.cl)+' × '+cm(s.cw)+' on '+cm(PL)+' × '+cm(PW)+' is '+q(p.per,0)+' a layer the best way round. The height left is '+cm(s.stack)+' − '+cm(PH)+' = '+cm(s.stack-PH)+', which is '+q(p.byHeight,0)+' layers of '+cm(s.ch)+'; the tonne allows '+q(p.byWeight,0)+' cartons, which is '+q(Math.floor(p.byWeight/Math.max(1,p.per)),0)+' layers, so '+q(p.layers,0)+' layers go: '+q(p.cartons,0)+' × '+q(s.ckg,1)+' = '+q(p.weight,0)+' kg.',
      'بكرتونتك: '+cm(s.cl)+' × '+cm(s.cw)+' على '+cm(PL)+' × '+cm(PW)+' بتطلع '+q(p.per,0)+' في الدورة بأحسن اتجاه. الارتفاع الفاضي = '+cm(s.stack)+' − '+cm(PH)+' = '+cm(s.stack-PH)+'، يعني '+q(p.byHeight,0)+' دورات من '+cm(s.ch)+'؛ والطن بيسمح بـ '+q(p.byWeight,0)+' كرتونة، يعني '+q(Math.floor(p.byWeight/Math.max(1,p.per)),0)+' دورات، فبيسافروا '+q(p.layers,0)+' دورات: '+q(p.cartons,0)+' × '+q(s.ckg,1)+' = '+q(p.weight,0)+' كجم.');
    var heights=[10,15,20,25,30,40], rows=[];
    heights.forEach(function(h){
      var pp=palletPlan(s.cl,s.cw,h,s.ckg,s.stack);
      var isCur=Math.abs(h-s.ch)<0.001;
      rows.push([{t:cm(h),hl:isCur},{t:q(pp.layers,0),n:1},{t:q(pp.cartons,0),n:1},{t:kgw(pp.weight),n:1},{t:T(pp.limit==='height'?'height':'weight', pp.limit==='height'?'ارتفاع':'وزن')}]);
    });
    wrapP.innerHTML = table([T('Carton height','ارتفاع الكرتونة'),T('Layers','الدورات'),T('Cartons','الكراتين'),T('The load','الحمل'),T('Stopped by','اللي وقفها')],rows);
  }

  function renderVehicle(s){
    var v=vehiclePlan(VEHICLES[0][0],VEHICLES[0][1],VEHICLES[0][2],VEHICLES[0][3],s.cl,s.cw,s.ch,s.ckg);
    var space=v.byVol>v.byWt;
    outV.innerHTML = verdict(space?'v-warn':'v-ok', T('The truck','العربية'),
        T('A 6 m truck takes '+ct(v.byVol)+' by volume but may carry '+ct(v.ships)+' by weight.',
          'عربية 6 متر بتاخد '+ct(v.byVol)+' بالحجم بس مسموح لها '+ct(v.ships)+' بالوزن.'),
        space
          ? T('The weight decides: '+ct(v.byVol-v.ships)+' worth of space travels empty, and the fix is a smaller truck or denser cartons.','الوزن هو اللي بيحكم: مساحة '+ct(v.byVol-v.ships)+' بتسافر فاضية، والحل عربية أصغر أو كراتين أتقل.')
          : T('The space decides: the truck is full before it is heavy.','المساحة هي اللي بتحكم: العربية بتتملا قبل ما تتقل.'))
      + kpis([
        [T('By volume','بالحجم'), q(v.byVol,0), T('cartons','كرتونة')],
        [T('By weight','بالوزن'), q(v.byWt,0), T('at '+q(s.ckg,1)+' kg each','بوزن '+q(s.ckg,1)+' كجم للكرتونة')],
        [T('It ships','بتشيل'), q(v.ships,0), T('cartons','كرتونة')],
        [T('Pallets','الطبلّيات'), q(v.pallets,0), T('of 120 × 100','مقاس 120 × 100')]
      ]);
    noteV.textContent = T('Floor '+cm(VEHICLES[0][0])+' × '+cm(VEHICLES[0][1])+' takes '+q(v.per,0)+' a layer, and '+cm(VEHICLES[0][2])+' of height takes '+q(v.layers,0)+' layers of '+cm(s.ch)+': '+q(v.byVol,0)+'. The payload is '+kgw(VEHICLES[0][3])+', which is '+q(v.byWt,0)+' cartons, so '+q(v.ships,0)+' go.',
      'أرضية '+cm(VEHICLES[0][0])+' × '+cm(VEHICLES[0][1])+' بتاخد '+q(v.per,0)+' في الدورة، و'+cm(VEHICLES[0][2])+' ارتفاع بتاخد '+q(v.layers,0)+' دورة من '+cm(s.ch)+': يعني '+q(v.byVol,0)+'. والحمولة '+kgw(VEHICLES[0][3])+'، يعني '+q(v.byWt,0)+' كرتونة، فبيسافروا '+q(v.ships,0)+'.');
    var rows=[];
    VEHICLES.forEach(function(x,i){
      var p=vehiclePlan(x[0],x[1],x[2],x[3],s.cl,s.cw,s.ch,s.ckg);
      rows.push([{t:T(x[4],x[5]),hl:i===0},{t:q(p.byVol,0),n:1},{t:q(p.byWt,0),n:1},{t:q(p.ships,0),n:1},{t:q(p.pallets,0),n:1}]);
    });
    wrapV.innerHTML = table([T('Vehicle','العربية'),T('By volume','بالحجم'),T('By weight','بالوزن'),T('It ships','بتشيل'),T('Pallets','الطبلّيات')],rows);
  }

  function renderCost(s){
    var v=vehiclePlan(VEHICLES[0][0],VEHICLES[0][1],VEHICLES[0][2],VEHICLES[0][3],s.cl,s.cw,s.ch,s.ckg);
    var ships=Math.max(1,v.ships);
    var pp=palletPlan(s.cl,s.cw,s.ch,s.ckg,s.stack);
    var per=s.fr/ships, half=s.fr/Math.max(1,Math.floor(ships/2));
    outC.innerHTML = verdict('v-ok', T('Freight','الشحن'),
        T('At '+money(s.fr)+' a truck, a carton costs '+money(per,2)+' to ship.','على نولون '+money(s.fr)+' للعربية، الكرتونة بتتكلف '+money(per,2)+' شحن.'),
        T('Send half the load on the same truck and the same carton costs '+money(half,2)+'. The truck did not change, only how much of it you filled.','لو بعت نص الحمولة على نفس العربية، نفس الكرتونة بتتكلف '+money(half,2)+'. العربية ما اتغيرتش، اللي اتغير هو اللي مليته منها.'))
      + kpis([
        [T('A carton','الكرتونة'), money(per,2), T('on a full truck','على عربية كاملة')],
        [T('A pallet','الطبليّة'), money(per*pp.cartons,2), T('at '+q(pp.cartons,0)+' a pallet','على '+q(pp.cartons,0)+' في الطبليّة')],
        [T('Half a truck','نص العربية'), money(half,2), T('a carton','للكرتونة')],
        [T('Cartons shipped','الكراتين المسافرة'), q(ships,0), T('of '+q(v.byVol,0)+' that fit','من '+q(v.byVol,0)+' بتطلع')]
      ]);
    noteC.textContent = T('The truck carries '+q(ships,0)+' cartons, so '+money(s.fr)+' ÷ '+q(ships,0)+' = '+money(per,2)+' a carton. Half the load is '+q(Math.floor(ships/2),0)+' cartons, and the same freight over those is '+money(half,2)+'.',
      'العربية بتشيل '+q(ships,0)+' كرتونة، فـ '+money(s.fr)+' ÷ '+q(ships,0)+' = '+money(per,2)+' للكرتونة. ونص الحمولة '+q(Math.floor(ships/2),0)+' كرتونة، ونفس النولون عليها '+money(half,2)+'.');
    var rates=[3000,4500,6000,8000,10000,12000], rows=[];
    rates.forEach(function(r){
      var c1=r/ships, c2=r/Math.max(1,Math.floor(ships/2));
      var isCur=Math.abs(r-s.fr)<0.001;
      rows.push([{t:money(r),hl:isCur},{t:money(c1,2),n:1},{t:money(c2,2),n:1}]);
    });
    wrapC.innerHTML = table([T('Freight a truck','نولون العربية'),T('A carton, full','الكرتونة كاملة'),T('A carton, half','الكرتونة نص')],rows);
  }

  function render(){
    var s=read();
    renderPallet(s); renderVehicle(s); renderCost(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['pallet','vehicle','cost'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [clEl,cwEl,chEl,ckgEl,stackEl,frEl].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['pallet','vehicle','cost'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
