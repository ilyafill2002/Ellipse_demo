/* Scroll-driven gallery: a sticky viewport, three layered scenes. */
(() => {
  const gallery=document.querySelector('.atmosphere-gallery');
  if(!gallery)return;
  const slides=[...gallery.querySelectorAll('.atmosphere-slide')];
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const viewport=document.createElement('div');
  viewport.className='atmosphere-viewport';
  slides.forEach(slide=>viewport.append(slide));
  gallery.append(viewport);
  const clamp=value=>Math.max(0,Math.min(1,value));
  const smooth=value=>value*value*(3-2*value);
  let frame=0;
  let active=-1;
  function render(){
    frame=0;
    if(motion.matches){
      gallery.classList.remove('is-scroll-gallery');
      slides.forEach(slide=>{
        slide.style.cssText='';slide.inert=false;slide.removeAttribute('aria-hidden');
      });
      return;
    }
    gallery.classList.add('is-scroll-gallery');
    const height=viewport.clientHeight;
    if(!height)return;
    const scroll=-gallery.getBoundingClientRect().top/height;
    const titleDistance=Math.min(280,Math.max(80,viewport.clientWidth*.2));
    // Pause on each scene, then blend to the next over 40% of a viewport.
    const first=smooth(clamp((scroll-.65)/.4));
    const second=smooth(clamp((scroll-1.65)/.4));
    const weights=[1-first,first*(1-second),second];
    const nextActive=weights.indexOf(Math.max(...weights));
    slides.forEach((slide,index)=>{
      const weight=weights[index];
      const entering=index>0&&(index===1?second===0: true);
      const offset=(1-weight)*(entering?40:-32);
      const titleShift=(1-weight)*(entering?-1:1)*titleDistance;
      slide.style.setProperty('--title-top-x',`${titleShift}px`);
      slide.style.setProperty('--title-bottom-x',`${-titleShift}px`);
      slide.style.opacity=String(weight);
      slide.style.visibility=weight>0?'visible':'hidden';
      slide.style.setProperty('--scene-offset',`${offset}px`);
      slide.style.setProperty('--scene-scale',String(1+(1-weight)*.045));
      slide.style.setProperty('--scene-drift',`${(1-weight)*(entering?2:-2)}%`);
      slide.inert=index!==nextActive;
      slide.setAttribute('aria-hidden',String(index!==nextActive));
      slide.style.pointerEvents=index===nextActive?'auto':'none';
    });
    if(nextActive!==active){
      active=nextActive;gallery.dataset.activeSlide=String(active+1);
    }
  }
  function requestRender(){if(!frame)frame=requestAnimationFrame(render);}
  window.addEventListener('scroll',requestRender,{passive:true});
  window.addEventListener('resize',requestRender,{passive:true});
  window.addEventListener('pageshow',requestRender);
  motion.addEventListener('change',requestRender);
  render();
})();
