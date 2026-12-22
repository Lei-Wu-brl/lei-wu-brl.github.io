// The complete bibliography and each year remain accessible without JavaScript.
(() => {
  const section = document.getElementById('publications');
  const filters = document.getElementById('filters');
  const buttons = Array.from(filters.querySelectorAll('button[data-topic]'));
  const groups = Array.from(section.querySelectorAll('.year-group'));
  const jumps = Array.from(section.querySelectorAll('.pub-years a'));
  const result = document.getElementById('result');
  const topics = buttons.map(button => button.dataset.topic);
  const years = groups.map(group => group.querySelector('h3'));
  let frame = 0;
  function currentYear() {
    frame = 0;
    let active = -1;
    for (let i = 0; i < years.length; i++) {
      if (groups[i].hidden) continue;
      if (active < 0 || years[i].getBoundingClientRect().top <= 120) active = i;
      else break;
    }
    jumps.forEach((link, i) => {
      if (i === active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  function trackYear() {
    if (!frame) frame = requestAnimationFrame(currentYear);
  }
  function render(topic) {
    let count = 0;
    groups.forEach((group, i) => {
      let matches = 0;
      for (const paper of group.querySelectorAll('li')) {
        paper.hidden = topic !== 'all' && !paper.dataset.themes.split(' ').includes(topic);
        if (!paper.hidden) matches++;
      }
      count += matches;
      jumps[i].hidden = group.hidden = matches === 0;
    });
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.topic === topic)));
    result.textContent = count + (count === 1 ? ' publication' : ' publications');
    trackYear();
  }
  function navigate() {
    const hash = location.hash;
    if (hash === '#publications' || hash.startsWith('#publications-')) {
      const topic = hash.slice('#publications-'.length);
      render(topics.includes(topic) ? topic : 'all');
      section.focus({preventScroll:true});
      section.scrollIntoView();
    } else if (hash.startsWith('#pub-') || hash.startsWith('#paper-')) {
      const target = document.getElementById(hash.slice(1));
      if (!target || !section.contains(target)) return;
      if (target.closest('[hidden]')) render('all');
      target.scrollIntoView();
      trackYear();
    }
  }
  section.tabIndex = -1;
  filters.hidden = false;
  buttons.forEach(button => button.addEventListener('click', () => {
    const topic = button.dataset.topic;
    render(topic);
    const suffix = topic === 'all' ? '' : '-' + topic;
    try { history.replaceState(null, '', '#publications' + suffix); }
    catch { location.hash = 'publications' + suffix; }
  }));
  addEventListener('hashchange', navigate);
  addEventListener('scroll', trackYear, {passive:true});
  addEventListener('resize', trackYear);
  render('all');
  navigate();
})();

// A film can be opened from both a photograph and the paper it illustrates.
for (const modal of document.querySelectorAll('dialog[id^="demo-"]')) {
  const video = modal.querySelector('video');
  if (!video || !modal.showModal) continue;
  const key = modal.id.slice(5);
  let trigger;
  for (const button of document.querySelectorAll(`button[data-movie="${key}"]`)) {
    button.hidden = false;
    const film = button.closest('figure');
    if (film) {
      film.classList.add('ready');
      film.querySelector('img').addEventListener('click', () => button.click());
    }
    button.addEventListener('click', () => {
      trigger = button;
      modal.showModal();
      video.currentTime = 0;
      // Native controls stay available when the browser requires another tap.
      video.play().catch(() => {});
    });
  }
  modal.addEventListener('click', e => {
    if (e.target !== modal) return;
    const b = modal.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) modal.close();
  });
  modal.addEventListener('close', () => {
    video.pause();
    trigger?.focus({ preventScroll: true });
    trigger = null;
  });
}
