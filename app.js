(() => {
  'use strict';

  const KEYS = { obs: 'bg.observations.v1', tips: 'bg.tips.v1' };
  const AT_RISK = ['VU', 'EN', 'CR'];
  const STATUS = { LC: 'Least Concern', NT: 'Near Threatened', VU: 'Vulnerable', EN: 'Endangered', CR: 'Critically Endangered', NE: 'Not evaluated' };
  const THEMES = { restoration: 'Habitat restoration', invasive: 'Invasive species', consumption: 'Sustainable consumption', citizen: 'Citizen science' };
  const HABITATS = ['forest', 'freshwater', 'coastal', 'urban'];
  const LEARN = {
    genetic: {
      label: 'Genetic', title: 'Genetic diversity',
      what: 'The variation in genes within a single species. It lets populations adapt to disease, climate change and new threats.',
      example: 'Thousands of traditional rice varieties tolerate floods, drought or salty soil. Cheetahs have very little genetic variation, which leaves them more exposed to disease.',
      why: 'Farmers, breeders and conservationists rely on this variation to build resilience. Small, isolated populations lose it quickly.'
    },
    species: {
      label: 'Species', title: 'Species diversity',
      what: 'The number and abundance of different species in an area. Richness counts the species; evenness shows whether a few of them dominate.',
      example: 'A coral reef shelters thousands of fish and invertebrate species, while a mown lawn may hold only a handful of plants.',
      why: 'More species means more pollination, pest control and food sources, and fewer gaps when one species declines.'
    },
    ecosystem: {
      label: 'Ecosystem', title: 'Ecosystem diversity',
      what: 'The variety of habitats, communities and ecological processes in a landscape, such as forests, wetlands, grasslands and coasts.',
      example: 'Mangroves shelter young fish, trap sediment and soften storm waves, linking land and sea in a single system.',
      why: 'Different ecosystems supply clean water, store carbon and buffer floods. Losing one weakens the others around it.'
    }
  };

  const $ = (s, r = document) => r.querySelector(s);
  const state = { obs: [], sample: [], tips: [], done: new Set(), habitat: 'all' };

  function el(tag, props = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'class') n.className = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (v === true) n.setAttribute(k, '');
      else if (v !== false && v != null) n.setAttribute(k, v);
    }
    n.append(...kids.filter(k => k != null && k !== false));
    return n;
  }
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const read = (k, fb) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } };
  const saveObs = () => write(KEYS.obs, state.obs);
  const key = s => s.trim().toLowerCase();

  async function getJSON(path) {
    const r = await fetch(path);
    if (!r.ok) throw new Error('Failed to load ' + path);
    return r.json();
  }

  /* ---------- metrics ---------- */
  function metrics(obs) {
    const byKey = new Map();
    let N = 0;
    for (const o of obs) { byKey.set(key(o.species), (byKey.get(key(o.species)) || 0) + o.count); N += o.count; }
    const S = byKey.size;
    let H = 0;
    for (const n of byKey.values()) { const p = n / N; H -= p * Math.log(p); }
    const J = S > 1 ? H / Math.log(S) : 0;
    const uniq = pred => new Set(obs.filter(pred).map(o => key(o.species))).size;
    return { S, N, H, J, risk: uniq(o => AT_RISK.includes(o.status)), invasive: uniq(o => o.origin === 'invasive') };
  }

  function renderStats() {
    const m = metrics(state.obs);
    $('#m-richness').textContent = m.S;
    $('#m-richness-note').textContent = m.N + ' individuals logged';
    $('#m-shannon').textContent = m.H.toFixed(2);
    $('#m-shannon-note').textContent = m.S > 1 ? 'Evenness ' + m.J.toFixed(2) + ' (1.00 = perfectly even)' : 'Log at least two species to compare';
    $('#m-risk').textContent = m.risk;
    $('#m-invasive').textContent = m.invasive;
  }

  function renderHabitats() {
    const totals = Object.fromEntries(HABITATS.map(h => [h, 0]));
    for (const o of state.obs) if (o.habitat in totals) totals[o.habitat] += o.count;
    const max = Math.max(1, ...Object.values(totals));
    $('#habitat-bars').replaceChildren(...HABITATS.map(h =>
      el('div', { class: 'hb' },
        el('span', {}, cap(h)),
        el('div', { class: 'track' }, el('div', { class: 'fill', style: 'width:' + (totals[h] / max * 100) + '%' })),
        el('span', { class: 'mono' }, String(totals[h])))));
  }

  function renderObs() {
    const ul = $('#obs');
    if (!state.obs.length) { ul.replaceChildren(el('li', { class: 'empty' }, 'No sightings yet. Use the form to log your first one.')); return; }
    ul.replaceChildren(...state.obs.map(o => el('li', {},
      el('div', {},
        el('strong', {}, o.species), o.scientific ? el('em', { class: 'sci' }, ' ' + o.scientific) : null,
        el('p', { class: 'meta' }, [o.category, cap(o.habitat), o.count + (o.count === 1 ? ' individual' : ' individuals'), o.date].filter(Boolean).join(', ')),
        el('div', { class: 'badges' },
          el('span', { class: 'badge' + (AT_RISK.includes(o.status) ? ' risk' : '') }, STATUS[o.status] || o.status),
          o.origin === 'invasive' ? el('span', { class: 'badge invasive' }, 'Invasive') : null),
        o.notes ? el('p', { class: 'meta' }, o.notes) : null),
      el('button', { class: 'del', type: 'button', 'aria-label': 'Delete sighting of ' + o.species, onclick: () => { state.obs = state.obs.filter(x => x.id !== o.id); saveObs(); renderObsArea(); } }, 'Delete'))));
  }
  function renderObsArea() { renderObs(); renderStats(); renderHabitats(); }

  /* ---------- learn tabs ---------- */
  function showLearn(k, focus) {
    for (const b of $('#learn-tabs').children) {
      const on = b.dataset.key === k;
      b.setAttribute('aria-selected', on);
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    }
    const d = LEARN[k];
    const fact = (t, x) => el('div', {}, el('dt', {}, t), el('dd', {}, x));
    $('#learn-panel').setAttribute('aria-labelledby', 'tab-' + k);
    $('#learn-panel').replaceChildren(el('h3', {}, d.title), el('p', { class: 'lead' }, d.what),
      el('dl', { class: 'facts' }, fact('Real-world example', d.example), fact('Why it matters', d.why)));
  }
  function initLearn() {
    const keys = Object.keys(LEARN), tabs = $('#learn-tabs');
    tabs.replaceChildren(...keys.map(k => el('button', { class: 'tab', role: 'tab', id: 'tab-' + k, 'data-key': k, 'aria-controls': 'learn-panel', onclick: () => showLearn(k) }, LEARN[k].label)));
    tabs.addEventListener('keydown', e => {
      const i = keys.findIndex(k => $('#tab-' + k).getAttribute('aria-selected') === 'true');
      if (e.key === 'ArrowRight') showLearn(keys[(i + 1) % keys.length], true);
      if (e.key === 'ArrowLeft') showLearn(keys[(i - 1 + keys.length) % keys.length], true);
    });
    showLearn(keys[0]);
  }

  /* ---------- protection tips ---------- */
  function renderProgress() {
    const total = state.tips.length, done = state.tips.filter(t => state.done.has(t.id)).length;
    $('#progress-text').textContent = done + ' of ' + total + ' actions done';
    $('#progress-fill').style.width = (total ? done / total * 100 : 0) + '%';
  }
  function renderChips() {
    $('#chips').replaceChildren(...['all', ...HABITATS].map(h =>
      el('button', { class: 'chip', type: 'button', 'aria-pressed': state.habitat === h, onclick: () => { state.habitat = h; renderChips(); renderTips(); } }, h === 'all' ? 'All habitats' : cap(h))));
  }
  function renderTips() {
    const items = state.tips.filter(t => state.habitat === 'all' || t.habitat === state.habitat);
    $('#tips').replaceChildren(...items.map(t => {
      const id = 'tip-' + t.id;
      return el('li', { class: 'tip' + (state.done.has(t.id) ? ' done' : '') },
        el('label', { for: id },
          el('input', { type: 'checkbox', id, checked: state.done.has(t.id), onchange: e => {
            e.target.checked ? state.done.add(t.id) : state.done.delete(t.id);
            write(KEYS.tips, [...state.done]);
            e.target.closest('li').classList.toggle('done', e.target.checked);
            renderProgress();
          } }),
          el('span', {}, el('span', { class: 'tag' }, THEMES[t.theme] + (state.habitat === 'all' ? ', ' + t.habitat : '')), el('strong', {}, t.title), el('span', { class: 'tip-text' }, t.text))));
    }));
    renderProgress();
  }

  /* ---------- form and tools ---------- */
  function wire() {
    const form = $('#sighting-form'), msg = $('#form-msg');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const f = new FormData(form), species = String(f.get('species')).trim();
      if (!species) { msg.textContent = 'Enter a species name.'; return; }
      state.obs.unshift({
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        species, category: f.get('category'), habitat: f.get('habitat'), origin: f.get('origin'), status: f.get('status'),
        count: Math.min(9999, Math.max(1, parseInt(f.get('count'), 10) || 1)),
        notes: String(f.get('notes')).trim(), date: new Date().toISOString().slice(0, 10)
      });
      saveObs(); form.reset(); renderObsArea();
      msg.textContent = 'Saved ' + species + '. Your diversity numbers have been updated.';
    });
    $('#export').addEventListener('click', () => {
      const url = URL.createObjectURL(new Blob([JSON.stringify(state.obs, null, 2)], { type: 'application/json' }));
      const a = el('a', { href: url, download: 'biodiversity-sightings.json' });
      document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    });
    $('#reset').addEventListener('click', () => {
      if (!confirm('Replace your sightings with the sample data?')) return;
      state.obs = structuredClone(state.sample); saveObs(); renderObsArea();
    });
    $('#clear').addEventListener('click', () => {
      if (!confirm('Delete all logged sightings?')) return;
      state.obs = []; saveObs(); renderObsArea();
    });
  }

  async function init() {
    $('#year').textContent = new Date().getFullYear();
    initLearn();
    try {
      const [sample, tips] = await Promise.all([getJSON('data/species.json'), getJSON('data/tips.json')]);
      state.sample = sample; state.tips = tips;
      state.obs = read(KEYS.obs, null) ?? structuredClone(sample);
    } catch (err) {
      $('#load-error').hidden = false;
      console.error(err);
      return;
    }
    state.done = new Set(read(KEYS.tips, []));
    wire(); renderChips(); renderTips(); renderObsArea();
  }
  init();
})();
