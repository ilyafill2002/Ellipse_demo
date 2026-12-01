/* Expand the image's circular window, keeping the photo itself stationary. */
(() => {
  const section=document.querySelector('.invitation');
  if(!section)return;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const viewport=document.createElement('div');
  viewport.className='invitation-viewport';
  viewport.append(...section.children);
  section.append(viewport);
  let frame=0;
  const clamp=value=>Math.min(1,Math.max(0,value));
  function render(){
    frame=0;
    if(motion.matches){
      section.classList.remove('is-reveal');
      section.style.removeProperty('--reveal-radius');
      return;
    }
    section.classList.add('is-reveal');
    const width=viewport.clientWidth,height=viewport.clientHeight;
    if(!height)return;
    const progress=clamp(-section.getBoundingClientRect().top/(height*1.1));
    const eased=progress*progress*(3-2*progress);
    const initial=Math.max(70,Math.min(120,width*.06224));
    const full=Math.hypot(width,height)/2+2;
    section.style.setProperty('--reveal-radius',`${initial+(full-initial)*eased}px`);
    section.dataset.revealProgress=progress.toFixed(3);
  }
  function requestRender(){if(!frame)frame=requestAnimationFrame(render);}
  window.addEventListener('scroll',requestRender,{passive:true});
  window.addEventListener('resize',requestRender,{passive:true});
  window.addEventListener('pageshow',requestRender);
  motion.addEventListener('change',requestRender);
  render();
})();
