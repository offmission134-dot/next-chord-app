import { clamp, mod } from './music.js';
import { eventBeat, swingPasses, timedBeat } from './backing.js';
                                                                        
                                         

                       
             
                
                    
                 
                  
                 
                  
                      
                
                
 
                         
             
               
               
                 
                
               
                
                  
                   
                  
                
              
             
                                                  
                
                
                
 
                                                                               
                                                                           
                                                                                     
                                                                                                          
                              
             
                
                    
               
                    
                    
                    
               
                 
 

const roles            = ['guitar', 'upright', 'drums', 'piano', 'bass', 'lesson', 'click'];
export const initialMix = ()      => ({
  guitar: { volume: .57, muted: false, solo: false }, upright: { volume: .82, muted: false, solo: false },
  drums: { volume: .66, muted: false, solo: false, room: .44 }, piano: { volume: .63, muted: false, solo: false },
  bass: { volume: .74, muted: false, solo: false }, lesson: { volume: .9, muted: false, solo: false },
  click: { volume: .52, muted: false, solo: false },
});
const brushDrums = new Set      (['brush', 'sweep', 'brush-ride', 'foot']);
const bufferLimit = 88 * 1024 * 1024;
const masterStrength                        = { guitar: .37, upright: .56, drums: .53, piano: .41, bass: .49, click: .29 };
const leadStrength                        = { guitar: .97, upright: .75, drums: .61, piano: .61, bass: .71, click: .29 };
const jazzDrumLevel                                = {
  ride: 2.55, foot: 2.25, hat: 2.05, kick: 1.28, snare: 1.52, rim: 1.48, tom: 1.27,
};
export const guitarBank = 'hofner';

function bankFor(event       ) {
  if (event.instrument === 'guitar') return guitarBank;
  if (event.bank) return event.bank;
  if (event.instrument === 'upright') return 'sneaky';
  if (event.instrument === 'piano') return 'kw';
  if (event.instrument === 'bass') return 'yr';
  if (event.instrument === 'drums') return event.drum && brushDrums.has(event.drum) ? 'swirly' : 'muldjord';
  return '';
}

function practiceRoom(context                  ) {
  const impulse = context.createBuffer(2, Math.ceil(context.sampleRate * .207), context.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    let seed = 3921 + channel * 86;
    let decay = 0;
    for (let i = Math.floor(context.sampleRate * .009); i < data.length; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      decay = .63 * decay + .37 * (2 * seed / 0x100000000 - 1);
      data[i] = decay * Math.exp(-i / context.sampleRate * 24) * .05;
    }
    data[Math.floor(context.sampleRate * (.012 + channel * .004))] += .22;
    data[Math.floor(context.sampleRate * (.031 - channel * .005))] += .14;
    data[Math.floor(context.sampleRate * (.049 + channel * .008))] -= .082;
  }
  const room = context.createConvolver();
  room.normalize = false;
  room.buffer = impulse;
  return room;
}

function mixGraph(context                  ) {
  const master = context.createGain();
  master.gain.value = .92;
  const limiter = context.createDynamicsCompressor();
  limiter.threshold.value = -11;
  limiter.knee.value = 10;
  limiter.ratio.value = 3;
  limiter.attack.value = .006;
  limiter.release.value = .12;
  master.connect(limiter);
  limiter.connect(context.destination);
  const room = practiceRoom(context);
  const drumSpace = context.createGain();
  drumSpace.connect(room);
  const wet = context.createGain();
  wet.gain.value = .36;
  room.connect(wet);
  wet.connect(master);
  const pans                                   = { guitar: .23, piano: -.22, upright: -.06, bass: -.04, lesson: -.03 };
  const sends                                   = { piano: .4, upright: .09, bass: .06 };
  const inputs = new Map(roles.map(role => {
    const node = context.createGain();
    const pan = pans[role];
    if (pan !== undefined && typeof context.createStereoPanner === 'function') {
      const direction = context.createStereoPanner();
      direction.pan.value = pan;
      node.connect(direction);
      direction.connect(master);
    } else node.connect(master);
    if (role === 'drums') node.connect(drumSpace);
    const send = sends[role];
    if (send) {
      const space = context.createGain();
      space.gain.value = send;
      node.connect(space);
      space.connect(room);
    }
    return [role, node];
  }));
  const guitarInputs = new Map((['guitar', 'lesson']         ).map(role => {
    const body = context.createBiquadFilter();
    body.type = 'peaking';
    body.frequency.value = 980;
    body.Q.value = .82;
    body.gain.value = -4.5;
    const tone = context.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 3300;
    tone.Q.value = .6;
    body.connect(tone);
    tone.connect(inputs.get(role) );
    return [role, body];
  }));
  const apply = (values     , instant = false, active                       ) => {
    const space = values.drums.room * .60;
    if (instant) drumSpace.gain.setValueAtTime(space, context.currentTime);
    else {
      drumSpace.gain.cancelScheduledValues(context.currentTime);
      drumSpace.gain.setTargetAtTime(space, context.currentTime, .02);
    }
    const soloed = roles.some(role => role !== 'click' && values[role].solo && (!active || active.has(role)));
    for (const role of roles) {
      const { volume, muted, solo } = values[role];
      const target = muted || (soloed && !solo && role !== 'click') ? 0 : volume;
      const value = inputs.get(role) .gain;
      if (instant) value.setValueAtTime(target, context.currentTime);
      else {
        value.cancelScheduledValues(context.currentTime);
        value.setTargetAtTime(target, context.currentTime, .012);
      }
    }
  };
  return { inputs, guitarInputs, apply };
}
                                         
                                                               

function asWav(buffer             ) {
  const channels = buffer.numberOfChannels;
  const samples = buffer.length * channels;
  const bytes = new ArrayBuffer(44 + samples * 2);
  const view = new DataView(bytes);
  const text = (offset        , tag        ) => Array.from(tag).forEach((character, i) => view.setUint8(offset + i, character.charCodeAt(0)));
  text(0, 'RIFF'); view.setUint32(4, bytes.byteLength - 8, true);
  text(8, 'WAVE'); text(12, 'fmt '); view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); view.setUint16(22, channels, true);
  view.setUint32(24, buffer.sampleRate, true); view.setUint32(28, buffer.sampleRate * channels * 2, true);
  view.setUint16(32, channels * 2, true); view.setUint16(34, 16, true);
  text(36, 'data'); view.setUint32(40, samples * 2, true);
  const data = Array.from({ length: channels }, (_, i) => buffer.getChannelData(i));
  for (let frame = 0; frame < buffer.length; frame++) {
    for (let channel = 0; channel < channels; channel++) {
      view.setInt16(44 + 2 * (frame * channels + channel), Math.round(clamp(data[channel][frame], -1, 1) * 32767), true);
    }
  }
  return new Blob([bytes], { type: 'audio/wav' });
}

export class SampleEngine {
  context               ;
  manifest           ;
  mix = initialMix();
  trace                = [];
  metrics = { manifestBytes: 0, fetchedBytes: 0, decodedBytes: 0, prepMs: 0, loadMs: 0, preparations: 0, late: 0, maxLateMs: 0 };
          graph        ;
          metadata                    ;
          cache = new Map                                                              ();
          pending = new Map                       ();
          clock = 0;
          clicks = new WeakMap                                            ();
          playing = new Set       ();
          active                       ;
  report                               = () => {};

  async readManifest() {
    if (!this.metadata) {
      this.metadata = fetch(new URL('./audio/manifest-v5.json', document.baseURI)).then(async response => {
        if (!response.ok) throw new Error(`Manifesto de áudio indisponível (HTTP ${response.status}).`);
        const source = await response.text();
        const manifest = JSON.parse(source)            ;
        if (!Array.isArray(manifest.samples) || !Array.isArray(manifest.banks)) throw new Error('Manifesto de áudio inválido.');
        this.metrics.manifestBytes = new TextEncoder().encode(source).length;
        this.manifest = manifest;
        return manifest;
      }).catch(error => {
        this.metadata = undefined;
        throw error;
      });
    }
    return this.metadata;
  }

  activate() {
    if (!this.context) {
      const scope = window                                                         ;
      const Context = window.AudioContext ?? scope.webkitAudioContext;
      if (!Context) throw new Error('O browser não disponibiliza Web Audio.');
      this.context = new Context({ latencyHint: 'interactive' });
      this.graph = mixGraph(this.context);
      this.graph.apply(this.mix, true, this.active);
      this.context.addEventListener('statechange', () => {
        const state = this.context?.state          ;
        if (state === 'interrupted' || state === 'suspended') {
          this.report({ state: 'interrupted', text: 'Áudio em pausa. Carrega em reproduzir para retomar.' });
        } else if (state === 'running') {
          this.report({ state: 'ready', text: 'Áudio pronto' });
        }
      });
    }
    const context = this.context;
    return context.state === 'running' ? Promise.resolve(context) : context.resume().then(() => context);
  }

          load(sample        , context              , title        ) {
    const cached = this.cache.get(sample.id);
    if (cached) {
      cached.order = ++this.clock;
      return Promise.resolve();
    }
    const existing = this.pending.get(sample.id);
    if (existing) return existing;
    const promise = (async () => {
      try {
        const response = await fetch(new URL(`./audio/${sample.path}`, document.baseURI), { signal: AbortSignal.timeout?.(16000) });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const bytes = await response.arrayBuffer();
        this.metrics.fetchedBytes += bytes.byteLength;
        const buffer = await context.decodeAudioData(bytes);
        const size = buffer.length * buffer.numberOfChannels * 4;
        this.cache.set(sample.id, { buffer, size, order: ++this.clock });
        this.metrics.decodedBytes += size;
      } catch (error) {
        throw new Error(`${title}: falhou a gravação ${sample.id} (${(error         ).message}).`);
      } finally {
        this.pending.delete(sample.id);
      }
    })();
    this.pending.set(sample.id, promise);
    return promise;
  }

  samplesFor(event       ) {
    if (event.instrument === 'click') return [];
    const bank = bankFor(event);
    const pool = (this.manifest?.samples ?? []).filter(sample => sample.bank === bank && (!event.drum || sample.drum === event.drum));
    const desired = event.articulation === 'ghost' || event.articulation === 'muted' ? event.articulation : 'sustain';
    const articulated = pool.filter(sample => sample.type === desired);
    return articulated.length ? articulated : pool.filter(sample => sample.type === 'sustain');
  }

          prune(preserve             ) {
    const old = [...this.cache.entries()].sort((a, b) => a[1].order - b[1].order);
    for (const [id, entry] of old) {
      if (this.metrics.decodedBytes <= bufferLimit) break;
      if (preserve.has(id)) continue;
      this.cache.delete(id);
      this.metrics.decodedBytes -= entry.size;
    }
  }

  async prepare(events         , notify = true) {
    const started = performance.now();
    const activation = this.activate();
    const [context, manifest] = await Promise.all([activation, this.readManifest()]);
    const requests = new Map                ();
    for (const event of events) {
      if (event.instrument === 'click') continue;
      const bank = bankFor(event);
      const title = manifest.banks.find(entry => entry.id === bank)?.title ?? bank;
      const pool = this.samplesFor(event);
      if (!pool.length) throw new Error(`Banco indisponível: ${title}${event.drum ? ' · ' + event.drum : ''}.`);
      for (let alternate = 0; alternate < this.takeCount(event); alternate++) {
        const selected = this.choose(event, pool, alternate);
        requests.set(selected.id, selected);
      }
      const release = this.releaseFor(event);
      if (release) requests.set(release.id, release);
    }
    if (notify && [...requests.values()].some(sample => !this.cache.has(sample.id))) {
      this.report({ state: 'loading', text: 'A carregar instrumentos…' });
    }
    this.prune(new Set(requests.keys()));
    const work = [...requests.values()];
    let task = 0;
    const fetchStart = performance.now();
    const jobs = Array.from({ length: Math.min(9, work.length) }, async () => {
      while (task < work.length) {
        const sample = work[task++];
        const title = manifest.banks.find(entry => entry.id === sample.bank)?.title ?? sample.bank;
        await this.load(sample, context, title);
      }
    });
    const results = await Promise.allSettled(jobs);
    const failure = results.find(result => result.status === 'rejected');
    if (failure?.status === 'rejected') throw failure.reason;
    this.prune(new Set(requests.keys()));
    this.metrics.loadMs = Math.round(performance.now() - fetchStart);
    this.metrics.prepMs = Math.round(performance.now() - started);
    this.metrics.preparations++;
    if (notify) this.report({ state: 'ready', text: 'Áudio pronto' });
    return context;
  }

          choose(event       , pool          , alternate        ) {
    const velocity = event.velocity * 127;
    const score = (sample        ) => {
      const midi = sample.midi ?? event.midi;
      const low = sample.low ?? midi - 2;
      const high = sample.high ?? midi + 2;
      const velDistance = Math.max(0, (sample.velLow ?? 0) - velocity, velocity - (sample.velHigh ?? 127));
      const str = event.fingering && sample.string !== undefined && sample.string !== event.fingering.string ? 4.5 : 0;
      return Math.abs(event.midi - midi) + Math.max(0, low - event.midi, event.midi - high) * 2 + velDistance * .036 + str;
    };
    const best = Math.min(...pool.map(score));
    const eligible = pool.filter(sample => score(sample) < best + .00001);
    return eligible[mod(alternate, Math.min(this.takeCount(event), eligible.length))];
  }

          takeCount(event       ) {
    return event.role === 'lesson' && event.instrument === 'guitar' ? 3 : 2;
  }

          releaseFor(event       ) {
    if (event.drum || event.instrument !== 'guitar' || event.length < .43
      || (event.role === 'guitar' && event.length < .64)
      || event.articulation === 'ghost' || event.articulation === 'muted' || event.articulation === 'legato') return;
    const pool = (this.manifest?.samples ?? []).filter(sample => sample.bank === bankFor(event) && sample.type === 'release');
    if (pool.length) return this.choose(event, pool, 0);
  }

          click(context                  , pitch        ) {
    const collection = this.clicks.get(context) ?? new Map                     ();
    this.clicks.set(context, collection);
    const existing = collection.get(pitch);
    if (existing) return existing;
    const duration = .039;
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
    const samples = buffer.getChannelData(0);
    const frequency = pitch === 96 ? 1490 : 930;
    samples.forEach((_, i) => {
      const t = i / context.sampleRate;
      samples[i] = Math.sin(t * frequency * Math.PI * 2) * Math.exp(-t * 128) * Math.min(1, t * 1700);
    });
    collection.set(pitch, buffer);
    return buffer;
  }

  setMix(mix     , active = this.active) {
    this.mix = mix;
    this.active = active;
    this.graph?.apply(mix, false, active);
  }

  stop() {
    const context = this.context;
    if (!context) return;
    this.playing.forEach(({ source, gain }) => {
      const now = context.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0, now, .003);
      try { source.stop(now + .014); } catch { source.disconnect(); }
    });
    this.playing.clear();
  }

          trigger(context                  , graph       , event       , when        , length        ,
    alternate        , heardBeat        , trace               , live         ) {
    const pool = this.samplesFor(event);
    const sample = pool.length ? this.choose(event, pool, alternate) : undefined;
    const cache = sample ? this.cache.get(sample.id) : undefined;
    const buffer = event.instrument === 'click' ? this.click(context, event.midi) : cache?.buffer;
    trace.push({
      id: sample?.id ?? (event.instrument === 'click' ? 'metronome' : 'missing'),
      role: event.role, instrument: event.instrument, bank: sample?.bank ?? bankFor(event),
      scheduled: when, chartBeat: event.at, heardBeat, midi: event.midi, ready: Boolean(buffer),
    });
    if (live && trace.length > 1800) trace.shift();
    if (!buffer) return;
    if (cache) cache.order = ++this.clock;
    const scale = event.role === 'lesson' ? leadStrength[event.instrument] : masterStrength[event.instrument];
    const level = sample?.bank === 'virtuosity' && event.drum ? jazzDrumLevel[event.drum] ?? 1 : 1;
    const energy = scale * Math.pow(event.velocity, 1.13) * level * (sample?.gain ?? 1);
    const muted = event.articulation === 'muted' || event.articulation === 'ghost';
    const play = (clip             , gainValue        , start        , gate        , tail        , pitch        ,
      offset = 0, dynamics = false) => {
      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = clip;
      source.playbackRate.value = Math.pow(2, pitch / 12);
      const guitar = event.instrument === 'guitar';
      const articulation = dynamics ? event.articulation : undefined;
      if (articulation === 'slide') {
        source.detune.setValueAtTime(-74, start);
        source.detune.linearRampToValueAtTime(0, start + Math.min(gate * .64, .074));
      } else if (articulation === 'bend') {
        source.detune.setValueAtTime(0, start);
        source.detune.linearRampToValueAtTime(34, start + Math.min(.13, gate * .6));
        source.detune.linearRampToValueAtTime(11, start + gate);
      } else if (articulation === 'vibrato' && gate > .21) {
        const delay = Math.min(.17, gate * .37);
        const duration = gate - delay + tail * .3;
        const contour = Float32Array.from({ length: 32 }, (_, i) => {
          const progress = i / 31;
          return 16 * Math.min(1, progress * 3.2) * Math.sin(progress * duration * 29);
        });
        source.detune.setValueCurveAtTime(contour, start + delay, duration);
      }
      const end = start + gate;
      gain.gain.setValueAtTime(0, start);
      const softAttack = guitar && (articulation === 'legato' || articulation === 'hammer');
      const attack = softAttack ? .012 : event.drum ? .0012 : .0025;
      gain.gain.linearRampToValueAtTime(gainValue, start + Math.min(gate * .34, attack));
      gain.gain.linearRampToValueAtTime(gainValue * (event.drum ? 1 : .9), end);
      gain.gain.linearRampToValueAtTime(gainValue * (event.drum ? .5 : .48), end + tail * .32);
      gain.gain.exponentialRampToValueAtTime(.00003, end + tail);
      source.connect(gain);
      const input = guitar ? graph.guitarInputs.get(event.role === 'lesson' ? 'lesson' : 'guitar') : graph.inputs.get(event.role);
      gain.connect(input );
      const sound = { source, gain };
      if (live) this.playing.add(sound);
      source.onended = () => {
        this.playing.delete(sound);
        source.disconnect();
        gain.disconnect();
      };
      source.start(start, offset);
      source.stop(end + tail + .012);
    };
    const gate = Math.max(.012, muted ? Math.min(length, sample?.type === 'muted' ? .15 : .096) : length);
    const tail = event.drum ? .28 : event.instrument === 'piano' ? .26 : event.instrument === 'click' || muted ? .04
      : event.instrument === 'guitar' ? (event.role === 'lesson' ? .082 : .052) : .17;
    const pitch = sample?.midi === undefined ? 0 : event.midi - sample.midi + (sample.tune ?? 0) / 100;
    play(buffer, energy, when, gate, tail, pitch, sample?.trim, true);
    const release = this.releaseFor(event);
    const recorded = release && this.cache.get(release.id)?.buffer;
    if (recorded && release) {
      const releaseTime = when + gate * .99;
      play(recorded, energy * .079 * (release.gain ?? 1), releaseTime, .093, .074, event.midi - (release.midi ?? event.midi), release.trim);
      trace.push({
        id: release.id, role: event.role, instrument: event.instrument, bank: release.bank,
        scheduled: releaseTime, chartBeat: event.at, heardBeat, midi: event.midi, ready: true,
      });
    }
  }

  live(event       , when        , length        , alternate        , heardBeat        ) {
    if (this.context && this.graph) this.trigger(this.context, this.graph, event, when, length, alternate, heardBeat, this.trace, true);
  }

  async render(plan              , mix     , channels            ) {
    const selected = plan.events.filter(event => playsInPass(event, 0) && (!channels || channels.includes(event.role)));
    await this.prepare(selected, false);
    const scope = window                                                                       ;
    const OfflineContext = window.OfflineAudioContext ?? scope.webkitOfflineAudioContext;
    if (!OfflineContext) throw new Error('O browser não consegue exportar áudio.');
    const secondsPerBeat = 60 / plan.bpm;
    const sampleRate = 44100;
    const pad = .12;
    const seconds = (plan.end - plan.start) * secondsPerBeat + .48 + pad;
    const context = new OfflineContext(2, Math.ceil(seconds * sampleRate), sampleRate);
    const graph = mixGraph(context);
    graph.apply(mix, true, new Set(selected.map(event => event.role)));
    const trace                = [];
    for (const { event, beat, alternate } of planCues(plan, selected)) {
      const length = eventLength(event, plan, beat);
      this.trigger(context, graph, event, (beat - plan.start) * secondsPerBeat + pad, length, alternate, beat, trace, false);
    }
    const buffer = await context.startRendering();
    return { blob: asWav(buffer), trace, seconds, sampleRate };
  }
}

const secondsAhead = .18;
const playsInPass = (event       , cycle        ) => event.swingPass === undefined || cycle % swingPasses === event.swingPass;
const alternateFor = (event       , i        ) => i + Math.floor(event.at * 2 + .00001) + event.midi;
const eventLength = (event       , plan              , at        ) => {
  const ending = timedBeat(event.at + event.length, plan, event.swing !== false) + (event.feel ?? 0);
  const tail = event.drum ? ending : Math.min(ending, plan.end);
  return Math.max(.018, tail - at) * 60 / plan.bpm;
};

                                                               
function planCues(plan              , events = plan.events)        {
  const cues = events.map((event, i) => ({ event, beat: eventBeat(event, plan), alternate: alternateFor(event, i) }))
    .filter(cue => cue.beat >= plan.start - .00001 && cue.beat < plan.end - .00001)
    .sort((a, b) => a.beat - b.beat);
  const guitarTakes = new Map                ();
  for (const cue of cues) {
    const { event } = cue;
    if (event.instrument !== 'guitar') continue;
    const key = `${event.role}:${event.midi}`;
    cue.alternate = guitarTakes.get(key) ?? event.midi;
    guitarTakes.set(key, cue.alternate + 1);
  }
  return cues;
}

                                                                                        

export class Transport {
          interval         ;
          revision = 0;
          running = false;
          pending = false;
          count = 0;
          beat = 0;
          cycle = 0;
          anchorBeat = 0;
          anchorTime = 0;
          cues        = [];
          nextCue = 0;
          nextCycle = 0;
          scheduleHorizon = -Infinity;
          updateRevision = 0;
          plan               ;
  change             = () => {};
  finish                         = () => {};
           engine              ;
  constructor(engine              ) { this.engine = engine; }

  get isRunning() { return this.running; }
  get isPending() { return this.pending; }

  sample()         {
    const time = this.engine.context?.currentTime;
    const plan = this.plan;
    if (!this.running || !plan || time === undefined) return { beat: this.beat, playing: false, count: 0, cycle: this.cycle };
    if (time < this.anchorTime) {
      const pulses = Math.ceil((this.anchorTime - time - .0001) * plan.bpm / 60);
      return { beat: this.anchorBeat, playing: true, count: Math.min(this.count, pulses), cycle: 0 };
    }
    const raw = this.anchorBeat + (time - this.anchorTime) * plan.bpm / 60;
    const size = plan.end - plan.start;
    if (plan.repeat && raw >= plan.end) {
      return { beat: plan.start + mod(raw - plan.start, size), playing: true, count: 0, cycle: Math.floor((raw - plan.start) / size) };
    }
    return { beat: Math.min(plan.end, raw), playing: true, count: 0, cycle: 0 };
  }

  pause() {
    const { beat, cycle } = this.sample();
    this.beat = beat;
    this.cycle = cycle;
    this.running = false;
    this.pending = false;
    this.revision++;
    if (this.interval !== undefined) window.clearInterval(this.interval);
    this.interval = undefined;
    this.engine.stop();
    this.change();
    return beat;
  }

  move(beat        ) {
    this.beat = beat;
    this.cycle = 0;
    this.change();
  }

  async play(plan              , start        , count        ) {
    this.pause();
    const revision = this.revision;
    this.pending = true;
    this.change();
    try {
      const context = await this.engine.prepare(plan.events);
      if (revision !== this.revision) return;
      const step = 60 / plan.bpm;
      const begin = context.currentTime + .061;
      this.anchorBeat = start < plan.start || start >= plan.end - .001 ? plan.start : start;
      this.anchorTime = begin + step * count;
      this.beat = this.anchorBeat;
      this.count = count;
      this.cycle = 0;
      this.plan = plan;
      this.cues = planCues(plan);
      this.nextCycle = 0;
      this.scheduleHorizon = -Infinity;
      this.nextCue = this.cues.findIndex(cue => cue.beat >= this.anchorBeat - .00001);
      if (this.nextCue < 0) this.nextCue = this.cues.length;
      for (let i = 0; i < count; i++) {
        this.engine.live({ role: 'click', instrument: 'click', midi: i === 0 ? 96 : 88, at: start - count + i, length: .05, velocity: .72 },
          begin + i * step, .05, i, start - count + i);
      }
      this.pending = false;
      this.running = true;
      this.tick();
      this.interval = window.setInterval(() => this.tick(), 25);
      this.change();
    } catch (error) {
      if (revision !== this.revision) return;
      this.pending = false;
      this.engine.report({ state: 'error', text: (error         ).message });
      this.change();
    }
  }

  canReplaceLesson(plan              ) {
    const active = this.plan;
    return this.running && this.engine.context?.state === 'running' && active
      && active.start === plan.start && active.end === plan.end && active.repeat === plan.repeat
      && active.bpm === plan.bpm && active.swing === plan.swing && active.groove === plan.groove;
  }

  async replaceLesson(plan              ) {
    const revision = this.revision;
    const update = ++this.updateRevision;
    try {
      await this.engine.prepare(plan.events, false);
      if (revision !== this.revision || update !== this.updateRevision || !this.canReplaceLesson(plan)) return false;
      const step = 60 / plan.bpm;
      const at = this.anchorBeat + (this.scheduleHorizon - this.anchorTime) / step;
      const size = plan.end - plan.start;
      this.plan = plan;
      this.cues = planCues(plan);
      this.nextCycle = plan.repeat ? Math.max(0, Math.floor((at - plan.start) / size)) : 0;
      const start = this.nextCycle === 0 ? this.anchorBeat : plan.start;
      const booked = at - this.nextCycle * size;
      this.nextCue = this.cues.findIndex(cue => cue.beat >= start && cue.beat > booked + .000001);
      if (this.nextCue < 0) this.nextCue = this.cues.length;
      this.engine.setMix(this.engine.mix, new Set([...plan.events.map(event => event.role), ...(this.count ? ['click'         ] : [])]));
      this.tick();
      return true;
    } catch (error) {
      if (revision === this.revision && update === this.updateRevision) this.engine.report({ state: 'error', text: (error         ).message });
      return false;
    }
  }

          tick() {
    const now = this.engine.context?.currentTime;
    const plan = this.plan;
    if (!this.running || !plan || now === undefined || this.engine.context?.state !== 'running') return;
    const step = 60 / plan.bpm;
    const size = plan.end - plan.start;
    const timeAt = (beat        ) => this.anchorTime + (beat - this.anchorBeat + this.nextCycle * size) * step;
    if (!plan.repeat && now >= timeAt(plan.end) + .13) {
      this.pause();
      this.beat = plan.end;
      this.finish(plan.end);
      return;
    }
    const cyclesBehind = Math.floor((now - timeAt(plan.start)) / (step * size));
    if (plan.repeat && cyclesBehind > 1) {
      this.nextCycle += cyclesBehind - 1;
      this.nextCue = 0;
    }
    this.scheduleHorizon = now + secondsAhead;
    while (this.cues.length) {
      if (this.nextCue >= this.cues.length) {
        if (!plan.repeat) break;
        this.nextCue = 0;
        this.nextCycle++;
      }
      const cue = this.cues[this.nextCue];
      const time = timeAt(cue.beat);
      if (time > this.scheduleHorizon) break;
      this.nextCue++;
      if (!playsInPass(cue.event, this.nextCycle)) continue;
      const late = now - time;
      if (late > .005) {
        this.engine.metrics.late++;
        this.engine.metrics.maxLateMs = Math.max(this.engine.metrics.maxLateMs, Math.round(late * 1000));
      }
      if (late < .085 && !(plan.modelOnce && this.nextCycle > 0 && cue.event.role === 'lesson')) {
        this.engine.live(cue.event, Math.max(time, now + .001), eventLength(cue.event, plan, cue.beat),
          cue.alternate + this.nextCycle, cue.beat);
      }
    }
  }
}
