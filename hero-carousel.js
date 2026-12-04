/* Figma cocktail_image variants, paired by shape with cocktail_shadow. */
(() => {
  const hero = document.querySelector('.hero');
  const cocktailTrack = document.querySelector('.hero-cocktail-track');
  const shadowTrack = document.querySelector('.hero-shadow-track');
  const status = document.querySelector('#hero-cocktail-status');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const url = name => `assets/${name}`;
  const variants = [
    {name:'round_2',shape:'round',label:'Коктейль с маракуйей'},
    {name:'triangular_1',shape:'triangular',label:'Коктейль в треугольном бокале'},
    {name:'round_1',shape:'round',label:'Кофейный коктейль'},
    {name:'triangular_2',shape:'triangular',label:'Второй коктейль в треугольном бокале'},
    {name:'round_3',shape:'round',label:'Светлый коктейль с оливкой'},
  ];
  function image(src){const img = new Image(); img.src=url(src); img.alt=''; img.draggable=false; return img;}
  function makeSlide(variant,isShadow=false) {
    const slide=document.createElement('div');
    slide.className='hero-carousel-slide';
    slide.dataset.variant=variant.name;
    slide.dataset.shape=variant.shape;
    if(isShadow){
      const shadow=image(`hero-shadow-${variant.shape}.svg`);
      shadow.className='cocktail-shadow';
      slide.append(shadow);
      return slide;
    }
    const stage=document.createElement('div');stage.className='cocktail-stage hero-variant-stage';
    const cocktail=image(`cocktail-${variant.name}.png`);
    cocktail.className='hero-cocktail-png';
    cocktail.width=640;cocktail.height=888;
    stage.append(cocktail);
    slide.append(stage);return slide;
  }
  const resources=new Map();
  function preload(variant){
    const names = [`cocktail-${variant.name}.png`,`hero-shadow-${variant.shape}.svg`];
    return Promise.all([...new Set(names)].map(name=>{
      if(!resources.has(name)){
        const img=image(name);
        resources.set(name,img.decode().then(()=>true).catch(()=>false));
      }
      return resources.get(name);
    }));
  }
  let index=0;
  let busy=false;
  let visible=false;
  let timer=0;
  const interval=2000;
  function canPlay(){return visible && !document.hidden && !motion.matches;}
  function schedule(){clearTimeout(timer);if(canPlay())timer=setTimeout(nextCocktail,interval);}
  function syncPlayback(){clearTimeout(timer);if(!busy)schedule();}
  let currentCocktail=makeSlide(variants[0]);
  let currentShadow=makeSlide(variants[0],true);
  cocktailTrack.replaceChildren(currentCocktail);shadowTrack.replaceChildren(currentShadow);
  hero.dataset.cocktail=variants[0].name;hero.dataset.shadow=variants[0].shape;
  variants.forEach(preload);
  async function nextCocktail(){
    if(busy)return;
    clearTimeout(timer);
    busy=true;
    const nextIndex=(index+1)%variants.length;
    const variant=variants[nextIndex];
    try{
      const loaded=await preload(variant);
      if(loaded.some(value=>!value)){
        status.textContent='Не удалось загрузить коктейль. Попробуйте ещё раз.';
        return;
      }
      if(!visible || document.hidden)return;
      const next=makeSlide(variant);
      const shadow=makeSlide(variant,true);
      next.style.transform='translate3d(110%,0,0)';shadow.style.transform='translate3d(110%,0,0)';
      cocktailTrack.append(next);shadowTrack.append(shadow);
      if(!motion.matches){
        const options={duration:1400,easing:'cubic-bezier(.65,0,.25,1)',fill:'forwards'};
        const animations=[
          currentCocktail.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d(-110%,0,0)'}],options),
          currentShadow.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d(-110%,0,0)'}],options),
          next.animate([{transform:'translate3d(110%,0,0)'},{transform:'translate3d(0,0,0)'}],options),
          shadow.animate([{transform:'translate3d(110%,0,0)'},{transform:'translate3d(0,0,0)'}],options),
        ];
        await Promise.all(animations.map(animation=>animation.finished));
        next.style.transform='';shadow.style.transform='';
        animations.forEach(animation=>animation.cancel());
      }else{next.style.transform='';shadow.style.transform='';}
      currentCocktail.remove();currentShadow.remove();
      currentCocktail=next;currentShadow=shadow;index=nextIndex;
      hero.dataset.cocktail=variant.name;hero.dataset.shadow=variant.shape;
      status.textContent=`${variant.label}. ${index+1} из ${variants.length}.`;
    }finally{busy=false;schedule();}
  }
  const observer=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    syncPlayback();
  },{threshold:0});
  observer.observe(hero);
  document.addEventListener('visibilitychange',syncPlayback);
  motion.addEventListener('change',syncPlayback);
  window.addEventListener('pagehide',()=>clearTimeout(timer));
  window.addEventListener('pageshow',syncPlayback);
  let pointer;
  hero.addEventListener('pointerdown',event=>{
    if(event.pointerType==='mouse'||event.target.closest('a,button,input,select'))return;
    pointer={x:event.clientX,y:event.clientY,id:event.pointerId};
  },{passive:true});
  hero.addEventListener('pointerup',event=>{
    if(!pointer||pointer.id!==event.pointerId)return;
    const dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;pointer=null;
    if(dx < -48 && Math.abs(dx)>Math.abs(dy)*1.25)nextCocktail();
  },{passive:true});
  hero.addEventListener('pointercancel',()=>{pointer=null;},{passive:true});
})();
