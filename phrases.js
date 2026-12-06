import { clamp, harmonicContext, keyPitch, midiName, mod, nearestPitch, toneName } from './music.js';
                                                                                              

                                                                                                                 
                                                                                                                        
                                                           
                       
             
                 
               
                   
                              
                   
              
                  
                
                
                        
                 
 
                         
                
                
              
                      
                 
                 
              
                                              
 
export const tuning = { guitar: [64, 59, 55, 50, 45, 40], bass: [43, 38, 33, 28] };
export const stringLabels = { guitar: ['e', 'B', 'G', 'D', 'A', 'E'], bass: ['G', 'D', 'A', 'E'] };
export const drumNames                       = {
  ride: 'Ride', hat: 'Pratos', foot: 'Pratos com pé', kick: 'Bombo', snare: 'Tarola', rim: 'Tarola abafada',
  tom: 'Timbalão', brush: 'Escova', sweep: 'Varredura', 'brush-ride': 'Ride com escova',
};

                                                                                                                              
const fBebop        = [
  [-2.5, 62, .39, .66], [-2, 65, .42, .78], [-1.5, 67, .85, .72], [-.5, 65, .38, .56],
  [0, 64, .79, .84], [1.5, 67, .31, .68], [2, 70, .42, .82], [2.5, 69, .37, .66],
  [3, 70, .34, .77, 'accent'], [3.5, 68, .31, .63, 'legato', 'G♯4'], [4, 69, 1.14, .92],
];
const fBebop2        = [
  [-.5, 67, .35, .63], [0, 70, .39, .84], [.5, 72, .36, .7], [1, 74, .44, .75],
  [1.5, 73, .4, .73, 'legato', 'C♯5'], [2, 72, .39, .8], [2.5, 67, .32, .59],
  [3, 70, .35, .76], [3.5, 68, .36, .68, 'legato', 'G♯4'], [4, 69, 1.28, .9],
];
const fJazz        = [
  [-2.5, 62, .39, .71], [-2, 65, .7, .8], [-1, 67, .67, .68],
  [0, 64, 1.02, .86], [1.5, 67, .38, .62], [2, 70, .99, .78], [3.5, 70, .34, .66],
  [4, 69, 1.38, .88],
];
const fJazz2        = [
  [-1, 62, .68, .68], [0, 64, .5, .82], [.75, 67, .39, .64], [1.5, 70, 1.08, .83],
  [3, 67, .44, .68], [3.5, 70, .36, .73], [4, 69, 1.28, .86], [5.5, 65, .36, .62],
];
const fBlues        = [
  [-1.5, 65, .83, .67], [0, 67, 1.15, .81], [1.5, 70, .72, .79], [3, 68, .54, .71],
  [4, 69, 1.33, .85, 'slide'], [5.5, 65, .34, .64],
];
const fBlues2        = [
  [0, 60, .65, .72], [1, 63, .28, .56], [1.5, 64, 1.0, .79, 'slide'],
  [3, 67, .38, .66], [3.5, 68, .32, .73], [4, 69, 1.43, .9], [5.5, 65, .37, .62],
];
const jazzChorus        = [
  [-3.5, 62, .32, .62], [-3, 65, .34, .76], [-2.5, 67, .62, .82], [-1.5, 70, .69, .74],
  [-.5, 67, .31, .62], [0, 64, .93, .86], [1.5, 67, .33, .71], [2, 70, .51, .84],
  [2.75, 69, .17, .61, 'legato'], [3, 67, .32, .73], [3.5, 70, .33, .66],
  [4, 69, 1.49, .85, 'vibrato'],
];
const bebopChorus        = [
  [-3, 65, .31, .73], [-2.5, 67, .34, .62, 'hammer'], [-2, 69, .43, .83], [-1.5, 70, .29, .72],
  [-1, 69, .41, .81], [-.5, 65, .31, .63], [0, 64, .38, .85], [.5, 67, .27, .65],
  [1, 70, .41, .83], [1.5, 74, .28, .71], [2, 72, .42, .84], [2.5, 70, .3, .67],
  [3, 70, .31, .79], [3.5, 68, .28, .60, 'legato', 'G♯4'], [4, 69, 1.32, .86, 'vibrato'],
];
const bluesChorus        = [
  [-2.5, 60, .32, .61], [-2, 63, .51, .73, 'bend'], [-1.25, 65, .88, .81, 'slide'],
  [0, 67, 1.07, .85, 'vibrato'], [1.75, 70, .46, .74], [2.5, 65, .52, .66],
  [3.5, 68, .28, .72, 'bend'], [4, 69, 1.36, .86, 'vibrato'],
];
const jazzAnswer        = [
  [-1.5, 67, .38, .63], [-1, 70, .55, .81], [0, 69, .39, .7], [.5, 67, .38, .65],
  [1, 64, .77, .77], [2.5, 67, .31, .68], [3, 70, .44, .78], [3.5, 68, .32, .59, 'legato', 'G♯4'],
  [4, 69, 1.27, .84, 'vibrato'],
];
const bebopAnswer        = [
  [-1.5, 65, .34, .65], [-1, 62, .41, .75], [-.5, 63, .32, .65], [0, 64, .47, .83],
  [.5, 67, .33, .67], [1, 69, .4, .82], [1.5, 70, .31, .65], [2, 72, .43, .83],
  [2.5, 70, .32, .67], [3, 67, .4, .77], [3.5, 70, .33, .71], [4, 69, 1.31, .87, 'vibrato'],
];
const bluesAnswer        = [
  [-1.5, 65, .63, .74, 'vibrato'], [0, 63, .33, .69, 'bend'], [.5, 64, .66, .76, 'slide'],
  [1.5, 67, .32, .71], [2, 70, .64, .85], [3.5, 68, .29, .69, 'slide'], [4, 69, 1.44, .86, 'vibrato'],
];
const fToBb        = [
  [.5, 60, .34, .73], [1, 63, .36, .67], [1.5, 65, 1.25, .87], [3, 68, .34, .68],
  [3.5, 69, .33, .76], [4, 70, .82, .88], [5.5, 74, .38, .69], [6, 77, .97, .81], [8, 77, .93, .77],
];
const turnaround        = [
  [0, 64, .42, .78], [.5, 67, .34, .68], [1, 70, .41, .83],
  [1.5, 68, .34, .68, 'legato', 'G♯4'], [2, 69, 1.26, .9],
];
const shortJazz        = [
  [-.5, 65, .34, .68], [0, 64, .62, .83], [1.5, 70, .31, .75], [2, 69, 1.17, .9],
];
const shortBlues        = [
  [0, 67, .67, .77], [1, 68, .47, .72], [2, 69, 1.35, .9, 'slide'],
];
const iiJazz        = [
  [.5, 62, .36, .72], [1, 65, .5, .82], [1.5, 69, .62, .78], [3, 70, .41, .73],
  [3.5, 65, .33, .63], [4, 64, 1.23, .89],
];
const iiBebop        = [
  [0, 67, .35, .8], [.5, 69, .33, .67], [1, 70, .37, .82], [1.5, 69, .37, .68],
  [2, 65, .41, .79], [2.5, 62, .32, .68], [3, 65, .36, .77], [3.5, 63, .32, .64], [4, 64, 1.13, .9],
];
const festive                                = {
  pop: [[0, 64, .82, .8], [1.5, 67, .4, .72], [2, 69, 1.06, .82], [3.5, 64, .3, .67], [4, 65, 1.55, .91]],
  bluesy: [[.5, 60, .41, .76], [1, 67, .92, .8], [2.5, 63, .42, .7], [3, 64, .69, .78, 'slide'], [4, 65, 1.37, .9]],
  bebop: [[1, 67, .34, .78], [1.5, 69, .38, .69], [2, 67, .42, .75], [2.5, 64, .37, .68],
    [3, 63, .37, .79, 'normal', 'E♭4'], [3.5, 61, .38, .68, 'normal', 'C♯4'], [4, 62, 1.18, .89]],
};
const modern        = [
  [-2.75, 64, .54, .78], [-2, 69, .57, .81], [-.75, 72, .6, .75],
  [.25, 76, .61, .86], [1, 71, .72, .74], [2.25, 76, .48, .85],
  [3, 74, .45, .71], [3.75, 72, .17, .66], [4, 76, 1.45, .88],
];

const bassC        = [
  [-1, 43, .61, .67], [-.5, 47, .28, .5, 'ghost'], [0, 48, .62, .88], [1, 46, .71, .72],
  [2, 43, .7, .71], [3, 40, .65, .75], [3.5, 42, .3, .56, 'ghost'], [4, 41, 1.09, .91],
];
const bassG        = [
  [-1.5, 41, .51, .67], [-.5, 42, .32, .61, 'slide'], [0, 43, .77, .86],
  [1, 47, .74, .75], [2, 50, .55, .74], [3, 45, .32, .65], [3.5, 47, .32, .62], [4, 48, 1.45, .91],
];

export function withFingering(input        , instrument                   ) {
  const open = tuning[instrument];
  const maxFret = instrument === 'guitar' ? 17 : 15;
  const options = input.map(note => open.flatMap((midi, string) => {
    const fret = note.midi - midi;
    return fret >= 0 && fret <= maxFret ? [{ string, fret }] : [];
  }));
  const costs                                         = [];
  for (let i = 0; i < options.length; i++) {
    costs.push(options[i].map(current => {
      const base = (current.fret === 0 ? 1.4 : 0) + Math.abs(current.fret - (instrument === 'guitar' ? 6 : 5)) * .2;
      if (i === 0 || !options[i - 1].length) return { cost: base, previous: -1 };
      return options[i - 1].reduce((best, previous, j) => {
        const move = Math.abs(previous.fret - current.fret);
        const cost = costs[i - 1][j].cost + base + move * .83 + Math.max(0, move - 4) * .85
          + Math.abs(previous.string - current.string) * .42;
        return cost < best.cost ? { cost, previous: j } : best;
      }, { cost: Infinity, previous: -1 });
    }));
  }
  const last = costs.at(-1) ?? [];
  let choice = last.length ? last.reduce((best, option, i) => option.cost < last[best].cost ? i : best, 0) : -1;
  const output = [...input];
  const nextAt = new Map                ();
  for (let i = input.length - 1; i >= 0; i--) {
    if (choice < 0 && options[i].length) choice = options[i].reduce((best, _, j) => costs[i][j].cost < costs[i][best].cost ? j : best, 0);
    const fingering = options[i][choice];
    if (!fingering) continue;
    const next = nextAt.get(fingering.string) ?? Infinity;
    output[i] = { ...input[i], fingering, length: Math.max(.03, Math.min(input[i].length, next - input[i].at)) };
    nextAt.set(fingering.string, input[i].at);
    choice = costs[i][choice].previous;
  }
  return output;
}

function notesFromRows(rows       , start        , expectedPc        , actual       , destination        ) {
  const difference = mod(actual.pc - expectedPc + 6, 12) - 6;
  return rows.map(([beat, pitch, length, velocity, articulation, name]) => ({
    at: start + beat, midi: pitch + difference, length, velocity, articulation,
    name: difference === 0 ? name : undefined, land: Math.abs(start + beat - destination) < .001,
  }));
}

function chordTone(chord       , degree        ) {
  return chord.tones.find(tone => tone.degree === degree) ?? chord.tones[0];
}

function targetSpelling(chord       , midi        , key        ) {
  const tone = chord.tones.find(entry => mod(chord.pc + entry.semitones, 12) === mod(midi, 12));
  return tone ? `${toneName(chord, tone)}${Math.floor((midi - keyPitch(toneName(chord, tone))) / 12) - 1}` : midiName(midi, key);
}

function lineForContext(context                   , key        , style       , variant        , instrument            )         {
  const { current, after, before, previousStart, destination } = context;
  const body = destination - current.start;
  const third = chordTone(after.chord, instrument === 'bass' || instrument === 'upright' ? 1 : 3);
  const extension = after.chord.tones.find(tone => tone.degree === 7) ?? third;
  const chosen = style === 'modern' && variant % 2 !== 0 ? extension : third;
  const low = instrument === 'bass' || instrument === 'upright';
  const center = low ? 45 : 67;
  const goal = nearestPitch(after.chord.pc + chosen.semitones, center + (variant % 2) * 2);
  const first = nearestPitch(current.chord.pc + chordTone(current.chord, variant % 2 ? 5 : 3).semitones, goal - 2);
  const fourth = nearestPitch(current.chord.pc + chordTone(current.chord, 7).semitones, goal + 1);
  const fifth = nearestPitch(current.chord.pc + chordTone(current.chord, 5).semitones, goal + 3);
  const open = nearestPitch(current.chord.pc, goal - 5);
  const pickup = nearestPitch(before.chord.pc + chordTone(before.chord, 5).semitones, first - 2);
  const grid = body >= 1 ? .5 : body / 4;
  const near = (beats        ) => Math.min(body - grid, Math.max(0, body - beats * grid));
  const notes         = [];
  const put = (beat        , midi        , length        , velocity        , articulation               , swing = true) => {
    if (beat >= destination || notes.some(note => Math.abs(note.at - beat) < .01)) return;
    notes.push({ at: beat, midi, length: Math.min(length, destination - beat), velocity, articulation, swing });
  };
  const play = (offset        , midi        , length        , velocity        , articulation               , swing          ) =>
    put(current.start + offset, midi, length, velocity, articulation, swing);
  const upbeat = Math.min(.5, (current.start - previousStart) / 2);

  if (style === 'bebop') {
    put(current.start - upbeat, pickup, .31, .66);
    play(0, first, .4, .82);
    if (body >= 3) {
      play(grid, fifth, .34, .68);
      play(2 * grid, fourth, .42, .75);
      play(3 * grid, fourth + (variant % 2 ? -1 : 1), .36, .64);
    }
    play(near(2), goal + 1, .41, .8, 'accent');
    play(near(1), goal - 1, .37, .68, 'legato');
  } else if (style === 'bluesy') {
    play(body >= 2 ? grid : 0, open, .35, .73);
    play(near(4), first - 1, .36, .63);
    play(near(3), first, .93, .85, 'slide');
    play(near(1), goal - (variant % 2 ? 2 : 1), .33, .67);
  } else if (style === 'modern') {
    put(current.start - upbeat, pickup, .35, .7);
    play(0, fifth, .64, .87);
    if (body >= 2) play(grid + .25, fourth, .65, .7, 'legato', false);
    play(near(2.5), first + (variant % 2 ? 0 : 7), .59, .82, 'accent', false);
  } else if (style === 'ballad') {
    play(0, first, Math.max(grid, body * .6), .78);
    play(near(1), fourth, .45, .6, 'legato', false);
  } else if (style === 'pop') {
    play(0, open, .6, .72);
    play(near(4), first, .9, .8);
    play(near(1), nearestPitch(current.chord.pc + chordTone(current.chord, 5).semitones, goal - 2), .33, .64);
  } else if (style === 'soul') {
    play(grid, open, .33, .77, 'accent');
    play(near(4), fifth, .33, .55, 'ghost');
    play(near(3), fifth, .73, .85, 'accent');
    play(near(1), first, .33, .71, 'muted');
  } else {
    put(current.start - upbeat, pickup, .35, .65);
    play(0, first, .75, .83);
    play(near(3), fifth, .46, .7);
    play(near(1), fourth, .37, .73);
  }
  const release = Math.min(after.end - after.start, style === 'ballad' ? 1.8 : 1.2);
  notes.push({ at: destination, midi: goal, length: release, velocity: .89, land: true, name: targetSpelling(after.chord, goal, key) });
  return notes.sort((a, b) => a.at - b.at);
}

function pianoLine(context                   , key        , style       , variant        , curated                       ) {
  const { current, after, destination } = context;
  const body = destination - current.start;
  const first = curated === 'f' ? [52, 58, 62] : curated === 'c' ? [53, 59, 64] : undefined;
  const last = curated === 'f' ? [51, 57, 60] : curated === 'c' ? [52, 59, 62] : undefined;
  const shift = curated ? mod(current.chord.pc - (curated === 'f' ? 0 : 7) + 6, 12) - 6 : 0;
  const right = lineForContext(context, key, style, variant, 'piano').map(note => ({ ...note, hand: 'D'          }));
  const support = (event            , notes                      , at        , length        ) => {
    const pitches = notes?.map(note => note + shift) ?? [3, 7, 9].map((degree, i) =>
      nearestPitch(event.chord.pc + chordTone(event.chord, degree).semitones, 49 + i * 5));
    return [...new Set(pitches)].map((midi, i) => ({
      at, midi, length, velocity: .49 + i * .025, hand: 'E'         ,
      name: targetSpelling(event.chord, midi, key),
    }));
  };
  return [...right, ...support(current, first, current.start, Math.min(body, 1.23)),
    ...support(after, last, destination, Math.min(after.end - after.start, 1.4))].sort((a, b) => a.at - b.at);
}

function drumLine(context                   , variant        , brushed         )         {
  const { current, destination, after } = context;
  const duration = destination - current.start;
  const spacing = Math.min(.5, duration / 4);
  const hits                                     = variant % 2
    ? [[-spacing * 4, 'kick', .61], [-spacing * 3, 'snare', .54], [-spacing * 2, 'tom', .73], [-spacing, 'tom', .57]]
    : [[-spacing * 4, 'foot', .65], [-spacing * 2, 'snare', .8], [-spacing, 'snare', .44]];
  return [...hits, [0, 'kick', .73]         , [0, 'ride', .78]         ].map(([offset, drum, velocity, swing]) => ({
    at: destination + offset, drum: brushed && drum === 'snare' ? 'brush' : brushed && drum === 'ride' ? 'brush-ride' : drum,
    length: Math.min(drum === 'ride' ? 1.5 : .48, offset === 0 ? after.end - after.start : -offset),
    velocity, midi: 0, land: offset === 0, swing,
  }));
}

function performLine(notes        , style       , instrument            ) {
  if (instrument === 'drums') return notes;
  const beatLag = style === 'bluesy' ? .039 : style === 'jazz' || style === 'ballad' ? .022 : .011;
  const timing = [.82, 1.24, .6, 1.06, .36, 1.11, .68, 1.36];
  return notes.map((note, i) => {
    const sameBeat = i > 0 && Math.abs(note.at - notes[i - 1].at) < .001;
    const accent = note.articulation === 'accent' || note.hand === 'E';
    const feel = (note.land ? .67 : accent ? .15 : timing[i % timing.length]) * beatLag;
    return { ...note, feel: sameBeat ? .006 : feel };
  });
}

export function createLesson(timeline          , selected        , chart       , key        , instrument            ,
  style       , variant        , beginner         , original         )         {
  const context = harmonicContext(timeline, selected);
  const { current, after, destination } = context;
  const duration = destination - current.start;
  const fCadence = original && chart.id === 'f-jazz-blues' && (current.barIndex === 9 || current.barIndex === 11 && current.slot === 1);
  const cCadence = original && (chart.id === 'short-distance' || chart.id === 'way-back') && current.barIndex === 1;
  const fChange = original && (chart.id === 'f-jazz-blues' || chart.id === 'midday-blues') && current.barIndex === 0;
  const fTwoFive = original && chart.id === 'f-jazz-blues' && current.barIndex === 8;
  const fClassic = fCadence && duration === 4;
  const natal = original && chart.id === 'winter-bell' && current.barIndex === 0;
  let notes        ;

  if (instrument === 'drums') {
    const brush = chart.groove === 'brush' || chart.groove === 'piano-ballad';
    const secondContext = cCadence || natal;
    notes = drumLine(context, variant + Number(secondContext), brush);
  } else if (instrument === 'piano') {
    notes = pianoLine(context, key, style, variant, fClassic ? 'f' : cCadence ? 'c' : undefined);
  } else if ((instrument === 'bass' || instrument === 'upright') && (fClassic || cCadence) && variant % 2 === 0) {
    notes = notesFromRows(fClassic ? bassC : bassG, current.start, fClassic ? 0 : 7, current.chord, destination);
  } else if (instrument === 'guitar' && fCadence && ['jazz', 'bebop', 'bluesy'].includes(style)) {
    const choices = {
      jazz: [jazzChorus, fJazz2, fJazz, jazzAnswer],
      bebop: [bebopChorus, fBebop2, fBebop, bebopAnswer],
      bluesy: [bluesChorus, fBlues2, fBlues, bluesAnswer],
    };
    const variants = choices[style                        ];
    const condensed = { jazz: shortJazz, bebop: turnaround, bluesy: shortBlues }[style                        ];
    notes = notesFromRows(fClassic ? variants[variant % variants.length] : variant % 2 ? condensed.filter((_, i) => i !== 1) : condensed,
      current.start, 0, current.chord, destination);
  } else if (instrument === 'guitar' && fTwoFive && (style === 'jazz' || style === 'bebop') && variant % 2 === 0) {
    notes = notesFromRows(style === 'jazz' ? iiJazz : iiBebop, current.start, 7, current.chord, destination);
  } else if (instrument === 'guitar' && fChange && style === 'bluesy' && variant % 2 === 0) {
    notes = notesFromRows(fToBb, current.start, 5, current.chord, destination);
  } else if (instrument === 'guitar' && natal && festive[style] && variant % 2 === 0) {
    notes = notesFromRows(festive[style] , current.start, 0, current.chord, destination);
  } else if (instrument === 'guitar' && cCadence && style === 'modern' && variant % 2 === 0) {
    notes = notesFromRows(modern, current.start, 7, current.chord, destination);
  } else {
    notes = lineForContext(context, key, style, variant, instrument);
  }
  if (beginner) {
    let remaining = 0;
    notes = notes.filter(note => note.land || (note.hand !== 'E' && remaining++ % 2 === 0))
      .map(note => ({ ...note, articulation: ['slide', 'hammer', 'bend'].includes(note.articulation ?? '') ? 'normal' : note.articulation }));
  }
  notes = notes.map(note => {
    const event = note.at >= destination ? after : note.at < current.start ? context.before : current;
    return { ...note, name: note.name ?? (note.drum ? undefined : targetSpelling(event.chord, note.midi, key)) };
  });
  if (instrument === 'guitar' || instrument === 'bass' || instrument === 'upright') {
    notes = withFingering(notes, instrument === 'guitar' ? 'guitar' : 'bass');
  }
  notes = performLine(notes, style, instrument);
  const landing = notes.find(note => note.land) ;
  const target = landing.drum ? 'Tempo 1' : landing.name .replace(/-?\d+$/, '');
  const targetTone = after.chord.tones.find(tone => mod(after.chord.pc + tone.semitones, 12) === mod(landing.midi, 12));
  const seventh = current.chord.tones.find(tone => tone.degree === 7);
  const functionName                         = { 1: 'fundamental', 2: 'segunda', 3: 'terça', 4: 'quarta', 5: 'quinta', 6: 'sexta', 7: 'sétima', 9: 'nona', 11: 'décima primeira', 13: 'décima terceira' };
  const currentGuide = seventh ? toneName(current.chord, seventh) : undefined;
  const terse = fCadence && instrument === 'guitar' && targetTone?.degree === 3 && currentGuide;
  const answer = instrument === 'drums' ? 'Prepara a mudança e marca o tempo 1 com bombo e ride.'
    : terse ? `Leva ${currentGuide} a ${target} e deixa a resolução soar.` : `Apoia a frase em ${target} quando chegares a ${after.symbol}.`;
  const extended = cCadence && chart.id === 'short-distance' && style === 'modern' && instrument === 'guitar' && variant % 2 === 0;
  const why = instrument === 'drums' ? 'A última resposta de tarola deixa espaço para o primeiro tempo. Mantém a pulsação com o pé e usa mãos alternadas para o preenchimento.'
    : terse ? `${currentGuide} é a sétima de ${current.symbol}. Desce meio tom até ${target}, a terça de ${after.symbol}. Na versão Bebop ouve como a nota cromática por baixo torna a chegada ainda mais clara.`
      : extended ? `${target} é a nona de ${context.before.symbol} e a décima terceira de ${current.symbol}. Repete a nota fora do tempo e volta a ela em ${after.symbol}, onde passa a ser a terça.`
      : `${target} funciona como ${functionName[targetTone?.degree ?? 1]} de ${after.symbol}. Ouve a passagem e mantém a última nota através da mudança para ouvires o seu papel no acorde.`;
  const end = Math.max(destination + Math.min(after.end - after.start, 1.45), ...notes.map(note => note.at + note.length));
  return { notes, start: Math.min(current.start, notes[0].at), end, destination, target, answer, why, context };
}

const firstEight          = [
  fToBb.filter(row => row[0] < 4),
  [[0, 70, .81, .87], [1.5, 74, .36, .72], [2, 77, .87, .8], [3.5, 70, .34, .58]],
  [[0, 69, .7, .86], [1, 67, .37, .68], [1.5, 65, 1.33, .8], [3.5, 63, .32, .65]],
  [[0, 62, .34, .68], [.5, 63, .31, .66], [1, 67, .51, .79], [2, 69, .69, .86], [3, 72, .36, .69], [3.5, 71, .35, .68]],
  [[0, 70, 1.36, .87], [2, 74, .46, .74], [2.5, 72, .58, .69], [3.5, 70, .31, .64]],
  [[0, 71, .68, .78], [1, 68, .45, .73], [1.5, 65, 1.04, .83], [3, 62, .37, .67], [3.5, 63, .32, .65]],
  [[0, 64, .28, .62], [.5, 65, 1.12, .87], [2, 69, .43, .76], [2.5, 72, .33, .67], [3.5, 72, .36, .75]],
  [[0, 69, .56, .8], [1, 66, .7, .85], [2.5, 64, .45, .7], [3.5, 66, .37, .74]],
];
const closing        = [
  ...fBebop.map(([at, ...rest])      => [at + 4, ...rest]),
  [9.5, 65, .36, .66], [10, 66, .61, .81], [11, 69, .38, .73], [11.5, 66, .32, .63],
  [12, 67, .65, .87], [13, 70, .33, .75], [13.5, 69, .31, .65],
  [14, 67, .42, .78], [14.5, 64, .35, .72], [15, 70, .36, .8], [15.5, 68, .34, .7, 'legato', 'G♯4'],
  [16, 69, 1.28, .91],
];

export function longerDemo(timeline          , key        , length                   , fOriginal = false) {
  const start = length === 'four' ? timeline.bars[Math.min(8, timeline.bars.length - 1)].start : 0;
  if (fOriginal) {
    const rows = length === 'four' ? [] : firstEight.flatMap((bar, i) => bar.map(([at, ...rest])      => [i * 4 + at, ...rest]));
    rows.push(...closing.map(([at, ...rest])      => [32 + at, ...rest]));
    const notes = notesFromRows(rows, 0, 5, timeline.events[0].chord, 48)
      .map(note => ({ ...note, name: note.name ?? midiName(note.midi, key) }));
    return { start, end: 49.45, notes: performLine(withFingering(notes, 'guitar'), 'bebop', 'guitar') };
  }
  const notes         = [];
  for (const event of timeline.events.filter(entry => entry.start >= start)) {
    const { chord } = event;
    const duration = event.end - event.start;
    const root = nearestPitch(chord.pc, 63);
    const third = nearestPitch(chord.pc + chordTone(chord, 3).semitones, root + 3);
    const fifth = nearestPitch(chord.pc + chordTone(chord, 5).semitones, root + 5);
    const seventh = nearestPitch(chord.pc + chordTone(chord, 7).semitones, fifth + 2);
    const patterns          = [
      [[.5, root, .39, .71], [1, third, .41, .77], [1.5, fifth, 1.05, .86], [3, third, .44, .64]],
      [[0, third, .79, .82], [1.5, fifth, .4, .7], [2, seventh, .46, .79], [2.5, fifth, .84, .72]],
      [[.5, fifth, .39, .69], [1, third, .45, .77], [1.5, root, 1.25, .84], [3.5, third, .36, .62]],
      [[0, seventh, .79, .82], [1.5, fifth, .43, .7], [2, third, 1.28, .89]],
    ];
    const figure = patterns[(event.barIndex + event.slot) % patterns.length];
    for (const [at, midi, length, velocity] of figure) {
      if (at >= duration) continue;
      notes.push({ at: event.start + at, midi, length: Math.min(length, duration - at), velocity, name: targetSpelling(chord, midi, key) });
    }
  }
  return { start, end: timeline.total, notes: withFingering(notes, 'guitar') };
}

export function triad(chord       , strings          , around = 6) {
  const pcs = chord.tones.filter(tone => tone.degree === 1 || tone.degree === 3 || tone.degree === 5 || chord.kind === 'sus' && (tone.degree === 2 || tone.degree === 4))
    .map(tone => mod(chord.pc + tone.semitones, 12));
  if (pcs.length !== 3) return [];
  const shape                                             = strings.map(string =>
    Array.from({ length: 16 }, (_, fret) => ({ midi: tuning.guitar[string] + fret, fingering: { string, fret } }))
      .filter(note => pcs.includes(mod(note.midi, 12))));
  const candidates = shape[0].flatMap(a => shape[1].flatMap(b => shape[2].flatMap(c => {
    const notes = [a, b, c];
    const distinct = new Set(notes.map(note => mod(note.midi, 12))).size;
    const frets = notes.map(note => note.fingering.fret).filter(Boolean);
    const spread = Math.max(...frets, 0) - (frets.length ? Math.min(...frets) : 0);
    return distinct === 3 && spread <= 4 && a.midi > b.midi && b.midi > c.midi ? [notes] : [];
  })));
  const cost = (notes                           ) => Math.abs(notes.reduce((sum, note) => sum + note.fingering.fret, 0) / 3 - around);
  return candidates.sort((a, b) => cost(a) - cost(b))[0] ?? [];
}
