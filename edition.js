(() => {
  'use strict';
  const reader = window.BookReader;
  const plan = window.BOOK_PLAN;
  if (!reader || !plan) return;
  const home = document.getElementById('cover-button');
  home.setAttribute('aria-label', 'Ana Menüye Dön');
  home.title = 'Ana Menüye Dön';
  function action(label, handler) {
    const control = document.createElement('button');
    control.type = 'button';
    control.textContent = label;
    for (const type of ['pointerdown', 'pointerup']) control.addEventListener(type, event => event.stopPropagation());
    control.addEventListener('click', event => { event.stopPropagation(); handler(control); });
    return control;
  }

  const body = document.querySelector('.cover-content');
  if (plan.volumes?.length) {
    const selector = document.createElement('details');
    selector.className = 'volume-selector';
    const summary = document.createElement('summary');
    summary.textContent = 'İki kitabın kapakları';
    const cards = document.createElement('div');
    cards.className = 'volume-cards';
    for (const volume of plan.volumes) {
      const card = action('', () => {
        const anchor = volume.number === 1 ? null : { ...reader.sourceAnchor(volume.offset), leaf: 'continuation' };
        reader.seek(volume.offset, { anchor, preferText: volume.number === 1 });
      });
      card.className = 'volume-card';
      card.setAttribute('aria-label', volume.label + ' · ' + volume.title + ' kapağını aç');
      const image = document.createElement('img');
      image.loading = 'lazy';
      image.decoding = 'async';
      image.alt = '';
      image.src = './' + volume.cover.src.replace(/\.webp$/u, '-480.webp');
      const text = document.createElement('span');
      const label = document.createElement('small');
      label.textContent = volume.label;
      const title = document.createElement('strong');
      title.textContent = volume.title;
      text.append(label, title);
      card.append(image, text);
      cards.append(card);
    }
    selector.append(summary, cards);
    body.querySelector('.cover-actions').after(selector);
  }

  const returnButton = action('↶ Kaldığım yere dön', async () => {
    returnButton.disabled = true;
    if (await reader.returnToReading()) window.BookChronicle?.readingFocus();
    returnButton.disabled = false;
    syncReturn();
  });
  returnButton.id = 'reading-return';
  returnButton.hidden = true;
  document.getElementById('reader-footer').prepend(returnButton);
  function syncReturn() {
    const origin = reader.referenceOrigin();
    returnButton.hidden = !origin;
    if (origin) {
      const chapter = reader.chapters().find(item => item.id === origin.chapterId);
      returnButton.title = chapter?.title || 'Okuma konumuna dön';
    }
  }
  document.addEventListener('book:location', syncReturn);

  function navigation() {
    const close = document.getElementById('world-close');
    if (close && !document.querySelector('.world-head-actions')) {
      const actions = document.createElement('div');
      actions.className = 'world-head-actions';
      close.before(actions);
      const menu = action('⌂ Menü', () => reader.home());
      menu.className = 'world-button world-home';
      menu.setAttribute('aria-label', 'Ana Menüye Dön');
      actions.append(menu, close);
    }
    for (const paper of document.querySelectorAll('.letter-paper:not([data-navigation])')) {
      paper.dataset.navigation = 'true';
      const nav = document.createElement('nav');
      nav.className = 'letter-navigation';
      nav.setAttribute('aria-label', 'Mektuptan sonra kitap gezinmesi');
      const note = document.createElement('p');
      note.textContent = 'Ana menüye dönerek kitabı yeniden açabilir.';
      nav.append(note, action('⌂ Ana Menü', () => reader.home()));
      paper.append(nav);
    }
  }
  document.addEventListener('book:location', navigation);
  window.addEventListener('load', navigation, { once: true });
  navigation();
  document.getElementById('cover-edition-info').textContent = `${plan.chapters.filter(chapter => chapter.number > 0).length} bölüm · tam roman`;
})();
