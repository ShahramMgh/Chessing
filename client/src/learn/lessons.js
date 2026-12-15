// The Learn curriculum: tracks -> lessons. Each lesson has short, professional
// text in English, French and Persian; its practice positions are real Lichess
// puzzles (CC0) chosen by scripts/pick-lesson-examples.mjs into examples.json.
//
// Lesson fields: icon, theme (Lichess puzzle theme for "Practice this theme"),
// level ('beginner' | 'intermediate' | 'advanced'), minutes (reading time),
// text[lang] = { title, hook, body: [paragraphs], keys: [bullets], tip, mistake }.

import { MORE_LESSONS } from './lessons-more.js';
import { MATE_LESSONS } from './lessons-mates2.js';

export const TRACKS = [
  {
    key: 'tactics',
    icon: '⚔️',
    gradient: 'from-indigo-500/30 via-violet-500/20 to-transparent',
    lessons: ['hanging', 'fork', 'pin', 'skewer', 'discovered', 'trapped', 'f2f7'],
  },
  {
    key: 'advanced',
    icon: '🧠',
    gradient: 'from-fuchsia-500/30 via-indigo-500/15 to-transparent',
    lessons: ['defender', 'deflection', 'attraction', 'intermezzo', 'xray', 'interference', 'clearance', 'doublecheck', 'discoveredcheck', 'quietmove', 'defensive', 'sacrifice', 'kingattack', 'advancedpawn'],
  },
  {
    key: 'mates',
    icon: '👑',
    gradient: 'from-rose-500/30 via-amber-500/15 to-transparent',
    lessons: ['mate1', 'backrank', 'smothered', 'mate2', 'patterns'],
  },
  {
    key: 'mates2',
    icon: '🏰',
    gradient: 'from-amber-500/30 via-rose-500/15 to-transparent',
    lessons: ['anastasia', 'arabian', 'opera', 'pillsbury', 'morphy', 'epaulette', 'dovetail', 'hook', 'boden', 'blindswine'],
  },
  {
    key: 'endgames',
    icon: '🏁',
    gradient: 'from-emerald-500/30 via-cyan-500/15 to-transparent',
    lessons: ['promotion', 'pawnendgame', 'rookendgame', 'zugzwang', 'minorendgame', 'queenendgame'],
  },
];

export const TRACK_TEXT = {
  en: {
    tactics: { title: 'Tactics essentials', blurb: 'The basic weapons behind most won games at club level.' },
    advanced: { title: 'Advanced tactics', blurb: 'Deflections, decoys, clearances and sacrifices: the ideas behind master combinations.' },
    mates: { title: 'Mating patterns', blurb: 'Recognise the finishing blow before your opponent sees it coming.' },
    mates2: { title: 'Checkmate patterns II', blurb: 'The named mates every strong player knows by sight.' },
    endgames: { title: 'Endgame essentials', blurb: 'Turn an extra pawn into a full point, calmly and precisely.' },
  },
  fr: {
    tactics: { title: 'Les bases de la tactique', blurb: 'Les armes de base derrière la plupart des parties gagnées en club.' },
    advanced: { title: 'Tactique avancée', blurb: 'Déviations, attractions, dégagements et sacrifices : les idées des combinaisons de maîtres.' },
    mates: { title: 'Motifs de mat', blurb: 'Reconnais le coup final avant que ton adversaire ne le voie venir.' },
    mates2: { title: 'Motifs de mat II', blurb: 'Les mats célèbres que tout bon joueur reconnaît au premier coup d’œil.' },
    endgames: { title: 'Finales essentielles', blurb: 'Transformer un pion de plus en un point entier, calmement et précisément.' },
  },
  fa: {
    tactics: { title: 'اصول تاکتیک', blurb: 'سلاح‌های پایه‌ای که پشت بیشتر بردهای سطح باشگاهی است.' },
    advanced: { title: 'تاکتیک پیشرفته', blurb: 'انحراف، جذب، خالی کردن خط و قربانی: ایده‌های پشت ترکیب‌های استادان.' },
    mates: { title: 'الگوهای مات', blurb: 'ضربهٔ پایانی را پیش از آنکه حریف ببیند بشناس.' },
    mates2: { title: 'الگوهای مات ۲', blurb: 'مات‌های نام‌داری که هر بازیکن قوی با یک نگاه می‌شناسد.' },
    endgames: { title: 'آخر بازی‌های ضروری', blurb: 'یک پیادهٔ اضافه را با آرامش و دقت به برد کامل تبدیل کن.' },
  },
};

const BASE_LESSONS = {
  hanging: {
    icon: '🎯',
    theme: 'hangingPiece',
    level: 'beginner',
    minutes: 2,
    text: {
      en: {
        title: 'Hanging pieces & counting',
        hook: 'Most games at club level are decided by a piece left undefended.',
        body: [
          'A piece is "hanging" when it can be captured for free: it is attacked and not defended, or attacked more times than it is defended. Before every move, scan the board for both sides: what did my opponent just leave loose, and what did their last move attack?',
          'When pieces are exchanged on one square, count. List the attackers and defenders in order of value, cheapest first, and play the sequence out in your head. If you end up ahead in material, the capture works.',
        ],
        keys: ['Ask after every opponent move: what does it attack, what did it stop defending?', 'Count attackers and defenders on contested squares.', 'Capture with the cheapest piece first.'],
        tip: 'Use a "blunder check" before you touch a piece: for the move you want to play, list every capture and check your opponent then has.',
        mistake: 'Grabbing material without checking what the capture leaves undefended behind it.',
      },
      fr: {
        title: 'Pièces en prise et comptage',
        hook: 'La plupart des parties en club se décident sur une pièce laissée sans défense.',
        body: [
          "Une pièce est « en prise » quand on peut la capturer gratuitement : elle est attaquée et non défendue, ou attaquée plus de fois qu'elle n'est défendue. Avant chaque coup, examine l'échiquier des deux côtés : qu'est-ce que l'adversaire vient de laisser sans protection, et qu'attaque son dernier coup ?",
          "Quand les pièces s'échangent sur une même case, compte. Range attaquants et défenseurs par valeur, la moins chère d'abord, et joue la séquence dans ta tête. Si tu finis avec du matériel en plus, la prise fonctionne.",
        ],
        keys: ["Après chaque coup adverse : qu'attaque-t-il, que ne défend-il plus ?", 'Compte attaquants et défenseurs sur les cases disputées.', "Capture d'abord avec la pièce la moins chère."],
        tip: "Fais une « vérification anti-gaffe » avant de toucher une pièce : pour le coup prévu, liste toutes les prises et tous les échecs dont dispose l'adversaire.",
        mistake: 'Prendre du matériel sans vérifier ce que la prise laisse sans défense derrière elle.',
      },
      fa: {
        title: 'مهره‌های بی‌دفاع و شمارش',
        hook: 'بیشتر بازی‌های سطح باشگاهی با یک مهرهٔ بی‌دفاع تمام می‌شوند.',
        body: [
          'مهره‌ای «بی‌دفاع» است که بشود آن را مجانی گرفت: یا مورد حمله است و مدافعی ندارد، یا تعداد مهاجمانش از مدافعانش بیشتر است. پیش از هر حرکت، صفحه را برای هر دو طرف بررسی کن: حریف چه چیزی را بی‌دفاع گذاشت و حرکت آخرش به چه چیزی حمله می‌کند؟',
          'وقتی روی یک خانه تعویض انجام می‌شود، بشمار. مهاجمان و مدافعان را به ترتیب ارزش، از ارزان‌ترین، ردیف کن و رشته‌حرکت‌ها را در ذهن اجرا کن. اگر در پایان مهرهٔ بیشتری داری، گرفتن درست است.',
        ],
        keys: ['بعد از هر حرکت حریف بپرس: به چه حمله می‌کند و از چه دیگر دفاع نمی‌کند؟', 'مهاجمان و مدافعان خانه‌های مورد نزاع را بشمار.', 'اول با ارزان‌ترین مهره بگیر.'],
        tip: 'پیش از دست زدن به مهره «بررسی اشتباه» کن: برای حرکتی که می‌خواهی بازی کنی، همهٔ گرفتن‌ها و کیش‌های حریف را فهرست کن.',
        mistake: 'گرفتن مهره بدون بررسی اینکه این گرفتن چه چیزی را پشت سر بی‌دفاع می‌گذارد.',
      },
    },
  },

  fork: {
    icon: '🔱',
    theme: 'fork',
    level: 'beginner',
    minutes: 2,
    text: {
      en: {
        title: 'The fork',
        hook: 'One piece, two targets: your opponent can only save one.',
        body: [
          'A fork is a single move that attacks two or more targets at once. The opponent can parry only one threat, so you win the other. Knights are the classic forkers because their jumps are hard to see, but pawns, bishops, queens and even kings fork too.',
          'Look for targets: an undefended piece, the king, or a piece worth more than the attacker. When two such targets stand a knight jump or a diagonal apart, look for a square that hits both, and check whether a capture or a check can force a piece onto that square first.',
        ],
        keys: ['Targets: the king, loose pieces, more valuable pieces.', 'Checks make the best forks: the king must respond.', 'Sometimes you sacrifice first to drag a piece onto a forkable square.'],
        tip: 'Royal forks (king + queen) often appear after a check that draws the king onto the same colour of square as its queen. Watch for knight checks near both.',
        mistake: 'Forking two pieces when one of them can move away with check or capture the forking piece.',
      },
      fr: {
        title: 'La fourchette',
        hook: 'Une pièce, deux cibles : ton adversaire ne peut en sauver qu’une.',
        body: [
          "Une fourchette est un coup unique qui attaque deux cibles ou plus à la fois. L'adversaire ne peut parer qu'une menace : tu gagnes l'autre. Les cavaliers sont les spécialistes, car leurs sauts sont difficiles à voir, mais pions, fous, dames et même rois font aussi des fourchettes.",
          "Cherche des cibles : une pièce non défendue, le roi, ou une pièce plus forte que l'attaquant. Quand deux cibles sont à un saut de cavalier ou sur une même diagonale, cherche la case qui les touche toutes les deux, et vérifie si une prise ou un échec peut d'abord forcer une pièce sur cette case.",
        ],
        keys: ['Cibles : le roi, les pièces non défendues, les pièces de plus grande valeur.', "Les meilleures fourchettes donnent échec : le roi doit répondre.", 'Parfois on sacrifie d’abord pour attirer une pièce sur la case de la fourchette.'],
        tip: "La fourchette royale (roi + dame) apparaît souvent après un échec qui place le roi sur la même couleur de case que sa dame. Surveille les échecs de cavalier près des deux.",
        mistake: "Fourcher deux pièces quand l'une d'elles peut s'échapper avec échec ou capturer la pièce qui fourche.",
      },
      fa: {
        title: 'چنگال',
        hook: 'یک مهره، دو هدف: حریف فقط یکی را می‌تواند نجات دهد.',
        body: [
          'چنگال یک حرکت است که هم‌زمان به دو یا چند هدف حمله می‌کند. حریف فقط یک تهدید را دفع می‌کند و تو دیگری را می‌بری. اسب‌ها چنگال‌زن‌های کلاسیک‌اند چون پرش‌شان سخت دیده می‌شود، اما پیاده، فیل، وزیر و حتی شاه هم چنگال می‌زنند.',
          'دنبال هدف بگرد: مهرهٔ بی‌دفاع، شاه، یا مهره‌ای باارزش‌تر از مهاجم. وقتی دو هدف به فاصلهٔ یک پرش اسب یا روی یک قطر هستند، خانه‌ای پیدا کن که به هر دو بزند و ببین آیا یک گرفتن یا کیش می‌تواند اول مهره‌ای را به آن خانه بکشاند.',
        ],
        keys: ['هدف‌ها: شاه، مهره‌های بی‌دفاع، مهره‌های باارزش‌تر.', 'بهترین چنگال‌ها با کیش‌اند: شاه مجبور به پاسخ است.', 'گاهی اول قربانی می‌دهی تا مهره‌ای را به خانهٔ چنگال بکشانی.'],
        tip: 'چنگال شاه و وزیر معمولاً بعد از کیشی پیدا می‌شود که شاه را به رنگ خانهٔ وزیرش می‌کشاند. مراقب کیش‌های اسب نزدیک هر دو باش.',
        mistake: 'چنگال زدن به دو مهره وقتی یکی از آن‌ها می‌تواند با کیش فرار کند یا مهرهٔ چنگال‌زن را بگیرد.',
      },
    },
  },

  pin: {
    icon: '📌',
    theme: 'pin',
    level: 'beginner',
    minutes: 2,
    text: {
      en: {
        title: 'The pin',
        hook: 'Freeze a piece in place, then attack it.',
        body: [
          'A pin is an attack along a line on a piece that shields a more valuable one behind it. If the piece behind is the king, the pin is absolute: the pinned piece may not legally move. If it is the queen or a rook, moving is legal but costly.',
          'A pinned piece is a weak piece. It no longer defends what it seemed to defend, and it can be attacked again, typically by a pawn, until it falls. Bishops, rooks and queens create pins; look for enemy pieces lined up with their king or queen on a file, rank or diagonal.',
        ],
        keys: ['Absolute pin: the king is behind; the piece cannot move.', 'Pile up on the pinned piece, ideally with a pawn.', 'A pinned piece does not really defend anything.'],
        tip: 'Before you count defenders, cross out any defender that is pinned to its king. Many "defended" pieces are actually loose.',
        mistake: 'Breaking your own pin too early by trading the pinning piece instead of increasing the pressure.',
      },
      fr: {
        title: 'Le clouage',
        hook: 'Immobilise une pièce, puis attaque-la.',
        body: [
          "Un clouage est une attaque en ligne sur une pièce qui protège une pièce plus précieuse derrière elle. Si c'est le roi qui est derrière, le clouage est absolu : la pièce clouée ne peut pas bouger légalement. Si c'est la dame ou une tour, bouger est légal mais coûteux.",
          "Une pièce clouée est une pièce faible. Elle ne défend plus vraiment ce qu'elle semblait défendre, et on peut l'attaquer à nouveau, souvent avec un pion, jusqu'à ce qu'elle tombe. Fous, tours et dames clouent : cherche des pièces adverses alignées avec leur roi ou leur dame sur une colonne, une rangée ou une diagonale.",
        ],
        keys: ['Clouage absolu : le roi est derrière, la pièce ne peut pas bouger.', 'Accumule la pression sur la pièce clouée, idéalement avec un pion.', 'Une pièce clouée ne défend rien en réalité.'],
        tip: 'Avant de compter les défenseurs, raye ceux qui sont cloués sur leur roi. Beaucoup de pièces « défendues » sont en fait en prise.',
        mistake: "Rompre son propre clouage trop tôt en échangeant la pièce qui cloue au lieu d'augmenter la pression.",
      },
      fa: {
        title: 'آچمز',
        hook: 'مهره را سر جایش میخ کن، بعد به آن حمله کن.',
        body: [
          'آچمز حمله‌ای روی یک خط به مهره‌ای است که از مهرهٔ باارزش‌تری پشت سرش محافظت می‌کند. اگر پشت آن شاه باشد، آچمز مطلق است: مهرهٔ آچمز شده قانوناً نمی‌تواند حرکت کند. اگر وزیر یا رخ باشد، حرکت قانونی است اما گران تمام می‌شود.',
          'مهرهٔ آچمز شده مهره‌ای ضعیف است. دیگر واقعاً از چیزی دفاع نمی‌کند و می‌شود دوباره، معمولاً با یک پیاده، به آن حمله کرد تا بیفتد. فیل، رخ و وزیر آچمز می‌کنند؛ دنبال مهره‌هایی باش که با شاه یا وزیرشان روی یک ستون، ردیف یا قطر قرار دارند.',
        ],
        keys: ['آچمز مطلق: شاه پشت است و مهره نمی‌تواند حرکت کند.', 'فشار را روی مهرهٔ آچمز شده بیشتر کن، بهتر از همه با پیاده.', 'مهرهٔ آچمز شده در واقع از چیزی دفاع نمی‌کند.'],
        tip: 'پیش از شمردن مدافعان، هر مدافعی را که به شاهش آچمز است خط بزن. بسیاری از مهره‌های «محافظت‌شده» در واقع بی‌دفاع‌اند.',
        mistake: 'شکستن آچمز خودت با تعویض مهرهٔ آچمزکننده به جای افزایش فشار.',
      },
    },
  },

  skewer: {
    icon: '🍢',
    theme: 'skewer',
    level: 'beginner',
    minutes: 2,
    text: {
      en: {
        title: 'The skewer',
        hook: 'A reversed pin: the big piece must step aside and expose the one behind.',
        body: [
          'A skewer attacks a valuable piece along a line; when it moves out of the way, you capture the piece behind it. It is a pin turned inside out: the more valuable piece stands in front.',
          'Skewers are most common with a check: the king must move, and the queen or rook behind it falls. They appear often in endgames, where kings and rooks stand on open lines. Look for two enemy pieces on the same file, rank or diagonal with nothing between them and your long-range piece.',
        ],
        keys: ['The valuable piece is in front, the victim behind.', 'Checks make skewers forcing.', 'Endgames with rooks and open lines are skewer territory.'],
        tip: 'In rook endgames, keep your king and rook off the same line when an enemy rook can check: that is exactly how skewers are born.',
        mistake: 'Playing the skewer when the piece behind is defended, winning nothing after the exchange.',
      },
      fr: {
        title: "L'enfilade",
        hook: 'Un clouage inversé : la grosse pièce doit s’écarter et découvre celle de derrière.',
        body: [
          "L'enfilade attaque une pièce précieuse en ligne ; quand elle s'écarte, tu prends la pièce qui se trouvait derrière. C'est un clouage retourné : la pièce la plus précieuse est devant.",
          "Elle est surtout fréquente avec un échec : le roi doit bouger et la dame ou la tour derrière lui tombe. On la voit souvent en finale, quand rois et tours se trouvent sur des lignes ouvertes. Cherche deux pièces adverses sur la même colonne, rangée ou diagonale, sans rien entre elles et ta pièce à longue portée.",
        ],
        keys: ['La pièce précieuse est devant, la victime derrière.', "Avec échec, l'enfilade devient forcée.", 'Les finales de tours avec lignes ouvertes sont son terrain favori.'],
        tip: "En finale de tours, évite d'aligner ton roi et ta tour quand une tour adverse peut donner échec : c'est exactement ainsi que naissent les enfilades.",
        mistake: "Jouer l'enfilade quand la pièce de derrière est défendue : on ne gagne rien après l'échange.",
      },
      fa: {
        title: 'سیخ',
        hook: 'آچمز وارونه: مهرهٔ بزرگ باید کنار برود و مهرهٔ پشتی را لو بدهد.',
        body: [
          'سیخ روی یک خط به مهره‌ای باارزش حمله می‌کند؛ وقتی کنار می‌رود، مهرهٔ پشت سرش را می‌گیری. سیخ همان آچمز وارونه است: مهرهٔ باارزش‌تر جلو ایستاده است.',
          'سیخ بیشتر با کیش پیش می‌آید: شاه باید حرکت کند و وزیر یا رخ پشتش می‌افتد. در آخر بازی، که شاه‌ها و رخ‌ها روی خطوط باز هستند، زیاد دیده می‌شود. دنبال دو مهرهٔ حریف روی یک ستون، ردیف یا قطر بگرد که بین آن‌ها و مهرهٔ دوربرد تو چیزی نیست.',
        ],
        keys: ['مهرهٔ باارزش جلوست و قربانی پشت آن.', 'کیش، سیخ را اجباری می‌کند.', 'آخر بازی‌های رخ با خطوط باز قلمرو سیخ است.'],
        tip: 'در آخر بازی رخ، وقتی رخ حریف می‌تواند کیش بدهد، شاه و رخت را روی یک خط نگذار: سیخ دقیقاً این‌گونه متولد می‌شود.',
        mistake: 'زدن سیخ وقتی مهرهٔ پشتی محافظت شده است و پس از تعویض چیزی برده نمی‌شود.',
      },
    },
  },

  discovered: {
    icon: '💥',
    theme: 'discoveredAttack',
    level: 'intermediate',
    minutes: 3,
    text: {
      en: {
        title: 'Discovered attacks & double check',
        hook: 'Move one piece, unleash another: two threats in a single move.',
        body: [
          'A discovered attack happens when you move a piece out of the line of your own bishop, rook or queen, revealing an attack. The moving piece is free to create its own threat, so the opponent faces two at once. If the revealed attack is a check, it is a discovered check, and the moving piece can often grab anything.',
          'The strongest form is double check: both pieces give check. No block or capture can stop two checks, so the king must move, which often leads straight to mate.',
        ],
        keys: ['Line up a long-range piece behind one of your own pieces aimed at a target.', 'The moving piece should create its own threat.', 'Double check: only a king move can answer it.'],
        tip: 'When your piece stands between your rook or bishop and the enemy king, ask: where can it go with the biggest threat? That is usually the winning move.',
        mistake: 'Moving the front piece to a quiet square, wasting the discovered attack.',
      },
      fr: {
        title: 'Attaques à la découverte et échec double',
        hook: 'Bouge une pièce, libère-en une autre : deux menaces en un seul coup.',
        body: [
          "Une attaque à la découverte se produit quand tu déplaces une pièce qui masquait la ligne de ton fou, de ta tour ou de ta dame, révélant une attaque. La pièce qui bouge est libre de créer sa propre menace : l'adversaire en affronte deux à la fois. Si l'attaque révélée est un échec, c'est un échec à la découverte, et la pièce qui bouge peut souvent prendre n'importe quoi.",
          "La forme la plus forte est l'échec double : les deux pièces donnent échec. Ni interposition ni prise ne peut parer deux échecs, le roi doit bouger, ce qui mène souvent directement au mat.",
        ],
        keys: ["Aligne une pièce à longue portée derrière une de tes pièces, dirigée vers une cible.", 'La pièce qui bouge doit créer sa propre menace.', 'Échec double : seul un coup de roi peut y répondre.'],
        tip: "Quand ta pièce se trouve entre ta tour ou ton fou et le roi adverse, demande-toi : où peut-elle aller avec la plus grosse menace ? C'est généralement le coup gagnant.",
        mistake: "Déplacer la pièce de devant sur une case anodine et gaspiller l'attaque à la découverte.",
      },
      fa: {
        title: 'حملهٔ آشکارشونده و کیش دوگانه',
        hook: 'یک مهره را حرکت بده و مهرهٔ دیگری را رها کن: دو تهدید در یک حرکت.',
        body: [
          'حملهٔ آشکارشونده وقتی رخ می‌دهد که مهره‌ای را از جلوی خط فیل، رخ یا وزیر خودت کنار ببری و حمله‌ای آشکار شود. مهرهٔ حرکت‌کرده آزاد است تهدید خودش را بسازد، پس حریف با دو تهدید روبه‌روست. اگر حملهٔ آشکارشده کیش باشد، کیش آشکار است و مهرهٔ حرکت‌کرده اغلب هرچه بخواهد می‌گیرد.',
          'قوی‌ترین شکل آن کیش دوگانه است: هر دو مهره کیش می‌دهند. هیچ سد کردن یا گرفتنی جلوی دو کیش را نمی‌گیرد؛ شاه باید حرکت کند و این اغلب مستقیم به مات می‌رسد.',
        ],
        keys: ['یک مهرهٔ دوربرد را پشت مهرهٔ خودت و رو به هدف ردیف کن.', 'مهرهٔ حرکت‌کرده باید تهدید خودش را بسازد.', 'کیش دوگانه: تنها پاسخ، حرکت شاه است.'],
        tip: 'وقتی مهره‌ات بین رخ یا فیل تو و شاه حریف است، بپرس: با بزرگ‌ترین تهدید کجا می‌تواند برود؟ معمولاً همان حرکت برنده است.',
        mistake: 'بردن مهرهٔ جلویی به خانه‌ای بی‌خطر و هدر دادن حملهٔ آشکار.',
      },
    },
  },

  defender: {
    icon: '🛡️',
    theme: 'capturingDefender',
    level: 'intermediate',
    minutes: 2,
    text: {
      en: {
        title: 'Removing the defender',
        hook: 'If one piece holds the position together, take it away.',
        body: [
          'Often a target is protected by a single piece. Capture or exchange that defender, and the target, or a mating square, falls. It can cost material: giving a rook for the knight that guards your opponent\'s king is a bargain if mate follows.',
          'To find it, ask what each enemy piece is doing. When a piece has an essential job, defending a piece, a key square or the back rank, it is a candidate for removal. Then check what you win once it is gone.',
        ],
        keys: ['Identify defenders with an essential job.', 'Capture or exchange the defender, then collect.', 'Material spent on removal is fine if the follow-up wins more.'],
        tip: 'Draw an imaginary line from each defender to what it protects. A piece guarding two things at once is a gift: remove it and both fall.',
        mistake: 'Exchanging the defender when a different enemy piece can simply take over its job.',
      },
      fr: {
        title: 'Éliminer le défenseur',
        hook: 'Si une seule pièce tient la position, retire-la.',
        body: [
          "Souvent, une cible n'est protégée que par une seule pièce. Capture ou échange ce défenseur, et la cible, ou une case de mat, tombe. Cela peut coûter du matériel : donner une tour pour le cavalier qui garde le roi adverse est une affaire si le mat suit.",
          "Pour le trouver, demande-toi ce que fait chaque pièce adverse. Quand une pièce a une tâche essentielle, défendre une pièce, une case clé ou la dernière rangée, c'est une candidate à l'élimination. Vérifie ensuite ce que tu gagnes une fois qu'elle a disparu.",
        ],
        keys: ['Repère les défenseurs qui ont une tâche essentielle.', 'Capture ou échange le défenseur, puis encaisse.', "Le matériel investi est bien placé si la suite rapporte plus."],
        tip: "Trace une ligne imaginaire entre chaque défenseur et ce qu'il protège. Une pièce qui garde deux choses à la fois est un cadeau : élimine-la et les deux tombent.",
        mistake: "Échanger le défenseur quand une autre pièce adverse peut simplement reprendre son rôle.",
      },
      fa: {
        title: 'حذف مدافع',
        hook: 'اگر یک مهره کل وضعیت را سرپا نگه داشته، حذفش کن.',
        body: [
          'اغلب یک هدف فقط با یک مهره محافظت می‌شود. آن مدافع را بگیر یا تعویض کن تا هدف، یا خانهٔ مات، بیفتد. ممکن است مهره خرج کنی: دادن رخ در برابر اسبی که از شاه حریف محافظت می‌کند، اگر مات در پی باشد، معامله‌ای پرسود است.',
          'برای پیدا کردنش بپرس هر مهرهٔ حریف چه کاری می‌کند. وقتی مهره‌ای وظیفه‌ای حیاتی دارد، دفاع از یک مهره، یک خانهٔ کلیدی یا ردیف آخر، نامزد حذف است. بعد بررسی کن با رفتنش چه می‌بری.',
        ],
        keys: ['مدافعانی را که وظیفهٔ حیاتی دارند پیدا کن.', 'مدافع را بگیر یا تعویض کن و بعد برداشت کن.', 'مهرهٔ خرج‌شده اشکالی ندارد اگر ادامه بیشتر ببرد.'],
        tip: 'از هر مدافع خطی خیالی به چیزی که محافظت می‌کند بکش. مهره‌ای که هم‌زمان از دو چیز دفاع می‌کند هدیه است: حذفش کن تا هر دو بیفتند.',
        mistake: 'تعویض مدافع وقتی مهرهٔ دیگری از حریف به‌سادگی وظیفه‌اش را به عهده می‌گیرد.',
      },
    },
  },

  deflection: {
    icon: '↪️',
    theme: 'deflection',
    level: 'intermediate',
    minutes: 2,
    text: {
      en: {
        title: 'Deflection',
        hook: 'Lure a defender away from its post.',
        body: [
          'Deflection forces an enemy piece to leave the square or line it must guard. Typically you offer a capture, or give a check, that the defender has to answer; once it steps away, the real target is unprotected.',
          'It works best against overloaded pieces: one defender with two jobs. Ask, "If this piece had to move, what would collapse?" Then look for a forcing move, a check, a capture or a threat of mate, that drags it away.',
        ],
        keys: ['Find the piece whose departure breaks the position.', 'Use forcing moves so the defender has no choice.', 'Overloaded pieces are the ideal victims.'],
        tip: 'A sacrifice on the square the defender guards often works twice: either it captures and abandons its job, or it ignores you and you keep the gain.',
        mistake: 'Offering a deflection the opponent can simply decline without losing anything.',
      },
      fr: {
        title: 'La déviation',
        hook: 'Éloigne un défenseur de son poste.',
        body: [
          "La déviation force une pièce adverse à quitter la case ou la ligne qu'elle doit garder. Typiquement, tu offres une prise, ou tu donnes un échec, auquel le défenseur doit répondre ; une fois qu'il s'est écarté, la vraie cible n'est plus protégée.",
          "Elle fonctionne surtout contre les pièces surchargées : un défenseur avec deux tâches. Demande-toi : « Si cette pièce devait bouger, qu'est-ce qui s'effondrerait ? » Puis cherche un coup forcé, échec, prise ou menace de mat, qui l'en éloigne.",
        ],
        keys: ['Trouve la pièce dont le départ brise la position.', "Utilise des coups forcés pour que le défenseur n'ait pas le choix.", 'Les pièces surchargées sont les victimes idéales.'],
        tip: "Un sacrifice sur la case gardée par le défenseur gagne souvent des deux façons : soit il prend et abandonne sa tâche, soit il t'ignore et tu gardes le gain.",
        mistake: "Proposer une déviation que l'adversaire peut simplement refuser sans rien perdre.",
      },
      fa: {
        title: 'منحرف کردن',
        hook: 'مدافع را از پستش دور کن.',
        body: [
          'منحرف کردن، مهرهٔ حریف را مجبور می‌کند خانه یا خطی را که باید نگه دارد ترک کند. معمولاً گرفتنی پیشنهاد می‌دهی یا کیشی می‌دهی که مدافع باید پاسخ دهد؛ وقتی کنار رفت، هدف اصلی بی‌محافظ می‌ماند.',
          'بهترین کارایی‌اش در برابر مهره‌های پرمشغله است: یک مدافع با دو وظیفه. بپرس: «اگر این مهره مجبور به حرکت شود، چه فرو می‌ریزد؟» سپس دنبال حرکتی اجباری بگرد، کیش، گرفتن یا تهدید مات، که آن را دور کند.',
        ],
        keys: ['مهره‌ای را پیدا کن که رفتنش وضعیت را می‌شکند.', 'از حرکت‌های اجباری استفاده کن تا مدافع انتخابی نداشته باشد.', 'مهره‌های پرمشغله بهترین قربانی‌اند.'],
        tip: 'قربانی روی خانه‌ای که مدافع نگه می‌دارد اغلب از دو راه می‌برد: یا می‌گیرد و وظیفه‌اش را رها می‌کند، یا نادیده‌ات می‌گیرد و سود برای تو می‌ماند.',
        mistake: 'پیشنهاد منحرف‌سازی‌ای که حریف بدون از دست دادن چیزی می‌تواند رد کند.',
      },
    },
  },

  attraction: {
    icon: '🧲',
    theme: 'attraction',
    level: 'intermediate',
    minutes: 2,
    text: {
      en: {
        title: 'Attraction (decoy)',
        hook: 'Drag a piece, often the king, onto a fatal square.',
        body: [
          'Attraction is the opposite of deflection: instead of pulling a defender away, you pull a piece onto a specific square, usually with a sacrifice it must accept. On that square it becomes a target for a fork, a skewer, a pin, or a mating net.',
          'The classic case is a sacrifice that forces the king forward or onto a square where a knight check forks it with the queen. Ask: "On which square would the enemy king or queen be lost?" Then look for a capture that forces it there.',
        ],
        keys: ['Decide the fatal square first, then the sacrifice that forces it.', 'Kings are the usual victims: checks force them.', 'Combine with forks and mating patterns.'],
        tip: 'Sacrifices with check on the square next to the king are attraction in disguise: count what the king walks into after it captures.',
        mistake: 'Sacrificing to attract the king without a concrete follow-up already calculated.',
      },
      fr: {
        title: 'L’attraction (le leurre)',
        hook: 'Attire une pièce, souvent le roi, sur une case fatale.',
        body: [
          "L'attraction est l'inverse de la déviation : au lieu d'éloigner un défenseur, tu attires une pièce sur une case précise, généralement par un sacrifice qu'elle doit accepter. Sur cette case, elle devient la cible d'une fourchette, d'une enfilade, d'un clouage ou d'un filet de mat.",
          "Le cas classique est un sacrifice qui force le roi à avancer ou à venir sur une case où un échec de cavalier le fourche avec la dame. Demande-toi : « Sur quelle case le roi ou la dame adverse seraient-ils perdus ? » Puis cherche une prise qui l'y oblige.",
        ],
        keys: ["Choisis d'abord la case fatale, puis le sacrifice qui y force la pièce.", 'Les rois sont les victimes habituelles : les échecs les forcent.', 'À combiner avec fourchettes et motifs de mat.'],
        tip: "Les sacrifices avec échec sur la case voisine du roi sont souvent une attraction déguisée : compte ce qui attend le roi après qu'il a pris.",
        mistake: 'Sacrifier pour attirer le roi sans avoir déjà calculé une suite concrète.',
      },
      fa: {
        title: 'جذب (طعمه)',
        hook: 'مهره‌ای، اغلب شاه، را به خانه‌ای مرگبار بکشان.',
        body: [
          'جذب برعکس منحرف کردن است: به جای دور کردن مدافع، مهره‌ای را به خانه‌ای مشخص می‌کشانی، معمولاً با قربانی‌ای که باید پذیرفته شود. در آن خانه، مهره هدف چنگال، سیخ، آچمز یا تور مات می‌شود.',
          'نمونهٔ کلاسیک، قربانی‌ای است که شاه را مجبور می‌کند جلو بیاید یا به خانه‌ای برود که کیش اسب آن را همراه وزیر چنگال کند. بپرس: «شاه یا وزیر حریف روی کدام خانه از دست می‌رود؟» بعد گرفتنی پیدا کن که آن را به آنجا مجبور کند.',
        ],
        keys: ['اول خانهٔ مرگبار را مشخص کن، بعد قربانی‌ای که مهره را به آنجا می‌کشاند.', 'شاه‌ها قربانی معمول‌اند: کیش آن‌ها را مجبور می‌کند.', 'با چنگال و الگوهای مات ترکیب کن.'],
        tip: 'قربانی با کیش در خانهٔ کنار شاه اغلب جذبی پنهان است: بشمار که شاه پس از گرفتن وارد چه می‌شود.',
        mistake: 'قربانی برای جذب شاه بدون اینکه ادامهٔ مشخصی از قبل محاسبه شده باشد.',
      },
    },
  },

  intermezzo: {
    icon: '⏸️',
    theme: 'intermezzo',
    level: 'advanced',
    minutes: 2,
    text: {
      en: {
        title: 'Intermezzo (zwischenzug)',
        hook: 'Before the expected recapture, insert a stronger move.',
        body: [
          'An intermezzo is an in-between move: instead of the "obvious" reply, usually a recapture, you first play a forcing move, a check, a capture or a bigger threat, and only then recapture. The opponent must answer it, and the position changes in your favour.',
          'They are easy to miss because both players assume the recapture is automatic. Whenever an exchange begins, pause and list your checks and captures before recapturing, and expect your opponent to do the same.',
        ],
        keys: ['Never recapture on autopilot.', 'The in-between move must be forcing.', 'Also look for your opponent\'s intermezzo before starting an exchange.'],
        tip: 'Calculation habit: in every line, check for checks, captures and threats at each move, especially at the moment a recapture "has to" happen.',
        mistake: 'Starting a trade sequence assuming the opponent will recapture, then being hit by a check in between.',
      },
      fr: {
        title: 'Le coup intermédiaire (zwischenzug)',
        hook: 'Avant la reprise attendue, intercale un coup plus fort.',
        body: [
          "Un coup intermédiaire est un coup glissé entre deux : au lieu de la réponse « évidente », généralement une reprise, tu joues d'abord un coup forcé, échec, prise ou menace plus grande, et seulement ensuite tu reprends. L'adversaire doit y répondre, et la position évolue en ta faveur.",
          "On les rate facilement parce que les deux joueurs considèrent la reprise comme automatique. Dès qu'un échange commence, fais une pause et liste tes échecs et tes prises avant de reprendre, et attends-toi à ce que ton adversaire fasse de même.",
        ],
        keys: ['Ne reprends jamais en pilote automatique.', 'Le coup intermédiaire doit être forcé.', "Cherche aussi le coup intermédiaire adverse avant d'engager un échange."],
        tip: "Habitude de calcul : dans chaque variante, vérifie échecs, prises et menaces à chaque coup, surtout au moment où une reprise « doit » avoir lieu.",
        mistake: "Lancer une série d'échanges en supposant que l'adversaire reprendra, puis encaisser un échec intermédiaire.",
      },
      fa: {
        title: 'حرکت میانی (تسویشنتسوگ)',
        hook: 'پیش از پس‌گرفتن مورد انتظار، حرکتی قوی‌تر بگذار.',
        body: [
          'حرکت میانی حرکتی است که در میانه گذاشته می‌شود: به جای پاسخ «بدیهی»، که معمولاً پس‌گرفتن است، اول حرکتی اجباری، کیش، گرفتن یا تهدیدی بزرگ‌تر، بازی می‌کنی و بعد پس می‌گیری. حریف باید پاسخ دهد و وضعیت به سود تو تغییر می‌کند.',
          'به‌راحتی از چشم می‌افتد چون هر دو بازیکن پس‌گرفتن را خودکار می‌دانند. هر وقت تعویضی شروع شد، مکث کن و پیش از پس‌گرفتن کیش‌ها و گرفتن‌هایت را فهرست کن و انتظار داشته باش حریف هم همین کار را بکند.',
        ],
        keys: ['هرگز خودکار پس نگیر.', 'حرکت میانی باید اجباری باشد.', 'پیش از شروع تعویض، دنبال حرکت میانی حریف هم بگرد.'],
        tip: 'عادت محاسبه: در هر واریانت، در هر حرکت کیش‌ها، گرفتن‌ها و تهدیدها را بررسی کن، به‌ویژه درست وقتی پس‌گرفتن «باید» اتفاق بیفتد.',
        mistake: 'شروع زنجیرهٔ تعویض با این فرض که حریف پس می‌گیرد و خوردن یک کیش میانی.',
      },
    },
  },

  xray: {
    icon: '🩻',
    theme: 'xRayAttack',
    level: 'advanced',
    minutes: 2,
    text: {
      en: {
        title: 'X-ray attacks',
        hook: 'Your piece sees through the enemy piece in front of it.',
        body: [
          'An x-ray is a long-range piece that attacks or defends a square through another piece. Behind an enemy rook on the same file, your rook "x-rays" the square beyond it: once the front piece moves or is exchanged, your control appears.',
          'X-rays decide many exchanges on files and diagonals. When you count attackers on a square, include the pieces lined up behind: a rook behind a queen, a queen behind a bishop. They join the fight the moment the first piece captures.',
        ],
        keys: ['Pieces stacked on a line count as attackers through each other.', 'An exchange can reveal a hidden attacker.', 'Batteries (queen + rook or queen + bishop) are x-ray machines.'],
        tip: 'Before a trade on an open file, count everything on that file, including what stands behind the front pieces: the side with the last rook usually wins the square.',
        mistake: 'Counting only the front pieces and overlooking the rook or queen backing them up.',
      },
      fr: {
        title: 'Les attaques en rayons X',
        hook: 'Ta pièce voit à travers la pièce adverse placée devant elle.',
        body: [
          "Un rayon X, c'est une pièce à longue portée qui attaque ou défend une case à travers une autre pièce. Derrière une tour adverse sur la même colonne, ta tour « voit » la case au-delà : dès que la pièce de devant bouge ou est échangée, ton contrôle apparaît.",
          "Les rayons X décident de nombreux échanges sur les colonnes et les diagonales. Quand tu comptes les attaquants d'une case, inclus les pièces alignées derrière : une tour derrière une dame, une dame derrière un fou. Elles entrent dans la bataille dès que la première pièce prend.",
        ],
        keys: ["Des pièces empilées sur une ligne comptent comme attaquants à travers l'autre.", 'Un échange peut révéler un attaquant caché.', 'Les batteries (dame + tour ou dame + fou) sont des machines à rayons X.'],
        tip: "Avant un échange sur une colonne ouverte, compte tout ce qui s'y trouve, y compris derrière les pièces de devant : le camp qui a la dernière tour gagne en général la case.",
        mistake: 'Ne compter que les pièces de devant et oublier la tour ou la dame qui les soutient.',
      },
      fa: {
        title: 'حملهٔ اشعهٔ ایکس',
        hook: 'مهرهٔ تو از میان مهرهٔ حریفِ جلویش می‌بیند.',
        body: [
          'اشعهٔ ایکس یعنی مهره‌ای دوربرد که از میان مهرهٔ دیگری به خانه‌ای حمله یا از آن دفاع می‌کند. وقتی پشت رخ حریف روی همان ستون هستی، رخ تو خانهٔ آن‌سو را «می‌بیند»: همین که مهرهٔ جلویی حرکت کند یا تعویض شود، کنترل تو آشکار می‌شود.',
          'اشعهٔ ایکس سرنوشت بسیاری از تعویض‌ها را روی ستون‌ها و قطرها تعیین می‌کند. وقتی مهاجمان یک خانه را می‌شماری، مهره‌های ردیف‌شده در پشت را هم حساب کن: رخ پشت وزیر، وزیر پشت فیل. آن‌ها همین که مهرهٔ اول بگیرد وارد نبرد می‌شوند.',
        ],
        keys: ['مهره‌های روی یک خط از میان یکدیگر مهاجم حساب می‌شوند.', 'تعویض می‌تواند مهاجمی پنهان را آشکار کند.', 'آرایش‌های دوتایی (وزیر + رخ یا وزیر + فیل) ماشین اشعهٔ ایکس‌اند.'],
        tip: 'پیش از تعویض روی ستون باز، همه‌چیز آن ستون را بشمار، حتی پشت مهره‌های جلویی: طرفی که آخرین رخ را دارد معمولاً خانه را می‌برد.',
        mistake: 'شمردن فقط مهره‌های جلویی و نادیده گرفتن رخ یا وزیری که پشتیبانشان است.',
      },
    },
  },

  interference: {
    icon: '🚧',
    theme: 'interference',
    level: 'advanced',
    minutes: 3,
    text: {
      en: {
        title: 'Interference & clearance',
        hook: 'Cut the line between two enemy pieces, or clear the way for yours.',
        body: [
          'Interference places a piece on a square between an enemy piece and what it defends, cutting the connection. Even if your piece can be captured, the capture usually blocks the line too, and the defence collapses.',
          'Clearance is the mirror image: you move one of your own pieces off a square or line, often with tempo or as a sacrifice, so that another piece can use it. Both ideas are about lines: who controls them and what passes through.',
        ],
        keys: ['Interference: block the defender\'s line.', 'Clearance: vacate a square or line for another piece, with a threat.', 'Look at the lines between enemy pieces, not just the pieces.'],
        tip: 'When a defending rook or bishop guards from far away, find the square on its line where your piece is safe or where any capture still blocks.',
        mistake: 'Blocking a line with a piece that can be captured in a way that reopens the line.',
      },
      fr: {
        title: 'Interception et dégagement',
        hook: 'Coupe la ligne entre deux pièces adverses, ou libère le passage pour les tiennes.',
        body: [
          "L'interception place une pièce sur une case située entre une pièce adverse et ce qu'elle défend, coupant la liaison. Même si ta pièce peut être prise, la prise bloque souvent la ligne elle aussi, et la défense s'effondre.",
          "Le dégagement est l'image inverse : tu déplaces une de tes pièces d'une case ou d'une ligne, souvent avec gain de temps ou par sacrifice, pour qu'une autre pièce puisse l'utiliser. Les deux idées parlent de lignes : qui les contrôle et ce qui y passe.",
        ],
        keys: ['Interception : bloque la ligne du défenseur.', 'Dégagement : libère une case ou une ligne pour une autre pièce, avec une menace.', 'Regarde les lignes entre les pièces adverses, pas seulement les pièces.'],
        tip: "Quand une tour ou un fou défend de loin, cherche la case de sa ligne où ta pièce est en sécurité, ou bien où toute prise bloque encore la ligne.",
        mistake: "Bloquer une ligne avec une pièce dont la prise rouvre la ligne.",
      },
      fa: {
        title: 'قطع خط و پاک‌سازی',
        hook: 'خط بین دو مهرهٔ حریف را قطع کن یا راه را برای مهرهٔ خودت باز کن.',
        body: [
          'قطع خط یعنی مهره‌ای را در خانه‌ای بین مهرهٔ حریف و چیزی که از آن دفاع می‌کند بگذاری و ارتباط را ببری. حتی اگر مهره‌ات گرفته شود، معمولاً خودِ گرفتن هم خط را می‌بندد و دفاع فرو می‌ریزد.',
          'پاک‌سازی تصویر آینه‌ای آن است: یکی از مهره‌های خودت را، اغلب با تهدید یا به‌صورت قربانی، از خانه یا خطی کنار می‌بری تا مهرهٔ دیگری از آن استفاده کند. هر دو ایده دربارهٔ خطوط است: چه کسی کنترلشان می‌کند و چه چیزی از آن‌ها عبور می‌کند.',
        ],
        keys: ['قطع خط: خط مدافع را ببند.', 'پاک‌سازی: خانه یا خطی را با تهدید برای مهرهٔ دیگر خالی کن.', 'به خطوط بین مهره‌های حریف نگاه کن، نه فقط به خود مهره‌ها.'],
        tip: 'وقتی رخ یا فیلی از دور دفاع می‌کند، خانه‌ای روی خطش پیدا کن که مهره‌ات در آن امن است یا هر گرفتنی باز هم خط را می‌بندد.',
        mistake: 'بستن خط با مهره‌ای که گرفتنش خط را دوباره باز می‌کند.',
      },
    },
  },

  backrank: {
    icon: '🧱',
    theme: 'backRankMate',
    level: 'beginner',
    minutes: 2,
    text: {
      en: {
        title: 'Back-rank mate',
        hook: 'A king walled in by its own pawns is one rook check from defeat.',
        body: [
          'When a castled king stays behind its unmoved pawns, a rook or queen landing on the back rank can deliver mate: the pawns block every escape square. It is the most common mate in amateur games.',
          'Signs: the enemy king has no "luft" (escape square), and their back rank is guarded by only one piece. Then look for a way to overload or deflect that defender, or sacrifice to break through, so your heavy piece can land.',
        ],
        keys: ['Check: does the king have an escape square?', 'Count the back-rank defenders.', 'Deflect or overload the last defender.'],
        tip: 'For your own safety, a timely h3 (or h6) in the middlegame gives your king an escape and removes this whole family of tactics.',
        mistake: 'Leaving your back rank guarded by a single rook that also has another job.',
      },
      fr: {
        title: 'Le mat du couloir',
        hook: 'Un roi emmuré par ses propres pions est à un échec de tour de la défaite.',
        body: [
          "Quand un roi roqué reste derrière ses pions non avancés, une tour ou une dame qui arrive sur la dernière rangée peut faire mat : les pions bloquent toutes les cases de fuite. C'est le mat le plus fréquent dans les parties d'amateurs.",
          "Les signes : le roi adverse n'a pas de case de fuite (« luft »), et sa dernière rangée n'est gardée que par une pièce. Cherche alors à surcharger ou dévier ce défenseur, ou à sacrifier pour percer, afin que ta pièce lourde arrive.",
        ],
        keys: ['Vérifie : le roi a-t-il une case de fuite ?', 'Compte les défenseurs de la dernière rangée.', 'Dévie ou surcharge le dernier défenseur.'],
        tip: 'Pour ta propre sécurité, un h3 (ou h6) au bon moment en milieu de partie donne une case de fuite à ton roi et supprime toute cette famille de tactiques.',
        mistake: "Laisser ta dernière rangée gardée par une seule tour qui a aussi une autre tâche.",
      },
      fa: {
        title: 'مات ردیف آخر',
        hook: 'شاهی که پیاده‌های خودش دورش دیوار کشیده‌اند، با یک کیش رخ شکست می‌خورد.',
        body: [
          'وقتی شاهِ قلعه‌رفته پشت پیاده‌های حرکت‌نکرده‌اش می‌ماند، رخ یا وزیری که به ردیف آخر برسد می‌تواند مات کند: پیاده‌ها همهٔ راه‌های فرار را بسته‌اند. این رایج‌ترین مات در بازی‌های آماتوری است.',
          'نشانه‌ها: شاه حریف خانهٔ فرار ندارد و ردیف آخرش تنها با یک مهره محافظت می‌شود. آن‌وقت دنبال راهی بگرد که آن مدافع را پرمشغله یا منحرف کنی، یا با قربانی راه باز کنی تا مهرهٔ سنگینت فرود آید.',
        ],
        keys: ['بررسی کن: آیا شاه خانهٔ فرار دارد؟', 'مدافعان ردیف آخر را بشمار.', 'آخرین مدافع را منحرف یا پرمشغله کن.'],
        tip: 'برای امنیت خودت، یک h3 (یا h6) به‌موقع در وسط بازی به شاهت راه فرار می‌دهد و کل این خانوادهٔ تاکتیک‌ها را از بین می‌برد.',
        mistake: 'سپردن ردیف آخر به یک رخ تنها که وظیفهٔ دیگری هم دارد.',
      },
    },
  },

  smothered: {
    icon: '🐴',
    theme: 'smotheredMate',
    level: 'intermediate',
    minutes: 2,
    text: {
      en: {
        title: 'Smothered mate',
        hook: 'A lone knight mates a king suffocated by its own pieces.',
        body: [
          'In a smothered mate, the king is completely surrounded by its own pieces, so a single knight check is mate: nothing can block a knight, and the king has nowhere to go.',
          'The famous pattern: a queen check on g8 (or g1) that the rook must capture, followed by the knight landing on f7 (or f2) with mate. Look for it when the enemy king sits in the corner behind pawns with a rook beside it and your knight and queen are near.',
        ],
        keys: ['A knight check cannot be blocked.', 'The king must be boxed in by its own pieces.', 'Queen sacrifice on the back rank to fill the last escape square.'],
        tip: 'Remember the sequence: knight check forcing the king to the corner, double check, queen sacrifice next to the king, knight mate. It is "Philidor\'s legacy".',
        mistake: 'Playing the queen sacrifice when the escape square can be covered by a different piece.',
      },
      fr: {
        title: 'Le mat étouffé',
        hook: 'Un cavalier seul mate un roi étouffé par ses propres pièces.',
        body: [
          "Dans un mat étouffé, le roi est entièrement entouré de ses propres pièces : un simple échec de cavalier est mat, car rien ne peut s'interposer devant un cavalier et le roi n'a aucune case.",
          "Le schéma célèbre : un échec de dame en g8 (ou g1) que la tour doit prendre, suivi du cavalier en f7 (ou f2) avec mat. Cherche-le quand le roi adverse est dans le coin derrière ses pions avec une tour à côté, et que ton cavalier et ta dame sont proches.",
        ],
        keys: ["On ne peut pas s'interposer devant un échec de cavalier.", 'Le roi doit être enfermé par ses propres pièces.', 'Sacrifice de dame sur la dernière rangée pour boucher la dernière case de fuite.'],
        tip: "Retiens la séquence : échec de cavalier qui pousse le roi dans le coin, échec double, sacrifice de dame à côté du roi, mat du cavalier. C'est le « legs de Philidor ».",
        mistake: 'Jouer le sacrifice de dame quand une autre pièce peut couvrir la case de fuite.',
      },
      fa: {
        title: 'مات خفه',
        hook: 'یک اسب تنها، شاهی را که مهره‌های خودش خفه‌اش کرده‌اند مات می‌کند.',
        body: [
          'در مات خفه، شاه کاملاً با مهره‌های خودش محاصره شده است، پس یک کیش اسب مات است: جلوی کیش اسب را نمی‌شود سد کرد و شاه جایی برای رفتن ندارد.',
          'الگوی معروف: کیش وزیر در g8 (یا g1) که رخ باید بگیرد و سپس فرود اسب در f7 (یا f2) با مات. وقتی شاه حریف در گوشه پشت پیاده‌ها و کنار رخش نشسته و اسب و وزیر تو نزدیک‌اند، دنبالش بگرد.',
        ],
        keys: ['کیش اسب را نمی‌شود سد کرد.', 'شاه باید با مهره‌های خودش محصور باشد.', 'قربانی وزیر در ردیف آخر برای پر کردن آخرین خانهٔ فرار.'],
        tip: 'ترتیب را به خاطر بسپار: کیش اسب که شاه را به گوشه می‌راند، کیش دوگانه، قربانی وزیر کنار شاه، مات با اسب. این «میراث فیلیدور» است.',
        mistake: 'بازی کردن قربانی وزیر وقتی مهرهٔ دیگری می‌تواند خانهٔ فرار را بپوشاند.',
      },
    },
  },

  patterns: {
    icon: '🕸️',
    theme: 'mateIn2',
    level: 'intermediate',
    minutes: 3,
    text: {
      en: {
        title: 'Classic mating nets',
        hook: 'Anastasia, Arabian, Opera, Hook: know the shapes, find the mates.',
        body: [
          'Strong players do not calculate every mate from scratch: they recognise shapes. Arabian mate: rook and knight trap the king in the corner. Anastasia\'s mate: knight and rook (or queen) catch the king on the edge behind its own pawn. Opera mate: rook mates on the back rank protected by a bishop. Hook mate: rook, knight and pawn combine on the edge.',
          'Each pattern has a "fingerprint": the king on an edge, escape squares blocked by its own pieces, and two of your pieces cooperating. When you see the fingerprint, test the checks.',
        ],
        keys: ['Edge and corner kings are mate magnets.', 'Most patterns use two pieces: one checks, one covers escapes.', 'Checks first: forcing moves reveal the net.'],
        tip: 'Learn the patterns with the board in mind, not by name: a knight on e7 next to a king on h7 and a rook on the h-file is Anastasia, whatever you call it.',
        mistake: 'Starting a mating attack with quiet moves when a forcing check sequence already finishes it.',
      },
      fr: {
        title: 'Les filets de mat classiques',
        hook: 'Anastasia, arabe, opéra, crochet : connais les formes, trouve les mats.',
        body: [
          "Les joueurs forts ne calculent pas chaque mat à partir de zéro : ils reconnaissent des formes. Mat arabe : la tour et le cavalier piègent le roi dans le coin. Mat d'Anastasia : cavalier et tour (ou dame) prennent le roi au bord, derrière son propre pion. Mat de l'opéra : la tour mate sur la dernière rangée, protégée par un fou. Mat du crochet : tour, cavalier et pion s'associent au bord.",
          "Chaque motif a une « empreinte » : le roi au bord, des cases de fuite bloquées par ses propres pièces, et deux de tes pièces qui coopèrent. Quand tu vois l'empreinte, teste les échecs.",
        ],
        keys: ['Les rois au bord et dans le coin attirent les mats.', "La plupart des motifs utilisent deux pièces : l'une donne échec, l'autre couvre les fuites.", "Les échecs d'abord : les coups forcés révèlent le filet."],
        tip: "Apprends les motifs par l'image, pas par le nom : un cavalier en e7 à côté d'un roi en h7 et une tour sur la colonne h, c'est Anastasia, quel que soit son nom.",
        mistake: "Commencer une attaque de mat par des coups calmes alors qu'une suite d'échecs forcés la conclut déjà.",
      },
      fa: {
        title: 'تورهای مات کلاسیک',
        hook: 'آناستازیا، عربی، اپرا، قلاب: شکل‌ها را بشناس، مات‌ها را پیدا کن.',
        body: [
          'بازیکنان قوی هر ماتی را از صفر محاسبه نمی‌کنند: شکل‌ها را می‌شناسند. مات عربی: رخ و اسب شاه را در گوشه گیر می‌اندازند. مات آناستازیا: اسب و رخ (یا وزیر) شاه را در لبهٔ صفحه، پشت پیادهٔ خودش، به دام می‌اندازند. مات اپرا: رخ در ردیف آخر با پشتیبانی فیل مات می‌کند. مات قلاب: رخ، اسب و پیاده در لبهٔ صفحه با هم همکاری می‌کنند.',
          'هر الگو «اثر انگشتی» دارد: شاه در لبه، خانه‌های فرار بسته با مهره‌های خودش و دو مهرهٔ تو که با هم همکاری می‌کنند. وقتی اثر انگشت را دیدی، کیش‌ها را امتحان کن.',
        ],
        keys: ['شاه در لبه و گوشه آهنربای مات است.', 'بیشتر الگوها دو مهره دارند: یکی کیش می‌دهد، دیگری راه فرار را می‌بندد.', 'اول کیش‌ها: حرکت‌های اجباری تور را آشکار می‌کنند.'],
        tip: 'الگوها را با تصویر صفحه یاد بگیر، نه با نام: اسب در e7 کنار شاه در h7 و رخ روی ستون h، آناستازیاست، هر نامی رویش بگذاری.',
        mistake: 'شروع حملهٔ مات با حرکت‌های آرام وقتی رشته‌ای از کیش‌های اجباری کار را تمام می‌کند.',
      },
    },
  },

  promotion: {
    icon: '⬆️',
    theme: 'promotion',
    level: 'beginner',
    minutes: 2,
    text: {
      en: {
        title: 'Promotion & advanced pawns',
        hook: 'A pawn on the seventh rank is worth almost a piece.',
        body: [
          'Pawns become dangerous as they advance: one or two squares from promotion, they tie down enemy pieces and create tactics. Often the winning idea is to deflect or remove the single piece that stops the pawn, even at the cost of a rook or queen.',
          'Look at the promotion square: who controls it, and what blocks the pawn\'s path? Checks, sacrifices on the queening square and under-promotion to a knight (with check) are the standard tools.',
        ],
        keys: ['Count the defenders of the promotion square.', 'Deflect the piece that blockades or guards it.', 'Consider under-promotion when a queen would stalemate or a knight checks.'],
        tip: 'Passed pawns must be pushed: a far-advanced pawn forces the opponent to defend passively and frees your pieces for the rest of the board.',
        mistake: 'Promoting automatically to a queen when it stalemates or allows a perpetual check.',
      },
      fr: {
        title: 'Promotion et pions avancés',
        hook: 'Un pion en septième rangée vaut presque une pièce.',
        body: [
          "Les pions deviennent dangereux en avançant : à une ou deux cases de la promotion, ils immobilisent des pièces adverses et créent des tactiques. Souvent, l'idée gagnante est de dévier ou d'éliminer la seule pièce qui arrête le pion, même au prix d'une tour ou d'une dame.",
          "Regarde la case de promotion : qui la contrôle, et qu'est-ce qui bloque le chemin du pion ? Échecs, sacrifices sur la case de promotion et sous-promotion en cavalier (avec échec) sont les outils classiques.",
        ],
        keys: ['Compte les défenseurs de la case de promotion.', 'Dévie la pièce qui bloque ou garde cette case.', 'Pense à la sous-promotion quand une dame pate ou quand un cavalier donne échec.'],
        tip: "Les pions passés doivent avancer : un pion très avancé force l'adversaire à se défendre passivement et libère tes pièces pour le reste de l'échiquier.",
        mistake: "Promouvoir automatiquement en dame quand cela fait pat ou permet un échec perpétuel.",
      },
      fa: {
        title: 'ارتقا و پیاده‌های پیشرفته',
        hook: 'پیاده در ردیف هفتم تقریباً به اندازهٔ یک مهره می‌ارزد.',
        body: [
          'پیاده‌ها با جلو رفتن خطرناک می‌شوند: یک یا دو خانه مانده به ارتقا، مهره‌های حریف را درگیر می‌کنند و تاکتیک می‌سازند. اغلب ایدهٔ برنده، منحرف کردن یا حذف تنها مهره‌ای است که جلوی پیاده را گرفته، حتی به بهای یک رخ یا وزیر.',
          'به خانهٔ ارتقا نگاه کن: چه کسی آن را کنترل می‌کند و چه چیزی راه پیاده را بسته است؟ کیش‌ها، قربانی روی خانهٔ ارتقا و ارتقای کمتر به اسب (با کیش) ابزارهای استاندارد هستند.',
        ],
        keys: ['مدافعان خانهٔ ارتقا را بشمار.', 'مهره‌ای را که سد کرده یا از آن خانه دفاع می‌کند منحرف کن.', 'وقتی وزیر پات می‌کند یا اسب کیش می‌دهد، ارتقای کمتر را در نظر بگیر.'],
        tip: 'پیادهٔ رونده باید جلو برود: پیادهٔ خیلی پیشرفته حریف را به دفاع منفعل وادار می‌کند و مهره‌هایت را برای بقیهٔ صفحه آزاد می‌کند.',
        mistake: 'ارتقای خودکار به وزیر وقتی پات می‌کند یا اجازهٔ کیش دائم می‌دهد.',
      },
    },
  },

  pawnendgame: {
    icon: '♟️',
    theme: 'pawnEndgame',
    level: 'intermediate',
    minutes: 3,
    text: {
      en: {
        title: 'King & pawn endgames',
        hook: 'In the endgame, the king becomes an attacking piece.',
        body: [
          'With only kings and pawns left, every tempo matters. Activate your king immediately: it should march to the centre or towards the pawns. Opposition, kings facing each other with one square between them, decides who must give way: the side NOT to move holds the opposition.',
          'Key ideas: a protected or outside passed pawn usually wins; count moves with the "square of the pawn" rule (can the king catch it?); and look for pawn breakthroughs, where a sacrifice creates an unstoppable passer.',
        ],
        keys: ['King activity first.', 'Opposition: make your opponent move when kings face off.', 'Count races precisely; breakthroughs can beat counting.'],
        tip: 'Before trading into a pawn endgame, calculate it to the end: unlike other endgames, there is no "probably fine" here.',
        mistake: 'Pushing pawns before the king is active, creating weaknesses the enemy king feeds on.',
      },
      fr: {
        title: 'Finales de roi et pions',
        hook: 'En finale, le roi devient une pièce d’attaque.',
        body: [
          "Quand il ne reste que les rois et les pions, chaque temps compte. Active ton roi immédiatement : il doit marcher vers le centre ou vers les pions. L'opposition, deux rois face à face avec une case entre eux, décide qui doit céder : le camp qui n'a PAS le trait a l'opposition.",
          "Idées clés : un pion passé protégé ou éloigné gagne en général ; compte les coups avec la règle du « carré du pion » (le roi peut-il le rattraper ?) ; et cherche les percées de pions, où un sacrifice crée un pion passé imparable.",
        ],
        keys: ["L'activité du roi d'abord.", "Opposition : force l'adversaire à jouer quand les rois se font face.", 'Compte les courses précisément ; une percée peut battre le comptage.'],
        tip: "Avant d'échanger vers une finale de pions, calcule-la jusqu'au bout : contrairement aux autres finales, il n'y a pas de « ça devrait aller » ici.",
        mistake: "Pousser des pions avant d'activer le roi et créer des faiblesses dont le roi adverse se nourrit.",
      },
      fa: {
        title: 'آخر بازی شاه و پیاده',
        hook: 'در آخر بازی، شاه به مهره‌ای مهاجم تبدیل می‌شود.',
        body: [
          'وقتی فقط شاه‌ها و پیاده‌ها مانده‌اند، هر تمپو مهم است. شاهت را فوراً فعال کن: باید به مرکز یا به سمت پیاده‌ها برود. اپوزیسیون، دو شاه روبه‌روی هم با یک خانه فاصله، تعیین می‌کند چه کسی باید عقب بنشیند: طرفی که نوبت حرکت ندارد اپوزیسیون را در دست دارد.',
          'ایده‌های کلیدی: پیادهٔ روندهٔ محافظت‌شده یا دورافتاده معمولاً می‌برد؛ حرکت‌ها را با قانون «مربع پیاده» بشمار (آیا شاه به آن می‌رسد؟)؛ و دنبال شکاف پیاده‌ای بگرد که در آن یک قربانی، پیادهٔ رونده‌ای مهارنشدنی می‌سازد.',
        ],
        keys: ['اول فعال کردن شاه.', 'اپوزیسیون: وقتی شاه‌ها روبه‌رو هستند، حریف را مجبور به حرکت کن.', 'مسابقه‌ها را دقیق بشمار؛ شکاف پیاده می‌تواند شمارش را شکست دهد.'],
        tip: 'پیش از تعویض به آخر بازی پیاده، آن را تا انتها محاسبه کن: برخلاف آخر بازی‌های دیگر، اینجا «احتمالاً خوب است» وجود ندارد.',
        mistake: 'جلو بردن پیاده‌ها پیش از فعال شدن شاه و ساختن ضعف‌هایی که شاه حریف از آن‌ها تغذیه می‌کند.',
      },
    },
  },

  rookendgame: {
    icon: '🏰',
    theme: 'rookEndgame',
    level: 'advanced',
    minutes: 3,
    text: {
      en: {
        title: 'Rook endgame basics',
        hook: 'The most common endgame: activity beats material.',
        body: [
          'Rook endgames are the ones you will reach most often. The guiding rule is activity: an active rook that attacks pawns and cuts off the enemy king is worth more than a pawn. Put rooks behind passed pawns, yours or your opponent\'s.',
          'Learn two reference positions. Lucena: with king in front of its pawn on the seventh, "build a bridge" with the rook to shield the king from checks and promote. Philidor: the defender keeps the rook on the third rank until the pawn advances, then checks from behind to draw.',
        ],
        keys: ['Rooks belong behind passed pawns.', 'Cut the enemy king off along a rank or file.', 'Know Lucena (win) and Philidor (draw).'],
        tip: 'In tactics, rook endgames are full of skewers and checks from behind: before moving your king, check every rook check your opponent has.',
        mistake: 'Defending passively with the rook stuck in front of a pawn instead of keeping it active.',
      },
      fr: {
        title: 'Les bases des finales de tours',
        hook: "La finale la plus fréquente : l'activité vaut plus que le matériel.",
        body: [
          "Les finales de tours sont celles que tu atteindras le plus souvent. La règle directrice est l'activité : une tour active qui attaque des pions et coupe le roi adverse vaut plus qu'un pion. Place les tours derrière les pions passés, les tiens comme ceux de l'adversaire.",
          "Apprends deux positions de référence. Lucena : avec le roi devant son pion en septième rangée, « construis un pont » avec la tour pour abriter le roi des échecs et promouvoir. Philidor : le défenseur garde sa tour sur la troisième rangée jusqu'à l'avance du pion, puis donne des échecs par derrière pour annuler.",
        ],
        keys: ['Les tours se placent derrière les pions passés.', 'Coupe le roi adverse le long d’une rangée ou d’une colonne.', 'Connais Lucena (gain) et Philidor (nulle).'],
        tip: "Côté tactique, les finales de tours regorgent d'enfilades et d'échecs par derrière : avant de bouger ton roi, vérifie chaque échec de tour dont dispose l'adversaire.",
        mistake: "Défendre passivement avec la tour coincée devant un pion au lieu de la garder active.",
      },
      fa: {
        title: 'اصول آخر بازی رخ',
        hook: 'رایج‌ترین آخر بازی: فعالیت بر مهره برتری دارد.',
        body: [
          'آخر بازی‌های رخ همان‌هایی‌اند که بیشتر از همه به آن‌ها می‌رسی. قاعدهٔ راهنما فعالیت است: رخ فعالی که به پیاده‌ها حمله می‌کند و شاه حریف را می‌بُرد، از یک پیاده باارزش‌تر است. رخ‌ها را پشت پیاده‌های رونده بگذار، چه پیادهٔ خودت چه پیادهٔ حریف.',
          'دو وضعیت مرجع را یاد بگیر. لوسنا: وقتی شاه جلوی پیاده‌اش در ردیف هفتم است، با رخ «پل بساز» تا شاه از کیش‌ها در امان بماند و ارتقا دهی. فیلیدور: مدافع رخ را در ردیف سوم نگه می‌دارد تا پیاده جلو بیاید، سپس از پشت کیش می‌دهد و مساوی می‌کند.',
        ],
        keys: ['جای رخ پشت پیادهٔ رونده است.', 'شاه حریف را در امتداد یک ردیف یا ستون جدا کن.', 'لوسنا (برد) و فیلیدور (مساوی) را بشناس.'],
        tip: 'از نظر تاکتیکی، آخر بازی‌های رخ پر از سیخ و کیش از پشت است: پیش از حرکت دادن شاه، همهٔ کیش‌های رخ حریف را بررسی کن.',
        mistake: 'دفاع منفعل با رخی که جلوی پیاده گیر افتاده، به جای فعال نگه داشتن آن.',
      },
    },
  },
};

export const LESSONS = { ...BASE_LESSONS, ...MORE_LESSONS, ...MATE_LESSONS };

export const ORDER = TRACKS.flatMap((t) => t.lessons);
export const trackOf = (slug) => TRACKS.find((t) => t.lessons.includes(slug));
