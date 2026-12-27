(() => {
  'use strict';

  const BANK_KEY = 'studyhub_civilization_bank_v1';
  const PROGRESS_KEY = 'studyhub_civilization_progress_v1';
  const MOCK_SIZE = 40;
  const BATCH_SIZE = 20;
  const EXAM_DAY = '2026-12-29';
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
  let sessionName = '';
  let sessionRatings = {};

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
    byId('review-mode').setAttribute('aria-pressed', mode === 'review');
    byId('mock-mode').setAttribute('aria-pressed', mode === 'mock');
    if (mode === 'mock') renderMock(focus);
    else if (mode === 'review') renderReview(focus);
    else if (deck.length) renderCard(focus);
    else renderFlashSetup(focus);
  }

  function reviewQueues() {
    const today = dayKey();
    const now = Date.now();
    const queues = { immediate: [], ready: [], laterToday: [], tomorrow: [], later: [] };
    for (const q of bank.questions) {
      const rating = saved.ratings[q.id];
      if (!rating) continue;
      if (rating.when === 'immediate') queues.immediate.push(q);
      else if (!rating.due) continue;
      else if (rating.due < today || (rating.due === today && (!rating.at || rating.at <= now))) queues.ready.push(q);
      else if (rating.due === today) queues.laterToday.push(q);
      else if (rating.due === dayKey(1)) queues.tomorrow.push(q);
      else queues.later.push(q);
    }
    return queues;
  }

  function schedule(choice) {
    if (choice === 'again') return { when: 'immediate', due: null, at: null };
    if (dayKey() === EXAM_DAY) {
      if (choice === 'tomorrow') return { when: 'scheduled', due: EXAM_DAY, at: Date.now() + 60 * 60 * 1000 };
      return { when: 'done', due: null, at: null };
    }
    const target = dayKey(choice === 'tomorrow' ? 1 : 2);
    const due = dayKey() < EXAM_DAY && target > EXAM_DAY ? EXAM_DAY : target;
    return { when: 'scheduled', due, at: null };
  }

  function reviewDateLabel(due) {
    if (due === EXAM_DAY && dayKey(1) !== due) return 'Exam day';
    if (due === dayKey(1)) return 'Tomorrow';
    return new Date(due + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function startDeck(list, name) {
    deck = list;
    cardIndex = 0;
    sessionName = name;
    sessionRatings = { again: 0, tomorrow: 0, gotIt: 0 };
    setMode('flash', true);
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

  function renderFlashSetup(focus = false, showFilters = false) {
    screen.replaceChildren();
    heading('Practice questions', focus);
    const queues = reviewQueues();
    const due = queues.immediate.length + queues.ready.length;
    const fresh = bank.questions.filter(q => !saved.ratings[q.id]?.practiced);
    const practiced = bank.questions.length - fresh.length;
    const summary = element('div', '', 'civ-overview');
    const progress = element('progress', '', 'civ-progress');
    progress.max = bank.questions.length;
    progress.value = practiced;
    progress.setAttribute('aria-label', 'Question bank coverage');
    summary.append(element('p', `${practiced} of ${bank.questions.length} questions practiced`, 'civ-count'), progress,
      element('p', due ? `${due} ready to review · ${fresh.length} new` : `${fresh.length} new · No reviews due now`, 'civ-muted'));
    const format = selectField('Practice format', [
      ['choices', 'Multiple choice'],
      ['recall', 'Recall only']
    ], saved.flashFormat || 'choices', value => {
      saved.flashFormat = value;
      write(PROGRESS_KEY, saved);
    });
    format.className = 'civ-format';
    screen.append(summary, format, actions(
      ...(due ? [button('Review due cards', () => setMode('review', true), true)] : []),
      ...(fresh.length ? [button(`Learn next ${Math.min(BATCH_SIZE, fresh.length)}`, () => startDeck(fresh.slice(0, BATCH_SIZE), 'New cards'), !due)] : []),
      button('Shuffle all chapters', () => startDeck(shuffled(bank.questions), 'All chapters'))
    ));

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
        renderFlashSetup(false, true);
        screen.querySelector('.civ-filters select').focus();
      }),
      selectField('Batch', ranges, batch, value => { batch = Number(value); })
    );
    const selectDeck = element('details', '', 'civ-details civ-fold');
    selectDeck.open = showFilters || chapter !== 'all' || batch !== 0;
    selectDeck.append(element('summary', 'Choose a chapter or batch'), filters,
      button('Start batch', () => startDeck(pool.slice(batch * BATCH_SIZE, (batch + 1) * BATCH_SIZE), 'Chapter practice')));
    screen.append(selectDeck);
    renderPlan(practiced);
  }

  function renderPlan(practiced) {
    if (dayKey() > EXAM_DAY) return;
    const panel = element('section', '', 'civ-plan');
    const total = bank.questions.length;
    const target = fraction => Math.min(total, Math.ceil(total * fraction / BATCH_SIZE) * BATCH_SIZE);
    const plan = [
      ['2026-12-26', 'Saturday', `Aim for ${target(1 / 3)} new cards. Retry misses after each set.`],
      ['2026-12-27', 'Sunday', `Clear due cards first. Aim to reach ${target(2 / 3)} practiced.`],
      ['2026-12-28', 'Monday', 'Finish the bank. Take a 40-question mock and review your guesses and errors.'],
      [EXAM_DAY, 'Tuesday', 'Clear due cards and revisit Monday’s misses. Keep the last session light before the evening exam.']
    ];
    panel.append(element('h3', 'Plan through Tuesday night'));
    const list = element('ol');
    for (const [date, label, task] of plan) {
      const item = element('li');
      if (date === dayKey()) {
        item.className = 'civ-today';
        item.setAttribute('aria-current', 'date');
      }
      item.append(element('strong', date === dayKey() ? `${label} · Today` : label), element('p', task));
      list.append(item);
    }
    panel.append(list);
    if (practiced === total) panel.append(element('p', 'Full bank practiced. Focus on review and mock results.', 'civ-muted'));
    screen.append(panel);
  }

  function renderReview(focus = false) {
    screen.replaceChildren();
    heading('Review queue', focus);
    const { immediate, ready, laterToday, tomorrow, later } = reviewQueues();
    const nextReviewTime = Math.min(...laterToday.map(q => saved.ratings[q.id].at));
    screen.append(element('p', 'Start with missed answers and guesses. Then work through reviews whose scheduled time has arrived.'));
    const rows = [
      ['Review now', immediate, 'Missed cards and mock-exam guesses.', true],
      ['Scheduled and due', ready, 'Cards ready for another practice attempt.', true],
      ...(laterToday.length ? [['Later today', laterToday, `Next at ${new Date(nextReviewTime).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}.`, false]] : []),
      ['Tomorrow', tomorrow, 'These will move into your due queue tomorrow.', false],
      ...(later.length ? [['Coming up', later, `Next: ${reviewDateLabel(later.map(q => saved.ratings[q.id].due).sort()[0])}.`, false]] : [])
    ];
    const grid = element('div', '', 'civ-review-grid');
    for (const [name, cards, description, available] of rows) {
      const tile = element('section', '', 'civ-review-tile');
      const top = element('div', '', 'civ-review-top');
      top.append(element('h3', name), element('span', String(cards.length), 'civ-queue-count'));
      tile.append(top, element('p', description, 'civ-muted'));
      if (available && cards.length) {
        tile.append(button(name === 'Review now' ? 'Retry missed cards' : 'Start due review', () => {
          const queue = reviewQueues();
          const list = name === 'Review now' ? queue.immediate : queue.ready;
          startDeck(list.slice(0, BATCH_SIZE), name);
        }, name === 'Review now'));
      }
      grid.append(tile);
    }
    screen.append(grid, actions(button('Refresh queues', () => renderReview(true))));
  }

  function finishFlash(next = 'flash') {
    deck = [];
    setMode(next, true);
  }

  function renderCard(focus = false) {
    screen.replaceChildren();
    if (cardIndex === deck.length) {
      heading('Set complete', focus);
      const { immediate } = reviewQueues();
      const { again, tomorrow, gotIt } = sessionRatings;
      const laterLabel = dayKey() === EXAM_DAY ? 'later today' : 'tomorrow';
      screen.append(element('p', `${deck.length} cards practiced · ${again} to retry · ${tomorrow} for ${laterLabel} · ${gotIt} marked Got it`),
        actions(
          ...(immediate.length ? [button(`Retry ${Math.min(immediate.length, BATCH_SIZE)} now`, () => startDeck(immediate.slice(0, BATCH_SIZE), 'Review now'), true)] : []),
          button('Study options', () => finishFlash(), !immediate.length),
          button('Review queue', () => finishFlash('review'))
        ));
      return;
    }

    const q = deck[cardIndex];
    const title = heading(sessionName);
    const progress = element('progress', '', 'civ-progress');
    progress.max = deck.length;
    progress.value = cardIndex;
    progress.setAttribute('aria-label', 'Cards completed in this set');
    screen.append(element('p', `Card ${cardIndex + 1} of ${deck.length} · ${q.chapter}`, 'civ-meta'), progress);

    const multipleChoice = saved.flashFormat !== 'recall';
    let selection = [];
    let checked = false;
    const inner = element('span', '', 'civ-flip-inner');
    const front = element('span', '', 'civ-face civ-front');
    const back = element('span', '', 'civ-face civ-back-face');
    const frontHint = element('span', multipleChoice ? 'Choose from the options below' : 'Say the answer, then tap to flip', 'civ-flip-hint');
    front.append(element('span', 'Question', 'civ-face-label'), ...bilingualText(q.prompt, 'civ-card-question'),
      frontHint);
    const outcome = element('span', 'Key answer', 'civ-face-label');
    back.append(outcome, ...bilingualText(q.keyword, 'civ-key'),
      element('span', multipleChoice ? 'Tap to see the question and choices' : 'Tap to see question', 'civ-flip-hint'));
    back.setAttribute('aria-hidden', 'true');
    inner.append(front, back);
    const flip = button('', () => {
      const turned = flip.classList.toggle('is-flipped');
      front.setAttribute('aria-hidden', turned);
      back.setAttribute('aria-hidden', !turned);
      flip.setAttribute('aria-pressed', turned);
      ratings.hidden = !turned;
      details.hidden = !turned || !details.childElementCount;
      if (multipleChoice) options.hidden = turned;
    });
    flip.className = multipleChoice ? 'civ-flip civ-flip-choices' : 'civ-flip';
    flip.setAttribute('aria-pressed', 'false');
    flip.disabled = multipleChoice;
    flip.append(inner);

    const details = element('details', '', 'civ-details civ-fold');
    const original = q.correct.map(i => q.options[i]).join(' · ');
    if (q.explanation || original !== q.keyword) {
      details.append(element('summary', 'Answer details'));
      if (original !== q.keyword) details.append(element('p', original));
      if (q.explanation) details.append(element('p', q.explanation));
    }
    details.hidden = true;

    const rate = choice => {
      saved.ratings[q.id] = { practiced: true, ...schedule(choice) };
      write(PROGRESS_KEY, saved);
      sessionRatings[choice]++;
      cardIndex++;
      renderCard(true);
    };
    const good = schedule('gotIt');
    const tomorrow = schedule('tomorrow');
    const ratings = element('div', '', 'civ-ratings');
    const again = ratingButton('Again', 'Retry after this set', 'again', rate);
    const gotIt = ratingButton('Got it', good.due ? `Review ${reviewDateLabel(good.due)}` : 'Done for today', 'gotIt', rate);
    ratings.append(again,
      ratingButton(tomorrow.at ? 'Later today' : 'Tomorrow', tomorrow.at ? 'In 1 hour' : 'Review the next day', 'tomorrow', rate),
      gotIt
    );
    ratings.hidden = true;
    screen.append(flip);
    let options;
    if (multipleChoice) {
      const check = button('Check answer', () => {
        if (checked || selection.length !== q.correct.length) return;
        checked = true;
        const correct = isCorrect(q, selection);
        const answerLetters = q.correct.map(index => letters[index]).join(' and ');
        outcome.textContent = correct ? 'Correct' : `Not quite · Correct answer ${answerLetters}`;
        outcome.classList.add(correct ? 'civ-feedback-correct' : 'civ-feedback-missed');
        again.classList.toggle('civ-primary', !correct);
        gotIt.classList.toggle('civ-primary', correct);
        const marked = choiceField(q, selection, null, true);
        options.replaceWith(marked);
        options = marked;
        frontHint.textContent = 'Tap to see the key answer';
        check.hidden = true;
        flip.disabled = false;
        flip.click();
        flip.focus();
      }, true);
      check.disabled = true;
      options = choiceField(q, selection, choices => {
        selection = choices;
        check.disabled = selection.length !== q.correct.length;
      });
      screen.append(options, check);
    }
    screen.append(ratings, details, actions(button('End set', () => finishFlash())));
    if (focus) (multipleChoice ? title : flip).focus();
  }

  function ratingButton(label, hint, choice, onRate) {
    const control = button('', () => onRate(choice), choice === 'gotIt');
    control.classList.add(`civ-rating-${choice}`);
    control.append(element('strong', label), element('span', hint));
    return control;
  }

  function bilingualText(text, className) {
    const split = /^(.+?)[？：。]\s+(?=[A-Za-z])/.exec(text);
    const slash = /\s+\/\s+/.exec(text);
    const at = className === 'civ-card-question' ? split?.[0].length : slash?.index;
    if (!at) return [element('span', text, className)];
    const first = element('span', text.slice(0, at).trim(), className);
    first.lang = 'zh-Hans';
    const second = element('span', text.slice(className === 'civ-card-question' ? at : at + slash[0].length).trim(), 'civ-card-translation');
    return [first, second];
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

  function choiceField(q, selected, onChange, graded = false) {
    const options = element('fieldset', '', 'civ-options');
    options.disabled = graded;
    options.append(element('legend', graded ? 'Answer choices' :
      q.correct.length === 1 ? 'Choose one answer' : `Choose ${q.correct.length} answers`));
    q.options.forEach((option, index) => {
      const label = element('label', '', 'civ-option');
      const input = element('input');
      input.type = q.correct.length === 1 ? 'radio' : 'checkbox';
      input.name = 'answer';
      input.value = index;
      input.checked = selected.includes(index);
      if (!graded) {
        input.addEventListener('change', () => {
          onChange([...options.querySelectorAll('input:checked')].map(node => Number(node.value)));
        });
      }
      label.append(input, element('span', `${letters[index]}. ${option}`));
      if (graded && q.correct.includes(index)) {
        label.classList.add('civ-choice-correct');
        label.append(element('span', 'Correct', 'civ-choice-status'));
      } else if (graded && input.checked) {
        label.classList.add('civ-choice-missed');
        label.append(element('span', 'Your pick', 'civ-choice-status'));
      }
      options.append(label);
    });
    return options;
  }

  function submitMock() {
    const exam = saved.exam;
    const unanswered = exam.ids.filter(id => !exam.answers[id]?.length).length;
    if (unanswered && !window.confirm(`Submit with ${unanswered} unanswered question${unanswered === 1 ? '' : 's'}?`)) return;
    for (const id of exam.ids) {
      if (exam.guesses[id] || !isCorrect(questions.get(id), exam.answers[id] || [])) {
        saved.ratings[id] = { ...saved.ratings[id], ...schedule('again') };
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

    const options = choiceField(q, selected, choices => {
      exam.answers[q.id] = choices;
      write(PROGRESS_KEY, saved);
      updateStatus();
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
    const missed = button('Practice these flashcards', () => startDeck(review.map(row => row.q), 'Mock review'), true);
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
  byId('review-mode').addEventListener('click', () => setMode('review'));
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
