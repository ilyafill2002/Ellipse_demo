/* Room accordion: reference timings doubled, with touch and keyboard support. */
(() => {
  const section = document.querySelector('#rooms');
  if (!section) return;
  const cards = [...section.querySelectorAll('.space-card')];
  const photo = document.querySelector('#room-photo');
  function select(index) {
    cards.forEach((card, i) => {
      const active = i === index;
      card.classList.toggle('is-active', active);
      card.querySelector('.space-select').setAttribute('aria-expanded', String(active));
      const detail = card.querySelector('.space-features');
      if (detail) detail.setAttribute('aria-hidden', String(!active));
      card.querySelector('.space-book').tabIndex = active ? 0 : -1;
      const corner = card.querySelector('.space-zoom');
      const inline = card.querySelector('.space-preview-arrow');
      corner.tabIndex = active ? 0 : -1;
      corner.setAttribute('aria-hidden', String(!active));
      inline.tabIndex = active ? -1 : 0;
      inline.setAttribute('aria-hidden', String(active));
    });
  }
  cards.forEach((card, i) => {
    card.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && !section.contains(document.activeElement)) select(i);
    });
    card.addEventListener('focusin', () => select(i));
    card.querySelector('.space-select').addEventListener('click', () => select(i));
    card.querySelector('.space-select').addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? cards.length - 1 : (i + (event.key === 'ArrowRight' ? 1 : -1) + cards.length) % cards.length;
      select(next);
      cards[next].querySelector('.space-select').focus({ preventScroll: true });
    });
    card.querySelector('.space-preview-arrow').addEventListener('click', event => {
      event.stopPropagation();
      select(i);
    });
    card.querySelector('.space-zoom').addEventListener('click', event => {
      event.stopPropagation();
      select((i + 1) % cards.length);
    });
    card.querySelector('.space-book').addEventListener('click', () => {
      document.querySelector('#booking-space').value = card.dataset.space;
    });
  });
  photo.querySelector('button').addEventListener('click', () => photo.close());
  photo.addEventListener('close', () => document.body.classList.remove('modal-open'));
  photo.addEventListener('click', event => { if (event.target === photo) photo.close(); });
  select(0);
})();
