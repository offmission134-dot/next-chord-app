import { clamp, locationAt, mod, nearestPitch } from './music.js';
                                                                                  
import { tuning } from './phrases.js';
                                                          

                                                      
                                         
                                     
                
                    
                
                
                     
 
                                                    
                                            
                     
                  
                 
              
                
                  
                      
 

export const pulse = (beat        , swing        , eligible = true) => {
  const floor = Math.floor(beat);
  return eligible && Math.abs(beat - floor - .5) < .00001 ? floor + swing : beat;
};

export function swingFeel(groove        , bpm        , setting                          ) {
  if (groove === 'shuffle') return 2 / 3;
  if (groove === 'swing' || groove === 'brush' || groove === 'christmas') {
    if (setting === 'two') return 2 / 3;
    if (setting === 'light') return .57;
    return clamp(2 / 3 - Math.max(0, bpm - 120) * .00103, .55, 2 / 3);
  }
  return .5;
}

export function timedBeat(beat        , plan                                          , eligible = true) {
  if (!eligible || plan.swing === .5) return beat;
  const { timeline } = plan;
  const cycle = Math.floor(beat / timeline.total);
  const bar = timeline.bars[locationAt(timeline, beat).barIndex];
  if (bar.meter[1] >= 8 && bar.meter[0] > 3 && bar.meter[0] % 3 === 0) return beat;
  const anchor = cycle * timeline.total + bar.start;
  return anchor + pulse(beat - anchor, plan.swing);
}

export const eventBeat = (event       , plan              ) => timedBeat(event.at, plan, event.swing !== false) + (event.feel ?? 0);

function drum(events         , at        , type      , velocity        , length        , feel = 0, swing = true, swingPass         ) {
  events.push({ at, length, velocity, midi: 0, drum: type, role: 'drums', instrument: 'drums', feel, swing, swingPass });
}
function pitched(events         , instrument            , at        , length        , midi        , velocity        ,
  feel = 0, muted = false, swing = true, fingering            ) {
  events.push({ role: instrument, instrument, at, length, midi, velocity, feel, articulation: muted ? 'muted' : undefined, swing, fingering });
}
const chordDegree = (chord       , degree        , fallback        ) =>
  chord.tones.find(tone => tone.degree === degree)?.semitones ?? fallback;

export function voicing(chord       , instrument                    , previous           = []) {
  const color = chord.tones.filter(tone => tone.degree >= 6).at(-1)?.semitones;
  const support = chordDegree(chord, 7, chordDegree(chord, 6, 0));
  const core = chord.tones.find(tone => tone.degree === 3 || tone.degree === 2 || tone.degree === 4)?.semitones;
  const fifth = chordDegree(chord, 5, 7);
  const tones = [...new Set([core ?? 0, support, color === support || color === undefined ? fifth : color])];
  if (tones.length === 2) tones.push(12);
  const fits = tones.map(semitones => {
    const root = nearestPitch(chord.pc + semitones, instrument === 'guitar' ? 59 : 56);
    return [root - 12, root, root + 12].filter(midi => midi >= (instrument === 'guitar' ? 47 : 43) && midi <= 72);
  });
  const combos = fits[0].flatMap(a => fits[1].flatMap(b => fits[2].flatMap(c => {
    const order = [a, b, c].sort((x, y) => x - y);
    return order[1] - order[0] >= 3 && order[2] - order[1] >= 2 && order[2] - order[0] <= 15 ? [order] : [];
  })));
  const rate = (combo          ) => combo.reduce((sum, midi, i) =>
    sum + Math.abs(midi - (previous[i] ?? (instrument === 'guitar' ? 53 + i * 4 : 49 + i * 5))), 0);
  return combos.sort((a, b) => rate(a) - rate(b))[0]
    ?? [...new Set(tones.map((tone, i) => nearestPitch(chord.pc + tone, 51 + 5 * i)))];
}

function stringGrip(pitches          ) {
  let best              = [];
  let cost = Infinity;
  const search = (i        , upper        , grip             ) => {
    if (i < pitches.length) {
      for (let string = upper - 1; string >= 0; string--) {
        const fret = pitches[i] - tuning.guitar[string];
        if (fret >= 0 && fret <= 12) search(i + 1, string, [...grip, { string, fret }]);
      }
      return;
    }
    const frets = grip.map(hand => hand.fret).filter(Boolean);
    const spread = frets.length ? Math.max(...frets) - Math.min(...frets) : 0;
    if (spread > 5) return;
    const score = spread * 1.6 + grip.reduce((sum, hand) => sum + Math.abs(hand.fret - 5) * .32, 0);
    if (score < cost) { cost = score; best = grip; }
  };
  search(0, tuning.guitar.length, []);
  return best;
}

export const swingPasses = 3;
const rideSkips = [[1.5], [1.5, 3.5], [3.5], [1.5, 3.5], [], [1.5], [3.5], [1.5, 3.5]];
                                                               
const swingReplies                 = [
  [[2.5, 'rim', .39]],
  [[.5, 'snare', .36], [2, 'kick', .26]],
  [],
  [[2, 'rim', .35], [3.5, 'snare', .48]],
  [[1.5, 'snare', .34]],
  [[1, 'kick', .25], [2.5, 'snare', .41]],
  [[.5, 'rim', .36], [3, 'kick', .28]],
  [[1.5, 'snare', .41], [3.5, 'tom', .42]],
];
const endReplies               = [[3.5, 'snare', .46], [2.5, 'rim', .36], [3.5, 'tom', .44]];
                                                                                                                                        

function swingDrumBar(timeline          , index        , groove        , lead        , stroke            ) {
  const bar = timeline.bars[index];
  const ends = timeline.bars[index + 1]?.section !== bar.section;
  const shape = index % 8;
  const lift = [0, -.024, -.01, .032, -.034, .012, .006, .026][shape];
  for (let beat = 0; beat < 4; beat++) {
    const back = beat % 2 === 1;
    stroke(beat, 'ride', [.46, .57, .44, .54][beat] + lift, 1.7, [.003, .013, .006, .016][beat]);
    if (back) stroke(beat, 'foot', (beat === 1 ? .35 : .40) + lift * .55, .28, .011);
    if (groove === 'christmas' && back) stroke(beat, 'brush', .32 + lift, .40, .012);
  }
  if (shape !== 4) stroke(0, 'kick', .22 + lift * .50, .40, .004);

  const reply = ([at, type, velocity]            , pass        ) => {
    const beat = bar.start + pulse(at, .655);
    const underLead = lead.some(note => note.velocity >= .53 &&
      Math.abs(mod(pulse(note.at, .655, note.swing !== false) + (note.feel ?? 0), timeline.total) - beat) < .16);
    stroke(at, type, (velocity + lift * .52) * (underLead ? .72 : 1), type === 'tom' ? .64 : .43, .012, true, pass);
  };
  for (let pass = 0; pass < swingPasses; pass++) {
    const phrase = (shape + pass * 3 + Math.floor(index / 8)) % rideSkips.length;
    for (const at of rideSkips[phrase]) stroke(at, 'ride', .31 + lift + (at === 3.5 ? .028 : 0), 1.04, .005, true, pass);
    for (const hit of swingReplies[phrase]) {
      if (!ends || hit[0] < 2.5) reply(hit, pass);
    }
    if (ends) reply(endReplies[pass], pass);
  }
}

function drumPattern(timeline          , groove        , events         , lead        ) {
  const swung = groove === 'swing' || groove === 'christmas';
  const brushed = groove === 'brush' || groove === 'piano-ballad';
  for (const [i, bar] of timeline.bars.entries()) {
    const compound = bar.meter[1] >= 8 && bar.meter[0] > 3 && bar.meter[0] % 3 === 0;
    const step = compound ? 12 / bar.meter[1] : 4 / bar.meter[1];
    const barEnd = bar.start + bar.length;
    const stroke             = (offset, type, velocity, duration, feel = 0, swing = true, pass) => {
      if (bar.start + offset >= barEnd - 1e-8) return;
      drum(events, bar.start + offset, type, velocity, duration, feel, swing, pass);
    };
    if (swung && bar.meter[0] === 4 && bar.meter[1] === 4 && bar.length === 4) {
      swingDrumBar(timeline, i, groove, lead, stroke);
      continue;
    }
    for (let offset = 0, beat = 0; offset < bar.length; offset += step, beat++) {
      const back = beat % 2 !== 0;
      const variation = ((i * 3 + beat * 5) % 7 - 3) * .013;
      if (swung) {
        const energy = [.52, .66, .53, .63][beat % 4];
        const drag = [.002, .02, .006, .016][beat % 4];
        const fill = i % 4 === 3;
        stroke(offset, 'ride', energy + variation, beat === 2 ? 1.33 : 1.82, drag);
        if (back) stroke(offset, 'foot', (beat === 1 ? .45 : .48) + variation, .38, .021);
        const skip = beat === 1 && i % 4 !== 2 || beat === 3 && i % 4 !== 0;
        if (skip) stroke(offset + step / 2, 'ride', (fill && beat === 3 ? .49 : .35) + variation, .91, .004);
        if (beat === 0 || beat === 2 && i % 4 !== 1) stroke(offset, 'kick', fill && beat === 2 ? .4 : .26, .44, .005);
        if (fill && beat === 3) stroke(offset + step / 2, 'snare', .39, .42, .011);
        else if (i % 4 === 1 && beat === 2 || i % 4 === 2 && beat === 0) stroke(offset + step / 2, 'snare', .27 + variation, .36, .022);
        if (groove === 'christmas' && back) stroke(offset, 'brush', .38 + variation, .44, .012);
      } else if (groove === 'bossa') {
        stroke(offset, 'hat', (back ? .36 : .42) + variation, .25, .003, false);
        stroke(offset + step / 2, 'hat', .29 + variation, .21, .009, false);
        if (!back) stroke(offset, 'kick', .47 + variation, .40, .004, false);
        if (back) stroke(offset + step / 2, 'kick', .28 + variation, .26, .002, false);
        const rim = i % 2 === 0 ? [0, 1.5, 3] : [1, 2.5];
        for (const hit of rim) {
          if (hit >= offset && hit < offset + step) stroke(hit, 'rim', .44 + variation, .35, .012, false);
        }
      } else if (brushed) {
        stroke(offset, beat === 0 ? 'sweep' : back ? 'brush' : 'brush-ride', beat === 0 ? .48 : .39 + variation, 1.05, .006);
        if (beat === 0) stroke(offset, 'kick', .27, .49);
        if (back) stroke(offset, 'foot', .28 + variation, .41, .013);
        if (i % 4 === 3 && back) stroke(offset + step / 2, 'brush', .28, .42, .015);
      } else {
        const blues = groove === 'shuffle' || groove === 'straight-blues';
        const modern = groove === 'modern';
        stroke(offset, modern ? 'ride' : 'hat', (back ? .47 : .57) + variation, modern ? 1.15 : .33, .004);
        if (!modern || (i + beat) % 2 === 0) stroke(offset + step / 2, 'hat', .35 + variation, .23, .008);
        if (compound) stroke(offset + step * 2 / 3, 'hat', .4 + variation, .23, .01, false);
        if (beat === 0 || beat === 2 && (blues || i % 3 !== 2)) stroke(offset, 'kick', .61 + variation, .48);
        if (i % 3 === 1 && beat === 2) stroke(offset + step / 2, 'kick', .48, .47, .004);
        if (back) stroke(offset, blues || groove === 'soul' || groove === 'festive' ? 'snare' : 'rim', .55 + variation, .47, .012);
        if (i % 4 === 3 && back && offset + step >= bar.length) stroke(offset + step / 2, 'tom', .48 + variation, .5, .01);
      }
    }
  }
}

export function bandInstruments(groove        )               {
  if (groove === 'brush' || groove === 'christmas') return ['guitar', 'upright', 'drums', 'piano'];
  if (groove === 'piano-ballad' || groove === 'modern') return ['piano', 'upright', 'drums'];
  if (groove === 'guitar-pop' || groove === 'straight-blues' || groove === 'shuffle') return ['guitar', 'bass', 'drums'];
  if (groove === 'soul' || groove === 'festive') return ['guitar', 'piano', 'bass', 'drums'];
  return ['guitar', 'upright', 'drums'];
}

function bassPattern(events         , groove        , current            , next            , bass                    ,
  length        , preferredRoot        , nextPitch        ) {
  const { chord, start, barIndex } = current;
  const root = preferredRoot;
  const nextRoot = nextPitch;
  const fifth = nearestPitch(chord.pc + chordDegree(chord, 5, 7), root + 4);
  const third = nearestPitch(chord.pc + chordDegree(chord, 3, 5), root + 3);
  const fourth = nearestPitch(chord.pc + chordDegree(chord, 7, 9), root + 4);
  const approach = nextRoot + (nextRoot < (barIndex % 2 ? third : fifth) ? 1 : -1);
  const add = (offset        , delta        , midi        , energy        , muted = false) => {
    if (offset >= length) return;
    pitched(events, bass, start + offset, Math.min(delta, length - offset), midi, energy,
      offset === 0 ? 0 : .006 + (barIndex % 3) * .003, muted);
  };
  if (groove === 'swing' || groove === 'christmas') {
    const bridge = Math.abs(fifth - nextRoot) <= Math.abs(fourth - nextRoot) ? fifth : fourth;
    const pattern = [root, barIndex % 3 ? third : fifth, bridge];
    for (let index = 0; index < length; index++) {
      const last = index > 0 && index + 1 >= length;
      const accent = [.68, .55, .62, .51][index % 4];
      add(index, last ? (barIndex % 4 === 3 ? .77 : .83) : .87 + ((barIndex + index * 2) % 3) * .035,
        last ? approach : pattern[index % 3], accent + ((index + barIndex) % 3 - 1) * .024);
    }
    if (length >= 4 && barIndex % 8 === 5 && next.chord.pc !== chord.pc) add(3.5, .20, approach, .29, true);
  } else if (groove === 'bossa') {
    add(0, Math.min(1.34, length), root, .65);
    if (length >= 1.75) add(1.5, .47, length <= 2 ? approach : fifth, .48);
    if (length > 2) add(2, 1.26, fifth, .60);
    if (length >= 3.75) add(3.5, .46, approach, .52);
  } else if (groove === 'brush' || groove === 'piano-ballad') {
    add(0, Math.min(length, 1.83), root, .56);
    if (length >= 3) add(length - 1.4, .98, fifth, .48);
  } else if (groove === 'shuffle' || groove === 'straight-blues') {
    for (let index = 0; index < length; index++) {
      add(index, groove === 'shuffle' ? .61 : .79, [root, fifth, third, approach][index % 4], index === 0 ? .64 : .55);
      if (groove === 'shuffle' && index % 2 === 0) add(index + .5, .23, root, .39, true);
    }
  } else {
    add(0, groove === 'modern' ? 1.24 : .93, root, .66);
    if (length >= 2) add(1.5, .39, groove === 'soul' ? root : fifth, .51);
    if (length >= 3) add(2, 1.03, fifth, .56);
    if (length >= 4) add(3.5, .37, approach, .52, groove === 'soul');
  }
}

export function buildBand(timeline          , groove        , lead         = []) {
  const events          = [];
  drumPattern(timeline, groove, events, lead);
  const musicians = bandInstruments(groove);
  const bass = musicians.includes('upright') ? 'upright' : 'bass';
  let guitarShape           = [];
  let keysShape           = [];
  let bassCenter = bass === 'upright' ? 42 : 40;
  const roots = timeline.events.map(event => {
    const pc = event.chord.bassPc ?? event.chord.pc;
    const nearest = nearestPitch(pc, bassCenter);
    const pitch = nearest < 35 ? nearest + 12 : nearest > 48 ? nearest - 12 : nearest;
    bassCenter = pitch;
    return pitch;
  });
  for (const [i, change] of timeline.events.entries()) {
    const { chord, start, barIndex, slot } = change;
    const duration = change.end - start;
    const nextIndex = (i + 1) % timeline.events.length;
    const next = timeline.events[nextIndex];
    bassPattern(events, groove, change, next, bass, duration, roots[i], roots[nextIndex]);

    if (musicians.includes('guitar')) {
      guitarShape = voicing(chord, 'guitar', guitarShape);
      const guide = chord.tones.find(tone => tone.degree === 3 || tone.degree === 2 || tone.degree === 4)?.semitones ?? 0;
      const support = chordDegree(chord, 7, chordDegree(chord, 6, 0));
      const shell = guitarShape.filter(midi => [guide, support].some(tone => mod(midi - chord.pc - tone, 12) === 0));
      const shape = shell.length === 2 ? shell : guitarShape.slice(0, 2);
      const grip = stringGrip(shape);
      const swung = groove === 'swing' || groove === 'christmas';
      const small = groove === 'brush';
      const comp                               = [
        [[0, .82, .53], [2.5, .52, .42]],
        [[.5, .66, .46], [3, .46, .42]],
        [[1, .77, .48], [2.5, .32, .38]],
        [[0, .64, .48], [1.5, .41, .42], [3.5, .31, .37]],
      ];
      const bossa                               = [
        [[0, .43, .49], [1, .31, .40], [1.5, .42, .48], [2.5, .44, .44], [3.5, .38, .48]],
        [[.5, .42, .50], [1.5, .35, .44], [2, .41, .47], [3, .32, .40], [3.5, .40, .46]],
      ];
      const spots                             = groove === 'bossa'
        ? duration <= 2 ? [[0, .42, .46], [1.5, .39, .42]] : bossa[barIndex % 2]
        : duration <= 2 ? [[0, .66, .49]]
        : swung ? comp[barIndex % 4]
          : small ? [[0, 1.12, .38]] : [[0, .8, .51], [1.5, .41, .42], [2.5, .57, .47], [3.5, .35, .39]];
      for (const [spot, length, velocity] of spots) {
        if (spot >= duration) continue;
        const up = spot > 0 && Math.abs(spot % 1) > .001;
        const members = shape.map((midi, n) => ({ midi, fingering: grip[n] }));
        if (up) members.reverse();
        members.forEach(({ midi, fingering }, n) => pitched(events, 'guitar', start + spot,
          Math.min(length * (1 - n * .075), duration - spot), midi, velocity - n * .035,
          n * (up ? .007 : .011) + (spot ? .018 : .009), length < .42, true, fingering));
      }
    }
    if (musicians.includes('piano')) {
      keysShape = voicing(chord, 'piano', keysShape);
      const rolling = groove === 'piano-ballad';
      const light = groove === 'christmas' || groove === 'festive';
      const first = duration > 2 && light && slot === 0 ? 1 : 0;
      keysShape.forEach((midi, n) => {
        const offset = first + (rolling ? n * Math.min(.5, duration / 4) : 0);
        pitched(events, 'piano', start + offset, Math.min(duration - offset, rolling ? 2.4 : 1.25),
          midi, (light ? .36 : .49) + n * .035, .006 * n);
      });
      if (duration >= 3 && (rolling || barIndex % 2 === 1)) {
        pitched(events, 'piano', start + 2.5, Math.min(.53, duration - 2.5), keysShape.at(-1)  + (rolling ? 12 : 0), .4);
      }
    }
  }
  return events;
}

export function lessonEvents(notes        , instrument            , bank         )          {
  return notes.map(note => ({ ...note, instrument, role: 'lesson', bank }));
}

export function progressionEvents(current            , after            , destination        )          {
  return [current, after].flatMap((change, i) => voicing(change.chord, 'guitar').map((midi, order) => ({
    at: i === 0 ? current.start : destination, length: i === 0 ? Math.min(change.end - change.start, 1.52) : 1.4,
    midi, velocity: .68 - order * .04, instrument: 'guitar', role: 'lesson', feel: order * .018,
  })));
}

export function clickEvents(timeline          , accent = true)          {
  return timeline.bars.flatMap(bar => {
    const count = Math.ceil(bar.length * bar.meter[1] / 4);
    return Array.from({ length: count }, (_, i)        => ({
      role: 'click', instrument: 'click', midi: i === 0 && accent ? 96 : 88,
      at: bar.start + i * 4 / bar.meter[1], length: .05, velocity: .65,
    }));
  });
}

export function repeatToSpan(events         , total        , span      ) {
  const first = Math.floor(span.start / total);
  const last = Math.ceil(span.end / total);
  const shifted          = [];
  for (let cycle = first; cycle < last; cycle++) {
    for (const event of events) {
      const at = event.at + cycle * total;
      if (at >= span.start - .00001 && at < span.end - .00001) shifted.push({ ...event, at });
    }
  }
  return shifted;
}
