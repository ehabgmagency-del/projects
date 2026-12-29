(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';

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
  function pc(v,d){ return ISOc+fmt(v,d==null?1:d)+'%'+ISOE; }
  function keyU(v,d){ var one=Math.abs(v-1)<1e-9; return uv(v, L()==='ar'?(one?'مفتاح':'مفاتيح'):(one?'key':'keys'), d==null?0:d); }
  function lockU(v,d){ var one=Math.abs(v-1)<1e-9; return uv(v, L()==='ar'?(one?'قفل':'أقفال'):(one?'lock':'locks'), d==null?0:d); }
  function pairU(v,d){ var one=Math.abs(v-1)<1e-9; return uv(v, L()==='ar'?(one?'زوج':'أزواج'):(one?'pair':'pairs'), d==null?1:d); }
  function chanceTxt(c){ return c>=0.9995 ? T('certain','أكيدة') : pc(c*100,1); }
  function LTR(x){ return '\u2066'+x+'\u2069'; }

  /*MATH-START*/
  function rawSpace(cuts, depths){ return Math.pow(depths, cuts); }
  function validSpace(cuts, depths, macs){
    var arr=[], i, d, p;
    for(d=0; d<depths; d++) arr.push(1);
    for(i=1; i<cuts; i++){
      var next=[];
      for(d=0; d<depths; d++){
        var s=0;
        for(p=0; p<depths; p++){ if(Math.abs(d-p)<=macs) s+=arr[p]; }
        next.push(s);
      }
      arr=next;
    }
    var tot=0; for(d=0; d<depths; d++) tot+=arr[d];
    return tot;
  }
  function expectedPairs(k, space){ return space>0 ? k*(k-1)/(2*space) : 0; }
  function chanceOfPair(k, space){ return space>0 ? 1-Math.exp(-k*(k-1)/(2*space)) : 0; }
  function keysForHalf(space){ return Math.sqrt(2*space*Math.LN2); }
  /*MATH-END*/

  var elCuts=document.getElementById('cuts'), elDepths=document.getElementById('depths'), elMacs=document.getElementById('macs');
  var elKeys=document.getElementById('keys'), elLocks=document.getElementById('locks');
  var outS=document.getElementById('out-space'), noteS=document.getElementById('note-space'), wrapS=document.getElementById('wrap-space');
  var outK=document.getElementById('out-keys'), noteK=document.getElementById('note-keys'), wrapK=document.getElementById('wrap-keys');
  var outY=document.getElementById('out-system'), noteY=document.getElementById('note-system'), wrapY=document.getElementById('wrap-system');
  var state={tab:'space'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    function n(el,def,lo,hi){ var v=parseFloat(el.value); if(!isFinite(v)) v=def; if(lo!=null&&v<lo) v=lo; if(hi!=null&&v>hi) v=hi; return v; }
    return {
      cuts:Math.round(n(elCuts,5,2,12)), depths:Math.round(n(elDepths,6,2,12)), macs:Math.round(n(elMacs,2,0,6)),
      keys:Math.round(n(elKeys,200,1,100000)), locks:Math.round(n(elLocks,200,1,100000))
    };
  }
  function table(head,rows){
    return '<table class="tbl"><thead><tr>'+head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
      rows.map(function(r){return '<tr'+((r[0]&&r[0].hl)?' style="background:var(--acc-soft)"':'')+'>'+r.map(function(c){return '<td'+(c&&c.n?' class="n"':'')+'>'+(c&&c.t!=null?c.t:c)+'</td>';}).join('')+'</tr>';}).join('')+
      '</tbody></table>';
  }

  function calc(s){
    var raw=rawSpace(s.cuts,s.depths), valid=validSpace(s.cuts,s.depths,s.macs);
    return {raw:raw, valid:valid, share:raw>0?valid/raw*100:0, half:keysForHalf(valid),
      pairs:expectedPairs(s.keys,valid), chance:chanceOfPair(s.keys,valid),
      lockShare:valid>0?s.locks/valid*100:0, lockPairs:expectedPairs(s.locks,valid), lockChance:chanceOfPair(s.locks,valid)};
  }

  function renderSpace(s){
    var c=calc(s);
    outS.innerHTML = verdict('v-ok', T('The space','المساحة'),
        T('A '+q(s.cuts,0)+' cut key on '+q(s.depths,0)+' depths has '+q(c.raw,0)+' bittings, and a MACS of '+q(s.macs,0)+' leaves '+q(c.valid,0)+': '+pc(c.share,1)+' of the space.',
          'مفتاح '+q(s.cuts,0)+' تعريقة على '+q(s.depths,0)+' أعماق عنده '+q(c.raw,0)+' تعريقة، وMACS بـ'+q(s.macs,0)+' بيسيب '+q(c.valid,0)+': '+pc(c.share,1)+' من المساحة.'),
        T('The rule costs you '+pc(100-c.share,0)+' of the combinations, which is the part most people never count. Raising the MACS gives combinations back and makes the lock easier to turn into: at a MACS of '+q(s.macs+1,0)+' the same key has '+q(validSpace(s.cuts,s.depths,s.macs+1),0)+' usable bittings.',
          'القاعدة بتاخد منك '+pc(100-c.share,0)+' من التركيبات، وده الجزء اللي معظم الناس مش بتحسبه. ورفع MACS بيرجّع تركيبات وبيخلي القفل أسهل في الفتح: على MACS '+q(s.macs+1,0)+' نفس المفتاح عنده '+q(validSpace(s.cuts,s.depths,s.macs+1),0)+' تعريقة صالحة.'))
      + kpis([
        [T('The power','الأس'), q(c.raw,0), LTR(q(s.depths,0)+'^'+q(s.cuts,0))],
        [T('Real space','المساحة الحقيقية'), q(c.valid,0), pc(c.share,1)+T(' of it',' منها')],
        [T('Lost to the rule','اللي راح بالقاعدة'), q(c.raw-c.valid,0), T('bittings','تعريقة')],
        [T('Half a chance','فرصة النص'), keyU(c.half,0), T('before a repeat','قبل التطابق')]
      ]);
    noteS.textContent = T('With your numbers: '+q(s.depths,0)+'^'+q(s.cuts,0)+' = '+q(c.raw,0)+'. Counting every cut against its neighbour with a step of '+q(s.macs,0)+' or less leaves '+q(c.valid,0)+' bittings, which is '+q(c.share,1)+'% of the power.',
      'بأرقامك: '+LTR(q(s.depths,0)+'^'+q(s.cuts,0)+' = '+q(c.raw,0))+'. وعد كل تعريقة جنب اللي بعدها بفرق '+q(s.macs,0)+' أو أقل بيسيب '+q(c.valid,0)+' تعريقة، وده '+q(c.share,1)+'% من الأس.');
    var rows=[
      [{t:T('Cuts','التعريقات'),hl:true},{t:q(s.cuts,0),n:1}],
      [{t:T('Depths','الأعماق')},{t:q(s.depths,0),n:1}],
      [{t:T('Every bitting','كل تعريقة')},{t:q(c.raw,0),n:1}],
      [{t:T('MACS','MACS')},{t:q(s.macs,0),n:1}],
      [{t:T('Usable bittings','تعريقات صالحة')},{t:q(c.valid,0),n:1}],
      [{t:T('Share of the power','نسبة من الأس')},{t:pc(c.share,1),n:1}]
    ];
    var macsList=[0,1,2,3,4], mr=[];
    macsList.forEach(function(m){
      var v=validSpace(s.cuts,s.depths,m);
      mr.push([{t:q(m,0),hl:Math.abs(m-s.macs)<0.01},{t:q(v,0),n:1},{t:pc(c.raw>0?v/c.raw*100:0,1),n:1},{t:keyU(keysForHalf(v),0),n:1}]);
    });
    wrapS.innerHTML = table([T('What','إيه'),T('Value','القيمة')],rows)
      + '<div style="margin-top:26px"></div>'
      + table([T('MACS','MACS'),T('Usable','صالحة'),T('Share','النسبة'),T('Half a chance','فرصة النص')],mr);
  }

  function renderKeys(s){
    var c=calc(s);
    outK.innerHTML = verdict(c.chance>0.5?'v-warn':'v-ok', T('The keys','المفاتيح'),
        T(keyU(s.keys,0)+' on '+q(c.valid,0)+' bittings means about '+pairU(c.pairs,1)+' that open each other, and the chance of at least one is '+chanceTxt(c.chance)+'.',
          keyU(s.keys,0)+' على '+q(c.valid,0)+' تعريقة يعني حوالي '+pairU(c.pairs,1)+' بيفتحوا على بعض، وفرصة وجود زوج واحد على الأقل '+chanceTxt(c.chance)+'.'),
        T('Pairs go with the square of the keys: double the keys and the pairs go up four times, which is why a few hundred keys on a small space is not a system at all. The half chance sits at '+keyU(c.half,0)+', and past that the question is not whether two keys match but how many do.',
          'الأزواج بتمشي بمربع المفاتيح: تضاعف المفاتيح والأزواج تزيد أربع مرات، وعشان كده كام مية مفتاح على مساحة صغيرة مش نظام خالص. وفرصة النص عند '+keyU(c.half,0)+'، وبعد كده السؤال مش إذا كان فيه اتنين متطابقين بل كام واحد.'))
      + kpis([
        [T('Keys','المفاتيح'), keyU(s.keys,0), T('in circulation','متداولة')],
        [T('Expected pairs','الأزواج المتوقعة'), pairU(c.pairs,1), T('that cross','بتتقاطع')],
        [T('Chance of one','فرصة وجود زوج'), chanceTxt(c.chance), T('at least one','واحد على الأقل')],
        [T('Half a chance','فرصة النص'), keyU(c.half,0), T('of the space','من المساحة')]
      ]);
    noteK.textContent = T('With your numbers: pairs = '+q(s.keys,0)+' × '+q(s.keys-1,0)+' ÷ (2 × '+q(c.valid,0)+') = '+q(c.pairs,2)+'. Chance = 1 − e^(−'+q(c.pairs,2)+') = '+(c.chance>=0.9995?'as good as 1':q(c.chance*100,1)+'%')+'.',
      'بأرقامك: الأزواج = '+LTR(q(s.keys,0)+' × '+q(s.keys-1,0)+' ÷ (2 × '+q(c.valid,0)+') = '+q(c.pairs,2))+'. والفرصة = '+LTR('1 − e^(−'+q(c.pairs,2)+')')+' = '+(c.chance>=0.9995?'قريبة من 1':q(c.chance*100,1)+'%')+'.');
    var list=[25,50,100,200,500], kr=[];
    list.forEach(function(k){
      kr.push([{t:keyU(k,0),hl:Math.abs(k-s.keys)<0.01},{t:pairU(expectedPairs(k,c.valid),2),n:1},{t:chanceTxt(chanceOfPair(k,c.valid)),n:1},{t:q(c.valid/k,0),n:1}]);
    });
    wrapK.innerHTML = table([T('Keys','المفاتيح'),T('Expected pairs','الأزواج المتوقعة'),T('Chance of one','فرصة وجود زوج'),T('Bittings a key','تعريقة لكل مفتاح')],kr);
  }

  function renderSystem(s){
    var c=calc(s);
    outY.innerHTML = verdict(c.lockShare>10?'v-warn':'v-ok', T('The system','النظام'),
        T(q(s.locks,0)+' locks take '+pc(c.lockShare,1)+' of the space, so about '+pairU(c.lockPairs,1)+' of them open each other: the chance is '+chanceTxt(c.lockChance)+'.',
          q(s.locks,0)+' قفل بياخدوا '+pc(c.lockShare,1)+' من المساحة، يعني حوالي '+pairU(c.lockPairs,1)+' منهم بيفتحوا على بعض: والفرصة '+chanceTxt(c.lockChance)+'.'),
        T('The fix is one more cut: the same '+lockU(s.locks,0)+' on '+q(s.cuts+1,0)+' cuts sit in '+q(validSpace(s.cuts+1,s.depths,s.macs),0)+' bittings and the half chance moves to '+keyU(keysForHalf(validSpace(s.cuts+1,s.depths,s.macs)),0)+'. That is what to ask for when a system grows past a couple of hundred doors.',
          'الحل تعريقة زيادة: نفس '+lockU(s.locks,0)+' على '+q(s.cuts+1,0)+' تعريقات بتقعد في '+q(validSpace(s.cuts+1,s.depths,s.macs),0)+' تعريقة، وفرصة النص تتنقل لـ'+keyU(keysForHalf(validSpace(s.cuts+1,s.depths,s.macs)),0)+'. ده اللي تطلبه لما النظام يكبر عن كام مية باب.'))
      + kpis([
        [T('Locks','الأقفال'), lockU(s.locks,0), T('to key differently','كل واحد بمفتاح')],
        [T('Share of space','نصيب المساحة'), pc(c.lockShare,1), q(c.valid,0)+T(' bittings',' تعريقة')],
        [T('Expected pairs','الأزواج المتوقعة'), pairU(c.lockPairs,1), T('between locks','بين الأقفال')],
        [T('Chance of one','فرصة وجود زوج'), chanceTxt(c.lockChance), T('at least one','واحد على الأقل')]
      ]);
    noteY.textContent = T('With your numbers: '+q(s.locks,0)+' ÷ '+q(c.valid,0)+' = '+q(c.lockShare,2)+'% of the space. Pairs = '+q(s.locks,0)+' × '+q(s.locks-1,0)+' ÷ (2 × '+q(c.valid,0)+') = '+q(c.lockPairs,2)+'. With one more cut the space is '+q(validSpace(s.cuts+1,s.depths,s.macs),0)+'.',
      'بأرقامك: '+q(s.locks,0)+' ÷ '+q(c.valid,0)+' = '+q(c.lockShare,2)+'% من المساحة. والأزواج = '+q(s.locks,0)+' × '+q(s.locks-1,0)+' ÷ (2 × '+q(c.valid,0)+') = '+q(c.lockPairs,2)+'. وتعريقة زيادة تخلي المساحة '+q(validSpace(s.cuts+1,s.depths,s.macs),0)+'.');
    var cutsList=[4,5,6,7], yr=[];
    cutsList.forEach(function(k){
      var v=validSpace(k,s.depths,s.macs), p=expectedPairs(s.locks,v);
      yr.push([{t:q(k,0),hl:Math.abs(k-s.cuts)<0.01},{t:q(v,0),n:1},{t:pc(v>0?s.locks/v*100:0,1),n:1},{t:pairU(p,2),n:1},{t:keyU(keysForHalf(v),0),n:1}]);
    });
    wrapY.innerHTML = table([T('Cuts','التعريقات'),T('Usable','صالحة'),T('Your locks use','نصيب أقفالك'),T('Expected pairs','الأزواج المتوقعة'),T('Half a chance','فرصة النص')],yr);
  }

  function render(){
    var s=read();
    renderSpace(s); renderKeys(s); renderSystem(s);
  }

  document.getElementById('tabs').addEventListener('click',function(e){
    var b=e.target.closest('button[data-tab]'); if(!b) return;
    state.tab=b.getAttribute('data-tab');
    ['space','keys','system'].forEach(function(k){
      document.getElementById('pane-'+k).hidden = (k!==state.tab);
      var btn=document.querySelector('#tabs button[data-tab="'+k+'"]');
      if(btn) btn.setAttribute('aria-pressed', k===state.tab?'true':'false');
    });
  });
  [elCuts,elDepths,elMacs,elKeys,elLocks].forEach(function(el){ el.addEventListener('input',render); });
  document.addEventListener('langchange',render);

  var qtab=new URLSearchParams(location.search).get('tab');
  if(qtab && ['space','keys','system'].indexOf(qtab)>=0){
    var btn=document.querySelector('#tabs button[data-tab="'+qtab+'"]');
    if(btn) btn.click();
  }
  render();
})();
