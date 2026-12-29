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

  var spEl=document.getElementById('species'), ageEl=document.getElementById('age'), wtEl=document.getElementById('wt');
  var actEl=document.getElementById('act'), kcalEl=document.getElementById('kcal'), mealsEl=document.getElementById('meals');
  var outA=document.getElementById('out-age'), noteA=document.getElementById('ageNote'), wrapA=document.getElementById('ageWrap');
  var outF=document.getElementById('out-food'), noteF=document.getElementById('foodNote'), wrapF=document.getElementById('foodWrap');
  var outC=document.getElementById('out-care'), noteC=document.getElementById('careNote'), wrapC=document.getElementById('careWrap');
  var state={tab:'age'};

  function kpis(rows){
    return '<div class="kpis">'+rows.map(function(r){return '<div class="kpi"><span>'+r[0]+'</span><strong>'+r[1]+'</strong>'+(r[2]?'<small>'+r[2]+'</small>':'')+'</div>';}).join('')+'</div>';
  }
  function verdict(cls,badge,h,p){
    return '<div class="verdict '+cls+'"><span class="badge">'+badge+'</span><div><h3>'+h+'</h3>'+(p?'<p>'+p+'</p>':'')+'</div></div>';
  }
  function read(){
    var sp=spEl.value==='cat'?'cat':'dog';
    var age=parseFloat(ageEl.value); if(!(age>0)) age=3;
    var wt=parseFloat(wtEl.value); if(!(wt>0)) wt=15;
    var act=parseFloat(actEl.value); if(!(act>0)) act=1.6;
    var kcal=parseFloat(kcalEl.value); if(!(kcal>0)) kcal=360;
    var meals=parseFloat(mealsEl.value); if(!(meals>0)) meals=2;
    return {sp:sp,age:age,wt:wt,act:act,kcal:kcal,meals:meals};
  }
  function dogSize(wt){ return wt<10?'small':(wt<=25?'medium':'large'); }
  function humanYears(sp,age,wt){
    if(sp==='cat'){
      if(age<=1) return 15*age;
      if(age<=2) return 15+9*(age-1);
      return 24+4*(age-2);
    }
    var per=dogSize(wt)==='small'?4:(dogSize(wt)==='medium'?5:6);
    if(age<=1) return 15*age;
    if(age<=2) return 15+9*(age-1);
    return 24+per*(age-2);
  }
  function lifeStage(sp,age){
    if(sp==='cat'){
      if(age<1) return T('kitten','قطة صغيرة');
      if(age<2) return T('young','صغير');
      if(age<7) return T('adult','بالغ');
      if(age<11) return T('mature','كبير شوية');
      return T('senior','مسنّ');
    }
    if(age<1) return T('puppy','جرو');
    if(age<2) return T('adolescent','مراهق');
    if(age<7) return T('adult','بالغ');
    if(age<10) return T('mature','كبير شوية');
    return T('senior','مسنّ');
  }

  function renderAge(){
    var d=read();
    var hy=humanYears(d.sp,d.age,d.wt);
    var size=dogSize(d.wt);
    var cls = d.age<1?'v-warn':'v-ok';
    var head=T('Your '+(d.sp==='cat'?'cat':'dog')+' is about '+num(hy,0)+' in human years.',
               (d.sp==='cat'?'قطك':'كلبك')+' عمره حوالي '+q(hy,0)+' سنة بشرية.');
    var sub = d.sp==='cat'
      ? T('First year 15, second another 9, then 4 for each year after. A cat of '+num(d.age,1)+' is '+lifeStage(d.sp,d.age)+'.',
          'السنة الأولى 15، والتانية 9 كمان، وبعدها 4 لكل سنة. قط عنده '+q(d.age,1)+' سنة = '+lifeStage(d.sp,d.age)+'.')
      : T('First year 15, second another 9, then '+num(size==='small'?4:(size==='medium'?5:6),0)+' for each year after, because it is a '+size+' dog. That is '+lifeStage(d.sp,d.age)+'.',
          'السنة الأولى 15، والتانية 9 كمان، وبعدها '+q(size==='small'?4:(size==='medium'?5:6),0)+' لكل سنة، لأنه كلب '+T(size==='small'?'small':(size==='medium'?'medium':'large'),size==='small'?'صغير':(size==='medium'?'متوسط':'كبير'))+'. وده '+lifeStage(d.sp,d.age)+'.');
    outA.innerHTML=verdict(cls, T('AGE','العمر'), head, sub)+
      kpis([
        [T('Human years','سنين بشرية'), q(hy,0)],
        [T('Pet years','سنين الحيوان'), unit(d.age,1,' yr',' سنة')],
        [T('Life stage','مرحلة العمر'), lifeStage(d.sp,d.age)],
        [T('Seven times table','قاعدة السبعة'), q(d.age*7,0), T('the old rule','القاعدة القديمة')],
        [T('Years past 1','سنين بعد السنة الأولى'), unit(Math.max(0,d.age-1),1,' yr',' سنة')]
      ]);
    noteA.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      (L()==='ar'
        ? (d.age<=1 ? '15 × '+q(d.age,1)+' = '+q(hy,0)+' سنة.' : '15 + 9 + '+(d.sp==='cat'?'4':q(size==='small'?4:(size==='medium'?5:6),0))+' × ('+q(d.age,1)+' − 2) = '+q(hy,0)+' سنة.')
        : (d.age<=1 ? '15 times '+num(d.age,1)+' is '+num(hy,0)+' human years.' : '15 plus 9 plus '+(d.sp==='cat'?'4':num(size==='small'?4:(size==='medium'?5:6),0))+' times ('+num(d.age,1)+' minus 2) is '+num(hy,0)+' human years.'));
    var rows=[];
    var maxAge = d.sp==='cat'?18:15;
    for(var a=1;a<=maxAge;a++){
      rows.push('<tr'+(a===Math.round(d.age)?' style="font-weight:700"':'')+'><td class="n">'+q(a,0)+'</td><td class="n">'+q(humanYears(d.sp,a,d.wt),0)+'</td><td>'+lifeStage(d.sp,a)+'</td></tr>');
    }
    wrapA.innerHTML='<table class="tbl"><thead><tr><th>'+T('Pet years','سنين الحيوان')+'</th><th>'+T('Human years','سنين بشرية')+'</th><th>'+T('Stage','المرحلة')+'</th></tr></thead><tbody>'+
      rows.join('')+'</tbody></table>'+
      '<p class="note">'+T('The bold row is your pet today. A '+(d.sp==='cat'?'cat':'dog')+' of '+num(d.age,1)+' is '+lifeStage(d.sp,d.age)+', which is why the food and exercise numbers change with age as well as size.','السطر العريض هو حيوانك النهاردة. '+(d.sp==='cat'?'قطة':'كلب')+' عنده '+num(d.age,1)+' سنة = '+lifeStage(d.sp,d.age)+'، وعشان كده أرقام الأكل والحركة بتتغير بالعمر زي الحجم.')+'</p>';
  }

  function renderFood(){
    var d=read();
    var rer=70*Math.pow(d.wt,0.75);
    var mer=rer*d.act;
    var grams=mer/d.kcal*100;
    var perMeal=grams/d.meals;
    var cls = d.act<=1.0?'v-warn':'v-ok';
    var head=T(num(grams,0)+' g of this food a day, '+num(perMeal,0)+' g in each of '+num(d.meals,0)+' meals.',
               q(grams,0)+' جم من الأكل ده في اليوم، '+q(perMeal,0)+' جم في كل وجبة من '+q(d.meals,0)+'.');
    var sub=T('That is '+num(mer,0)+' kcal a day for '+num(d.wt,1)+' kg. Resting energy alone is '+num(rer,0)+' kcal, and the activity factor '+num(d.act,1)+' lifts it.',
              'ده '+q(mer,0)+' سعر في اليوم لوزن '+q(d.wt,1)+' كجم. طاقة الراحة لوحدها '+q(rer,0)+' سعر، ومعامل النشاط '+q(d.act,1)+' بيرفعها.');
    outF.innerHTML=verdict(cls, T('FOOD','الأكل'), head, sub)+
      kpis([
        [T('Calories a day','سعرات في اليوم'), unit(mer,0,' kcal',' سعر')],
        [T('Grams a day','جرامات في اليوم'), unit(grams,0,' g',' جم')],
        [T('Per meal','في الوجبة'), unit(perMeal,0,' g',' جم')],
        [T('Resting energy','طاقة الراحة'), unit(rer,0,' kcal',' سعر')],
        [T('Activity factor','معامل النشاط'), q(d.act,1)]
      ]);
    noteF.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      (L()==='ar'
        ? '70 × '+q(d.wt,1)+'^0.75 = '+q(rer,0)+' سعر. × '+q(d.act,1)+' = '+q(mer,0)+' سعر. ÷ '+q(d.kcal,0)+' سعر لكل 100 جم × 100 = '+q(grams,0)+' جم.'
        : '70 times '+num(d.wt,1)+' to the power 0.75 is '+num(rer,0)+' kcal. Times '+num(d.act,1)+' is '+num(mer,0)+' kcal. Divided by '+num(d.kcal,0)+' kcal per 100 g, times 100, is '+num(grams,0)+' g.');
    var rows=[];
    [1.0,1.2,1.6,1.8,2.5,3.0].forEach(function(f){
      var g=rer*f/d.kcal*100;
      rows.push('<tr'+(Math.abs(f-d.act)<0.001?' style="font-weight:700"':'')+'><td class="n">'+q(f,1)+'</td><td class="n">'+q(rer*f,0)+'</td><td class="n">'+q(g,0)+'</td></tr>');
    });
    wrapF.innerHTML='<table class="tbl"><thead><tr><th>'+T('Activity factor','معامل النشاط')+'</th><th>'+T('Calories a day','سعرات في اليوم')+'</th><th>'+T('Grams a day','جرامات في اليوم')+'</th></tr></thead><tbody>'+
      rows.join('')+'</tbody></table>'+
      '<p class="note">'+T('The same '+num(d.wt,1)+' kg at six activity levels. The bag on the shelf gives one number for an average animal; this table is why yours may need more or less.','نفس '+num(d.wt,1)+' كجم على ست مستويات نشاط. الشنطة على الرف بتدّي رقم واحد لحيوان متوسط؛ الجدول ده بيوضح ليه حيوانك ممكن يحتاج أكتر أو أقل.')+'</p>';
  }

  function renderCare(){
    var d=read();
    var wLo=50*d.wt, wHi=60*d.wt;
    var size=dogSize(d.wt);
    var walk = d.sp==='cat' ? [15,20] : (size==='small'?[30,45]:(size==='medium'?[45,75]:[60,120]));
    var cls='v-ok';
    var head=T('Water: '+num(wLo,0)+' to '+num(wHi,0)+' ml a day. Exercise: '+num(walk[0],0)+' to '+num(walk[1],0)+' minutes.',
               'المية: من '+q(wLo,0)+' لـ'+q(wHi,0)+' ملي في اليوم. الحركة: من '+q(walk[0],0)+' لـ'+q(walk[1],0)+' دقيقة.');
    var sub = d.sp==='cat'
      ? T('Cats drink little by nature, so wet food counts towards the water and a bowl should always be within reach.','القطط بتشرب قليل بطبعها، فالأكل المعلّب بيتحسب من المية، والطبق لازم يكون في متناوله دايمًا.')
      : T('Split the exercise into '+(walk[1]>60?2:1)+' outings rather than one long one, and give water with the food.','اقسم الحركة على '+(walk[1]>60?2:1)+' خروجات بدل واحدة طويلة، وحط مية مع الأكل.');
    outC.innerHTML=verdict(cls, T('CARE','الرعاية'), head, sub)+
      kpis([
        [T('Water a day','مية في اليوم'), unit(wLo,0,' ml',' ملي'), T('up to '+num(wHi,0),'لحد '+num(wHi,0))],
        [T('Water per hour awake','مية في الساعة'), unit(wLo/16,0,' ml',' ملي')],
        [T('Exercise a day','حركة في اليوم'), unit(walk[1],0,' min',' دقيقة')],
        [T('Outings','خروجات'), q(d.sp==='cat'?2:(walk[1]>60?2:1),0)],
        [T('Weight','الوزن'), unit(d.wt,1,' kg',' كجم')]
      ]);
    noteC.innerHTML='<b>'+T('With your numbers: ','بأرقامك: ')+'</b>'+
      (L()==='ar'
        ? '50 × '+q(d.wt,1)+' = '+q(wLo,0)+' ملي، و60 × '+q(d.wt,1)+' = '+q(wHi,0)+' ملي في اليوم.'
        : '50 times '+num(d.wt,1)+' is '+num(wLo,0)+' ml and 60 times '+num(d.wt,1)+' is '+num(wHi,0)+' ml a day.');
    var rows=[[5,30,45],[10,30,45],[15,45,75],[25,45,75],[40,60,120]];
    wrapC.innerHTML='<table class="tbl"><thead><tr><th>'+T('Weight','الوزن')+'</th><th>'+T('Water a day','مية في اليوم')+'</th><th>'+T('Exercise a day','حركة في اليوم')+'</th></tr></thead><tbody>'+
      rows.map(function(r){
        var mark=(r[0]===Math.round(d.wt));
        return '<tr'+(mark?' style="font-weight:700"':'')+'><td class="n">'+unit(r[0],0,' kg',' كجم')+'</td><td class="n">'+iso(num(50*r[0],0)+'–'+num(60*r[0],0)+(L()==='ar'?' ملي':' ml'))+'</td><td class="n">'+iso(num(r[1],0)+'–'+num(r[2],0)+(L()==='ar'?' دقيقة':' min'))+'</td></tr>';
      }).join('')+'</tbody></table>'+
      '<p class="note">'+T('Exercise figures are for dogs; a cat gets its movement from play, 15 to 20 minutes a day with something to chase.','أرقام الحركة للكلاب؛ القط بياخد حركته من اللعب، 15 لـ20 دقيقة في اليوم بحاجة يجري وراها.')+'</p>';
  }

  function render(){
    if(state.tab==='age') renderAge();
    if(state.tab==='food') renderFood();
    if(state.tab==='care') renderCare();
  }
  function show(tab){
    state.tab=tab;
    ['age','food','care'].forEach(function(k){ document.getElementById('pane-'+k).hidden=(k!==tab); });
    Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
      b.setAttribute('aria-pressed', b.getAttribute('data-tab')===tab?'true':'false');
    });
    render();
  }
  Array.prototype.forEach.call(document.querySelectorAll('#tabs button'),function(b){
    b.addEventListener('click',function(){ show(b.getAttribute('data-tab')); });
  });
  [spEl,ageEl,wtEl,actEl,kcalEl,mealsEl].forEach(function(el){
    el.addEventListener('input',render); el.addEventListener('change',render);
  });
  document.addEventListener('langchange',function(){ render(); });

  var wanted=new URLSearchParams(location.search).get('tab');
  show(wanted==='food'||wanted==='care'?wanted:'age');
})();
