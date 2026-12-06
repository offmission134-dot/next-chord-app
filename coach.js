import { buildBand, clickEvents, lessonEvents, repeatToSpan, swingFeel } from './backing.js';
                                                 
import { locationAt, mod, nearestPitch, toneName } from './music.js';
                                                
import { withFingering } from './phrases.js';
                                         
import { chooseBanks } from './studio.js';
                                                

                                          
                                                     
                                
                    
                
 

const isSwing = (groove        ) => ['swing', 'brush', 'christmas', 'shuffle'].includes(groove);
const compound = (meter                  ) => meter[1] >= 8 && meter[0] > 3 && meter[0] % 3 === 0;
const guides = (chord       ) => {
  const characteristic = chord.tones.filter(tone => tone.degree === 3 || tone.degree === 7);
  return characteristic.length ? characteristic : chord.tones.slice(0, 1);
};

function pairFor(studio        ) {
  const { current, after } = studio.lesson.context;
  const low = studio.practice.instrument === 'bass' || studio.practice.instrument === 'upright';
  const center = low ? 43 : 65;
  const pairs = guides(current.chord).flatMap(from => {
    const fromMidi = nearestPitch(current.chord.pc + from.semitones, center);
    return guides(after.chord).map(to => {
      const toMidi = nearestPitch(after.chord.pc + to.semitones, fromMidi);
      const shift = toMidi - fromMidi;
      const cost = Math.abs(shift) + (shift === 0 ? 1.25 : 0) +
        (to.degree === 3 ? 0 : .65) + (shift < 0 ? 0 : .15);
      return { from, fromMidi, to, toMidi, cost };
    });
  });
  return pairs.reduce((best, choice) => choice.cost < best.cost ? choice : best);
}

function pulseLabel(studio        , time        ) {
  const { timeline } = studio;
  const position = mod(time, timeline.total);
  const bar = timeline.bars[locationAt(timeline, time).barIndex];
  const count = (position - bar.start) * bar.meter[1] / 4;
  const beat = Math.floor(count + .00001) + 1;
  const fraction = count - (beat - 1);
  if (Math.abs(fraction) < .00001) return String(beat);
  if (Math.abs(fraction - .5) < .00001) return beat + ' e';
  return beat + ' +';
}

export function coachIdea(studio        , settings               ) {
  const { current, after, destination } = studio.lesson.context;
  const { instrument } = studio.practice;
  const drums = instrument === 'drums';
  const pair = pairFor(studio);
  const bpm = settings.slow ? Math.min(studio.practice.bpm, Math.max(50, Math.round(studio.practice.bpm * .65))) : studio.practice.bpm;
  const chartGroove = studio.practice.groove;
  const groove = chartGroove === 'bossa' || isSwing(chartGroove) ? chartGroove : 'swing';
  const compoundBeat = compound(studio.timeline.bars[current.barIndex].meter) ||
    compound(studio.timeline.bars[after.barIndex].meter);
  const size = destination - current.start;
  const last = Math.min(1, size);
  const arrival = Math.min(2, after.end - after.start);
  const early = settings.style === 'blues' ? Math.min(size, 2 * last) : last;
  const first = destination - early;
  const second = first + last / 2;
  const from = drums ? 'Tarola' : toneName(current.chord, pair.from);
  const to = drums ? 'Ride' : toneName(after.chord, pair.to);
  const shown = [
    { time: first, label: from, arrival: false },
    { time: second, label: from, arrival: false },
    { time: destination, label: to, arrival: true },
  ].map(hit => ({ ...hit, pulse: pulseLabel(studio, hit.time) }));
  const notes         = [
    { at: first, midi: pair.fromMidi, length: last * .29, velocity: .69, drum: drums ? 'snare' : undefined },
    { at: second, midi: pair.fromMidi, length: last * .26, velocity: .55, drum: drums ? 'snare' : undefined },
    { at: destination, midi: pair.toMidi, length: arrival * .78, velocity: .78, land: true, drum: drums ? 'ride' : undefined },
  ];
  const fingered = instrument === 'guitar' || instrument === 'bass' || instrument === 'upright'
    ? withFingering(notes, instrument === 'guitar' ? 'guitar' : 'bass')
    : notes;
  return {
    from, to, drums, bpm, groove, compoundBeat, shown, notes: fingered,
    start: current.start, end: destination + arrival,
    fromDegree: pair.from.degree, toDegree: pair.to.degree,
  };
}

export function coachPlan(studio        , data      , settings               , mode           )               {
  const { timeline, practice } = studio;
  const { start, end, notes, groove, bpm } = coachIdea(studio, settings);
  const span = { start, end };
  const lead = mode === 'coach-model' && practice.instrument !== 'drums' ? notes : [];
  const events = repeatToSpan(buildBand(timeline, groove, lead), timeline.total, span);
  if (mode === 'coach-model') events.push(...lessonEvents(notes, practice.instrument));
  if (practice.metronome) events.push(...repeatToSpan(clickEvents(timeline), timeline.total, span));
  return { ...span, timeline, events: chooseBanks(events, groove, data), groove, bpm,
    swing: swingFeel(groove, bpm, data.swing), repeat: true, modelOnce: mode === 'coach-model' };
}
