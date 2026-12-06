                                                          
                                                                          
                                                                                                                                                              
                                                                 
                                                                           
                                                                                       

                                                        
                                                                                                  
                        
             
                
                      
                     
              
                 
              
               
              
                                      
                  
                     
 

                            
             
                
                 
                     
                 
                  
 

                                                                                               
                                                           
                        
                 
               
             
                 
                
                  
                  
                
 
                                          
             
               
                
              
                   
               
 
                           
                                    
                       
                
 

const letters = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const naturalPitches = [0, 2, 4, 5, 7, 9, 11];
const sharps = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const flats = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
export const keys = ['C', 'D♭', 'C♯', 'D', 'E♭', 'D♯', 'E', 'F', 'G♭', 'F♯', 'G', 'A♭', 'G♯', 'A', 'B♭', 'A♯', 'B'];
export const categories             = ['Jazz', 'Blues', 'Modern Jazz', 'Pop', 'Natal'];
export const grooves                         = {
  swing: 'Jazz Swing', brush: 'Jazz Ballad', 'straight-blues': 'Blues Direto', shuffle: 'Blues Shuffle',
  modern: 'Modern Jazz', bossa: 'Bossa Nova', 'guitar-pop': 'Pop de Guitarra', 'piano-ballad': 'Balada de Piano',
  soul: 'Pop/Soul', christmas: 'Christmas Swing', festive: 'Festive Pop',
};
export const styles                        = {
  jazz: 'Jazz', bebop: 'Bebop', bluesy: 'Bluesy', modern: 'Modern Jazz',
  pop: 'Pop Melódico', ballad: 'Balada Pop', soul: 'Pop/Soul',
};
export const instruments                             = {
  guitar: 'Guitarra', piano: 'Piano', upright: 'Contrabaixo', bass: 'Baixo elétrico', drums: 'Bateria',
};
export const mod = (number        , period        ) => ((number % period) + period) % period;
export const clamp = (number        , min        , max        ) => Math.min(max, Math.max(min, number));
export const accidental = (text        ) => text.replace(/#/g, '♯').replace(/b/g, '♭');
export const keyPitch = (note        ) => {
  const letter = letters.indexOf(note.charAt(0).toUpperCase());
  if (letter < 0 || !/^[A-Ga-g][b♭#♯]{0,2}$/.test(note)) throw new Error(`Nota inválida: ${note}.`);
  const alter = [...note.slice(1)].reduce((acc, char) => acc + ('#♯'.includes(char) ? 1 : -1), 0);
  return mod(naturalPitches[letter] + alter, 12);
};
export const flatKey = (key        ) => key.includes('♭') || key.includes('b') || key === 'F';
export const pitchName = (pc        , key        ) => (flatKey(key) ? flats : sharps)[mod(pc, 12)];
export const midiName = (midi        , key        ) => `${pitchName(midi, key)}${Math.floor(midi / 12) - 1}`;
export const nearestPitch = (pc        , around        ) => around + mod(pc - around + 6, 12) - 6;

export function toneName(chord       , tone      ) {
  const letter = (letters.indexOf(chord.root[0]) + tone.degree - 1) % 7;
  const change = mod(chord.pc + tone.semitones - naturalPitches[letter] + 6, 12) - 6;
  return letters[letter] + (change >= 0 ? '♯'.repeat(change) : '♭'.repeat(-change));
}

export function parseChord(input        )        {
  const sixNine = /6\/9(?=\/|$)/.test(input);
  const normalized = input.replace(/6\/9(?=\/|$)/, '6add9');
  const match = normalized.match(/^([A-Ga-g][#♯b♭]{0,2})([^/]*)(?:\/([A-Ga-g][#♯b♭]{0,2}))?$/);
  if (!match) throw new Error(`Acorde inválido: “${input}”. Exemplo: Dm7, F♯7 ou C/E.`);
  const root = accidental(match[1][0].toUpperCase() + match[1].slice(1));
  const bass = match[3] && accidental(match[3][0].toUpperCase() + match[3].slice(1));
  const suffix = match[2].replace(/♯/g, '#').replace(/♭/g, 'b')
    .replace(/[−–]/g, '-').replace(/[Δ△]/g, 'maj').replace(/°/g, 'dim')
    .replace(/ø/g, 'half').replace(/^\+/, 'aug').replace(/^M/, 'maj')
    .replace(/\(([^()]*)\)/g, '$1').replace(/,/g, '');
  const quality = suffix.match(/^(minor|min|maj|m|dim|aug|half|sus[24]?|-)?/i)?.[0] ?? '';
  const lower = quality.toLowerCase();
  const rest = suffix.slice(quality.length).replace(/^M(?=\d)/, 'maj');
  if (!/^(?:(?:maj)?(?:13|11|9|7|6|5)|add(?:2|4|6|9|11|13)|sus[24]?|[b#](?:5|9|11|13)|alt)*$/i.test(rest)) {
    throw new Error(`Extensão não reconhecida em “${input}”. Experimenta maj7, m7♭5, sus4, 7♯9 ou add9.`);
  }
  const minor = ['m', 'min', 'minor', '-'].includes(lower);
  const isHalf = lower === 'half' || (minor && /b5/i.test(rest));
  const seventh = /^(?:maj)?(?:13|11|9|7)/i.test(rest);
  const majorSeventh = /maj(?:7|9|11|13)/i.test(suffix) || /^maj(?:7|9|11|13)/i.test(rest);
  const isSus = lower.startsWith('sus') || /sus/i.test(rest);
  const dim = lower === 'dim';
  const aug = lower === 'aug';
  const power = rest === '5' && !quality;
  let kind            = 'major';
  if (isHalf) kind = 'half-dim';
  else if (dim) kind = 'dim';
  else if (aug) kind = 'aug';
  else if (isSus) kind = 'sus';
  else if (minor) kind = 'minor';
  else if (power) kind = 'power';
  else if (seventh && !majorSeventh) kind = 'dominant';
  const tones         = [{ semitones: 0, degree: 1 }];
  const add = (semitones        , degree        ) => tones.push({ semitones, degree });
  if (isSus) add(/sus2/i.test(suffix) ? 2 : 5, /sus2/i.test(suffix) ? 2 : 4);
  else if (!power) add(minor || dim || isHalf ? 3 : 4, 3);
  add(dim || isHalf || /b5/i.test(rest) ? 6 : aug || /#5/i.test(rest) ? 8 : 7, 5);
  if (seventh || isHalf || /alt/i.test(rest)) add(dim ? 9 : majorSeventh ? 11 : 10, 7);
  if (/(?:^6|add6)/i.test(rest)) add(9, 6);
  if (/(?:9|11|13)/.test(rest)) {
    if (/b9/i.test(rest)) add(13, 9);
    if (/#9/i.test(rest)) add(15, 9);
    if (!/[b#]9/i.test(rest) && /(?:9|^(?:maj)?(?:11|13))/.test(rest)) add(14, 9);
    if (/11/.test(rest)) add(/#11/.test(rest) ? 18 : /b11/.test(rest) ? 16 : 17, 11);
    if (/13/.test(rest)) add(/b13/.test(rest) ? 20 : /#13/.test(rest) ? 22 : 21, 13);
  }
  if (/add2/i.test(rest)) add(2, 2);
  if (/add4/i.test(rest)) add(5, 4);
  if (/alt/i.test(rest)) { add(13, 9); add(20, 13); }
  const printed = (sixNine ? match[2].replace(/6add9$/, '6/9') : match[2]).replace(/([b#])(?=\d)/g, char => accidental(char));
  return {
    symbol: root + printed + (bass ? `/${bass}` : ''), root, pc: keyPitch(root), suffix: printed, bass,
    bassPc: bass ? keyPitch(bass) : undefined, kind, tones,
  };
}

export function parseChart(text        )        {
  if (text.length > 20000) throw new Error('A pauta excede o limite de 20 000 carateres.');
  const cleaned = text.split(/\r?\n/).map(line => line.replace(/\/\/.*$/, '')).join('\n');
  if (/[\[\]]/.test(cleaned.replace(/\[[^\[\]\n]*\]/g, ''))) throw new Error('Fecha os nomes de secção e as indicações de compasso entre colchetes.');
  const tokens = cleaned.match(/\[[^\]\n]*\]|\|:|:\|(?:x[2-4])?|\||[^\s|[\]]+/g) ?? [];
  const bars        = [];
  const repeats           = [];
  let meter        = [4, 4];
  let section = 'A';
  let pending           = [];

  const push = (bar                 ) => {
    if (bars.length >= 128) throw new Error('A pauta ultrapassa os 128 compassos.');
    bars.push({ ...bar, id: `b${bars.length + 1}` });
  };
  const finish = () => {
    if (pending.length === 0) return;
    try {
      const standard = meter[0] * 4 / meter[1];
      let length = standard;
      const marker = pending.findIndex(token => token.startsWith('{'));
      if (marker >= 0) {
        const value = pending.splice(marker, 1)[0].match(/^\{(\d+(?:\.\d+)?)\}$/)?.[1];
        length = value ? Number(value) : 0;
        if (length <= 0 || length > standard) throw new Error('A duração em chavetas tem de caber no compasso.');
      }
      if (pending[0] === '%' && pending.length === 1) {
        const previous = bars.at(-1);
        if (!previous || previous.length !== length) throw new Error('O sinal % precisa de um compasso anterior com a mesma duração.');
        push({ section, meter, length, chords: previous.chords.map(chord => ({ ...chord })) });
        return;
      }
      if (pending.length === 0 || pending.length > 12) throw new Error('Indica entre 1 e 12 acordes.');
      const chords = pending.map((token, i) => {
        const [name, explicit, extra] = token.split('@');
        const offset = explicit === undefined ? length * i / pending.length : Number(explicit);
        if (extra !== undefined || explicit === '' || !Number.isFinite(offset) || offset < 0 || offset >= length) {
          throw new Error(`Posição inválida em “${token}”. Usa um número de tempos contado a partir de 0.`);
        }
        return { symbol: parseChord(name).symbol, offset };
      });
      if (chords[0].offset !== 0 || chords.some((chord, i) => i > 0 && chord.offset <= chords[i - 1].offset)) {
        throw new Error('Os acordes devem começar em 0 e ter posições consecutivas em ordem crescente.');
      }
      push({ section, meter, length, chords });
    } catch (error) {
      throw new Error(`Compasso ${bars.length + 1}. ${(error         ).message}`);
    } finally {
      pending = [];
    }
  };

  for (const token of tokens) {
    if (token === '|') finish();
    else if (token === '|:') { finish(); repeats.push(bars.length); }
    else if (token.startsWith(':|')) {
      finish();
      const start = repeats.pop();
      if (start === undefined || start === bars.length) throw new Error('Abre uma repetição com |: e fecha-a com :|.');
      const copy = bars.slice(start);
      for (let count = 1; count < Number(token.slice(3) || 2); count++) {
        for (const bar of copy) push({ ...bar, chords: bar.chords.map(chord => ({ ...chord })) });
      }
    } else if (token.startsWith('[')) {
      finish();
      const label = token.slice(1, -1).trim();
      const signature = label.match(/^(\d{1,2})\/(2|4|8|16)$/);
      if (signature) {
        const numerator = Number(signature[1]);
        if (numerator < 1 || numerator > 16) throw new Error('A divisão do compasso precisa de 1 a 16 pulsações.');
        meter = [numerator, Number(signature[2])            ];
      } else {
        if (!label || label.length > 32 || /[/|]/.test(label)) throw new Error(`Secção ou compasso inválido: “${label}”.`);
        section = label;
      }
    } else pending.push(token);
  }
  finish();
  if (repeats.length) throw new Error('Falta fechar a repetição com :|.');
  if (bars.length === 0) throw new Error('Escreve pelo menos um compasso. Exemplo: | Cmaj7 | Dm7 G7 | Cmaj7 |.');
  return bars;
}

export function formatChart(bars       ) {
  const rows           = [];
  let meter = '4/4';
  let section = '';
  let row           = [];
  const flush = () => {
    if (row.length) rows.push(`| ${row.join(' | ')} |`);
    row = [];
  };
  for (const bar of bars) {
    if (bar.meter.join('/') !== meter) {
      flush();
      meter = bar.meter.join('/');
      rows.push(`[${meter}]`);
    }
    if (bar.section !== section) {
      flush();
      section = bar.section;
      rows.push(`[${section}]`);
    }
    const split = bar.chords.some((chord, i) => Math.abs(chord.offset - i * bar.length / bar.chords.length) > 0.0001);
    const chords = bar.chords.map((chord, i) => chord.symbol + (split && i > 0 ? `@${chord.offset}` : ''));
    if (bar.length !== bar.meter[0] * 4 / bar.meter[1]) chords.unshift(`{${bar.length}}`);
    row.push(chords.join(' '));
    if (row.length === 4) flush();
  }
  flush();
  return rows.join('\n');
}

export function buildTimeline(bars       )           {
  const result           = { bars: [], events: [], total: 0 };
  bars.forEach((bar, barIndex) => {
    const start = result.total;
    result.bars.push({ ...bar, start });
    bar.chords.forEach((slot, i) => result.events.push({
      ...slot, chord: parseChord(slot.symbol), barIndex, slot: i, id: `${bar.id}:${slot.offset}`,
      start: start + slot.offset, end: start + (bar.chords[i + 1]?.offset ?? bar.length),
    }));
    result.total += bar.length;
  });
  return result;
}

export function arrangement(chart       , key        , version                )        {
  const shift = mod(keyPitch(key) - keyPitch(chart.key), 12);
  const respell = key !== chart.key;
  const home = keyPitch(chart.key);
  const minor = parseChord(chart.bars[0].chords[0].symbol).kind === 'minor';
  const transpose = (note        ) => {
    const degree = mod(letters.indexOf(note[0]) - letters.indexOf(chart.key[0]), 7);
    const letter = mod(letters.indexOf(key[0]) + degree, 7);
    const pitch = keyPitch(note) + shift;
    const change = mod(pitch - naturalPitches[letter] + 6, 12) - 6;
    return Math.abs(change) > 2 ? pitchName(pitch, key)
      : letters[letter] + (change >= 0 ? '♯'.repeat(change) : '♭'.repeat(-change));
  };
  return chart.bars.map((bar, index) => {
    if (version === 'three-blues' && chart.bars.length === 12) {
      const degree = [0, 5, 0, 0, 5, 5, 0, 0, 7, 5, 0, 7][index];
      return { ...bar, chords: [{ offset: 0, symbol: pitchName(home + shift + degree, key) + '7' }] };
    }
    const changed = bar.chords.map(slot => {
      const parsed = parseChord(slot.symbol);
      if (version === 'five') {
        const degree = mod(parsed.pc - home, 12);
        const chosen = [0, 2, 5, 7, minor ? 10 : 9];
        const aliases                         = { 1: 2, 3: minor ? 0 : 2, 4: 5, 6: 7, 8: 7, 10: minor ? 10 : 7, 11: 7 };
        const target = chosen.includes(degree) ? degree : aliases[degree] ?? 9;
        const majorSuffix                         = { 0: '', 2: 'm', 5: '', 7: '7', 9: 'm' };
        const minorSuffix                         = { 0: 'm', 2: 'm7♭5', 5: 'm', 7: '7', 10: '' };
        return { ...slot, symbol: pitchName(home + target + shift, key) + (minor ? minorSuffix : majorSuffix)[target] };
      }
      if (!respell) return { ...slot };
      const bass = parsed.bass ? `/${transpose(parsed.bass)}` : '';
      const root = transpose(parsed.root);
      return { ...slot, symbol: root + parsed.suffix + bass };
    });
    const chords = changed.filter((slot, i) => i === 0 || slot.symbol !== changed[i - 1].symbol);
    return { ...bar, chords: version === 'original' ? changed : chords };
  });
}

export function locationAt(timeline          , beat        ) {
  const position = mod(beat, timeline.total);
  for (let i = timeline.events.length - 1; i >= 0; i--) {
    if (timeline.events[i].start <= position + 1e-8) return timeline.events[i];
  }
  return timeline.events[0];
}

export function harmonicContext(timeline          , id        ) {
  const events = timeline.events;
  const index = Math.max(0, events.findIndex(event => event.id === id));
  const current = events[index];
  const before = events[mod(index - 1, events.length)];
  const after = events[(index + 1) % events.length];
  return {
    index, before, current, after,
    previousStart: index === 0 ? before.start - timeline.total : before.start,
    destination: index === events.length - 1 ? timeline.total + after.start : after.start,
  };
}

export function keepBarIds(oldBars       , newBars       ) {
  const newIds = new Set(oldBars.map(bar => bar.id));
  const used = new Set        ();
  const same = (left     , right     ) => JSON.stringify([left.section, left.meter, left.length, left.chords])
    === JSON.stringify([right.section, right.meter, right.length, right.chords]);
  return newBars.map((bar, i) => {
    const previous = oldBars[i];
    const match = previous && !used.has(previous.id) && same(previous, bar)
      ? previous : oldBars.find(candidate => !used.has(candidate.id) && same(candidate, bar));
    if (match) { used.add(match.id); return { ...bar, id: match.id }; }
    let id = `b${i + 1}`;
    while (newIds.has(id) || used.has(id)) id += 'a';
    used.add(id);
    return { ...bar, id };
  });
}

export function chartPayload(charts         ) {
  return { format: 'next-chord', version: 1, charts };
}

export function parseExchange(text        )          {
  const payload = JSON.parse(text);
  if (payload?.format !== 'next-chord' || payload.version !== 1 || !Array.isArray(payload.charts)
    || payload.charts.length === 0 || payload.charts.length > 100) {
    throw new Error('O ficheiro JSON tem de usar o formato Next Chord, versão 1.');
  }
  return payload.charts.map((entry       ) => {
    if (!entry || typeof entry.title !== 'string' || entry.title.trim().length === 0
      || entry.title.length > 100 || !Array.isArray(entry.bars) || entry.bars.length > 128) {
      throw new Error('A pauta JSON precisa de um título válido e de 1 a 128 compassos.');
    }
    const key = typeof entry.key === 'string' ? accidental(entry.key) : '';
    if (!keys.includes(key)) throw new Error(`Tonalidade inválida na pauta “${entry.title}”.`);
    const bars = parseChart(formatChart(entry.bars));
    const study = entry.study;
    const slot = Array.isArray(study) && bars[study[0]]?.chords[study[1]] ? study : [0, 0]                    ;
    return {
      id: newChartId(), title: entry.title.trim(), description: typeof entry.description === 'string' ? entry.description.slice(0, 300) : '',
      category: categories.includes(entry.category) ? entry.category : 'Jazz', key,
      groove: Object.hasOwn(grooves, entry.groove) ? entry.groove : 'swing',
      bpm: Number.isFinite(entry.bpm) ? clamp(Math.round(entry.bpm), 35, 280) : 112,
      form: typeof entry.form === 'string' ? entry.form.slice(0, 48) : `${bars.length} compassos`,
      bars, study: slot,
    }                ;
  });
}

export function newChartId() {
  return `local-${globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2)}`;
}
