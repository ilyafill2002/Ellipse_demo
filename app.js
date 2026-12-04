const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const asset = file => `assets/${file}`;

const kitchen = [
  ['Хрустящие гёдза','Золотистая корочка · сочная начинка',420,'4783c.png','cover'],
  ['Запечённые роллы','Нежная начинка · румяная шапочка',630,'6086d.png','rolls'],
  ['Чизбургер с фри','Сочная котлета · сыр · свежие овощи',700,'02bad.png','burger'],
  ['Лосось с рукколой','Тонкие ломтики · свежая зелень',630,'e9629.png','cover'],
  ['Рис с креветками','Обжаренные креветки · овощи · кунжут',700,'908b0.png','rice'],
  ['Карамельный торт','Нежный крем · карамель · миндаль',420,'d0d49.png','cake'],
];
const bar = [
  ['Negroni','200 мл',650,'f6ba1.png'],
  ['Clover Club','120 мл',550,'cfaa4.png'],
  ['Whiskey Sour','120 мл',550,'b499b.png'],
  ['Aperol Spritz','350 мл',700,'bb7db.png'],
  ['Daiquiri','120 мл',550,'5286b.png'],
  ['Martini Fiero Tonic','350 мл',550,'de9a7.png'],
];
const aromas = [
  ['Зелёный дуэт','Кактус · лимонад · фейхоа · базилик',650,'46667.png'],
  ['Ягодный сад','Яблоко · вишня · малина',550,'afdb8.png'],
  ['Цитрусовая прохлада','Щавель · апельсин · мята · холодок',550,'487ef.png'],
  ['Ванильный латте','Кофе · молоко · ваниль',700,'c41d2.png'],
  ['Тропический закат','Манго · маракуйя · ананас · холодок',550,'bcdfd.png'],
  ['Вишнёвый десерт','Вишня · шоколад · ваниль · миндаль',550,'1ad54.png'],
];
const crops = {
  rolls:'width:112.5%;height:183.85%;left:-6.25%;top:-41.92%;object-fit:fill',
  burger:'height:138.52%;top:-2.11%;object-fit:fill',
  rice:'height:163.42%;top:-31.71%;object-fit:fill',
  cake:'height:138.52%;top:-25.98%;object-fit:fill',
};
function renderMenu(category) {
  const items = { kitchen, bar, aromas }[category];
  $('#aromas-intro').hidden = category !== 'aromas';
  $('#menu-panel').classList.toggle('is-aromas', category === 'aromas');
  $$('.menu-tabs button').forEach(button => {
    const selected = button.dataset.category === category;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
  });
  $('#menu-panel').setAttribute('aria-labelledby',`tab-${category}`);
  if (!items) {
    $('#menu-grid').className = 'menu-empty';
    $('#menu-grid').innerHTML = '<h3>Ваш обед в ELLIPSE</h3><p>Актуальные блюда и время бизнес-ланча уточните у команды заведения.</p><a class="button button-dark" href="tel:+79827330888">Позвонить в ELLIPSE ↗</a>';
    return;
  }
  $('#menu-grid').className = 'menu-grid';
  $('#menu-grid').innerHTML = items.map(([name,description,price,image,crop]) => `<article class="menu-card"><div class="card-media"><img src="${asset(image)}" alt="${name}" loading="lazy" width="576" height="624" ${crops[crop] ? `style="${crops[crop]}"`:''}></div><h3>${name}</h3><p>${description}</p>${category === "aromas" ? "" : `<span class="price">${price} ₽</span>`}</article>`).join('');
}
renderMenu('kitchen');
$$('.menu-tabs button').forEach((button,index,buttons) => {
  button.addEventListener('click',()=>renderMenu(button.dataset.category));
  button.addEventListener('keydown',event=>{
    let next;
    if(event.key === 'ArrowRight') next=(index+1)%buttons.length;
    if(event.key === 'ArrowLeft') next=(index-1+buttons.length)%buttons.length;
    if(event.key === 'Home') next=0;
    if(event.key === 'End') next=buttons.length-1;
    if(next !== undefined) { event.preventDefault(); buttons[next].focus(); renderMenu(buttons[next].dataset.category); }
  });
});
$$('[data-category-link]').forEach(link=>link.addEventListener('click',()=>renderMenu(link.dataset.categoryLink)));

const featured = [
  ['Паста Аррабьята','Яркий вкус · итальянское настроение','44af9.png','NEW'],
  ['Хрустящие гёдза','Золотистая корочка · сочная начинка','4783c.png','КУХНЯ'],
  ['Карамельный торт','Нежный крем · карамель · миндаль','d0d49.png','ДЕСЕРТ'],
];
let featuredIndex = 0;
function changeFeatured(direction) {
  featuredIndex = (featuredIndex + direction + featured.length) % featured.length;
  const [title,description,image,tag] = featured[featuredIndex];
  $('#featured-title').textContent=title;
  $('#featured-description').textContent=description;
  $('#featured-tag').textContent=tag;
  $('#featured-image').src=asset(image);
  $('#featured-image').alt=title;
  $('.featured-image').classList.toggle('is-product',featuredIndex!==0);
}
$('#featured-prev').addEventListener('click',()=>changeFeatured(-1));
$('#featured-next').addEventListener('click',()=>changeFeatured(1));

const toggle = $('.mobile-toggle');
function closeMobileMenu(){toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Открыть меню');$('#mobile-nav').hidden=true;}
toggle.addEventListener('click',()=>{
  const open=toggle.getAttribute('aria-expanded')==='true';
  toggle.setAttribute('aria-expanded',String(!open));
  toggle.setAttribute('aria-label',open?'Открыть меню':'Закрыть меню');
  $('#mobile-nav').hidden=open;
});
$$('#mobile-nav a').forEach(link=>link.addEventListener('click',closeMobileMenu));
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMobileMenu();});

const infoDialog=$('#info-dialog');
function showInfo(title,content){$('#info-title').textContent=title;$('#info-content').replaceChildren(...content);infoDialog.showModal();document.body.classList.add('modal-open');}
function paragraph(text){const p=document.createElement('p');p.textContent=text;return p;}
$('.dialog-close').addEventListener('click',()=>infoDialog.close());
infoDialog.addEventListener('close',()=>document.body.classList.remove('modal-open'));
infoDialog.addEventListener('click',event=>{if(event.target===infoDialog){const r=infoDialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)infoDialog.close();}});
$('#telegram-button').addEventListener('click',()=>showInfo('Оставайтесь на связи',[paragraph('Ссылка на Telegram заведения пока не добавлена. Свяжитесь с нами по телефону +7 (982) 733-08-88 или через WhatsApp.')]));
$('#privacy-button').addEventListener('click',()=>showInfo('Конфиденциальность',[paragraph('На этой версии сайта форма не отправляет данные на сервер. По вашему действию сообщение с именем и пожеланиями к бронированию открывается в WhatsApp.'),paragraph('Подтверждение возраста хранится в кэше браузера и сбрасывается вместе с кэшем изображений и файлов. Аналитические и рекламные cookie не используются.'),paragraph('Перед публикацией сайта здесь необходимо разместить утверждённую заведением политику обработки персональных данных.')]));

const dateInput=$('input[name=date]');
const now=new Date();
dateInput.min=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
$('#booking-form').addEventListener('submit',event=>{
  event.preventDefault();
  if(!event.currentTarget.reportValidity())return;
  const data=new FormData(event.currentTarget);
  const date=new Date(`${data.get('date')}T12:00:00`).toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'});
  const message=`Здравствуйте! Хочу забронировать стол в ELLIPSE.${data.get("space") ? `\nПространство: ${data.get("space")}` : ""}\nИмя: ${String(data.get('name')).trim()}\nДата: ${date}\nВремя: ${data.get('time')}\nГостей: ${data.get('guests')}\nПодскажите, пожалуйста, есть ли свободный столик?`;
  const link=document.createElement('a');link.className='button button-gold';link.textContent='Открыть WhatsApp ↗';link.href=`https://wa.me/79827330888?text=${encodeURIComponent(message)}`;link.target='_blank';link.rel='noopener noreferrer';
  showInfo('Ваш вечер в ELLIPSE',[paragraph(`${String(data.get('name')).trim()}, ${date}, ${data.get('time')}. Гостей: ${data.get('guests')}.`),paragraph('Отправьте сообщение в WhatsApp. Бронь будет оформлена после подтверждения командой ELLIPSE.'),link]);
});

const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const images=Array.from(document.querySelectorAll('.parallax-image')).filter(image=>!image.closest('.atmosphere-gallery'));
let ticking=false;
function renderParallax(){
  if(!reducedMotion.matches){
    images.forEach(img=>{const box=img.parentElement.getBoundingClientRect();if(box.bottom>0&&box.top<innerHeight){const progress=(innerHeight/2-(box.top+box.height/2));img.style.transform=`translate3d(0,${Math.max(-32,Math.min(32,progress*.06))}px,0)`;}});
  }
  ticking=false;
}
window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(renderParallax);ticking=true;}},{passive:true});
renderParallax();

// Play the brand film only while its section is inside the viewport.
(() => {
  const video = document.querySelector('#brand-video');
  const section = video?.closest('.brand-film');
  if (!video || !section) return;
  let inViewport = false;
  video.muted = true;
  function syncPlayback() {
    if (!inViewport || document.hidden) {
      video.pause();
      return;
    }
    const playback = video.play();
    playback?.then(() => {
      // A pending play request can finish after the user has scrolled away.
      if (!inViewport || document.hidden) video.pause();
    }).catch(() => {
      // Keep the poster visible if autoplay is unavailable.
    });
  }
  const observer = new IntersectionObserver(([entry]) => {
    inViewport = entry.isIntersecting;
    syncPlayback();
  }, { threshold: 0 });
  observer.observe(section);
  document.addEventListener('visibilitychange', syncPlayback);
  window.addEventListener('pagehide', () => video.pause());
  window.addEventListener('pageshow', syncPlayback);
})();

