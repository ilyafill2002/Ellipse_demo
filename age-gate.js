/* Age confirmation in the HTTP cache, shown once the video block scrolls into view. */
(() => {
  const gate=document.querySelector('#age-gate');
  const film=document.querySelector('.brand-film');
  const tilt=gate?.querySelector('.age-tilt');
  if(!gate||!film||!tilt)return;
  const confirmUrl=new URL('/age-confirmed.txt',location.href);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const pointer=matchMedia('(hover:hover) and (pointer:fine)');
  let accepted=false;
  let known=false;
  let painted=false;
  try{localStorage.removeItem('ellipse-age-confirmed');}catch{}
  let scrollFrame=0,motionFrame=0;
  let targetX=0,targetY=0,currentX=0,currentY=0;
  let previousFocus=null;
  const top=gate.querySelector('#age-heading');
  const bottom=gate.querySelector('.age-bottom');
  const content=gate.querySelector('.age-content');
  function resetTilt(){
    targetX=targetY=currentX=currentY=0;
    cancelAnimationFrame(motionFrame);motionFrame=0;
    tilt.style.transform='';
  }
  function animateTilt(){
    motionFrame=0;
    if(!gate.open||reduced.matches||!pointer.matches){resetTilt();return;}
    currentX+=(targetX-currentX)*.15;
    currentY+=(targetY-currentY)*.15;
    // Reference: 1000px perspective, ±20px/5px drift, ±2.5°/5° tilt.
    tilt.style.transform=`translate3d(${-40*currentX}px,${-10*currentY}px,0) rotateX(${5*currentY}deg) rotateY(${-10*currentX}deg)`;
    if(Math.abs(targetX-currentX)+Math.abs(targetY-currentY)>.0001)motionFrame=requestAnimationFrame(animateTilt);
  }
  function queueTilt(){if(!motionFrame)motionFrame=requestAnimationFrame(animateTilt);}
  function show(){
    if(gate.open)return;
    previousFocus=document.activeElement;
    document.querySelector('.mobile-toggle')?.setAttribute('aria-expanded','false');
    const menu=document.querySelector('#mobile-nav');if(menu)menu.hidden=true;
    resetTilt();
    gate.showModal();
    film.querySelector('video')?.pause();
    document.body.classList.add('modal-open');
    gate.dispatchEvent(new Event('agegateopen'));
    if(!reduced.matches){
      const options={duration:1000,easing:'cubic-bezier(.77,0,.175,1)'};
      top.animate([{opacity:0,transform:'translate3d(0,72px,0)'},{opacity:1,transform:'translate3d(0,0,0)'}],options);
      bottom.animate([{opacity:0,transform:'translate3d(0,-72px,0)'},{opacity:1,transform:'translate3d(0,0,0)'}],options);
      content.animate([{opacity:0},{opacity:1}],{duration:800,delay:150,fill:'backwards'});
    }
  }
  function videoReached(){
    return film.getBoundingClientRect().top<=innerHeight*.5;
  }
  function checkBoundary(){
    scrollFrame=0;
    if(!painted||!known||accepted||gate.open||!videoReached())return;
    show();
  }
  function queueBoundary(){if(!scrollFrame)scrollFrame=requestAnimationFrame(checkBoundary);}
  window.addEventListener('scroll',queueBoundary,{passive:true});
  window.addEventListener('resize',queueBoundary,{passive:true});
  window.addEventListener('load',queueBoundary);
  window.addEventListener('pageshow',queueBoundary);
  gate.addEventListener('cancel',event=>event.preventDefault());
  gate.addEventListener('close',()=>{resetTilt();document.body.classList.remove('modal-open');});
  gate.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse'||reduced.matches||!pointer.matches)return;
    targetX=Math.max(-.5,Math.min(.5,event.clientX/innerWidth-.5));
    targetY=Math.max(-.5,Math.min(.5,event.clientY/innerHeight-.5));
    queueTilt();
  },{passive:true});
  gate.addEventListener('pointerleave',()=>{targetX=targetY=0;queueTilt();});
  reduced.addEventListener('change',resetTilt);
  async function confirmAge(){
    if(!gate.open||accepted)return;
    accepted=true;
    try{await fetch(confirmUrl,{cache:'reload',credentials:'same-origin'});}catch{}
    if(!gate.open)return;
    gate.close();
    if(previousFocus?.isConnected&&previousFocus!==document.body)previousFocus.focus({preventScroll:true});
  }
  function declineAge(){
    const feedback=document.querySelector('#age-feedback');
    const description=document.querySelector('#age-description');
    if(feedback)feedback.hidden=false;
    if(description)description.textContent='Мы будем рады видеть вас, когда вам исполнится 18 лет.';
  }
  gate.addEventListener('click',event=>{
    const nested=event.target.closest?.('button');
    const under=nested&&gate.contains(nested)?nested:document.elementFromPoint(event.clientX,event.clientY)?.closest?.('button');
    const button=under&&gate.contains(under)?under:null;
    if(button?.id==='age-yes')confirmAge();
    else if(button?.id==='age-no')declineAge();
  });
  document.querySelector('#age-reopen')?.addEventListener('click',()=>show());
  async function readConfirmation(){
    try{
      const response=await fetch(confirmUrl,{cache:'only-if-cached',mode:'same-origin',credentials:'same-origin'});
      accepted=response.ok&&(await response.text()).trim()==='yes';
    }catch{accepted=false;}
    known=true;
    queueBoundary();
  }
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    painted=true;
    queueBoundary();
  }));
  readConfirmation();
})();
