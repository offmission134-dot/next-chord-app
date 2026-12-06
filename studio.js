import { accidental, arrangement, buildTimeline, clamp, grooves, instruments, keys, styles } from './music.js';
                                                                                   
import { categoryStyles, catalog, flagship } from './catalog.js';
import { buildBand, clickEvents, lessonEvents, progressionEvents, repeatToSpan, swingFeel } from './backing.js';
                                                              
import { createLesson, longerDemo } from './phrases.js';
                                         
import { guitarBank, initialMix } from './audio.js';
                                      

                                                                            
                                                                            
                                                        
                                             
                           
                  
                   
              
                 
                         
               
              
                  
                          
             
                
                
                   
                     
                    
                     
 
                                                                                                       
                       
                     
                  
                      
                 
                   
           
               
                                 
 
const storage = 'next-chord.studio.v1';
export const loopLabels                       = { off: 'Sem repetição', passage: 'Passagem', chord: 'Acorde', bars: 'Intervalo de compassos' };

export function newPractice(chart       )           {
  const [bar, slot] = chart.study;
  return {
    chartId: chart.id, selected: `${chart.bars[bar].id}:${chart.bars[bar].chords[slot].offset}`, key: chart.key,
    groove: chart.groove, instrument: 'guitar', style: categoryStyles[chart.category], bpm: chart.bpm,
    variant: 0, version: 'original', loop: 'off', loopA: 1, loopB: chart.bars.length, countIn: false,
    metronome: false, beginner: false, modelOnce: false,
  };
}
const emptyData = ()       => ({ practice: newPractice(flagship), charts: [], favorites: [], saved: [], recent: [],
  mix: initialMix(), swing: 'auto', pianoBank: 'kw' });

export function getChart(data      , id        ) {
  return catalog.find(chart => chart.id === id) ?? data.charts.find(chart => chart.id === id);
}

export function loadData()       {
  const base = emptyData();
  try {
    const raw = JSON.parse(localStorage.getItem(storage) ?? 'null')                        ;
    if (!raw) return base;
    base.charts = Array.isArray(raw.charts) ? raw.charts.filter(chart => Array.isArray(chart.bars) && chart.bars[0]?.chords?.length) : [];
    base.favorites = Array.isArray(raw.favorites) ? raw.favorites.filter(item => typeof item === 'string') : [];
    base.saved = Array.isArray(raw.saved) ? raw.saved.filter(item => !!item?.chart?.bars?.length && !!item?.practice) : [];
    base.recent = Array.isArray(raw.recent) ? raw.recent.filter(item => typeof item === 'string') : [];
    const chart = getChart(base, raw.practice?.chartId ?? '') ?? flagship;
    base.practice = { ...newPractice(chart), ...raw.practice, chartId: chart.id };
    const p = base.practice;
    if (!keys.includes(p.key)) p.key = chart.key;
    if (!Object.hasOwn(grooves, p.groove)) p.groove = chart.groove;
    if (!Object.hasOwn(instruments, p.instrument)) p.instrument = 'guitar';
    if (!Object.hasOwn(styles, p.style)) p.style = categoryStyles[chart.category];
    if (!Object.hasOwn(loopLabels, p.loop)) p.loop = 'off';
    if (!['original', 'three-blues', 'five'].includes(p.version)) p.version = 'original';
    if (!Number.isFinite(p.bpm)) p.bpm = chart.bpm;
    if (raw.mix) {
      for (const role of Object.keys(base.mix)                 ) {
        const saved = raw.mix[role];
        if (saved && Number.isFinite(saved.volume)) Object.assign(base.mix[role], {
          volume: clamp(saved.volume, 0, 1), muted: !!saved.muted, solo: !!saved.solo,
        });
      }
      if (Number.isFinite(raw.mix.drums?.room)) base.mix.drums.room = clamp(raw.mix.drums.room, 0, 1);
    }
    if (raw.swing === 'light' || raw.swing === 'two') base.swing = raw.swing;
    if (raw.pianoBank === 'salamander') base.pianoBank = raw.pianoBank;
    return base;
  } catch {
    return emptyData();
  }
}

export function saveData(data      ) {
  localStorage.setItem(storage, JSON.stringify(data));
}

export function currentStudio(data      ) {
  const p = data.practice;
  const chart = getChart(data, p.chartId) ?? flagship;
  const active = arrangement(chart, p.key, p.version);
  const timeline = buildTimeline(active);
  if (!timeline.events.some(event => event.id === p.selected)) {
    const bar = p.selected.split(':')[0];
    p.selected = timeline.events.find(event => event.id.startsWith(bar + ':'))?.id ?? timeline.events[0].id;
  }
  const lesson = createLesson(timeline, p.selected, chart, p.key, p.instrument, p.style, p.variant, p.beginner, p.version === 'original');
  return { chart, active, timeline, lesson, practice: p };
}
                                                      

export function loopSpan(studio        )       {
  const { lesson, timeline, practice } = studio;
  if (practice.loop === 'bars') {
    const a = clamp(Math.round(practice.loopA), 1, timeline.bars.length);
    const b = clamp(Math.round(practice.loopB), a, timeline.bars.length);
    const start = timeline.bars[a - 1].start;
    const end = timeline.bars[b - 1].start + timeline.bars[b - 1].length;
    return { start, end };
  }
  if (practice.loop === 'chord') return {
    start: Math.max(lesson.start, lesson.context.current.start - .5),
    end: Math.min(lesson.end, lesson.destination + .75),
  };
  if (practice.loop === 'passage') return { start: lesson.start, end: lesson.end };
  return { start: 0, end: timeline.total };
}

export function chooseBanks(events         , groove        , data                         ) {
  const jazz = ['swing', 'modern', 'christmas', 'bossa'].includes(groove);
  for (const event of events) {
    if (event.instrument === 'guitar') event.bank = guitarBank;
    if (event.bank) continue;
    if (event.instrument === 'piano') event.bank = data.pianoBank;
    if (event.instrument === 'drums' && jazz && event.drum && !['brush', 'sweep', 'brush-ride'].includes(event.drum)) {
      event.bank = 'virtuosity';
    }
  }
  return events;
}

export function playPlan(studio        , data      , mode      )               {
  const { timeline, lesson, practice } = studio;
  const { bpm, groove, metronome } = practice;
  let span = loopSpan(studio);
  let notes = lesson.notes;
  let repeat = practice.loop !== 'off';
  let band = mode !== 'solo' && mode !== 'harmony';
  let lead = practice.instrument;
  const demo = mode === 'four' || mode === 'chorus';

  if (demo) {
    const phrase = longerDemo(timeline, practice.key, mode, studio.chart.id === flagship.id && practice.version === 'original');
    span = { start: phrase.start, end: phrase.end };
    notes = phrase.notes;
    repeat = false;
    lead = 'guitar';
  } else if (mode === 'harmony') {
    span = { start: lesson.context.current.start, end: lesson.destination + 1.65 };
    repeat = false;
  } else if (mode !== 'band' && (!repeat || practice.loop === 'bars')) {
    span = { start: lesson.start, end: lesson.end };
  }
  if (mode === 'solo') band = false;
  const events          = band ? repeatToSpan(buildBand(timeline, groove, lead === 'drums' ? [] : notes), timeline.total, span) : [];
  if (mode === 'harmony') events.push(...progressionEvents(lesson.context.current, lesson.context.after, lesson.destination));
  else events.push(...lessonEvents(notes.filter(note => note.at >= span.start - .0001 && note.at < span.end), lead));
  if (metronome) events.push(...repeatToSpan(clickEvents(timeline), timeline.total, span));
  return { ...span, timeline, events: chooseBanks(events, groove, data), groove, bpm, swing: swingFeel(groove, bpm, data.swing),
    repeat, modelOnce: practice.modelOnce && band && repeat };
}

export function singleNotes(studio        , data      , notes        , instrument             )               {
  const { bpm, groove } = studio.practice;
  const voice = instrument ?? studio.practice.instrument;
  return {
    timeline: studio.timeline, start: 0, end: Math.max(1.6, ...notes.map(note => note.at + note.length)), bpm,
    groove, repeat: false, swing: .5, events: chooseBanks(lessonEvents(notes, voice), groove, data),
  };
}

export function prettyKey(value        ) { return accidental(value.trim()); }
