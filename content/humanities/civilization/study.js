(() => {
  'use strict';

  const BANK_KEY = 'studyhub_civilization_bank_v1';
  const PROGRESS_KEY = 'studyhub_civilization_progress_v1';
  const MOCK_SIZE = 40;
  const BATCH_SIZE = 20;
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const byId = id => document.getElementById(id);
  const screen = byId('screen');
  let bank = read(BANK_KEY, null);
  let saved = read(PROGRESS_KEY, { ratings: {}, exam: null });
  let questions = new Map();
  let mode = 'flash';
  let chapter = 'all';
  let batch = 0;
  let deck = [];
  let cardIndex = 0;
  let isReview = false;

  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      byId('storage-status').textContent = 'Browser storage is unavailable. This session will last until you close or reload the page.';
      return false;
    }
  }

  function dayKey(offset = 0) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .map(part => String(part).padStart(2, '0')).join('-');
  }

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function button(label, action, primary = false) {
    const node = element('button', label, primary ? 'civ-primary' : '');
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  }

  function actions(...buttons) {
    const row = element('div', '', 'civ-actions');
    row.append(...buttons);
    return row;
  }

  function heading(text, focus = false) {
    const node = element('h2', text);
    node.tabIndex = -1;
    screen.append(node);
    if (focus) node.focus();
    return node;
  }

  function shuffled(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function validatePack(pack) {
    const hasText = value => typeof value === 'string' && value.trim().length > 0;
    if (pack?.format !== 'studyhub-civilization-v1' || !Array.isArray(pack.questions) || pack.questions.length < MOCK_SIZE) {
      throw new Error('Choose a Chinese Civilization study pack with at least 40 questions.');
    }
    const ids = new Set();
    for (const q of pack.questions) {
      const validQuestion = q && hasText(q.id) && hasText(q.chapter) && hasText(q.prompt) && hasText(q.keyword);
      if (!validQuestion || ids.has(q.id) || !Array.isArray(q.options) || q.options.length < 2 ||
          q.options.length > letters.length || !q.options.every(hasText) || !Array.isArray(q.correct) ||
          !q.correct.length || new Set(q.correct).size !== q.correct.length ||
          !q.correct.every(i => Number.isInteger(i) && i >= 0 && i < q.options.length) ||
          (q.explanation != null && typeof q.explanation !== 'string')) {
        throw new Error('The study pack contains an invalid question.');
      }
      ids.add(q.id);
    }
    return pack;
  }

  function activate() {
    questions = new Map(bank.questions.map(q => [q.id, q]));
    byId('study').hidden = false;
    byId('import-panel').hidden = true;
    setMode('flash');
  }

  function setMode(next, focus = false) {
    mode = next;
    byId('flash-mode').setAttribute('aria-pressed', mode === 'flash');
    byId('mock-mode').setAttribute('aria-pressed', mode === 'mock');
    if (mode === 'mock') renderMock(focus);
    else if (deck.length) renderCard(focus);
    else renderFlashSetup(focus);
  }

  function getFlagged() {
    return bank.questions.filter(q => saved.ratings[q.id]?.flagged);
  }

  function reviewFlagged(flagged) {
    const today = dayKey();
    const due = flagged.filter(q => saved.ratings[q.id].due <= today);
    const later = flagged.filter(q => saved.ratings[q.id].due > today);
    startDeck([...shuffled(due), ...shuffled(later)], true);
  }

  function rate(id, flagged) {
    saved.ratings[id] = { practiced: true, flagged, due: flagged ? dayKey(1) : null };
    write(PROGRESS_KEY, saved);
  }

  function startDeck(list, review = false) {
    deck = list;
    cardIndex = 0;
    isReview = review;
    renderCard(true);
  }

  function selectField(label, entries, selected, onChange) {
    const field = element('label', label);
    const select = element('select');
    for (const [value, text] of entries) select.add(new Option(text, value));
    select.value = selected;
    select.addEventListener('change', () => onChange(select.value));
    field.append(select);
    return field;
  }

  function renderFlashSetup(focus = false) {
    screen.replaceChildren();
    heading('Keyword flashcards', focus);
    const flagged = getFlagged();
    const due = flagged.filter(q => saved.ratings[q.id].due <= dayKey()).length;
    const practiced = Object.values(saved.ratings).filter(rating => rating.practiced).length;
    screen.append(element('p', `${practiced} of ${bank.questions.length} practiced · ${flagged.length} flagged · ${due} due today`, 'civ-meta'));
    screen.append(element('p', 'Say the key answer aloud before you reveal it. Flag any answer you guessed or missed.'));

    const chapters = [...new Set(bank.questions.map(q => q.chapter))];
    const pool = chapter === 'all' ? bank.questions : bank.questions.filter(q => q.chapter === chapter);
    const ranges = Array.from({ length: Math.ceil(pool.length / BATCH_SIZE) }, (_, i) => [
      i, `Cards ${i * BATCH_SIZE + 1}–${Math.min(pool.length, (i + 1) * BATCH_SIZE)}`
    ]);
    const filters = element('div', '', 'civ-filters');
    filters.append(
      selectField('Chapter', [['all', 'All chapters'], ...chapters.map(name => [name, name])], chapter, value => {
        chapter = value;
        batch = 0;
        renderFlashSetup();
        screen.querySelector('select').focus();
      }),
      selectField('Batch', ranges, batch, value => { batch = Number(value); })
    );
    const review = button('Review flagged', () => reviewFlagged(flagged));
    review.disabled = flagged.length === 0;
    screen.append(filters, actions(
      button('Start batch', () => startDeck(pool.slice(batch * BATCH_SIZE, (batch + 1) * BATCH_SIZE)), true),
      button('Shuffle all chapters', () => startDeck(shuffled(bank.questions))),
      review
    ));
  }

  function resetFlash() {
    deck = [];
    renderFlashSetup(true);
  }

  function renderCard(focus = false) {
    screen.replaceChildren();
    if (cardIndex === deck.length) {
      heading(isReview ? 'Review complete' : 'Flashcard session complete', focus);
      const flagged = getFlagged();
      screen.append(element('p', `${deck.length} cards practiced · ${flagged.length} flagged in the bank`));
      const review = button('Review flagged', () => reviewFlagged(flagged));
      review.disabled = flagged.length === 0;
      screen.append(actions(button('Study options', resetFlash, true), review));
      return;
    }

    const q = deck[cardIndex];
    screen.append(element('p', `Card ${cardIndex + 1} of ${deck.length} · ${q.chapter}`, 'civ-meta'));
    heading(q.prompt, focus).className = 'civ-prompt';
    const reveal = button('Reveal answer', () => {
      const answer = element('div', '', 'civ-answer civ-details');
      answer.append(element('p', q.keyword, 'civ-key'));
      const original = q.correct.map(i => q.options[i]).join(' · ');
      if (q.explanation || original !== q.keyword) {
        const explanation = element('details');
        explanation.append(element('summary', 'Answer details'));
        if (original !== q.keyword) explanation.append(element('p', original));
        if (q.explanation) explanation.append(element('p', q.explanation));
        answer.append(explanation);
      }
      const advance = flagged => {
        rate(q.id, flagged);
        cardIndex++;
        renderCard(true);
      };
      const gotIt = button('Got it', () => advance(false), true);
      controls.before(answer);
      reveal.replaceWith(gotIt, button('Missed or guessed', () => advance(true)));
      answer.tabIndex = -1;
      answer.focus();
    }, true);
    const controls = actions(reveal, button('Study options', resetFlash));
    screen.append(controls);
  }

  function startMock() {
    saved.exam = {
      ids: shuffled(bank.questions).slice(0, MOCK_SIZE).map(q => q.id),
      answers: {}, guesses: {}, index: 0, submitted: false
    };
    write(PROGRESS_KEY, saved);
    renderMock(true);
  }

  function isCorrect(q, choices) {
    return choices.length === q.correct.length && q.correct.every(i => choices.includes(i));
  }

  function submitMock() {
    const exam = saved.exam;
    const unanswered = exam.ids.filter(id => !exam.answers[id]?.length).length;
    if (unanswered && !window.confirm(`Submit with ${unanswered} unanswered question${unanswered === 1 ? '' : 's'}?`)) return;
    for (const id of exam.ids) {
      if (exam.guesses[id] || !isCorrect(questions.get(id), exam.answers[id] || [])) {
        saved.ratings[id] = { ...saved.ratings[id], flagged: true, due: dayKey(1) };
      }
    }
    exam.submitted = true;
    write(PROGRESS_KEY, saved);
    renderMock(true);
  }

  function renderMock(focus = false) {
    screen.replaceChildren();
    const exam = saved.exam;
    if (!exam) {
      heading('40-question mock exam', focus);
      screen.append(element('p', `Each attempt draws 40 distinct questions from all ${bank.questions.length}. Mark guesses as you go and review them with your mistakes after submission.`),
        actions(button('Start mock exam', startMock, true)));
      return;
    }
    if (exam.submitted) {
      renderResults(exam, focus);
      return;
    }

    const q = questions.get(exam.ids[exam.index]);
    const selected = exam.answers[q.id] || [];
    const meta = element('p', '', 'civ-meta');
    function updateStatus() {
      const answered = exam.ids.filter(id => exam.answers[id]?.length).length;
      meta.textContent = `Question ${exam.index + 1} of ${MOCK_SIZE} · ${answered} answered`;
    }
    updateStatus();
    meta.setAttribute('aria-live', 'polite');
    screen.append(meta);
    heading(q.prompt, focus);

    const options = element('fieldset', '', 'civ-options');
    options.append(element('legend', q.correct.length === 1 ? 'Choose one answer' : `Choose ${q.correct.length} answers`));
    q.options.forEach((option, index) => {
      const label = element('label', '', 'civ-option');
      const input = element('input');
      input.type = q.correct.length === 1 ? 'radio' : 'checkbox';
      input.name = 'answer';
      input.value = index;
      input.checked = selected.includes(index);
      input.addEventListener('change', () => {
        exam.answers[q.id] = [...options.querySelectorAll('input:checked')].map(node => Number(node.value));
        write(PROGRESS_KEY, saved);
        updateStatus();
      });
      label.append(input, element('span', `${letters[index]}. ${option}`));
      options.append(label);
    });
    const guess = element('label', '', 'civ-guess');
    const checkbox = element('input');
    checkbox.type = 'checkbox';
    checkbox.checked = Boolean(exam.guesses[q.id]);
    checkbox.addEventListener('change', () => {
      exam.guesses[q.id] = checkbox.checked;
      write(PROGRESS_KEY, saved);
    });
    guess.append(checkbox, element('span', 'I guessed this one'));

    const jump = index => {
      exam.index = index;
      write(PROGRESS_KEY, saved);
      renderMock(true);
    };
    const previous = button('Previous', () => jump(exam.index - 1));
    const next = button('Next', () => jump(exam.index + 1), true);
    previous.disabled = exam.index === 0;
    next.disabled = exam.index === exam.ids.length - 1;
    screen.append(options, guess, actions(previous, next, button('Submit exam', submitMock, next.disabled)));
  }

  function renderResults(exam, focus) {
    const rows = exam.ids.map((id, index) => {
      const q = questions.get(id);
      const choices = exam.answers[id] || [];
      return { q, index, choices, correct: isCorrect(q, choices), guessed: exam.guesses[id] };
    });
    const score = rows.filter(row => row.correct).length;
    const review = rows.filter(row => !row.correct || row.guessed);
    heading(`${score} / ${MOCK_SIZE} correct`, focus);
    screen.append(element('p', `${review.length} questions to review, including ${review.filter(row => row.correct && row.guessed).length} correct guesses.`));
    const missed = button('Practice these flashcards', () => {
      setMode('flash');
      startDeck(review.map(row => row.q), true);
    }, true);
    missed.disabled = review.length === 0;
    screen.append(actions(missed, button('Start a new mock', startMock)));
    const list = element('ol', '', 'civ-results');
    const describe = (q, indexes) => indexes.map(i => `${letters[i]}. ${q.options[i]}`).join(' · ');
    for (const row of review) {
      const { q, index, choices, correct } = row;
      const item = element('li');
      const detail = element('details');
      const body = element('div', '', 'civ-details');
      const status = correct ? 'Correct guess' : choices.length ? 'Incorrect' : 'Unanswered';
      body.append(element('p', choices.length ? `Your answer: ${describe(q, choices)}` : 'You left this question unanswered.'));
      body.append(element('p', `Answer key: ${describe(q, q.correct)}`));
      if (q.explanation) body.append(element('p', q.explanation));
      detail.append(element('summary', `${index + 1}. ${status} · ${q.prompt}`), body);
      item.append(detail);
      list.append(item);
    }
    if (review.length) screen.append(list);
  }

  byId('bank-file').addEventListener('change', async event => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      bank = validatePack(JSON.parse(await file.text()));
      saved = { ratings: {}, exam: null };
      if (write(BANK_KEY, bank)) write(PROGRESS_KEY, saved);
      activate();
      byId('flash-mode').focus();
    } catch (error) {
      byId('import-status').textContent = error instanceof SyntaxError ? 'Choose the .json study pack.' : error.message;
    } finally {
      event.target.value = '';
    }
  });

  byId('flash-mode').addEventListener('click', () => setMode('flash'));
  byId('mock-mode').addEventListener('click', () => setMode('mock'));
  const root = document.documentElement;
  const applyTheme = theme => root.setAttribute('data-theme', theme);
  let theme;
  try { theme = localStorage.getItem('studyhub_theme'); } catch {}
  applyTheme(theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  byId('theme-toggle').addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('studyhub_theme', next); } catch {}
  });

  if (bank) {
    try { validatePack(bank); activate(); }
    catch { byId('import-status').textContent = 'Reload your study pack to start studying.'; }
  }
})();
