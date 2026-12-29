(function(){
  var L=function(){return document.documentElement.lang==='ar'?'ar':'en';};
  var T=function(en,ar){return L()==='ar'?ar:en;};
  var ISOc='\u2066', ISOE='\u2069';
  function num(v,d){
    if(!isFinite(v)) return '—';
    var s=Number(v).toFixed(d==null?0:d);
    var p=s.split('.'); p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');
    return p.join('.');
  }
  function q(v,d){ var s=num(v,d); return L()==='ar'?ISOc+s+ISOE:s; }
  function iso(x){ return L()==='ar'?ISOc+x+ISOE:x; }
  function unit(v,d,u_en,u_ar){ return iso(num(v,d)+(L()==='ar'?u_ar:u_en)); }

  var KEYS=[
    {n:'C',pc:0,l:0},{n:'Db',pc:1,l:1},{n:'D',pc:2,l:1},{n:'Eb',pc:3,l:2},
    {n:'E',pc:4,l:2},{n:'F',pc:5,l:3},{n:'F#',pc:6,l:3},{n:'G',pc:7,l:4},
    {n:'Ab',pc:8,l:5},{n:'A',pc:9,l:5},{n:'Bb',pc:10,l:6},{n:'B',pc:11,l:6}
  ];
  var QUAL=['','m','m','','','m','dim'];
  var ROMAN=['I','ii','iii','IV','V','vi','vii°'];

  function scaleNotes(key){
    var letters=['C','D','E','F','G','A','B'];
    var natural=[0,2,4,5,7,9,11];
    var iv=[0,2,4,5,7,9,11];
    var out=[];
    for(var i=0;i<7;i++){
      var li=(key.l+i)%7;
      var target=(key.pc+iv[i])%12;
      var diff=(((target-natural[li]+6)%12)+12)%12-6;
      var acc=diff===0?'':(diff>0?new Array(diff+1).join('#'):new Array(-diff+1).join('b'));
      out.push(letters[li]+acc);
    }
    return out;
  }
  function chords(key){
    var n=scaleNotes(key), out=[];
    for(var i=0;i<7;i++) out.push(n[i]+QUAL[i]);
    return out;
  }

  var b0El=document.getElementById('b0'), b1El=document.getElementById('b1'), stepEl=document.getElementById('step');
  var mpEl=document.getElementById('mp'), dayEl=document.getElementById('day');
  var shapeEl=document.getElementById('shape'), hearEl=document.getElementById('hear');
  var bpmEl=document.getElementById('bpm'), beatsEl=document.getElementById('beats'), barsEl=document.getElementById('bars');
  var outT=document.getElementById('out-tempo'), noteT=document.getElementById('tempoNote'), wrapT=document.getElementById('tempoWrap');
  var outC=document.getElementById('out-capo'), noteC=document.getElementById('capoNote'), wrapC=document.getElementById('capoWrap');
  var outTi=document.getElementById('out-time'), noteTi=document.getElementById('timeNote'), wrapTi=document.getElementById('timeWrap');
  var state={tab:'tempo'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }

  KEYS.forEach(function(k){
    var o1=document.createElement('option'); o1.value=k.n; o1.textContent=k.n; shapeEl.appendChild(o1);
    var o2=document.createElement('option'); o2.value=k.n; o2.textContent=k.n; hearEl.appendChild(o2);
  });
  shapeEl.value='C'; hearEl.value='Eb';

  function renderTempo(){
    var a=parseFloat(b0El.value), b=parseFloat(b1El.value), st=parseFloat(stepEl.value), mp=parseFloat(mpEl.value), day=parseFloat(dayEl.value);
    if(!(a>0)) a=60; if(!(b>0)) b=120; if(!(st>0)) st=4; if(!(mp>0)) mp=5; if(!(day>0)) day=20;
    var diff=b-a;
    var steps=diff>0?Math.ceil(diff/st):0;
    var total=steps*mp;
    var days=total>0?Math.ceil(total/day):0;
    var cls = steps===0?'v-warn':(diff/st<=20?'v-ok':'v-warn');
    var head = steps===0
      ? T('The target is at or below where you already play, so there is nothing to climb.','الهدف عند سرعتك أو أقل، فمفيش سلّم تطلعه.')
      : T(num(steps,0)+' steps and '+num(total,0)+' minutes to get from '+num(a,0)+' to '+num(b,0)+' bpm.',
          q(steps,0)+' خطوة و'+q(total,0)+' دقيقة عشان توصل من '+q(a,0)+' لـ'+q(b,0)+' bpm.');
    var sub = steps===0
      ? T('Raise the target above '+num(a,0)+' bpm to get a ladder.','ارفع الهدف فوق '+q(a,0)+' bpm عشان يطلع سلّم.')
      : T('Each step is '+num(st,0)+' bpm and takes '+num(mp,0)+' minutes. At '+num(day,0)+' minutes a day the climb fills '+num(days,0)+' practice days.',
          'كل خطوة '+q(st,0)+' bpm وبتاخد '+q(mp,0)+' دقيقة. على '+q(day,0)+' دقيقة في اليوم السلّم بيملأ '+q(days,0)+' يوم تمرين.');
    outT.innerHTML=verdict(cls, T('TEMPO','السرعة'), head, sub)+
      kpis([
        [T('Steps','الخطوات'), q(steps,0)],
        [T('Playing minutes','دقايق العزف'), unit(total,0,' min',' دقيقة')],
        [T('Practice days','أيام التمرين'), q(days,0), T('at '+num(day,0)+' a day','على '+num(day,0)+' في اليوم')],
        [T('Last step','آخر خطوة'), unit(a+steps*st,0,' bpm',' bpm'), T('your target is '+num(b,0),'هدفك '+num(b,0))],
        [T('Per minute of playing','لكل دقيقة عزف'), unit(st/mp,2,' bpm',' bpm'), T('speed gained','سرعة مكتسبة')]
      ]);
    noteT.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      (L()==='ar'
        ? '('+q(b,0)+' − '+q(a,0)+') ÷ '+q(st,0)+' = '+q(steps,0)+' خطوة. × '+q(mp,0)+' دقيقة = '+q(total,0)+' دقيقة. ÷ '+q(day,0)+' في اليوم = '+q(days,0)+' يوم.'
        : '('+num(b,0)+' minus '+num(a,0)+') divided by '+num(st,0)+' is '+num(steps,0)+' steps. Times '+num(mp,0)+' minutes is '+num(total,0)+' minutes. Divided by '+num(day,0)+' a day is '+num(days,0)+' practice days.');
    if(steps===0){ wrapT.innerHTML=''; return; }
    var rows=[], show=Math.min(steps,40), cum=0;
    for(var i=1;i<=show;i++){
      cum+=mp;
      var bpm=a+i*st;
      rows.push('<tr><td class="n">'+q(i,0)+'</td><td class="n">'+unit(bpm,0,' bpm',' bpm')+'</td><td class="n">'+unit(cum,0,' min',' دقيقة')+'</td><td class="n">'+unit(Math.floor((cum-1)/day)+1,0,' day',' يوم')+'</td></tr>');
    }
    wrapT.innerHTML='<table class="tbl"><thead><tr><th>'+T('Step','الخطوة')+'</th><th>'+T('Tempo','السرعة')+'</th><th>'+T('Minutes in','دقايق متراكمة')+'</th><th>'+T('Practice day','يوم التمرين')+'</th></tr></thead><tbody>'+
      rows.join('')+'</tbody></table>'+
      '<p class="note">'+T((steps>show?'First '+num(show,0)+' of '+num(steps,0)+' steps. ':'')+'Play each rung clean before the next one. If a step falls apart, drop two rungs and climb again, which costs less than forcing the one above.','كل درجة تتلعب نضيف قبل اللي بعدها. لو درجة اتفككت، انزل درجتين واطلع تاني، ده أرخص من إنك تغصب على اللي فوقها.')+'</p>';
  }

  function keyByName(n){ for(var i=0;i<KEYS.length;i++){ if(KEYS[i].n===n) return KEYS[i]; } return KEYS[0]; }

  function renderCapo(){
    var sk=keyByName(shapeEl.value), hk=keyByName(hearEl.value);
    var capo=((hk.pc-sk.pc)%12+12)%12;
    var shapes=chords(sk), heard=chords(hk);
    var cls = capo===0?'v-ok':(capo<=7?'v-ok':'v-warn');
    var head = capo===0
      ? T('No capo: '+sk.n+' shapes already sound in '+hk.n+'.','مفيش كابو: أشكال '+iso(sk.n)+' بتطلع '+iso(hk.n)+' أصلًا.')
      : T('Capo on fret '+num(capo,0)+': play '+sk.n+' shapes and you hear '+hk.n+'.',
          'الكابو على fret '+q(capo,0)+': اعزف أشكال '+iso(sk.n)+' وهتسمع '+iso(hk.n)+'.');
    var sub = capo===0
      ? T('Same key, same chords, nothing moves.','نفس المقام ونفس الكوردات، مفيش حاجة بتتحرك.')
      : T('Every shape rises '+num(capo,0)+' semitones, so the whole progression arrives '+num(capo,0)+' semitones higher and still fits.',
          'كل شكل بيطلع '+q(capo,0)+' نصّة، فالتتابع كله بيوصل أعلى بـ'+q(capo,0)+' نصّة ولسه ماشي.');
    outC.innerHTML=verdict(cls, T('CAPO','الكابو'), head, sub)+
      kpis([
        [T('Capo fret','درجة الكابو'), capo===0?T('none','بدون'):q(capo,0)],
        [T('Semitones up','نصّات لفوق'), q(capo,0)],
        [T('Shapes','الأشكال'), iso(sk.n)],
        [T('Sounds as','بيطلع'), iso(hk.n)],
        [T('Chord shapes needed','عدد الأشكال'), q(7,0), T('the whole key','المقام كله')]
      ]);
    noteC.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      (L()==='ar'
        ? iso(hk.n)+' − '+iso(sk.n)+' = '+q(capo,0)+' نصّة، فالـfret هو '+q(capo,0)+'. الأشكال: '+iso(shapes.join(' '))+'. واللي بيتسمع: '+iso(heard.join(' '))+'.'
        : hk.n+' minus '+sk.n+' is '+num(capo,0)+' semitones, so the fret is '+num(capo,0)+'. The shapes are '+shapes.join(' ')+' and they sound as '+heard.join(' ')+'.');
    wrapC.innerHTML='<table class="tbl"><thead><tr><th>'+T('Degree','الدرجة')+'</th><th>'+T('Shape you finger','الشكل اللي بتعمله')+'</th><th>'+T('Chord you hear','الكورد اللي بتسمعه')+'</th></tr></thead><tbody>'+
      ROMAN.map(function(r,i){
        return '<tr><td class="n">'+iso(r)+'</td><td class="n">'+iso(shapes[i])+'</td><td class="n">'+iso(heard[i])+'</td></tr>';
      }).join('')+'</tbody></table>'+
      '<p class="note">'+T('A capo above fret 7 gets cramped and the guitar sounds thin; a lower key or a different shape set is usually better.','كابو فوق fret 7 بيضيّق الإيد والصوت بيبقى رفيع؛ مقام أقل أو أشكال تانية عادة أحسن.')+'</p>';
  }

  function renderTime(){
    var bpm=parseFloat(bpmEl.value), beats=parseFloat(beatsEl.value), bars=parseFloat(barsEl.value);
    if(!(bpm>0)) bpm=100; if(!(beats>0)) beats=4; if(!(bars>0)) bars=16;
    var beat=60000/bpm;
    var bar=beat*beats;
    var total=bar*bars;
    var rows=[
      [T('Whole note','نوتة كاملة'),4,beat*4],
      [T('Half note','نص نوتة'),2,beat*2],
      [T('Quarter note (the beat)','نوارة (الضربة)'),1,beat],
      [T('Dotted quarter','نوارة منقوطة'),1.5,beat*1.5],
      [T('Eighth note','تامنة'),0.5,beat*0.5],
      [T('Dotted eighth (classic delay)','تامنة منقوطة (دلي كلاسيك)'),0.75,beat*0.75],
      [T('Eighth triplet','تريبلت تامنة'),1/3,beat/3],
      [T('Sixteenth note','سادسة عشر'),0.25,beat/4]
    ];
    var cls = total>60000?'v-warn':'v-ok';
    var head=T('One beat is '+num(beat,0)+' ms, and '+num(bars,0)+' bars of '+num(beats,0)+'/4 take '+num(total/1000,1)+' seconds.',
               'النوارة '+q(beat,0)+' ملي ثانية، و'+q(bars,0)+' مازورة على '+q(beats,0)+'/4 بتاخد '+q(total/1000,1)+' ثانية.');
    var sub=T('At '+num(bpm,0)+' bpm a delay set to '+num(beat*0.75,0)+' ms (dotted eighth) falls between the beats, and '+num(beat*0.5,0)+' ms (eighth) doubles the pulse.',
              'على '+q(bpm,0)+' bpm، دلي على '+q(beat*0.75,0)+' ملي (تامنة منقوطة) بيقع بين الضربات، و'+q(beat*0.5,0)+' ملي (تامنة) بيضاعف النبض.');
    outTi.innerHTML=verdict(cls, T('TIME','الوقت'), head, sub)+
      kpis([
        [T('Beat','الضربة'), unit(beat,0,' ms',' ملي')],
        [T('Bar','المازورة'), unit(bar,0,' ms',' ملي')],
        [T('Section','الجزء'), unit(total/1000,1,' s',' ثانية')],
        [T('Dotted eighth','تامنة منقوطة'), unit(beat*0.75,0,' ms',' ملي')],
        [T('Sixteenth','سادسة عشر'), unit(beat/4,0,' ms',' ملي')]
      ]);
    noteTi.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      (L()==='ar'
        ? '60000 ÷ '+q(bpm,0)+' = '+q(beat,0)+' ملي للضربة. × '+q(beats,0)+' = '+q(bar,0)+' ملي للمازورة. × '+q(bars,0)+' = '+q(total,0)+' ملي = '+q(total/1000,1)+' ثانية.'
        : '60000 divided by '+num(bpm,0)+' is '+num(beat,0)+' ms per beat. Times '+num(beats,0)+' is '+num(bar,0)+' ms per bar. Times '+num(bars,0)+' is '+num(total,0)+' ms, which is '+num(total/1000,1)+' seconds.');
    wrapTi.innerHTML='<table class="tbl"><thead><tr><th>'+T('Note value','قيمة النوتة')+'</th><th>'+T('Beats','نوارات')+'</th><th>'+T('Milliseconds','ملي ثانية')+'</th></tr></thead><tbody>'+
      rows.map(function(r){
        return '<tr><td>'+r[0]+'</td><td class="n">'+q(r[1],(r[1]%1)?2:0)+'</td><td class="n">'+q(r[2],0)+'</td></tr>';
      }).join('')+'</tbody></table>'+
      '<p class="note">'+T('Halve the tempo and every number doubles; double it and they halve. A tap tempo that lands on a number near one of these rows is the tempo you meant.','لو السرعة اتقسمت على اتنين كل الأرقام بتتضاعف، ولو اتضاعفت كلها بتتقسم. التاب تمبو اللي بيقع قريب من رقم من دول هو السرعة اللي قصدتها.')+'</p>';
  }

  function render(){
    if(state.tab==='tempo') renderTempo();
    if(state.tab==='capo') renderCapo();
    if(state.tab==='time') renderTime();
  }
  function show(tab){
    state.tab=tab;
    ['tempo','capo','time'].forEach(function(k){ document.getElementById('pane-'+k).hidden=(k!==tab); });
    Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
      b.setAttribute('aria-pressed', b.getAttribute('data-tab')===tab?'true':'false');
    });
    render();
  }
  Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
    b.addEventListener('click',function(){ show(b.getAttribute('data-tab')); });
  });
  [b0El,b1El,stepEl,mpEl,dayEl,shapeEl,hearEl,bpmEl,beatsEl,barsEl].forEach(function(el){
    el.addEventListener('input',render); el.addEventListener('change',render);
  });
  document.addEventListener('langchange',function(){ render(); });

  var wanted=new URLSearchParams(location.search).get('tab');
  show(wanted==='capo'||wanted==='time'?wanted:'tempo');
})();
