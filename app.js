import { arrangement, buildTimeline, categories, chartPayload, clamp, formatChart, grooves, instruments,
  keepBarIds, keys, locationAt, mod, newChartId, parseChart, parseExchange, styles } from './music.js';
                                                                                             
import { catalog, references } from './catalog.js';
import { bandInstruments, eventBeat, timedBeat } from './backing.js';
                                                          
                                         
import { initialMix, SampleEngine, Transport } from './audio.js';
                                              
import { currentStudio, getChart, loadData, loopLabels, loopSpan, newPractice, playPlan, saveData, singleNotes } from './studio.js';
                                                                     
import { dialogFrame, editor, editorPreview, esc, fretDialog, icon, library, libraryResults, loopDialog, mixer,
  option, practiceView, savedView, settings, sidebar, transportView, versionDialog, versionNames } from './views.js';
                                        
import { attachDiagnostics, downloadFile } from './verification.js';
import { coachPlan } from './coach.js';
                                                                       

                                                                                             
                                           
const views         = ['practice', 'library', 'editor', 'saved', 'settings'];
const engine = new SampleEngine();
const transport = new Transport(engine);
const data = loadData();
let studio = currentStudio(data);
let view       = (views.find(key => location.hash === '#' + key) ?? 'practice');
let modal                   ;
let returnFocus                     = null;
let proposed                 = 'original';
let barToEdit = 0;
let triadGroup = 0;
let query = '';
let filter = 'Todos';
let draft                   ;
let editorTimer                    ;
let toastTimer                    ;
let dragging = false;
let frame = 0;
let runVersion = 0;
let livePlan                          ;
let lastRun                                                                                 ;
let mode          = 'band';
let lastPreviewPosition = 0;
let lastChord = '';
let lastBar = -1;
let lastNotes = '';
let flashedNotes           = [];
let coachStyle                        ;
let coachSlow = true;
let status              = { state: 'idle', text: '' };
const debug = new URLSearchParams(location.search).get('debug') === '1';

const byId =                                      (id        ) => document.getElementById(id)            ;
const root = byId('app') ;
root.innerHTML = `<a class="skip" href="#main">Saltar para o conteúdo</a>
  <aside class="sidebar" id="sidebar"></aside><main id="main" class="main" tabindex="-1"></main>
  <footer class="transport" id="transport" aria-label="Reprodução"></footer>
  <dialog id="dialog" aria-labelledby="dialog-title"></dialog>
  <div id="toast" class="toast" role="status" hidden></div>
  <input id="import-file" type="file" accept=".txt,.json,text/plain,application/json" hidden>`;
const menu = byId('sidebar') ;
const main = byId('main') ;
const footer = byId('transport') ;
const dialog = byId                   ('dialog') ;
const importFile = byId                  ('import-file') ;

function toast(message        ) {
  const element = byId('toast') ;
  element.textContent = message;
  element.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { element.hidden = true; }, 3550);
}

function persist() {
  try { saveData(data); }
  catch { toast('O browser está sem espaço para guardar esta sessão.'); }
}

function activeBandRole() {
  const players = bandInstruments(studio.practice.groove);
  if (players.includes(studio.practice.instrument)) return studio.practice.instrument;
  if (studio.practice.instrument === 'bass' && players.includes('upright')) return 'upright';
  if (studio.practice.instrument === 'upright' && players.includes('bass')) return 'bass';
}

function isPlayingOver() {
  const role = activeBandRole();
  return Boolean(role && data.mix[role].muted);
}

function samePractice(p          , q          ) {
  return (Object.keys(p)                      ).every(key => p[key] === q[key]);
}

function coachSettings()                {
  return { style: coachStyle ?? (studio.practice.style === 'bluesy' ? 'blues' : 'jazz'), slow: coachSlow };
}

const isCoachMode = (kind         )                    => kind === 'coach-model' || kind === 'coach-band';

function renderMain() {
  const open = byId                    ('lesson-guide')?.open;
  const notationScroll = main.querySelector('.notation-scroll')?.scrollLeft ?? 0;
  const html = {
    practice: () => practiceView(studio, data, isPlayingOver(), data.saved.some(item => samePractice(item.practice, studio.practice)), coachSettings()),
    library: () => library(data, query, filter),
    editor: () => editor(data, draft),
    saved: () => savedView(data),
    settings: () => settings(studio, data, engine.manifest),
  }[view]();
  main.innerHTML = html + (debug && view === 'practice' ? '<details class="debug" id="debug"><summary>Diagnóstico de áudio</summary><pre id="debug-data"></pre></details>' : '');
  if (open && view === 'practice') byId                    ('lesson-guide') .open = true;
  const scroll = main.querySelector('.notation-scroll');
  if (scroll) scroll.scrollLeft = notationScroll;
  lastBar = -1;
  lastChord = '';
  lastNotes = '';
  if (view === 'editor') updateEditorPreview();
  if (view === 'settings' && !engine.manifest) void loadCredits();
  updateCursor();
}

function renderFooter() {
  footer.innerHTML = transportView(studio, status);
  updateControls();
  updateCursor();
}

function focusEquivalent(previous                    , scope            ) {
  if (!previous || previous.isConnected) return;
  const action = previous.dataset.action;
  const value = previous.dataset.value;
  const name = previous.getAttribute('name');
  const role = previous.dataset.role;
  const match = action
    ? [...scope.querySelectorAll             ('[data-action]')].find(item => item.dataset.action === action && item.dataset.value === value)
    : name
      ? [...scope.querySelectorAll             ('[name]')].find(item => item.getAttribute('name') === name && item.dataset.role === role)
      : previous.id ? byId(previous.id) : null;
  match?.focus({ preventScroll: true });
}

function render() {
  const previous = document.activeElement                      ;
  menu.innerHTML = sidebar(view);
  renderMain();
  renderFooter();
  if (modal) renderModal();
  focusEquivalent(previous, root);
}

function route(next      ) {
  closeModal();
  view = next;
  history.replaceState(null, '', '#' + next);
  render();
  if (next !== 'practice') {
    main.focus({ preventScroll: true });
  }
  window.scrollTo({ top: 0 });
}

async function loadCredits() {
  try {
    await engine.readManifest();
    if (view === 'settings') renderMain();
  } catch (error) {
    const text = byId('credits-status');
    if (text) text.textContent = (error         ).message;
  }
}

function updateControls() {
  const playing = transport.isRunning && engine.context?.state === 'running';
  const pending = transport.isPending;
  root.querySelectorAll             ('[data-action="coach-play"]').forEach(control => {
    control.setAttribute('aria-pressed', String((playing || pending) && control.dataset.value === mode));
  });
  const button = byId('play-button');
  if (button) {
    const label = pending ? 'Cancelar carregamento' : playing ? 'Pausar' : 'Reproduzir';
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label + ' (espaço)');
    button.classList.toggle('is-loading', pending);
    const wanted = playing ? 'i-pause' : 'i-play';
    if (!button.firstElementChild?.classList.contains(wanted)) button.innerHTML = icon(playing ? 'pause' : 'play');
  }
  const out = byId('audio-status');
  if (out) {
    out.textContent = pending && status.state !== 'error' ? 'A carregar áudio…' : status.state === 'ready' ? '' : status.text;
    out.dataset.state = status.state;
  }
  const error = byId('audio-error');
  if (error) {
    error.hidden = status.state !== 'error';
    error.querySelector('span') .textContent = status.state === 'error' ? status.text : '';
  }
}

function updateCursor() {
  const cursor = transport.sample();
  const { timeline } = studio;
  const { playing, count, beat, cycle } = cursor;
  const bounded = beat === timeline.total && !playing ? timeline.total - .0001 : beat;
  const position = mod(bounded, timeline.total);
  const chord = locationAt(timeline, position);
  const bar = timeline.bars[chord.barIndex];
  const seek = byId                  ('seek');
  if (seek && !dragging) {
    seek.value = String(position);
    seek.style.setProperty('--played', String(position / timeline.total * 100) + '%');
  }
  const label = byId('position-text');
  if (label) {
    const descriptive = count > 0 ? `A contar · ${5 - count}` : `Compasso ${chord.barIndex + 1} de ${timeline.bars.length}`;
    if (label.textContent !== descriptive) label.textContent = descriptive;
  }
  const chartLocation = byId('chart-location');
  if (chartLocation) {
    const info = `${bar.meter.join('/')} · ${timeline.bars.length} compassos${playing && !count && mode !== 'single' ? ' · ' + bar.section : ''}`;
    if (chartLocation.textContent !== info) chartLocation.textContent = info;
  }
  const isSounding = playing && !count && mode !== 'single' && mode !== 'solo' && mode !== 'harmony';
  const active = isSounding ? chord.id : '';
  if (lastChord !== active) {
    main.querySelector('.chord.is-playing')?.classList.remove('is-playing');
    if (active) main.querySelector(`[data-action="chord"][data-value="${CSS.escape(active)}"]`)?.classList.add('is-playing');
    lastChord = active;
  }
  if (lastBar !== (isSounding ? chord.barIndex : -1)) {
    main.querySelector('.bar.is-playing')?.classList.remove('is-playing');
    if (isSounding) main.querySelector(`[data-bar="${chord.barIndex}"]`)?.classList.add('is-playing');
    lastBar = isSounding ? chord.barIndex : -1;
  }
  if (isSounding) main.querySelector             ('.bar.is-playing')?.style.setProperty('--bar-progress', String(clamp((position - bar.start) / bar.length, 0, 1)));
  const hasLesson = livePlan?.events.some(event => event.role === 'lesson');
  const coaching = isCoachMode(mode);
  const trackNotes = playing && !count && hasLesson && !coaching && !['single', 'harmony', 'chorus', 'four'].includes(mode) && !(livePlan?.modelOnce && cycle > 0);
  const activeNotes = trackNotes ? studio.lesson.notes.flatMap((note, i) => {
    const feel = note.feel ?? 0;
    const onset = (livePlan ? timedBeat(note.at, livePlan, note.swing !== false) : note.at) + feel;
    const end = (livePlan ? timedBeat(note.at + note.length, livePlan, note.swing !== false) : note.at + note.length) + feel;
    return beat >= onset - .006 && beat < end + .018 ? [i] : [];
  }) : mode === 'single' && playing ? flashedNotes : [];
  const noteKey = activeNotes.length ? activeNotes.join(',') : '';
  if (lastNotes !== noteKey) {
    main.querySelectorAll('.playing-note').forEach(element => element.classList.remove('playing-note'));
    for (const i of activeNotes) {
      const element = main.querySelector             (`[data-note="${i}"]`);
      element?.classList.add('playing-note');
      main.querySelector(`[data-piano="${studio.lesson.notes[i]?.midi}"]`)?.classList.add('playing-note');
      const scroll = element?.closest('.notation-scroll');
      if (scroll && element) {
        const outer = scroll.getBoundingClientRect();
        const inner = element.getBoundingClientRect();
        if (inner.right > outer.right - 5) scroll.scrollLeft += inner.right - outer.right + 26;
      }
    }
    lastNotes = noteKey;
  }
  const phase = byId('coach-phase');
  if (phase) {
    let message = 'Ouve uma volta. Nas seguintes, inventa uma resposta com estas duas notas.';
    const model = coaching && playing && !count && cycle === 0 && livePlan?.modelOnce;
    if (coaching && playing) {
      message = count ? 'Prepara a entrada.' : model ? 'Ouve o modelo na primeira volta.' : 'É a tua vez. Muda o ritmo ou repete uma das notas.';
    }
    if (phase.textContent !== message) phase.textContent = message;
    const plan = livePlan;
    const cues = model && plan ? plan.events.filter(event => event.role === 'lesson') : [];
    main.querySelectorAll             ('[data-coach-hit]').forEach((cell, index) => {
      const event = cues[index];
      const onset = event && plan ? eventBeat(event, plan) : Infinity;
      cell.classList.toggle('coach-sounding', beat >= onset && beat < onset + (event?.length ?? 0));
    });
  }
  const diagnostic = byId('debug-data');
  if (diagnostic && diagnostic.parentElement instanceof HTMLDetailsElement && diagnostic.parentElement.open) {
    diagnostic.textContent = JSON.stringify({ cursor, metrics: engine.metrics, samples: engine.trace.slice(-12) }, null, 2);
  }
}

function animate() {
  frame = 0;
  updateCursor();
  if (transport.isRunning) frame = requestAnimationFrame(animate);
}
transport.change = () => {
  updateControls();
  updateCursor();
  if (!frame && transport.isRunning) frame = requestAnimationFrame(animate);
};
transport.finish = () => {
  if (mode === 'single' || mode === 'harmony' || mode === 'solo' || mode === 'four' || mode === 'chorus') {
    mode = 'band';
    transport.move(lastPreviewPosition);
  }
  updateControls();
  updateCursor();
};
engine.report = next => {
  status = next;
  updateControls();
};

function remember() {
  const id = studio.chart.id;
  data.recent = [id, ...data.recent.filter(item => item !== id)].slice(0, 8);
  persist();
}

function launch(plan              , start        , count        , kind         ) {
  livePlan = plan;
  mode = kind;
  lastRun = { plan, start, count, mode: kind };
  const wave = ++runVersion;
  engine.setMix(data.mix, new Set([...plan.events.map(event => event.role), ...(count ? ['click'         ] : [])]));
  void transport.play(plan, start, count).then(() => {
    if (wave === runVersion && transport.isRunning && ['band', 'with', 'chorus', 'four'].includes(kind)) remember();
  });
}

function start(kind      , here         , count         ) {
  const plan = playPlan(studio, data, kind);
  const before = transport.sample().beat;
  if (['solo', 'harmony', 'four', 'chorus'].includes(kind) && !['single', 'solo', 'harmony', 'four', 'chorus'].includes(mode)) {
    lastPreviewPosition = before;
  }
  const at = here ?? (kind === 'band' ? before : plan.start);
  launch(plan, at, count ?? (studio.practice.countIn && !['solo', 'harmony'].includes(kind) ? 4 : 0), kind);
}

function startCoach(kind           , here         , answer = false) {
  const plan = coachPlan(studio, data, coachSettings(), kind);
  if (answer) {
    plan.events = plan.events.filter(event => event.role !== 'lesson');
    plan.modelOnce = false;
  }
  const count = here === undefined && studio.practice.countIn ? 4 : 0;
  launch(plan, here ?? plan.start, count, kind);
}

function renderCoachChange(button             ) {
  const active = transport.isRunning || transport.isPending;
  renderMain();
  updateControls();
  focusEquivalent(button, main);
  if (active && isCoachMode(mode)) startCoach(mode);
}

function pause() {
  runVersion++;
  transport.pause();
}

function togglePlay() {
  if (transport.isPending || transport.isRunning && engine.context?.state === 'running') {
    pause();
    return;
  }
  if (isCoachMode(mode)) {
    const cursor = transport.sample();
    startCoach(mode, cursor.beat, cursor.cycle > 0 || livePlan?.modelOnce === false);
    return;
  }
  const interrupted = transport.isRunning && mode !== 'single';
  const isShortAudition = ['single', 'solo', 'harmony', 'four', 'chorus'].includes(mode);
  const resumeMode = interrupted ? mode         : mode === 'with' && data.practice.loop === 'passage' ? 'with' : 'band';
  const resumeBeat = !interrupted && isShortAudition ? lastPreviewPosition : transport.sample().beat;
  start(resumeMode, resumeBeat, interrupted ? 0 : undefined);
}

function audition(notes        , pitches             , highlights           = []) {
  if (mode !== 'single') lastPreviewPosition = transport.sample().beat;
  flashedNotes = highlights;
  launch(singleNotes(studio, data, notes.map(note => ({ ...note, feel: 0 })), pitches), 0, 0, 'single');
}

function refresh(change                    = {}, resume = true) {
  const position = transport.sample().beat;
  const running = transport.isRunning || transport.isPending;
  Object.assign(data.practice, change);
  studio = currentStudio(data);
  persist();
  render();
  if (running && resume) {
    if (isCoachMode(mode)) {
      startCoach(mode);
      return;
    }
    const next = mode === 'single' || mode === 'harmony' ? 'band' : mode;
    const changed = Object.keys(change);
    if (changed.length && changed.every(key => ['selected', 'instrument', 'style', 'variant', 'beginner'].includes(key))
      && next === mode && ['band', 'with', 'solo'].includes(next)) {
      const plan = playPlan(studio, data, next);
      if (transport.canReplaceLesson(plan)) {
        lastRun = { plan, start: position, count: 0, mode: next };
        void transport.replaceLesson(plan).then(replaced => {
          if (replaced && lastRun?.plan === plan) livePlan = plan;
        });
        return;
      }
    }
    start(next, position, 0);
  }
}

function seek(beat        ) {
  const playing = transport.isRunning || transport.isPending;
  pause();
  mode = 'band';
  transport.move(beat);
  if (playing) start('band', beat, 0);
}

function openChart(chart       , play = true, restored           ) {
  pause();
  status = { state: engine.context ? 'ready' : 'idle', text: '' };
  mode = 'band';
  data.practice = restored ? { ...restored } : newPractice(chart);
  studio = currentStudio(data);
  transport.move(loopSpan(studio).start);
  persist();
  route('practice');
  if (play) start('band');
}

function changeLoop(loop      , startNow = false) {
  if (startNow) {
    refresh({ loop }, false);
    start('with');
  } else {
    if (loop === 'bars') mode = 'band';
    refresh({ loop });
  }
}

function changeBarLoop(start        , end        ) {
  mode = 'band';
  refresh({ loop: 'bars', loopA: start, loopB: end });
}

function setMix() {
  engine.setMix(data.mix);
  persist();
  const pressed = String(isPlayingOver());
  root.querySelectorAll('[data-action="over"]').forEach(button => button.setAttribute('aria-pressed', pressed));
}

function playOver() {
  const role = activeBandRole();
  if (role) {
    const value = data.mix[role];
    value.muted = !value.muted;
    if (value.muted) value.solo = false;
    setMix();
    toast(value.muted ? `${instruments[role]} de acompanhamento silenciado.` : `${instruments[role]} de acompanhamento restaurado.`);
  }
  if (modal === 'mix') renderModal();
  if (!transport.isRunning || mode === 'solo' || mode === 'harmony' || mode === 'single') start('with');
}

function openModal(next       ) {
  if (!dialog.open) returnFocus = document.activeElement                      ;
  modal = next;
  if (next === 'version') {
    const current = studio.practice.version;
    proposed = current !== 'original' ? current : studio.timeline.bars.length === 12 && ['Jazz', 'Blues'].includes(studio.chart.category) ? 'three-blues' : 'five';
  }
  renderModal();
  if (!dialog.open) dialog.showModal();
}

function closeModal() {
  if (!dialog.open) { modal = undefined; return; }
  modal = undefined;
  dialog.close();
}
dialog.addEventListener('close', () => {
  modal = undefined;
  if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  returnFocus = null;
});
dialog.addEventListener('click', event => { if (event.target === dialog) closeModal(); });

function renderModal() {
  const previous = document.activeElement                      ;
  dialog.className = modal === 'mix' ? 'drawer' : '';
  if (modal === 'mix') dialog.innerHTML = mixer(studio, data, isPlayingOver());
  else if (modal === 'loop') dialog.innerHTML = loopDialog(studio);
  else if (modal === 'version') dialog.innerHTML = versionDialog(studio, proposed);
  else if (modal === 'fret') dialog.innerHTML = fretDialog(studio, triadGroup);
  else if (modal === 'starter') dialog.innerHTML = dialogFrame('Copiar uma pauta', `<label class="control"><span>Pauta de origem</span>
    <select id="starter-choice">${[...catalog, ...data.charts].map(item => option(item.id, item.title, studio.chart.id)).join('')}</select></label>
    <div class="dialog-actions"><button type="button" class="button primary" data-action="copy">Criar cópia</button></div>`);
  else if (modal === 'paste') dialog.innerHTML = dialogFrame('Colar pauta', '<label class="control"><span>Acordes</span><textarea rows="7" id="pasted-chart" placeholder="| Cmaj7 | Dm7 G7 | Cmaj7 |"></textarea></label><div class="dialog-actions"><button type="button" class="button primary" data-action="use-paste">Usar pauta</button></div>');
  else if (modal === 'transpose') dialog.innerHTML = dialogFrame('Transpor', `<label class="control"><span>Tonalidade de prática</span>
    <select id="transpose-key">${keys.map(value => option(value, value, studio.practice.key)).join('')}</select></label>
    <p class="dialog-intro">Tonalidade da pauta: ${esc(studio.chart.key)}</p>
    <div class="dialog-actions"><button type="button" class="button primary" data-action="apply-key">Transpor pauta</button></div>`);
  else if (modal === 'bar' && draft) {
    const bar = parseChart(draft.text)[barToEdit];
    if (!bar) return;
    const text = formatChart([bar]).split('\n').at(-1) .replace(/^\|\s*|\s*\|$/g, '');
    dialog.innerHTML = dialogFrame(`Compasso ${barToEdit + 1}`, `<form id="bar-form" class="dialog-fields">
      <label class="control"><span>Acordes</span><input name="chords" required value="${esc(text)}"></label>
      <div class="split-fields"><label class="control"><span>Secção</span><input name="section" maxlength="32" value="${esc(bar.section)}"></label>
        <label class="control"><span>Compasso</span><input name="meter" placeholder="4/4" value="${bar.meter.join('/')}"></label></div>
      <div id="bar-error" class="field-error" role="status"></div>
      <div class="dialog-actions"><button class="button primary" type="submit">Aplicar</button></div></form>`);
  }
  if (dialog.open) focusEquivalent(previous, dialog);
}

function updateEditorPreview() {
  const element = byId('editor-preview');
  if (!element || !draft) return;
  if (!draft.text.trim()) {
    element.innerHTML = '<p>Os acordes aparecem aqui à medida que preenches a pauta.</p>';
    return;
  }
  try { element.innerHTML = editorPreview(parseChart(draft.text)); }
  catch (error) { element.innerHTML = `<p class="field-error">${esc((error         ).message)}</p>`; }
}

function updateEditorText(text        ) {
  if (!draft) return;
  draft.text = text;
  const entry = byId                     ('chart-text');
  if (entry) entry.value = text;
  updateEditorPreview();
}

function editChart(source        , copy = false, reference                            ) {
  const category = source?.category ?? reference?.category ?? 'Jazz';
  draft = { id: copy ? undefined : source?.id, reference: reference?.id ?? source?.reference,
    title: source ? source.title + (copy ? ' · cópia' : '') : reference?.title ?? '', key: source?.key ?? 'C',
    category, bpm: source?.bpm ?? 112, groove: source?.groove ?? reference?.groove ?? (category === 'Natal' ? 'christmas' : 'swing'),
    text: source ? formatChart(source.bars) : '' };
  route('editor');
}

async function importChart(file      ) {
  try {
    if (file.size > 2000000) throw new Error('O ficheiro ultrapassa 2 MB.');
    const text = await file.text();
    if (file.name.toLowerCase().endsWith('.json') || /^\s*\{\s*"/.test(text)) {
      const imported = parseExchange(text);
      if (draft?.reference && imported.length === 1) {
        imported[0].reference = draft.reference;
        if (data.favorites.includes(draft.reference)) data.favorites.push(imported[0].id);
      }
      data.charts.push(...imported);
      persist();
      draft = undefined;
      openChart(imported[0], false);
      toast(`${imported.length} ${imported.length === 1 ? 'pauta importada' : 'pautas importadas'}.`);
    } else {
      parseChart(text);
      if (!draft) editChart();
      if (draft) {
        if (!draft.title) draft.title = file.name.replace(/\.[^.]+$/, '').slice(0, 100);
        draft.text = text;
        renderMain();
      }
      toast('Pauta importada. Confirma o título e a tonalidade.');
    }
  } catch (error) {
    toast(`Falha ao importar. ${(error         ).message}`);
  }
}

function saveDraft() {
  if (!draft) return;
  try {
    const title = draft.title.trim();
    if (!title) throw new Error('Escreve um título para a pauta.');
    const edited = parseChart(draft.text);
    const previous = draft.id && getChart(data, draft.id);
    const hasChange = previous && (previous.key !== draft.key || previous.title !== title || previous.bpm !== draft.bpm
      || previous.groove !== draft.groove || previous.category !== draft.category || formatChart(previous.bars) !== formatChart(edited));
    if (previous && !hasChange) { draft = undefined; openChart(previous); return; }
    const bars = previous ? keepBarIds(previous.bars, edited) : edited;
    const reference = draft.reference;
    const chart        = { id: newChartId(), title: previous && previous.title === title ? title.slice(0, 84) + ' · versão' : title,
      description: reference ? 'Pauta importada para a tua coleção.' : 'Pauta da tua coleção.',
      category: draft.category, key: draft.key, bpm: clamp(draft.bpm || 112, 35, 280), groove: draft.groove,
      form: `${bars.length} ${bars.length === 1 ? 'compasso' : 'compassos'}`, bars, study: [0, 0], reference };
    data.charts.push(chart);
    if (reference && data.favorites.includes(reference)) data.favorites.push(chart.id);
    draft = undefined;
    openChart(chart);
    toast('Pauta guardada.');
  } catch (error) {
    toast((error         ).message);
    byId('chart-text')?.focus();
  }
}

function saveSession() {
  if (data.saved.some(item => samePractice(item.practice, data.practice))) {
    route('saved');
    return;
  }
  const { current, after } = studio.lesson.context;
  data.saved.unshift({ id: newChartId(), chart: structuredClone(studio.chart), practice: { ...data.practice },
    savedAt: new Date().toISOString(), title: `${current.symbol} → ${after.symbol} · compasso ${current.barIndex + 1}` });
  persist();
  renderMain();
  toast('Frase e sessão guardadas.');
}

root.addEventListener('click', event => {
  const button = (event.target           ).closest             ('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  const value = button.dataset.value ?? '';
  const p = data.practice;
  switch (action) {
    case 'route': route(value        ); break;
    case 'open-chart': { const chart = getChart(data, value); if (chart) openChart(chart); break; }
    case 'close': closeModal(); break;
    case 'dialog': openModal(value         ); break;
    case 'chord': refresh({ selected: value, variant: 0 }); focusEquivalent(button, main); break;
    case 'play': togglePlay(); break;
    case 'play-mode': start(value        ); break;
    case 'coach-style': if (value === 'jazz' || value === 'blues') { coachStyle = value; renderCoachChange(button); } break;
    case 'coach-speed': coachSlow = !coachSlow; renderCoachChange(button); break;
    case 'coach-play':
      if (value === 'coach-model' || value === 'coach-band') {
        if (mode === value && (transport.isRunning || transport.isPending)) pause();
        else startCoach(value);
      }
      break;
    case 'variant': refresh({ variant: (p.variant + 1) % 4 }); break;
    case 'phrase-repeat': changeLoop(p.loop === 'passage' ? 'off' : 'passage', p.loop !== 'passage'); break;
    case 'loop-toggle': changeLoop(p.loop === 'off' ? 'passage' : 'off'); break;
    case 'restart': seek(p.loop === 'off' ? 0 : loopSpan(studio).start); break;
    case 'seek': seek(Number(value)); break;
    case 'over': playOver(); break;
    case 'tempo': refresh({ bpm: clamp(p.bpm + Number(value), 35, 280) }); break;
    case 'toggle': if (value === 'countIn') refresh({ countIn: !p.countIn }); break;
    case 'retry': if (lastRun) launch(lastRun.plan, lastRun.start, lastRun.count, lastRun.mode); break;
    case 'transpose': openModal('transpose'); break;
    case 'apply-key': {
      const key = byId                   ('transpose-key')?.value;
      closeModal();
      if (key && keys.includes(key)) refresh({ key });
      break;
    }
    case 'mix-mute':
    case 'mix-solo': {
      const role = value           ;
      const channel = data.mix[role];
      if (!channel) break;
      if (action === 'mix-mute') channel.muted = !channel.muted;
      else { channel.solo = !channel.solo; if (channel.solo) channel.muted = false; }
      setMix();
      renderModal();
      break;
    }
    case 'mix-reset': data.mix = initialMix(); setMix(); renderModal(); break;
    case 'note': {
      const note = studio.lesson.notes[Number(value)];
      if (note) audition([{ ...note, at: 0, length: Math.max(.45, note.length) }], undefined, [Number(value)]);
      break;
    }
    case 'pitch': audition([{ midi: Number(value), at: 0, length: .84, velocity: .77 }],
      modal === 'fret' ? 'guitar' : p.instrument); break;
    case 'triad': audition(value.split(',').map((midi, i) => ({ midi: Number(midi), at: i * .024, length: 1.1, velocity: .64 })), 'guitar'); break;
    case 'favorite': {
      const favorite = data.favorites.includes(value);
      data.favorites = favorite ? data.favorites.filter(item => item !== value) : [...data.favorites, value];
      persist();
      renderMain();
      focusEquivalent(button, main);
      toast(favorite ? 'Retirado dos favoritos.' : 'Adicionado aos favoritos.');
      break;
    }
    case 'filter': filter = value; renderMain(); focusEquivalent(button, main); break;
    case 'save': saveSession(); break;
    case 'unsave': data.saved = data.saved.filter(item => item.id !== value); persist(); renderMain(); toast('Sessão retirada dos guardados.'); break;
    case 'restore': {
      const saved = data.saved.find(item => item.id === value);
      if (saved) {
        const chart = getChart(data, saved.chart.id) ?? saved.chart;
        if (!getChart(data, chart.id)) data.charts.push(chart);
        openChart(chart, false, saved.practice);
        toast('Sessão restaurada.');
      }
      break;
    }
    case 'credits': void loadCredits(); break;
    case 'apply-version': closeModal(); refresh({ version: proposed }); break;
    case 'version-audition': {
      const preview = { ...data, practice: { ...p, version: proposed } };
      const sample = playPlan(currentStudio(preview), preview, 'with');
      launch(sample, sample.start, 0, 'with');
      break;
    }
    case 'edit-version': {
      const bars = arrangement(studio.chart, p.key, proposed);
      editChart({ ...studio.chart, title: `${studio.chart.title} · ${versionNames[proposed]}`, key: p.key, bars, groove: p.groove, bpm: p.bpm }, true);
      break;
    }
    case 'new': editChart(); break;
    case 'editor-list': draft = undefined; route('editor'); break;
    case 'edit': { const chart = getChart(data, value); if (chart) editChart(chart); break; }
    case 'copy': { const chart = getChart(data, byId                   ('starter-choice')?.value ?? ''); if (chart) editChart(chart, true); break; }
    case 'reference': editChart(undefined, false, references.find(item => item.id === value)); break;
    case 'import': importFile.click(); break;
    case 'paste': openModal('paste'); break;
    case 'use-paste': {
      const text = byId                     ('pasted-chart')?.value;
      if (text !== undefined) updateEditorText(text);
      closeModal();
      break;
    }
    case 'add-bar': {
      if (draft) {
        const text = draft.text.trim();
        const separator = !text || text.endsWith('|') ? '' : ' |';
        updateEditorText(text + separator + (text ? '\n' : '| ') + draft.key + ' |');
        const input = byId                     ('chart-text');
        input?.focus();
        input?.setSelectionRange(input.value.length, input.value.length);
      }
      break;
    }
    case 'edit-bar': barToEdit = Number(value); openModal('bar'); break;
    case 'export': downloadFile(new Blob([JSON.stringify(chartPayload(data.charts), null, 2)], { type: 'application/json' }), 'next-chord-pautas.json'); break;
  }
});

root.addEventListener('input', event => {
  const input = event.target                                          ;
  if (input.id === 'library-search') {
    query = input.value;
    byId('library-results') .innerHTML = libraryResults(data, query, filter);
  } else if (input.name === 'volume') {
    const role = input.dataset.role           ;
    if (!data.mix[role]) return;
    data.mix[role].volume = Number(input.value) / 100;
    byId('vol-' + role) .textContent = input.value + '%';
    engine.setMix(data.mix);
  } else if (input.name === 'drumRoom') {
    data.mix.drums.room = Number(input.value) / 100;
    byId('drum-room-value') .textContent = input.value + '%';
    engine.setMix(data.mix);
  } else if (input.name === 'seek') {
    dragging = true;
    const position = Number(input.value);
    const chord = locationAt(studio.timeline, Math.min(position, studio.timeline.total - .0001));
    byId('position-text') .textContent = `Compasso ${chord.barIndex + 1} de ${studio.timeline.bars.length}`;
    input.style.setProperty('--played', String(100 * position / studio.timeline.total) + '%');
  } else if (input.name === 'title' && draft) {
    draft.title = input.value;
  } else if (input.name === 'chartText' && draft) {
    draft.text = input.value;
    window.clearTimeout(editorTimer);
    editorTimer = window.setTimeout(updateEditorPreview, 180);
  }
});

root.addEventListener('change', event => {
  const input = event.target                                        ;
  const value = input.value;
  switch (input.name) {
    case 'instrument': if (Object.hasOwn(instruments, value)) refresh({ instrument: value              , variant: 0 }); break;
    case 'style': if (Object.hasOwn(styles, value)) refresh({ style: value         , variant: 0 }); break;
    case 'groove': if (Object.hasOwn(grooves, value)) refresh({ groove: value           }); break;
    case 'key': if (keys.includes(value)) refresh({ key: value }); break;
    case 'bpm': refresh({ bpm: clamp(Math.round(Number(value) || studio.practice.bpm), 35, 280) }); break;
    case 'seek': dragging = false; seek(Number(value)); break;
    case 'loop': if (Object.hasOwn(loopLabels, value)) changeLoop(value        ); break;
    case 'loopA': changeBarLoop(Number(value), Math.max(Number(value), data.practice.loopB)); break;
    case 'loopB': changeBarLoop(Math.min(Number(value), data.practice.loopA), Number(value)); break;
    case 'metronome':
    case 'countIn':
    case 'beginner':
    case 'modelOnce': refresh({ [input.name]: (input                    ).checked }); break;
    case 'swing': data.swing = value         ; refresh(); break;
    case 'pianoBank': data.pianoBank = value === 'salamander' ? 'salamander' : 'kw'; refresh(); break;
    case 'proposed': proposed = value                  ; renderModal(); break;
    case 'triadGroup': triadGroup = Number(value); renderModal(); break;
    case 'volume':
    case 'drumRoom': persist(); break;
    case 'draftKey': if (draft && keys.includes(value)) draft.key = value; break;
    case 'draftCategory': if (draft && categories.includes(value            )) draft.category = value            ; break;
    case 'draftGroove': if (draft && Object.hasOwn(grooves, value)) draft.groove = value          ; break;
    case 'draftBpm': if (draft) draft.bpm = clamp(Math.round(Number(value) || 112), 35, 280); break;
  }
});

root.addEventListener('submit', event => {
  const form = event.target                   ;
  if (form.id === 'editor-form') {
    event.preventDefault();
    saveDraft();
  } else if (form.id === 'bar-form' && draft) {
    event.preventDefault();
    try {
      const fields = new FormData(form);
      const section = String(fields.get('section') || 'A');
      if (/[\[\]|/]/.test(section)) throw new Error('Usa um nome de secção sem colchetes ou barras.');
      const meter = String(fields.get('meter'));
      if (!/^\d{1,2}\/(?:2|4|8|16)$/.test(meter)) throw new Error('Escreve um compasso como 4/4, 3/4 ou 6/8.');
      const bar = parseChart(`[${meter}] [${section}] | ${fields.get('chords')} |`);
      if (bar.length !== 1) throw new Error('Indica os acordes de um só compasso.');
      const bars = parseChart(draft.text);
      bars[barToEdit] = bar[0];
      updateEditorText(formatChart(bars));
      closeModal();
    } catch (error) { byId('bar-error') .textContent = (error         ).message; }
  }
});

importFile.addEventListener('change', () => {
  const file = importFile.files?.[0];
  if (file) void importChart(file);
  importFile.value = '';
});
document.addEventListener('keydown', event => {
  const target = event.target               ;
  if (event.code === 'Space' && !event.repeat && !dialog.open && !target.closest('input, textarea, select, button, summary, a, [contenteditable]')) {
    event.preventDefault();
    togglePlay();
  }
});
footer.addEventListener('pointercancel', () => { dragging = false; });
document.addEventListener('visibilitychange', () => { if (!document.hidden) updateCursor(); });

if (debug) attachDiagnostics(engine, transport, () => ({ data, studio, mode, livePlan }));
transport.move(pickInitialBeat());
render();

function pickInitialBeat() { return data.practice.loop === 'off' ? 0 : loopSpan(studio).start; }
