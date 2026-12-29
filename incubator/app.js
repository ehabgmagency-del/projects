(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  function trim(s){ if(s.indexOf('.')>=0){ s=s.replace(/0+$/,''); if(s.charAt(s.length-1)==='.') s=s.slice(0,-1);} return s; }
  function fixed(v,d){ var s=Number(v).toFixed(d); var p=s.split('.'); p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); return p.join('.'); }
  function fmt(v,d){ if(v==null||!isFinite(v)) return '—'; if(d==null) d=Math.abs(v)>=100?0:1; return trim(fixed(v,d)); }
  function LTR(x){ return '\u2066'+x+'\u2069'; }
  function FX(expr){ return '<span class="fx">'+expr+'</span>'; }
  function twoLines(prose,formula){ return '<span class="ar">'+prose+'</span><span class="fxl" dir="ltr">'+formula+'</span>'; }
  var PL={eggs:'egg',chicks:'chick',trays:'tray',days:'day',kilos:'kilo'};
  function uv(v,u,d){ var n=fmt(v,d); var uu=(Math.abs(v-1)<1e-9 && PL[u])?PL[u]:u; return /[\u0600-\u06FF]/.test(uu) ? ISOc+n+ISOE+' '+uu : ISOc+n+' '+uu+ISOE; }
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function money(v,d){ return uv(v, T('EGP','جنيه'), d==null?0:d); }
  function eggU(v,d){ return uv(v, T('eggs','بيضة'), d==null?0:d); }
  function chickU(v,d){ return uv(v, T('chicks','كتكوت'), d==null?0:d); }
  function trayU(v,d){ return uv(v, T('trays','صينية'), d==null?0:d); }
  function dayU(v,d){ return uv(v, T('days','يوم'), d==null?0:d); }

  /*MATH-START*/
  function chicksHatched(eggs,hatchPct){ return Math.floor(eggs*(hatchPct/100)); }
  function traysNeeded(eggs,perTray){ return perTray>0?Math.ceil(eggs/perTray):0; }
  function costPerChick(total,chicks){ return chicks>0?total/chicks:0; }
  function marginPct(margin,revenue){ return revenue>0?margin/revenue*100:0; }
  /*MATH-END*/

  var elE=document.getElementById('eggs'), elH=document.getElementById('hatch'), elT=document.getElementById('pertray');
  var elEP=document.getElementById('eggprice'), elTP=document.getElementById('trayprice');
  var elKw=document.getElementById('kw'), elHours=document.getElementById('hours'), elTar=document.getElementById('tariff');
  var elLab=document.getElementById('labour'), elSell=document.getElementById('sell');
  var outH1=document.getElementById('out-hatch'), noteH1=document.getElementById('note-hatch'), wrapH1=document.getElementById('wrap-hatch');
  var outC=document.getElementById('out-cost'), noteC=document.getElementById('note-cost'), wrapC=document.getElementById('wrap-cost');
  var outM=document.getElementById('out-money'), noteM=document.getElementById('note-money'), wrapM=document.getElementById('wrap-money');
  var state={tab:'hatch'};

  function kpis(rows){ return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>'; }
  function verdict(cls,badge,h,p){ return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>'; }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {e:n(elE,600,12,20000), h:n(elH,80,30,95), t:n(elT,60,10,200),
      ep:n(elEP,4,0.5,60), tp:n(elTP,45,5,400),
      kw:n(elKw,1.2,0.1,20), hrs:n(elHours,504,120,600), tar:n(elTar,1.75,0.3,12),
      lab:n(elLab,300,0,10000), sell:n(elSell,25,3,200)};
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var chicks=chicksHatched(s.e,s.h);
    var trays=traysNeeded(s.e,s.t);
    var eggCost=s.e*s.ep, trayCost=trays*s.tp;
    var kwh=s.kw*s.hrs, powerCost=kwh*s.tar;
    var total=eggCost+trayCost+powerCost+s.lab;
    var perChick=costPerChick(total,chicks);
    var rev=chicks*s.sell;
    var margin=rev-total;
    var perTray=chicks/trays;
    return {chicks:chicks, trays:trays, eggCost:eggCost, trayCost:trayCost, kwh:kwh, powerCost:powerCost, total:total,
      perChick:perChick, rev:rev, margin:margin, marginPct:marginPct(margin,rev), perTray:perTray,
      hatchLost:s.e-chicks};
  }

  function renderHatch(s,c){
    outH1.innerHTML = verdict('v-ok', T('The hatch','التفريخ'),
        T(eggU(s.e)+' set at '+pc(s.h,0)+' gives '+chickU(c.chicks)+', which is '+eggU(c.hatchLost)+' that do not hatch. They fill '+trayU(c.trays)+' at '+eggU(s.t)+' each.',
          eggU(s.e)+' في المفرخة على '+pc(s.h,0)+' بتدّي '+chickU(c.chicks)+'، يعني '+eggU(c.hatchLost)+' مش بيفقسوا. وبيملوا '+trayU(c.trays)+' على '+eggU(s.t)+' للصينية.'),
        T('The hatch rate is the number everything else hangs on: 80 per cent is a good working figure for a small cabinet, 90 needs clean eggs, even temperature and turning by the book. Chicks are counted in whole birds and trays are bought in whole trays, so both are rounded: chicks down, trays up.',
          'نسبة التفريخ هي الرقم اللي كله متعلق بيه: 80% رقم شغال كويس لمفرخة صغيرة، و90% عايزة بيض نضيف وحرارة ثابتة وتقليب مظبوط. والكتاكيت بتتحسب بالطير الصحيح والصواني بتتشترى صينية صينية، فالاتنين بيتقرّبوا: الكتاكيت لتحت والصواني لفوق.'))
      + kpis([
        [T('Set','البيض'), eggU(s.e), pc(s.h,0)+T(' hatch',' تفريخ')],
        [T('Chicks','الكتاكيت'), chickU(c.chicks), T('whole birds','بالطير')],
        [T('Trays to buy','الصواني'), trayU(c.trays), eggU(s.t)+T(' a tray',' للصينية')],
        [T('A tray gives','الصينية بتدّي'), chickU(Math.floor(c.perTray)), T('on average','في المتوسط')]
      ]);
    noteH1.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: الكتاكيت '+FX(fixed(c.chicks,0))+'، والصواني '+FX(fixed(c.trays,0))+'، واللي مش بيفقس '+FX(fixed(c.hatchLost,0))+' بيضة.',
          'chicks floor('+fixed(s.e,0)+' × '+fixed(s.h,0)+'%) = '+fixed(c.chicks,0)+' · trays ceil('+fixed(s.e,0)+' ÷ '+fixed(s.t,0)+') = '+fixed(c.trays,0)+' · a tray '+fixed(c.chicks,0)+' ÷ '+fixed(c.trays,0)+' = '+fixed(c.perTray,1))
      : 'With your numbers: chicks = '+LTR(fixed(s.e,0))+' × '+LTR(fixed(s.h,0))+'%, rounded down to whole birds = '+LTR(fixed(c.chicks,0))+'. Trays = '+LTR(fixed(s.e,0))+' ÷ '+LTR(fixed(s.t,0))+', rounded up = '+LTR(fixed(c.trays,0))+'. That is '+LTR(fixed(c.perTray,1))+' chicks a tray.';
    var list=[60,70,80,85,90], tr=[];
    list.forEach(function(hp){
      var ch=chicksHatched(s.e,hp);
      tr.push([{t:pc(hp,0),hl:Math.abs(hp-s.h)<0.01},{t:chickU(ch),n:1},{t:money(ch*s.sell),n:1},{t:money(c.total/Math.max(ch,1),2),n:1}]);
    });
    wrapH1.innerHTML = table([T('Hatch','التفريخ'),T('Chicks','كتاكيت'),T('They sell for','بيتباعوا بـ'),T('A chick costs','الكتكوت بيكلف')],tr);
  }

  function renderCost(s,c){
    outC.innerHTML = verdict('v-ok', T('The cost','التكلفة'),
        T('The batch costs '+money(c.total)+': '+money(c.eggCost)+' of eggs, '+money(c.trayCost)+' of trays, '+money(c.powerCost)+' of power and '+money(s.lab)+' of work. That is '+money(c.perChick,2)+' a chick.',
          'الدورة بتكلف '+money(c.total)+': '+money(c.eggCost)+' بيض و'+money(c.trayCost)+' صواني و'+money(c.powerCost)+' كهربا و'+money(s.lab)+' شغل. يعني '+money(c.perChick,2)+' للكتكوت.'),
        T('Power is the line people forget: '+fmt(s.kw,2)+' kW for '+fmt(s.hrs,0)+' hours is '+LTR(fixed(c.kwh,0))+' kWh, and the incubator runs for the whole three weeks and more. The trays are bought once and used again, so they are a cost of the first batch and not of every batch.',
          'الكهربا هي السطر اللي الناس بتنساه: '+fmt(s.kw,2)+' كيلوواط لمدة '+fmt(s.hrs,0)+' ساعة يعني '+LTR(fixed(c.kwh,0))+' كيلوواط ساعة، والمفرخة شغالة التلات أسابيع وزيادة. والصواني بتتشترى مرة وتتستخدم تاني، فهي تكلفة أول دورة مش كل دورة.'))
      + kpis([
        [T('Eggs','البيض'), money(c.eggCost), eggU(s.e)],
        [T('Power','الكهربا'), money(c.powerCost), uv(c.kwh, T('kWh','كيلوواط ساعة'), 0)],
        [T('Trays','الصواني'), money(c.trayCost), trayU(c.trays)],
        [T('A chick','الكتكوت'), money(c.perChick,2), T('all in','بكل حاجة')]
      ]);
    noteC.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: التكلفة '+FX(fixed(c.total,0))+' جنيه، والكتكوت '+FX(fixed(c.perChick,2))+' جنيه، والكهربا '+FX(fixed(c.kwh,0))+' كيلوواط ساعة.',
          'eggs '+fixed(s.e,0)+' × '+fixed(s.ep,2)+' = '+fixed(c.eggCost,0)+' · trays '+fixed(c.trays,0)+' × '+fixed(s.tp,0)+' = '+fixed(c.trayCost,0)+' · power '+fixed(s.kw,2)+' × '+fixed(s.hrs,0)+' × '+fixed(s.tar,2)+' = '+fixed(c.powerCost,0)+' · work '+fixed(s.lab,0)+' · total '+fixed(c.total,0)+' EGP ÷ '+fixed(c.chicks,0)+' = '+fixed(c.perChick,2)+' EGP/chick')
      : 'With your numbers: eggs = '+LTR(fixed(s.e,0))+' × '+LTR(fixed(s.ep,2))+' = '+LTR(fixed(c.eggCost,0))+' EGP. Trays = '+LTR(fixed(c.trays,0))+' × '+LTR(fixed(s.tp,0))+' = '+LTR(fixed(c.trayCost,0))+' EGP. Power = '+LTR(fixed(s.kw,2))+' kW × '+LTR(fixed(s.hrs,0))+' h × '+LTR(fixed(s.tar,2))+' = '+LTR(fixed(c.powerCost,0))+' EGP. Work = '+LTR(fixed(s.lab,0))+' EGP. Total '+LTR(fixed(c.total,0))+' over '+LTR(fixed(c.chicks,0))+' chicks is '+LTR(fixed(c.perChick,2))+' EGP a chick.';
    var list=[1,2,5,10,20], tr=[];
    list.forEach(function(sz){
      var tr2=traysNeeded(s.e,sz), tot=s.ep*s.e+tr2*s.tp+c.powerCost+s.lab;
      tr.push([{t:eggU(sz),hl:Math.abs(sz-s.t)<0.5},{t:trayU(tr2),n:1},{t:money(tr2*s.tp),n:1},{t:money(tot/Math.max(c.chicks,1),2),n:1}]);
    });
    wrapC.innerHTML = table([T('Eggs a tray','البيض في الصينية'),T('Trays','الصواني'),T('Their cost','تكلفتهم'),T('A chick','الكتكوت')],tr);
  }

  function renderMoney(s,c){
    outM.innerHTML = verdict(c.margin>=0?'v-ok':'v-warn', T('The money','الحساب'),
        T('The batch sells for '+money(c.rev)+' and costs '+money(c.total)+', so the margin is '+money(c.margin)+' on '+chickU(c.chicks)+'.',
          'الدورة بتبيع بـ'+money(c.rev)+' وتتكلف '+money(c.total)+'، فالهامش '+money(c.margin)+' على '+chickU(c.chicks)+'.'),
        T('A chick you hatch costs '+money(c.perChick,2)+' and a chick you buy costs '+money(s.sell)+', so this batch is worth '+money(c.margin)+' more than buying the same '+chickU(c.chicks)+'. What the arithmetic leaves out: the chicks that hatch weak and die in the first week, the feed after day one, the vaccination, and the fact that a batch that hatches at 60 per cent turns a profit into a lesson.',
          'الكتكوت اللي بتفرّخه بيكلف '+money(c.perChick,2)+' واللي بتشتريه بيكلف '+money(s.sell)+' ، فالدورة دي بتوفر '+money(c.margin)+'. واللي الحساب سايبه: الكتاكيت الضعيفة اللي بتموت في أول أسبوع، والعلف بعد أول يوم، والتحصين، وإن دورة بتفقس 60% بتحول الربح لدرس.'))
      + kpis([
        [T('The batch sells','الدورة بتبيع'), money(c.rev), chickU(c.chicks)],
        [T('Margin','الهامش'), money(c.margin), pc(c.marginPct)+T(' of the sale',' من البيع')],
        [T('A chick','الكتكوت'), money(c.perChick,2), T('costs','بيكلف')],
        [T('A chick sells','الكتكوت بيتباع'), money(s.sell), T('at your price','على سعرك')]
      ]);
    noteM.innerHTML = (L()==='ar')
      ? twoLines('بأرقامك: البيع '+FX(fixed(c.rev,0))+' جنيه، والتكلفة '+FX(fixed(c.total,0))+' جنيه، والهامش '+FX(fixed(c.margin,0))+' جنيه.',
          'sale '+fixed(c.chicks,0)+' × '+fixed(s.sell,0)+' = '+fixed(c.rev,0)+' EGP · cost '+fixed(c.total,0)+' · margin '+fixed(c.margin,0)+' EGP · '+fixed(c.marginPct,1)+'% of the sale')
      : 'With your numbers: '+LTR(fixed(c.chicks,0))+' chicks at '+LTR(fixed(s.sell,0))+' = '+LTR(fixed(c.rev,0))+' EGP, against '+LTR(fixed(c.total,0))+' EGP of cost, so the margin is '+LTR(fixed(c.margin,0))+' EGP, which is '+LTR(fixed(c.marginPct,1))+'% of the sale.';
    var list=[10,15,20,25,30], tr=[];
    list.forEach(function(pr){
      var rev=c.chicks*pr, m=rev-c.total;
      tr.push([{t:money(pr),hl:Math.abs(pr-s.sell)<0.5},{t:money(rev),n:1},{t:money(m),n:1},{t:pc(marginPct(m,rev)),n:1}]);
    });
    wrapM.innerHTML = table([T('A chick','الكتكوت'),T('The batch','الدورة'),T('Margin','الهامش'),T('Per cent','النسبة')],tr);
  }

  function render(){
    var s=read(), c=calc(s);
    renderHatch(s,c); renderCost(s,c); renderMoney(s,c);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['hatch','cost','money'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elE,elH,elT,elEP,elTP,elKw,elHours,elTar,elLab,elSell].forEach(function(el){ el.addEventListener('input',render); el.addEventListener('change',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['hatch','cost','money'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
