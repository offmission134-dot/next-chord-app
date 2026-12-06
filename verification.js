import { flagship, catalog } from './catalog.js';
import { bandInstruments, buildBand, clickEvents, lessonEvents, repeatToSpan, swingFeel } from './backing.js';
                                                                 
import { chooseBanks, currentStudio, newPractice, playPlan, singleNotes } from './studio.js';
                                                
import { initialMix } from './audio.js';
                                                          
import { coachPlan } from './coach.js';
import { buildTimeline, parseChart } from './music.js';
                                                            
                                         

export function downloadFile(blob      , name        ) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}

const clipNames = [
  'estudo-swing-solo', 'estudo-swing-trio',
  'bateria-swing-12', 'banda-swing-12',
  'guitarra-jazz', 'guitarra-bebop', 'guitarra-bluesy', 'direito-clique', 'swing-clique',
  'swing-banda', 'guitarra-banda', 'contrabaixo-banda', 'bateria-banda', 'piano', 'baixo-eletrico', 'escovas',
  'piano-salamander', 'quatro-compassos', 'volta-12-compassos', 'tocar-por-cima', 'pulso-direito', 'pulso-swing', 'guitarra-nota',
  'duas-notas-swing', 'jardim-bossa', 'natal-swing',
]         ;
                                            

const swingGuitar         = [
  // C7 · start in the middle register and leave room for the reply.
  { at: .29, midi: 64, length: .84, velocity: .62 },
  { at: 1.65, midi: 67, length: .22, velocity: .55 },
  { at: 2.035, midi: 70, length: .50, velocity: .70 },
  { at: 2.71, midi: 67, length: .17, velocity: .46, articulation: 'legato' },
  { at: 3.018, midi: 64, length: .61, velocity: .56 },
  { at: 4.65, midi: 67, length: .24, velocity: .60 },
  { at: 5.025, midi: 70, length: .46, velocity: .65 },
  { at: 5.68, midi: 72, length: .23, velocity: .54, articulation: 'hammer' },
  { at: 6.015, midi: 70, length: .76, velocity: .68 },
  { at: 7.64, midi: 70, length: .23, velocity: .54 },
  // F7 · resolve B-flat to A, move back down and let the last F ring.
  { at: 8.035, midi: 69, length: .93, velocity: .70 },
  { at: 9.63, midi: 72, length: .22, velocity: .53 },
  { at: 10.02, midi: 69, length: .53, velocity: .64 },
  { at: 10.72, midi: 67, length: .23, velocity: .48, articulation: 'legato' },
  { at: 11.02, midi: 65, length: .68, velocity: .57 },
  { at: 12.64, midi: 67, length: .24, velocity: .60 },
  { at: 13.025, midi: 65, length: .27, velocity: .56 },
  { at: 13.66, midi: 63, length: .21, velocity: .49 },
  { at: 14.035, midi: 65, length: 1.51, velocity: .67 },
];

function example(input      , data      ) {
  if (input === 'estudo-swing-solo' || input === 'estudo-swing-trio') {
    const timeline = buildTimeline(parseChart('C7 | C7 | F7 | F7'));
    const notes = swingGuitar.map(note => ({ ...note, swing: false }));
    const backing = input === 'estudo-swing-trio' ? buildBand(timeline, 'swing', notes).filter(event => event.role !== 'guitar') : [];
    const plan               = { timeline, start: 0, end: timeline.total, groove: 'swing', bpm: 109, swing: .655,
      events: chooseBanks([...backing, ...lessonEvents(notes, 'guitar')], 'swing', data), repeat: false };
    return { plan, roles: undefined };
  }
  const chart = input === 'jardim-bossa' ? catalog.find(item => item.id === 'april-garden') 
    : input === 'natal-swing' ? catalog.find(item => item.id === 'deck-the-halls')  : flagship;
  const local       = { ...data, practice: newPractice(chart), pianoBank: 'kw', swing: 'two' };
  if (input === 'bateria-swing-12' || input === 'banda-swing-12') {
    local.practice.bpm = 109;
    const plan = playPlan(currentStudio(local), local, 'chorus');
    plan.events = plan.events.filter(event => event.at < plan.timeline.total || event.role === 'lesson');
    const roles            = input === 'bateria-swing-12' ? ['drums'] : ['drums', 'upright', 'lesson'];
    return { plan, roles };
  }
  if (input === 'duas-notas-swing') {
    const model = coachPlan(currentStudio(local), local, { style: 'jazz', slow: true }, 'coach-model');
    const duration = model.end - model.start;
    const answer = model.events.filter(event => event.role !== 'lesson').map(event => ({ ...event, at: event.at + duration }));
    return { plan: { ...model, end: model.end + duration, events: [...model.events, ...answer], repeat: false }, roles: undefined };
  }
  if (input === 'jardim-bossa' || input === 'natal-swing') {
    return { plan: playPlan(currentStudio(local), local, 'with'), roles: undefined };
  }
  let style        = 'bebop';
  let groove         = 'swing';
  let instrument             = 'guitar';
  const click = input === 'direito-clique' || input === 'swing-clique';
  if (input === 'guitarra-jazz') style = 'jazz';
  if (input === 'guitarra-bluesy') style = 'bluesy';
  if (input === 'piano-salamander') local.pianoBank = 'salamander';
  if (input.startsWith('piano') || input === 'escovas') groove = 'brush';
  if (input.startsWith('piano')) instrument = 'piano';
  if (input === 'baixo-eletrico') { instrument = 'bass'; groove = 'straight-blues'; }
  if (input === 'escovas') instrument = 'drums';
  const p = local.practice;
  Object.assign(p, { style, groove, instrument });
  const studio = currentStudio(local);
  const { timeline, lesson } = studio;
  let plan              ;
  let roles                       ;
  if (input === 'volta-12-compassos' || input === 'quatro-compassos') {
    plan = playPlan(studio, local, input === 'quatro-compassos' ? 'four' : 'chorus');
  } else if (input === 'pulso-direito' || input === 'pulso-swing' || input === 'guitarra-nota') {
    const notes         = input === 'guitarra-nota' ? [{ at: 0, midi: 69, length: 1.65, velocity: .77 }]
      : [{ at: 0, midi: 64, length: .18, velocity: .76 }, { at: .5, midi: 69, length: .19, velocity: .76 },
        { at: 1, midi: 67, length: .38, velocity: .76 }];
    plan = { ...singleNotes(studio, local, notes), swing: input === 'pulso-swing' ? 2 / 3 : .5 };
  } else {
    const stem = input.endsWith('-banda') && input !== 'swing-banda';
    const span = stem ? { start: 32, end: 48 } : { start: Math.floor(lesson.start), end: Math.ceil(lesson.end) };
    const addBand = stem || input === 'swing-banda' || input === 'tocar-por-cima' || input === 'escovas';
    const events          = addBand ? repeatToSpan(buildBand(timeline, groove), timeline.total, span) : [];
    if (!stem && input !== 'tocar-por-cima') {
      events.push(...lessonEvents(lesson.notes, instrument));
    }
    if (click) events.push(...repeatToSpan(clickEvents(timeline), timeline.total, span));
    if (stem) roles = [({ 'guitarra-banda': 'guitar', 'contrabaixo-banda': 'upright', 'bateria-banda': 'drums' }         )[input                    ]];
    if (input === 'tocar-por-cima') roles = bandInstruments(groove).filter(role => role !== 'guitar');
    plan = { ...span, timeline, events: chooseBanks(events, groove, local), groove, bpm: 120,
      swing: input === 'direito-clique' ? .5 : swingFeel(groove, 120, 'two'), repeat: false };
  }
  return { plan, roles };
}

                                                                                         

export function attachDiagnostics(engine              , transport           , env                   ) {
  const scope = window                                    ;
  scope.nextChord = {
    clips: [...clipNames],
    inspect() {
      const { data, studio, mode, livePlan } = env();
      return {
        mode, cursor: transport.sample(), running: transport.isRunning, loading: transport.isPending, context: engine.context?.state,
        metrics: { ...engine.metrics }, trace: [...engine.trace], practice: { ...data.practice }, mix: structuredClone(data.mix),
        title: studio.chart.title, chartCount: catalog.length + data.charts.length, selected: studio.lesson.context.current,
        target: studio.lesson.target, artistNotes: studio.lesson.notes, range: livePlan && { start: livePlan.start, end: livePlan.end, swing: livePlan.swing },
      };
    },
    prepare: () => engine.activate().then(context => context.state),
    renderClip: async (name      , download = true) => {
      if (!clipNames.includes(name)) throw new Error('Demonstração de áudio desconhecida.');
      const { plan, roles } = example(name, env().data);
      const mix = initialMix();
      if (name === 'estudo-swing-trio') {
        mix.upright.volume = .64;
        mix.drums.volume = .42;
      }
      if (name === 'banda-swing-12') {
        mix.upright.volume = .62;
        mix.lesson.volume = .77;
      }
      const result = await engine.render(plan, mix, roles);
      if (download) downloadFile(result.blob, name + '.wav');
      return { duration: result.seconds, sampleRate: result.sampleRate, trace: result.trace, bytes: result.blob.size };
    },
    renderGuitar: async (notes        , bpm = 120, download = true) => {
      const base = env().data;
      const data       = { ...base, practice: { ...newPractice(flagship), bpm } };
      const plan = singleNotes(currentStudio(data), data, notes, 'guitar');
      const result = await engine.render(plan, initialMix());
      if (download) downloadFile(result.blob, 'guitarra-comparacao.wav');
      return { duration: result.seconds, trace: result.trace, bytes: result.blob.size };
    },
  };
}
