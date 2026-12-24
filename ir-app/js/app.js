/* IR Atlas UI: routing, index list, calculator forms, documents, search, saved items */
(function (IR) {
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  const store = {
    get(k, d) { try { const v = localStorage.getItem('iratlas:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('iratlas:' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };

  /* The iOS app leaves out drug and radiopharmaceutical dose calculators (App Store guideline 1.4.2). */
  const NATIVE = !!(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.irCopy);
  if (NATIVE) for (let i = IR.calcs.length - 1; i >= 0; i--) if (IR.calcs[i].dosing) IR.calcs.splice(i, 1);

  const KINDS = { c: { list: IR.calcs, tab: 'calculators', label: 'Calc' }, g: { list: IR.guides, tab: 'guidelines', label: 'Guide' }, a: { list: IR.anatomy, tab: 'anatomy', label: 'Anat' }, p: { list: IR.procs, tab: 'procedures', label: 'Proc' } };
  const byKey = {};
  for (const k in KINDS) for (const it of KINDS[k].list) { it.key = k + '-' + it.id; it.kind = k; byKey[it.key] = it; }
  /* Back-links: anything that lists an item as related shows up on that item's page too */
  const resolve = id => byKey['c-' + id] || byKey['p-' + id] || byKey['g-' + id] || byKey['a-' + id];
  const backlinks = {};
  for (const k in byKey) for (const r of byKey[k].related || []) { const t = resolve(r); if (t && t.key !== k) (backlinks[t.key] = backlinks[t.key] || []).push(k); }
  const area = c => String(c || '').split(' · ')[0];
  const catOrder = c => { const order = ['Neuro', 'Spine', 'Periprocedural', 'Tools', 'Arterial', 'Venous', 'Hepatic', 'Oncology', 'GI', 'GU', 'Trauma', 'Thoracic']; const i = order.findIndex(p => c.startsWith(p)); return i < 0 ? 99 : i; };

  let favs = store.get('favs', []);
  const formState = {};   // key -> {sel:{fieldId:index}, num:{fieldId:string}, unit:{fieldId:index}, bool:{}}
  let currentTab = 'calculators', currentKey = null;
  const filters = {};     // tab -> area filter ('' = all)

  /* ---------- Search ---------- */
  const norm = s => s.toLowerCase().replace(/isation/g, 'ization').replace(/ise\b/g, 'ize').replace(/haem/g, 'hem').replace(/aem/g, 'em').replace(/oedema/g, 'edema').replace(/oesoph/g, 'esoph');
  const haystack = it => norm([it.title, it.subtitle, it.cat, (it.tags || []).join(' '), it.summary || '', it.about || ''].join(' '));
  const deep = it => { if (it._deep) return it._deep; const parts = []; for (const s of it.sections || []) { if (s.h) parts.push(s.h); (s.items || []).forEach(x => parts.push(x)); if (s.table) s.table.rows.forEach(r => parts.push(r.join(' '))); if (s.note) parts.push(s.note); } it._deep = norm(parts.join(' ')); return it._deep; };
  function search(q) {
    const terms = norm(q).split(/\s+/).filter(Boolean);
    const all = [...IR.calcs, ...IR.procs, ...IR.guides, ...IR.anatomy];
    const scored = [];
    for (const it of all) {
      const h = haystack(it), t = norm(it.title);
      let score = 0, ok = true;
      for (const term of terms) {
        if (t.includes(term)) score += 5; else if (h.includes(term)) score += 2; else if (deep(it).includes(term)) score += 1; else { ok = false; break; }
      }
      if (ok) scored.push([score, it]);
    }
    const rank = { p: 0, g: 1, c: 2, a: 3 };
    return scored.sort((a, b) => b[0] - a[0] || rank[a[1].kind] - rank[b[1].kind]).map(x => x[1]);
  }

  /* ---------- List ---------- */
  function itemRow(it, showKind) {
    const cur = it.key === currentKey ? ' aria-current="true"' : '';
    const kind = showKind ? `<span class="kind ${it.kind === 'c' ? 'c' : ''}">${KINDS[it.kind].label}</span>` : '';
    return `<a class="item" href="#${it.key}"${cur}>${kind}<span class="body"><span class="t">${esc(it.title)}</span><br><span class="s">${esc(it.subtitle || it.summary || '')}</span></span></a>`;
  }
  function renderList() {
    const q = $('#q').value.trim();
    let html = '';
    if (q) {
      const res = search(q);
      html = `<div class="group-h">${res.length} result${res.length === 1 ? '' : 's'} for “${esc(q)}”</div>` + (res.length ? res.map(it => itemRow(it, true)).join('') : '<p class="empty">Nothing matches. Try a score name (e.g. “MELD”), a procedure (“TIPS”, “PAE”) or a vessel (“Adamkiewicz”).</p>');
    } else if (currentTab === 'saved') {
      const items = favs.map(k => byKey[k]).filter(Boolean);
      html = '<div class="group-h">Saved</div>' + (items.length ? items.map(it => itemRow(it, true)).join('') : '<p class="empty">Tap the star on any calculator, procedure, guideline or anatomy page to keep it here for quick access.</p>');
    } else {
      const list = KINDS[{ calculators: 'c', guidelines: 'g', anatomy: 'a', procedures: 'p' }[currentTab]].list;
      const areas = [...new Set(list.map(it => area(it.cat)))].sort((a, b) => catOrder(a) - catOrder(b) || a.localeCompare(b));
      const f = areas.includes(filters[currentTab]) ? filters[currentTab] : '';
      if (areas.length > 3) html += `<div class="filters" role="group" aria-label="Filter by area">${['', ...areas].map(a => `<button type="button" class="fchip" data-area="${esc(a)}" aria-pressed="${a === f}">${esc(a || 'All')}</button>`).join('')}</div>`;
      const groups = {};
      for (const it of list) if (!f || area(it.cat) === f) (groups[it.cat] = groups[it.cat] || []).push(it);
      const cats = Object.keys(groups).sort((a, b) => catOrder(a) - catOrder(b) || a.localeCompare(b));
      for (const c of cats) html += `<div class="group-h">${esc(c)}</div>` + groups[c].map(it => itemRow(it, false)).join('');
    }
    $('#list').innerHTML = html;
    document.querySelectorAll('#tabs a').forEach(a => {
      if (a.dataset.tab === currentTab && !q) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
  }

  /* ---------- Shared detail pieces ---------- */
  function head(it) {
    const on = favs.includes(it.key);
    return `<a class="back" href="#${KINDS[it.kind].tab}"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>${esc({ c: 'Calculators', g: 'Guidelines', a: 'Anatomy', p: 'Procedures' }[it.kind])}</a>
      <div class="doc-h"><div><div class="eyebrow">${esc(it.cat)}</div><h1>${esc(it.title)}</h1>${it.subtitle || it.summary ? `<p class="sub">${esc(it.subtitle || it.summary)}</p>` : ''}${it.source ? `<p class="source">Source: ${esc(it.source)}</p>` : ''}</div>
      <button class="star" id="star" type="button" aria-pressed="${on}" aria-label="${on ? 'Remove from saved' : 'Save'}" title="${on ? 'Remove from saved' : 'Save'}"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></button></div>`;
  }
  function related(it) {
    const links = (it.related || []).map(resolve).filter(Boolean);
    for (const k of backlinks[it.key] || []) if (!links.some(l => l.key === k)) links.push(byKey[k]);
    if (!links.length) return '';
    return `<section><h2>Related</h2><div class="chips">${links.map(l => `<a class="chip" href="#${l.key}"><span class="kind ${l.kind === 'c' ? 'c' : ''}">${KINDS[l.kind].label}</span>${esc(l.title)}</a>`).join('')}</div></section>`;
  }
  function refs(it) {
    if (!it.refs || !it.refs.length) return '';
    return `<details class="more" ${it.kind === 'c' ? '' : 'open'}><summary>References</summary><div class="refs"><ol>${it.refs.map(r => `<li>${esc(r)}</li>`).join('')}</ol></div></details>`;
  }
  const disclaimer = '<p class="disclaimer">Clinical decision support for trained clinicians. Summaries are condensed from the cited sources and may not reflect the newest revisions; verify against the full guideline, device instructions for use and local policy before acting. Not a substitute for clinical judgment.</p>';

  /* ---------- Calculators ---------- */
  function getState(calc) {
    if (formState[calc.key]) return formState[calc.key];
    const st = { sel: {}, num: {}, unit: {}, bool: {} };
    for (const f of calc.fields) {
      if (f.type === 'choice') st.sel[f.id] = (f.nodefault ? -1 : Math.max(0, f.options.findIndex(op => op.v === (f.default !== undefined ? f.default : f.options[0].v))));
      if (f.type === 'number') { st.num[f.id] = f.default != null ? String(f.default) : ''; st.unit[f.id] = 0; }
      if (f.type === 'bool') st.bool[f.id] = !!f.default;
    }
    return (formState[calc.key] = st);
  }
  function values(calc, st) {
    const v = {};
    for (const f of calc.fields) {
      if (f.type === 'choice') v[f.id] = st.sel[f.id] >= 0 ? f.options[st.sel[f.id]].v : undefined;
      if (f.type === 'bool') v[f.id] = !!st.bool[f.id];
      if (f.type === 'number') {
        const raw = String(st.num[f.id] || '').replace(',', '.').trim();
        const x = raw === '' ? null : parseFloat(raw);
        const factor = f.units ? f.units[st.unit[f.id] || 0].f : 1;
        v[f.id] = x === null || Number.isNaN(x) ? null : x * factor;
      }
    }
    return v;
  }
  function fieldHtml(calc, f, st) {
    const fid = `${calc.id}-${f.id}`;
    if (f.type === 'heading') return `<h3 class="section-h">${esc(f.label)}</h3>`;
    if (f.type === 'choice') {
      const isNum = f.options.every(op => typeof op.v === 'number') && calc.kind !== 'grade' && !f.compact;
      const opts = f.options.map((op, i) => `<label class="opt"><input type="radio" name="${fid}" id="${fid}-${i}" value="${i}" ${st.sel[f.id] === i ? 'checked' : ''}><span class="mark"></span><span class="ot">${esc(op.t)}${op.d ? `<span class="od">${esc(op.d)}</span>` : ''}</span>${isNum && !f.nopts ? `<span class="pts">${op.v > 0 ? '+' : ''}${op.v}</span>` : ''}</label>`).join('');
      return `<fieldset class="fs" data-fid="${f.id}"><legend>${esc(f.label)}</legend>${f.help ? `<p class="help">${esc(f.help)}</p>` : ''}<div class="${f.compact ? 'seg' : 'opts'}">${opts}</div></fieldset>`;
    }
    if (f.type === 'bool') {
      const showPts = typeof f.pts === 'number' && f.pts !== 0;
      return `<label class="opt" data-fid="${f.id}"><input type="checkbox" id="${fid}" ${st.bool[f.id] ? 'checked' : ''}><span class="mark"></span><span class="ot">${esc(f.label)}${f.d ? `<span class="od">${esc(f.d)}</span>` : ''}</span>${showPts ? `<span class="pts">${f.pts > 0 ? '+' : ''}${f.pts}</span>` : ''}</label>`;
    }
    if (f.type === 'number') {
      const unit = f.units ? `<select id="${fid}-u" aria-label="${esc(f.label)} unit">${f.units.map((u, i) => `<option value="${i}" ${st.unit[f.id] === i ? 'selected' : ''}>${esc(u.u)}</option>`).join('')}</select>` : (f.unit ? `<span class="u">${esc(f.unit)}</span>` : '');
      return `<div class="fs numrow" data-fid="${f.id}"><label for="${fid}">${esc(f.label)}${f.optional ? ' <span class="od" style="display:inline">(optional)</span>' : ''}</label><span class="numin"><input id="${fid}" type="text" inputmode="decimal" autocomplete="off" value="${esc(st.num[f.id])}" placeholder="—">${unit}</span>${f.help ? `<p class="help">${esc(f.help)}</p>` : ''}</div>`;
    }
    return '';
  }
  function groupBools(html, calc) {
    return html; // bools render as individual rows; grouped visually by the grid gap
  }
  function renderCalc(calc) {
    const st = getState(calc);
    const fields = calc.fields.map(f => fieldHtml(calc, f, st)).join('');
    $('#detail').innerHTML = `<article class="doc">${head(calc)}${calc.about ? `<p class="about">${fmt(calc.about)}</p>` : ''}
      <form class="form" id="calcform" autocomplete="off">${groupBools(fields, calc)}</form>
      <div class="result" id="result" aria-live="polite"></div>
      ${related(calc)}${refs(calc)}${disclaimer}</article>`;
    const form = $('#calcform');
    form.addEventListener('submit', e => e.preventDefault());
    form.addEventListener('input', () => update(calc));
    form.addEventListener('change', () => update(calc));
    update(calc);
  }
  function readForm(calc, st) {
    for (const f of calc.fields) {
      const fid = `${calc.id}-${f.id}`;
      if (f.type === 'choice') { const c = document.querySelector(`input[name="${fid}"]:checked`); st.sel[f.id] = c ? +c.value : -1; }
      if (f.type === 'bool') { const c = document.getElementById(fid); if (c) st.bool[f.id] = c.checked; }
      if (f.type === 'number') { const c = document.getElementById(fid); if (c) st.num[f.id] = c.value; const u = document.getElementById(fid + '-u'); if (u) st.unit[f.id] = +u.value; }
    }
  }
  function update(calc) {
    const st = getState(calc); readForm(calc, st);
    const v = values(calc, st);
    for (const f of calc.fields) {
      if (!f.showIf) continue;
      const el = document.querySelector(`[data-fid="${f.id}"]`); if (el) el.hidden = !f.showIf(v);
    }
    const r = IR.run(calc, v);
    const box = $('#result');
    if (r.missing || r.error) {
      box.className = 'result pending';
      const msg = r.error ? 'Check the inputs.' : (calc.kind === 'grade' ? 'Select a grade to see its definition.' : `Enter ${r.missing.slice(0, 3).join(', ')}${r.missing.length > 3 ? '…' : ''}.`);
      box.innerHTML = `<div class="score">—</div><div class="label">${esc(msg)}</div><div class="acts"><button class="btn" type="button" id="reset">Reset</button></div>`;
    } else {
      box.className = `result lv-${r.level || 'info'}`;
      const lines = (r.lines || []).filter(Boolean).map(l => `<p>${fmt(l)}</p>`).join('');
      box.innerHTML = `<div class="score">${esc(r.score)}<span class="unit">${esc(r.unit || '')}</span></div><div class="label">${fmt(r.label)}</div><div class="acts"><button class="btn primary" type="button" id="copy">Copy</button><button class="btn" type="button" id="reset">Reset</button></div>${lines ? `<div class="lines">${lines}</div>` : ''}`;
      $('#copy').onclick = () => copyText(reportText(calc, st, v, r));
    }
    $('#reset').onclick = () => { delete formState[calc.key]; renderCalc(calc); };
  }
  function reportText(calc, st, v, r) {
    const parts = [];
    for (const f of calc.fields) {
      if (f.showIf && !f.showIf(v)) continue;
      if (f.type === 'choice' && st.sel[f.id] >= 0 && calc.kind !== 'grade') parts.push(`${f.label}: ${f.options[st.sel[f.id]].t}`);
      if (f.type === 'bool' && st.bool[f.id]) parts.push(f.label);
      if (f.type === 'number' && st.num[f.id] !== '') parts.push(`${f.label}: ${st.num[f.id]} ${f.units ? f.units[st.unit[f.id] || 0].u : (f.unit || '')}`.trim());
    }
    let t = `${calc.title}: ${r.score}${r.unit ? ' ' + r.unit : ''} — ${String(r.label).replace(/\*\*/g, '')}`;
    if (parts.length) t += `\nInputs: ${parts.join('; ')}`;
    const lines = (r.lines || []).filter(Boolean);
    if (lines.length) t += '\n' + lines.map(l => String(l).replace(/\*\*/g, '')).join('\n');
    return t;
  }
  function toast(msg) {
    const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg; el.setAttribute('role', 'status');
    document.body.appendChild(el); setTimeout(() => el.remove(), 1800);
  }
  const native = () => window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.irCopy;
  function copyText(text) {
    if (native()) { native().postMessage(String(text)); toast('Copied to clipboard'); return; }
    const fallback = () => {
      let box = document.getElementById('copybox');
      if (!box) { box = document.createElement('textarea'); box.id = 'copybox'; box.className = 'copybox'; box.readOnly = true; $('#result').after(box); }
      box.value = text; box.focus(); box.select(); toast('Select and copy the text below');
    };
    try { navigator.clipboard.writeText(text).then(() => toast('Copied to clipboard'), fallback); } catch (e) { fallback(); }
  }

  /* ---------- Documents (guidelines & anatomy) ---------- */
  function sectionHtml(s, i) {
    let h = s.h ? `<h2>${esc(s.h)}</h2>` : '';
    if (s.p) h += `<p>${fmt(s.p)}</p>`;
    if (s.items) { const ul = `<ul>${s.items.map(x => `<li>${fmt(x)}</li>`).join('')}</ul>`; h += s.tone && !s.note ? `<div class="callout ${s.tone}">${ul}</div>` : ul; }
    if (s.table) h += `<div class="tbl"><table><thead><tr>${s.table.head.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${s.table.rows.map(r => `<tr>${r.map(c => `<td>${fmt(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    if (s.note) h += `<div class="callout ${s.tone || ''}">${fmt(s.note)}</div>`;
    return `<section id="sec-${i}">${h}</section>`;
  }
  function toc(it) {
    const secs = (it.sections || []).map((s, i) => [s.h, i]).filter(x => x[0]);
    if (secs.length < 5) return '';
    return `<nav class="toc" aria-label="On this page"><span class="toc-h">On this page</span>${secs.map(([h, i]) => `<button type="button" class="toc-a" data-sec="sec-${i}">${esc(h)}</button>`).join('')}</nav>`;
  }
  function renderDoc(it) {
    const fig = it.figure ? `<figure class="figure">${it.figure.svg}<figcaption>${esc(it.figure.caption)}</figcaption></figure>` : '';
    $('#detail').innerHTML = `<article class="doc">${head(it)}${toc(it)}${fig}${(it.sections || []).map(sectionHtml).join('')}${related(it)}${refs(it)}${disclaimer}</article>`;
  }

  /* ---------- Home ---------- */
  function renderHome() {
    const feat = ['c-nihss', 'c-aspects', 'c-ctpmismatch', 'c-mtici', 'c-meld', 'c-hemostasis', 'p-mt', 'p-tace', 'p-tipsp', 'p-vpkp', 'p-gae', 'p-pecdt', 'g-evt', 'g-anticoag', 'a-ecaica', 'a-hepatic'].map(k => byKey[k]).filter(Boolean);
    const recent = store.get('recent', []).map(k => byKey[k]).filter(Boolean).slice(0, 8);
    const chip = l => `<a class="chip" href="#${l.key}"><span class="kind ${l.kind === 'c' ? 'c' : ''}">${KINDS[l.kind].label}</span>${esc(l.title)}</a>`;
    $('#detail').innerHTML = `<article class="doc"><div class="hero"><div class="eyebrow">Interventional radiology reference</div><h1>Scores, guidelines and vascular anatomy at the table side</h1>
      <p>Calculators and grading systems that score as you tap, step-by-step procedure guides, condensed society guidelines with the numbers that matter, and collateral pathways to check before you embolise. Works offline once loaded.</p></div>
      <div class="stats"><a class="stat" href="#calculators"><b>${IR.calcs.length}</b><span>calculators and grading systems</span></a><a class="stat" href="#procedures"><b>${IR.procs.length}</b><span>procedure deep dives</span></a><a class="stat" href="#guidelines"><b>${IR.guides.length}</b><span>guideline summaries</span></a><a class="stat" href="#anatomy"><b>${IR.anatomy.length}</b><span>anatomy and collateral topics</span></a></div>
      ${recent.length ? `<section><h2>Recently viewed</h2><div class="chips">${recent.map(chip).join('')}</div></section>` : ''}
      <section><h2>Start here</h2><div class="chips">${feat.map(chip).join('')}</div></section>
      <section><h2>Tips</h2><ul><li>Search finds scores, tags and text inside guidelines (try “Adamkiewicz”, “metformin”, “LSF”).</li><li>Star any calculator, procedure, guideline or anatomy page to keep it under <strong>Saved</strong>.</li><li>Use the area buttons above each list to narrow it (e.g. Neuro, Hepatic, Venous).</li><li><strong>Copy</strong> on a result puts the score, inputs and interpretation on the clipboard for your report.</li>${native() ? '' : '<li>On a phone, use your browser’s “Add to Home Screen” to install the app.</li>'}</ul></section>
      ${disclaimer}</article>`;
  }

  /* ---------- Routing ---------- */
  function route() {
    const h = decodeURIComponent(location.hash.replace(/^#/, ''));
    const it = byKey[h];
    if (it) {
      currentKey = it.key; currentTab = KINDS[it.kind].tab;
      document.body.classList.add('show-detail');
      if (it.kind === 'c') renderCalc(it); else renderDoc(it);
      const recents = store.get('recent', []).filter(k => k !== it.key); recents.unshift(it.key); store.set('recent', recents.slice(0, 12));
      document.title = `${it.title} · IR Atlas`;
      if (window.matchMedia('(max-width: 820px)').matches) window.scrollTo(0, 0); else $('#detail').scrollTop = 0;
    } else {
      currentKey = null;
      if (['calculators', 'procedures', 'guidelines', 'anatomy', 'saved'].includes(h)) currentTab = h;
      document.body.classList.remove('show-detail');
      document.title = 'IR Atlas';
      renderHome();
    }
    renderList();
    const sel = document.querySelector('.item[aria-current="true"]');
    if (sel && !window.matchMedia('(max-width: 820px)').matches) sel.scrollIntoView({ block: 'nearest' });
  }

  document.addEventListener('click', e => {
    const fc = e.target.closest('.fchip');
    if (fc) { filters[currentTab] = fc.dataset.area; renderList(); $('#list').scrollTop = 0; return; }
    const ta = e.target.closest('.toc-a');
    if (ta) { const t = document.getElementById(ta.dataset.sec); if (t) t.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); return; }
    const b = e.target.closest('#star'); if (!b || !currentKey) return;
    favs = favs.includes(currentKey) ? favs.filter(k => k !== currentKey) : [currentKey, ...favs];
    store.set('favs', favs);
    const on = favs.includes(currentKey);
    b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Remove from saved' : 'Save'); b.title = on ? 'Remove from saved' : 'Save';
    b.querySelector('path').setAttribute('fill', on ? 'currentColor' : 'none');
    toast(on ? 'Saved' : 'Removed from saved');
    if (currentTab === 'saved') renderList();
  });
  $('#q').addEventListener('input', () => { if ($('#q').value.trim()) document.body.classList.remove('show-detail'); else if (currentKey) document.body.classList.add('show-detail'); renderList(); });
  $('#q').addEventListener('keydown', e => { if (e.key === 'Enter') { const first = document.querySelector('#list .item'); if (first) { location.hash = first.getAttribute('href'); $('#q').value = ''; } } if (e.key === 'Escape') { $('#q').value = ''; renderList(); } });
  document.addEventListener('keydown', e => { if (e.key === '/' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); $('#q').focus(); } });
  document.querySelectorAll('#tabs a').forEach(a => a.addEventListener('click', () => { $('#q').value = ''; }));
  window.addEventListener('hashchange', route);
  route();

  /* Offline support where service workers are allowed */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* not available in this context */ }
  }
})(window.IR);
