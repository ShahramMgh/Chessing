// Teaching content for the closed games (1.d4 d5 and d-pawn systems).
export default {
  'queens-gambit': {
    variations: [
      { name: 'Orthodox (Bg5, e3)', moves: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 Rc1 c6 Bd3 dxc4 Bxc4' },
      { name: 'Exchange Variation', moves: 'd4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 O-O Qc2 Nbd7' },
      { name: '5.Bf4 line', moves: 'd4 d5 c4 e6 Nc3 Nf6 Nf3 Be7 Bf4 O-O e3 c5 dxc5 Bxc5' },
    ],
    traps: [
      {
        name: 'Elephant trap',
        moves: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8',
        text: {
          en: 'After ...Nbd7, grabbing d5 with Nxd5?? loses a piece: ...Nxd5! Bxd8 Bb4+ and Black comes out ahead.',
          fr: 'Après ...Cbd7, prendre d5 par Cxd5 ?? perd une pièce : ...Cxd5 ! Fxd8 Fb4+ et les Noirs gagnent du matériel.',
          fa: 'پس از ...Nbd7 گرفتن d5 با Nxd5؟؟ یک مهره می‌بازد: ...Nxd5! Bxd8 Bb4+ و سیاه جلو می‌افتد.',
        },
      },
    ],
    text: {
      en: {
        summary: 'White offers the c-pawn to deflect d5. Black declines with ...e6, holding the centre solidly. A cornerstone of classical chess.',
        ideas: { w: ['Pressure d5 with c4, Nc3 and Bg5.', 'Minority attack b4-b5 in the Exchange structure.'], b: ['Hold d5 and free the position with ...dxc4 and ...c5 or ...e5.', 'Solve the c8 bishop problem with ...b6 or ...dxc4 and ...e5.'] },
        plans: ['White: Bg5, e3, Rc1, Bd3, O-O, and the minority attack.', 'Black: ...Be7, ...O-O, ...Nbd7, ...c6, ...dxc4 and ...e5.'],
        structure: 'Carlsbad structure after cxd5 exd5: White plays on the queenside, Black on the kingside.',
        mistake: 'Releasing the tension too early with cxd5 without a plan: it frees Black\'s bishop.',
      },
      fr: {
        summary: 'Les Blancs offrent le pion c pour dévier d5. Les Noirs déclinent par ...e6 et tiennent le centre solidement. Un pilier des échecs classiques.',
        ideas: { w: ['Presser d5 par c4, Cc3 et Fg5.', 'Attaque de minorité b4-b5 dans la structure d’échange.'], b: ['Tenir d5 et se libérer par ...dxc4 et ...c5 ou ...e5.', 'Résoudre le problème du fou c8 par ...b6 ou ...dxc4 et ...e5.'] },
        plans: ['Blancs : Fg5, e3, Tc1, Fd3, O-O et l’attaque de minorité.', 'Noirs : ...Fe7, ...O-O, ...Cbd7, ...c6, ...dxc4 et ...e5.'],
        structure: 'Structure Carlsbad après cxd5 exd5 : les Blancs jouent à l’aile dame, les Noirs à l’aile roi.',
        mistake: 'Relâcher la tension trop tôt par cxd5 sans plan : cela libère le fou noir.',
      },
      fa: {
        summary: 'سفید پیاده‌ی c را پیشنهاد می‌دهد تا d5 را منحرف کند. سیاه با ...e6 رد می‌کند و محکم مرکز را نگه می‌دارد. ستون شطرنج کلاسیک.',
        ideas: { w: ['با c4، Nc3 و Bg5 به d5 فشار بیاور.', 'حمله‌ی اقلیت b4-b5 در ساختار تعویضی.'], b: ['d5 را نگه دار و با ...dxc4 و ...c5 یا ...e5 آزاد شو.', 'مشکل فیل c8 را با ...b6 یا ...dxc4 و ...e5 حل کن.'] },
        plans: ['سفید: Bg5، e3، Rc1، Bd3، قلعه و حمله‌ی اقلیت.', 'سیاه: ...Be7، قلعه، ...Nbd7، ...c6، ...dxc4 و ...e5.'],
        structure: 'ساختار کارلسباد پس از cxd5 exd5: سفید در جناح وزیر و سیاه در جناح شاه بازی می‌کند.',
        mistake: 'رها کردن زودهنگام تنش با cxd5 بدون برنامه: فیل سیاه آزاد می‌شود.',
      },
    },
  },

  qga: {
    variations: [
      { name: 'Classical 6...c5', moves: 'd4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6 Qe2 b5 Bb3 Bb7' },
      { name: 'Central 3.e4', moves: 'd4 d5 c4 dxc4 e4 e5 Nf3 exd4 Bxc4 Nc6 O-O Be6' },
      { name: 'Alekhine 3...a6', moves: 'd4 d5 c4 dxc4 Nf3 a6 e3 Bg4 Bxc4 e6 h3 Bh5' },
    ],
    traps: [
      {
        name: 'Holding the c4 pawn with …b5',
        moves: 'd4 d5 c4 dxc4 e3 b5 a4 c6 axb5 cxb5 Qf3',
        text: {
          en: 'Trying to keep the extra pawn with ...b5 fails: a4 and Qf3 win material on the long diagonal.',
          fr: 'Vouloir garder le pion par ...b5 échoue : a4 et Df3 gagnent du matériel sur la grande diagonale.',
          fa: 'تلاش برای نگه داشتن پیاده با ...b5 شکست می‌خورد: a4 و Qf3 روی قطر بلند مهره می‌برند.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Black takes on c4, not to keep the pawn but to free the game and strike the centre with ...c5 or ...e5.',
        ideas: { w: ['Regain c4 with tempo and build a centre.', 'Use an isolated d-pawn for kingside attack.'], b: ['Quick ...c5 and harmonious development.', 'Play against the isolated d4 pawn.'] },
        plans: ['White: Nf3, e3, Bxc4, O-O, Qe2, Rd1, e4.', 'Black: ...Nf6, ...e6, ...c5, ...a6, ...b5, ...Bb7.'],
        structure: 'Frequently an isolated queen\'s pawn for White after ...cxd4 exd4.',
        mistake: 'Holding the extra pawn with ...b5: it creates weaknesses and loses material.',
      },
      fr: {
        summary: 'Les Noirs prennent en c4, non pour garder le pion, mais pour se libérer et frapper le centre par ...c5 ou ...e5.',
        ideas: { w: ['Reprendre c4 avec gain de temps et bâtir un centre.', 'Utiliser un pion d isolé pour attaquer à l’aile roi.'], b: ['...c5 rapide et développement harmonieux.', 'Jouer contre le pion isolé d4.'] },
        plans: ['Blancs : Cf3, e3, Fxc4, O-O, De2, Td1, e4.', 'Noirs : ...Cf6, ...e6, ...c5, ...a6, ...b5, ...Fb7.'],
        structure: 'Souvent un pion dame isolé pour les Blancs après ...cxd4 exd4.',
        mistake: 'Garder le pion par ...b5 : cela crée des faiblesses et perd du matériel.',
      },
      fa: {
        summary: 'سیاه c4 را می‌گیرد نه برای نگه داشتن پیاده، بلکه برای آزاد کردن بازی و ضربه به مرکز با ...c5 یا ...e5.',
        ideas: { w: ['c4 را زمان‌دار پس بگیر و مرکز بساز.', 'از پیاده‌ی منفرد d برای حمله در جناح شاه استفاده کن.'], b: ['...c5 سریع و توسعه‌ی هماهنگ.', 'علیه پیاده‌ی منفرد d4 بازی کن.'] },
        plans: ['سفید: Nf3، e3، Bxc4، قلعه، Qe2، Rd1 و e4.', 'سیاه: ...Nf6، ...e6، ...c5، ...a6، ...b5 و ...Bb7.'],
        structure: 'اغلب پس از ...cxd4 exd4 پیاده‌ی منفرد وزیر برای سفید.',
        mistake: 'نگه داشتن پیاده‌ی اضافه با ...b5: ضعف می‌سازد و مهره می‌بازد.',
      },
    },
  },

  slav: {
    variations: [
      { name: 'Czech 5...Bf5', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O O-O Qe2' },
      { name: 'Exchange Slav', moves: 'd4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Bf4 Nc6 e3 Bf5' },
      { name: 'Chebanenko 4...a6', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 a6 e3 b5 b3 Bg4' },
    ],
    traps: [
      {
        name: 'Greedy …b5 after …dxc4',
        moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 e4 b5 e5 Nd5 a4',
        text: {
          en: 'Keeping c4 with ...b5 gives White a4 and a strong centre: return the pawn or develop with ...Bf5.',
          fr: 'Garder c4 par ...b5 donne aux Blancs a4 et un centre fort : rendez le pion ou développez par ...Ff5.',
          fa: 'نگه داشتن c4 با ...b5 به سفید a4 و مرکزی قوی می‌دهد: پیاده را پس بده یا با ...Bf5 توسعه بده.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Black defends d5 with the c-pawn, keeping the light-squared bishop free to come out to f5 or g4 before ...e6.',
        ideas: { w: ['Regain c4 and keep a central edge.', 'Play e4 when possible.'], b: ['Develop the c8 bishop outside the chain.', 'Solid ...c6-d5-e6 structure.'] },
        plans: ['White: Nc3, Nf3, a4, e3, Bxc4, O-O, Qe2, e4.', 'Black: ...dxc4, ...Bf5, ...e6, ...Bb4, ...Nbd7, ...O-O.'],
        structure: 'Very solid central pawns for Black; symmetrical in the Exchange Slav.',
        mistake: 'Playing ...e6 before ...Bf5: the bishop gets locked in like in the QGD.',
      },
      fr: {
        summary: 'Les Noirs défendent d5 avec le pion c, gardant le fou de cases blanches libre de sortir en f5 ou g4 avant ...e6.',
        ideas: { w: ['Reprendre c4 et garder un léger avantage central.', 'Jouer e4 quand c’est possible.'], b: ['Sortir le fou c8 hors de la chaîne.', 'Structure solide ...c6-d5-e6.'] },
        plans: ['Blancs : Cc3, Cf3, a4, e3, Fxc4, O-O, De2, e4.', 'Noirs : ...dxc4, ...Ff5, ...e6, ...Fb4, ...Cbd7, ...O-O.'],
        structure: 'Pions centraux très solides pour les Noirs ; symétrique dans la Slave d’échange.',
        mistake: 'Jouer ...e6 avant ...Ff5 : le fou reste enfermé comme dans le GDR.',
      },
      fa: {
        summary: 'سیاه با پیاده‌ی c از d5 دفاع می‌کند و فیل خانه‌سفید را آزاد نگه می‌دارد تا پیش از ...e6 به f5 یا g4 برود.',
        ideas: { w: ['c4 را پس بگیر و برتری کوچک مرکزی را حفظ کن.', 'هر وقت ممکن بود e4 بازی کن.'], b: ['فیل c8 را بیرون از زنجیره توسعه بده.', 'ساختار محکم ...c6-d5-e6.'] },
        plans: ['سفید: Nc3، Nf3، a4، e3، Bxc4، قلعه، Qe2 و e4.', 'سیاه: ...dxc4، ...Bf5، ...e6، ...Bb4، ...Nbd7 و قلعه.'],
        structure: 'پیاده‌های مرکزی بسیار محکم برای سیاه؛ در اسلاو تعویضی قرینه.',
        mistake: 'بازی ...e6 پیش از ...Bf5: فیل مثل گامبیت وزیر ردشده زندانی می‌شود.',
      },
    },
  },

  'semi-slav': {
    variations: [
      { name: 'Meran', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5 Bd3 Bb7 O-O a6 e4 c5' },
      { name: 'Botvinnik System', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 e6 Bg5 dxc4 e4 b5 e5 h6 Bh4 g5 Nxg5 hxg5 Bxg5' },
      { name: 'Moscow Variation', moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 e6 Bg5 h6 Bxf6 Qxf6 e3 Nd7 Bd3 dxc4 Bxc4 g6' },
    ],
    traps: [
      {
        name: 'Noteboom-style pawn grab',
        moves: 'd4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5 Bd3 b4 Ne4 Nxe4 Bxe4',
        text: {
          en: 'Pushing ...b4 too early lets White centralise with Ne4: time matters more than the pawn.',
          fr: 'Pousser ...b4 trop tôt laisse les Blancs centraliser par Ce4 : le temps compte plus que le pion.',
          fa: 'پیشروی زودهنگام ...b4 به سفید اجازه می‌دهد با Ne4 متمرکز شود: زمان از پیاده مهم‌تر است.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Black combines ...c6 and ...e6: very solid, yet it leads to some of the sharpest positions in chess (Botvinnik, Meran).',
        ideas: { w: ['Build the e4 break.', 'Use the space and piece activity in the centre.'], b: ['Take on c4 and gain queenside space with ...b5.', 'Free the position with ...c5 or ...e5.'] },
        plans: ['White: e3, Bd3, O-O, e4, e5.', 'Black: ...Nbd7, ...dxc4, ...b5, ...Bb7, ...a6, ...c5.'],
        structure: 'A triangle c6-d5-e6 that can open suddenly after ...dxc4 and ...c5.',
        mistake: 'Entering the Botvinnik without preparation: it is pure forcing theory.',
      },
      fr: {
        summary: 'Les Noirs combinent ...c6 et ...e6 : très solide, mais cela mène à certaines des positions les plus tranchantes (Botvinnik, Meran).',
        ideas: { w: ['Préparer la rupture e4.', 'Utiliser l’espace et l’activité des pièces au centre.'], b: ['Prendre en c4 et gagner de l’espace par ...b5.', 'Se libérer par ...c5 ou ...e5.'] },
        plans: ['Blancs : e3, Fd3, O-O, e4, e5.', 'Noirs : ...Cbd7, ...dxc4, ...b5, ...Fb7, ...a6, ...c5.'],
        structure: 'Un triangle c6-d5-e6 qui peut s’ouvrir brutalement après ...dxc4 et ...c5.',
        mistake: 'Entrer dans la Botvinnik sans préparation : c’est de la théorie forcée pure.',
      },
      fa: {
        summary: 'سیاه ...c6 و ...e6 را ترکیب می‌کند: بسیار محکم، ولی به برخی از تیزترین موقعیت‌های شطرنج (بوتوینیک، مران) می‌رسد.',
        ideas: { w: ['ضربه‌ی e4 را آماده کن.', 'از فضا و فعالیت مهره‌ها در مرکز استفاده کن.'], b: ['c4 را بگیر و با ...b5 در جناح وزیر فضا بگیر.', 'با ...c5 یا ...e5 آزاد شو.'] },
        plans: ['سفید: e3، Bd3، قلعه، e4 و e5.', 'سیاه: ...Nbd7، ...dxc4، ...b5، ...Bb7، ...a6 و ...c5.'],
        structure: 'مثلث c6-d5-e6 که پس از ...dxc4 و ...c5 ناگهان باز می‌شود.',
        mistake: 'ورود به بوتوینیک بدون آمادگی: تئوری کاملاً اجباری است.',
      },
    },
  },

  london: {
    variations: [
      { name: 'vs ...d5 and ...c5', moves: 'd4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3 b6 Ne5' },
      { name: 'vs King\'s Indian set-up', moves: 'd4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3 c5 c3' },
      { name: 'Jobava London (Nc3)', moves: 'd4 d5 Nc3 Nf6 Bf4 e6 e3 a6 Nf3 c5 Ne5' },
    ],
    traps: [
      {
        name: '…Qb6 and the b2 pawn',
        moves: 'd4 d5 Bf4 c5 e3 Nc6 c3 Qb6 Qb3 c4 Qxb6 axb6',
        text: {
          en: 'The early ...c5 and ...Qb6 hits b2: answer with Qb3 or Qc1 instead of ignoring it.',
          fr: 'Le ...c5 et ...Db6 précoces visent b2 : répondez par Db3 ou Dc1 au lieu de l’ignorer.',
          fa: '...c5 و ...Qb6 زودهنگام به b2 حمله می‌کنند: به‌جای نادیده گرفتن، با Qb3 یا Qc1 پاسخ بده.',
        },
      },
    ],
    text: {
      en: {
        summary: 'A reliable system: the dark-squared bishop comes to f4 before e3, then White builds the c3-d4-e3 triangle.',
        ideas: { w: ['Same set-up against almost anything.', 'Kingside attack with Ne5, Qf3/h4 and g4.'], b: ['Hit the centre with ...c5 and pressure b2 with ...Qb6.', 'Trade White\'s bishop with ...Bd6 or ...Nh5.'] },
        plans: ['White: Bf4, e3, Nf3, c3, Nbd2, Bd3, O-O, Ne5.', 'Black: ...c5, ...Nc6, ...Qb6, ...Bd6 and ...O-O.'],
        structure: 'Solid pyramid c3-d4-e3 with the bishop outside it.',
        mistake: 'Playing on autopilot: the system works only if you react to Black\'s specific set-up.',
      },
      fr: {
        summary: 'Un système fiable : le fou de cases noires sort en f4 avant e3, puis les Blancs bâtissent le triangle c3-d4-e3.',
        ideas: { w: ['Même schéma contre presque tout.', 'Attaque à l’aile roi par Ce5, Df3/h4 et g4.'], b: ['Frapper le centre par ...c5 et viser b2 par ...Db6.', 'Échanger le fou blanc par ...Fd6 ou ...Ch5.'] },
        plans: ['Blancs : Ff4, e3, Cf3, c3, Cbd2, Fd3, O-O, Ce5.', 'Noirs : ...c5, ...Cc6, ...Db6, ...Fd6 et ...O-O.'],
        structure: 'Pyramide solide c3-d4-e3 avec le fou à l’extérieur.',
        mistake: 'Jouer en pilote automatique : le système ne marche que si l’on réagit au schéma noir.',
      },
      fa: {
        summary: 'سیستمی قابل‌اعتماد: فیل خانه‌سیاه پیش از e3 به f4 می‌رود و سپس سفید مثلث c3-d4-e3 را می‌سازد.',
        ideas: { w: ['تقریباً در برابر هر چیزی همین چیدمان.', 'حمله در جناح شاه با Ne5، Qf3 یا Qh4 و g4.'], b: ['با ...c5 به مرکز ضربه بزن و با ...Qb6 به b2 فشار بیاور.', 'فیل سفید را با ...Bd6 یا ...Nh5 تعویض کن.'] },
        plans: ['سفید: Bf4، e3، Nf3، c3، Nbd2، Bd3، قلعه و Ne5.', 'سیاه: ...c5، ...Nc6، ...Qb6، ...Bd6 و قلعه.'],
        structure: 'هرم محکم c3-d4-e3 با فیل بیرون از آن.',
        mistake: 'بازی خودکار: سیستم فقط وقتی کار می‌کند که به چیدمان خاص سیاه واکنش نشان دهی.',
      },
    },
  },

  colle: {
    variations: [
      { name: 'Colle-Koltanowski (e4 break)', moves: 'd4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3 Nc6 Nbd2 Bd6 O-O O-O dxc5 Bxc5 e4' },
      { name: 'Colle-Zukertort (b3)', moves: 'd4 d5 Nf3 Nf6 e3 e6 Bd3 c5 b3 Nc6 O-O Bd6 Bb2 O-O Nbd2' },
      { name: 'vs ...g6', moves: 'd4 Nf6 Nf3 g6 e3 Bg7 Bd3 O-O O-O d6 c3 Nbd7' },
    ],
    traps: [
      {
        name: 'Greek gift on h7',
        moves: 'd4 d5 Nf3 Nf6 e3 e6 Bd3 Bd6 Nbd2 O-O e4 dxe4 Nxe4 Nxe4 Bxe4 Nd7 Bxh7+ Kxh7 Ng5+',
        text: {
          en: 'With Bd3, Nf3 and the e4 break, Bxh7+ and Ng5+ is a classic attacking pattern against a careless king.',
          fr: 'Avec Fd3, Cf3 et la rupture e4, Fxh7+ et Cg5+ est un schéma d’attaque classique contre un roi négligent.',
          fa: 'با Bd3، Nf3 و ضربه‌ی e4، الگوی Bxh7+ و Ng5+ حمله‌ای کلاسیک علیه شاه بی‌دقت است.',
        },
      },
    ],
    text: {
      en: {
        summary: 'A simple, sound set-up with e3, Bd3, Nbd2 and c3, preparing the e4 break to open lines against Black\'s king.',
        ideas: { w: ['Prepare e4 with Nbd2 and Re1 or Qc2.', 'Aim the d3 bishop at h7.'], b: ['Hit back with ...c5 and ...Nc6.', 'Develop the c8 bishop actively before ...e6 if possible.'] },
        plans: ['White: e3, Bd3, c3, Nbd2, O-O, Re1/Qc2, e4.', 'Black: ...c5, ...Nc6, ...Bd6, ...O-O, ...Qc7.'],
        structure: 'A compact centre that opens with e4.',
        mistake: 'Forgetting the e4 break: without it, the Colle is just passive.',
      },
      fr: {
        summary: 'Un schéma simple et sain avec e3, Fd3, Cbd2 et c3, préparant la rupture e4 pour ouvrir des lignes vers le roi noir.',
        ideas: { w: ['Préparer e4 par Cbd2 et Te1 ou Dc2.', 'Pointer le fou d3 vers h7.'], b: ['Répondre par ...c5 et ...Cc6.', 'Sortir le fou c8 activement avant ...e6 si possible.'] },
        plans: ['Blancs : e3, Fd3, c3, Cbd2, O-O, Te1/Dc2, e4.', 'Noirs : ...c5, ...Cc6, ...Fd6, ...O-O, ...Dc7.'],
        structure: 'Un centre compact qui s’ouvre par e4.',
        mistake: 'Oublier la rupture e4 : sans elle, la Colle est juste passive.',
      },
      fa: {
        summary: 'چیدمانی ساده و سالم با e3، Bd3، Nbd2 و c3 که ضربه‌ی e4 را برای باز کردن خط‌ها علیه شاه سیاه آماده می‌کند.',
        ideas: { w: ['e4 را با Nbd2 و Re1 یا Qc2 آماده کن.', 'فیل d3 را به h7 نشانه بگیر.'], b: ['با ...c5 و ...Nc6 پاسخ بده.', 'در صورت امکان فیل c8 را پیش از ...e6 فعال کن.'] },
        plans: ['سفید: e3، Bd3، c3، Nbd2، قلعه، Re1 یا Qc2 و e4.', 'سیاه: ...c5، ...Nc6، ...Bd6، قلعه و ...Qc7.'],
        structure: 'مرکزی فشرده که با e4 باز می‌شود.',
        mistake: 'فراموش کردن ضربه‌ی e4: بدون آن سیستم کوله فقط منفعل است.',
      },
    },
  },

  trompowsky: {
    variations: [
      { name: '2...e6 3.e4', moves: 'd4 Nf6 Bg5 e6 e4 h6 Bxf6 Qxf6 Nc3 d6 Qd2 g5' },
      { name: '2...Ne4', moves: 'd4 Nf6 Bg5 Ne4 Bf4 c5 f3 Qa5+ c3 Nf6 d5' },
      { name: '2...c5', moves: 'd4 Nf6 Bg5 c5 Bxf6 gxf6 d5 Qb6 Qc1 f5' },
    ],
    traps: [
      {
        name: 'The b2 pawn grab',
        moves: 'd4 Nf6 Bg5 c5 d5 Qb6 Nc3 Qxb2 Bd2 Qb6 e4',
        text: {
          en: 'Taking on b2 is playable but risky: White gets a big lead in development and the b-file.',
          fr: 'Prendre en b2 est jouable mais risqué : les Blancs obtiennent une grosse avance de développement et la colonne b.',
          fa: 'گرفتن b2 ممکن ولی پرخطر است: سفید برتری بزرگ توسعه و ستون b را می‌گیرد.',
        },
      },
    ],
    text: {
      en: {
        summary: 'White hits the f6 knight at once with Bg5, ready to give the bishop to damage Black\'s pawns or to build a big centre with e4.',
        ideas: { w: ['Bxf6 doubles Black\'s pawns.', 'Follow with e4 and Nc3 for a strong centre.'], b: ['Bishop pair after Bxf6.', 'Counter with ...c5 and ...Qb6 against b2.'] },
        plans: ['White: Bg5, e4, Nc3, Qd2, O-O-O.', 'Black: ...e6, ...h6, ...c5 or ...d5, and the bishop pair.'],
        structure: 'Often doubled f-pawns for Black or a broad White centre.',
        mistake: 'Retreating the bishop aimlessly: decide early between Bxf6 and Bf4.',
      },
      fr: {
        summary: 'Les Blancs attaquent le cavalier f6 tout de suite par Fg5, prêts à donner le fou pour abîmer les pions noirs ou à bâtir un grand centre par e4.',
        ideas: { w: ['Fxf6 double les pions noirs.', 'Suivre par e4 et Cc3 pour un centre fort.'], b: ['Paire de fous après Fxf6.', 'Contrer par ...c5 et ...Db6 contre b2.'] },
        plans: ['Blancs : Fg5, e4, Cc3, Dd2, O-O-O.', 'Noirs : ...e6, ...h6, ...c5 ou ...d5, et la paire de fous.'],
        structure: 'Souvent des pions f doublés pour les Noirs ou un large centre blanc.',
        mistake: 'Reculer le fou sans but : décidez tôt entre Fxf6 et Ff4.',
      },
      fa: {
        summary: 'سفید فوراً با Bg5 به اسب f6 حمله می‌کند تا فیل را برای خراب کردن پیاده‌های سیاه بدهد یا با e4 مرکزی بزرگ بسازد.',
        ideas: { w: ['Bxf6 پیاده‌های سیاه را دوبله می‌کند.', 'با e4 و Nc3 مرکزی قوی بساز.'], b: ['جفت فیل پس از Bxf6.', 'با ...c5 و ...Qb6 علیه b2 ضدحمله کن.'] },
        plans: ['سفید: Bg5، e4، Nc3، Qd2 و قلعه‌ی بزرگ.', 'سیاه: ...e6، ...h6، ...c5 یا ...d5 و جفت فیل.'],
        structure: 'اغلب پیاده‌های دوبله‌ی f برای سیاه یا مرکز پهن سفید.',
        mistake: 'عقب کشیدن بی‌هدف فیل: زود بین Bxf6 و Bf4 تصمیم بگیر.',
      },
    },
  },

  catalan: {
    variations: [
      { name: 'Open Catalan 7.Qc2', moves: 'd4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O dxc4 Qc2 a6 Qxc4 b5 Qc2 Bb7' },
      { name: 'Closed Catalan', moves: 'd4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O c6 Qc2 Nbd7 Nbd2 b6' },
      { name: 'Open 4...dxc4 5.Nf3', moves: 'd4 Nf6 c4 e6 g3 d5 Bg2 dxc4 Nf3 c5 O-O Nc6 Qa4' },
    ],
    traps: [
      {
        name: 'The long-diagonal pin',
        moves: 'd4 Nf6 c4 e6 g3 d5 Bg2 dxc4 Nf3 Nc6 Qa4 Bb4+ Bd2 Nd5 Bxb4 Nxb4 O-O',
        text: {
          en: 'The g2 bishop pins along the long diagonal: a black knight or rook on c6 or a8 often falls.',
          fr: 'Le fou g2 cloue sur la grande diagonale : un cavalier ou une tour noire en c6 ou a8 tombe souvent.',
          fa: 'فیل g2 روی قطر بلند آچمز می‌کند: اسب یا رخ سیاه روی c6 یا a8 اغلب از دست می‌رود.',
        },
      },
    ],
    text: {
      en: {
        summary: 'A Queen\'s Gambit with a g2 fianchetto: long-term pressure on the long diagonal and the queenside. A favourite of world champions.',
        ideas: { w: ['The g2 bishop dominates the long diagonal.', 'Regain c4 and press on the queenside.'], b: ['Take on c4 and hold with ...b5, or play the solid Closed lines.', 'Free the c8 bishop with ...b6 or ...Bb7.'] },
        plans: ['White: g3, Bg2, O-O, Qc2, Rd1, Ne5.', 'Black: ...dxc4, ...a6, ...b5, ...Bb7 or ...c6, ...Nbd7, ...b6.'],
        structure: 'Queen\'s Gambit centre with a kingside fianchetto for White.',
        mistake: 'Neglecting the long diagonal as Black: pieces on the a8-h1 line become tactical targets.',
      },
      fr: {
        summary: 'Un Gambit dame avec fianchetto en g2 : pression durable sur la grande diagonale et l’aile dame. Un favori des champions du monde.',
        ideas: { w: ['Le fou g2 domine la grande diagonale.', 'Reprendre c4 et presser à l’aile dame.'], b: ['Prendre en c4 et tenir par ...b5, ou jouer les lignes fermées solides.', 'Libérer le fou c8 par ...b6 ou ...Fb7.'] },
        plans: ['Blancs : g3, Fg2, O-O, Dc2, Td1, Ce5.', 'Noirs : ...dxc4, ...a6, ...b5, ...Fb7 ou ...c6, ...Cbd7, ...b6.'],
        structure: 'Centre de Gambit dame avec un fianchetto blanc à l’aile roi.',
        mistake: 'Négliger la grande diagonale avec les Noirs : les pièces sur a8-h1 deviennent des cibles.',
      },
      fa: {
        summary: 'گامبیت وزیر با فیانکتوی g2: فشار درازمدت روی قطر بلند و جناح وزیر. محبوب قهرمانان جهان.',
        ideas: { w: ['فیل g2 بر قطر بلند مسلط است.', 'c4 را پس بگیر و در جناح وزیر فشار بیاور.'], b: ['c4 را بگیر و با ...b5 نگه دار، یا خط‌های بسته‌ی محکم را بازی کن.', 'فیل c8 را با ...b6 یا ...Bb7 آزاد کن.'] },
        plans: ['سفید: g3، Bg2، قلعه، Qc2، Rd1 و Ne5.', 'سیاه: ...dxc4، ...a6، ...b5، ...Bb7 یا ...c6، ...Nbd7 و ...b6.'],
        structure: 'مرکز گامبیت وزیر با فیانکتوی سفید در جناح شاه.',
        mistake: 'نادیده گرفتن قطر بلند با سیاه: مهره‌های روی خط a8-h1 هدف تاکتیکی می‌شوند.',
      },
    },
  },
};
