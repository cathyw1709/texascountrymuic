/* =====================================================================
   TEXAS COUNTRY WRAPPED 2026 — CONFIG
   Everything you might want to change lives here: words, asset paths,
   excerpt times, markers, composition details.
   Tags in comments:  DOC = documented fact (source in credits/notes)
                      OBS = something YOU hear (fill in yourself)
                      INT = interpretation / similarity
   Values set in the in-page Setup panel (press S) override these.
   ===================================================================== */
window.CONFIG = {

  genre: 'Texas Country',
  years: '1970s — now',

  /* ---------- the six featured artists (cards, threads, summary) ---------- */
  artists: [
    { id: 'strait',   name: 'George Strait',      last: 'Strait',     home: 'Poteet, TX',     word: 'Tradition', foil: 'groove',
      img: 'assets/artists/george-strait.jpg',      focus: '50% 22%' },
    { id: 'lambert',  name: 'Miranda Lambert',    last: 'Lambert',    home: 'Lindale, TX',    word: 'Storyteller', foil: 'prism',
      img: 'assets/artists/miranda-lambert.jpg',    focus: '50% 20%' },
    { id: 'westbrook',name: 'Hudson Westbrook',   last: 'Westbrook',  home: 'Stephenville, TX', word: 'Melody', foil: 'liquid',
      img: 'assets/artists/hudson-westbrook.jpg',   focus: '50% 30%' },
    { id: 'gossett',  name: 'Dylan Gossett',      last: 'Gossett',    home: 'Austin, TX',     word: 'Folk', foil: 'pearl',
      img: 'assets/artists/dylan-gossett.jpg',      focus: '50% 30%' },
    { id: 'keith',    name: 'Braxton Keith',      last: 'Keith',      home: 'Midland, TX',    word: 'Honky-tonk', foil: 'burst',
      img: 'assets/artists/braxton-keith.jpg',      focus: '50% 30%' },
    { id: 'tor',      name: 'Treaty Oak Revival', last: 'Treaty Oak', home: 'Odessa, TX',     word: 'Grit', foil: 'shatter',
      img: 'assets/artists/treaty-oak-revival.jpg', focus: '50% 40%' }
  ],

  /* ---------- Scene 2: places on the Texas map ---------- */
  places: [
    { id: 'fw',   name: 'Fort Worth',  idea: 'Western swing', lon: -97.33, lat: 32.75, col: 'lime',
      img: 'assets/places/fort-worth-swing.jpg' },                          // DOC: Light Crust Doughboys / Milton Brown
    { id: 'aus',  name: 'Austin',      idea: 'Outlaw scene',  lon: -97.74, lat: 30.27, col: 'purple',
      img: 'assets/places/austin.jpg' },                                     // DOC: Armadillo World HQ 1970
    { id: 'sm',   name: 'San Marcos',  idea: 'Dance halls',   lon: -97.94, lat: 29.88, col: 'coral',
      img: 'assets/places/cheatham-street.jpg' },                            // DOC: Cheatham St 1975, Gruene Hall 1878
    { id: 'lbk',  name: 'Lubbock',     idea: 'Songwriters',   lon: -101.85, lat: 33.58, col: 'blue',
      img: 'assets/places/lubbock.jpg' },                                    // DOC: "Music Crossroads of Texas" 1999
    { id: 'ode',  name: 'Odessa · Midland', idea: 'New voices', lon: -102.2, lat: 31.9, col: 'lime',
      img: 'assets/places/west-texas.jpg' },                                 // DOC: TOR (Odessa), Keith (Midland)
    { id: 'okla', name: 'Stillwater, OK', idea: 'Red Dirt',   lon: -97.06, lat: 36.12, col: 'coral', border: true,
      img: 'assets/places/stillwater.jpg' }                                  // DOC: Red Dirt scene
  ],
  hometowns: [ // DOC
    { id: 'strait', lon: -98.57, lat: 29.03 },   // Poteet
    { id: 'lambert', lon: -95.41, lat: 32.52 },  // Lindale
    { id: 'westbrook', lon: -98.20, lat: 32.22 },// Stephenville
    { id: 'gossett', lon: -97.74, lat: 30.27 },  // Austin
    { id: 'keith', lon: -102.08, lat: 32.00 },   // Midland
    { id: 'tor', lon: -102.37, lat: 31.85 }      // Odessa
  ],

  /* ---------- Scene 3: five roots, oldest first (chronological) ----------
     year = when it shows up in Texas; detail = one specific person/place.   */
  roots: [
    { id: 'polka',  sub: '1840s · German & Czech settlers', from: [1300, -80], year: '1840s', y: 1846, label: 'Polka · Waltz', detail: 'German & Czech settlers, Hill Country', col: '#F2F1EE',
      img: 'assets/history/dance-hall.jpg', focus: '50% 50%' },            // DOC: German settlement (New Braunfels 1845, Fredericksburg 1846); Luckenbach 1849
    { id: 'ballad', sub: '1870s · Cowboy trail songs', from: [600, -80], year: '1870s', y: 1872, label: 'Ballads', detail: 'Songs from the cattle trails', col: '#7FB8FF',
      img: 'assets/history/cowboy-songs.jpg', focus: '50% 40%' },          // DOC: Texas cattle drives 1866-1880s; Lomax collected the songs (1910)
    { id: 'fiddle', sub: '1922 · Eck Robertson', from: [-80, 160], year: '1922', y: 1922, label: 'Fiddle', detail: 'Eck Robertson: one of country’s first records', col: '#C6F432',
      img: 'assets/history/eck-robertson.jpg', focus: '50% 25%' },         // DOC: Eck Robertson, Victor recordings, 1922
    { id: 'blues',  sub: '1926 · Blind Lemon Jefferson', from: [-80, 900], year: '1926', y: 1926, label: 'Blues', detail: 'Blind Lemon Jefferson’s records sell nationwide', col: '#8A3FFC',
      img: 'assets/history/blind-lemon-jefferson.jpg', focus: '50% 25%' }, // DOC: Jefferson (Coutchman, TX), Paramount records from 1926
    { id: 'tejano', sub: '1934 · Lydia Mendoza', from: [700, 1160], year: '1934', y: 1934, label: 'Tejano', detail: 'Lydia Mendoza’s “Mal Hombre,” San Antonio', col: '#FF6B5A',
      img: 'assets/history/lydia-mendoza.jpg', focus: '50% 25%' }          // DOC: "Mal Hombre", recorded San Antonio 1934
  ],

  /* ---------- Scene 4: Time Machine eras (overlapping) ---------- */
  eras: [
    { id: 'swing', years: '1930s–40s', genre: 'Western swing', medium: 'shellac', tex: 'radio', col: 'lime',
      cause: 'Dance halls', sound: 'Jazz fiddle', dial: [0, 0.24],
      label: 'assets/albums/wills-tiffany.jpg', bg: 'assets/history/bob-wills-playboys.jpg',
      people: [ { last: 'Wills', img: 'assets/history/bob-wills.jpg' }, { last: 'Brown', img: 'assets/history/light-crust-doughboys.jpg' } ] },
    { id: 'tonk', years: '1940s–60s', genre: 'Honky-tonk', medium: 'jukebox', tex: 'neon', col: 'coral',
      cause: 'Jukeboxes', sound: 'Louder steel', dial: [0.16, 0.42],
      label: 'assets/albums/tubb-definitive.jpg', bg: 'assets/history/ernest-tubb.jpg',
      people: [ { last: 'Tubb', img: 'assets/history/ernest-tubb.jpg' }, { last: 'Frizzell', img: 'assets/history/lefty-frizzell.jpg' }, { last: 'Jones', img: 'assets/history/george-jones.jpg' } ] },
    { id: 'outlaw', years: '1970s', genre: 'Outlaw', medium: 'lp', tex: 'poster', col: 'purple',
      cause: 'Nashville polish', sound: 'Creative control', dial: [0.36, 0.56],
      label: 'assets/albums/wanted-the-outlaws.jpg', bg: 'assets/history/willie-nelson.jpg',
      people: [ { last: 'Nelson', img: 'assets/history/willie-nelson.jpg' }, { last: 'Jennings', img: 'assets/history/waylon-jennings.jpg' }, { last: 'Walker', img: 'assets/history/jerry-jeff-walker.jpg' } ] },
    { id: 'revival', years: '1980s–90s', genre: 'Traditional revival', medium: 'cd', tex: 'mirror', col: 'blue',
      cause: 'Pop country', sound: 'Back to swing', dial: [0.5, 0.7],
      label: 'assets/albums/strait-strait-country.jpg', bg: 'assets/artists/george-strait.jpg',
      people: [ { last: 'Strait', img: 'assets/artists/george-strait.jpg' } ] },
    { id: 'regional', years: '1990s–2000s', genre: 'Regional Texas', medium: 'burn', tex: 'road', col: 'coral',
      cause: 'Campuses', sound: 'Story songs', dial: [0.64, 0.86],
      label: 'assets/albums/keen-west-textures.jpg', bg: 'assets/history/randy-rogers-band.jpg',
      people: [ { last: 'Keen', img: 'assets/history/robert-earl-keen.jpg' }, { last: 'Green', img: 'assets/history/pat-green.jpg' }, { last: 'Rogers', img: 'assets/history/randy-rogers-band.jpg' } ] },
    { id: 'now', years: '2010s–now', genre: 'Contemporary', medium: 'phone', tex: 'stream', col: 'lime',
      cause: 'Streaming', sound: 'Anyone breaks out', dial: [0.8, 1],
      label: 'assets/albums/gossett-no-better-time.jpg', bg: 'assets/albums/west-texas-degenerate.jpg',
      people: [ { last: 'Gossett', img: 'assets/artists/dylan-gossett.jpg' }, { last: 'Westbrook', img: 'assets/artists/hudson-westbrook.jpg' }, { last: 'Keith', img: 'assets/artists/braxton-keith.jpg' } ] }
  ],

  /* ---------- Scene 5: influence threads ---------- */
  past: [
    { id: 'wills',    last: 'Wills',     img: 'assets/history/bob-wills.jpg' },
    { id: 'haggard',  last: 'Haggard',   img: 'assets/history/merle-haggard.jpg' },
    { id: 'robbins',  last: 'Robbins',   img: 'assets/history/marty-robbins.jpg' },
    { id: 'jones',    last: 'Jones',     img: 'assets/history/george-jones.jpg' },
    { id: 'nelson',   last: 'Nelson',    img: 'assets/history/willie-nelson.jpg' },
    { id: 'harris',   last: 'Harris',    img: 'assets/history/emmylou-harris.jpg' },
    { id: 'keen',     last: 'Keen',      img: 'assets/history/robert-earl-keen.jpg' },
    { id: 'ragweed',  last: 'Ragweed',   img: 'assets/history/cross-canadian-ragweed.jpg' },
    { id: 'childers', last: 'Childers',  img: 'assets/history/tyler-childers.jpg' }
  ],
  // kind: doc = artist named it (interview / cover) · link = professional connection · style = similarity (INT)
  links: [
    { from: 'wills',   to: 'strait',    kind: 'doc' },
    { from: 'haggard', to: 'strait',    kind: 'doc' },
    { from: 'strait',  to: 'keith',     kind: 'doc' },
    { from: 'haggard', to: 'keith',     kind: 'doc' },
    { from: 'robbins', to: 'keith',     kind: 'doc' },
    { from: 'jones',   to: 'keith',     kind: 'style' },
    { from: 'childers',to: 'gossett',   kind: 'doc' },
    { from: 'robbins', to: 'gossett',   kind: 'doc' },
    { from: 'keen',    to: 'gossett',   kind: 'style' },
    { from: 'lambert', to: 'gossett',   kind: 'link' },
    { from: 'strait',  to: 'westbrook', kind: 'doc' },
    { from: 'keen',    to: 'westbrook', kind: 'style' },
    { from: 'ragweed', to: 'tor',       kind: 'doc' },
    { from: 'nelson',  to: 'tor',       kind: 'style' },
    { from: 'haggard', to: 'lambert',   kind: 'doc' },
    { from: 'nelson',  to: 'lambert',   kind: 'doc' },
    { from: 'strait',  to: 'lambert',   kind: 'doc' },
    { from: 'harris',  to: 'lambert',   kind: 'doc' }
  ],
  threadOrder: ['strait', 'keith', 'gossett', 'westbrook', 'tor', 'lambert'],

  /* ---------- Scene 7: Miranda Lambert ---------- */
  lambert: {
    hero: 'assets/lambert/hero.jpg', heroFocus: '50% 25%',
    songs: [ // DOC credits: Gunpowder & Lead (Lambert/Heather Little), Tin Man (Lambert/Jack Ingram/Jon Randall), House That Built Me (Tom Douglas/Allen Shamblin)
      { title: 'Gunpowder & Lead', role: 'Co-writer', writers: 'Lambert · Little', album: 'assets/albums/lambert-crazy-ex-girlfriend.jpg' },
      { title: 'Tin Man', role: 'Co-writer', writers: 'Lambert · Ingram · Randall', album: 'assets/albums/lambert-the-weight-of-these-wings.jpg' },
      { title: 'The House That Built Me', role: 'Interpreter', writers: 'Douglas · Shamblin', album: 'assets/albums/lambert-revolution.jpg' }
    ],
    // shown in the pen carousel (DOC: albums)
    shelf: [ 'assets/albums/lambert-kerosene.jpg', 'assets/albums/lambert-crazy-ex-girlfriend.jpg',
             'assets/albums/lambert-revolution.jpg', 'assets/albums/lambert-the-weight-of-these-wings.jpg',
             'assets/albums/lambert-postcards-from-texas.jpg' ],
    // OPTIONAL real vocal clip (4–8 s) → real waveform + pitch line. Leave as is if you don't have one.
    vocal: 'assets/audio/vocal-lambert.mp3',
    vocalMarks: [ /* { t: 1.2, word: 'Twang' }  — OBS: set from your listening */ ],
    annies: 'assets/albums/pistol-annies-hell-on-heels.jpg',
    lineage: [ // DOC: Texas-born women in country
      { last: 'Mendoza',   img: 'assets/history/lydia-mendoza.jpg' },
      { last: 'Tucker',    img: 'assets/history/tanya-tucker.jpg' },
      { last: 'Womack',    img: 'assets/history/lee-ann-womack.jpg' },
      { last: 'Musgraves', img: 'assets/history/kacey-musgraves.jpg' },
      { last: 'Morris',    img: 'assets/history/maren-morris.jpg' }
    ]
  },

  /* ---------- Scene 10: optional real vocal clips for comparison ---------- */
  vocals: [
    { name: 'Westbrook',  path: 'assets/audio/vocal-westbrook.mp3', col: 'blue' },
    { name: 'Treaty Oak', path: 'assets/audio/vocal-tor.mp3',       col: 'coral' },
    { name: 'Lambert',    path: 'assets/audio/vocal-lambert.mp3',   col: 'purple' }
  ],

  /* ---------- Scene 11: harmony / form ---------- */
  harmony: {
    // Fill these from YOUR transcription (OBS). Until then a labelled "typical" example is shown.
    song: '',                // e.g. 'Painted You Pretty'
    key: '',                 // e.g. 'G'
    progression: [],         // e.g. ['I','V','vi','IV']
    form: []                 // e.g. [{s:'intro',len:8,e:.3},{s:'verse',len:16,e:.45},...]  len = bars, e = energy 0–1
  },

  /* ---------- Scenes 12–13: needle drops ---------- */
  excerpts: [
    { id: 'x1', title: 'Painted You Pretty', artist: 'Hudson Westbrook', release: 'Texas Forever · 2025',
      art: 'assets/albums/westbrook-texas-forever.jpg', audio: 'assets/audio/painted-you-pretty.mp3',
      youtube: 'guqBECas1Cc',      // used only when no MP3 is loaded (needs internet; blocked inside the Claude viewer)
      start: 16, end: 43,          // seconds: plays 0:16 → auto-pauses at 0:43
      shownStart: '0:16', shownEnd: '0:43',
      markers: [ /* { t: 6.5, word: 'Steel' } — OBS: seconds from excerpt start */ ],
      // breakdown shown right after this song. OBS: check each against what YOU hear and edit.
      //   inst:   acoustic electric bass drums fiddle steel dist
      //   rhythm: twostep boom shuffle straight backbeat rock
      //   vocal:  talk slide grit dyn       voice: name in `vocals` below (optional clip)
      // DOC (reviews): acoustic-driven, upfront vocal, booming bass, steel guitar
      breakdown: { inst: ['acoustic', 'steel', 'bass'], rhythm: ['straight', 'twostep'], vocal: ['talk', 'slide'],
                   voice: 'Westbrook', set: 'Melodic tradition' } },
    { id: 'x2', title: 'West Texas Degenerate', artist: 'Treaty Oak Revival', feat: 'feat. William Clark Green',
      release: 'West Texas Degenerate · 2025',
      art: 'assets/albums/west-texas-degenerate.jpg', audio: 'assets/audio/west-texas-degenerate.mp3',
      youtube: '8cTHRt2g4_o',
      start: 33, end: 54,          // plays 0:33 → auto-pauses at 0:54
      shownStart: '0:33', shownEnd: '0:54',
      markers: [],
      breakdown: { inst: ['electric', 'bass', 'drums', 'dist'], rhythm: ['backbeat', 'rock'], vocal: ['grit', 'dyn'],
                   voice: 'Treaty Oak', set: 'Country meets rock' } }
  ],

  /* ---------- Scene 14: your composition ---------- */
  single: {
    title: 'Your Track Title',
    by: 'Your Name',
    cover: 'assets/albums/my-composition.jpg',
    mix: 'assets/audio/my-composition.mp3',
    // one entry per Soundtrap track (solo-export each track for the whole song length)
    tracks: [
      { name: 'Clarinet',  path: 'assets/audio/stems/01-clarinet.mp3', pan: 0,    hero: true, live: true },
      { name: 'Acoustic',  path: 'assets/audio/stems/02-acoustic.mp3', pan: -0.4 },
      { name: 'Bass',      path: 'assets/audio/stems/03-bass.mp3',     pan: 0 },
      { name: 'Drums',     path: 'assets/audio/stems/04-drums.mp3',    pan: 0.1 },
      { name: 'Steel',     path: 'assets/audio/stems/05-steel.mp3',    pan: 0.45 }
    ],
    // research tags that light up while it plays (seconds). OBS/your own decisions.
    tags: [ /* { t: 8, text: 'Shuffle → honky-tonk' } */ ]
  }
};
