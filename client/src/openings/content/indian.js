// Teaching content for the Indian defences, the Dutch and the flank openings.
export default {
  'kings-indian': {
    variations: [
      { name: 'Classical Mar del Plata', moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 Ne1 Nd7 f3 f5' },
      { name: 'Sämisch (f3)', moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 e5 d5 Nh5 Qd2 f5' },
      { name: 'Fianchetto (g3)', moves: 'd4 Nf6 c4 g6 Nf3 Bg7 g3 O-O Bg2 d6 O-O Nbd7 Nc3 e5 e4' },
    ],
    traps: [
      {
        name: 'Taking on e5 too early',
        moves: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 dxe5 dxe5 Qxd8 Rxd8 Bg5 Re8',
        text: {
          en: 'The queen trade with dxe5 is harmless for Black if handled calmly: ...Re8 and ...Nbd7 hold e5.',
          fr: 'L’échange des dames par dxe5 est inoffensif si les Noirs restent calmes : ...Te8 et ...Cbd7 tiennent e5.',
          fa: 'تعویض وزیرها با dxe5 اگر سیاه آرام بماند بی‌خطر است: ...Re8 و ...Nbd7 از e5 دفاع می‌کنند.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Black allows a big White centre, fianchettoes, castles, then strikes with ...e5. After d5, Black storms the kingside with ...f5.',
        ideas: { w: ['Space and a queenside attack with c5.', 'Block the centre with d5 and play on the wing.'], b: ['Kingside pawn storm ...f5-f4-g5-g4.', 'The g7 bishop wakes up when the centre opens.'] },
        plans: ['White: Be2, O-O, d5, Ne1, f3, c5 and the queenside break.', 'Black: ...e5, ...Nc6-e7, ...Nd7, ...f5, ...f4, ...g5.'],
        structure: 'Locked centre after d5: a race between the wings.',
        mistake: 'Playing slow moves as Black in the race: every tempo counts on the kingside.',
      },
      fr: {
        summary: 'Les Noirs laissent un grand centre blanc, fianchettent, roquent, puis frappent par ...e5. Après d5, ils lancent l’assaut à l’aile roi par ...f5.',
        ideas: { w: ['Espace et attaque à l’aile dame par c5.', 'Bloquer le centre par d5 et jouer sur l’aile.'], b: ['Avalanche de pions ...f5-f4-g5-g4.', 'Le fou g7 se réveille quand le centre s’ouvre.'] },
        plans: ['Blancs : Fe2, O-O, d5, Ce1, f3, c5 et la rupture à l’aile dame.', 'Noirs : ...e5, ...Cc6-e7, ...Cd7, ...f5, ...f4, ...g5.'],
        structure: 'Centre bloqué après d5 : une course entre les ailes.',
        mistake: 'Jouer des coups lents avec les Noirs dans la course : chaque temps compte à l’aile roi.',
      },
      fa: {
        summary: 'سیاه اجازه‌ی مرکز بزرگ به سفید می‌دهد، فیانکتو و قلعه می‌کند و سپس با ...e5 ضربه می‌زند. پس از d5 با ...f5 به جناح شاه هجوم می‌برد.',
        ideas: { w: ['فضا و حمله در جناح وزیر با c5.', 'مرکز را با d5 ببند و در جناح بازی کن.'], b: ['هجوم پیاده‌ای ...f5-f4-g5-g4.', 'فیل g7 وقتی مرکز باز شود بیدار می‌شود.'] },
        plans: ['سفید: Be2، قلعه، d5، Ne1، f3، c5 و ضربه در جناح وزیر.', 'سیاه: ...e5، ...Nc6-e7، ...Nd7، ...f5، ...f4 و ...g5.'],
        structure: 'مرکز قفل‌شده پس از d5: مسابقه‌ی دو جناح.',
        mistake: 'حرکات کند با سیاه در مسابقه: هر زمان در جناح شاه مهم است.',
      },
    },
  },

  'nimzo-indian': {
    variations: [
      { name: 'Rubinstein 4.e3', moves: 'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5 O-O Nc6 a3 Bxc3 bxc3 dxc4 Bxc4 Qc7' },
      { name: 'Classical 4.Qc2', moves: 'd4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Bxc3+ Qxc3 b6 Bg5 Bb7 f3 h6 Bh4 d5' },
      { name: 'Sämisch 4.a3', moves: 'd4 Nf6 c4 e6 Nc3 Bb4 a3 Bxc3+ bxc3 c5 f3 d5 e3 O-O' },
    ],
    traps: [
      {
        name: 'Forgetting the e4 square',
        moves: 'd4 Nf6 c4 e6 Nc3 Bb4 Nf3 O-O e3 d5 Bd3 c5 O-O Nc6 a3 Bxc3 bxc3 dxc4 Bxc4 Qc7',
        text: {
          en: 'Black\'s whole set-up fights for e4: if White achieves e4 with doubled c-pawns supported, the bishop pair takes over.',
          fr: 'Tout le schéma noir lutte pour e4 : si les Blancs obtiennent e4 avec leurs pions c soutenus, la paire de fous prend le dessus.',
          fa: 'تمام چیدمان سیاه برای e4 می‌جنگد: اگر سفید با پشتیبانی پیاده‌های c به e4 برسد، جفت فیل مسلط می‌شود.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Black pins the c3 knight to stop e4, ready to give the bishop to double White\'s c-pawns. Flexible and deeply strategic.',
        ideas: { w: ['Bishop pair and a big centre with f3 and e4.', 'Avoid doubled pawns with Qc2.'], b: ['Control e4 with ...Bb4, ...b6, ...Bb7 or ...d5.', 'Target doubled c-pawns with ...c5, ...Nc6, ...Na5.'] },
        plans: ['White: e3, Bd3, Nf3/Ne2, O-O, e4 or a3 for the bishop pair.', 'Black: ...O-O, ...d5/...b6, ...c5, ...Bxc3, ...Nc6.'],
        structure: 'Often doubled c-pawns for White in exchange for the bishop pair.',
        mistake: 'Giving up the bishop without a target: the trade on c3 needs a follow-up.',
      },
      fr: {
        summary: 'Les Noirs clouent le cavalier c3 pour empêcher e4, prêts à donner le fou pour doubler les pions c. Souple et très stratégique.',
        ideas: { w: ['Paire de fous et grand centre avec f3 et e4.', 'Éviter les pions doublés par Dc2.'], b: ['Contrôler e4 par ...Fb4, ...b6, ...Fb7 ou ...d5.', 'Viser les pions c doublés par ...c5, ...Cc6, ...Ca5.'] },
        plans: ['Blancs : e3, Fd3, Cf3/Ce2, O-O, e4 ou a3 pour la paire de fous.', 'Noirs : ...O-O, ...d5/...b6, ...c5, ...Fxc3, ...Cc6.'],
        structure: 'Souvent des pions c doublés pour les Blancs contre la paire de fous.',
        mistake: 'Donner le fou sans cible : l’échange en c3 doit avoir une suite.',
      },
      fa: {
        summary: 'سیاه اسب c3 را آچمز می‌کند تا جلوی e4 را بگیرد و آماده است فیل را برای دوبله کردن پیاده‌های c بدهد. منعطف و عمیقاً استراتژیک.',
        ideas: { w: ['جفت فیل و مرکز بزرگ با f3 و e4.', 'با Qc2 از پیاده‌ی دوبله پرهیز کن.'], b: ['با ...Bb4، ...b6، ...Bb7 یا ...d5 خانه‌ی e4 را کنترل کن.', 'با ...c5، ...Nc6 و ...Na5 پیاده‌های دوبله‌ی c را هدف بگیر.'] },
        plans: ['سفید: e3، Bd3، Nf3 یا Ne2، قلعه، e4 یا a3 برای جفت فیل.', 'سیاه: قلعه، ...d5 یا ...b6، ...c5، ...Bxc3 و ...Nc6.'],
        structure: 'اغلب پیاده‌های دوبله‌ی c برای سفید در ازای جفت فیل.',
        mistake: 'دادن فیل بدون هدف: تعویض روی c3 به ادامه نیاز دارد.',
      },
    },
  },

  'queens-indian': {
    variations: [
      { name: 'Fianchetto 4...Ba6', moves: 'd4 Nf6 c4 e6 Nf3 b6 g3 Ba6 b3 Bb4+ Bd2 Be7 Bg2 c6 Bc3 d5 Ne5 Nfd7' },
      { name: 'Petrosian 4.a3', moves: 'd4 Nf6 c4 e6 Nf3 b6 a3 Bb7 Nc3 d5 cxd5 Nxd5 Qc2 Nxc3 bxc3 Be7' },
      { name: 'Fianchetto 4...Bb7', moves: 'd4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 Be7 O-O O-O Nc3 Ne4 Bd2' },
    ],
    traps: [
      {
        name: 'The long-diagonal battle',
        moves: 'd4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 Be7 O-O O-O Nc3 Ne4 Qc2 Nxc3 Qxc3',
        text: {
          en: 'Both bishops fight on the long diagonal: trades on e4 and c3 decide who controls it.',
          fr: 'Les deux fous se battent sur la grande diagonale : les échanges en e4 et c3 décident qui la contrôle.',
          fa: 'هر دو فیل روی قطر بلند می‌جنگند: تعویض‌ها روی e4 و c3 تعیین می‌کنند چه کسی آن را کنترل کند.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Black controls e4 from a distance with a fianchettoed bishop on b7 (or a6) and a solid ...e6 structure.',
        ideas: { w: ['Fianchetto on g2 to contest the long diagonal.', 'Gain space with d5 or e4 when possible.'], b: ['Control e4 with ...Bb7, ...Ne4.', 'Solid ...d5 or flexible ...d6 set-ups.'] },
        plans: ['White: g3, Bg2, O-O, Nc3, Qc2, e4.', 'Black: ...b6, ...Bb7/...Ba6, ...Be7, ...O-O, ...d5 or ...c5.'],
        structure: 'A solid, flexible centre; the fight is over the e4 square.',
        mistake: 'Letting White play e4 for free: the whole opening is about stopping it.',
      },
      fr: {
        summary: 'Les Noirs contrôlent e4 à distance avec un fou fianchetté en b7 (ou a6) et une structure solide ...e6.',
        ideas: { w: ['Fianchetto en g2 pour contester la grande diagonale.', 'Gagner de l’espace par d5 ou e4 si possible.'], b: ['Contrôler e4 par ...Fb7, ...Ce4.', 'Schémas solides ...d5 ou souples ...d6.'] },
        plans: ['Blancs : g3, Fg2, O-O, Cc3, Dc2, e4.', 'Noirs : ...b6, ...Fb7/...Fa6, ...Fe7, ...O-O, ...d5 ou ...c5.'],
        structure: 'Un centre solide et souple ; la lutte porte sur la case e4.',
        mistake: 'Laisser les Blancs jouer e4 gratuitement : toute l’ouverture vise à l’empêcher.',
      },
      fa: {
        summary: 'سیاه با فیل فیانکتوشده روی b7 (یا a6) و ساختار محکم ...e6 از دور خانه‌ی e4 را کنترل می‌کند.',
        ideas: { w: ['فیانکتو روی g2 برای مبارزه بر قطر بلند.', 'در صورت امکان با d5 یا e4 فضا بگیر.'], b: ['با ...Bb7 و ...Ne4 خانه‌ی e4 را کنترل کن.', 'چیدمان محکم ...d5 یا منعطف ...d6.'] },
        plans: ['سفید: g3، Bg2، قلعه، Nc3، Qc2 و e4.', 'سیاه: ...b6، ...Bb7 یا ...Ba6، ...Be7، قلعه، ...d5 یا ...c5.'],
        structure: 'مرکزی محکم و منعطف؛ نبرد بر سر خانه‌ی e4 است.',
        mistake: 'اجازه‌ی e4 مجانی به سفید: تمام گشایش برای جلوگیری از آن است.',
      },
    },
  },

  grunfeld: {
    variations: [
      { name: 'Exchange, Modern (Nf3)', moves: 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 Be3 Qa5 Qd2 O-O Rc1' },
      { name: 'Exchange, Classical (Bc4)', moves: 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Bc4 c5 Ne2 Nc6 Be3 O-O O-O' },
      { name: 'Russian System (Qb3)', moves: 'd4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Qb3 dxc4 Qxc4 O-O e4 Bg4 Be3 Nfd7' },
    ],
    traps: [
      {
        name: 'The d4 pawn under fire',
        moves: 'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 Be3 Qa5 Qd2 O-O Rc1 cxd4 cxd4 Qxd2+ Kxd2',
        text: {
          en: 'In the Exchange lines every Black piece aims at d4: White must keep it defended or simplify into a good endgame.',
          fr: 'Dans les lignes d’échange, chaque pièce noire vise d4 : les Blancs doivent le garder défendu ou simplifier vers une bonne finale.',
          fa: 'در خط‌های تعویضی همه‌ی مهره‌های سیاه d4 را نشانه گرفته‌اند: سفید باید آن را حفظ کند یا به آخربازی خوب ساده کند.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Black lets White build a big centre with e4, then attacks it with the g7 bishop, ...c5 and piece pressure on d4.',
        ideas: { w: ['Big centre and a passed d-pawn in the long run.', 'Kingside attack with h4-h5 in some lines.'], b: ['Pressure on d4 with ...Bg7, ...c5, ...Nc6, ...Bg4.', 'Queenside majority in the endgame.'] },
        plans: ['White: e4, Nf3 or Bc4-Ne2, Be3, Rc1, d5.', 'Black: ...Bg7, ...c5, ...O-O, ...Nc6, ...Bg4 and ...cxd4.'],
        structure: 'White has a classical c3-d4-e4 centre; Black has a queenside majority.',
        mistake: 'Passive play as Black: without constant pressure, the White centre rolls forward.',
      },
      fr: {
        summary: 'Les Noirs laissent les Blancs bâtir un grand centre par e4, puis l’attaquent avec le fou g7, ...c5 et la pression des pièces sur d4.',
        ideas: { w: ['Grand centre et pion d passé à long terme.', 'Attaque à l’aile roi par h4-h5 dans certaines lignes.'], b: ['Pression sur d4 par ...Fg7, ...c5, ...Cc6, ...Fg4.', 'Majorité à l’aile dame en finale.'] },
        plans: ['Blancs : e4, Cf3 ou Fc4-Ce2, Fe3, Tc1, d5.', 'Noirs : ...Fg7, ...c5, ...O-O, ...Cc6, ...Fg4 et ...cxd4.'],
        structure: 'Les Blancs ont un centre classique c3-d4-e4 ; les Noirs une majorité à l’aile dame.',
        mistake: 'Jouer passivement avec les Noirs : sans pression constante, le centre blanc avance.',
      },
      fa: {
        summary: 'سیاه اجازه می‌دهد سفید با e4 مرکزی بزرگ بسازد و سپس با فیل g7، ...c5 و فشار مهره‌ها بر d4 به آن حمله می‌کند.',
        ideas: { w: ['مرکز بزرگ و پیاده‌ی رونده‌ی d در درازمدت.', 'در برخی خط‌ها حمله در جناح شاه با h4-h5.'], b: ['فشار بر d4 با ...Bg7، ...c5، ...Nc6 و ...Bg4.', 'اکثریت جناح وزیر در آخربازی.'] },
        plans: ['سفید: e4، Nf3 یا Bc4-Ne2، Be3، Rc1 و d5.', 'سیاه: ...Bg7، ...c5، قلعه، ...Nc6، ...Bg4 و ...cxd4.'],
        structure: 'سفید مرکز کلاسیک c3-d4-e4 دارد؛ سیاه اکثریت جناح وزیر.',
        mistake: 'بازی منفعل با سیاه: بدون فشار مداوم، مرکز سفید پیش می‌رود.',
      },
    },
  },

  benoni: {
    variations: [
      { name: 'Classical (Nf3, Be2)', moves: 'd4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 Nf3 Bg7 Be2 O-O O-O Re8 Nd2 Na6' },
      { name: 'Taimanov (f4, Bb5+)', moves: 'd4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 f4 Bg7 Bb5+ Nfd7 a4' },
      { name: 'Fianchetto (g3)', moves: 'd4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 Nf3 g6 g3 Bg7 Bg2 O-O O-O a6' },
    ],
    traps: [
      {
        name: 'The e5 break crushes',
        moves: 'd4 Nf6 c4 c5 d5 e6 Nc3 exd5 cxd5 d6 e4 g6 f4 Bg7 e5 Nfd7 Nb5 dxe5 Nd6+',
        text: {
          en: 'In the f4 lines, e5 and Nb5-d6 can hit Black before castling. Precise move order is vital.',
          fr: 'Dans les lignes f4, e5 et Cb5-d6 peuvent frapper les Noirs avant le roque. L’ordre des coups est vital.',
          fa: 'در خط‌های f4، حرکت e5 و Nb5-d6 می‌تواند پیش از قلعه به سیاه ضربه بزند. ترتیب دقیق حرکات حیاتی است.',
        },
      },
    ],
    text: {
      en: {
        summary: 'An unbalanced structure: Black has a queenside majority and the long diagonal against White\'s central majority.',
        ideas: { w: ['Push e4-e5 with the central majority.', 'Restrict Black with a4 and Nd2-c4.'], b: ['Queenside majority with ...a6, ...b5.', 'Pressure on e4 and the long diagonal.'] },
        plans: ['White: e4, Nf3, Be2, O-O, Nd2, a4, f4 and e5.', 'Black: ...g6, ...Bg7, ...O-O, ...Re8, ...a6, ...Nbd7, ...b5.'],
        structure: 'White has d5 and e4 against Black\'s c5 and d6.',
        mistake: 'Allowing e5 without counterplay: the centre breakthrough is usually decisive.',
      },
      fr: {
        summary: 'Une structure déséquilibrée : majorité noire à l’aile dame et grande diagonale contre la majorité centrale blanche.',
        ideas: { w: ['Pousser e4-e5 avec la majorité centrale.', 'Restreindre les Noirs par a4 et Cd2-c4.'], b: ['Majorité à l’aile dame par ...a6, ...b5.', 'Pression sur e4 et la grande diagonale.'] },
        plans: ['Blancs : e4, Cf3, Fe2, O-O, Cd2, a4, f4 et e5.', 'Noirs : ...g6, ...Fg7, ...O-O, ...Te8, ...a6, ...Cbd7, ...b5.'],
        structure: 'Les Blancs ont d5 et e4 contre c5 et d6 des Noirs.',
        mistake: 'Permettre e5 sans contre-jeu : la percée centrale est souvent décisive.',
      },
      fa: {
        summary: 'ساختاری نامتعادل: سیاه اکثریت جناح وزیر و قطر بلند را در برابر اکثریت مرکزی سفید دارد.',
        ideas: { w: ['با اکثریت مرکزی e4-e5 را پیش ببر.', 'با a4 و Nd2-c4 سیاه را محدود کن.'], b: ['اکثریت جناح وزیر با ...a6 و ...b5.', 'فشار بر e4 و قطر بلند.'] },
        plans: ['سفید: e4، Nf3، Be2، قلعه، Nd2، a4، f4 و e5.', 'سیاه: ...g6، ...Bg7، قلعه، ...Re8، ...a6، ...Nbd7 و ...b5.'],
        structure: 'سفید d5 و e4 دارد در برابر c5 و d6 سیاه.',
        mistake: 'اجازه‌ی e5 بدون ضدبازی: رخنه‌ی مرکزی معمولاً قاطع است.',
      },
    },
  },

  benko: {
    variations: [
      { name: 'Fully accepted', moves: 'd4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6 Bxa6 Nc3 d6 e4 Bxf1 Kxf1 g6 g3 Bg7 Kg2 O-O' },
      { name: 'Declined 5.b6', moves: 'd4 Nf6 c4 c5 d5 b5 cxb5 a6 b6 Qxb6 Nc3 d6 e4 g6' },
      { name: 'Declined 4.Nf3', moves: 'd4 Nf6 c4 c5 d5 b5 Nf3 g6 cxb5 a6 b6 d6' },
    ],
    traps: [
      {
        name: 'Queenside pressure wins material',
        moves: 'd4 Nf6 c4 c5 d5 b5 cxb5 a6 bxa6 Bxa6 Nc3 d6 e4 Bxf1 Kxf1 g6 g3 Bg7 Kg2 O-O Nf3 Nbd7 Re1 Qa5',
        text: {
          en: 'Rooks on a8 and b8, the queen on a5 and the g7 bishop: White\'s a2 and b2 pawns come under fire.',
          fr: 'Tours en a8 et b8, dame en a5 et fou g7 : les pions a2 et b2 sont sous le feu.',
          fa: 'رخ‌ها روی a8 و b8، وزیر روی a5 و فیل g7: پیاده‌های a2 و b2 سفید زیر آتش‌اند.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Black gives a pawn for lasting pressure on the open a- and b-files and the long diagonal. Easy to play, hard to meet.',
        ideas: { w: ['Keep the extra pawn and consolidate the queenside.', 'Use the central space with e4-e5 ideas.'], b: ['Rooks on the a- and b-files.', 'The g7 bishop and a knight on b4 or c5 pile pressure.'] },
        plans: ['White: e4, Kg2 after Bxf1, Nf3, Re1, Qc2, a4.', 'Black: ...Bxa6, ...g6, ...Bg7, ...O-O, ...Nbd7, ...Qa5, ...Rfb8.'],
        structure: 'White has an extra pawn; Black has open a- and b-files.',
        mistake: 'Hurrying to win the pawn back as Black: the pressure is worth more than the pawn.',
      },
      fr: {
        summary: 'Les Noirs donnent un pion pour une pression durable sur les colonnes a et b et la grande diagonale. Facile à jouer, difficile à affronter.',
        ideas: { w: ['Garder le pion et consolider l’aile dame.', 'Utiliser l’espace central avec e4-e5.'], b: ['Tours sur les colonnes a et b.', 'Le fou g7 et un cavalier en b4 ou c5 accumulent la pression.'] },
        plans: ['Blancs : e4, Rg2 après Fxf1, Cf3, Te1, Dc2, a4.', 'Noirs : ...Fxa6, ...g6, ...Fg7, ...O-O, ...Cbd7, ...Da5, ...Tfb8.'],
        structure: 'Les Blancs ont un pion de plus ; les Noirs les colonnes a et b ouvertes.',
        mistake: 'Se précipiter pour regagner le pion : la pression vaut plus que le pion.',
      },
      fa: {
        summary: 'سیاه پیاده‌ای می‌دهد تا فشار پایدار بر ستون‌های باز a و b و قطر بلند داشته باشد. بازی‌اش آسان و مقابله با آن سخت است.',
        ideas: { w: ['پیاده‌ی اضافه را نگه دار و جناح وزیر را تحکیم کن.', 'با ایده‌های e4-e5 از فضای مرکزی استفاده کن.'], b: ['رخ‌ها روی ستون‌های a و b.', 'فیل g7 و اسبی روی b4 یا c5 فشار را بیشتر می‌کنند.'] },
        plans: ['سفید: e4، Kg2 پس از Bxf1، Nf3، Re1، Qc2 و a4.', 'سیاه: ...Bxa6، ...g6، ...Bg7، قلعه، ...Nbd7، ...Qa5 و ...Rfb8.'],
        structure: 'سفید یک پیاده بیشتر دارد؛ سیاه ستون‌های باز a و b.',
        mistake: 'عجله برای پس گرفتن پیاده با سیاه: فشار از پیاده ارزشمندتر است.',
      },
    },
  },

  dutch: {
    variations: [
      { name: 'Stonewall', moves: 'd4 f5 g3 Nf6 Bg2 e6 Nf3 d5 O-O Bd6 c4 c6 b3 Qe7 Ne5 O-O' },
      { name: 'Leningrad', moves: 'd4 f5 g3 Nf6 Bg2 g6 Nf3 Bg7 O-O O-O c4 d6 Nc3 Qe8' },
      { name: 'Classical', moves: 'd4 f5 g3 Nf6 Bg2 e6 Nf3 Be7 O-O O-O c4 d6 Nc3 Qe8' },
    ],
    traps: [
      {
        name: 'The early Qh5+ / Bg5 traps',
        moves: 'd4 f5 Bg5 g6 Nc3 Nf6 Bxf6 exf6 e4',
        text: {
          en: 'The e8-h5 diagonal is weak after ...f5: watch for Qh5+ and e4 breaks before you are developed.',
          fr: 'La diagonale e8-h5 est faible après ...f5 : surveillez Dh5+ et la rupture e4 avant d’être développé.',
          fa: 'قطر e8-h5 پس از ...f5 ضعیف است: پیش از توسعه مراقب Qh5+ و ضربه‌ی e4 باش.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Black plays ...f5 to control e4 and fight for the initiative. The Stonewall builds a d5-e6-f5 wall and aims at the king.',
        ideas: { w: ['Exploit the weak e5 and e6 squares.', 'Break with e4 to open lines.'], b: ['Control e4 and attack on the kingside.', 'Knight to e4 and queen to h5 or e8-h5.'] },
        plans: ['White: g3, Bg2, O-O, c4, b3, Ba3 or Ne5.', 'Black: ...Nf6, ...e6, ...d5, ...Bd6, ...O-O, ...Ne4, ...Qe8-h5.'],
        structure: 'In the Stonewall, a hole on e5 for White and a bad c8 bishop for Black.',
        mistake: 'Ignoring the e5 hole: White\'s knight there can dominate the game.',
      },
      fr: {
        summary: 'Les Noirs jouent ...f5 pour contrôler e4 et lutter pour l’initiative. Le Stonewall bâtit un mur d5-e6-f5 et vise le roi.',
        ideas: { w: ['Exploiter les cases faibles e5 et e6.', 'Rompre par e4 pour ouvrir des lignes.'], b: ['Contrôler e4 et attaquer à l’aile roi.', 'Cavalier en e4 et dame en h5 ou e8-h5.'] },
        plans: ['Blancs : g3, Fg2, O-O, c4, b3, Fa3 ou Ce5.', 'Noirs : ...Cf6, ...e6, ...d5, ...Fd6, ...O-O, ...Ce4, ...De8-h5.'],
        structure: 'Dans le Stonewall, un trou en e5 pour les Blancs et un mauvais fou c8 pour les Noirs.',
        mistake: 'Ignorer le trou en e5 : un cavalier blanc y peut dominer la partie.',
      },
      fa: {
        summary: 'سیاه ...f5 را بازی می‌کند تا e4 را کنترل کند و برای ابتکار بجنگد. استون‌وال دیوار d5-e6-f5 را می‌سازد و شاه را نشانه می‌گیرد.',
        ideas: { w: ['از خانه‌های ضعیف e5 و e6 استفاده کن.', 'با e4 خط‌ها را باز کن.'], b: ['e4 را کنترل کن و در جناح شاه حمله کن.', 'اسب به e4 و وزیر به h5 یا مسیر e8-h5.'] },
        plans: ['سفید: g3، Bg2، قلعه، c4، b3 و Ba3 یا Ne5.', 'سیاه: ...Nf6، ...e6، ...d5، ...Bd6، قلعه، ...Ne4 و ...Qe8-h5.'],
        structure: 'در استون‌وال حفره‌ای روی e5 برای سفید و فیل بد c8 برای سیاه.',
        mistake: 'نادیده گرفتن حفره‌ی e5: اسب سفید آنجا می‌تواند بر بازی مسلط شود.',
      },
    },
  },

  english: {
    variations: [
      { name: 'Reversed Sicilian (g3)', moves: 'c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nb6 Nf3 Nc6 O-O Be7 d3 O-O' },
      { name: 'Symmetrical', moves: 'c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 Nf3 e6 O-O Nge7' },
      { name: 'Anglo-Indian (…Nf6)', moves: 'c4 Nf6 Nc3 e6 Nf3 d5 d4 Be7 Bf4 O-O e3' },
    ],
    traps: [
      {
        name: 'The long diagonal again',
        moves: 'c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nxc3 bxc3 Nc6 Rb1',
        text: {
          en: 'The g2 bishop and Rb1 pressure b7 and c6: careless queenside development drops pawns.',
          fr: 'Le fou g2 et Tb1 visent b7 et c6 : un développement négligent à l’aile dame perd des pions.',
          fa: 'فیل g2 و Rb1 به b7 و c6 فشار می‌آورند: توسعه‌ی بی‌دقت جناح وزیر پیاده می‌بازد.',
        },
      },
    ],
    text: {
      en: {
        summary: 'White controls d5 from the flank with c4 and often a g2 fianchetto. A Sicilian with an extra tempo, flexible and strategic.',
        ideas: { w: ['Control d5 and the long diagonal.', 'Queenside play with Rb1, b4-b5.'], b: ['Classical centre with ...e5 or symmetry with ...c5.', 'Kingside play when White goes queenside.'] },
        plans: ['White: Nc3, g3, Bg2, Nf3, O-O, d3, Rb1, b4.', 'Black: ...e5, ...Nc6, ...Nf6, ...d5 or ...g6/...Bg7.'],
        structure: 'Reversed Sicilian structures with an extra tempo for White.',
        mistake: 'Playing it like a 1.d4 opening: the English is about flank pressure, not occupying the centre.',
      },
      fr: {
        summary: 'Les Blancs contrôlent d5 par l’aile avec c4 et souvent un fianchetto en g2. Une Sicilienne avec un temps de plus, souple et stratégique.',
        ideas: { w: ['Contrôler d5 et la grande diagonale.', 'Jeu à l’aile dame par Tb1, b4-b5.'], b: ['Centre classique par ...e5 ou symétrie par ...c5.', 'Jeu à l’aile roi quand les Blancs vont à l’aile dame.'] },
        plans: ['Blancs : Cc3, g3, Fg2, Cf3, O-O, d3, Tb1, b4.', 'Noirs : ...e5, ...Cc6, ...Cf6, ...d5 ou ...g6/...Fg7.'],
        structure: 'Structures de Sicilienne inversée avec un temps de plus pour les Blancs.',
        mistake: 'La jouer comme une ouverture 1.d4 : l’Anglaise repose sur la pression par l’aile.',
      },
      fa: {
        summary: 'سفید با c4 و اغلب فیانکتوی g2 از جناح خانه‌ی d5 را کنترل می‌کند. سیسیلی با یک زمان بیشتر، منعطف و استراتژیک.',
        ideas: { w: ['کنترل d5 و قطر بلند.', 'بازی در جناح وزیر با Rb1 و b4-b5.'], b: ['مرکز کلاسیک با ...e5 یا تقارن با ...c5.', 'بازی در جناح شاه وقتی سفید به جناح وزیر می‌رود.'] },
        plans: ['سفید: Nc3، g3، Bg2، Nf3، قلعه، d3، Rb1 و b4.', 'سیاه: ...e5، ...Nc6، ...Nf6، ...d5 یا ...g6 و ...Bg7.'],
        structure: 'ساختارهای سیسیلی معکوس با یک زمان بیشتر برای سفید.',
        mistake: 'بازی کردن آن مثل گشایش 1.d4: انگلیسی درباره‌ی فشار از جناح است نه اشغال مرکز.',
      },
    },
  },

  reti: {
    variations: [
      { name: 'Double fianchetto', moves: 'Nf3 d5 c4 e6 g3 Nf6 Bg2 Be7 O-O O-O b3 c5 Bb2 Nc6 e3' },
      { name: 'Advance 2...d4', moves: 'Nf3 d5 c4 d4 e3 Nc6 exd4 Nxd4 Nxd4 Qxd4 Nc3' },
      { name: 'vs Slav set-up', moves: 'Nf3 d5 c4 c6 b3 Nf6 g3 Bf5 Bg2 e6 Bb2 Nbd7 O-O' },
    ],
    traps: [
      {
        name: 'Holding c4 with …b5',
        moves: 'Nf3 d5 c4 dxc4 e3 b5 a4 c6 axb5 cxb5 b3',
        text: {
          en: 'After ...dxc4, holding the pawn with ...b5 fails to a4 and b3: the queenside collapses.',
          fr: 'Après ...dxc4, tenir le pion par ...b5 échoue sur a4 et b3 : l’aile dame s’effondre.',
          fa: 'پس از ...dxc4، نگه داشتن پیاده با ...b5 در برابر a4 و b3 شکست می‌خورد: جناح وزیر فرو می‌ریزد.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Hypermodern chess: White attacks the centre from the wings with c4 and fianchettoed bishops instead of occupying it.',
        ideas: { w: ['Pressure d5 with c4 and the g2 bishop.', 'Double fianchetto to control the long diagonals.'], b: ['Classical centre with ...d5, ...e6 or ...c6.', 'Grab space with ...d4 when allowed.'] },
        plans: ['White: Nf3, c4, g3, Bg2, O-O, b3, Bb2, e3/d3.', 'Black: ...d5, ...Nf6, ...e6 or ...c6, ...Be7, ...O-O, ...c5.'],
        structure: 'Flexible; often transposes to the English, Catalan or QGD.',
        mistake: 'Drifting without a plan: the Réti needs a timely central break (d4 or e4).',
      },
      fr: {
        summary: 'Échecs hypermodernes : les Blancs attaquent le centre par les ailes avec c4 et des fous fianchettés au lieu de l’occuper.',
        ideas: { w: ['Presser d5 par c4 et le fou g2.', 'Double fianchetto pour contrôler les grandes diagonales.'], b: ['Centre classique par ...d5, ...e6 ou ...c6.', 'Prendre de l’espace par ...d4 si on le permet.'] },
        plans: ['Blancs : Cf3, c4, g3, Fg2, O-O, b3, Fb2, e3/d3.', 'Noirs : ...d5, ...Cf6, ...e6 ou ...c6, ...Fe7, ...O-O, ...c5.'],
        structure: 'Souple ; transpose souvent en Anglaise, Catalane ou GDR.',
        mistake: 'Dériver sans plan : la Réti exige une rupture centrale opportune (d4 ou e4).',
      },
      fa: {
        summary: 'شطرنج هایپرمدرن: سفید به‌جای اشغال مرکز، با c4 و فیل‌های فیانکتوشده از جناح‌ها به آن حمله می‌کند.',
        ideas: { w: ['با c4 و فیل g2 به d5 فشار بیاور.', 'فیانکتوی دوبل برای کنترل قطرهای بلند.'], b: ['مرکز کلاسیک با ...d5، ...e6 یا ...c6.', 'اگر اجازه داده شد با ...d4 فضا بگیر.'] },
        plans: ['سفید: Nf3، c4، g3، Bg2، قلعه، b3، Bb2 و e3 یا d3.', 'سیاه: ...d5، ...Nf6، ...e6 یا ...c6، ...Be7، قلعه و ...c5.'],
        structure: 'منعطف؛ اغلب به انگلیسی، کاتالان یا گامبیت وزیر ردشده تبدیل می‌شود.',
        mistake: 'سرگردانی بدون برنامه: رتی به ضربه‌ی مرکزی به‌موقع (d4 یا e4) نیاز دارد.',
      },
    },
  },

  bird: {
    variations: [
      { name: 'Leningrad set-up', moves: 'f4 d5 Nf3 Nf6 e3 g6 b3 Bg7 Bb2 O-O Be2 c5 O-O Nc6' },
      { name: 'Classical (…Bg4)', moves: 'f4 d5 Nf3 Nf6 e3 Bg4 Be2 e6 O-O Nbd7 b3 Bd6 Bb2' },
      { name: 'From\'s Gambit declined', moves: 'f4 e5 e4 exf4 Nf3 g5 h4 g4 Ng5' },
    ],
    traps: [
      {
        name: "From's Gambit: Lasker trap",
        moves: 'f4 e5 fxe5 d6 exd6 Bxd6 Nf3 g5 g3 g4 Nh4 Ne7 d4 Ng6 Nxg6 hxg6 Qd3 Rxh2',
        text: {
          en: 'Accepting From\'s Gambit carelessly opens the h-file and the dark squares around the White king.',
          fr: 'Accepter le Gambit From sans précaution ouvre la colonne h et les cases noires autour du roi blanc.',
          fa: 'پذیرفتن بی‌دقت گامبیت فروم ستون h و خانه‌های سیاه اطراف شاه سفید را باز می‌کند.',
        },
      },
    ],
    text: {
      en: {
        summary: 'White controls e5 with f4 and often fianchettoes on b2: a reversed Dutch with an extra tempo.',
        ideas: { w: ['Control e5 and attack on the kingside.', 'Bishop on b2 along the long diagonal.'], b: ['Strike with ...e5 (From\'s Gambit) or play ...d5 and ...c5.', 'Exploit the weakened e1-h4 diagonal.'] },
        plans: ['White: f4, Nf3, e3, b3, Bb2, Be2, O-O, Qe1-h4.', 'Black: ...d5, ...Nf6, ...g6/...e6, ...c5, ...Nc6.'],
        structure: 'Dutch-like structures with colours reversed.',
        mistake: 'Accepting From\'s Gambit without knowing it: the king can come under immediate attack.',
      },
      fr: {
        summary: 'Les Blancs contrôlent e5 par f4 et fianchettent souvent en b2 : une Hollandaise inversée avec un temps de plus.',
        ideas: { w: ['Contrôler e5 et attaquer à l’aile roi.', 'Fou en b2 sur la grande diagonale.'], b: ['Frapper par ...e5 (Gambit From) ou jouer ...d5 et ...c5.', 'Exploiter la diagonale affaiblie e1-h4.'] },
        plans: ['Blancs : f4, Cf3, e3, b3, Fb2, Fe2, O-O, De1-h4.', 'Noirs : ...d5, ...Cf6, ...g6/...e6, ...c5, ...Cc6.'],
        structure: 'Structures hollandaises avec les couleurs inversées.',
        mistake: 'Accepter le Gambit From sans le connaître : le roi peut subir une attaque immédiate.',
      },
      fa: {
        summary: 'سفید با f4 خانه‌ی e5 را کنترل می‌کند و اغلب روی b2 فیانکتو می‌کند: هلندی معکوس با یک زمان بیشتر.',
        ideas: { w: ['کنترل e5 و حمله در جناح شاه.', 'فیل b2 روی قطر بلند.'], b: ['با ...e5 (گامبیت فروم) ضربه بزن یا ...d5 و ...c5 بازی کن.', 'از قطر ضعیف‌شده‌ی e1-h4 استفاده کن.'] },
        plans: ['سفید: f4، Nf3، e3، b3، Bb2، Be2، قلعه و Qe1-h4.', 'سیاه: ...d5، ...Nf6، ...g6 یا ...e6، ...c5 و ...Nc6.'],
        structure: 'ساختارهای هلندی با رنگ‌های معکوس.',
        mistake: 'پذیرفتن گامبیت فروم بدون شناخت: شاه ممکن است فوراً زیر حمله برود.',
      },
    },
  },

  kia: {
    variations: [
      { name: 'vs French set-up', moves: 'Nf3 d5 g3 Nf6 Bg2 e6 O-O Be7 d3 O-O Nbd2 c5 e4 Nc6 Re1 b5 e5 Nd7' },
      { name: 'vs Sicilian (e4 c5)', moves: 'e4 c5 Nf3 e6 d3 Nc6 g3 d5 Nbd2 Nf6 Bg2 Be7 O-O O-O Re1' },
      { name: 'vs …c6 / …Bg4', moves: 'Nf3 d5 g3 Nf6 Bg2 c6 O-O Bg4 d3 Nbd7 Nbd2 e5 e4' },
    ],
    traps: [
      {
        name: 'The e5 wedge and the kingside attack',
        moves: 'Nf3 d5 g3 Nf6 Bg2 e6 O-O Be7 d3 O-O Nbd2 c5 e4 Nc6 Re1 b5 e5 Nd7 Nf1 a5 h4',
        text: {
          en: 'Once e5 is established, White\'s pieces swing to the kingside (Nf1-h2-g4, h4-h5). Black must race on the queenside.',
          fr: 'Une fois e5 installé, les pièces blanches basculent à l’aile roi (Cf1-h2-g4, h4-h5). Les Noirs doivent foncer à l’aile dame.',
          fa: 'وقتی e5 تثبیت شد، مهره‌های سفید به جناح شاه می‌روند (Nf1-h2-g4، h4-h5). سیاه باید در جناح وزیر مسابقه دهد.',
        },
      },
    ],
    text: {
      en: {
        summary: 'One universal set-up (Nf3, g3, Bg2, O-O, d3, Nbd2, e4) followed by e5 and a kingside attack. Little theory to learn.',
        ideas: { w: ['Same structure against everything.', 'Push e5 and attack with h4, Nf1-h2-g4.'], b: ['Queenside expansion with ...b5-b4, ...a5-a4.', 'Central break with ...d4 or ...e5.'] },
        plans: ['White: Nf3, g3, Bg2, O-O, d3, Nbd2, e4, Re1, e5, h4.', 'Black: ...d5, ...c5, ...Nc6, ...b5, ...a5.'],
        structure: 'A reversed King\'s Indian with an extra tempo.',
        mistake: 'Playing e5 too early: it needs Re1 and good support or it becomes a target.',
      },
      fr: {
        summary: 'Un schéma universel (Cf3, g3, Fg2, O-O, d3, Cbd2, e4) suivi de e5 et d’une attaque à l’aile roi. Peu de théorie.',
        ideas: { w: ['Même structure contre tout.', 'Pousser e5 et attaquer par h4, Cf1-h2-g4.'], b: ['Expansion à l’aile dame par ...b5-b4, ...a5-a4.', 'Rupture centrale par ...d4 ou ...e5.'] },
        plans: ['Blancs : Cf3, g3, Fg2, O-O, d3, Cbd2, e4, Te1, e5, h4.', 'Noirs : ...d5, ...c5, ...Cc6, ...b5, ...a5.'],
        structure: 'Une Est-Indienne inversée avec un temps de plus.',
        mistake: 'Jouer e5 trop tôt : il faut Te1 et un bon soutien, sinon le pion devient une cible.',
      },
      fa: {
        summary: 'یک چیدمان همه‌کاره (Nf3، g3، Bg2، قلعه، d3، Nbd2، e4) و سپس e5 و حمله در جناح شاه. تئوری کمی برای یادگیری.',
        ideas: { w: ['در برابر همه‌چیز همان ساختار.', 'e5 را پیش ببر و با h4 و Nf1-h2-g4 حمله کن.'], b: ['گسترش در جناح وزیر با ...b5-b4 و ...a5-a4.', 'ضربه‌ی مرکزی با ...d4 یا ...e5.'] },
        plans: ['سفید: Nf3، g3، Bg2، قلعه، d3، Nbd2، e4، Re1، e5 و h4.', 'سیاه: ...d5، ...c5، ...Nc6، ...b5 و ...a5.'],
        structure: 'هندی شاه معکوس با یک زمان بیشتر.',
        mistake: 'بازی زودهنگام e5: به Re1 و پشتیبانی خوب نیاز دارد وگرنه هدف می‌شود.',
      },
    },
  },
};
