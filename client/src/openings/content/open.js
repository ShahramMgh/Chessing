// Teaching content for the open games (1.e4 e5). Lines are full SAN from the
// start position; scripts/check-openings.mjs verifies every one.
export default {
  italian: {
    variations: [
      { name: 'Giuoco Pianissimo (d3)', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O' },
      { name: 'Classical centre (c3 + d4)', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5' },
      { name: 'Hungarian Defence', moves: 'e4 e5 Nf3 Nc6 Bc4 Be7 d4 d6 d5 Nb8' },
    ],
    traps: [
      {
        name: 'Légal-style f7 trap',
        moves: 'e4 e5 Nf3 Nc6 Bc4 d6 Nc3 Bg4 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#',
        text: {
          en: 'If Black pins the knight with ...Bg4 too early, Nxe5! gives the queen: Bxf7+ and Nd5 mate.',
          fr: 'Si les Noirs clouent le cavalier trop tôt par ...Fg4, Cxe5 ! sacrifie la dame : Fxf7+ et Cd5 mat.',
          fa: 'اگر سیاه زود با ...Bg4 اسب را آچمز کند، Nxe5! وزیر را می‌دهد: Bxf7+ و Nd5 مات.',
        },
      },
    ],
    text: {
      en: {
        summary: 'The oldest of the classical openings. White develops fast, aims the bishop at f7 and prepares d4 slowly with c3 and d3.',
        ideas: {
          w: ['Bishop on c4 targets the weak f7 square.', 'Prepare d4 with c3; in slow lines, regroup Nbd2-f1-g3.'],
          b: ['Mirror development with ...Bc5 and ...Nf6, castle quickly.', 'Strike with ...d5 when White is slow, or play ...a6 and ...Ba7 to keep the bishop.'],
        },
        plans: ['White: c3, d3, Re1, Nbd2-f1-g3 then d4 or a kingside push.', 'Black: ...d6, ...a6, ...Ba7, ...Be6 to trade White\'s strong bishop.'],
        structure: 'Symmetrical e-pawns; the fight is about the d4 and d5 breaks.',
        mistake: 'Playing Ng5 and Qh5 early to attack f7 alone: it loses time against a calm defender.',
      },
      fr: {
        summary: "La plus ancienne des ouvertures classiques. Les Blancs se développent vite, visent f7 avec le fou et préparent d4 lentement avec c3 et d3.",
        ideas: {
          w: ['Le fou en c4 vise la case faible f7.', "Préparer d4 par c3 ; dans les lignes lentes, regrouper Cbd2-f1-g3."],
          b: ['Se développer en miroir avec ...Fc5 et ...Cf6, roquer vite.', 'Frapper par ...d5 si les Blancs traînent, ou jouer ...a6 et ...Fa7 pour garder le fou.'],
        },
        plans: ['Blancs : c3, d3, Te1, Cbd2-f1-g3 puis d4 ou une poussée à l’aile roi.', 'Noirs : ...d6, ...a6, ...Fa7, ...Fe6 pour échanger le bon fou blanc.'],
        structure: 'Pions e symétriques ; la lutte porte sur les ruptures d4 et d5.',
        mistake: 'Attaquer f7 seul tôt avec Cg5 et Dh5 : on perd du temps contre un défenseur calme.',
      },
      fa: {
        summary: 'قدیمی‌ترین گشایش کلاسیک. سفید سریع مهره‌ها را توسعه می‌دهد، فیل را به f7 نشانه می‌گیرد و با c3 و d3 آرام d4 را آماده می‌کند.',
        ideas: {
          w: ['فیل c4 خانه‌ی ضعیف f7 را هدف می‌گیرد.', 'با c3 حرکت d4 را آماده کن؛ در خط‌های آرام اسب را از d2 به f1 و g3 ببر.'],
          b: ['قرینه با ...Bc5 و ...Nf6 توسعه بده و زود قلعه برو.', 'اگر سفید کند بود با ...d5 ضربه بزن، یا با ...a6 و ...Ba7 فیل را حفظ کن.'],
        },
        plans: ['سفید: c3، d3، Re1، مانور Nbd2-f1-g3 و سپس d4 یا حمله در جناح شاه.', 'سیاه: ...d6، ...a6، ...Ba7 و ...Be6 برای تعویض فیل قوی سفید.'],
        structure: 'پیاده‌های e قرینه‌اند؛ نبرد بر سر ضربه‌های d4 و d5 است.',
        mistake: 'حمله‌ی زودهنگام و تنها به f7 با Ng5 و Qh5: مقابل مدافع آرام فقط وقت تلف می‌شود.',
      },
    },
  },

  'two-knights': {
    variations: [
      { name: 'Quiet d3 line', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6' },
      { name: 'Knight Attack: Polerio (…Na5)', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6' },
      { name: 'Open line (d4)', moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 d4 exd4 e5 d5 Bb5 Ne4 Nxd4 Bd7' },
    ],
    traps: [
      {
        name: 'Fried Liver Attack',
        moves: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3',
        text: {
          en: 'After Ng5 d5 exd5, recapturing with ...Nxd5 invites Nxf7! and a dangerous king hunt. Play ...Na5 instead.',
          fr: 'Après Cg5 d5 exd5, reprendre par ...Cxd5 permet Cxf7 ! et une chasse au roi dangereuse. Jouez plutôt ...Ca5.',
          fa: 'پس از Ng5 d5 exd5، گرفتن با ...Nxd5 اجازه‌ی Nxf7! و شکار خطرناک شاه را می‌دهد. به‌جایش ...Na5 بازی کن.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Instead of copying White with ...Bc5, Black counter-attacks e4 at once. Active and principled for Black.',
        ideas: {
          w: ['Ng5 hits f7, but costs time.', 'The quiet d3 keeps a slow Italian-type game.'],
          b: ['Counter-attack e4 with the knight.', 'After Ng5, answer ...d5 and ...Na5, giving a pawn for activity.'],
        },
        plans: ['Black: castle, ...d6, then queenside space with ...a6, ...b5, ...c5.', 'White: c3, Re1, Nbd2-f1-g3 and d4 at the right moment.'],
        structure: 'Often open centre after d4; in the d3 lines, a closed Spanish-like centre.',
        mistake: 'Recapturing ...Nxd5 after Ng5 d5 exd5: it walks into the Fried Liver.',
      },
      fr: {
        summary: 'Au lieu de copier les Blancs par ...Fc5, les Noirs contre-attaquent e4 tout de suite. Actif et logique pour les Noirs.',
        ideas: {
          w: ['Cg5 attaque f7 mais coûte du temps.', 'Le calme d3 mène à une partie italienne lente.'],
          b: ['Contre-attaquer e4 avec le cavalier.', 'Après Cg5, répondre ...d5 et ...Ca5, en donnant un pion contre l’activité.'],
        },
        plans: ['Noirs : roquer, ...d6, puis de l’espace à l’aile dame par ...a6, ...b5, ...c5.', 'Blancs : c3, Te1, Cbd2-f1-g3 et d4 au bon moment.'],
        structure: 'Centre souvent ouvert après d4 ; centre fermé de type espagnol dans les lignes d3.',
        mistake: 'Reprendre ...Cxd5 après Cg5 d5 exd5 : on tombe dans le Foie frit.',
      },
      fa: {
        summary: 'سیاه به‌جای تقلید با ...Bc5 فوراً به e4 ضدحمله می‌کند. پاسخی فعال و اصولی برای سیاه.',
        ideas: {
          w: ['Ng5 به f7 حمله می‌کند ولی وقت می‌گیرد.', 'حرکت آرام d3 بازی را آهسته و ایتالیایی نگه می‌دارد.'],
          b: ['با اسب به e4 ضدحمله کن.', 'پس از Ng5 با ...d5 و ...Na5 پیاده می‌دهی و فعالیت می‌گیری.'],
        },
        plans: ['سیاه: قلعه، ...d6 و سپس فضا در جناح وزیر با ...a6، ...b5 و ...c5.', 'سفید: c3، Re1، مانور Nbd2-f1-g3 و d4 در زمان مناسب.'],
        structure: 'پس از d4 مرکز معمولاً باز است؛ در خط d3 مرکزی بسته شبیه روی لوپز.',
        mistake: 'گرفتن ...Nxd5 پس از Ng5 d5 exd5: یعنی افتادن در حمله‌ی جگر سرخ‌کرده.',
      },
    },
  },

  'evans-gambit': {
    variations: [
      { name: 'Accepted, 5...Ba5', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 d6 Qb3 Qd7' },
      { name: 'Accepted, 5...Be7', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Be7 d4 Na5 Be2 exd4 Qxd4' },
      { name: 'Declined (…Bb6)', moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bb6 a4 a6 Nc3 Nf6' },
    ],
    traps: [
      {
        name: 'Greedy …exd4 and the f7 storm',
        moves: 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O dxc3 Qb3 Qf6 e5 Qg6 Nxc3',
        text: {
          en: 'Grabbing more pawns with ...exd4 and ...dxc3 hands White a crushing lead in development against f7.',
          fr: 'Prendre encore des pions par ...exd4 et ...dxc3 donne aux Blancs une avance de développement écrasante contre f7.',
          fa: 'گرفتن پیاده‌های بیشتر با ...exd4 و ...dxc3 به سفید برتری توسعه‌ی کوبنده‌ای علیه f7 می‌دهد.',
        },
      },
    ],
    text: {
      en: {
        summary: 'White gives the b-pawn to win time for c3 and d4. A romantic gambit, still dangerous at every level.',
        ideas: { w: ['Gain tempi with c3 and d4 on the bishop.', 'Open lines against f7 with Qb3 and Ba3.'], b: ['Return material at the right moment.', 'Keep the bishop with ...Ba5-b6 and play ...d6 solidly.'] },
        plans: ['White: d4, O-O, Qb3, Ba3, Rd1 with central pressure.', 'Black: ...d6, ...Na5 to trade the c4 bishop, castle.'],
        structure: 'White gets an open centre and half-open b-file for the pawn.',
        mistake: 'Holding every extra pawn as Black: development matters more than material here.',
      },
      fr: {
        summary: 'Les Blancs donnent le pion b pour gagner du temps avec c3 et d4. Un gambit romantique, toujours dangereux.',
        ideas: { w: ['Gagner des temps avec c3 et d4 sur le fou.', 'Ouvrir des lignes vers f7 avec Db3 et Fa3.'], b: ['Rendre le matériel au bon moment.', 'Garder le fou par ...Fa5-b6 et jouer ...d6 solidement.'] },
        plans: ['Blancs : d4, O-O, Db3, Fa3, Td1 avec une pression centrale.', 'Noirs : ...d6, ...Ca5 pour échanger le fou c4, roquer.'],
        structure: 'Les Blancs obtiennent un centre ouvert et une colonne b semi-ouverte pour le pion.',
        mistake: 'Vouloir garder tous les pions en plus : ici, le développement compte plus que le matériel.',
      },
      fa: {
        summary: 'سفید پیاده‌ی b را می‌دهد تا با c3 و d4 زمان بخرد. گامبیتی رمانتیک که هنوز در هر سطحی خطرناک است.',
        ideas: { w: ['با c3 و d4 روی فیل زمان ببر.', 'با Qb3 و Ba3 خط‌ها را به سمت f7 باز کن.'], b: ['مهره را در زمان درست پس بده.', 'فیل را با ...Ba5-b6 نگه دار و محکم ...d6 بازی کن.'] },
        plans: ['سفید: d4، قلعه، Qb3، Ba3 و Rd1 با فشار مرکزی.', 'سیاه: ...d6، ...Na5 برای تعویض فیل c4 و قلعه.'],
        structure: 'سفید در ازای پیاده مرکزی باز و ستون نیمه‌باز b می‌گیرد.',
        mistake: 'نگه داشتن همه‌ی پیاده‌های اضافه: اینجا توسعه از مهره مهم‌تر است.',
      },
    },
  },

  'ruy-lopez': {
    variations: [
      { name: 'Closed main line', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3' },
      { name: 'Exchange Variation', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O f6 d4 exd4 Nxd4' },
      { name: 'Open Variation', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 d4 b5 Bb3 d5 dxe5 Be6' },
    ],
    traps: [
      {
        name: "Noah's Ark trap",
        moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4 Qxd4 c5 Qd5 Be6 Qc6+ Bd7 Qd5 c4',
        text: {
          en: 'Grabbing on d4 with the queen lets Black trap the b3 bishop with ...c5 and ...c4.',
          fr: 'Prendre en d4 avec la dame permet aux Noirs d’enfermer le fou b3 par ...c5 et ...c4.',
          fa: 'گرفتن d4 با وزیر به سیاه اجازه می‌دهد فیل b3 را با ...c5 و ...c4 به دام بیندازد.',
        },
      },
    ],
    text: {
      en: {
        summary: 'The Spanish: White pressures e5 indirectly by attacking its defender on c6. Deep strategic play for both sides.',
        ideas: { w: ['Pressure on e5 through the c6 knight.', 'Prepare d4 with c3 and keep the bishop on the a2-g8 diagonal.'], b: ['Chase the bishop with ...a6 and ...b5.', 'Hold e5 with ...d6 and look for ...d5 or ...c5 queenside play.'] },
        plans: ['White: c3, h3, d4, Nbd2-f1-g3 and a kingside attack.', 'Black: ...Na5, ...c5 queenside space, or the ...d5 break.'],
        structure: 'Closed centre with e4/e5 locked after d4-d5 or tension kept for a long time.',
        mistake: 'Taking on e5 too early with Bxc6 and Nxe5: ...Qd4 wins the pawn back with a better game.',
      },
      fr: {
        summary: "L’Espagnole : les Blancs pressent e5 indirectement en attaquant son défenseur en c6. Jeu stratégique profond.",
        ideas: { w: ['Pression sur e5 via le cavalier c6.', 'Préparer d4 par c3 et garder le fou sur la diagonale a2-g8.'], b: ['Chasser le fou par ...a6 et ...b5.', 'Tenir e5 par ...d6 et chercher ...d5 ou un jeu ...c5 à l’aile dame.'] },
        plans: ['Blancs : c3, h3, d4, Cbd2-f1-g3 et une attaque à l’aile roi.', 'Noirs : ...Ca5, ...c5 pour l’espace à l’aile dame, ou la rupture ...d5.'],
        structure: 'Centre fermé avec e4/e5 bloqués après d4-d5, ou tension maintenue longtemps.',
        mistake: 'Prendre en e5 trop tôt par Fxc6 et Cxe5 : ...Dd4 regagne le pion avec un meilleur jeu.',
      },
      fa: {
        summary: 'گشایش اسپانیایی: سفید با حمله به مدافع e5 روی c6، به‌طور غیرمستقیم e5 را تحت فشار می‌گذارد. بازی استراتژیک عمیق.',
        ideas: { w: ['فشار بر e5 از طریق اسب c6.', 'با c3 حرکت d4 را آماده کن و فیل را روی قطر a2-g8 نگه دار.'], b: ['فیل را با ...a6 و ...b5 دنبال کن.', 'با ...d6 از e5 دفاع کن و به دنبال ...d5 یا بازی ...c5 در جناح وزیر باش.'] },
        plans: ['سفید: c3، h3، d4، مانور Nbd2-f1-g3 و حمله در جناح شاه.', 'سیاه: ...Na5 و ...c5 برای فضا در جناح وزیر یا ضربه‌ی ...d5.'],
        structure: 'مرکز بسته با e4/e5 قفل‌شده پس از d4-d5، یا تنش طولانی‌مدت.',
        mistake: 'گرفتن زودهنگام e5 با Bxc6 و Nxe5: ...Qd4 پیاده را با بازی بهتر پس می‌گیرد.',
      },
    },
  },

  'ruy-berlin': {
    variations: [
      { name: 'Berlin endgame', moves: 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8' },
      { name: 'Anti-Berlin d3', moves: 'e4 e5 Nf3 Nc6 Bb5 Nf6 d3 Bc5 c3 O-O O-O d6' },
      { name: 'Re1 line', moves: 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Re1 Nd6 Nxe5 Be7 Bf1 Nxe5 Rxe5 O-O' },
    ],
    traps: [
      {
        name: 'Hasty …Nxe5 in the Re1 line',
        moves: 'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 Re1 Nd6 Nxe5 Nxe5 Rxe5+ Be7 Bf1',
        text: {
          en: 'In the Re1 line Black must break the pin calmly with ...Be7; careless play leaves the king stuck in the centre.',
          fr: 'Dans la ligne Te1, les Noirs doivent briser le clouage calmement par ...Fe7 ; sinon le roi reste coincé au centre.',
          fa: 'در خط Re1 سیاه باید آرام با ...Be7 آچمز را بشکند؛ وگرنه شاه در مرکز گیر می‌کند.',
        },
      },
    ],
    text: {
      en: {
        summary: 'The "Berlin Wall": Black trades queens early and defends a slightly worse but rock-solid endgame with the bishop pair.',
        ideas: { w: ['Use the kingside pawn majority and the e5 space.', 'Avoid the endgame with d3 if you want a middlegame.'], b: ['Bishop pair and a solid king on e8/c7.', 'Blockade the e5 pawn, then push the queenside majority... carefully.'] },
        plans: ['White: h3, Nc3, Rd1, then f4-f5 with the majority.', 'Black: ...h6, ...Be6, ...Kc8/b7 and slow queenside play.'],
        structure: 'Doubled c-pawns for Black, a White pawn on e5 and no queens.',
        mistake: 'Treating the endgame as a draw: it needs precise, patient defence.',
      },
      fr: {
        summary: "Le « Mur de Berlin » : les Noirs échangent les dames tôt et défendent une finale un peu inférieure mais très solide avec la paire de fous.",
        ideas: { w: ['Utiliser la majorité à l’aile roi et l’espace en e5.', 'Éviter la finale par d3 si l’on veut un milieu de partie.'], b: ['Paire de fous et roi solide en e8/c7.', 'Bloquer le pion e5, puis avancer la majorité à l’aile dame prudemment.'] },
        plans: ['Blancs : h3, Cc3, Td1, puis f4-f5 avec la majorité.', 'Noirs : ...h6, ...Fe6, ...Rc8/b7 et un jeu lent à l’aile dame.'],
        structure: 'Pions c doublés chez les Noirs, un pion blanc en e5 et pas de dames.',
        mistake: 'Considérer la finale comme nulle : elle exige une défense précise et patiente.',
      },
      fa: {
        summary: '«دیوار برلین»: سیاه زود وزیرها را تعویض می‌کند و از آخربازی کمی بدتر ولی بسیار محکم با جفت فیل دفاع می‌کند.',
        ideas: { w: ['از اکثریت پیاده‌ی جناح شاه و فضای e5 استفاده کن.', 'اگر وسط‌بازی می‌خواهی با d3 از آخربازی پرهیز کن.'], b: ['جفت فیل و شاه امن روی e8 یا c7.', 'پیاده‌ی e5 را محاصره کن و سپس با احتیاط اکثریت جناح وزیر را پیش ببر.'] },
        plans: ['سفید: h3، Nc3، Rd1 و سپس f4-f5 با اکثریت.', 'سیاه: ...h6، ...Be6، ...Kc8/b7 و بازی آرام در جناح وزیر.'],
        structure: 'پیاده‌های دوبله‌ی c برای سیاه، پیاده‌ی سفید روی e5 و بدون وزیر.',
        mistake: 'تساوی دانستن آخربازی: این آخربازی دفاع دقیق و صبورانه می‌خواهد.',
      },
    },
  },

  'ruy-marshall': {
    variations: [
      { name: 'Main line …Qh3', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6 d4 Bd6 Re1 Qh4 g3 Qh3' },
      { name: 'Anti-Marshall 8.a4', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O a4 b4 d3 d6' },
      { name: 'Anti-Marshall 8.h3', moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O h3 Bb7 d3 d6' },
    ],
    traps: [
      {
        name: 'Taking on d5 with the wrong piece',
        moves: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 exd5 e4 dxc6 exf3 d4',
        text: {
          en: 'The Herman Steiner line ...e4 is dubious: precise play keeps White\'s extra material. Stick to ...Nxd5.',
          fr: 'La ligne Herman Steiner ...e4 est douteuse : un jeu précis garde le matériel blanc. Restez sur ...Cxd5.',
          fa: 'خط ...e4 (هرمان اشتاینر) مشکوک است: بازی دقیق مهره‌ی اضافه‌ی سفید را حفظ می‌کند. همان ...Nxd5 را بازی کن.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Black sacrifices the e-pawn with ...d5 for a fierce, long-lasting attack on White\'s king. Deeply analysed and fully sound.',
        ideas: { w: ['Take the pawn and defend accurately with g3, Re1, Be3.', 'Or avoid it entirely with 8.a4 or 8.h3.'], b: ['Bring the queen to h3 and the bishop to d6.', 'Lift a rook via e8-e6 or play ...f5 to open lines.'] },
        plans: ['Black: ...Qh3, ...Bg4, ...Rae8, ...f5-f4.', 'White: g3, Be3, Qd3, Nd2 and consolidate.'],
        structure: 'White is a pawn up with a weak light-square complex around the king.',
        mistake: 'Playing it without knowing the main line: one slip and the attack (or the pawn) is gone.',
      },
      fr: {
        summary: "Les Noirs sacrifient le pion e par ...d5 pour une attaque durable contre le roi blanc. Très analysée et correcte.",
        ideas: { w: ['Prendre le pion et défendre avec g3, Te1, Fe3.', 'Ou l’éviter avec 8.a4 ou 8.h3.'], b: ['Amener la dame en h3 et le fou en d6.', 'Lever une tour par e8-e6 ou jouer ...f5 pour ouvrir.'] },
        plans: ['Noirs : ...Dh3, ...Fg4, ...Tae8, ...f5-f4.', 'Blancs : g3, Fe3, Dd3, Cd2 et consolider.'],
        structure: 'Les Blancs ont un pion de plus mais des cases blanches faibles autour du roi.',
        mistake: 'La jouer sans connaître la ligne principale : une imprécision et l’attaque (ou le pion) disparaît.',
      },
      fa: {
        summary: 'سیاه با ...d5 پیاده‌ی e را فدا می‌کند تا حمله‌ای سخت و طولانی به شاه سفید بسازد. کاملاً تحلیل‌شده و سالم.',
        ideas: { w: ['پیاده را بگیر و با g3، Re1 و Be3 دقیق دفاع کن.', 'یا با 8.a4 یا 8.h3 از آن پرهیز کن.'], b: ['وزیر را به h3 و فیل را به d6 بیاور.', 'رخ را از e8 به e6 بالا بیاور یا با ...f5 خط باز کن.'] },
        plans: ['سیاه: ...Qh3، ...Bg4، ...Rae8 و ...f5-f4.', 'سفید: g3، Be3، Qd3، Nd2 و تحکیم.'],
        structure: 'سفید یک پیاده بیشتر دارد ولی خانه‌های سفید اطراف شاهش ضعیف‌اند.',
        mistake: 'بازی کردن آن بدون دانستن خط اصلی: یک اشتباه و حمله (یا پیاده) از دست می‌رود.',
      },
    },
  },

  scotch: {
    variations: [
      { name: 'Mieses (…Nf6)', moves: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4' },
      { name: 'Classical (…Bc5)', moves: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7 Bc4' },
      { name: 'Scotch Gambit', moves: 'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Nf6 e5 d5 Bb5 Ne4 Nxd4' },
    ],
    traps: [
      {
        name: 'Queen fork on e5',
        moves: 'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Qh4 Nc3 Bb4 Be2 Qxe4 Nb5',
        text: {
          en: 'In the Steinitz line ...Qh4, grabbing e4 lets White hit c7 with Nb5: watch the forks.',
          fr: 'Dans la ligne Steinitz ...Dh4, prendre e4 permet Cb5 qui vise c7 : attention aux fourchettes.',
          fa: 'در خط ...Qh4 (اشتاینیتس) گرفتن e4 اجازه‌ی Nb5 و حمله به c7 را می‌دهد: مراقب چنگال‌ها باش.',
        },
      },
    ],
    text: {
      en: {
        summary: 'White opens the centre immediately with d4. Clear, active play with fewer forced lines than the Spanish.',
        ideas: { w: ['Central knight on d4 and space.', 'After Nxc6 bxc6, push e5 and target the weak c-pawns.'], b: ['Develop with tempo against the d4 knight.', 'Hit back with ...d5 or ...Bc5.'] },
        plans: ['White: Nxc6, e5, c4, Nc3 and pressure in the centre.', 'Black: ...Nf6, ...d5 or ...Bc5 and quick castling.'],
        structure: 'Open centre: one central pawn each, piece activity decides.',
        mistake: 'Letting Black develop with tempo on the d4 knight: White falls behind.',
      },
      fr: {
        summary: 'Les Blancs ouvrent le centre tout de suite par d4. Un jeu clair et actif, moins de théorie forcée que l’Espagnole.',
        ideas: { w: ['Cavalier central en d4 et espace.', 'Après Cxc6 bxc6, pousser e5 et viser les pions c faibles.'], b: ['Se développer avec gain de temps contre le cavalier d4.', 'Contre-attaquer par ...d5 ou ...Fc5.'] },
        plans: ['Blancs : Cxc6, e5, c4, Cc3 et pression au centre.', 'Noirs : ...Cf6, ...d5 ou ...Fc5 et roque rapide.'],
        structure: 'Centre ouvert : un pion central chacun, l’activité des pièces décide.',
        mistake: 'Laisser les Noirs se développer avec gain de temps sur le cavalier d4 : les Blancs prennent du retard.',
      },
      fa: {
        summary: 'سفید با d4 فوراً مرکز را باز می‌کند. بازی روشن و فعال با تئوری اجباری کمتر از اسپانیایی.',
        ideas: { w: ['اسب مرکزی روی d4 و فضا.', 'پس از Nxc6 bxc6 با e5 پیشروی کن و پیاده‌های ضعیف c را هدف بگیر.'], b: ['با حمله به اسب d4 زمان‌دار توسعه بده.', 'با ...d5 یا ...Bc5 پاسخ بده.'] },
        plans: ['سفید: Nxc6، e5، c4، Nc3 و فشار مرکزی.', 'سیاه: ...Nf6، ...d5 یا ...Bc5 و قلعه‌ی سریع.'],
        structure: 'مرکز باز: هر طرف یک پیاده‌ی مرکزی؛ فعالیت مهره‌ها تعیین‌کننده است.',
        mistake: 'اجازه دادن به توسعه‌ی زمان‌دار سیاه روی اسب d4: سفید عقب می‌افتد.',
      },
    },
  },

  vienna: {
    variations: [
      { name: 'Vienna Gambit main line', moves: 'e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7 d4 O-O Bd3' },
      { name: 'Copycat (…Nc6, Bc4)', moves: 'e4 e5 Nc3 Nc6 Bc4 Bc5 Qg4 Qf6 Nd5 Qxf2+ Kd1' },
      { name: 'Mieses g3', moves: 'e4 e5 Nc3 Nf6 g3 d5 exd5 Nxd5 Bg2 Nxc3 bxc3 Bd6' },
    ],
    traps: [
      {
        name: 'Frankenstein-Dracula',
        moves: 'e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 Nd6 Bb3 Nc6 Nb5 g6 Qf3 f5 Qd5 Qe7 Nxc7+ Kd8 Nxa8',
        text: {
          en: 'A wild line: after ...Nxe4 Qh5, both sides walk a tightrope. Know it before entering it.',
          fr: 'Une ligne folle : après ...Cxe4 Dh5, les deux camps marchent sur un fil. À connaître avant d’y entrer.',
          fa: 'خطی وحشی: پس از ...Nxe4 و Qh5 هر دو طرف روی لبه‌ی تیغ‌اند. پیش از ورود آن را بشناس.',
        },
      },
    ],
    text: {
      en: {
        summary: 'White develops the queen\'s knight first to prepare f4. Flexible: it can turn into a King\'s Gambit with an extra developed piece.',
        ideas: { w: ['Prepare f4 and open the f-file.', 'Use e5 as a spearhead for a kingside attack.'], b: ['Strike in the centre with ...d5.', 'Use the e4 outpost for a knight.'] },
        plans: ['White: f4, Nf3, d3/d4, Bd3, O-O and attack on the f-file.', 'Black: ...d5, ...Nxe4, ...Be7 and ...f5 or ...c5.'],
        structure: 'After fxe5, a White pawn on e5 cramps Black\'s kingside.',
        mistake: 'Playing f4 without supporting e5 with d4 and Nf3: the pawn becomes a target.',
      },
      fr: {
        summary: "Les Blancs développent d’abord le cavalier dame pour préparer f4. Souple : peut devenir un Gambit du roi avec une pièce de plus développée.",
        ideas: { w: ['Préparer f4 et ouvrir la colonne f.', 'Utiliser e5 comme fer de lance d’une attaque à l’aile roi.'], b: ['Frapper au centre par ...d5.', 'Utiliser l’avant-poste e4 pour un cavalier.'] },
        plans: ['Blancs : f4, Cf3, d3/d4, Fd3, O-O et attaque sur la colonne f.', 'Noirs : ...d5, ...Cxe4, ...Fe7 et ...f5 ou ...c5.'],
        structure: 'Après fxe5, un pion blanc en e5 gêne l’aile roi noire.',
        mistake: 'Jouer f4 sans soutenir e5 par d4 et Cf3 : le pion devient une cible.',
      },
      fa: {
        summary: 'سفید ابتدا اسب وزیر را توسعه می‌دهد تا f4 را آماده کند. انعطاف‌پذیر: می‌تواند به گامبیت شاه با یک مهره‌ی توسعه‌یافته‌ی بیشتر تبدیل شود.',
        ideas: { w: ['f4 را آماده کن و ستون f را باز کن.', 'از e5 به‌عنوان نوک حمله در جناح شاه استفاده کن.'], b: ['با ...d5 در مرکز ضربه بزن.', 'از پایگاه e4 برای اسب استفاده کن.'] },
        plans: ['سفید: f4، Nf3، d3 یا d4، Bd3، قلعه و حمله در ستون f.', 'سیاه: ...d5، ...Nxe4، ...Be7 و ...f5 یا ...c5.'],
        structure: 'پس از fxe5 پیاده‌ی سفید روی e5 جناح شاه سیاه را تنگ می‌کند.',
        mistake: 'بازی f4 بدون پشتیبانی e5 با d4 و Nf3: پیاده هدف می‌شود.',
      },
    },
  },

  'kings-gambit': {
    variations: [
      { name: 'Kieseritzky Gambit', moves: 'e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5 Nf6 d4 d6 Nd3 Nxe4 Bxf4' },
      { name: 'Fischer Defence (…d6)', moves: 'e4 e5 f4 exf4 Nf3 d6 d4 g5 h4 g4 Ng1' },
      { name: 'Falkbeer Countergambit', moves: 'e4 e5 f4 d5 exd5 e4 d3 Nf6 dxe4 Nxe4 Nf3 Bc5' },
    ],
    traps: [
      {
        name: 'Early Qh4+ is not always good',
        moves: 'e4 e5 f4 exf4 Bc4 Qh4+ Kf1 g5 Nc3 Bg7 d4 Ne7 Nf3 Qh5 h4',
        text: {
          en: 'In the Bishop\'s Gambit, ...Qh4+ drives the king to f1, but the queen soon gets chased around.',
          fr: 'Dans le Gambit du fou, ...Dh4+ envoie le roi en f1, mais la dame se fait vite chasser.',
          fa: 'در گامبیت فیل، ...Qh4+ شاه را به f1 می‌فرستد ولی وزیر به‌زودی دنبال می‌شود.',
        },
      },
    ],
    text: {
      en: {
        summary: 'The most romantic opening: White gives the f-pawn to deflect e5, build a centre with d4 and attack along the f-file.',
        ideas: { w: ['Deflect the e5 pawn and take the centre with d4.', 'Open the f-file for a rook attack on f7.'], b: ['Keep the extra pawn with ...g5, or return it with ...d5.', 'Exploit the weakened e1-h4 diagonal.'] },
        plans: ['White: Nf3, d4, Bc4 or Bxf4, O-O and the f-file.', 'Black: ...g5 to hold f4, or ...d5 and quick development.'],
        structure: 'An open f-file and a big White centre in exchange for a pawn.',
        mistake: 'Ignoring king safety: the e1-h4 diagonal is a real weakness for White.',
      },
      fr: {
        summary: "L’ouverture la plus romantique : les Blancs donnent le pion f pour dévier e5, bâtir un centre par d4 et attaquer sur la colonne f.",
        ideas: { w: ['Dévier le pion e5 et prendre le centre par d4.', 'Ouvrir la colonne f pour attaquer f7 avec la tour.'], b: ['Garder le pion par ...g5, ou le rendre par ...d5.', 'Exploiter la diagonale affaiblie e1-h4.'] },
        plans: ['Blancs : Cf3, d4, Fc4 ou Fxf4, O-O et la colonne f.', 'Noirs : ...g5 pour tenir f4, ou ...d5 et développement rapide.'],
        structure: 'Une colonne f ouverte et un grand centre blanc pour un pion.',
        mistake: 'Négliger la sécurité du roi : la diagonale e1-h4 est une vraie faiblesse.',
      },
      fa: {
        summary: 'رمانتیک‌ترین گشایش: سفید پیاده‌ی f را می‌دهد تا e5 را منحرف کند، با d4 مرکز بسازد و در ستون f حمله کند.',
        ideas: { w: ['پیاده‌ی e5 را منحرف کن و با d4 مرکز را بگیر.', 'ستون f را برای حمله‌ی رخ به f7 باز کن.'], b: ['پیاده‌ی اضافه را با ...g5 نگه دار یا با ...d5 پس بده.', 'از قطر ضعیف‌شده‌ی e1-h4 استفاده کن.'] },
        plans: ['سفید: Nf3، d4، Bc4 یا Bxf4، قلعه و ستون f.', 'سیاه: ...g5 برای نگه داشتن f4 یا ...d5 و توسعه‌ی سریع.'],
        structure: 'ستون باز f و مرکز بزرگ سفید در ازای یک پیاده.',
        mistake: 'نادیده گرفتن امنیت شاه: قطر e1-h4 ضعف واقعی سفید است.',
      },
    },
  },

  danish: {
    variations: [
      { name: 'Double pawn sacrifice', moves: 'e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 Nf6 Nc3 Bb4 Ne2' },
      { name: 'Schlechter Defence (…d5)', moves: 'e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 d5 Bxd5 Nf6 Bxf7+ Kxf7 Qxd8 Bb4+ Qd2 Bxd2+ Nxd2' },
      { name: 'Sørensen Defence (…d5)', moves: 'e4 e5 d4 exd4 c3 d5 exd5 Qxd5 cxd4 Nc6 Nf3 Bg4' },
    ],
    traps: [
      {
        name: 'The g7 skewer',
        moves: 'e4 e5 d4 exd4 c3 dxc3 Bc4 cxb2 Bxb2 Bb4+ Kf1 Nf6 Qb3 O-O e5 Nd5 Bxd5',
        text: {
          en: 'Two bishops on c4 and b2 aim straight at f7 and g7: careless development gets mated fast.',
          fr: 'Deux fous en c4 et b2 visent droit f7 et g7 : un développement négligent se fait mater vite.',
          fa: 'دو فیل روی c4 و b2 مستقیم f7 و g7 را نشانه گرفته‌اند: توسعه‌ی بی‌دقت به‌سرعت مات می‌شود.',
        },
      },
    ],
    text: {
      en: {
        summary: 'White gives two pawns for two raking bishops and a big lead in development. Great for learning attacking play.',
        ideas: { w: ['Bishops on c4 and b2 aim at f7 and g7.', 'Develop everything before attacking.'], b: ['Return material with ...d5 to free your game.', 'Trade pieces to blunt the attack.'] },
        plans: ['White: Bc4, Bxb2, Nc3, Nf3, Qb3 and an attack on f7.', 'Black: ...d5!, ...Nf6, ...Bb4+ and castle.'],
        structure: 'No central pawns for White, open lines everywhere.',
        mistake: 'Keeping both pawns as Black: ...d5 to give one back is the safe way.',
      },
      fr: {
        summary: 'Les Blancs donnent deux pions pour deux fous rasants et une grosse avance de développement. Idéal pour apprendre l’attaque.',
        ideas: { w: ['Fous en c4 et b2 visant f7 et g7.', 'Tout développer avant d’attaquer.'], b: ['Rendre du matériel par ...d5 pour se libérer.', 'Échanger des pièces pour émousser l’attaque.'] },
        plans: ['Blancs : Fc4, Fxb2, Cc3, Cf3, Db3 et attaque sur f7.', 'Noirs : ...d5 !, ...Cf6, ...Fb4+ et roquer.'],
        structure: 'Plus de pions centraux blancs, des lignes ouvertes partout.',
        mistake: 'Garder les deux pions avec les Noirs : rendre un pion par ...d5 est la voie sûre.',
      },
      fa: {
        summary: 'سفید دو پیاده می‌دهد و دو فیل قدرتمند و برتری بزرگ توسعه می‌گیرد. عالی برای یادگیری بازی حمله‌ای.',
        ideas: { w: ['فیل‌های c4 و b2 به f7 و g7 نشانه رفته‌اند.', 'پیش از حمله همه‌ی مهره‌ها را توسعه بده.'], b: ['با ...d5 مهره را پس بده تا آزاد شوی.', 'با تعویض مهره‌ها حمله را کند کن.'] },
        plans: ['سفید: Bc4، Bxb2، Nc3، Nf3، Qb3 و حمله به f7.', 'سیاه: ...d5!، ...Nf6، ...Bb4+ و قلعه.'],
        structure: 'سفید پیاده‌ی مرکزی ندارد؛ خط‌ها همه‌جا باز است.',
        mistake: 'نگه داشتن هر دو پیاده با سیاه: پس دادن یکی با ...d5 راه امن است.',
      },
    },
  },

  petrov: {
    variations: [
      { name: 'Classical 5.d4', moves: 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Nc6 O-O Be7' },
      { name: 'Nimzowitsch 5.Nc3', moves: 'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 Nc3 Nxc3 dxc3 Be7 Be3 Nc6 Qd2' },
      { name: 'Steinitz 3.d4', moves: 'e4 e5 Nf3 Nf6 d4 Nxe4 Bd3 d5 Nxe5 Nd7 Nxd7 Bxd7 O-O' },
    ],
    traps: [
      {
        name: 'Copying with 3...Nxe4?',
        moves: 'e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Nf6 Nc6+',
        text: {
          en: 'Never copy at once with 3...Nxe4: Qe2 and a discovered attack wins the queen. Play 3...d6 first.',
          fr: 'Ne copiez jamais tout de suite par 3...Cxe4 : De2 et une attaque à la découverte gagne la dame. Jouez d’abord 3...d6.',
          fa: 'هرگز فوراً با 3...Nxe4 تقلید نکن: Qe2 و حمله‌ی کشفی وزیر را می‌برد. اول 3...d6 بازی کن.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Black counter-attacks e4 instead of defending e5. Symmetrical and extremely solid: a favourite of top players who need a safe draw.',
        ideas: { w: ['Use the small lead in development and the e-file.', 'Play c4 to undermine the e4 knight.'], b: ['Strong knight on e4 supported by ...d5.', 'Solid development: ...Be7, ...Nc6, ...O-O.'] },
        plans: ['White: d4, Bd3, O-O, c4, Re1.', 'Black: ...d5, ...Nc6, ...Bg4 or ...Bf5 and ...Nb4 against the d3 bishop.'],
        structure: 'Symmetrical d-pawns; the e-file is open.',
        mistake: 'Taking back on e4 immediately (3...Nxe4?) before kicking the e5 knight.',
      },
      fr: {
        summary: 'Les Noirs contre-attaquent e4 au lieu de défendre e5. Symétrique et très solide : une arme des meilleurs pour une nulle sûre.',
        ideas: { w: ['Utiliser la petite avance de développement et la colonne e.', 'Jouer c4 pour miner le cavalier e4.'], b: ['Cavalier fort en e4 soutenu par ...d5.', 'Développement solide : ...Fe7, ...Cc6, ...O-O.'] },
        plans: ['Blancs : d4, Fd3, O-O, c4, Te1.', 'Noirs : ...d5, ...Cc6, ...Fg4 ou ...Ff5 et ...Cb4 contre le fou d3.'],
        structure: 'Pions d symétriques ; colonne e ouverte.',
        mistake: 'Reprendre en e4 tout de suite (3...Cxe4 ?) avant de chasser le cavalier e5.',
      },
      fa: {
        summary: 'سیاه به‌جای دفاع از e5 به e4 ضدحمله می‌کند. قرینه و بسیار محکم: سلاح محبوب بازیکنان برتر برای تساوی امن.',
        ideas: { w: ['از برتری کوچک توسعه و ستون e استفاده کن.', 'با c4 اسب e4 را سست کن.'], b: ['اسب قوی روی e4 با پشتیبانی ...d5.', 'توسعه‌ی محکم: ...Be7، ...Nc6 و قلعه.'] },
        plans: ['سفید: d4، Bd3، قلعه، c4 و Re1.', 'سیاه: ...d5، ...Nc6، ...Bg4 یا ...Bf5 و ...Nb4 علیه فیل d3.'],
        structure: 'پیاده‌های d قرینه؛ ستون e باز است.',
        mistake: 'گرفتن فوری e4 (3...Nxe4؟) پیش از راندن اسب e5.',
      },
    },
  },

  philidor: {
    variations: [
      { name: 'Lion / Hanham set-up', moves: 'e4 e5 Nf3 d6 d4 Nf6 Nc3 Nbd7 Bc4 Be7 O-O O-O Re1 c6' },
      { name: 'Exchange (…exd4)', moves: 'e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 Bf4 O-O Qd2' },
      { name: 'Philidor Countergambit', moves: 'e4 e5 Nf3 d6 d4 f5 dxe5 fxe4 Ng5 d5 e6' },
    ],
    traps: [
      {
        name: 'The early …Nbd7 trap',
        moves: 'e4 e5 Nf3 d6 d4 Nd7 Bc4 Be7 dxe5 dxe5 Qd5',
        text: {
          en: 'With ...Nd7 before ...Nf6, Qd5 hits f7 twice: play ...Nf6 first, then ...Nbd7.',
          fr: 'Avec ...Cd7 avant ...Cf6, Dd5 attaque deux fois f7 : jouez d’abord ...Cf6, puis ...Cbd7.',
          fa: 'با ...Nd7 پیش از ...Nf6، Qd5 دو بار به f7 حمله می‌کند: اول ...Nf6 و بعد ...Nbd7 بازی کن.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Black defends e5 with ...d6 and keeps a compact, solid position. The modern "Lion" set-up keeps the e5 strongpoint at all costs.',
        ideas: { w: ['More space and freer development.', 'Pressure on f7 with Bc4 and on d6.'], b: ['Hold e5 with ...d6, ...Nbd7 and ...c6.', 'Expand on the queenside with ...b5.'] },
        plans: ['White: Bc4, O-O, Re1, a4 to stop ...b5.', 'Black: ...c6, ...Qc7, ...b5, ...Bb7 and sometimes ...exd4 and ...Re8.'],
        structure: 'A cramped but solid Black centre with pawns on d6 and e5.',
        mistake: 'Playing ...Nbd7 before ...Nf6: Bc4 and Qd5 or Ng5 exploit f7.',
      },
      fr: {
        summary: 'Les Noirs défendent e5 par ...d6 et gardent une position compacte et solide. Le système moderne « Lion » tient e5 à tout prix.',
        ideas: { w: ['Plus d’espace et un développement plus libre.', 'Pression sur f7 avec Fc4 et sur d6.'], b: ['Tenir e5 par ...d6, ...Cbd7 et ...c6.', 'S’étendre à l’aile dame par ...b5.'] },
        plans: ['Blancs : Fc4, O-O, Te1, a4 pour empêcher ...b5.', 'Noirs : ...c6, ...Dc7, ...b5, ...Fb7 et parfois ...exd4 et ...Te8.'],
        structure: 'Un centre noir étroit mais solide avec des pions en d6 et e5.',
        mistake: 'Jouer ...Cbd7 avant ...Cf6 : Fc4 et Dd5 ou Cg5 exploitent f7.',
      },
      fa: {
        summary: 'سیاه با ...d6 از e5 دفاع می‌کند و موقعیتی فشرده و محکم دارد. سیستم مدرن «شیر» نقطه‌ی قوت e5 را به هر قیمتی نگه می‌دارد.',
        ideas: { w: ['فضای بیشتر و توسعه‌ی آزادتر.', 'فشار بر f7 با Bc4 و بر d6.'], b: ['e5 را با ...d6، ...Nbd7 و ...c6 نگه دار.', 'در جناح وزیر با ...b5 گسترش بده.'] },
        plans: ['سفید: Bc4، قلعه، Re1 و a4 برای جلوگیری از ...b5.', 'سیاه: ...c6، ...Qc7، ...b5، ...Bb7 و گاهی ...exd4 و ...Re8.'],
        structure: 'مرکز سیاه تنگ ولی محکم با پیاده‌های d6 و e5.',
        mistake: 'بازی ...Nbd7 پیش از ...Nf6: با Bc4 و Qd5 یا Ng5 از f7 بهره‌برداری می‌شود.',
      },
    },
  },
};
