// Teaching content for the semi-open games (1.e4, Black does not answer ...e5).
export default {
  'sicilian-najdorf': {
    variations: [
      { name: 'English Attack (Be3, f3)', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O O-O-O' },
      { name: '6.Bg5 main line', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Be7 Qf3 Qc7 O-O-O Nbd7' },
      { name: 'Fischer-Sozin 6.Bc4', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bc4 e6 Bb3 b5 O-O Be7' },
    ],
    traps: [
      {
        name: 'Early …e5 and the d5 hole',
        moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e5 Nf5 Bxf5 exf5',
        text: {
          en: 'After ...e5, the d5 square is a permanent hole. Allowing Bxf6 and Nd5 without counterplay leaves Black passive.',
          fr: 'Après ...e5, la case d5 est un trou permanent. Laisser Fxf6 et Cd5 sans contre-jeu rend les Noirs passifs.',
          fa: 'پس از ...e5 خانه‌ی d5 حفره‌ای دائمی است. اجازه دادن به Bxf6 و Nd5 بدون ضدبازی سیاه را منفعل می‌کند.',
        },
      },
    ],
    text: {
      en: {
        summary: 'The sharpest and most respected Sicilian. 5...a6 controls b5 and keeps every option: ...e5, ...e6 or ...b5.',
        ideas: { w: ['Use the lead in development and attack, often after opposite-side castling.', 'Occupy d5 if Black plays ...e5.'], b: ['Half-open c-file and ...b5-b4 queenside play.', 'Strike in the centre with ...e5 or ...d5 at the right moment.'] },
        plans: ['White: Be3, f3, Qd2, O-O-O and g4-g5 (English Attack).', 'Black: ...e5/...e6, ...Be7, ...b5, ...Bb7, ...Rc8 and ...Nc4.'],
        structure: 'Black trades the c-pawn for White\'s d-pawn: a central majority for Black, more space for White.',
        mistake: 'Delaying development for queenside pawn moves: the Najdorf punishes slow play with ...b5 too early.',
      },
      fr: {
        summary: 'La Sicilienne la plus tranchante et la plus respectée. 5...a6 contrôle b5 et garde toutes les options : ...e5, ...e6 ou ...b5.',
        ideas: { w: ['Utiliser l’avance de développement et attaquer, souvent avec des roques opposés.', 'Occuper d5 si les Noirs jouent ...e5.'], b: ['Colonne c semi-ouverte et jeu ...b5-b4 à l’aile dame.', 'Frapper au centre par ...e5 ou ...d5 au bon moment.'] },
        plans: ['Blancs : Fe3, f3, Dd2, O-O-O et g4-g5 (Attaque anglaise).', 'Noirs : ...e5/...e6, ...Fe7, ...b5, ...Fb7, ...Tc8 et ...Cc4.'],
        structure: 'Les Noirs échangent le pion c contre le pion d blanc : majorité centrale noire, plus d’espace pour les Blancs.',
        mistake: 'Retarder le développement pour des coups de pions à l’aile dame : ...b5 trop tôt se paie cher.',
      },
      fa: {
        summary: 'تیزترین و محترم‌ترین سیسیلی. 5...a6 خانه‌ی b5 را کنترل می‌کند و همه‌ی گزینه‌ها را باز می‌گذارد: ...e5، ...e6 یا ...b5.',
        ideas: { w: ['از برتری توسعه استفاده کن و حمله کن، اغلب با قلعه‌های مخالف.', 'اگر سیاه ...e5 بازی کرد خانه‌ی d5 را اشغال کن.'], b: ['ستون نیمه‌باز c و بازی ...b5-b4 در جناح وزیر.', 'در زمان درست با ...e5 یا ...d5 در مرکز ضربه بزن.'] },
        plans: ['سفید: Be3، f3، Qd2، قلعه‌ی بزرگ و g4-g5 (حمله‌ی انگلیسی).', 'سیاه: ...e5 یا ...e6، ...Be7، ...b5، ...Bb7، ...Rc8 و ...Nc4.'],
        structure: 'سیاه پیاده‌ی c را با پیاده‌ی d سفید عوض می‌کند: اکثریت مرکزی برای سیاه، فضای بیشتر برای سفید.',
        mistake: 'تأخیر در توسعه به خاطر حرکات پیاده در جناح وزیر: ...b5 زودهنگام گران تمام می‌شود.',
      },
    },
  },

  'sicilian-dragon': {
    variations: [
      { name: 'Yugoslav Attack 9.Bc4', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O Rc8 Bb3 Ne5' },
      { name: 'Yugoslav 9.O-O-O', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 O-O-O d5' },
      { name: 'Classical 6.Be2', moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be2 Bg7 O-O O-O Nb3 Nc6' },
    ],
    traps: [
      {
        name: 'Early …Ng4 and the f3 point',
        moves: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Ng4 Bb5+',
        text: {
          en: 'Without f3, ...Ng4 hits the e3 bishop; but Bb5+ first can disrupt Black. Know the move orders.',
          fr: 'Sans f3, ...Cg4 attaque le fou e3 ; mais Fb5+ d’abord peut déranger les Noirs. Connaissez les ordres de coups.',
          fa: 'بدون f3، ...Ng4 به فیل e3 حمله می‌کند؛ اما Bb5+ پیش از آن می‌تواند سیاه را به هم بریزد. ترتیب حرکات را بدان.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Black fianchettoes on g7, aiming the "dragon" bishop down the long diagonal. Opposite-side castling races are typical.',
        ideas: { w: ['Castle long and storm with h4-h5 to open the h-file.', 'Trade the g7 bishop with Bh6.'], b: ['Use the g7 bishop and the c-file.', 'Sacrifice the exchange on c3 to break White\'s king.'] },
        plans: ['White: Be3, f3, Qd2, O-O-O, h4-h5, Bh6.', 'Black: ...Nc6, ...Bd7, ...Rc8, ...Ne5-c4, ...Rxc3.'],
        structure: 'Black has a central majority and the half-open c-file; g6 is the target of White\'s pawn storm.',
        mistake: 'Slow defence as Black: in the Yugoslav, counterattack speed decides.',
      },
      fr: {
        summary: 'Les Noirs fianchettent en g7 et pointent le fou « dragon » sur la grande diagonale. Courses de roques opposés typiques.',
        ideas: { w: ['Roquer long et pousser h4-h5 pour ouvrir la colonne h.', 'Échanger le fou g7 par Fh6.'], b: ['Utiliser le fou g7 et la colonne c.', 'Sacrifier la qualité en c3 pour casser le roi blanc.'] },
        plans: ['Blancs : Fe3, f3, Dd2, O-O-O, h4-h5, Fh6.', 'Noirs : ...Cc6, ...Fd7, ...Tc8, ...Ce5-c4, ...Txc3.'],
        structure: 'Majorité centrale noire et colonne c semi-ouverte ; g6 est la cible de l’avalanche blanche.',
        mistake: 'Défendre lentement avec les Noirs : dans la Yougoslave, la vitesse de la contre-attaque décide.',
      },
      fa: {
        summary: 'سیاه روی g7 فیانکتو می‌کند و فیل «اژدها» را به قطر بلند نشانه می‌گیرد. مسابقه‌ی قلعه‌های مخالف معمول است.',
        ideas: { w: ['قلعه‌ی بزرگ برو و با h4-h5 ستون h را باز کن.', 'فیل g7 را با Bh6 تعویض کن.'], b: ['از فیل g7 و ستون c استفاده کن.', 'با فدای کیفیت روی c3 قلعه‌ی سفید را بشکن.'] },
        plans: ['سفید: Be3، f3، Qd2، قلعه‌ی بزرگ، h4-h5 و Bh6.', 'سیاه: ...Nc6، ...Bd7، ...Rc8، ...Ne5-c4 و ...Rxc3.'],
        structure: 'اکثریت مرکزی و ستون نیمه‌باز c برای سیاه؛ g6 هدف هجوم پیاده‌های سفید است.',
        mistake: 'دفاع کند با سیاه: در حمله‌ی یوگسلاوی سرعت ضدحمله تعیین‌کننده است.',
      },
    },
  },

  'sicilian-sveshnikov': {
    variations: [
      { name: 'Main line 9.Bxf6', moves: 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5 Bxf6 gxf6 Nd5 f5' },
      { name: '9.Nd5', moves: 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5 Nd5 Be7 Bxf6 Bxf6 c3' },
      { name: '7.Nd5 sideline', moves: 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Nd5 Nxd5 exd5 Nb8 c4' },
    ],
    traps: [
      {
        name: 'Forgetting ...d6',
        moves: 'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 a6 Nd6+ Bxd6 Qxd6',
        text: {
          en: 'After Ndb5, ...d6 is forced: otherwise Nd6+ wins the dark-squared bishop and dominates.',
          fr: 'Après Cdb5, ...d6 est forcé : sinon Cd6+ gagne le fou de cases noires et domine.',
          fa: 'پس از Ndb5 حرکت ...d6 اجباری است: وگرنه Nd6+ فیل خانه‌سیاه را می‌گیرد و مسلط می‌شود.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Black plays ...e5 at once, accepting a hole on d5 and a backward d-pawn for time, space and active pieces.',
        ideas: { w: ['Control d5 with Nd5, c3-Nc2-e3 and Bxf6.', 'Play on the queenside with a4.'], b: ['Bishop pair and ...f5 to break White\'s grip.', 'Kingside play with ...f5-f4 and the open g-file.'] },
        plans: ['White: Bxf6, Nd5, c3, Nc2-e3, a4.', 'Black: ...f5, ...Bg7, ...O-O, ...Be6 and ...f4.'],
        structure: 'Black\'s d6 pawn is backward; d5 is White\'s outpost. Doubled f-pawns become a dynamic asset.',
        mistake: 'Passive play as Black: without ...f5, the d5 knight crushes.',
      },
      fr: {
        summary: 'Les Noirs jouent ...e5 tout de suite, acceptant un trou en d5 et un pion d arriéré contre du temps, de l’espace et des pièces actives.',
        ideas: { w: ['Contrôler d5 par Cd5, c3-Cc2-e3 et Fxf6.', 'Jouer à l’aile dame avec a4.'], b: ['Paire de fous et ...f5 pour briser l’emprise blanche.', 'Jeu à l’aile roi par ...f5-f4 et la colonne g ouverte.'] },
        plans: ['Blancs : Fxf6, Cd5, c3, Cc2-e3, a4.', 'Noirs : ...f5, ...Fg7, ...O-O, ...Fe6 et ...f4.'],
        structure: 'Le pion d6 est arriéré ; d5 est l’avant-poste blanc. Les pions f doublés deviennent un atout dynamique.',
        mistake: 'Jouer passivement avec les Noirs : sans ...f5, le cavalier d5 écrase tout.',
      },
      fa: {
        summary: 'سیاه فوراً ...e5 بازی می‌کند و حفره‌ی d5 و پیاده‌ی عقب‌مانده‌ی d را در ازای زمان، فضا و مهره‌های فعال می‌پذیرد.',
        ideas: { w: ['d5 را با Nd5، مانور c3-Nc2-e3 و Bxf6 کنترل کن.', 'با a4 در جناح وزیر بازی کن.'], b: ['جفت فیل و ...f5 برای شکستن کنترل سفید.', 'بازی در جناح شاه با ...f5-f4 و ستون باز g.'] },
        plans: ['سفید: Bxf6، Nd5، c3، Nc2-e3 و a4.', 'سیاه: ...f5، ...Bg7، قلعه، ...Be6 و ...f4.'],
        structure: 'پیاده‌ی d6 عقب‌مانده است؛ d5 پایگاه سفید است. پیاده‌های دوبله‌ی f امتیازی پویا می‌شوند.',
        mistake: 'بازی منفعل با سیاه: بدون ...f5 اسب d5 همه‌چیز را خرد می‌کند.',
      },
    },
  },

  'sicilian-taimanov': {
    variations: [
      { name: 'English Attack (Be3, Qd2)', moves: 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be3 a6 Qd2 Nf6 O-O-O Bb4 f3' },
      { name: 'Be2 main line', moves: 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be2 a6 O-O Nf6 Be3 Bb4 Na4' },
      { name: '5.Nb5 line', moves: 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nb5 d6 c4 Nf6 N1c3 a6 Na3 Be7' },
    ],
    traps: [
      {
        name: 'Nb5 and the d6 square',
        moves: 'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 a6 Ndb5',
        text: {
          en: 'If Black omits ...Qc7 or ...d6, a knight can jump to b5 and d6. Keep d6 covered.',
          fr: 'Si les Noirs oublient ...Dc7 ou ...d6, un cavalier peut sauter en b5 puis d6. Gardez d6 couverte.',
          fa: 'اگر سیاه ...Qc7 یا ...d6 را فراموش کند، اسب می‌تواند به b5 و سپس d6 بپرد. d6 را پوشش بده.',
        },
      },
    ],
    text: {
      en: {
        summary: 'A flexible Sicilian: ...e6, ...Nc6 and ...Qc7 keep the d-pawn at home and many structures open.',
        ideas: { w: ['Castle long and push g4-g5 in the English Attack.', 'Target the d6 square.'], b: ['Pin with ...Bb4 and hit e4.', 'Break with ...d5 or ...b5.'] },
        plans: ['White: Be3, Qd2, O-O-O, f3, g4.', 'Black: ...a6, ...Nf6, ...Bb4 or ...Be7, ...b5, ...Bb7.'],
        structure: 'Black has a flexible e6-d7 centre; often transposes to a Scheveningen with ...d6.',
        mistake: 'Playing ...d5 too early: the centre opens while Black is behind in development.',
      },
      fr: {
        summary: 'Une Sicilienne souple : ...e6, ...Cc6 et ...Dc7 gardent le pion d chez lui et beaucoup de structures possibles.',
        ideas: { w: ['Roquer long et pousser g4-g5 dans l’Attaque anglaise.', 'Viser la case d6.'], b: ['Clouer par ...Fb4 et attaquer e4.', 'Rompre par ...d5 ou ...b5.'] },
        plans: ['Blancs : Fe3, Dd2, O-O-O, f3, g4.', 'Noirs : ...a6, ...Cf6, ...Fb4 ou ...Fe7, ...b5, ...Fb7.'],
        structure: 'Centre noir souple e6-d7 ; transpose souvent en Scheveningue avec ...d6.',
        mistake: 'Jouer ...d5 trop tôt : le centre s’ouvre alors que les Noirs sont en retard de développement.',
      },
      fa: {
        summary: 'سیسیلی منعطف: ...e6، ...Nc6 و ...Qc7 پیاده‌ی d را در خانه نگه می‌دارند و ساختارهای زیادی را ممکن می‌کنند.',
        ideas: { w: ['در حمله‌ی انگلیسی قلعه‌ی بزرگ برو و g4-g5 را پیش ببر.', 'خانه‌ی d6 را هدف بگیر.'], b: ['با ...Bb4 آچمز کن و به e4 فشار بیاور.', 'با ...d5 یا ...b5 ضربه بزن.'] },
        plans: ['سفید: Be3، Qd2، قلعه‌ی بزرگ، f3 و g4.', 'سیاه: ...a6، ...Nf6، ...Bb4 یا ...Be7، ...b5 و ...Bb7.'],
        structure: 'مرکز منعطف e6-d7 برای سیاه؛ اغلب با ...d6 به شوننینگن تبدیل می‌شود.',
        mistake: 'بازی زودهنگام ...d5: مرکز باز می‌شود درحالی‌که سیاه در توسعه عقب است.',
      },
    },
  },

  'sicilian-alapin': {
    variations: [
      { name: '2...Nf6 main line', moves: 'e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6 Bc4 Nb6 Bb5' },
      { name: '2...d5', moves: 'e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3 Bg4 Be2 e6 O-O Nc6' },
      { name: '2...e6 (French-like)', moves: 'e4 c5 c3 e6 d4 d5 exd5 exd5 Nf3 Nc6 Bb5 Bd6' },
    ],
    traps: [
      {
        name: 'The e5 knight hunt',
        moves: 'e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 Bc4 Nb6 Bb3 d5 exd6 Qxd6 O-O',
        text: {
          en: 'The d5 knight gets chased around: gain tempi with Bc4, Bb3 and c4 while developing.',
          fr: 'Le cavalier d5 se fait chasser : gagnez des temps avec Fc4, Fb3 et c4 tout en vous développant.',
          fa: 'اسب d5 مدام دنبال می‌شود: با Bc4، Bb3 و c4 در حین توسعه زمان ببر.',
        },
      },
    ],
    text: {
      en: {
        summary: 'White answers the Sicilian with c3, preparing d4 to build a classical centre and avoid Open Sicilian theory.',
        ideas: { w: ['Build a c3-d4 centre.', 'Use the isolated d-pawn as an attacking asset when it appears.'], b: ['Hit the centre at once with ...Nf6 or ...d5.', 'Play against White\'s isolated pawn in the endgame.'] },
        plans: ['White: d4, Nf3, Bd3/Bc4, O-O and a kingside attack.', 'Black: ...Nf6/...d5, ...Nc6, ...Bg4, quick development.'],
        structure: 'Often an isolated queen\'s pawn for White after cxd4.',
        mistake: 'Playing c3 and then forgetting d4: Black equalises comfortably.',
      },
      fr: {
        summary: 'Les Blancs répondent à la Sicilienne par c3, préparant d4 pour bâtir un centre classique et éviter la théorie de la Sicilienne ouverte.',
        ideas: { w: ['Bâtir un centre c3-d4.', 'Utiliser le pion d isolé comme atout d’attaque quand il apparaît.'], b: ['Frapper le centre tout de suite par ...Cf6 ou ...d5.', 'Jouer contre le pion isolé blanc en finale.'] },
        plans: ['Blancs : d4, Cf3, Fd3/Fc4, O-O et attaque à l’aile roi.', 'Noirs : ...Cf6/...d5, ...Cc6, ...Fg4, développement rapide.'],
        structure: 'Souvent un pion dame isolé pour les Blancs après cxd4.',
        mistake: 'Jouer c3 puis oublier d4 : les Noirs égalisent facilement.',
      },
      fa: {
        summary: 'سفید با c3 به سیسیلی پاسخ می‌دهد تا d4 را آماده کند، مرکز کلاسیک بسازد و از تئوری سیسیلی باز دوری کند.',
        ideas: { w: ['مرکز c3-d4 بساز.', 'وقتی پیاده‌ی منفرد d ایجاد شد از آن برای حمله استفاده کن.'], b: ['فوراً با ...Nf6 یا ...d5 به مرکز ضربه بزن.', 'در آخربازی علیه پیاده‌ی منفرد سفید بازی کن.'] },
        plans: ['سفید: d4، Nf3، Bd3 یا Bc4، قلعه و حمله در جناح شاه.', 'سیاه: ...Nf6 یا ...d5، ...Nc6، ...Bg4 و توسعه‌ی سریع.'],
        structure: 'اغلب پس از cxd4 پیاده‌ی منفرد وزیر برای سفید.',
        mistake: 'بازی c3 و فراموش کردن d4: سیاه به‌راحتی برابر می‌کند.',
      },
    },
  },

  'smith-morra': {
    variations: [
      { name: 'Classical (…Nc6, …d6, …e6)', moves: 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 e6 O-O Nf6 Qe2 Be7 Rd1' },
      { name: 'Siberian (…Qc7, …Nd4)', moves: 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Qc7 O-O Nf6 Qe2 Ng4 h3 Nd4' },
      { name: 'Declined 3...Nf6', moves: 'e4 c5 d4 cxd4 c3 Nf6 e5 Nd5 cxd4 d6 Nf3 Nc6' },
    ],
    traps: [
      {
        name: 'The Siberian trap',
        moves: 'e4 c5 d4 cxd4 c3 dxc3 Nxc3 Nc6 Nf3 e6 Bc4 Qc7 O-O Nf6 Qe2 Ng4 h3 Nd4 Nxd4 Qh2#',
        text: {
          en: 'White\'s natural h3?? walks into ...Nd4! and mate on h2. Respect Black\'s counterplay.',
          fr: 'Le naturel h3 ?? tombe dans ...Cd4 ! et mat en h2. Respectez le contre-jeu noir.',
          fa: 'حرکت طبیعی h3؟؟ به ...Nd4! و مات روی h2 می‌انجامد. ضدبازی سیاه را جدی بگیر.',
        },
      },
    ],
    text: {
      en: {
        summary: 'White gives a pawn against the Sicilian for open files, rapid development and pressure on d6.',
        ideas: { w: ['Rooks on c1 and d1, bishop on c4 against f7 and e6.', 'Knight jumps to d5 or b5.'], b: ['Develop solidly and return the pawn when needed.', 'Trade pieces: every exchange helps the defender.'] },
        plans: ['White: Nf3, Bc4, O-O, Qe2, Rd1, Bf4 or Bg5.', 'Black: ...Nc6, ...d6, ...e6, ...Be7, ...a6, ...Qc7.'],
        structure: 'White has no d-pawn: open c- and d-files for the rooks.',
        mistake: 'Getting greedy or slow as Black: castle early and neutralise the pressure on d6.',
      },
      fr: {
        summary: 'Les Blancs donnent un pion contre la Sicilienne pour des colonnes ouvertes, un développement rapide et une pression sur d6.',
        ideas: { w: ['Tours en c1 et d1, fou en c4 contre f7 et e6.', 'Sauts de cavalier en d5 ou b5.'], b: ['Se développer solidement et rendre le pion si nécessaire.', 'Échanger des pièces : chaque échange aide le défenseur.'] },
        plans: ['Blancs : Cf3, Fc4, O-O, De2, Td1, Ff4 ou Fg5.', 'Noirs : ...Cc6, ...d6, ...e6, ...Fe7, ...a6, ...Dc7.'],
        structure: 'Plus de pion d blanc : colonnes c et d ouvertes pour les tours.',
        mistake: 'Être gourmand ou lent avec les Noirs : roquez tôt et neutralisez la pression sur d6.',
      },
      fa: {
        summary: 'سفید در برابر سیسیلی پیاده می‌دهد تا ستون‌های باز، توسعه‌ی سریع و فشار بر d6 بگیرد.',
        ideas: { w: ['رخ‌ها روی c1 و d1، فیل روی c4 علیه f7 و e6.', 'پرش اسب به d5 یا b5.'], b: ['محکم توسعه بده و در صورت نیاز پیاده را پس بده.', 'مهره‌ها را تعویض کن: هر تعویض به مدافع کمک می‌کند.'] },
        plans: ['سفید: Nf3، Bc4، قلعه، Qe2، Rd1 و Bf4 یا Bg5.', 'سیاه: ...Nc6، ...d6، ...e6، ...Be7، ...a6 و ...Qc7.'],
        structure: 'سفید پیاده‌ی d ندارد: ستون‌های باز c و d برای رخ‌ها.',
        mistake: 'حرص یا کندی با سیاه: زود قلعه برو و فشار بر d6 را خنثی کن.',
      },
    },
  },

  french: {
    variations: [
      { name: 'Classical Steinitz (e5)', moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 Nf3 Nc6 Be3 a6 Qd2 b5' },
      { name: 'Classical 4.Bg5', moves: 'e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7 Bxe7 Qxe7 f4 O-O Nf3 c5' },
      { name: 'MacCutcheon', moves: 'e4 e6 d4 d5 Nc3 Nf6 Bg5 Bb4 e5 h6 Bd2 Bxc3 bxc3 Ne4 Qg4 g6' },
    ],
    traps: [
      {
        name: 'The bad bishop stays bad',
        moves: 'e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 Nf3 Nc6 Be3 cxd4 Nxd4 Bc5 Qd2 O-O O-O-O',
        text: {
          en: 'If Black never breaks with ...c5 and ...f6, White\'s kingside attack arrives unopposed.',
          fr: 'Si les Noirs ne rompent jamais par ...c5 et ...f6, l’attaque blanche à l’aile roi arrive sans opposition.',
          fa: 'اگر سیاه هرگز با ...c5 و ...f6 ضربه نزند، حمله‌ی سفید در جناح شاه بی‌مانع می‌رسد.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Black builds the e6-d5 chain and counter-attacks the base of White\'s centre. Solid, strategic and full of counterplay.',
        ideas: { w: ['Gain space with e5 and attack on the kingside.', 'Support d4 with c3, Nf3 and f4.'], b: ['Hit the chain with ...c5 and ...f6.', 'Free the light-squared bishop via ...b6-Ba6 or ...Bd7-e8-h5.'] },
        plans: ['White: e5, f4, Nf3, Be3, Qd2, O-O-O.', 'Black: ...c5, ...Nc6, ...Qb6, ...f6 and queenside play.'],
        structure: 'Locked centre after e5: White plays on the kingside, Black on the queenside.',
        mistake: 'Leaving the c8 bishop locked forever: plan its route early.',
      },
      fr: {
        summary: 'Les Noirs bâtissent la chaîne e6-d5 et contre-attaquent la base du centre blanc. Solide, stratégique et riche en contre-jeu.',
        ideas: { w: ['Gagner de l’espace par e5 et attaquer à l’aile roi.', 'Soutenir d4 par c3, Cf3 et f4.'], b: ['Frapper la chaîne par ...c5 et ...f6.', 'Libérer le fou de cases blanches par ...b6-Fa6 ou ...Fd7-e8-h5.'] },
        plans: ['Blancs : e5, f4, Cf3, Fe3, Dd2, O-O-O.', 'Noirs : ...c5, ...Cc6, ...Db6, ...f6 et jeu à l’aile dame.'],
        structure: 'Centre bloqué après e5 : les Blancs jouent à l’aile roi, les Noirs à l’aile dame.',
        mistake: 'Laisser le fou c8 enfermé pour toujours : planifiez sa sortie tôt.',
      },
      fa: {
        summary: 'سیاه زنجیره‌ی e6-d5 را می‌سازد و به پایه‌ی مرکز سفید ضدحمله می‌کند. محکم، استراتژیک و پر از ضدبازی.',
        ideas: { w: ['با e5 فضا بگیر و در جناح شاه حمله کن.', 'از d4 با c3، Nf3 و f4 حمایت کن.'], b: ['با ...c5 و ...f6 به زنجیره ضربه بزن.', 'فیل خانه‌سفید را از مسیر ...b6-Ba6 یا ...Bd7-e8-h5 آزاد کن.'] },
        plans: ['سفید: e5، f4، Nf3، Be3، Qd2 و قلعه‌ی بزرگ.', 'سیاه: ...c5، ...Nc6، ...Qb6، ...f6 و بازی در جناح وزیر.'],
        structure: 'مرکز قفل‌شده پس از e5: سفید در جناح شاه و سیاه در جناح وزیر بازی می‌کند.',
        mistake: 'زندانی گذاشتن همیشگی فیل c8: مسیر آن را زود برنامه‌ریزی کن.',
      },
    },
  },

  'french-winawer': {
    variations: [
      { name: 'Main line 7.Qg4', moves: 'e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4 O-O Bd3 Nbc6' },
      { name: 'Poisoned Pawn 7...Qc7', moves: 'e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4 Qc7 Qxg7 Rg8 Qxh7 cxd4' },
      { name: 'Positional 7.Nf3', moves: 'e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Nf3 Qa5 Bd2 Nbc6' },
    ],
    traps: [
      {
        name: 'Qg4 and the g7 pawn',
        moves: 'e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Nc6 Qg4 Kf8',
        text: {
          en: 'Without ...Ne7 ready, Qg4 hits g7 and Black must lose castling rights or the pawn.',
          fr: 'Sans ...Ce7 prêt, Dg4 attaque g7 et les Noirs perdent le droit au roque ou le pion.',
          fa: 'بدون آمادگی ...Ne7، Qg4 به g7 حمله می‌کند و سیاه یا حق قلعه را از دست می‌دهد یا پیاده را.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Black pins the c3 knight with ...Bb4 and gives up the bishop to damage White\'s pawns. Sharp and highly unbalanced.',
        ideas: { w: ['Bishop pair and dark squares around Black\'s king.', 'Attack g7 with Qg4.'], b: ['Target the doubled c-pawns.', 'Pressure d4 with ...c5, ...Nbc6 and ...Qa5.'] },
        plans: ['White: Qg4, Bd3, Ne2, h4 and the dark squares.', 'Black: ...Ne7, ...Nbc6, ...Qa5/...Qc7, ...Bd7 and queenside play.'],
        structure: 'White\'s doubled c-pawns against Black\'s weak dark squares.',
        mistake: 'Grabbing g7 without calculating: the Poisoned Pawn line is a forced tactical battle.',
      },
      fr: {
        summary: 'Les Noirs clouent le cavalier c3 par ...Fb4 et donnent le fou pour abîmer les pions blancs. Tranchant et très déséquilibré.',
        ideas: { w: ['Paire de fous et cases noires autour du roi noir.', 'Attaquer g7 par Dg4.'], b: ['Viser les pions c doublés.', 'Presser d4 par ...c5, ...Cbc6 et ...Da5.'] },
        plans: ['Blancs : Dg4, Fd3, Ce2, h4 et les cases noires.', 'Noirs : ...Ce7, ...Cbc6, ...Da5/...Dc7, ...Fd7 et jeu à l’aile dame.'],
        structure: 'Pions c doublés des Blancs contre les cases noires faibles des Noirs.',
        mistake: 'Prendre g7 sans calculer : la ligne du Pion empoisonné est une bataille tactique forcée.',
      },
      fa: {
        summary: 'سیاه با ...Bb4 اسب c3 را آچمز می‌کند و فیل را می‌دهد تا پیاده‌های سفید را خراب کند. تیز و بسیار نامتعادل.',
        ideas: { w: ['جفت فیل و خانه‌های سیاه اطراف شاه سیاه.', 'با Qg4 به g7 حمله کن.'], b: ['پیاده‌های دوبله‌ی c را هدف بگیر.', 'با ...c5، ...Nbc6 و ...Qa5 به d4 فشار بیاور.'] },
        plans: ['سفید: Qg4، Bd3، Ne2، h4 و خانه‌های سیاه.', 'سیاه: ...Ne7، ...Nbc6، ...Qa5 یا ...Qc7، ...Bd7 و بازی در جناح وزیر.'],
        structure: 'پیاده‌های دوبله‌ی c سفید در برابر خانه‌های سیاه ضعیف سیاه.',
        mistake: 'گرفتن g7 بدون محاسبه: خط پیاده‌ی مسموم نبردی تاکتیکی و اجباری است.',
      },
    },
  },

  'french-advance': {
    variations: [
      { name: 'Main line 5...Qb6', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Nbd2 Na5 Be2 Bd7' },
      { name: 'Milner-Barry Gambit', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4 Bd7 O-O Nxd4 Nxd4 Qxd4 Nc3' },
      { name: '5...Bd7 line', moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Bd7 Be2 Nge7 O-O Ng6' },
    ],
    traps: [
      {
        name: 'Greedy …Qxb2',
        moves: 'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Nbd2 Na5 b4 cxb3 Nxb3',
        text: {
          en: 'The c4-advance locks the queenside; White answers with b4 and keeps the b-file under control.',
          fr: 'L’avance c4 bloque l’aile dame ; les Blancs répondent par b4 et gardent la colonne b sous contrôle.',
          fa: 'پیشروی c4 جناح وزیر را قفل می‌کند؛ سفید با b4 پاسخ می‌دهد و ستون b را کنترل می‌کند.',
        },
      },
    ],
    text: {
      en: {
        summary: 'White closes the centre with e5, gaining space and cramping Black. The fight revolves around the d4 pawn.',
        ideas: { w: ['Support d4 with c3 and Nf3.', 'Use the space for a kingside attack.'], b: ['Pile up on d4 with ...c5, ...Nc6, ...Qb6.', 'Undermine e5 later with ...f6.'] },
        plans: ['White: c3, Nf3, a3, b4 or Bd3 and O-O.', 'Black: ...c5, ...Nc6, ...Qb6, ...Bd7, ...Nge7-f5.'],
        structure: 'The classic French chain: White pawns d4-e5, Black pawns d5-e6.',
        mistake: 'Losing d4: count attackers and defenders on d4 every move.',
      },
      fr: {
        summary: 'Les Blancs ferment le centre par e5, gagnent de l’espace et gênent les Noirs. La lutte tourne autour du pion d4.',
        ideas: { w: ['Soutenir d4 par c3 et Cf3.', 'Utiliser l’espace pour une attaque à l’aile roi.'], b: ['Accumuler sur d4 par ...c5, ...Cc6, ...Db6.', 'Miner e5 plus tard par ...f6.'] },
        plans: ['Blancs : c3, Cf3, a3, b4 ou Fd3 et O-O.', 'Noirs : ...c5, ...Cc6, ...Db6, ...Fd7, ...Cge7-f5.'],
        structure: 'La chaîne française classique : pions blancs d4-e5, pions noirs d5-e6.',
        mistake: 'Perdre d4 : comptez attaquants et défenseurs de d4 à chaque coup.',
      },
      fa: {
        summary: 'سفید با e5 مرکز را می‌بندد، فضا می‌گیرد و سیاه را تنگ می‌کند. نبرد حول پیاده‌ی d4 است.',
        ideas: { w: ['با c3 و Nf3 از d4 حمایت کن.', 'از فضا برای حمله در جناح شاه استفاده کن.'], b: ['با ...c5، ...Nc6 و ...Qb6 روی d4 تمرکز کن.', 'بعداً با ...f6 پایه‌ی e5 را سست کن.'] },
        plans: ['سفید: c3، Nf3، a3، b4 یا Bd3 و قلعه.', 'سیاه: ...c5، ...Nc6، ...Qb6، ...Bd7 و ...Nge7-f5.'],
        structure: 'زنجیره‌ی کلاسیک فرانسوی: پیاده‌های سفید d4-e5 و پیاده‌های سیاه d5-e6.',
        mistake: 'از دست دادن d4: در هر حرکت مهاجمان و مدافعان d4 را بشمار.',
      },
    },
  },

  'french-tarrasch': {
    variations: [
      { name: 'Open 3...c5 4.exd5 exd5', moves: 'e4 e6 d4 d5 Nd2 c5 exd5 exd5 Ngf3 Nc6 Bb5 Bd6 dxc5 Bxc5 O-O Ne7 Nb3 Bd6' },
      { name: 'Closed 3...Nf6', moves: 'e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ne2 cxd4 cxd4 f6' },
      { name: 'Rubinstein 3...dxe4', moves: 'e4 e6 d4 d5 Nd2 dxe4 Nxe4 Nd7 Nf3 Ngf6 Nxf6+ Nxf6 c3 c5' },
    ],
    traps: [
      {
        name: 'The isolated pawn blockade',
        moves: 'e4 e6 d4 d5 Nd2 c5 exd5 exd5 Ngf3 Nc6 Bb5 Bd6 dxc5 Bxc5 O-O Ne7 Nb3 Bd6 Nbd4 O-O',
        text: {
          en: 'White blockades the isolated d5 pawn with a knight on d4; trades favour White in the long run.',
          fr: 'Les Blancs bloquent le pion isolé d5 avec un cavalier en d4 ; les échanges favorisent les Blancs à long terme.',
          fa: 'سفید پیاده‌ی منفرد d5 را با اسبی روی d4 محاصره می‌کند؛ تعویض‌ها در درازمدت به نفع سفید است.',
        },
      },
    ],
    text: {
      en: {
        summary: 'White plays Nd2 instead of Nc3, avoiding the Winawer pin and keeping c3 free for a pawn.',
        ideas: { w: ['Play against an isolated d5 pawn.', 'Keep c3 available to support d4.'], b: ['Free play with ...c5 and an active isolated pawn.', 'Quick development with ...Nc6, ...Bd6, ...Ne7.'] },
        plans: ['White: Ngf3, Bb5, dxc5, O-O, Nb3-d4.', 'Black: ...Nc6, ...Bd6, ...Ne7, ...O-O and ...Bg4.'],
        structure: 'Often an isolated queen\'s pawn on d5 for Black.',
        mistake: 'Trading pieces aimlessly as Black: the isolated pawn needs activity to compensate.',
      },
      fr: {
        summary: 'Les Blancs jouent Cd2 au lieu de Cc3, évitant le clouage de la Winawer et gardant c3 libre pour un pion.',
        ideas: { w: ['Jouer contre un pion d5 isolé.', 'Garder c3 disponible pour soutenir d4.'], b: ['Jeu libre par ...c5 et un pion isolé actif.', 'Développement rapide par ...Cc6, ...Fd6, ...Ce7.'] },
        plans: ['Blancs : Cgf3, Fb5, dxc5, O-O, Cb3-d4.', 'Noirs : ...Cc6, ...Fd6, ...Ce7, ...O-O et ...Fg4.'],
        structure: 'Souvent un pion dame isolé en d5 pour les Noirs.',
        mistake: 'Échanger des pièces sans but avec les Noirs : le pion isolé a besoin d’activité.',
      },
      fa: {
        summary: 'سفید به‌جای Nc3 حرکت Nd2 را بازی می‌کند تا از آچمز وینوِر دوری کند و c3 را برای پیاده آزاد نگه دارد.',
        ideas: { w: ['علیه پیاده‌ی منفرد d5 بازی کن.', 'c3 را برای حمایت از d4 آزاد نگه دار.'], b: ['بازی آزاد با ...c5 و پیاده‌ی منفرد فعال.', 'توسعه‌ی سریع با ...Nc6، ...Bd6 و ...Ne7.'] },
        plans: ['سفید: Ngf3، Bb5، dxc5، قلعه و Nb3-d4.', 'سیاه: ...Nc6، ...Bd6، ...Ne7، قلعه و ...Bg4.'],
        structure: 'اغلب پیاده‌ی منفرد وزیر روی d5 برای سیاه.',
        mistake: 'تعویض بی‌هدف مهره‌ها با سیاه: پیاده‌ی منفرد برای جبران به فعالیت نیاز دارد.',
      },
    },
  },

  'caro-kann': {
    variations: [
      { name: 'Classical 4...Bf5', moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3' },
      { name: 'Karpov 4...Nd7', moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Nf3 Ngf6 Nxf6+ Nxf6 c3 Bf5' },
      { name: 'Exchange / Panov', moves: 'e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Be7' },
    ],
    traps: [
      {
        name: 'Nd6 smothered mate',
        moves: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6 Nd6#',
        text: {
          en: 'In the Karpov line, ...Ngf6?? with the queen on e2 allows Nd6 smothered mate. Play ...Ndf6 or ...e6 carefully.',
          fr: 'Dans la ligne Karpov, ...Cgf6 ?? avec la dame en e2 permet Cd6 mat étouffé. Attention.',
          fa: 'در خط کارپوف، ...Ngf6؟؟ وقتی وزیر روی e2 است مات خفه با Nd6 را ممکن می‌کند. مراقب باش.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Black supports ...d5 with the c-pawn so the light-squared bishop can develop before ...e6. Extremely solid.',
        ideas: { w: ['Gain space with h4-h5 against the f5/g6 bishop.', 'Castle long and use the space advantage.'], b: ['Good bishop outside the chain.', 'Solid ...c6-e6 structure, then ...c5 or ...e5 breaks.'] },
        plans: ['White: Ng3, h4-h5, Nf3, Bd3, Qe2, Bd2, O-O-O.', 'Black: ...Bf5-g6, ...Nd7, ...Ngf6, ...e6, ...Qc7, ...O-O-O.'],
        structure: 'Half-open d-file; Black has a healthy pawn structure without weaknesses.',
        mistake: 'Playing ...e6 before developing the c8 bishop: it defeats the idea of the opening.',
      },
      fr: {
        summary: 'Les Noirs soutiennent ...d5 avec le pion c pour sortir le fou de cases blanches avant ...e6. Extrêmement solide.',
        ideas: { w: ['Gagner de l’espace par h4-h5 contre le fou f5/g6.', 'Roquer long et utiliser l’avantage d’espace.'], b: ['Bon fou hors de la chaîne.', 'Structure solide ...c6-e6, puis ruptures ...c5 ou ...e5.'] },
        plans: ['Blancs : Cg3, h4-h5, Cf3, Fd3, De2, Fd2, O-O-O.', 'Noirs : ...Ff5-g6, ...Cd7, ...Cgf6, ...e6, ...Dc7, ...O-O-O.'],
        structure: 'Colonne d semi-ouverte ; les Noirs ont une structure saine sans faiblesse.',
        mistake: 'Jouer ...e6 avant de sortir le fou c8 : on perd l’idée de l’ouverture.',
      },
      fa: {
        summary: 'سیاه با پیاده‌ی c از ...d5 حمایت می‌کند تا فیل خانه‌سفید پیش از ...e6 بیرون بیاید. بسیار محکم.',
        ideas: { w: ['با h4-h5 علیه فیل f5/g6 فضا بگیر.', 'قلعه‌ی بزرگ برو و از برتری فضا استفاده کن.'], b: ['فیل خوب بیرون از زنجیره.', 'ساختار محکم ...c6-e6 و سپس ضربه‌های ...c5 یا ...e5.'] },
        plans: ['سفید: Ng3، h4-h5، Nf3، Bd3، Qe2، Bd2 و قلعه‌ی بزرگ.', 'سیاه: ...Bf5-g6، ...Nd7، ...Ngf6، ...e6، ...Qc7 و قلعه‌ی بزرگ.'],
        structure: 'ستون نیمه‌باز d؛ سیاه ساختاری سالم و بی‌ضعف دارد.',
        mistake: 'بازی ...e6 پیش از بیرون آوردن فیل c8: ایده‌ی گشایش از بین می‌رود.',
      },
    },
  },

  'caro-advance': {
    variations: [
      { name: 'Short Variation', moves: 'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3 Nd7 O-O Ne7 c4' },
      { name: 'Van der Wiel 4.Nc3', moves: 'e4 c6 d4 d5 e5 Bf5 Nc3 e6 g4 Bg6 Nge2 c5 h4 h5' },
      { name: 'Botvinnik-Carls 3...c5', moves: 'e4 c6 d4 d5 e5 c5 dxc5 Nc6 Bb5 e6 Be3 Ne7' },
    ],
    traps: [
      {
        name: 'Trapping the f5 bishop',
        moves: 'e4 c6 d4 d5 e5 Bf5 g4 Be4 f3 Bg6 h4 h5 e6',
        text: {
          en: 'Aggressive pawn pushes with g4 and h4 try to trap or bury the bishop; Black must find safe squares in time.',
          fr: 'Les poussées g4 et h4 cherchent à enfermer le fou ; les Noirs doivent trouver des cases sûres à temps.',
          fa: 'پیشروی‌های تهاجمی g4 و h4 می‌خواهند فیل را به دام بیندازند؛ سیاه باید به‌موقع خانه‌ی امن پیدا کند.',
        },
      },
    ],
    text: {
      en: {
        summary: 'White answers the Caro-Kann with e5, grabbing space and fighting for the initiative against the developed f5 bishop.',
        ideas: { w: ['Space with e5; break with c4 or attack with g4/h4.', 'Quick development and pressure on d5.'], b: ['Develop the bishop to f5 first, then ...e6 and ...c5.', 'Undermine e5 with ...f6 later.'] },
        plans: ['White: Nf3, Be2, O-O, c3/c4 and Be3.', 'Black: ...Bf5, ...e6, ...c5, ...Nc6, ...Nge7.'],
        structure: 'A French-like chain but with Black\'s light bishop outside it.',
        mistake: 'Playing ...c5 too late: White consolidates the centre and Black stays passive.',
      },
      fr: {
        summary: 'Les Blancs répondent à la Caro-Kann par e5, prenant de l’espace et luttant pour l’initiative contre le fou f5 développé.',
        ideas: { w: ['Espace avec e5 ; rupture c4 ou attaque g4/h4.', 'Développement rapide et pression sur d5.'], b: ['Sortir d’abord le fou en f5, puis ...e6 et ...c5.', 'Miner e5 plus tard par ...f6.'] },
        plans: ['Blancs : Cf3, Fe2, O-O, c3/c4 et Fe3.', 'Noirs : ...Ff5, ...e6, ...c5, ...Cc6, ...Cge7.'],
        structure: 'Une chaîne de type française, mais avec le fou blanc noir à l’extérieur.',
        mistake: 'Jouer ...c5 trop tard : les Blancs consolident et les Noirs restent passifs.',
      },
      fa: {
        summary: 'سفید با e5 به کاروکان پاسخ می‌دهد، فضا می‌گیرد و برای ابتکار علیه فیل توسعه‌یافته‌ی f5 می‌جنگد.',
        ideas: { w: ['فضا با e5؛ ضربه‌ی c4 یا حمله با g4/h4.', 'توسعه‌ی سریع و فشار بر d5.'], b: ['ابتدا فیل را به f5 ببر، سپس ...e6 و ...c5.', 'بعداً با ...f6 پایه‌ی e5 را سست کن.'] },
        plans: ['سفید: Nf3، Be2، قلعه، c3 یا c4 و Be3.', 'سیاه: ...Bf5، ...e6، ...c5، ...Nc6 و ...Nge7.'],
        structure: 'زنجیره‌ای شبیه فرانسوی ولی با فیل خانه‌سفید سیاه بیرون از آن.',
        mistake: 'دیر بازی کردن ...c5: سفید مرکز را تحکیم می‌کند و سیاه منفعل می‌ماند.',
      },
    },
  },

  pirc: {
    variations: [
      { name: '150 Attack (Be3, Qd2)', moves: 'e4 d6 d4 Nf6 Nc3 g6 Be3 Bg7 Qd2 c6 f3 b5 g4 Nbd7' },
      { name: 'Austrian Attack (f4)', moves: 'e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 O-O Bd3 Na6 O-O c5' },
      { name: 'Classical (Nf3, Be2)', moves: 'e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O O-O c6 a4' },
    ],
    traps: [
      {
        name: 'The e5 push in the Austrian',
        moves: 'e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 O-O e5 Nfd7 h4 c5 h5',
        text: {
          en: 'The Austrian Attack can sweep Black off the board with e5 and h4-h5 if Black reacts slowly.',
          fr: 'L’Attaque autrichienne peut balayer les Noirs avec e5 et h4-h5 s’ils réagissent lentement.',
          fa: 'حمله‌ی اتریشی با e5 و h4-h5 می‌تواند سیاه را جارو کند اگر کند واکنش نشان دهد.',
        },
      },
    ],
    text: {
      en: {
        summary: 'A hypermodern defence: Black lets White build a big centre, then attacks it from the flanks.',
        ideas: { w: ['Big centre and attacking set-ups (150 Attack, Austrian).', 'Castle long and push h4-h5.'], b: ['Fianchetto and hit the centre with ...c5 or ...e5.', 'Queenside expansion with ...c6, ...b5.'] },
        plans: ['White: Be3, Qd2, f3, Bh6, O-O-O, h4.', 'Black: ...Bg7, ...c6, ...b5, ...Nbd7, ...e5.'],
        structure: 'Black stays compact on the first three ranks; White has a broad e4/d4 centre.',
        mistake: 'Waiting passively: Black must strike at the centre before White\'s attack lands.',
      },
      fr: {
        summary: 'Une défense hypermoderne : les Noirs laissent les Blancs bâtir un grand centre, puis l’attaquent par les ailes.',
        ideas: { w: ['Grand centre et systèmes d’attaque (Attaque 150, Autrichienne).', 'Roquer long et pousser h4-h5.'], b: ['Fianchetto et frapper le centre par ...c5 ou ...e5.', 'Expansion à l’aile dame par ...c6, ...b5.'] },
        plans: ['Blancs : Fe3, Dd2, f3, Fh6, O-O-O, h4.', 'Noirs : ...Fg7, ...c6, ...b5, ...Cbd7, ...e5.'],
        structure: 'Les Noirs restent compacts sur les trois premières rangées ; les Blancs ont un large centre e4/d4.',
        mistake: 'Attendre passivement : les Noirs doivent frapper le centre avant que l’attaque blanche n’arrive.',
      },
      fa: {
        summary: 'دفاعی هایپرمدرن: سیاه اجازه می‌دهد سفید مرکز بزرگی بسازد و سپس از جناح‌ها به آن حمله می‌کند.',
        ideas: { w: ['مرکز بزرگ و سیستم‌های حمله‌ای (حمله‌ی ۱۵۰، اتریشی).', 'قلعه‌ی بزرگ برو و h4-h5 را پیش ببر.'], b: ['فیانکتو کن و با ...c5 یا ...e5 به مرکز ضربه بزن.', 'گسترش در جناح وزیر با ...c6 و ...b5.'] },
        plans: ['سفید: Be3، Qd2، f3، Bh6، قلعه‌ی بزرگ و h4.', 'سیاه: ...Bg7، ...c6، ...b5، ...Nbd7 و ...e5.'],
        structure: 'سیاه در سه ردیف اول فشرده می‌ماند؛ سفید مرکز پهن e4/d4 دارد.',
        mistake: 'انتظار منفعلانه: سیاه باید پیش از رسیدن حمله‌ی سفید به مرکز ضربه بزند.',
      },
    },
  },

  alekhine: {
    variations: [
      { name: 'Modern 4.Nf3', moves: 'e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 e6 O-O Be7 c4 Nb6 h3 Bh5' },
      { name: 'Four Pawns Attack', moves: 'e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 f4 dxe5 fxe5 Nc6 Be3 Bf5 Nc3 e6' },
      { name: 'Exchange Variation', moves: 'e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 exd6 cxd6 Nc3 g6 Be3 Bg7' },
    ],
    traps: [
      {
        name: 'The knight runs out of squares',
        moves: 'e4 Nf6 e5 Nd5 c4 Nb6 c5 Nd5 Bc4 e6 Nc3 Nxc3 dxc3',
        text: {
          en: 'Chasing the knight gains space, but over-extension leaves weaknesses behind. Black must not let the knight be trapped.',
          fr: 'Chasser le cavalier gagne de l’espace, mais l’extension crée des faiblesses. Les Noirs ne doivent pas laisser le cavalier être pris.',
          fa: 'دنبال کردن اسب فضا می‌آورد ولی گسترش بیش از حد ضعف می‌سازد. سیاه نباید بگذارد اسب به دام بیفتد.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Black provokes White\'s pawns forward with the knight, then attacks the over-extended centre.',
        ideas: { w: ['Gain space and keep the centre supported.', 'Kick the knight with c4 and keep e5 strong.'], b: ['Hit e5 with ...d6 and pieces.', 'Use the weaknesses left behind the advanced pawns.'] },
        plans: ['White: d4, Nf3, Be2, O-O, c4, h3.', 'Black: ...d6, ...Bg4, ...e6, ...Be7, ...O-O and ...Nc6.'],
        structure: 'White has space with pawns on c4/d4/e5; Black is compact and looks for breaks.',
        mistake: 'Advancing every pawn as White: the centre can collapse under piece pressure.',
      },
      fr: {
        summary: 'Les Noirs poussent les pions blancs en avant avec le cavalier, puis attaquent le centre trop étendu.',
        ideas: { w: ['Gagner de l’espace en gardant le centre soutenu.', 'Chasser le cavalier par c4 et garder e5 fort.'], b: ['Frapper e5 par ...d6 et les pièces.', 'Exploiter les faiblesses derrière les pions avancés.'] },
        plans: ['Blancs : d4, Cf3, Fe2, O-O, c4, h3.', 'Noirs : ...d6, ...Fg4, ...e6, ...Fe7, ...O-O et ...Cc6.'],
        structure: 'Les Blancs ont de l’espace avec des pions c4/d4/e5 ; les Noirs sont compacts et cherchent des ruptures.',
        mistake: 'Avancer tous les pions avec les Blancs : le centre peut s’effondrer sous la pression des pièces.',
      },
      fa: {
        summary: 'سیاه با اسب پیاده‌های سفید را به جلو تحریک می‌کند و سپس به مرکز گسترده‌ی آن حمله می‌کند.',
        ideas: { w: ['فضا بگیر و مرکز را پشتیبانی‌شده نگه دار.', 'با c4 اسب را بران و e5 را قوی نگه دار.'], b: ['با ...d6 و مهره‌ها به e5 ضربه بزن.', 'از ضعف‌های پشت پیاده‌های پیشرفته استفاده کن.'] },
        plans: ['سفید: d4، Nf3، Be2، قلعه، c4 و h3.', 'سیاه: ...d6، ...Bg4، ...e6، ...Be7، قلعه و ...Nc6.'],
        structure: 'سفید با پیاده‌های c4/d4/e5 فضا دارد؛ سیاه فشرده است و دنبال ضربه می‌گردد.',
        mistake: 'پیش بردن همه‌ی پیاده‌ها با سفید: مرکز زیر فشار مهره‌ها فرو می‌ریزد.',
      },
    },
  },

  scandinavian: {
    variations: [
      { name: 'Main line 3...Qa5', moves: 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6' },
      { name: 'Modern 3...Qd6', moves: 'e4 d5 exd5 Qxd5 Nc3 Qd6 d4 Nf6 Nf3 a6 g3 Bg4' },
      { name: 'Modern 2...Nf6', moves: 'e4 d5 exd5 Nf6 d4 Nxd5 Nf3 g6 c4 Nb6 Nc3 Bg7' },
    ],
    traps: [
      {
        name: 'The queen gets cornered',
        moves: 'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 Bg4 h3 Bxf3 Qxf3 c6 Bd2 Qb6 O-O-O',
        text: {
          en: 'The early queen is a target: White gains tempi with Bd2, Nb5 or b4 ideas. Black must keep retreat squares.',
          fr: 'La dame sortie tôt est une cible : les Blancs gagnent des temps avec Fd2, Cb5 ou b4. Gardez des cases de retraite.',
          fa: 'وزیرِ زود بیرون‌آمده هدف است: سفید با Bd2، Nb5 یا ایده‌ی b4 زمان می‌برد. سیاه باید خانه‌ی عقب‌نشینی داشته باشد.',
        },
      },
    ],
    text: {
      en: {
        summary: 'Black challenges e4 immediately and recaptures with the queen, aiming for a solid Caro-Kann-like structure.',
        ideas: { w: ['Gain tempi on the queen with Nc3, Bd2 and Nb5 ideas.', 'Space with d4 and quick development.'], b: ['Retreat the queen to a5 or d6 and develop the bishop to f5 or g4.', 'Solid ...c6-e6 structure.'] },
        plans: ['White: Nc3, d4, Nf3, Bc4, Bd2, Qe2, O-O-O.', 'Black: ...Qa5, ...Nf6, ...c6, ...Bf5, ...e6, ...Nbd7.'],
        structure: 'Half-open e-file for White, a healthy c6-e6 structure for Black.',
        mistake: 'Moving the queen repeatedly: it costs development; place it once and develop.',
      },
      fr: {
        summary: 'Les Noirs contestent e4 tout de suite et reprennent avec la dame, visant une structure solide de type Caro-Kann.',
        ideas: { w: ['Gagner des temps sur la dame par Cc3, Fd2 et Cb5.', 'Espace avec d4 et développement rapide.'], b: ['Replier la dame en a5 ou d6 et sortir le fou en f5 ou g4.', 'Structure solide ...c6-e6.'] },
        plans: ['Blancs : Cc3, d4, Cf3, Fc4, Fd2, De2, O-O-O.', 'Noirs : ...Da5, ...Cf6, ...c6, ...Ff5, ...e6, ...Cbd7.'],
        structure: 'Colonne e semi-ouverte pour les Blancs, structure saine c6-e6 pour les Noirs.',
        mistake: 'Bouger la dame encore et encore : cela coûte du développement.',
      },
      fa: {
        summary: 'سیاه فوراً e4 را به چالش می‌کشد و با وزیر پس می‌گیرد تا به ساختاری محکم شبیه کاروکان برسد.',
        ideas: { w: ['با Nc3، Bd2 و ایده‌ی Nb5 روی وزیر زمان ببر.', 'فضا با d4 و توسعه‌ی سریع.'], b: ['وزیر را به a5 یا d6 برگردان و فیل را به f5 یا g4 ببر.', 'ساختار محکم ...c6-e6.'] },
        plans: ['سفید: Nc3، d4، Nf3، Bc4، Bd2، Qe2 و قلعه‌ی بزرگ.', 'سیاه: ...Qa5، ...Nf6، ...c6، ...Bf5، ...e6 و ...Nbd7.'],
        structure: 'ستون نیمه‌باز e برای سفید و ساختار سالم c6-e6 برای سیاه.',
        mistake: 'حرکت مکرر وزیر: هزینه‌اش توسعه است؛ یک بار جایش را تعیین کن و توسعه بده.',
      },
    },
  },
};
