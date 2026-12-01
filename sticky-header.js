/* Fixed navigation becomes available after the hero section. */
(()=>{
 const hero=document.querySelector('.hero'),source=document.querySelector('.site-header');
 if(!hero||!source)return;
 const header=source.cloneNode(true);header.classList.add('sticky-header');header.setAttribute('aria-label','Закреплённая навигация');header.setAttribute('aria-hidden','true');header.inert=true;
 const menu=document.querySelector('#mobile-nav').cloneNode(true);menu.id='sticky-mobile-nav';menu.hidden=true;
 const toggle=header.querySelector('.mobile-toggle');toggle.setAttribute('aria-controls',menu.id);header.append(menu);document.body.append(header);
 function close(){menu.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Открыть меню');}
 toggle.addEventListener('click',()=>{const open=menu.hidden;menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');});
 header.querySelectorAll('a').forEach(link=>link.addEventListener('click',close));
 header.addEventListener('keydown',e=>{if(e.key==='Escape'){close();toggle.focus();}});
 let frame=0,shown=false;
 function render(){frame=0;const next=hero.getBoundingClientRect().bottom<=0;if(next===shown)return;shown=next;header.classList.toggle('is-visible',shown);header.inert=!shown;header.setAttribute('aria-hidden',String(!shown));if(!shown)close();}
 function request(){if(!frame)frame=requestAnimationFrame(render);}
 window.addEventListener('scroll',request,{passive:true});window.addEventListener('resize',request);window.addEventListener('pageshow',request);render();
})();
