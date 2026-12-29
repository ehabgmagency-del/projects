(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';

  function trim(s){ if(s.indexOf('.')>=0){ s=s.replace(/0+$/,''); if(s.charAt(s.length-1)==='.') s=s.slice(0,-1);} return s; }
  function fixed(v,d){ var s=Number(v).toFixed(d); var p=s.split('.'); p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); return p.join('.'); }
  function fmt(v,d){
    if(v==null||!isFinite(v)) return '—';
    if(d==null) d=Math.abs(v)>=100?0:1;
    return trim(fixed(v,d));
  }
  function LTR(x){ return '\u2066'+x+'\u2069'; }
  function FX(expr){ return '<span class="fx">'+expr+'</span>'; }
  function twoLines(prose,formula){ return '<span class="ar">'+prose+'</span><span class="fxl" dir="ltr">'+formula+'</span>'; }
  var PL={cans:'can',boxes:'box',bags:'bag',rolls:'roll',boards:'board',sheets:'sheet',tiles:'tile',blocks:'block',buckets:'bucket',coats:'coat',layers:'layer',showers:'shower',packs:'pack',bars:'bar',pieces:'piece',screws:'screw',sacks:'sack',tubes:'tube',pipes:'pipe',hours:'hour',days:'day',years:'year',rolls_:'roll',pans:'pan',pots:'pot',bottles:'bottle',cartons:'carton',boxes_:'box'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function money(v,d){ return uv(v, T('EGP','جنيه'), d==null?0:d); }
  function m2U(v,d){ return uv(v, T('m²','م²'), d==null?1:d); }
  function m3U(v,d){ return uv(v, T('m³','م³'), d==null?3:d); }
  function bU(v,d){ return uv(v, T('blocks','بلوكة'), d==null?0:d); }
  function bagU(v,d){ return uv(v, T('bags','شيكارة'), d==null?0:d); }
  function cmU(v,d){ return uv(v, T('cm','سم'), d==null?1:d); }

  /*MATH-START*/
  var DRY=1.3, CEMENT_KG=1440, BAG=50;
  function moduleArea(bw,bh,joint){ return (bw/100+joint/100)*(bh/100+joint/100); }
  function perM2(bw,bh,joint){ return 1/moduleArea(bw,bh,joint); }
  function wallArea(len,hgt,open){ return Math.max(0, len*hgt-open); }
  function blocksFor(area,bw,bh,joint,waste){ return area*perM2(bw,bh,joint)*(1+waste/100); }
  function mortarPerM2(bw,bh,joint){
    var t=bh/100, bed=(bw/100)*(joint/100)*t, head=(bh/100)*(joint/100)*t;
    return perM2(bw,bh,joint)*(bed+head);
  }
  function cementKgFor(vol,mix){ return vol*DRY/(1+mix)*CEMENT_KG; }
  function sandM3For(vol,mix){ return vol*DRY*mix/(1+mix); }
  /*MATH-END*/

  var elLen=document.getElementById('len'), elHgt=document.getElementById('hgt'), elOpen=document.getElementById('open');
  var elBW=document.getElementById('bw'), elBH=document.getElementById('bh'), elJoint=document.getElementById('joint');
  var elWaste=document.getElementById('waste'), elBP=document.getElementById('bprice'), elCP=document.getElementById('cprice');
  var elSP=document.getElementById('sprice'), elLab=document.getElementById('labour'), elMix=document.getElementById('mix');
  var outB=document.getElementById('out-blocks'), noteB=document.getElementById('note-blocks'), wrapB=document.getElementById('wrap-blocks');
  var outM=document.getElementById('out-mortar'), noteM=document.getElementById('note-mortar'), wrapM=document.getElementById('wrap-mortar');
  var outK=document.getElementById('out-money'), noteK=document.getElementById('note-money'), wrapK=document.getElementById('wrap-money');
  var state={tab:'blocks'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {len:n(elLen,4,0.5,60), hgt:n(elHgt,3,0.5,12), open:n(elOpen,2,0,60),
      bw:n(elBW,40,20,60), bh:n(elBH,20,10,30), joint:n(elJoint,1,0.5,3), waste:n(elWaste,5,0,20),
      bprice:n(elBP,12,2,200), cprice:n(elCP,190,50,1500), sprice:n(elSP,250,50,2000),
      labour:n(elLab,90,0,600), mix:parseFloat(elMix.value)||4};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var area=wallArea(s.len,s.hgt,s.open);
    var mod=moduleArea(s.bw,s.bh,s.joint);
    var pm2=perM2(s.bw,s.bh,s.joint);
    var need=blocksFor(area,s.bw,s.bh,s.joint,0);
    var buy=Math.ceil(blocksFor(area,s.bw,s.bh,s.joint,s.waste));
    var mortarVol=area*mortarPerM2(s.bw,s.bh,s.joint)*(1+s.waste/100);
    var ckg=cementKgFor(mortarVol,s.mix);
    var bags=Math.ceil(ckg/BAG);
    var sand=sandM3For(mortarVol,s.mix);
    var blockCost=buy*s.bprice, cementCost=bags*s.cprice, sandCost=sand*s.sprice, labCost=area*s.labour;
    var total=blockCost+cementCost+sandCost+labCost;
    return {area:area, mod:mod, pm2:pm2, need:need, buy:buy, mortarVol:mortarVol, ckg:ckg, bags:bags, sand:sand,
      blockCost:blockCost, cementCost:cementCost, sandCost:sandCost, labCost:labCost, total:total,
      perM2:area>0?total/area:0, blockShare:total>0?blockCost/total*100:0, labShare:total>0?labCost/total*100:0};
  }

  function renderBlocks(s,c){
    outB.innerHTML = verdict('v-ok', T('The blocks','البلوك'),
        T(m2U(c.area)+' of wall takes '+bU(c.need)+' at '+cmU(s.bw,0)+' by '+cmU(s.bh,0)+', so you buy '+bU(c.buy)+' with the waste.',
          m2U(c.area)+' حيطة تاخد '+bU(c.need)+' على '+cmU(s.bw,0)+' في '+cmU(s.bh,0)+'، يعني بتشتري '+bU(c.buy)+' مع الهدر.'),
        T('The module is '+cmU(s.bw,0)+' plus the joint by '+cmU(s.bh,0)+' plus the joint, which is '+LTR(fixed(c.mod,4))+' square metres a block, so '+LTR(fixed(c.pm2,2))+' blocks to the square metre. The waste of '+pc(s.waste,0)+' is for the cuts at the openings, and it is the difference between the count and the order.',
          'المقاس الشغال هو '+cmU(s.bw,0)+' زائد المونة في '+cmU(s.bh,0)+' زائد المونة، يعني '+LTR(fixed(c.mod,4))+' متر مربع للبلوكة، فـ'+LTR(fixed(c.pm2,2))+' بلوكة في المتر المربع. والهدر '+pc(s.waste,0)+' للقص عند الفتحات، وهو الفرق بين العدد والطلب.'))
      + kpis([
        [T('Wall area','مساحة الحيطة'), m2U(c.area), T('openings taken out','بعد الفتحات')],
        [T('Blocks needed','بلوك مطلوب'), bU(c.need), T('at '+fmt(c.pm2,1)+' a m²','على '+fmt(c.pm2,1)+' للمتر')],
        [T('Buy','تشتري'), bU(c.buy), T('with '+fmt(s.waste,0)+'% waste','مع '+fmt(s.waste,0)+'% هدر')],
        [T('Blocks cost','البلوك بيكلف'), money(c.blockCost), T('at this price','على السعر ده')]
      ]);
    noteB.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: المساحة = '+FX(fixed(c.area,1))+' م²، والبلوك المطلوب = '+FX(fixed(c.need,0))+'، وتشتري '+FX(fixed(c.buy,0))+' مع الهدر.',
          'module ('+fixed(s.bw,0)+' + '+fixed(s.joint,1)+') × ('+fixed(s.bh,0)+' + '+fixed(s.joint,1)+') = '+fixed(s.bw+s.joint,0)+' × '+fixed(s.bh+s.joint,0)+' cm = '+fixed(c.mod,4)+' m² · per m² 1 ÷ '+fixed(c.mod,4)+' = '+fixed(c.pm2,2)+' · blocks '+fixed(c.area,1)+' × '+fixed(c.pm2,2)+' = '+fixed(c.need,0)+' · buy '+fixed(c.need,0)+' × '+fixed(1+s.waste/100,2)+' = '+fixed(c.buy,0))
      : 'With your numbers: module = ('+LTR(fixed(s.bw,0))+' + '+LTR(fixed(s.joint,1))+') × ('+LTR(fixed(s.bh,0))+' + '+LTR(fixed(s.joint,1))+') = '+LTR(fixed(c.mod,4))+' m². Per m² = 1 ÷ '+LTR(fixed(c.mod,4))+' = '+LTR(fixed(c.pm2,2))+'. Blocks = '+LTR(fixed(c.need,0))+'. Buy = '+LTR(fixed(c.buy,0))+' with waste.';
    var sizes=[[40,20],[40,25],[50,20],[60,20]], tr=[];
    sizes.forEach(function(sz){
      var pm=perM2(sz[0],sz[1],s.joint), buy=Math.ceil(blocksFor(c.area,sz[0],sz[1],s.joint,s.waste));
      tr.push([{t:cmU(sz[0],0)+' × '+cmU(sz[1],0),hl:(sz[0]===s.bw&&sz[1]===s.bh)},{t:LTR(fixed(pm,2)),n:1},{t:bU(buy),n:1},{t:money(buy*s.bprice),n:1}]);
    });
    wrapB.innerHTML = table([T('Block','البلوكة'),T('A m²','في المتر'),T('Buy','تشتري'),T('Cost','تكلفة')],tr);
  }

  function renderMortar(s,c){
    outM.innerHTML = verdict('v-ok', T('The mortar','المونة'),
        T('The joints take '+m3U(c.mortarVol)+' of mortar, which is '+bagU(c.bags)+' of cement and '+m3U(c.sand,2)+' of sand.',
          'المونة بتاخد '+m3U(c.mortarVol)+'، يعني '+bagU(c.bags)+' أسمنت و'+m3U(c.sand,2)+' رمل.'),
        T('Every square metre of wall carries about '+LTR(fixed(mortarPerM2(s.bw,s.bh,s.joint),4))+' cubic metres of mortar, and a cubic metre of mortar is 1.3 cubic metres of dry material split '+LTR('1 : '+fmt(s.mix,0))+'. That is why the cement is '+LTR(fixed(c.ckg,0))+' kilos here and not a whole bag a square metre.',
          'كل متر مربع حيطة شايل حوالي '+LTR(fixed(mortarPerM2(s.bw,s.bh,s.joint),4))+' متر مكعب مونة، والمتر المكعب مونة هو 1.3 متر مكعب مواد ناشفة بنسبة '+LTR('1 : '+fmt(s.mix,0))+'. وعشان كده الأسمنت هنا '+LTR(fixed(c.ckg,0))+' كيلو مش شيكارة لكل متر.'))
      + kpis([
        [T('Mortar','المونة'), m3U(c.mortarVol), T('with the waste','مع الهدر')],
        [T('Cement','الأسمنت'), bagU(c.bags), uv(c.ckg,T('kg','كجم'),0)],
        [T('Sand','الرمل'), m3U(c.sand,2), T('loose','سايب')],
        [T('Mortar costs','المونة بيكلف'), money(c.cementCost+c.sandCost), T('cement and sand','أسمنت ورمل')]
      ]);
    noteM.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: المونة = '+FX(fixed(c.mortarVol,3))+' م³، والأسمنت = '+FX(fixed(c.bags,0))+' شيكارة، والرمل = '+FX(fixed(c.sand,2))+' م³.',
          'mortar '+fixed(c.area,1)+' × '+fixed(mortarPerM2(s.bw,s.bh,s.joint),4)+' × '+fixed(1+s.waste/100,2)+' = '+fixed(c.mortarVol,3)+' m³ · cement '+fixed(c.mortarVol,3)+' × 1.3 ÷ '+fixed(1+s.mix,0)+' × 1440 = '+fixed(c.ckg,0)+' kg = '+fixed(c.bags,0)+' bags · sand '+fixed(c.mortarVol,3)+' × 1.3 × '+fixed(s.mix,0)+' ÷ '+fixed(1+s.mix,0)+' = '+fixed(c.sand,2)+' m³')
      : 'With your numbers: mortar = '+LTR(fixed(c.mortarVol,3))+' m³. Cement = '+LTR(fixed(c.mortarVol,3))+' × 1.3 ÷ '+LTR(fixed(1+s.mix,0))+' × 1,440 = '+LTR(fixed(c.ckg,0))+' kg, so '+LTR(fixed(c.bags,0))+' bags. Sand = '+LTR(fixed(c.sand,2))+' m³.';
    var mixes=[3,4,5,6], tr=[];
    mixes.forEach(function(mx){
      var kg=cementKgFor(c.mortarVol,mx), bg=Math.ceil(kg/BAG), sd=sandM3For(c.mortarVol,mx);
      tr.push([{t:LTR('1 : '+fmt(mx,0)),hl:Math.abs(mx-s.mix)<0.01},{t:bagU(bg),n:1},{t:m3U(sd,2),n:1},{t:money(bg*s.cprice+sd*s.sprice),n:1}]);
    });
    wrapM.innerHTML = table([T('Mix','الخلطة'),T('Cement','الأسمنت'),T('Sand','الرمل'),T('Cost','تكلفة')],tr);
  }

  function renderMoney(s,c){
    outK.innerHTML = verdict('v-ok', T('The money','الحساب'),
        T('The wall costs '+money(c.total)+', which is '+money(c.perM2,1)+' a square metre.',
          'الحيطة بتكلف '+money(c.total)+'، يعني '+money(c.perM2,1)+' للمتر المربع.'),
        T('Blocks '+money(c.blockCost)+' ('+pc(c.blockShare,0)+'), cement and sand '+money(c.cementCost+c.sandCost)+', mason '+money(c.labCost)+' ('+pc(c.labShare,0)+'). The blocks and the mason are the two lines that matter; the mortar is small enough that arguing about the mix is not where the money is.',
          'البلوك '+money(c.blockCost)+' ('+pc(c.blockShare,0)+')، والأسمنت والرمل '+money(c.cementCost+c.sandCost)+'، والمعلّم '+money(c.labCost)+' ('+pc(c.labShare,0)+'). والبلوك والمعلّم هما السطرين اللي يهموا؛ والمونة صغيرة كفاية إن الجدل على الخلطة مش هو مكان الفلوس.'))
      + kpis([
        [T('Blocks','البلوك'), money(c.blockCost), bU(c.buy)],
        [T('Cement and sand','أسمنت ورمل'), money(c.cementCost+c.sandCost), bagU(c.bags)],
        [T('Mason','المعلّم'), money(c.labCost), money(s.labour)+T(' a m²',' للمتر')],
        [T('Total','الإجمالي'), money(c.total), money(c.perM2,1)+T(' a m²',' للمتر')]
      ]);
    noteK.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: البلوك '+FX(fixed(c.blockCost,0))+' جنيه، والأسمنت والرمل '+FX(fixed(c.cementCost+c.sandCost,0))+'، والمعلّم '+FX(fixed(c.labCost,0))+'، والإجمالي '+FX(fixed(c.total,0))+' جنيه، يعني '+FX(fixed(c.perM2,1))+' جنيه للمتر.',
          'blocks '+fixed(c.buy,0)+' × '+fixed(s.bprice,1)+' = '+fixed(c.blockCost,0)+' EGP · cement '+fixed(c.bags,0)+' × '+fixed(s.cprice,0)+' = '+fixed(c.cementCost,0)+' EGP · sand '+fixed(c.sand,2)+' × '+fixed(s.sprice,0)+' = '+fixed(c.sandCost,0)+' EGP · mason '+fixed(c.area,1)+' × '+fixed(s.labour,0)+' = '+fixed(c.labCost,0)+' EGP · total '+fixed(c.total,0)+' EGP ÷ '+fixed(c.area,1)+' = '+fixed(c.perM2,1)+' per m²')
      : 'With your numbers: blocks = '+LTR(fixed(c.buy,0))+' × '+LTR(fixed(s.bprice,1))+' = '+LTR(fixed(c.blockCost,0))+' EGP. Cement = '+LTR(fixed(c.bags,0))+' × '+LTR(fixed(s.cprice,0))+' = '+LTR(fixed(c.cementCost,0))+' EGP. Sand = '+LTR(fixed(c.sandCost,0))+' EGP. Mason = '+LTR(fixed(c.labCost,0))+' EGP. Total = '+LTR(fixed(c.total,0))+' EGP, which is '+LTR(fixed(c.perM2,1))+' a square metre.';
    var list=[8,10,12,15,18,22], tr=[];
    list.forEach(function(pr){
      var tot=c.buy*pr+c.cementCost+c.sandCost+c.labCost;
      tr.push([{t:money(pr),hl:Math.abs(pr-s.bprice)<0.01},{t:money(c.buy*pr),n:1},{t:money(tot),n:1},{t:money(tot/c.area,1),n:1}]);
    });
    wrapK.innerHTML = table([T('A block','سعر البلوكة'),T('Blocks','البلوك'),T('Total','الإجمالي'),T('A m²','للمتر')],tr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderBlocks(s,c); renderMortar(s,c); renderMoney(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['blocks','mortar','money'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elLen,elHgt,elOpen,elBW,elBH,elJoint,elWaste,elBP,elCP,elSP,elLab,elMix].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['blocks','mortar','money'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
