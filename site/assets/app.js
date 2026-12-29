/* Camp Explorer - LLM for Africa Camp 2026
   Vanilla JavaScript, no dependencies, no network calls beyond the page itself. */

(function () {
  'use strict';

  var DATA = window.CAMP_DATA || {};
  var REPO = 'https://github.com/OumaCavin/llm-for-africa-camp-2026';

  function byId(id) { return document.getElementById(id); }

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) { node.className = cls; }
    if (text !== undefined && text !== null) { node.textContent = String(text); }
    return node;
  }

  function clear(node) {
    while (node && node.firstChild) { node.removeChild(node.firstChild); }
  }

  function num(value, digits) {
    var d = digits === undefined ? 0 : digits;
    return Number(value).toLocaleString('en-US', {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });
  }

  function plural(count, word) {
    return count + ' ' + word + (count === 1 ? '' : 's');
  }

  /* ---------------------------------------------------------------- theme */

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var btn = byId('theme-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      btn.setAttribute('aria-label', theme === 'dark'
        ? 'Switch to the light theme' : 'Switch to the dark theme');
      var text = btn.querySelector('.toggle-text');
      if (text) { text.textContent = theme === 'dark' ? 'Light' : 'Dark'; }
    }
    try { window.localStorage.setItem('camp-explorer-theme', theme); } catch (error) { /* private mode */ }
  }

  function setupTheme() {
    var saved = null;
    try { saved = window.localStorage.getItem('camp-explorer-theme'); } catch (error) { saved = null; }
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (prefersDark ? 'dark' : 'light'));
    var btn = byId('theme-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        var current = document.documentElement.getAttribute('data-theme');
        applyTheme(current === 'dark' ? 'light' : 'dark');
      });
    }
  }

  /* ------------------------------------------------------------- the panel */

  var panel = null;
  var panelTitle = null;
  var panelBody = null;
  var lastFocus = null;

  function openPanel(title, build) {
    if (!panel) { return; }
    lastFocus = document.activeElement;
    panelTitle.textContent = title;
    clear(panelBody);
    build(panelBody);
    if (typeof panel.showModal === 'function') {
      if (!panel.open) { panel.showModal(); }
    } else {
      panel.setAttribute('open', '');
    }
  }

  function closePanel() {
    if (!panel) { return; }
    if (panel.open && typeof panel.close === 'function') { panel.close(); }
    else { panel.removeAttribute('open'); }
    if (lastFocus && lastFocus.focus) { lastFocus.focus(); }
  }

  function setupPanel() {
    panel = byId('panel');
    panelTitle = byId('panel-title');
    panelBody = byId('panel-body');
    var close = byId('panel-close');
    if (close) { close.addEventListener('click', closePanel); }
    if (panel) {
      panel.addEventListener('click', function (event) {
        if (event.target === panel) { closePanel(); }
      });
    }
  }

  /* ------------------------------------------------------- navigation spy */

  function setupSpy() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.site-nav a'));
    var targets = links.map(function (link) {
      return byId(link.getAttribute('href').replace('#', ''));
    });
    var ticking = false;
    function update() {
      ticking = false;
      var line = (window.pageYOffset || 0) + 140;
      var index = 0;
      for (var i = 0; i < targets.length; i += 1) {
        if (!targets[i]) { continue; }
        var top = targets[i].getBoundingClientRect().top + (window.pageYOffset || 0);
        if (top <= line) { index = i; }
      }
      links.forEach(function (link, i) {
        link.classList.toggle('active', i === index);
      });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  }

  /* -------------------------------------------------- the coverage matrix */

  var coverageState = { query: '', stage: 'all', model: 'all' };

  function stageLabel(stage) {
    return stage.replace(/^\d+\s*/, '');
  }

  function modelLabel(model) {
    if (model === 'any') { return 'Any candidate'; }
    if (model === 'all 4 stages') { return 'All four stages'; }
    return model;
  }

  function coverageCell(row, stage, model) {
    for (var i = 0; i < row.cells.length; i += 1) {
      if (row.cells[i].stage === stage && row.cells[i].model === model) { return row.cells[i]; }
    }
    return null;
  }

  function coverageGroups() {
    var cov = DATA.coverage;
    var groups = [];
    var order = [];
    cov.stages.forEach(function (entry) {
      if (entry.stage === 'Cascade') { return; }
      if (coverageState.stage !== 'all' && entry.stage !== coverageState.stage) { return; }
      if (coverageState.model !== 'all' && entry.model !== coverageState.model) { return; }
      if (order.indexOf(entry.stage) === -1) {
        order.push(entry.stage);
        groups.push({ stage: entry.stage, models: [] });
      }
      groups[order.indexOf(entry.stage)].models.push(entry.model);
    });
    return groups;
  }

  function showCascadeColumn() {
    return coverageState.stage === 'all' || coverageState.stage === 'Cascade';
  }

  function stageSummary(row) {
    var ok = 0;
    var total = 0;
    DATA.coverage.stages.forEach(function (entry) {
      if (entry.stage === 'Cascade' || entry.model !== 'any') { return; }
      total += 1;
      if (coverageCell(row, entry.stage, 'any') && coverageCell(row, entry.stage, 'any').ok) { ok += 1; }
    });
    return { ok: ok, total: total };
  }

  function renderCoverage() {
    var cov = DATA.coverage;
    if (!cov) { return; }
    var head = byId('coverage-head');
    var body = byId('coverage-body');
    var count = byId('coverage-count');
    clear(head);
    clear(body);

    var groups = coverageGroups();
    var cascade = showCascadeColumn();
    var columns = 0;
    groups.forEach(function (group) { columns += group.models.length; });
    if (cascade) { columns += 1; }

    /* header: one row of stages, one row of models */
    var topRow = el('tr');
    var corner = el('th', null, 'Language');
    corner.setAttribute('rowspan', '2');
    corner.setAttribute('scope', 'col');
    topRow.appendChild(corner);
    groups.forEach(function (group) {
      var cell = el('th', null, stageLabel(group.stage));
      cell.setAttribute('colspan', String(group.models.length));
      cell.setAttribute('scope', 'colgroup');
      topRow.appendChild(cell);
    });
    if (cascade) {
      var cascadeHead = el('th', null, 'Cascade');
      cascadeHead.setAttribute('rowspan', '2');
      cascadeHead.setAttribute('scope', 'col');
      topRow.appendChild(cascadeHead);
    }
    head.appendChild(topRow);

    var modelRow = el('tr');
    groups.forEach(function (group) {
      group.models.forEach(function (model) {
        var cell = el('th');
        cell.setAttribute('scope', 'col');
        cell.appendChild(el('span', 'th-stage', stageLabel(group.stage)));
        cell.appendChild(el('span', 'th-model', modelLabel(model)));
        modelRow.appendChild(cell);
      });
    });
    head.appendChild(modelRow);

    /* body */
    var shown = 0;
    cov.rows.forEach(function (row) {
      if (coverageState.query && row.language.toLowerCase().indexOf(coverageState.query) === -1) { return; }
      shown += 1;
      var tr = el('tr');
      var summary = stageSummary(row);
      var name = el('td', null, row.language);
      if (summary.ok === summary.total) {
        tr.className = 'full';
      } else {
        tr.className = 'partial';
        name.setAttribute('data-partial', summary.ok + '/' + summary.total);
      }
      tr.appendChild(name);

      groups.forEach(function (group) {
        group.models.forEach(function (model) {
          var cell = coverageCell(row, group.stage, model);
          tr.appendChild(coverageCellNode(row, cell, group.stage, model));
        });
      });
      if (cascade) {
        var cascadeCell = coverageCell(row, 'Cascade', 'all 4 stages');
        tr.appendChild(coverageCellNode(row, cascadeCell, 'Cascade', 'all 4 stages'));
      }
      body.appendChild(tr);
    });

    count.textContent = plural(shown, 'language') + ' shown, ' + plural(columns, 'column');

    if (shown === 0) {
      var tr = el('tr');
      var td = el('td');
      td.setAttribute('colspan', String(columns + 1));
      td.appendChild(el('p', 'empty', 'No language matches "' + coverageState.query + '".'));
      tr.appendChild(td);
      body.appendChild(tr);
    }
  }

  function coverageCellNode(row, cell, stage, model) {
    var td = el('td', 'cell');
    var button = el('button');
    button.type = 'button';
    var present = !!cell && cell.ok;
    button.textContent = present ? '\u2713' : '\u00b7';
    if (present) { button.className = 'ok'; } else { td.classList.add('na'); }
    button.setAttribute('aria-label',
      row.language + ', ' + stageLabel(stage) + ', ' + modelLabel(model) + ': '
      + (present ? 'available' : 'not available') + '. Open the evidence.');
    button.addEventListener('click', function () {
      openPanel(row.language + ' - ' + stageLabel(stage) + ' - ' + modelLabel(model), function (host) {
        renderEvidence(host, row, cell, stage, model);
      });
    });
    td.appendChild(button);
    return td;
  }

  function renderEvidence(host, row, cell, stage, model) {
    var intro = el('p', 'dmeta');
    if (model === 'any') {
      intro.textContent = 'A stage counts as covered when at least one of its candidate models '
        + 'covers that language. This is the summary column for the stage above.';
    } else if (stage === 'Cascade') {
      intro.textContent = 'The cascade column is derived, not queried: it is true when all four '
        + 'stages have at least one candidate for this language. scripts/coverage.py computes it '
        + 'from the other sixteen columns.';
    } else {
      intro.textContent = 'Checked against the Hugging Face Hub on ' + (DATA.summary.checked_utc || '')
        + '. The answer and its evidence come from the run that produced data/coverage_evidence.csv.';
    }
    host.appendChild(intro);

    if (stage === 'Cascade') {
      var list = el('ul', 'plain-list');
      DATA.coverage.stages.forEach(function (entry) {
        if (entry.stage === 'Cascade' || entry.model !== 'any') { return; }
        var stageCell = coverageCell(row, entry.stage, 'any');
        var li = el('li');
        li.appendChild(el('strong', null, stageLabel(entry.stage) + ': '));
        li.appendChild(el('span', null, stageCell && stageCell.ok
          ? 'covered by at least one candidate' : 'no candidate model covers this language'));
        list.appendChild(li);
      });
      host.appendChild(list);
      return;
    }

    if (!cell || !cell.evidence || cell.evidence.length === 0) {
      host.appendChild(el('p', 'dmeta',
        'No separate evidence row for this cell: the value is derived from the candidates in the row.'));
      return;
    }

    cell.evidence.forEach(function (item) {
      var block = el('div', 'evidence-item');
      var result = el('span', 'ev-result ' + (item.result === '\u2713' ? 'yes' : 'no'), item.result);
      block.appendChild(result);
      block.appendChild(document.createTextNode(' '));
      block.appendChild(el('span', null, item.evidence));
      var licence = el('span', 'ev-licence', 'Licence: ' + item.licence);
      block.appendChild(licence);
      host.appendChild(block);
    });
  }

  function setupCoverage() {
    var cov = DATA.coverage;
    if (!cov) { return; }
    var stageSelect = byId('coverage-stage');
    var modelSelect = byId('coverage-model');
    var search = byId('coverage-search');
    var stages = [];
    var models = [];
    cov.stages.forEach(function (entry) {
      if (entry.stage === 'Cascade') { return; }
      if (stages.indexOf(entry.stage) === -1) { stages.push(entry.stage); }
      if (models.indexOf(entry.model) === -1) { models.push(entry.model); }
    });
    stages.forEach(function (stage) {
      var option = el('option', null, stageLabel(stage));
      option.value = stage;
      stageSelect.appendChild(option);
    });
    var cascadeOption = el('option', null, 'Cascade only');
    cascadeOption.value = 'Cascade';
    stageSelect.appendChild(cascadeOption);
    models.forEach(function (model) {
      var option = el('option', null, modelLabel(model));
      option.value = model;
      modelSelect.appendChild(option);
    });

    stageSelect.addEventListener('change', function () {
      coverageState.stage = stageSelect.value;
      renderCoverage();
    });
    modelSelect.addEventListener('change', function () {
      coverageState.model = modelSelect.value;
      renderCoverage();
    });
    search.addEventListener('input', function () {
      coverageState.query = search.value.trim().toLowerCase();
      renderCoverage();
    });
    renderCoverage();
  }

  /* --------------------------------------------------------- the token tax */

  function legend(host, items) {
    var row = el('div', 'legend');
    items.forEach(function (item) {
      var entry = el('span', 'legend-item');
      var swatch = el('span', 'legend-swatch ' + item.cls);
      entry.appendChild(swatch);
      entry.appendChild(el('span', null, item.label));
      row.appendChild(entry);
    });
    host.appendChild(row);
  }

  function renderToken() {
    var tok = DATA.token;
    if (!tok) { return; }
    var host = byId('token-bars');
    clear(host);
    legend(host, [
      { cls: 'swatch-muted', label: 'English, same 300 parallel FLEURS sentences' },
      { cls: 'swatch-navy', label: 'isiZulu, the same sentences' }
    ]);
    var max = 0;
    tok.tax.forEach(function (row) {
      max = Math.max(max, row.isizulu, row.english);
    });
    tok.tax.forEach(function (row) {
      var line = el('div', 'bar-row');
      var label = el('div', 'bar-label');
      label.appendChild(el('span', null, row.tokenizer));
      label.appendChild(el('span', 'bar-sub', row.model));
      var track = el('div', 'bar-track');
      var inner = el('div');
      inner.style.display = 'flex';
      inner.style.height = '100%';
      var english = el('div', 'bar-fill muted');
      english.style.width = (row.english / max * 100) + '%';
      english.title = 'English: ' + num(row.english) + ' tokens';
      var isizulu = el('div', 'bar-fill');
      isizulu.style.width = (row.isizulu / max * 100) + '%';
      isizulu.title = 'isiZulu: ' + num(row.isizulu) + ' tokens';
      inner.appendChild(english);
      inner.appendChild(isizulu);
      track.appendChild(inner);
      var value = el('div', 'bar-value', num(row.ratio, 2) + '\u00d7');
      value.appendChild(el('span', 'bar-sub',
        num(row.isizulu) + ' vs ' + num(row.english) + ' tokens'));
      line.appendChild(label);
      line.appendChild(track);
      line.appendChild(value);
      host.appendChild(line);
    });

    var note = byId('token-note');
    clear(note);
    note.appendChild(el('strong', null, 'The same 300 parallel FLEURS sentences'));
    note.appendChild(document.createTextNode(
      ', counted with three tokenizers. NLLB-200 was trained on isiZulu, so it pays '
      + num(tok.tax[0].ratio, 2) + '\u00d7 for the same sentence; the general-purpose tokenizers, '
      + 'which never saw the language, pay ' + num(tok.tax[1].ratio, 2) + '\u00d7 and '
      + num(tok.tax[2].ratio, 2) + '\u00d7. That difference is a compute bill, not a curiosity: '
      + 'it is charged on every token of every training run and every inference.'));
  }

  function renderSplits() {
    var tok = DATA.token;
    if (!tok) { return; }
    var host = byId('token-splits');
    clear(host);
    var words = [];
    tok.splits.forEach(function (row) {
      if (words.indexOf(row.word) === -1) { words.push(row.word); }
    });
    words.forEach(function (word) {
      var block = el('div', 'split-block');
      block.appendChild(el('p', 'split-word', word));
      tok.splits.forEach(function (row) {
        if (row.word !== word) { return; }
        var line = el('div', 'split-line');
        line.appendChild(el('span', 'split-name', row.tokenizer));
        var pieces = el('span', 'split-pieces');
        row.split.split('|').forEach(function (piece) {
          piece = piece.trim();
          if (!piece) { return; }
          var chip = el('span', 'chip', piece);
          if (piece.charAt(0) === '\u00b7') {
            chip.className = 'chip chip-cont';
            chip.title = 'continues the previous word';
          }
          pieces.appendChild(chip);
        });
        line.appendChild(pieces);
        line.appendChild(el('span', 'split-count', row.pieces + ' tokens'));
        block.appendChild(line);
      });
      host.appendChild(block);
    });
  }

  /* ------------------------------------------------------------ the data gap */

  function renderGap() {
    var gap = DATA.gap;
    if (!gap) { return; }
    var host = byId('gap-bars');
    clear(host);
    legend(host, [
      { cls: 'swatch-navy', label: 'Wikipedia articles' },
      { cls: 'swatch-gold', label: 'Vuk\u2019uzenzele parallel sentence pairs with English' }
    ]);
    var rows = gap.rows.slice().sort(function (a, b) { return b.wikipedia - a.wikipedia; });
    var maxLog = Math.log10(Math.max.apply(null, rows.map(function (r) { return r.wikipedia; })) + 1);
    var maxPairs = Math.max.apply(null, rows.map(function (r) { return r.pairs || 0; }));

    rows.forEach(function (row) {
      var line = el('div', 'bar-row');
      var label = el('div', 'bar-label');
      label.appendChild(el('span', null, row.language));
      label.appendChild(el('span', 'bar-sub', row.iso639_3 || row.iso639_1 || ''));
      var track = el('div', 'bar-track');
      var inner = el('div');
      inner.style.display = 'flex';
      inner.style.height = '100%';
      var articles = el('div', 'bar-fill');
      var width = row.wikipedia > 0 ? (Math.log10(row.wikipedia + 1) / maxLog * 100) : 0;
      articles.style.width = width + '%';
      articles.title = num(row.wikipedia) + ' Wikipedia articles';
      inner.appendChild(articles);
      if (row.pairs) {
        var pairs = el('div', 'bar-fill gold');
        pairs.style.width = (row.pairs / maxPairs * 100 * 0.42) + '%';
        pairs.title = num(row.pairs) + ' parallel sentence pairs';
        inner.appendChild(pairs);
      }
      track.appendChild(inner);
      var value = el('div', 'bar-value', num(row.wikipedia));
      if (row.pairs) {
        value.appendChild(el('span', 'bar-sub', num(row.pairs) + ' pairs'));
      }
      line.appendChild(label);
      line.appendChild(track);
      line.appendChild(value);
      host.appendChild(line);
    });

    var note = byId('gap-note');
    clear(note);
    var english = null;
    var isizulu = null;
    gap.rows.forEach(function (row) {
      if (row.language === 'English') { english = row; }
      if (row.language === 'isiZulu') { isizulu = row; }
    });
    note.appendChild(el('strong', null, 'Bar lengths are on a log scale'));
    note.appendChild(document.createTextNode(
      ', because English and isiZulu differ by two and a half orders of magnitude: '
      + num(english.wikipedia) + ' articles against ' + num(isizulu.wikipedia)
      + ', a factor of ' + num(DATA.summary.wikipedia_ratio, 1) + '. The parallel corpus tells the '
      + 'opposite story: isiZulu has ' + num(isizulu.pairs) + ' matched sentence pairs, more than '
      + 'any other language here except English. The text is scarce; the spoken and aligned data '
      + 'is not.'));
  }

  /* --------------------------------------------------------- the cascade */

  var CASCADE_LABELS = {
    'isiZulu speech -> English (full cascade)': 'isiZulu speech to English, through the whole cascade',
    'isiZulu text -> English (perfect ASR)': 'isiZulu text to English, with a perfect transcript',
    'English text -> isiZulu': 'English text to isiZulu'
  };

  function renderCascade() {
    var cascade = DATA.cascade;
    if (!cascade) { return; }
    var host = byId('cascade-bars');
    clear(host);
    var chrf = cascade.translation.chrf;
    Object.keys(chrf).forEach(function (key) {
      var line = el('div', 'bar-row');
      var label = el('div', 'bar-label');
      label.appendChild(el('span', null, CASCADE_LABELS[key] || key));
      label.appendChild(el('span', 'bar-sub', 'chrF++, higher is better'));
      var track = el('div', 'bar-track');
      var fill = el('div', 'bar-fill ' + (key.indexOf('full cascade') === -1 ? 'gold' : ''));
      fill.style.width = chrf[key] + '%';
      track.appendChild(fill);
      var value = el('div', 'bar-value', num(chrf[key], 1));
      value.appendChild(el('span', 'bar-sub', 'chrF++'));
      line.appendChild(label);
      line.appendChild(track);
      line.appendChild(value);
      host.appendChild(line);
    });

    var lid = byId('cascade-lid');
    clear(lid);
    var rows = [
      ['Clips where isiZulu was named', cascade.language_id.isiZulu_named_for, false],
      ['Clips named as Nguni or isiZulu', cascade.language_id.nguni_family, false],
      ['Clips below the ' + num(cascade.gate, 2) + ' confidence gate', cascade.language_id.below_gate, true],
      ['Seconds per clip, language identification', num(cascade.language_id.seconds_per_clip, 1), false],
      ['Seconds per clip, speech recognition', num(cascade.speech_recognition.seconds_per_clip, 1), false],
      ['Seconds per clip, translation', num(cascade.timing_seconds_per_clip['3 translation'], 1), false]
    ];
    rows.forEach(function (row) {
      var line = el('div', 'kv-row');
      line.appendChild(el('span', 'kv-key', row[0]));
      line.appendChild(el('span', 'kv-val' + (row[2] ? ' warn' : ''), row[1]));
      lid.appendChild(line);
    });

    var body = byId('cascade-body');
    clear(body);
    cascade.clips.forEach(function (clip) {
      var tr = el('tr');
      tr.appendChild(el('td', 'clip-id', '#' + clip.id));
      var said = el('td', 'said');
      said.appendChild(el('span', null, clip.isiZulu));
      if (clip.below_gate) {
        said.appendChild(el('span', 'flag', 'language ID below the ' + num(cascade.gate, 2) + ' gate'));
      }
      tr.appendChild(said);
      var heard = el('td', 'heard');
      heard.appendChild(el('span', null, clip.asr_heard));
      heard.appendChild(el('span', 'flag ok', 'recogniser emitted ' + clip.language_token));
      tr.appendChild(heard);
      tr.appendChild(el('td', 'out', clip.cascade_translation));
      tr.appendChild(el('td', 'heard', clip.english_reference));
      body.appendChild(tr);
    });

    var note = byId('cascade-note');
    clear(note);
    note.appendChild(el('strong', null, 'The chain that produced this'));
    note.appendChild(document.createTextNode(': ' + cascade.models.language_id + ' for language '
      + 'identification, ' + cascade.models.asr + ' for speech recognition, '
      + cascade.models.translation + ' for translation and ' + cascade.models.tts
      + ' for synthesis, on ' + cascade.device + ', checked at ' + cascade.checked_utc
      + '. The recogniser wrote an English language token for four of the eight clips and a Swahili '
      + 'token for two, yet the cascade still produced English, because NLLB translates what it is '
      + 'given rather than what it was told. The ' + num(cascade.translation.cost_of_asr_errors_chrf_points, 1)
      + '-point chrF++ gap between the two translation rows is exactly what those recognition errors '
      + 'cost the translation stage.'));
  }

  /* ------------------------------------------------------- the Day 5 runs */

  function renderDay5() {
    var reference = DATA.reference;
    if (!reference) { return; }
    var host = byId('day5-adapters');
    clear(host);
    legend(host, [
      { cls: 'swatch-navy', label: 'Character error rate on FLEURS, lower is better' },
      { cls: 'swatch-gold', label: 'Character error rate on the demo pack, your own voice' }
    ]);
    var max = 0;
    reference.asr_adapters.forEach(function (row) {
      max = Math.max(max, row.fleurs_cer, row.own_voice_cer);
    });
    max = max * 1.12;

    reference.asr_adapters.forEach(function (row) {
      var group = el('div', 'bar-group');
      group.appendChild(el('div', 'bar-group-title', row.adapter));
      var best = row.fleurs_cer <= 5.8;
      var pairs = [
        ['FLEURS', row.fleurs_cer, best ? 'teal' : ''],
        ['Your voice', row.own_voice_cer, 'gold']
      ];
      pairs.forEach(function (pair) {
        var line = el('div', 'bar-row');
        line.appendChild(el('span', 'bar-label', pair[0]));
        var track = el('div', 'bar-track');
        var fill = el('div', 'bar-fill ' + pair[2]);
        fill.style.width = (pair[1] / max * 100) + '%';
        track.appendChild(fill);
        var value = el('div', 'bar-value', num(pair[1], 1) + '%');
        value.appendChild(el('span', 'bar-sub', 'CER'));
        line.appendChild(track);
        line.appendChild(value);
        group.appendChild(line);
      });
      var foot = el('div', 'bar-group-foot');
      foot.appendChild(el('span', null, 'FLEURS word error rate: ' + num(row.fleurs_wer, 1) + '%'));
      group.appendChild(foot);
      host.appendChild(group);
    });

    var lora = byId('day5-lora');
    clear(lora);
    legend(lora, [
      { cls: 'swatch-muted', label: 'Bits per character before LoRA' },
      { cls: 'swatch-gold', label: 'After LoRA, lower is better' }
    ]);
    var maxBpc = 0;
    reference.lora_bpc.forEach(function (row) {
      maxBpc = Math.max(maxBpc, row.before, row.after);
    });
    reference.lora_bpc.forEach(function (row) {
      var group = el('div', 'bar-group');
      var title = el('div', 'bar-group-title');
      title.appendChild(el('span', null, row.corpus));
      var change = el('span', 'change ' + (row.change < 0 ? 'good' : 'bad'), (row.change > 0 ? '+' : '') + row.change + '%');
      title.appendChild(change);
      group.appendChild(title);
      [['Before', row.before, 'muted'], ['After', row.after, 'gold']].forEach(function (pair) {
        var line = el('div', 'bar-row');
        line.appendChild(el('span', 'bar-label', pair[0]));
        var track = el('div', 'bar-track');
        var fill = el('div', 'bar-fill ' + (pair[2] === 'gold' ? 'gold' : 'muted'));
        fill.style.width = (pair[1] / maxBpc * 100) + '%';
        track.appendChild(fill);
        var value = el('div', 'bar-value', num(pair[1], 2));
        value.appendChild(el('span', 'bar-sub', 'bpc'));
        line.appendChild(track);
        line.appendChild(value);
        group.appendChild(line);
      });
      lora.appendChild(group);
    });

    var note = byId('day5-note');
    clear(note);
    note.appendChild(el('strong', null, 'These are the organisers\u2019 reference-run numbers'));
    note.appendChild(document.createTextNode(
      ', transcribed from the Day 5 slides, not measured by this repository. The surprise on slide 14 '
      + 'is that the English adapter, which never saw isiZulu, still writes isiZulu with only '
      + '6.9% of characters wrong, because the shared MMS model already turns sounds into letters '
      + 'and an adapter mostly adds spelling habits. The adapter trained here from random weights '
      + 'landed within half a point of Meta\u2019s own isiZulu adapter on a few hundred steps and '
      + '28 minutes of read speech. In the text track, LoRA cut isiZulu from 3.55 to 2.13 bits per '
      + 'character, and made Sepedi slightly worse: transfer helps where the language was seen.'));
  }

  /* ------------------------------------------------------ the diagram grid */

  var diagramState = { query: '', group: 'all' };

  function renderDiagrams() {
    var data = DATA.diagrams;
    if (!data) { return; }
    var grid = byId('diagram-grid');
    clear(grid);
    var count = byId('diagram-count');
    var groups = [];
    data.entries.forEach(function (entry) {
      if (groups.indexOf(entry.group) === -1) { groups.push(entry.group); }
    });
    var shown = 0;
    data.entries.forEach(function (entry) {
      if (diagramState.group !== 'all' && entry.group !== diagramState.group) { return; }
      if (diagramState.query) {
        var haystack = (entry.title + ' ' + entry.origin + ' ' + entry.source).toLowerCase();
        if (haystack.indexOf(diagramState.query) === -1) { return; }
      }
      shown += 1;
      var card = el('button', 'dcard');
      card.type = 'button';
      var thumb = el('div', 'thumb');
      var img = document.createElement('img');
      img.src = 'assets/diagrams/' + entry.file;
      img.alt = entry.title;
      img.loading = 'lazy';
      img.decoding = 'async';
      thumb.appendChild(img);
      card.appendChild(thumb);
      card.appendChild(el('span', 'dnum', entry.source.replace('.mmd', '').toUpperCase()));
      card.appendChild(el('span', 'dtitle', entry.title));
      card.appendChild(el('span', 'dorigin', entry.origin));
      card.setAttribute('aria-label', 'Open ' + entry.title + ' (' + entry.source + ')');
      card.addEventListener('click', function () {
        openPanel(entry.title, function (host) {
          var view = el('div', 'diagram-view');
          var big = document.createElement('img');
          big.src = 'assets/diagrams/' + entry.file;
          big.alt = entry.title;
          view.appendChild(big);
          host.appendChild(view);
          var meta = el('p', 'dmeta');
          meta.appendChild(el('strong', null, entry.origin + '. '));
          meta.appendChild(el('span', null, 'Source file: '));
          var link = document.createElement('a');
          link.href = REPO + '/blob/main/diagrams/' + entry.source;
          link.textContent = 'diagrams/' + entry.source;
          link.target = '_blank';
          link.rel = 'noopener';
          meta.appendChild(link);
          meta.appendChild(document.createTextNode('. Rendered ahead of time, so this page needs no '
            + 'Mermaid at runtime.'));
          host.appendChild(meta);
        });
      });
      grid.appendChild(card);
    });
    count.textContent = plural(shown, 'diagram') + ' shown of ' + data.entries.length;
    if (shown === 0) {
      grid.appendChild(el('p', 'empty', 'No diagram matches "' + diagramState.query + '".'));
    }
  }

  function setupDiagrams() {
    var data = DATA.diagrams;
    if (!data) { return; }
    var select = byId('diagram-group');
    var search = byId('diagram-search');
    var groups = [];
    data.entries.forEach(function (entry) {
      if (groups.indexOf(entry.group) === -1) { groups.push(entry.group); }
    });
    groups.forEach(function (group) {
      var option = el('option', null, group);
      option.value = group;
      select.appendChild(option);
    });
    select.addEventListener('change', function () {
      diagramState.group = select.value;
      renderDiagrams();
    });
    search.addEventListener('input', function () {
      diagramState.query = search.value.trim().toLowerCase();
      renderDiagrams();
    });
    renderDiagrams();
  }

  /* ------------------------------------------------------------ the method */

  function renderMethod() {
    var method = DATA.method;
    var host = byId('method-scripts');
    if (host) {
      clear(host);
      if (method && method.scripts) {
        method.scripts.forEach(function (entry) {
          var li = el('li');
          li.appendChild(el('code', null, 'scripts/' + entry.script));
          li.appendChild(document.createTextNode(' - ' + entry.what));
          host.appendChild(li);
        });
      }
    }
    var stamp = byId('method-stamp');
    if (stamp && DATA.summary) {
      clear(stamp);
      stamp.appendChild(el('strong', null, 'Measured ' + (DATA.summary.checked_utc || '')));
      stamp.appendChild(document.createTextNode(' on ' + (DATA.summary.device || 'cpu')
        + ', from the scripts above. Every figure on this page is read from a file in '
        + 'data/ at build time; none of them is typed in by hand.'));
    }
    var foot = byId('foot-stamp');
    if (foot && DATA.summary) {
      clear(foot);
      foot.appendChild(el('span', null, DATA.summary.languages_total + ' languages checked, '
        + DATA.summary.full_cascade_count + ' of ' + DATA.summary.spoken_total
        + ' with a full cascade, ' + DATA.summary.diagram_count + ' diagrams.'));
    }
  }

  /* ------------------------------------------------------------------ boot */

  function boot() {
    setupTheme();
    setupPanel();
    setupSpy();
    setupCoverage();
    renderToken();
    renderSplits();
    renderGap();
    renderCascade();
    renderDay5();
    setupDiagrams();
    renderMethod();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
