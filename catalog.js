import { parseChart } from './music.js';
                                                                            

function tune(
  id        , title        , category          , key        , groove        , bpm        ,
  form        , study                , description        , chart        , source         ,
)        {
  return { id, title, category, key, groove, bpm, form, study, description, bars: parseChart(chart), source };
}

export const flagship = tune('f-jazz-blues', 'Blues em F', 'Jazz', 'F', 'swing', 120, 'Jazz blues · 12 compassos', [9, 0],
  'Blues de 12 compassos com ii–V e um turnaround em dois tempos.',
  '[A] | F7 | B♭7 | F7 | Cm7 F7 | [B] | B♭7 | Bdim7 | F7 | D7 | [C] | Gm7 | C7 | F7 D7 | Gm7 C7 |');

const score = 'https://www.loc.gov/resource/music.mussm2-sm1857-620520/?st=gallery';
const buble = 'https://www.michaelbuble.com/album/christmas-0';
const realBook = 'https://www.halleonard.com/product/110604/the-real-book-volume-1';
const parkerOmnibook = 'https://www.halleonard.com/product/1018536/charlie-parker-omnibook';
const jobimAnthology = 'https://www.halleonard.com/product/312477/antonio-carlos-jobim-anthology';
const silentNightScore = 'https://www.stillenacht.at/en/text-and-music';
const deckTheHallScore = 'https://imslp.org/wiki/Deck_the_Halls_(Welsh_Folk_Music)';
const joyScore = 'https://imslp.org/wiki/Joy_to_the_World_(Mason,_Lowell)';

export const catalog = [
  flagship,
  tune('midday-blues', 'Blues do Meio-Dia', 'Blues', 'F', 'straight-blues', 108, 'Blues · 12 compassos', [0, 0],
    'Resposta à primeira mudança de F7 para B♭7, com bateria em divisão direita.',
    '[A] | F7 | B♭7 | F7 | F7 | [B] | B♭7 | B♭7 | F7 | F7 | [C] | C7 | B♭7 | F7 | C7 |'),
  tune('late-bb', 'Depois da Meia-Noite', 'Blues', 'B♭', 'swing', 104, 'Blues · 12 compassos', [8, 0],
    'Usa a nota-guia de Cm7 para preparar F7 antes de voltar a B♭.',
    '[A] | B♭7 | E♭7 | B♭7 | Fm7 B♭7 | [B] | E♭7 | Edim7 | B♭7 | G7 | [C] | Cm7 | F7 | B♭7 G7 | Cm7 F7 |'),
  tune('road-e', 'Estrada em Mi', 'Blues', 'E', 'shuffle', 112, 'Shuffle · 12 compassos', [8, 0],
    'Um shuffle de guitarra com resposta entre B7 e A7.',
    '[A] | E7 | E7 | E7 | E7 | [B] | A7 | A7 | E7 | E7 | [C] | B7 | A7 | E7 | B7 |'),
  tune('minor-alley', 'Uma Luz no Beco', 'Blues', 'C', 'shuffle', 92, 'Blues menor · 12 compassos', [9, 0],
    'Blues menor em C com A♭7 e G7 alterado antes da resolução.',
    '[A] | Cm7 | Fm7 | Cm7 | Cm7 | [B] | Fm7 | Fm7 | Cm7 | Cm7 | [C] | A♭7 | G7♭9 | Cm7 | Dm7♭5 G7♭9 |'),
  tune('way-back', 'Linha de Regresso', 'Jazz', 'C', 'swing', 128, 'Estudo ii–V–I · 8 compassos', [1, 0],
    'Dois ii–V–I em C. A segunda passagem usa um acorde alterado.',
    '[A] | Dm7 | G7 | Cmaj7 | A7 | [B] | Dm9 | G7♯5 | Cmaj9 Am7 | Dm7 G7 |'),
  tune('two-beats-two-notes', 'Dois Tempos, Duas Notas', 'Jazz', 'C', 'swing', 92, 'Swing inicial · 8 compassos', [1, 0],
    'Experimenta F–E na mudança de G7 para Cmaj7. Depois deixa dois tempos livres e responde com o mesmo ritmo.',
    '[A] | Dm7 | G7 | Cmaj7 | Cmaj7 | [B] | Dm7 | G7 | C6 | C6 |'),
  tune('a-flat-corner', 'Esquina em Lá Bemol', 'Jazz', 'A♭', 'swing', 112, 'Estudo de bebop · 16 compassos', [13, 1],
    'Treina um fecho curto de bebop. Usa D♭–C nos dois últimos tempos de E♭7 e na chegada a A♭6.',
    '[A] | A♭6 | Cm7 F7 | B♭m7 | E♭7 | A♭maj7 | E♭m7 A♭7 | D♭maj7 | D♭m6 | [B] | A♭/E♭ | F7 | B♭m7 | E♭7 | Cm7 F7 | B♭m7 E♭7 | A♭6 | E♭7 |'),
  tune('april-garden', 'Jardim de Abril', 'Jazz', 'F', 'bossa', 102, 'Bossa nova maior · 16 compassos', [13, 0],
    'Estudo original de bossa nova. Imita a síncopa da guitarra com duas notas e resolve B♭–A na cadência para F.',
    '[A] | Fmaj7 | F6/9 | Gm7 | C9 | Fmaj7/A | Dm7 | Gm7 C7 | F6/9 | [B] | B♭maj7 | B♭m6 | Am7 | D7♭9 | Gm7 | C7 | F6/9 | C7sus4 C7 |'),
  tune('half-light-bossa', 'À Meia-Luz', 'Jazz', 'D', 'bossa', 96, 'Bossa nova menor · 16 compassos', [14, 1],
    'Estudo original de bossa nova em ré menor. No último ii–V–i, ouve G descer para F e responde com uma nota longa.',
    '[A] | Dm9 | Dm7 | Em7♭5 | A7♭9 | Dm9 | Gm7 | Em7♭5 A7 | Dm6 | [B] | B♭maj7 | Em7♭5 A7 | Dm9 | Dm7/C | B♭maj7 | Gm7 | Em7♭5 A7♭9 | Dm6 |'),
  tune('four-windows', 'Quatro Janelas', 'Jazz', 'F', 'swing', 132, 'AABA · 32 compassos', [5, 0],
    'Forma de 32 compassos com ponte em D menor e regresso por Gm7–C7.',
    '[A1] | Fmaj7 | Dm7 | Gm7 | C7 | Fmaj7 | A7 | Dm7 G7 | Gm7 C7 | [A2] | Fmaj7 | Dm7 | Gm7 | C7 | Am7 D7 | Gm7 C7 | Fmaj7 | A7 | [B] | Dm9 | Gm7 | Em7♭5 | A7♭9 | Dm7 | B♭maj7 | Gm7 | C7 | [A3] | Fmaj7 | Dm7 | Gm7 | C7 | Am7 D7 | Gm7 C7 | F6 | Gm7 C7 |'),
  tune('around-bb', 'À Volta de Si♭', 'Jazz', 'B♭', 'swing', 148, 'Rhythm changes · 32 compassos', [23, 0],
    'Turnarounds rápidos na secção A e dominantes em cadeia na ponte.',
    '[A1] | B♭6 Gm7 | Cm7 F7 | Dm7 G7 | Cm7 F7 | Fm7 B♭7 | E♭6 Edim7 | B♭6 G7 | Cm7 F7 | [A2] | B♭6 Gm7 | Cm7 F7 | Dm7 G7 | Cm7 F7 | Fm7 B♭7 | E♭6 E♭m6 | B♭6 F7 | B♭6 | [B] | D7 | D7 | G7 | G7 | C7 | C7 | F7 | F7 | [A3] | B♭6 Gm7 | Cm7 F7 | Dm7 G7 | Cm7 F7 | Fm7 B♭7 | E♭6 Edim7 | B♭6 F7 | B♭6 |'),
  tune('last-tram', 'Último Elétrico', 'Jazz', 'E♭', 'brush', 66, 'Balada · 8 compassos', [3, 0],
    'Escovas, espaço e uma passagem de A♭m6 para E♭maj9.',
    '[A] | E♭maj9 | Cm9 | A♭maj7 | A♭m6 | [B] | E♭maj9/G | Fm9 | B♭13 | E♭6add9 |'),
  tune('short-distance', 'Distância Curta', 'Modern Jazz', 'C', 'modern', 104, 'Extensões · 8 compassos', [1, 0],
    'Motivos deslocados sobre Dm9–G13–Cmaj9.',
    '[A] | Dm9 | G13 | Cmaj9 | A7♯11 | [B] | Dm9 | G13sus4 G13 | Cmaj9/E | D♭maj7♯11 |'),
  tune('still-tide', 'Maré Quieta', 'Modern Jazz', 'D', 'modern', 98, 'Modal · 6/8 · 8 compassos', [3, 0],
    'Um motivo em 6/8, primeiro em D dórico e depois meio tom acima.',
    '[6/8] [A] | Dm9 | Dm9 | G13/D | Dm9 | [B] | E♭m9 | E♭m9 | A♭13/E♭ | Dm9 |'),
  tune('before-chorus', 'Antes do Refrão', 'Pop', 'G', 'guitar-pop', 106, 'Pop · 8 compassos', [2, 0],
    'Uma melodia curta sobre baixo em movimento e acordes abertos.',
    '[A] | Gadd9 | D/F♯ | Em7 | Cadd9 | [B] | G/B | Am7 | C Dsus4 | G |'),
  tune('glass-house', 'Casa de Vidro', 'Pop', 'D', 'piano-ballad', 72, 'Balada · 3/4 · 8 compassos', [3, 0],
    'Balada em três tempos com espaço para notas longas.',
    '[3/4] [A] | Dadd9 | A/C♯ | Bm7 | Gmaj7 | [B] | Em7 | D/F♯ | Asus4 A | Dadd9 |'),
  tune('offbeat-block', 'Bairro em Contratempo', 'Pop', 'A', 'soul', 100, 'Pop/Soul · 8 compassos', [1, 0],
    'Baixo elétrico sincopado com um pequeno ii–V para A.',
    '[A] | Bm9 | E13 | Amaj9 | F♯m7 | [B] | Bm7 | E9sus4 E9 | Amaj7/C♯ | F♯7 |'),
  tune('winter-bell', 'Sino de Inverno', 'Natal', 'C', 'festive', 116, 'Estudo festivo · 8 compassos', [0, 0],
    'Estudo original em tempo direito, também preparado para Christmas Swing.',
    '[A] | C | Dm | G7 | C | [B] | Am7 | F | Dm7 G7 | C |'),
  tune('one-horse', 'Jingle Bells', 'Natal', 'C', 'christmas', 108, 'Arranjo original · 16 compassos', [7, 0],
    'Acompanhamento original para o refrão de James Pierpont, a partir da edição de 1857.',
    '[Refrão A] | C6 | C6 | C6 | C7 | F6 | C/E | D7 | G7 | [Refrão B] | C6 | C6 | C6 | C7 | F6 | C/G | Dm7 G7 | C6 |', score),
  tune('silent-night', 'Noite Feliz (Silent Night)', 'Natal', 'C', 'brush', 84, 'Arranjo original · 3/4 · 24 compassos', [17, 0],
    'Valsa com escovas a partir da canção de Franz Xaver Gruber e Joseph Mohr. Experimenta F–E ao fechar a frase em C.',
    '[3/4] [A] | C6 | C6 | C6 | C6 | G7 | G7 | C6 | C6 | [B] | Fmaj7 | Fmaj7 | C6 | C6 | Fmaj7 | Fmaj7 | C6 | C6 | [C] | G7 | G7 | C6 | C6 | C/G | G7 | C6 | C6 |', silentNightScore),
  tune('deck-the-halls', 'Deck the Halls', 'Natal', 'F', 'christmas', 108, 'Arranjo original · 16 compassos', [6, 1],
    'Melodia tradicional galesa em swing. Experimenta B♭–A na cadência, com um espaço entre frases.',
    '[A] | F6 | F6 | F/C C7 | F6 | F6 | F6 | F/C C7 | F6 | [B] | C6 | G7 C6 | C6 | C7 | [A] | F6 | B♭6 F/A | F/C C7 | F6 |', deckTheHallScore),
  tune('joy-to-the-world', 'Joy to the World', 'Natal', 'D', 'festive', 104, 'Arranjo original · 16 compassos', [13, 1],
    'Acompanhamento festivo para a melodia tradicional Antioch. Experimenta Christmas Swing e resolve G–F♯ nos últimos compassos.',
    '[A] | D6 | A7 | D6 | D6 | D6 | A7 | D6 | D6 | [B] | D6 | G6 D/F♯ | A7 | D6 | G6 D/F♯ | Em7 A7 | D6 | D6 |', joyScore),
];

export const references              = [
  { id: 'ref-blue-monk', title: 'Blue Monk', artist: 'Thelonious Monk', category: 'Jazz', source: 'https://www.halleonard.com/product/672495/thelonious-monk-fake-book' },
  { id: 'ref-billies-bounce', title: 'Billie’s Bounce', artist: 'Charlie Parker', category: 'Jazz', source: parkerOmnibook },
  { id: 'ref-donna-lee', title: 'Donna Lee', artist: 'Charlie Parker', category: 'Jazz', source: parkerOmnibook },
  { id: 'ref-falling-grace', title: 'Falling Grace', artist: 'Steve Swallow', category: 'Jazz', source: realBook },
  { id: 'ref-autumn-leaves', title: 'Autumn Leaves', artist: 'Joseph Kosma', category: 'Jazz', source: realBook },
  { id: 'ref-take-a-train', title: 'Take the A Train', artist: 'Billy Strayhorn', category: 'Jazz', source: realBook },
  { id: 'ref-satin-doll', title: 'Satin Doll', artist: 'Duke Ellington e Billy Strayhorn', category: 'Jazz', source: realBook },
  { id: 'ref-blue-bossa', title: 'Blue Bossa', artist: 'Kenny Dorham', category: 'Jazz', groove: 'bossa', source: realBook },
  { id: 'ref-ipanema', title: 'Garota de Ipanema (The Girl from Ipanema)', artist: 'Antônio Carlos Jobim e Vinícius de Moraes', category: 'Jazz', groove: 'bossa', source: jobimAnthology },
  { id: 'ref-corcovado', title: 'Corcovado (Quiet Nights of Quiet Stars)', artist: 'Antônio Carlos Jobim', category: 'Jazz', groove: 'bossa', source: jobimAnthology },
  { id: 'ref-wave', title: 'Wave', artist: 'Antônio Carlos Jobim', category: 'Jazz', groove: 'bossa', source: jobimAnthology },
  { id: 'ref-desafinado', title: 'Desafinado', artist: 'Antônio Carlos Jobim e Newton Mendonça', category: 'Jazz', groove: 'bossa', source: jobimAnthology },
  { id: 'ref-samba-uma-nota', title: 'Samba de Uma Nota Só (One Note Samba)', artist: 'Antônio Carlos Jobim e Newton Mendonça', category: 'Jazz', groove: 'bossa', source: jobimAnthology },
  { id: 'ref-looking', title: 'It’s Beginning to Look a Lot Like Christmas', artist: 'Michael Bublé', category: 'Natal', source: buble },
  { id: 'ref-holly', title: 'Holly Jolly Christmas', artist: 'Michael Bublé', category: 'Natal', source: buble },
  { id: 'ref-merry', title: 'Have Yourself a Merry Little Christmas', artist: 'Michael Bublé', category: 'Natal', source: buble },
  { id: 'ref-bells', title: 'Jingle Bells', artist: 'Michael Bublé', category: 'Natal', source: buble },
  { id: 'ref-santa-claus-town', title: 'Santa Claus Is Coming to Town', artist: 'Michael Bublé', category: 'Natal', source: buble },
  { id: 'ref-white-christmas', title: 'White Christmas', artist: 'Michael Bublé e Shania Twain', category: 'Natal', source: buble },
  { id: 'ref-ill-be-home', title: 'I’ll Be Home for Christmas', artist: 'Michael Bublé', category: 'Natal', source: buble },
  { id: 'ref-tree', title: 'Underneath the Tree', artist: 'Kelly Clarkson', category: 'Natal', source: 'https://music.apple.com/us/album/wrapped-in-red/720861443' },
];

export const categoryStyles                          = {
  Jazz: 'jazz', Blues: 'bluesy', 'Modern Jazz': 'modern', Pop: 'pop', Natal: 'pop',
};
