// Each entry belongs to one or more themes. The unfiltered bibliography works without JavaScript.
(() => {
  const section = document.getElementById('publications');
  const filters = document.getElementById('filters');
  const buttons = Array.from(filters.querySelectorAll('button[data-topic]'));
  const groups = Array.from(section.querySelectorAll('.year-group'));
  const latestYear = Math.max(...groups.map(group => Number(group.querySelector('h3').textContent) || 0));
  const more = document.getElementById('more');
  const result = document.getElementById('result');
  const topics = buttons.map(button => button.dataset.topic);
  let topic = 'all';
  let showEarlier = false;

  function render() {
    let count = 0;
    let earlier = 0;
    for (const group of groups) {
      let matches = 0;
      const year = Number(group.querySelector('h3').textContent);
      for (const paper of group.querySelectorAll('li')) {
        paper.hidden = topic !== 'all' && !paper.dataset.themes.split(' ').includes(topic);
        if (!paper.hidden) matches++;
      }
      count += matches;
      const older = topic === 'all' && year < latestYear;
      if (older) earlier += matches;
      group.hidden = !matches || (older && !showEarlier);
    }
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.topic === topic)));
    const accepted = section.querySelectorAll('.accepted li:not([hidden])').length;
    result.textContent = (count - accepted) + ' published' + (accepted ? ' · ' + accepted + ' accepted' : '');
    more.hidden = !earlier;
    more.setAttribute('aria-expanded', String(showEarlier));
    more.textContent = showEarlier ? 'Hide earlier publications' : 'Show earlier publications (' + earlier + ')';
  }

  function navigate() {
    const hash = location.hash;
    const requested = hash.replace(/^#publications-/, '');
    if (hash !== '#publications' && !topics.includes(requested)) return;
    topic = topics.includes(requested) ? requested : 'all';
    showEarlier = false;
    render();
    section.focus({preventScroll:true});
    section.scrollIntoView();
  }

  section.tabIndex = -1;
  filters.hidden = false;
  buttons.forEach(button => button.addEventListener('click', () => {
    topic = button.dataset.topic;
    showEarlier = false;
    render();
    const suffix = topic === 'all' ? '' : '-' + topic;
    history.replaceState(null, '', '#publications' + suffix);
  }));
  more.addEventListener('click', () => {
    showEarlier = !showEarlier;
    render();
    if (!showEarlier) more.scrollIntoView({block:'center'});
  });
  addEventListener('hashchange', navigate);
  render();
  navigate();
})();
