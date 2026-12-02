const ERA_LABELS = new Map([
  ['Street Fighter', 'SF I'],
  ['Street Fighter II', 'SF II'],
  ['Street Fighter Alpha', 'SF Alpha'],
  ['Street Fighter III', 'SF III'],
  ['Street Fighter IV', 'SF IV'],
  ['Street Fighter V', 'SF V'],
  ['Street Fighter 6', 'SF 6'],
]);

const state = {
  characters: [],
  filtered: [],
  basePath: '.',
  search: '',
  era: 'all',
  archetype: 'all',
  sort: 'default',
  activeIndex: -1,
};

const els = {
  totalCount: document.getElementById('total-count'),
  brandIcon: document.getElementById('brand-icon'),
  jsonLink: document.getElementById('json-link'),
  searchInput: document.getElementById('search-input'),
  archetypeSelect: document.getElementById('archetype-select'),
  sortSelect: document.getElementById('sort-select'),
  eraButtons: Array.from(document.querySelectorAll('.era-pill')),
  resultsStatus: document.getElementById('results-status'),
  rosterGrid: document.getElementById('roster-grid'),
  emptyState: document.getElementById('empty-state'),
  resetFilters: document.getElementById('reset-filters'),
  themeToggle: document.getElementById('theme-toggle'),
  dialog: document.getElementById('fighter-dialog'),
  dialogPrev: document.getElementById('dialog-prev'),
  dialogNext: document.getElementById('dialog-next'),
  dialogPortrait: document.getElementById('dialog-portrait'),
  dialogArchetype: document.getElementById('dialog-archetype'),
  dialogName: document.getElementById('dialog-fighter-name'),
  dialogEpithet: document.getElementById('dialog-epithet'),
  dialogDebut: document.getElementById('dialog-debut'),
  dialogEras: document.getElementById('dialog-eras'),
  dialogLinks: document.getElementById('dialog-links'),
  dialogStory: document.getElementById('dialog-story'),
  dialogProfile: document.getElementById('dialog-profile'),
  dialogStats: document.getElementById('dialog-stats'),
  dialogSpecials: document.getElementById('dialog-specials'),
  dialogSupers: document.getElementById('dialog-supers'),
  dialogCrossoversSection: document.getElementById('dialog-crossovers-section'),
  dialogCrossovers: document.getElementById('dialog-crossovers'),
};

function setupThemeToggle() {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const media = window.matchMedia('(prefers-color-scheme: dark)');

  function getSystemScheme() {
    return media.matches ? 'dark' : 'light';
  }

  function getRenderedScheme() {
    let stored = null;
    try {
      stored = localStorage.getItem('color-scheme');
    } catch {}
    if (stored === 'light' || stored === 'dark') return stored;
    return getSystemScheme();
  }

  els.themeToggle.addEventListener('click', () => {
    const target = getRenderedScheme() === 'dark' ? 'light' : 'dark';
    const system = getSystemScheme();

    if (target === system) {
      try {
        localStorage.removeItem('color-scheme');
      } catch {}
      meta.content = 'light dark';
    } else {
      try {
        localStorage.setItem('color-scheme', target);
      } catch {}
      meta.content = target;
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key !== 'color-scheme') return;
    meta.content = event.newValue === 'light' || event.newValue === 'dark'
      ? event.newValue
      : 'light dark';
  });
}

function setupDialogFallbacks() {
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    els.dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, els.dialog);
    });
    els.dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, els.dialog)) {
        els.dialog.close();
      }
      pressedOutside = false;
    });
  }

  els.dialog.addEventListener('close', () => {
    els.dialog.returnValue = '';
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  });
}

async function loadRosterData() {
  const candidates = ['.', '..'];
  for (const base of candidates) {
    try {
      const response = await fetch(`${base}/street_fighter_characters.json`);
      if (!response.ok) continue;
      const data = await response.json();
      if (Array.isArray(data.characters)) {
        state.basePath = base;
        els.jsonLink.href = `${base}/street_fighter_characters.json`;
        if (els.brandIcon) {
          els.brandIcon.src = `${base}/assets/icon.svg`;
        }
        return data;
      }
    } catch {
      // Try next candidate
    }
  }
  throw new Error('Unable to load street_fighter_characters.json');
}

function normalizeArchetype(raw = '') {
  const primary = raw.split('/')[0].split('(')[0].trim();
  return primary || 'Balanced';
}

function extractDebutYear(debutGame = '') {
  const match = debutGame.match(/\((\d{4})\)/);
  return match ? Number(match[1]) : 9999;
}

function getPortraitSrc(char) {
  return `${state.basePath}/assets/characters/${char.id}.webp`;
}

function populateArchetypes() {
  const set = new Set();
  for (const char of state.characters) {
    set.add(normalizeArchetype(char.gameplay_stats?.archetype));
  }
  const sorted = Array.from(set).sort((a, b) => a.localeCompare(b));
  for (const arch of sorted) {
    const opt = document.createElement('option');
    opt.value = arch;
    opt.textContent = arch;
    els.archetypeSelect.append(opt);
  }
}

function applyFilters() {
  const query = state.search.trim().toLowerCase();

  const matches = state.characters.filter((char) => {
    const gamesList = char.mainline_games || char.games_appeared || [];
    if (state.era !== 'all' && !gamesList.includes(state.era)) {
      return false;
    }

    const arch = normalizeArchetype(char.gameplay_stats?.archetype);
    if (state.archetype !== 'all' && arch !== state.archetype) {
      return false;
    }

    if (query) {
      const haystack = [
        char.name,
        char.epithet,
        char.gameplay_stats?.archetype,
        char.profile?.birthplace,
        char.profile?.fighting_style,
        ...gamesList,
        ...(char.crossover_and_origin_games || []),
        ...(char.signature_moves?.special_moves || []),
        ...(char.signature_moves?.super_arts_and_ultras || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  if (state.sort === 'name-asc') {
    matches.sort((a, b) => a.name.localeCompare(b.name));
  } else if (state.sort === 'debut-asc') {
    matches.sort((a, b) => extractDebutYear(a.debut_game) - extractDebutYear(b.debut_game));
  }

  state.filtered = matches;
  renderRoster();
}

function renderRoster() {
  els.rosterGrid.replaceChildren();
  const count = state.filtered.length;
  const total = state.characters.length;

  els.resultsStatus.textContent = count === total
    ? `Showing all ${total} fighters`
    : `Showing ${count} of ${total} fighters`;

  els.emptyState.hidden = count > 0;
  els.rosterGrid.hidden = count === 0;

  const fragment = document.createDocumentFragment();

  state.filtered.forEach((char, index) => {
    const card = document.createElement('article');
    card.className = 'fighter-card';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'card-trigger';
    trigger.setAttribute('aria-label', `View ${char.name} dossier`);
    trigger.addEventListener('click', () => openDossier(index));

    const media = document.createElement('div');
    media.className = 'card-media';

    const img = document.createElement('img');
    img.src = getPortraitSrc(char);
    img.alt = `${char.name} portrait`;
    img.width = 360;
    img.height = 360;
    img.decoding = 'async';

    // Prioritize first 2 LCP candidates; lazy-load below-the-fold images
    if (index < 2) {
      img.fetchPriority = 'high';
    } else if (index >= 8) {
      img.loading = 'lazy';
    }

    media.append(img);

    const body = document.createElement('div');
    body.className = 'card-body';

    const archetype = document.createElement('p');
    archetype.className = 'card-archetype';
    archetype.textContent = normalizeArchetype(char.gameplay_stats?.archetype);

    const name = document.createElement('h2');
    name.className = 'card-name';
    name.textContent = char.name;

    const epithet = document.createElement('p');
    epithet.className = 'card-epithet';
    epithet.textContent = char.epithet || char.debut_game || '';

    const eras = document.createElement('div');
    eras.className = 'card-eras';
    for (const game of char.mainline_games || char.games_appeared || []) {
      const tag = document.createElement('span');
      tag.className = 'era-tag';
      tag.textContent = ERA_LABELS.get(game) || game;
      eras.append(tag);
    }

    body.append(archetype, name, epithet, eras);
    trigger.append(media, body);
    card.append(trigger);
    fragment.append(card);
  });

  els.rosterGrid.append(fragment);
}

function addProfileRow(dl, label, value) {
  if (!value || (Array.isArray(value) && value.length === 0)) return;
  const dt = document.createElement('dt');
  dt.textContent = label;
  const dd = document.createElement('dd');
  dd.textContent = Array.isArray(value) ? value.join(', ') : String(value);
  dl.append(dt, dd);
}

function addMoveChips(ul, moves) {
  ul.replaceChildren();
  const list = moves && moves.length > 0 ? moves : ['None listed'];
  for (const move of list) {
    const li = document.createElement('li');
    li.textContent = move;
    ul.append(li);
  }
}

function renderStats(char) {
  els.dialogStats.replaceChildren();
  const stats = char.gameplay_stats || {};

  if (stats.sf5) {
    const attributes = [
      ['Power', stats.sf5.power],
      ['Health', stats.sf5.health],
      ['Mobility', stats.sf5.mobility],
      ['Technique', stats.sf5.technique],
      ['Range', stats.sf5.range],
    ];
    for (const [label, val] of attributes) {
      if (typeof val !== 'number') continue;
      const row = document.createElement('div');
      row.className = 'stat-row';

      const nameEl = document.createElement('span');
      nameEl.textContent = label;

      const progress = document.createElement('progress');
      progress.max = 5;
      progress.value = val;
      progress.setAttribute('aria-label', `${label}: ${val} out of 5`);

      const numEl = document.createElement('span');
      numEl.textContent = `${val}/5`;

      row.append(nameEl, progress, numEl);
      els.dialogStats.append(row);
    }
  }

  const chips = [];
  if (stats.sf6) {
    if (stats.sf6.vitality_hp) chips.push(['SF6 Vitality', `${stats.sf6.vitality_hp} HP`]);
    if (stats.sf6.type) chips.push(['SF6 Type', stats.sf6.type]);
    if (stats.sf6.effective_range) chips.push(['SF6 Range', stats.sf6.effective_range]);
    if (stats.sf6.ease_of_use) chips.push(['Ease of Use', stats.sf6.ease_of_use]);
  } else if (stats.sf4?.vitality_hp) {
    chips.push(['SF4 Vitality', `${stats.sf4.vitality_hp} HP`]);
    if (stats.sf4.stun) chips.push(['SF4 Stun', String(stats.sf4.stun)]);
  } else if (stats.sf2?.vitality) {
    chips.push(['SF2 Vitality', String(stats.sf2.vitality)]);
  }

  if (chips.length > 0) {
    const grid = document.createElement('div');
    grid.className = 'stat-meta-grid';
    for (const [label, val] of chips) {
      const chip = document.createElement('div');
      chip.className = 'stat-chip';
      const strong = document.createElement('strong');
      strong.textContent = label;
      chip.append(strong, document.createTextNode(val));
      grid.append(chip);
    }
    els.dialogStats.append(grid);
  }
}

function populateDossier(char) {
  els.dialogPortrait.src = getPortraitSrc(char);
  els.dialogPortrait.alt = `${char.name} portrait`;
  els.dialogArchetype.textContent = char.gameplay_stats?.archetype || 'Fighter';
  els.dialogName.textContent = char.name;
  els.dialogEpithet.textContent = char.epithet || '';
  const mainlineCount = char.mainline_games_count || (char.mainline_games || char.games_appeared || []).length;
  const totalCount = char.total_games_count || mainlineCount;
  const debutParts = [];
  if (char.debut_game) debutParts.push(`Debut: ${char.debut_game}`);
  debutParts.push(`${mainlineCount} Mainline${totalCount > mainlineCount ? ` · ${totalCount} Total` : ''}`);
  els.dialogDebut.textContent = debutParts.join(' • ');

  els.dialogEras.replaceChildren();
  for (const game of char.mainline_games || char.games_appeared || []) {
    const tag = document.createElement('span');
    tag.className = 'era-tag';
    tag.textContent = game;
    els.dialogEras.append(tag);
  }

  els.dialogLinks.replaceChildren();
  if (char.media?.official_sf6_page) {
    const a = document.createElement('a');
    a.href = char.media.official_sf6_page;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = 'Official SF6 Page';
    els.dialogLinks.append(a);
  }
  if (char.media?.wiki_url) {
    const a = document.createElement('a');
    a.href = char.media.wiki_url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = 'Street Fighter Wiki';
    els.dialogLinks.append(a);
  }

  els.dialogStory.textContent = char.story || 'No lore recorded.';

  els.dialogProfile.replaceChildren();
  const p = char.profile || {};
  addProfileRow(els.dialogProfile, 'Birthplace', p.birthplace);
  addProfileRow(els.dialogProfile, 'Birthdate', p.birthdate);
  addProfileRow(els.dialogProfile, 'Height', p.height);
  addProfileRow(els.dialogProfile, 'Weight', p.weight);
  addProfileRow(els.dialogProfile, 'Blood Type', p.blood_type);
  addProfileRow(els.dialogProfile, 'Fighting Style', p.fighting_style);
  addProfileRow(els.dialogProfile, 'Affiliation', p.occupation_or_affiliation);
  addProfileRow(els.dialogProfile, 'Likes', p.likes);
  addProfileRow(els.dialogProfile, 'Dislikes', p.dislikes);

  renderStats(char);
  addMoveChips(els.dialogSpecials, char.signature_moves?.special_moves);
  addMoveChips(els.dialogSupers, char.signature_moves?.super_arts_and_ultras);

  const crossovers = char.crossover_and_origin_games || [];
  els.dialogCrossoversSection.hidden = crossovers.length === 0;
  if (crossovers.length > 0) {
    addMoveChips(els.dialogCrossovers, crossovers);
  }

  els.dialogPrev.disabled = state.filtered.length <= 1;
  els.dialogNext.disabled = state.filtered.length <= 1;

  history.replaceState(null, '', `#${char.id}`);
}

function openDossier(index) {
  const char = state.filtered[index];
  if (!char) return;
  state.activeIndex = index;
  populateDossier(char);
  if (!els.dialog.open) {
    els.dialog.showModal();
  }
  els.dialog.querySelector('.dialog-body').scrollTop = 0;
}

function stepDossier(delta) {
  if (state.filtered.length === 0) return;
  const next = (state.activeIndex + delta + state.filtered.length) % state.filtered.length;
  openDossier(next);
}

function bindEvents() {
  els.searchInput.addEventListener('input', (e) => {
    state.search = e.target.value;
    applyFilters();
  });

  els.archetypeSelect.addEventListener('change', (e) => {
    state.archetype = e.target.value;
    applyFilters();
  });

  els.sortSelect.addEventListener('change', (e) => {
    state.sort = e.target.value;
    applyFilters();
  });

  for (const btn of els.eraButtons) {
    btn.addEventListener('click', () => {
      state.era = btn.dataset.era;
      for (const other of els.eraButtons) {
        other.setAttribute('aria-pressed', String(other === btn));
      }
      applyFilters();
    });
  }

  els.resetFilters.addEventListener('click', () => {
    state.search = '';
    state.era = 'all';
    state.archetype = 'all';
    state.sort = 'default';
    els.searchInput.value = '';
    els.archetypeSelect.value = 'all';
    els.sortSelect.value = 'default';
    for (const btn of els.eraButtons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.era === 'all'));
    }
    applyFilters();
  });

  els.dialogPrev.addEventListener('click', () => stepDossier(-1));
  els.dialogNext.addEventListener('click', () => stepDossier(1));
}

async function init() {
  setupThemeToggle();
  setupDialogFallbacks();
  bindEvents();

  try {
    const data = await loadRosterData();
    state.characters = data.characters;
    els.totalCount.textContent = String(state.characters.length);
    populateArchetypes();
    applyFilters();

    const initialHash = window.location.hash.slice(1);
    if (initialHash) {
      const idx = state.filtered.findIndex((c) => c.id === initialHash);
      if (idx !== -1) openDossier(idx);
    }
  } catch (err) {
    els.resultsStatus.textContent = 'Failed to load roster data.';
    console.error(err);
  }
}

init();
