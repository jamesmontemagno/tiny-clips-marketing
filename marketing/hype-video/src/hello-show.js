{
  // Beat, greeting, self-name, English name, typeface, body color, stage color.
  const cast = [
    [10, 'Hello!', 'English', 'English', 'DM', '#885dff', '#ffc02f'],
    [14, '¡Hola!', 'Español', 'Spanish', 'DM', '#ff6738', '#37dbd5'],
    [18, 'Bonjour !', 'Français', 'French', 'DM', '#ffad27', '#9185ff'],
    [28, 'Hallo!', 'Deutsch', 'German', 'DM', '#a4e335', '#ff6ca2'],
    [32, 'Olá!', 'Português (Brasil)', 'Portuguese (Brazil)', 'DM', '#ed3160', '#ffc93d'],
    [36, 'Ciao!', 'Italiano', 'Italian', 'DM', '#43b7ff', '#ff7c55'],
    [46, 'こんにちは', '日本語', 'Japanese', 'JP', '#ff82aa', '#63dcbc'],
    [50, '你好', '简体中文', 'Simplified Chinese', 'SC', '#46dede', '#8c78ff'],
    [54, '안녕하세요', '한국어', 'Korean', 'KR', '#ad7eff', '#ffe14b'],
  ].map(([start, greeting, local, name, font, body, stage]) => ({ start, greeting, local, name, font, body, stage }));
  const cues = {
    nine: 6,
    shutter: 22,
    lens: 24,
    mark: 26,
    record: 40,
    zoom: 43,
    gif: 58,
    join: 60,
    settings: 64,
    pick: 67,
    quit: 70.5,
    reopen: 72,
    chorus: 76,
    end: 82,
    bow: 87,
  };
  // One score for the mouth shapes and the synthesized voices. Values inside each phrase
  // are [onset, MIDI pitch, length] in beats. A=0, O=1, EE=2, OO=3.
  const song = [];
  function phrase(i, start, vowels, notes, gain = 1) {
    notes.forEach(([at, n, len], j) => song.push({ i, at: start + at, n, len, v: vowels[j % vowels.length], gain }));
  }
  const call = [
    [0, 62, 0.45],
    [0.75, 66, 0.31],
    [1, 69, 0.74],
    [2, 66, 0.47],
    [2.68, 69, 0.36],
    [3, 74, 0.79],
  ];
  phrase(0, 0, [1, 1, 0], call);
  phrase(
    8,
    4,
    [0, 1],
    [
      [0, 76, 0.38],
      [0.5, 74, 0.82],
    ]
  );
  const solos = [
    call,
    [
      [0, 64, 0.38],
      [0.5, 67, 0.38],
      [1, 71, 0.92],
      [2.5, 69, 0.38],
      [3, 67, 0.72],
    ],
    [
      [0, 66, 0.68],
      [0.75, 62, 0.39],
      [1.5, 66, 0.37],
      [2, 69, 1.43],
    ],
    [
      [0, 50, 0.53],
      [0.75, 50, 0.51],
      [1.52, 54, 0.37],
      [2, 57, 0.51],
      [2.75, 62, 0.9],
    ],
    [
      [0, 67, 0.38],
      [0.5, 71, 0.6],
      [1.5, 74, 0.46],
      [2.5, 71, 0.39],
      [3, 67, 0.71],
    ],
    [
      [0, 69, 0.55],
      [0.75, 71, 0.47],
      [1.5, 69, 0.33],
      [2, 66, 0.73],
      [3, 62, 0.57],
    ],
    [
      [0, 59, 0.41],
      [0.75, 62, 0.43],
      [1.5, 66, 0.48],
      [2, 69, 0.43],
      [2.5, 71, 0.94],
    ],
    [
      [0, 67, 1.14],
      [1.5, 66, 0.46],
      [2, 64, 0.63],
      [2.74, 62, 0.92],
    ],
    [
      [0, 64, 0.35],
      [0.5, 66, 0.37],
      [1, 69, 0.51],
      [1.75, 71, 0.32],
      [2.5, 73, 1.13],
    ],
  ];
  cast.forEach((p, i) =>
    phrase(
      i,
      p.start,
      [
        [1, 1, 0],
        [0, 2],
        [0, 3, 1],
        [1, 0],
        [2, 0],
        [1, 2, 0],
        [3, 1],
        [1, 0],
        [2, 0, 1],
      ][i],
      solos[i]
    )
  );
  phrase(
    5,
    40.5,
    [1, 2, 0],
    [
      [0, 66, 0.72],
      [1, 69, 0.48],
      [2.5, 74, 1.92],
    ],
    0.92
  );
  // Wide harmony. Every singer returns, with a different entry and a shared last note.
  cast.forEach((p, i) => {
    const line = [0, 1, 2, 3, 1, 0, 3, 2, 0][i];
    const pitches = [
      [62, 66, 69, 74, 76, 74, 71, 69, 67, 69, 74],
      [59, 62, 62, 66, 67, 67, 66, 64, 64, 64, 66],
      [66, 69, 71, 69, 71, 71, 67, 64, 61, 61, 69],
      [47, 47, 47, 54, 55, 55, 55, 57, 57, 57, 50],
    ][line];
    const starts = [0, 0.75, 1, 2, 3.5, 4, 5.5, 6, 7, 8.5, 10];
    const lengths = [0.44, 0.26, 0.72, 1.07, 0.35, 1.22, 0.42, 0.7, 1.11, 0.91, 1.7];
    phrase(
      i,
      cues.chorus,
      [1, 1, 0, 0, 1],
      pitches.map((n, j) => [starts[j] + (i % 3) * 0.03, n, lengths[j]]).slice(Math.floor(i / 3)),
      0.31
    );
  });
  window.HYPE_CREATIVE = { bpm: 120, bars: 22.5, musicStyle: 'funk', limiterDrive: 0.36, cues, cast, song };
}
