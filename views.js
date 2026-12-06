import { accidental, arrangement, categories, grooves, instruments, keys, midiName, mod, pitchName, styles, toneName } from './music.js';
                                                                       
import { catalog, references } from './catalog.js';
import { bandInstruments } from './backing.js';
                                            
import { drumNames, stringLabels, triad, tuning } from './phrases.js';
                                                       
import { loopLabels } from './studio.js';
                                                      
                                                        
import { coachIdea } from './coach.js';
                                                

export const esc = (value                 ) => String(value).replace(/[&<>"']/g, char =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] );
const checked = (state         ) => state ? 'checked' : '';
const selected = (value                 , current                 ) => value === current ? 'selected' : '';
const pressed = (value         ) => `aria-pressed="${value}"`;
const labels                       = {
  practice: 'Prática', library: 'Repertório', editor: 'As minhas progressões', saved: 'Guardados', settings: 'Definições e créditos',
};
const icons = {
  practice: 'grid', library: 'music', editor: 'edit', saved: 'bookmark', settings: 'settings',
  mix: 'mix', play: 'play', pause: 'pause', repeat: 'repeat', back: 'back', heart: 'heart', bookmark: 'bookmark', music: 'music',
  more: 'more', plus: 'plus', close: 'close', headphones: 'headphones', check: 'check', search: 'search',
};
export const icon = (name                    ) => `<span class="icon i-${icons[name]}" aria-hidden="true"></span>`;

export const option = (value                 , label        , current                 ) =>
  `<option value="${esc(value)}" ${selected(value, current)}>${esc(label)}</option>`;
const options = (values                        , current        ) =>
  Object.entries(values).map(([id, label]) => option(id, label, current)).join('');
const keyOptions = (key        ) => keys.map(value => option(value, value, key)).join('');
const chordText = (symbol        ) => {
  const root = symbol.match(/^[A-G][♭♯]{0,2}/)?.[0] ?? symbol;
  return `<span>${esc(root)}</span><sup>${esc(symbol.slice(root.length))}</sup>`;
};
const mark = `<span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>`;

export function sidebar(view      ) {
  const link = (page      ) => `<button type="button" class="nav-link" data-action="route" data-value="${page}"
    aria-label="${labels[page]}" ${page === view ? 'aria-current="page"' : ''}>${icon(page)}
    ${page === 'editor' ? '<span class="editor-nav-full">As minhas progressões</span><span class="editor-nav-short" aria-hidden="true">Progressões</span>' : '<span>' + labels[page] + '</span>'}</button>`;
  return `<div class="sidebar-head"><button type="button" class="brand" data-action="route" data-value="practice">
      ${mark}<span>next<span class="brand-light"> chord</span><span class="brand-dot">.</span></span></button>
      <button type="button" class="mobile-settings icon-button" data-action="route" data-value="settings" title="Definições e créditos" aria-label="Definições e créditos">${icon('settings')}</button>
    </div>
    <nav class="navigation" aria-label="Principal">${(['practice', 'library', 'editor', 'saved']          ).map(link).join('')}</nav>
    <div class="sidebar-bottom">
      <button type="button" class="nav-link" data-action="dialog" data-value="mix">${icon('mix')}<span>Mistura</span></button>
      ${link('settings')}
    </div>`;
}

function chartGrid(studio        ) {
  const { active, timeline, lesson } = studio;
  const groups                                                         = [];
  active.forEach((bar, i) => {
    const caption = bar.meter.join('/');
    const previous = groups.at(-1);
    if (!previous || previous.section !== bar.section || previous.caption !== caption) groups.push({ section: bar.section, caption, bars: [i] });
    else previous.bars.push(i);
  });
  return groups.map((group, i) => `<div class="chart-section">
    <div class="section-name"><span>${esc(group.section)}</span>${i > 0 && groups[i - 1].caption !== group.caption ? `<small>${group.caption}</small>` : ''}</div>
    <div class="bar-grid">${group.bars.map(index => {
      const bar = active[index];
      const events = timeline.events.filter(event => event.barIndex === index);
      return `<div class="bar ${events.length > 1 ? 'split-bar' : ''}" data-bar="${index}">
        <button type="button" class="bar-index" data-action="seek" data-value="${timeline.bars[index].start}" title="Ir para o compasso ${index + 1}" aria-label="Ir para o compasso ${index + 1}">${index + 1}</button>
        <div class="beats">${events.map(event => {
          const pinned = event.id === lesson.context.current.id;
          const next = event.id === lesson.context.after.id && !pinned;
          return `<button type="button" class="chord ${pinned ? 'is-selected' : ''} ${next ? 'is-next' : ''}"
            style="--units:${(event.end - event.start) / bar.length}" data-action="chord" data-value="${esc(event.id)}"
            ${pressed(pinned)} aria-label="${esc(event.symbol)}, compasso ${index + 1}${events.length > 1 ? ', acorde ' + (event.slot + 1) : ''}${next ? ', próximo na passagem' : ''}"
            title="${esc(event.symbol)}">${chordText(event.symbol)}</button>`;
        }).join('')}</div>
        <span class="bar-progress" aria-hidden="true"></span>
      </div>`;
    }).join('')}</div>
  </div>`).join('');
}

const sameOnset = (notes        ) => [...new Set(notes.map(note => note.at))].sort((a, b) => a - b);
const noteLabel = (note      ) => note.drum ? drumNames[note.drum] : note.name ?? String(note.midi);
const articulationLabels                                                  = {
  slide: ['/', 'deslize'], ghost: ['×', 'nota fantasma'], hammer: ['h', 'ligado ascendente'],
  bend: ['b', 'bend'], vibrato: ['~', 'vibrato'],
};

function notation(studio        ) {
  const { instrument } = studio.practice;
  const { notes, context } = studio.lesson;
  const onsets = sameOnset(notes);
  const strings = instrument === 'guitar' ? stringLabels.guitar : stringLabels.bass;
  const atLabel = (time        ) => {
    const origin = time < context.current.start ? context.previousStart
      : time >= studio.lesson.destination ? studio.lesson.destination : context.current.start;
    const local = time - origin;
    const division = ['','e','&','a'][Math.min(3, Math.round(mod(local, 1) * 4))];
    return String(Math.floor(local) + 1) + division;
  };
  if (instrument === 'drums') {
    const tracks = [...new Set(notes.map(note => note.drum ))];
    return `<div class="notation-caption"><span>Grelha de bateria</span><span>Por tempo</span></div>
      <div class="roll drums-roll"><div class="track-labels" style="--rows:${tracks.length}"><span></span>${tracks.map(drum => `<span>${drumNames[drum]}</span>`).join('')}</div>
      <div class="notation-scroll" tabindex="0" aria-label="Grelha de bateria"><div class="note-columns" style="--columns:${onsets.length};--rows:${tracks.length}">
        ${onsets.map(at => `<div class="tab-column"><span class="beat-label">${atLabel(at)}</span>${tracks.map(track => {
          const i = notes.findIndex(note => note.at === at && note.drum === track);
          return `<div class="string-line">${i < 0 ? '' : `<button type="button" class="hit ${notes[i].land ? 'landing' : ''}" data-action="note" data-value="${i}" data-note="${i}" aria-label="Ouvir ${noteLabel(notes[i])}">×</button>`}</div>`;
        }).join('')}</div>`).join('')}
      </div></div></div>`;
  }
  if (instrument === 'piano') {
    const min = Math.max(36, Math.floor(Math.min(...notes.map(note => note.midi)) / 12) * 12);
    const max = Math.min(87, Math.max(min + 13, Math.max(...notes.map(note => note.midi)) + 1));
    const white = Array.from({ length: max - min + 1 }, (_, i) => i + min).filter(midi => [0, 2, 4, 5, 7, 9, 11].includes(mod(midi, 12)));
    const keyboard = white.map((midi, i) => {
      const half = [0, 2, 5, 7, 9].includes(mod(midi, 12)) && i < white.length - 1;
      return `<div class="piano-key-wrap"><button type="button" class="piano-key" data-action="pitch" data-value="${midi}" data-piano="${midi}"
        aria-label="Ouvir ${midiName(midi, studio.practice.key)}">${mod(midi, 12) === 0 ? midiName(midi, studio.practice.key) : ''}</button>
        ${half ? `<button type="button" class="piano-sharp" data-action="pitch" data-value="${midi + 1}" data-piano="${midi + 1}" aria-label="Ouvir ${midiName(midi + 1, studio.practice.key)}"></button>` : ''}</div>`;
    }).join('');
    return `<div class="notation-caption"><span>Teclado e notas</span><span>E / D · mãos</span></div>
      <div class="keyboard">${keyboard}</div><div class="piano-notes notation-scroll" tabindex="0" aria-label="Notas para mão esquerda e direita">
      ${onsets.map(at => `<div class="stacked-notes"><span class="beat-label">${atLabel(at)}</span>
        ${notes.map((note, i) => note.at === at ? `<button type="button" class="piano-note ${note.land ? 'landing' : ''}"
          data-action="note" data-value="${i}" data-note="${i}" aria-label="Ouvir ${noteLabel(note)}, mão ${note.hand === 'E' ? 'esquerda' : 'direita'}">
          ${esc(noteLabel(note))}<small>${note.hand ?? 'D'}</small></button>` : '').join('')}</div>`).join('')}</div>`;
  }
  return `<div class="notation-caption"><span>Tablatura</span><span>${instrument === 'guitar' ? 'E A D G B E' : 'E A D G'}</span></div>
    <div class="roll"><div class="track-labels" style="--rows:${strings.length}"><span></span>${strings.map(label => `<span>${label}</span>`).join('')}</div>
      <div class="notation-scroll" tabindex="0" aria-label="Tablatura rolável"><div class="note-columns" style="--columns:${onsets.length};--rows:${strings.length}">
        ${onsets.map(at => `<div class="tab-column ${Math.abs(at - studio.lesson.destination) < .001 ? 'landing-column' : ''}"><span class="beat-label">${atLabel(at)}</span>
          ${strings.map((_, string) => {
            const i = notes.findIndex(note => note.at === at && note.fingering?.string === string);
            const articulation = i >= 0 ? articulationLabels[notes[i].articulation ?? 'normal'] : undefined;
            return `<div class="string-line">${i < 0 ? '' : `<button type="button" class="tab-note ${notes[i].land ? 'landing' : ''}" data-action="note" data-value="${i}" data-note="${i}"
              aria-label="Ouvir ${esc(noteLabel(notes[i]))}, corda ${string + 1}, casa ${notes[i].fingering .fret}${articulation ? ', ' + articulation[1] : ''}" title="${esc(noteLabel(notes[i]))}">
              ${notes[i].fingering .fret}${articulation ? `<small aria-hidden="true">${articulation[0]}</small>` : ''}</button>`}</div>`;
          }).join('')}</div>`).join('')}
      </div></div>
    </div>`;
}

function improvisationCoach(studio        , settings               ) {
  const { current, after } = studio.lesson.context;
  const idea = coachIdea(studio, settings);
  const role = (degree        ) => degree === 3 ? ' · 3.ª' : degree === 7 ? ' · 7.ª' : '';
  const position = (index        ) => {
    const fret = idea.notes[index].fingering;
    return fret ? `<small>Corda ${fret.string + 1} · casa ${fret.fret}</small>` : '';
  };
  const tip = idea.groove === 'bossa'
    ? 'Mantém as colcheias direitas. Experimenta começar em contratempo e chegar à segunda nota no tempo forte.'
    : settings.style === 'jazz'
    ? 'Toca dois ataques curtos, acentua o primeiro e deixa a nota de chegada soar.'
    : 'Faz uma pergunta com dois toques. Deixa espaço e responde na nota de chegada.';
  return `<section class="improv-coach" aria-labelledby="coach-title">
    <div class="coach-heading"><h3 id="coach-title">Improvisa nesta passagem</h3>
      <span>${idea.compoundBeat ? 'Pulso composto' : idea.groove === 'bossa' ? grooves.bossa : 'Swing'} · ${idea.bpm} BPM</span></div>
    <div class="coach-tools">
      <div class="coach-styles" role="group" aria-label="Fraseado do exercício">
        <button type="button" class="button subtle small" data-action="coach-style" data-value="jazz" ${pressed(settings.style === 'jazz')}>Jazz</button>
        <button type="button" class="button subtle small" data-action="coach-style" data-value="blues" ${pressed(settings.style === 'blues')}>Blues</button>
      </div>
      <button type="button" class="button subtle small" data-action="coach-speed" ${pressed(settings.slow)}>Devagar</button>
    </div>
    <div class="coach-guides">
      <div><span>Sobre ${esc(current.symbol)}</span><strong>${esc(idea.from)}${idea.drums ? '' : role(idea.fromDegree)}</strong>${position(0)}</div>
      <div><span>Chegada a ${esc(after.symbol)}</span><strong>${esc(idea.to)}${idea.drums ? '' : role(idea.toDegree)}</strong>${position(2)}</div>
    </div>
    <p>${tip}</p>
    <ol class="coach-rhythm" aria-label="Notas e tempos do exercício">
      ${idea.shown.map((hit, index) => `<li data-coach-hit="${index}" class="${hit.arrival ? 'coach-arrival' : ''}">
        <span>Tempo ${esc(hit.pulse)}</span><strong>${esc(hit.label)}</strong></li>`).join('')}
      <li class="coach-rest"><span>Depois</span><strong>Pausa</strong></li>
    </ol>
    <div class="coach-actions">
      <button type="button" class="button primary small" data-action="coach-play" data-value="coach-model" aria-pressed="false">${icon('play')} Ouvir e responder</button>
      <button type="button" class="button outline small" data-action="coach-play" data-value="coach-band" aria-pressed="false">Só banda</button>
    </div>
    <p id="coach-phase" aria-live="polite">Ouve uma volta. Nas seguintes, inventa uma resposta com estas duas notas.</p>
  </section>`;
}

export function practiceView(studio        , data      , isOver         , saved         , coach               ) {
  const { chart, practice: p, lesson } = studio;
  const { before, current, after } = lesson.context;
  const favorite = data.favorites.includes(chart.id);
  const short = before.id === current.id || before.id === after.id;
  return `<section class="tune-header">
    <div>
      <div class="tune-source"><button type="button" data-action="route" data-value="library" class="text-btn">Repertório</button><span aria-hidden="true">/</span><span>${chart.category}</span></div>
      <div class="title-line"><h1 class="${chart.title.length > 39 ? 'long-title' : ''}">${esc(chart.title)}</h1>
      <button type="button" class="icon-button favorite ${favorite ? 'active' : ''}" data-action="favorite" data-value="${esc(chart.id)}"
        ${pressed(favorite)} aria-label="${favorite ? 'Retirar dos favoritos' : 'Adicionar aos favoritos'}" title="Favorito">${icon('heart')}</button></div>
      <p class="tune-subtitle">${esc(chart.form)}${p.version === 'original' ? '' : ' · Harmonia simplificada'}</p>
    </div>
    <div class="tune-controls">
      <label class="control"><span>Tonalidade</span><select name="key" aria-label="Tonalidade">${keyOptions(p.key)}</select></label>
      <label class="control band-select"><span>Groove da banda</span><select name="groove" aria-label="Groove da banda">${options(grooves, p.groove)}</select></label>
    </div>
  </section>
  <div class="practice-grid">
    <section class="panel chart-panel" aria-labelledby="chart-title">
      <div class="panel-heading">
        <div><h2 id="chart-title">Cifra</h2><p id="chart-location">${studio.timeline.bars[0].meter.join('/')} · ${studio.timeline.bars.length} compassos</p></div>
        <div class="heading-actions"><button type="button" class="button subtle small" data-action="transpose">Transpor</button>
          <button type="button" class="button subtle small" data-action="dialog" data-value="version">Simplificar</button></div>
      </div>
      <div class="chart-grid">${chartGrid(studio)}</div>
      <div class="chart-legend"><span><i class="legend-selected"></i>Em estudo</span><span><i class="legend-next"></i>Chegada</span><span><i class="legend-playing"></i>A tocar</span></div>
      ${chart.id === 'f-jazz-blues' ? `<div class="chart-demos"><span>Modelos</span>
        <button type="button" class="text-btn" data-action="play-mode" data-value="four">4 compassos</button>
        <button type="button" class="text-btn" data-action="play-mode" data-value="chorus">Volta de 12 compassos</button></div>` : ''}
    </section>
    <section class="panel phrase-panel" aria-labelledby="phrase-title">
      <div class="panel-heading phrase-heading"><div><h2 id="phrase-title">Frase da passagem</h2><p>Compasso ${current.barIndex + 1}${studio.active[current.barIndex].chords.length > 1 ? ' · acorde ' + (current.slot + 1) : ''}</p></div>
        <button type="button" class="icon-button save-phrase ${saved ? 'active' : ''}" data-action="save" ${pressed(saved)}
          aria-label="Guardar a frase e a sessão" title="Guardar a frase e a sessão">${icon('bookmark')}</button>
      </div>
      <div class="progression" aria-label="Passagem ${esc(current.symbol)} para ${esc(after.symbol)}">
        ${short ? '' : `<span class="progression-before">${esc(before.symbol)}</span><i aria-hidden="true">›</i>`}
        <strong>${esc(current.symbol)}</strong><i aria-hidden="true">›</i><strong class="arrival">${esc(after.symbol)}</strong>
      </div>
      ${improvisationCoach(studio, coach)}
      <div class="phrase-selectors">
        <label class="control"><span>Instrumento</span><select name="instrument" aria-label="Instrumento">${options(instruments, p.instrument)}</select></label>
        <label class="control"><span>Estilo da frase</span><select name="style" aria-label="Estilo da frase">${options(styles, p.style)}</select></label>
      </div>
      <div class="notation">${notation(studio)}</div>
      <div class="phrase-actions"><button type="button" class="button primary" data-action="play-mode" data-value="with">${icon('play')} Ouvir com a banda</button>
        <button type="button" class="button outline" data-action="play-mode" data-value="solo">${icon('headphones')} Ouvir só a frase</button></div>
      <div class="phrase-tools">
        <button type="button" class="text-btn" data-action="phrase-repeat" ${pressed(p.loop === 'passage')}>${icon('repeat')} Repetir passagem</button>
        <button type="button" class="text-btn" data-action="variant">Outra frase</button>
        <button type="button" class="text-btn over-btn" data-action="over" ${pressed(isOver)}>Tocar por cima</button>
      </div>
      <div class="target-card"><div class="target-note"><span>Alvo</span><strong>${esc(lesson.target)}</strong></div>
        <div><h3>O que posso tocar?</h3><p>${esc(lesson.answer)}</p>
          <details id="lesson-guide"><summary>Porque funciona</summary><p>${esc(lesson.why)}</p>
            ${p.instrument === 'drums' ? '' : `<div class="guide-tones">${[current, after].map(event =>
              `<p><strong>${esc(event.symbol)}</strong> ${event.chord.tones.map(tone => esc(toneName(event.chord, tone))).join(' · ')}</p>`).join('')}</div>`}
            <button type="button" class="text-btn" data-action="play-mode" data-value="harmony">Ouvir a mudança</button>
            ${p.instrument === 'guitar' ? '<button type="button" class="text-btn" data-action="dialog" data-value="fret">Braço e tríades</button>' : ''}
          </details>
        </div></div>
    </section>
  </div>`;
}

export function transportView(studio        , status             ) {
  const { practice: p, timeline } = studio;
  return `<div class="transport-inner">
    <div class="transport-play">
      <button type="button" id="play-button" class="play-button" data-action="play" aria-label="Reproduzir" title="Reproduzir (espaço)">${icon('play')}</button>
      <button type="button" class="transport-icon restart-btn" data-action="restart" aria-label="Recomeçar" title="Recomeçar">${icon('back')}</button>
    </div>
    <div class="timeline-control">
      <div class="timeline-label"><span id="position-text">Compasso 1 de ${timeline.bars.length}</span><span class="audio-status" id="audio-status" data-state="${status.state}">${esc(status.text)}</span></div>
      <input id="seek" name="seek" aria-label="Posição da reprodução" type="range" min="0" max="${timeline.total}" step=".05" value="0">
    </div>
    <div class="transport-options">
      <div class="tempo-group">
        <button type="button" class="transport-icon tempo-step" data-action="tempo" data-value="-1" aria-label="Baixar andamento">−</button>
        <label class="tempo-field"><input name="bpm" id="bpm" type="number" aria-label="Andamento em BPM" inputmode="numeric" min="35" max="280" step="1" value="${p.bpm}"><span>BPM</span></label>
        <button type="button" class="transport-icon tempo-step" data-action="tempo" data-value="1" aria-label="Subir andamento">+</button>
      </div>
      <div class="loop-controls"><button type="button" class="transport-icon loop-btn" data-action="loop-toggle" title="${loopLabels[p.loop]}" aria-label="Repetição" ${pressed(p.loop !== 'off')}>${icon('repeat')}</button>
        <button type="button" class="transport-icon loop-menu" data-action="dialog" data-value="loop" aria-label="Opções de repetição" title="Opções de repetição">▾</button></div>
      <button type="button" class="transport-icon count-btn" data-action="toggle" data-value="countIn" ${pressed(p.countIn)} title="Contagem de entrada">1·2</button>
      <button type="button" class="transport-icon mix-btn" data-action="dialog" data-value="mix" aria-label="Mistura">${icon('mix')}<span>Mistura</span></button>
    </div>
  </div>
  <div class="audio-error" id="audio-error" hidden role="status"><span></span><button type="button" data-action="retry">Tentar novamente</button></div>`;
}

const libraryFilters = ['Todos', ...categories, grooves.bossa, 'Favoritos'];
const normalize = (text        ) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[’']/g, '').toLowerCase();
export function library(data      , query        , filter        ) {
  return `<div class="view-head"><h1>Repertório</h1><p>${catalog.length + data.charts.length} pautas prontas a tocar</p></div>
    <div class="library-tools"><label class="search">${icon('search')}<input type="search" id="library-search" placeholder="Pesquisar por título, autor ou tonalidade" aria-label="Pesquisar repertório" value="${esc(query)}"></label>
    <div class="filter-row" aria-label="Filtrar por género">${libraryFilters.map(label => `<button type="button" class="pill" data-action="filter" data-value="${label}" ${pressed(filter === label)}>${label}</button>`).join('')}</div></div>
    <div id="library-results">${libraryResults(data, query, filter)}</div>`;
}

export function libraryResults(data      , query        , filter        ) {
  const tunes = [...catalog, ...data.charts];
  const matches = (id        , text        , category          , groove                  ) =>
    normalize(text + ' ' + (groove ? grooves[groove] : '')).includes(normalize(query.trim()))
    && (filter === 'Todos' || filter === category || filter === grooves.bossa && groove === 'bossa'
      || filter === 'Favoritos' && data.favorites.includes(id));
  const included = tunes.filter(tune => matches(tune.id, [tune.title, tune.description, tune.key, tune.category].join(' '), tune.category, tune.groove));
  const imports = references.filter(reference => !data.charts.some(chart => chart.reference === reference.id)
    && matches(reference.id, reference.title + ' ' + reference.artist, reference.category, reference.groove));
  const recent = !query && filter === 'Todos' ? data.recent.map(id => tunes.find(tune => tune.id === id)).filter((tune)                => Boolean(tune)).slice(0, 3) : [];
  const star = (id        , title        ) => `<button type="button" class="icon-button favorite ${data.favorites.includes(id) ? 'active' : ''}"
    data-action="favorite" data-value="${esc(id)}" aria-label="Favorito: ${esc(title)}" ${pressed(data.favorites.includes(id))}>${icon('heart')}</button>`;
  return `${recent.length ? `<section class="recent"><h2>Ouvidos recentemente</h2><div class="recent-list">${recent.map(tune => `<button type="button" class="button outline" data-action="open-chart" data-value="${esc(tune.id)}">${icon('play')} ${esc(tune.title)}</button>`).join('')}</div></section>` : ''}
    ${included.length ? `<section class="library-section"><h2>Prontos a tocar</h2><div class="tune-list">${included.map(tune => `<article class="tune-row">
      <div class="tune-key">${esc(tune.key)}</div><div class="tune-row-info"><h3>${esc(tune.title)}</h3><p>${esc(tune.groove === 'bossa' ? grooves.bossa : tune.category)} · ${esc(tune.form)}</p><span>${esc(tune.description)}</span>
      ${tune.source ? `<a class="source-link" href="${esc(tune.source)}" target="_blank" rel="noopener noreferrer">Partitura de referência</a>` : ''}</div>
      <div class="row-actions">${star(tune.id, tune.title)}<button type="button" class="button outline" data-action="open-chart" data-value="${esc(tune.id)}">${icon('play')} Tocar</button></div>
    </article>`).join('')}</div></section>` : ''}
    ${imports.length ? `<section class="library-section"><h2>Referências para importar</h2><div class="tune-list">${imports.map(reference => `<article class="tune-row">
      <div class="tune-key reference-key">${icon('music')}</div><div class="tune-row-info"><h3>${esc(reference.title)}</h3><p>${esc(reference.artist)} · ${esc(reference.groove === 'bossa' ? grooves.bossa : reference.category)}</p>
      <a class="source-link" href="${esc(reference.source)}" target="_blank" rel="noopener noreferrer">Fonte</a></div>
      <div class="row-actions">${star(reference.id, reference.title)}<button type="button" class="button outline" data-action="reference" data-value="${reference.id}">Adicionar acordes</button></div>
    </article>`).join('')}</div></section>` : ''}
    ${!included.length && !imports.length ? '<div class="empty"><h2>Sem resultados</h2><p>Experimenta pesquisar por outro título ou tonalidade.</p></div>' : ''}`;
}

                        
              
                     
                
              
                     
              
                          
               
 

export function editor(data      , draft        ) {
  if (!draft) return `<div class="view-head with-actions"><div><h1>As minhas progressões</h1><p>Cria e edita as tuas pautas de acordes.</p></div>
    <div class="stack-actions"><button type="button" class="button primary" data-action="new">${icon('plus')} Nova pauta</button>
    <button type="button" class="button outline" data-action="dialog" data-value="starter">Copiar uma pauta</button><button type="button" class="button outline" data-action="import">Importar ficheiro</button></div></div>
    ${data.charts.length ? `<div class="tune-list">${data.charts.map(chart => `<article class="tune-row"><div class="tune-key">${esc(chart.key)}</div>
      <div class="tune-row-info"><h3>${esc(chart.title)}</h3><p>${chart.bars.length} compassos · ${esc(grooves[chart.groove])}</p></div>
      <div class="row-actions"><button type="button" class="button outline" data-action="edit" data-value="${esc(chart.id)}">Editar</button>
      <button type="button" class="button outline" data-action="open-chart" data-value="${esc(chart.id)}">Tocar</button></div></article>`).join('')}</div>
      <button type="button" class="button outline export-btn" data-action="export">Exportar as minhas pautas</button>` :
        '<div class="empty"><h2>A tua primeira pauta</h2><p>Abre uma pauta em branco, copia um estudo ou importa um ficheiro TXT ou JSON.</p></div>'}`;

  return `<div class="view-head with-actions"><div><button type="button" class="text-btn" data-action="editor-list">As minhas progressões</button>
    <h1>${draft.id ? 'Editar pauta' : 'Nova pauta'}</h1></div>
    <button type="button" class="button outline" data-action="import">Importar ficheiro</button></div>
    <div class="editor-grid">
      <form class="panel editor-form" id="editor-form">
        <label class="control editor-title"><span>Título</span><input name="title" maxlength="100" placeholder="Nome da pauta" value="${esc(draft.title)}" required></label>
        <div class="editor-fields">
          <label class="control"><span>Tonalidade</span><select name="draftKey">${keyOptions(draft.key)}</select></label>
          <label class="control"><span>Género</span><select name="draftCategory">${categories.map(category => option(category, category, draft.category)).join('')}</select></label>
          <label class="control"><span>Groove</span><select name="draftGroove">${options(grooves, draft.groove)}</select></label>
          <label class="control"><span>BPM</span><input name="draftBpm" type="number" min="35" max="280" value="${draft.bpm}"></label>
        </div>
        <label class="control"><span>Acordes</span><textarea name="chartText" id="chart-text" maxlength="20000" rows="9" spellcheck="false" placeholder="| Cmaj7 | Dm7 G7 | Cmaj7 |">${esc(draft.text)}</textarea></label>
        <details class="editor-help"><summary>Formato da pauta</summary>
          <p>Usa | para separar compassos e espaços para separar acordes. Dois acordes sem posição dividem o compasso ao meio. Em G7@2, o 2 indica a posição a contar do zero.</p>
          <p>Usa [A] para uma secção, [3/4] para o compasso, {2} para encurtar um compasso a dois tempos e % para repetir o anterior. Para repetir uma secção usa |: … :| ou :|x3. As posições e durações contam em semínimas.</p>
        </details>
        <div class="editor-actions"><button type="button" class="button outline" data-action="add-bar">${icon('plus')} Compasso</button>
          <button type="button" class="button outline" data-action="paste">Colar pauta</button>
          <button type="submit" class="button primary">Guardar e tocar</button></div>
      </form>
      <section class="panel editor-preview"><h2>Pré-visualização</h2><div id="editor-preview" aria-live="polite"></div></section>
    </div>`;
}

export function editorPreview(bars       ) {
  return `<p>${bars.length} ${bars.length === 1 ? 'compasso' : 'compassos'} · edita cada compasso na grelha.</p>
    <div class="editor-bar-grid">${bars.map((bar, i) => `<button type="button" data-action="edit-bar" data-value="${i}" class="editor-bar">
      <small>${i + 1} · ${esc(bar.section)} · ${bar.meter.join('/')}</small><strong>${bar.chords.map(chord => esc(chord.symbol)).join(' · ')}</strong></button>`).join('')}</div>`;
}

export function savedView(data      ) {
  const favorites = [...catalog, ...data.charts, ...references].filter(chart => data.favorites.includes(chart.id));
  return `<div class="view-head"><h1>Guardados</h1><p>Retoma as tuas frases, pautas e sessões de prática.</p></div>
    <section class="library-section"><h2>Frases e sessões</h2>
    ${data.saved.length ? `<div class="tune-list">${data.saved.map(item => `<article class="tune-row">
      <div class="tune-key">${esc(item.practice.key)}</div><div class="tune-row-info"><h3>${esc(item.title)}</h3>
      <p>${esc(item.chart.title)} · ${instruments[item.practice.instrument]} · ${item.practice.bpm} BPM</p>
      <span>${grooves[item.practice.groove]} · ${styles[item.practice.style]} · ${loopLabels[item.practice.loop]}</span></div>
      <div class="row-actions"><button type="button" class="button outline" data-action="restore" data-value="${item.id}">Retomar</button>
      <button type="button" class="icon-button" data-action="unsave" data-value="${item.id}" aria-label="Retirar sessão guardada" title="Retirar sessão guardada">${icon('close')}</button></div>
    </article>`).join('')}</div>` : '<div class="empty compact"><p>Podes guardar uma passagem no painel da frase.</p></div>'}</section>
    <section class="library-section"><h2>Pautas favoritas</h2>
    ${favorites.length ? `<div class="tune-list">${favorites.map(item => `<article class="tune-row"><div class="tune-key">${'key' in item ? esc(item.key) : icon('music')}</div>
    <div class="tune-row-info"><h3>${esc(item.title)}</h3><p>${item.category}${'artist' in item ? ' · ' + esc(item.artist) : ''}</p></div>
    <div class="row-actions"><button type="button" class="button outline" data-action="${'key' in item ? 'open-chart' : 'reference'}" data-value="${esc(item.id)}">${'key' in item ? 'Tocar' : 'Adicionar acordes'}</button>
      <button type="button" class="icon-button favorite active" aria-label="Retirar dos favoritos" data-action="favorite" data-value="${esc(item.id)}">${icon('heart')}</button></div>
    </article>`).join('')}</div>` : '<div class="empty compact"><p>Marca uma pauta com o coração para a encontrares aqui.</p></div>'}</section>`;
}

export function settings(studio        , data      , manifest           ) {
  const p = studio.practice;
  const setting = (name        , label        , description        , value         ) =>
    `<label class="check-row"><span><strong>${label}</strong><small>${description}</small></span><input type="checkbox" name="${name}" ${checked(value)}></label>`;
  return `<div class="view-head"><h1>Definições e créditos</h1><p>Reprodução, estudo e gravações da banda.</p></div>
    <div class="settings-grid"><section class="panel settings-card"><h2>Reprodução</h2>
      ${setting('countIn', 'Contagem de entrada', 'Quatro tempos antes de começar.', p.countIn)}
      ${setting('metronome', 'Metrónomo', 'Mantém o clique durante a faixa.', p.metronome)}
      ${setting('modelOnce', 'Ouvir o modelo uma vez', 'Nas repetições seguintes, ficas com a banda.', p.modelOnce)}
      ${setting('beginner', 'Frase para iniciante', 'Mais espaço entre notas e menos articulações.', p.beginner)}
      <label class="control"><span>Divisão de swing</span><select name="swing">${options({ auto: 'Adaptar ao andamento', light: 'Swing leve', two: '2:1' }, data.swing)}</select></label>
      <div class="check-row"><span><strong>Guitarra de jazz</strong><small>Höfner Club com notas gravadas em três intensidades.</small></span></div>
      <label class="control"><span>Gravações de piano</span><select name="pianoBank">${options({ kw: 'Kawai · piano vertical', salamander: 'Yamaha C5 · piano de cauda' }, data.pianoBank)}</select></label>
    </section><section class="panel settings-card"><h2>Guia de prática</h2><ol class="guide-list">
      <li>Escolhe um acorde para veres como a frase chega ao próximo.</li><li>Ouve o exemplo e toca as notas a partir da tablatura, do teclado ou da grelha.</li>
      <li>Ativa a repetição e usa Tocar por cima para abrir espaço na banda.</li></ol><p><kbd>Espaço</kbd> Reproduzir ou pausar</p>
      <p><kbd>Esc</kbd> Fechar um painel</p>
      <p><a href="./demos/index.html#passagem-jazz">Praticar Dm7 → G7 → Cmaj7</a></p>
      <p><a href="./demos/index.html#estudo-swing">Ouvir a guitarra em swing</a></p>
      <p><a href="./demos/index.html#bateria-swing">Ouvir a bateria em 12 compassos</a></p>
      <h3>Referências</h3><p class="reference-links">
      <a href="https://apps.apple.com/us/app/the-feel-book/id6746460341" target="_blank" rel="noopener noreferrer">The Feel Book</a>
      <a href="https://www.irealpro.com/" target="_blank" rel="noopener noreferrer">iReal Pro</a>
      <a href="https://www.halleonard.com/product/240225/the-real-book-volume-i-sixth-edition" target="_blank" rel="noopener noreferrer">The Real Book</a>
      </p><p><a href="https://www.loc.gov/resource/music.mussm2-sm1857-620520/?st=gallery" target="_blank" rel="noopener noreferrer">The One Horse Open Sleigh, edição de 1857</a></p>
    </section></div>
    <section class="panel settings-card credits"><h2>Gravações e licenças</h2>
    ${manifest ? manifest.banks.map(bank => `<article class="bank-row"><div><h3>${esc(bank.title)}</h3>
      <p>${esc(bank.author)} · ${esc(bank.license)}</p><p>${esc(bank.notes)}</p><code>${esc(bank.version)}</code></div>
      <div class="bank-links"><a href="${esc(bank.source)}" target="_blank" rel="noopener noreferrer">Fonte</a>
      <a href="./audio/${esc(bank.licenseFile)}" target="_blank" rel="noopener noreferrer">Licença</a></div></article>`).join('') :
      '<p id="credits-status">A ler o manifesto de gravações…</p><button type="button" class="button outline" data-action="credits">Atualizar créditos</button>'}
    </section>`;
}

export function dialogFrame(title        , body        ) {
  return `<div class="dialog-shell"><div class="dialog-head"><h2 id="dialog-title">${title}</h2>
    <button type="button" class="icon-button" data-action="close" aria-label="Fechar" title="Fechar">${icon('close')}</button></div>${body}</div>`;
}

export function mixer(studio        , data      , over         ) {
  const roles            = [...bandInstruments(studio.practice.groove), 'lesson'];
  if (studio.practice.metronome || studio.practice.countIn) roles.push('click');
  const roleNames                          = { ...instruments, lesson: 'Frase de estudo', click: 'Metrónomo' };
  return dialogFrame('Mistura', `<p class="dialog-intro">${esc(studio.chart.title)} · ${grooves[studio.practice.groove]}</p>
    <div class="mix-tracks">${roles.map(role => {
      const value = data.mix[role];
      const percent = Math.round(value.volume * 100);
      const name = roleNames[role];
      return `<section class="mix-track" data-channel="${role}"><div class="track-title"><h3>${name}</h3>
        ${role === 'lesson' ? `<span>${instruments[studio.practice.instrument]} · modelo</span>` : ''}</div>
        <div class="mix-fader"><input type="range" min="0" max="100" step="1" name="volume" data-role="${role}" value="${percent}" aria-label="Volume de ${name}"><output id="vol-${role}">${percent}%</output></div>
        ${role === 'drums' ? `<label class="mix-room" for="drum-room">Ambiente da bateria</label><div class="mix-fader">
          <input type="range" id="drum-room" name="drumRoom" min="0" max="100" step="1" value="${Math.round(data.mix.drums.room * 100)}"><output id="drum-room-value">${Math.round(data.mix.drums.room * 100)}%</output></div>` : ''}
        <div class="mix-toggles"><button type="button" class="button outline small" data-action="mix-mute" data-value="${role}" ${pressed(value.muted)} aria-label="${value.muted ? 'Restaurar' : 'Silenciar'} ${name}">${value.muted ? 'Silenciado' : 'Silenciar'}</button>
          ${role === 'click' ? '' : `<button type="button" class="button outline small" data-action="mix-solo" data-value="${role}" ${pressed(value.solo)} aria-label="Solo de ${name}">Solo</button>`}</div></section>`;
    }).join('')}</div><div class="dialog-actions">
      <button type="button" class="button primary" data-action="over" ${pressed(over)}>Tocar por cima</button>
      <button type="button" class="button outline" data-action="mix-reset">Repor mistura</button></div>`);
}

export function loopDialog(studio        ) {
  const p = studio.practice;
  const nums = Array.from({ length: studio.timeline.bars.length }, (_, i) => i + 1);
  return dialogFrame('Repetição', `<div class="dialog-fields"><label class="control"><span>Repetir</span><select name="loop">${options(loopLabels, p.loop)}</select></label>
    <div class="split-fields"><label class="control"><span>Do compasso</span><select name="loopA">${nums.map(i => option(i, String(i), p.loopA)).join('')}</select></label>
    <label class="control"><span>Até ao compasso</span><select name="loopB">${nums.map(i => option(i, String(i), p.loopB)).join('')}</select></label></div>
    <label class="check-row"><span><strong>Modelo só na primeira volta</strong></span><input type="checkbox" name="modelOnce" ${checked(p.modelOnce)}></label>
    <label class="check-row"><span><strong>Metrónomo</strong></span><input type="checkbox" name="metronome" ${checked(p.metronome)}></label></div>`);
}

export const versionNames = { original: 'Harmonia original', 'three-blues': 'Blues de três acordes', five: 'Versão de cinco acordes' };
export function versionDialog(studio        , proposed                ) {
  const base = arrangement(studio.chart, studio.practice.key, 'original');
  const candidate = arrangement(studio.chart, studio.practice.key, proposed);
  const symbolList = (bar     ) => bar.chords.map(chord => chord.symbol).join(' · ');
  const changed = candidate.flatMap((bar, index) => symbolList(bar) === symbolList(base[index]) ? [] : [{ before: symbolList(base[index]), after: symbolList(bar), index }]);
  const names = { ...versionNames };
  if (base.length !== 12 || !['Jazz', 'Blues'].includes(studio.chart.category)) delete (names                         )['three-blues'];
  return dialogFrame('Simplificar harmonia', `<div class="dialog-fields">
    <label class="control"><span>Versão de prática</span><select name="proposed">${options(names, proposed)}</select></label>
    <p>${changed.length ? `${changed.length} ${changed.length === 1 ? 'compasso alterado' : 'compassos alterados'}.` : 'Esta pauta mantém os acordes da versão original.'}</p>
    ${changed.length ? `<div class="change-list">${changed.map(item => `<div><span>${item.index + 1}</span><span>${esc(item.before)}</span><span aria-hidden="true">›</span><strong>${esc(item.after)}</strong></div>`).join('')}</div>` : ''}
    </div><div class="dialog-actions"><button type="button" class="button primary" data-action="apply-version">Usar esta versão</button>
      <button type="button" class="button outline" data-action="version-audition">Ouvir versão</button>
      <button type="button" class="button outline" data-action="edit-version">Editar cópia</button></div>`);
}

export function fretDialog(studio        , group        ) {
  const { lesson, practice: p } = studio;
  const strings = [group, group + 1, group + 2];
  const focus = lesson.notes.filter(note => note.fingering).map(note => note.fingering );
  const first = Math.max(0, Math.min(...focus.map(note => note.fret)) - 1);
  const last = Math.min(17, Math.max(first + 5, ...focus.map(note => note.fret)));
  const frets = Array.from({ length: last - first + 1 }, (_, i) => first + i);
  const boxes = [lesson.context.current, lesson.context.after].map((event, i) => {
    const shape = triad(event.chord, strings, Math.min(11, first + i * 2 + 2));
    const inversion = shape.length ? pitchName(shape.at(-1) .midi, p.key) : null;
    return `<div class="triad-shape"><strong>${esc(event.symbol)}</strong>${shape.length
      ? `<span>Baixo em ${esc(inversion )} · ${shape.map(note => stringLabels.guitar[note.fingering.string] + note.fingering.fret).join(' · ')}</span>
        <button type="button" class="text-btn" data-action="triad" data-value="${shape.map(note => note.midi).join(',')}">Ouvir tríade</button>`
      : '<span>Escolhe outro conjunto de cordas para esta tríade.</span>'}</div>`;
  }).join('');
  return dialogFrame('Braço da guitarra', `<p class="dialog-intro">Posições da frase na afinação padrão</p><div class="fret-scroll" tabindex="0" aria-label="Casas da guitarra">
    <div class="fretboard" style="--frets:${frets.length}"><span></span>${frets.map(fret => `<small>${fret}</small>`).join('')}
      ${tuning.guitar.map((midi, string) => `<b>${stringLabels.guitar[string]}</b>${frets.map(fret => {
        const marked = focus.some(note => note.string === string && note.fret === fret);
        return `<button type="button" class="fret ${marked ? 'marked' : ''}" data-action="pitch" data-value="${midi + fret}"
          aria-label="Corda ${string + 1}, casa ${fret}, ${accidental(midiName(midi + fret, p.key))}">${marked ? esc(midiName(midi + fret, p.key).replace(/\d/g, '')) : ''}</button>`;
      }).join('')}`).join('')}</div></div>
    <div class="triad-tools"><label class="control"><span>Movimento de tríades</span><select name="triadGroup">
      ${[0, 1, 2, 3].map(i => option(i, stringLabels.guitar.slice(i, i + 3).join(' · '), group)).join('')}</select></label><div class="triad-list">${boxes}</div></div>`);
}
