/* Figma parallax component: waves, shadow, wordmark and cocktail move together. */
(() => {
  const hero=document.querySelector('.hero');
  const scene=hero?.querySelector('.hero-scene');
  if(!scene)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,current=0,target=0,lastTime=0;
  function measure(){
    const rect=hero.getBoundingClientRect();
    const distance=Math.max(0,Math.min(rect.height,-rect.top));
    // Gentle upward drift while scrolling down, with a softer settling response.
    target=reduced.matches?0:-distance*.2;
    if(!frame){lastTime=0;frame=requestAnimationFrame(render);}
  }
  function render(time){
    frame=0;
    if(reduced.matches){current=target=0;scene.style.transform='';return;}
    const elapsed=lastTime?Math.min(50,time-lastTime):16.67;lastTime=time;
    current+=(target-current)*(1-Math.exp(-elapsed/130));
    if(Math.abs(target-current)<.05)current=target;
    scene.style.transform=`translate3d(0,${current.toFixed(3)}px,0)`;
    if(current!==target)frame=requestAnimationFrame(render);
  }
  window.addEventListener('scroll',measure,{passive:true});
  window.addEventListener('resize',measure,{passive:true});
  window.addEventListener('pageshow',measure);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)measure();});
  reduced.addEventListener('change',measure);
  measure();
})();
