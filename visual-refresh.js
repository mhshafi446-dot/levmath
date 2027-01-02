/* LabMath visual refresh interactions — lightweight, keyboard accessible */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const commands = [
    {title:'Overview', detail:'Return to your learning dashboard', icon:'⌂', view:'dashboard', group:'Workspace'},
    {title:'Lesson library', detail:'Browse videos, playlists and notes', icon:'▣', view:'lessons', group:'Workspace'},
    {title:'Subjects', detail:'Open Mathematics, Physics and Chemistry', icon:'∑', view:'subjects', group:'Workspace'},
    {title:'Languages', detail:'Continue your language learning', icon:'文', view:'languages', group:'Workspace'},
    {title:'Book shelf', detail:'Open your HSC books and chapters', icon:'▤', view:'books', group:'Workspace'},
    {title:'Power calculator', detail:'Calculate, convert and explore', icon:'⌗', view:'calculator', group:'Tools'},
    {title:'Graph studio', detail:'Plot and explore mathematical functions', icon:'⌁', view:'graph', group:'Tools'},
    {title:'Study analytics', detail:'Review your learning activity', icon:'◷', view:'analytics', group:'Tools'},
    {title:'Settings and backup', detail:'Manage preferences and your data', icon:'⚙', view:'settings', group:'Tools'},
    {title:'Add a lesson', detail:'Save a video, playlist or reading resource', icon:'＋', action:'add-lesson', group:'Create'}
  ];

  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const layer = make('div');
  layer.id = 'lm-command-layer';
  layer.hidden = true;
  layer.setAttribute('role', 'presentation');

  const shell = make('section', 'lm-command-shell');
  shell.setAttribute('role', 'dialog');
  shell.setAttribute('aria-modal', 'true');
  shell.setAttribute('aria-label', 'Quick navigation');

  const top = make('div', 'lm-command-top');
  top.append(make('span', 'lm-command-icon', '⌕'));
  const search = make('input', 'lm-command-input');
  search.type = 'search';
  search.placeholder = 'Search pages and tools…';
  search.setAttribute('aria-label', 'Search pages and tools');
  const hint = make('span', 'lm-command-hint', 'ESC');
  top.append(search, hint);

  const list = make('div', 'lm-command-list');
  list.id = 'lm-command-list';
  list.setAttribute('role', 'listbox');
  search.setAttribute('aria-controls', list.id);

  const footer = make('div', 'lm-command-footer');
  footer.append(make('span', '', '↑ ↓  Navigate'), make('span', '', '↵  Open'));
  shell.append(top, list, footer);
  layer.append(shell);
  document.body.append(layer);

  let selected = 0;
  let visible = [];

  function closePalette() {
    layer.hidden = true;
    search.value = '';
    visible = [];
  }

  function runCommand(command) {
    closePalette();
    if (command.action === 'add-lesson') {
      document.getElementById('addBtn')?.click();
      return;
    }
    const target = document.querySelector('[data-view="' + command.view + '"]');
    target?.click();
  }

  function selectItem(index) {
    selected = Math.max(0, Math.min(index, visible.length - 1));
    [...list.querySelectorAll('.lm-command-item')].forEach((button, i) => {
      button.setAttribute('aria-selected', String(i === selected));
      if (i === selected) button.scrollIntoView({block:'nearest'});
    });
  }

  function renderCommands() {
    const query = search.value.trim().toLocaleLowerCase();
    visible = commands.filter(command =>
      (command.title + ' ' + command.detail + ' ' + command.group).toLocaleLowerCase().includes(query)
    );
    list.replaceChildren();
    selected = 0;
    if (!visible.length) {
      list.append(make('div', 'lm-command-empty', 'No matching pages. Try another search.'));
      return;
    }
    let lastGroup = '';
    visible.forEach((command, index) => {
      if (command.group !== lastGroup) {
        list.append(make('div', 'lm-command-label', command.group));
        lastGroup = command.group;
      }
      const button = make('button', 'lm-command-item');
      button.type = 'button';
      button.setAttribute('role', 'option');
      button.setAttribute('aria-selected', String(index === selected));
      const icon = make('span', 'lm-command-item-icon', command.icon);
      const copy = make('span', '');
      copy.append(make('span', '', command.title), make('small', '', command.detail));
      button.append(icon, copy);
      button.addEventListener('click', () => runCommand(command));
      list.append(button);
    });
  }

  function openPalette() {
    if (!layer.hidden) return;
    layer.hidden = false;
    renderCommands();
    search.focus();
  }

  search.addEventListener('input', renderCommands);
  layer.addEventListener('click', event => {
    if (event.target === layer) closePalette();
  });

  document.addEventListener('keydown', event => {
    const isShortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k';
    if (isShortcut) {
      event.preventDefault();
      openPalette();
      return;
    }
    if (layer.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closePalette();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      selectItem(selected + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      selectItem(selected - 1);
    } else if (event.key === 'Enter' && visible[selected]) {
      event.preventDefault();
      runCommand(visible[selected]);
    }
  });

  const topActions = document.querySelector('.top-actions');
  const themeButton = document.getElementById('themeBtn');
  if (topActions && themeButton && !document.getElementById('lmSearchButton')) {
    const searchButton = make('button', 'btn lm-search-button');
    searchButton.id = 'lmSearchButton';
    searchButton.type = 'button';
    searchButton.title = 'Quick navigation (Ctrl + K)';
    searchButton.append(make('span', '', '⌕'), make('span', 'lm-search-label', 'Search'), make('kbd', '', 'Ctrl K'));
    searchButton.addEventListener('click', openPalette);
    topActions.insertBefore(searchButton, themeButton);
  }

  const revealSelector = '.hero,.stats,.stat,.panel,.subject-card,.lesson-card,.book-card,.page-head,.acad-card,.acad-stat,.empty,.watch-layout';
  let revealObserver = null;
  if (!reduceMotion && 'IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('lm-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {threshold:0.08, rootMargin:'0px 0px -24px 0px'});
  }

  function prepareReveal(scope) {
    if (!scope || !scope.querySelectorAll) return;
    const nodes = [];
    if (scope.matches?.(revealSelector)) nodes.push(scope);
    nodes.push(...scope.querySelectorAll(revealSelector));
    nodes.forEach(node => {
      if (node.classList.contains('lm-reveal')) return;
      node.classList.add('lm-reveal');
      if (!revealObserver) {
        node.classList.add('lm-visible');
      } else {
        revealObserver.observe(node);
      }
    });
  }

  const content = document.getElementById('content');
  if (content) {
    prepareReveal(content);
    if ('MutationObserver' in window) {
      const mutationObserver = new MutationObserver(() => prepareReveal(content));
      mutationObserver.observe(content, {childList:true, subtree:true});
    }
  }

  document.documentElement.classList.add('lm-visual-refresh');
})();
