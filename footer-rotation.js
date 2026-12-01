/* A calm half-turn around the vertical axis, inspired by the reference footer. */
(() => {
  const portrait=document.querySelector('.footer-portrait');
  const rotor=portrait?.querySelector('.footer-photo-rotor');
  if(!rotor)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false,timer=null,animation=null,angle=0;
  const allowed=()=>visible&&!document.hidden&&!motion.matches;
  function schedule(){
    clearTimeout(timer);timer=null;
    if(allowed()&&!animation)timer=setTimeout(turn,2800/1.5);
  }
  function turn(){
    timer=null;
    if(!allowed())return;
    animation=rotor.animate([
      {transform:`rotateY(${angle}deg)`},
      {transform:`rotateY(${angle+180}deg)`},
    ],{duration:1400,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'});
    const current=animation;
    current.finished.then(()=>{
      angle=(angle+180)%360;
      rotor.style.transform=`rotateY(${angle}deg)`;
      current.cancel();animation=null;schedule();
    }).catch(()=>{});
  }
  function sync(){
    clearTimeout(timer);timer=null;
    if(motion.matches){
      animation?.cancel();animation=null;angle=0;rotor.style.transform='';return;
    }
    if(animation){allowed()?animation.play():animation.pause();}
    else schedule();
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{threshold:0}).observe(portrait);
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',sync);
  window.addEventListener('pagehide',()=>{clearTimeout(timer);animation?.pause();});
  window.addEventListener('pageshow',sync);
})();
