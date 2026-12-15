// Named checkmate patterns, one lesson each (track "mates2").
// Same shape as LESSONS in lessons.js (merged there).

const mate = (icon, theme, level, en, fr, fa) => ({ icon, theme, level, minutes: 2, text: { en, fr, fa } });

export const MATE_LESSONS = {
  anastasia: mate(
    '🐎',
    'anastasiaMate',
    'intermediate',
    {
      title: "Anastasia's mate",
      hook: 'A knight on e7 and a rook or queen on the h-file: the king is boxed in by its own pawn.',
      body: [
        "In Anastasia's mate the king sits on h7 (or h8) with its own pawn on g7. A knight on e7 covers g8 and g6, and a rook or queen gives check down the h-file. The king has nowhere to go.",
        'The usual route is a queen sacrifice on h7 or h-file pressure after the knight lands on e7 with check. Look for it when the enemy king is on the edge and your knight can reach e7 (or e2).',
      ],
      keys: ['Knight on e7 covers g6 and g8.', 'Rook or queen mates on the h-file.', "The king's own g-pawn blocks the last square."],
      tip: 'A queen sacrifice on h7 (Qxh7+ Kxh7, Rh5#) is the classic finish once the knight is on e7.',
      mistake: 'Bringing the rook to the h-file before the knight controls g6 and g8: the king escapes.',
    },
    {
      title: "Le mat d'Anastasia",
      hook: 'Un cavalier en e7 et une tour ou une dame sur la colonne h : le roi est enfermé par son propre pion.',
      body: [
        "Dans le mat d'Anastasia, le roi est en h7 (ou h8) avec son pion en g7. Un cavalier en e7 contrôle g8 et g6, et une tour ou une dame donne échec sur la colonne h. Le roi n'a plus de case.",
        "Le chemin habituel : un sacrifice de dame en h7 ou une pression sur la colonne h une fois le cavalier arrivé en e7 avec échec. Cherche-le quand le roi adverse est au bord et que ton cavalier peut atteindre e7 (ou e2).",
      ],
      keys: ['Cavalier en e7 : contrôle g6 et g8.', 'Tour ou dame mate sur la colonne h.', 'Le pion g du roi bloque la dernière case.'],
      tip: 'Un sacrifice de dame en h7 (Dxh7+ Rxh7, Th5#) est la fin classique une fois le cavalier en e7.',
      mistake: 'Amener la tour sur la colonne h avant que le cavalier contrôle g6 et g8 : le roi s’échappe.',
    },
    {
      title: 'مات آناستازیا',
      hook: 'اسب روی e7 و رخ یا وزیر روی ستون h: شاه با پیادهٔ خودش محبوس می‌شود.',
      body: [
        'در مات آناستازیا شاه روی h7 (یا h8) است و پیادهٔ خودش روی g7. اسبی روی e7 خانه‌های g8 و g6 را کنترل می‌کند و رخ یا وزیر از ستون h کیش می‌دهد. شاه جایی برای رفتن ندارد.',
        'راه معمول قربانی وزیر روی h7 یا فشار روی ستون h پس از رسیدن اسب به e7 با کیش است. وقتی شاه حریف در لبه است و اسبت به e7 (یا e2) می‌رسد، دنبالش باش.',
      ],
      keys: ['اسب e7 خانه‌های g6 و g8 را می‌گیرد.', 'رخ یا وزیر روی ستون h مات می‌کند.', 'پیادهٔ g خود شاه آخرین خانه را می‌بندد.'],
      tip: 'قربانی وزیر روی h7 (Qxh7+ Kxh7، Rh5#) پایان کلاسیک است وقتی اسب روی e7 است.',
      mistake: 'آوردن رخ به ستون h پیش از آنکه اسب g6 و g8 را کنترل کند: شاه فرار می‌کند.',
    }
  ),

  arabian: mate(
    '🏜️',
    'arabianMate',
    'intermediate',
    {
      title: 'The Arabian mate',
      hook: 'Rook and knight in the corner: one of the oldest mating patterns in chess.',
      body: [
        'The Arabian mate traps the king in the corner (h8). The rook gives check on h7 or g8, and the knight on f6 protects the rook and covers the remaining escape square.',
        'Look for it when the enemy king is in the corner, the g-pawn has moved or been exchanged, and your knight can reach f6. A rook on the seventh rank plus a knight nearby is the warning sign.',
      ],
      keys: ['King in the corner, knight on f6.', 'Rook mates on h7 (protected by the knight) or g8.', 'Works best after the g-pawn has gone.'],
      tip: 'Even a knight check on f6 first can drive the king to h8, setting up the rook mate next move.',
      mistake: 'Putting the rook on h7 without the knight protecting it: the king simply captures it.',
    },
    {
      title: 'Le mat arabe',
      hook: 'Tour et cavalier dans le coin : l’un des plus anciens motifs de mat.',
      body: [
        "Le mat arabe piège le roi dans le coin (h8). La tour donne échec en h7 ou g8, et le cavalier en f6 protège la tour et couvre la case de fuite restante.",
        "Cherche-le quand le roi adverse est dans le coin, que le pion g a bougé ou a été échangé, et que ton cavalier peut atteindre f6. Une tour en septième rangée avec un cavalier proche est le signal d'alerte.",
      ],
      keys: ['Roi dans le coin, cavalier en f6.', 'La tour mate en h7 (protégée par le cavalier) ou en g8.', 'Marche mieux une fois le pion g disparu.'],
      tip: 'Même un échec de cavalier en f6 peut d’abord chasser le roi en h8 et préparer le mat de tour au coup suivant.',
      mistake: 'Mettre la tour en h7 sans protection du cavalier : le roi la prend tout simplement.',
    },
    {
      title: 'مات عربی',
      hook: 'رخ و اسب در گوشه: یکی از قدیمی‌ترین الگوهای مات در شطرنج.',
      body: [
        'مات عربی شاه را در گوشه (h8) گیر می‌اندازد. رخ روی h7 یا g8 کیش می‌دهد و اسب روی f6 از رخ دفاع می‌کند و خانهٔ فرار باقی‌مانده را می‌پوشاند.',
        'وقتی شاه حریف در گوشه است، پیادهٔ g حرکت کرده یا تعویض شده و اسبت به f6 می‌رسد، دنبالش باش. رخ در ردیف هفتم و اسبی در نزدیکی علامت هشدار است.',
      ],
      keys: ['شاه در گوشه، اسب روی f6.', 'رخ روی h7 (با دفاع اسب) یا g8 مات می‌کند.', 'بعد از رفتن پیادهٔ g بهتر کار می‌کند.'],
      tip: 'حتی کیش اسب روی f6 می‌تواند اول شاه را به h8 براند و مات رخ را برای حرکت بعد آماده کند.',
      mistake: 'گذاشتن رخ روی h7 بدون دفاع اسب: شاه به‌سادگی آن را می‌گیرد.',
    }
  ),

  boden: mate(
    '✖️',
    'bodenMate',
    'advanced',
    {
      title: "Boden's mate and the two bishops",
      hook: 'Two bishops on crossing diagonals mate a king hemmed in by its own pieces.',
      body: [
        "Boden's mate usually strikes a king castled queenside (c8 or c1). One bishop gives check on a6 (or a3) while the other covers the escape diagonal from f4 or h6; the king's own rook and pawns block the rest.",
        'The typical lead-in is a queen sacrifice on c6 or c3 that opens the diagonal. Whenever the enemy king is on c8 with a pawn gone from b7 or d7, count your bishops: two bishops working together can mate on their own.',
      ],
      keys: ['Bishops on crossing diagonals (criss-cross).', "The king's own pieces block its flight squares.", 'A queen sacrifice often opens the diagonal.'],
      tip: 'Against a queenside-castled king, ask whether a sacrifice on c6/c3 lets a bishop check on a6/a3.',
      mistake: 'Overlooking that a single blocking piece (like a knight on d7) is what makes the mate possible.',
    },
    {
      title: 'Le mat de Boden et les deux fous',
      hook: 'Deux fous sur des diagonales croisées matent un roi coincé par ses propres pièces.',
      body: [
        "Le mat de Boden frappe souvent un roi roqué côté dame (c8 ou c1). Un fou donne échec en a6 (ou a3) tandis que l'autre couvre la diagonale de fuite depuis f4 ou h6 ; la tour et les pions du roi bloquent le reste.",
        "L'entrée typique est un sacrifice de dame en c6 ou c3 qui ouvre la diagonale. Quand le roi adverse est en c8 avec un pion parti de b7 ou d7, compte tes fous : deux fous coordonnés peuvent mater seuls.",
      ],
      keys: ['Fous sur des diagonales croisées.', 'Les propres pièces du roi bloquent ses cases de fuite.', 'Un sacrifice de dame ouvre souvent la diagonale.'],
      tip: 'Contre un roi roqué côté dame, demande-toi si un sacrifice en c6/c3 permet à un fou de donner échec en a6/a3.',
      mistake: "Ne pas voir qu'une seule pièce qui bloque (comme un cavalier en d7) rend le mat possible.",
    },
    {
      title: 'مات بودن و دو فیل',
      hook: 'دو فیل روی قطرهای متقاطع شاهی را مات می‌کنند که با مهره‌های خودش محاصره شده.',
      body: [
        'مات بودن معمولاً به شاهی می‌خورد که قلعهٔ بزرگ رفته (c8 یا c1). یک فیل روی a6 (یا a3) کیش می‌دهد و فیل دیگر از f4 یا h6 قطر فرار را می‌پوشاند؛ رخ و پیاده‌های خود شاه بقیه را می‌بندند.',
        'ورود معمول قربانی وزیر روی c6 یا c3 است که قطر را باز می‌کند. هر وقت شاه حریف روی c8 است و پیادهٔ b7 یا d7 رفته، فیل‌هایت را بشمار: دو فیل هماهنگ به‌تنهایی مات می‌کنند.',
      ],
      keys: ['فیل‌ها روی قطرهای متقاطع.', 'مهره‌های خود شاه خانه‌های فرارش را می‌بندند.', 'قربانی وزیر اغلب قطر را باز می‌کند.'],
      tip: 'در برابر شاه قلعهٔ بزرگ بپرس آیا قربانی روی c6/c3 به فیل اجازهٔ کیش روی a6/a3 می‌دهد.',
      mistake: 'ندیدن اینکه همان یک مهرهٔ سدکننده (مثل اسب d7) مات را ممکن می‌کند.',
    }
  ),

  dovetail: mate(
    '🕊️',
    'dovetailMate',
    'intermediate',
    {
      title: 'Dovetail and swallow’s-tail mates',
      hook: 'A protected queen next to the king, and the king’s own pieces seal the back door.',
      body: [
        "In the dovetail mate the queen checks from a square diagonally adjacent to the king, protected by another piece. The two squares behind the king are blocked by its own pieces, so the pattern looks like a dovetail joint.",
        "The swallow's tail is its cousin: the queen checks directly in front of the king, and the two diagonal squares behind it are occupied by the king's own pieces. Both appear whenever a king steps forward and its own pieces crowd behind it.",
      ],
      keys: ['Queen right next to the king, protected.', "The king's own pieces block its retreat.", 'Common after the king has been chased up the board.'],
      tip: 'When the enemy king walks into the open, look at the squares behind it: if its own pieces occupy them, a protected queen check may be mate.',
      mistake: 'Checking with the queen from far away when a protected contact check was mate.',
    },
    {
      title: 'Les mats en queue d’aronde et en queue d’hirondelle',
      hook: 'Une dame protégée collée au roi, et les propres pièces du roi ferment la porte arrière.',
      body: [
        "Dans le mat en queue d'aronde, la dame donne échec depuis une case en diagonale du roi, protégée par une autre pièce. Les deux cases derrière le roi sont occupées par ses propres pièces : le motif rappelle un assemblage en queue d'aronde.",
        "La queue d'hirondelle en est la cousine : la dame donne échec juste devant le roi, et les deux cases diagonales derrière lui sont occupées par ses propres pièces. Les deux surgissent quand un roi avance et que ses pièces s'entassent derrière lui.",
      ],
      keys: ['Dame collée au roi, protégée.', 'Les propres pièces du roi bloquent sa retraite.', "Fréquent après qu'on a chassé le roi vers le centre."],
      tip: 'Quand le roi adverse sort à découvert, regarde les cases derrière lui : si ses pièces les occupent, un échec de dame protégée peut être mat.',
      mistake: "Donner échec avec la dame de loin alors qu'un échec au contact, protégé, était mat.",
    },
    {
      title: 'مات دم‌چلچله‌ای',
      hook: 'وزیری با پشتیبان چسبیده به شاه، و مهره‌های خود شاه در پشتی را می‌بندند.',
      body: [
        'در مات دم‌کبوتری وزیر از خانه‌ای که قطری کنار شاه است کیش می‌دهد و مهرهٔ دیگری از آن دفاع می‌کند. دو خانهٔ پشت شاه را مهره‌های خودش گرفته‌اند و شکل الگو شبیه اتصال دم‌کبوتری است.',
        'مات دم‌چلچله‌ای خویشاوند آن است: وزیر درست روبه‌روی شاه کیش می‌دهد و دو خانهٔ قطری پشت شاه را مهره‌های خودش گرفته‌اند. هر دو وقتی پیدا می‌شوند که شاه جلو می‌آید و مهره‌هایش پشت سرش جمع شده‌اند.',
      ],
      keys: ['وزیر چسبیده به شاه، با پشتیبان.', 'مهره‌های خود شاه راه عقب‌نشینی را می‌بندند.', 'رایج پس از آنکه شاه به وسط صفحه رانده شده.'],
      tip: 'وقتی شاه حریف به فضای باز می‌آید، خانه‌های پشتش را ببین: اگر مهره‌های خودش آنجا هستند، کیش وزیرِ با پشتیبان شاید مات باشد.',
      mistake: 'کیش دادن با وزیر از دور وقتی کیش چسبیده و با پشتیبان مات بود.',
    }
  ),

  hook: mate(
    '🪝',
    'hookMate',
    'advanced',
    {
      title: 'The hook mate',
      hook: 'Rook, knight and pawn form a chain: each protects the next, and the king is caught.',
      body: [
        'In the hook mate the rook gives check right next to the king, protected by a knight; the knight is in turn protected by a pawn. The king cannot take the rook, and the knight and the king\'s own pieces cover the other squares.',
        'It typically appears around a king on the back rank with a rook landing on the seventh or eighth rank. Look at what protects your rook check: if a knight does and a pawn guards the knight, the chain holds.',
      ],
      keys: ['Rook check next to the king.', 'Knight protects the rook, pawn protects the knight.', "The king's own pieces block the rest."],
      tip: 'Before giving the rook check, push the pawn that will support the knight: the chain must be complete first.',
      mistake: 'Giving the check before the chain is complete: one unprotected link and the king escapes.',
    },
    {
      title: 'Le mat de l’hameçon',
      hook: 'Tour, cavalier et pion forment une chaîne : chacun protège le suivant, et le roi est pris.',
      body: [
        "Dans le mat de l'hameçon, la tour donne échec juste à côté du roi, protégée par un cavalier, lui-même protégé par un pion. Le roi ne peut pas prendre la tour, et le cavalier et les propres pièces du roi couvrent les autres cases.",
        "Il apparaît souvent autour d'un roi sur sa dernière rangée, avec une tour qui arrive en septième ou huitième rangée. Regarde ce qui protège ton échec de tour : si c'est un cavalier gardé par un pion, la chaîne tient.",
      ],
      keys: ['Échec de tour à côté du roi.', 'Le cavalier protège la tour, le pion protège le cavalier.', 'Les propres pièces du roi bloquent le reste.'],
      tip: "Avant l'échec de tour, pousse le pion qui soutiendra le cavalier : la chaîne doit être complète d'abord.",
      mistake: "Donner l'échec alors que le cavalier n'est pas protégé : le chaînon manquant laisse le roi s'en sortir.",
    },
    {
      title: 'مات قلاب',
      hook: 'رخ، اسب و پیاده زنجیره می‌سازند: هر کدام از بعدی دفاع می‌کند و شاه گیر می‌افتد.',
      body: [
        'در مات قلاب، رخ درست کنار شاه کیش می‌دهد و اسبی از آن دفاع می‌کند؛ اسب هم با پیاده‌ای دفاع می‌شود. شاه نمی‌تواند رخ را بگیرد و اسب و مهره‌های خود شاه بقیهٔ خانه‌ها را می‌پوشانند.',
        'معمولاً دور شاهی در ردیف آخر پیدا می‌شود، با رخی که به ردیف هفتم یا هشتم می‌رسد. ببین چه چیزی از کیش رخ تو دفاع می‌کند: اگر اسبی که پیاده پشتیبانش است، زنجیره محکم است.',
      ],
      keys: ['کیش رخ کنار شاه.', 'اسب از رخ دفاع می‌کند، پیاده از اسب.', 'مهره‌های خود شاه بقیه را می‌بندند.'],
      tip: 'پیش از کیش رخ، پیاده‌ای را که از اسب پشتیبانی می‌کند جلو ببر: اول زنجیره باید کامل شود.',
      mistake: 'کیش دادن وقتی اسب بی‌دفاع است: حلقهٔ گمشده به شاه اجازهٔ فرار می‌دهد.',
    }
  ),

  opera: mate(
    '🎼',
    'operaMate',
    'intermediate',
    {
      title: 'The Opera mate',
      hook: 'Named after Morphy’s famous game at the Paris opera: rook mates on the back rank, guarded by a bishop.',
      body: [
        'In the Opera mate the rook delivers check on the back rank (often d8) protected by a bishop on a long diagonal (g5 to d8). The king\'s own pieces, typically a queen or bishop beside it, block its escape.',
        'It usually follows sacrifices that open the d-file and remove defenders of the back rank. When the enemy king is still in the centre and a bishop pins along the d8–h4 diagonal, look for a rook arriving on d8.',
      ],
      keys: ['Rook on the back rank, protected by a bishop.', 'The king is still in the centre or blocked by its own pieces.', 'Often preceded by a sacrifice that opens the file.'],
      tip: 'Study Morphy\'s Opera game (1858): every move develops with a threat, and it ends with this exact mate.',
      mistake: 'Leaving the bishop that protects the mating square undefended or exchangeable.',
    },
    {
      title: "Le mat de l'Opéra",
      hook: 'Du nom de la célèbre partie de Morphy à l’opéra de Paris : la tour mate sur la dernière rangée, protégée par un fou.',
      body: [
        "Dans le mat de l'Opéra, la tour donne échec sur la dernière rangée (souvent en d8), protégée par un fou sur une grande diagonale (de g5 à d8). Les propres pièces du roi, typiquement une dame ou un fou à côté de lui, bloquent sa fuite.",
        "Il suit en général des sacrifices qui ouvrent la colonne d et éliminent les défenseurs de la dernière rangée. Quand le roi adverse est encore au centre et qu'un fou cloue sur la diagonale d8–h4, cherche une tour qui arrive en d8.",
      ],
      keys: ['Tour sur la dernière rangée, protégée par un fou.', 'Le roi est encore au centre ou bloqué par ses pièces.', 'Souvent précédé d’un sacrifice qui ouvre la colonne.'],
      tip: "Étudie la partie de l'Opéra de Morphy (1858) : chaque coup développe avec une menace, et elle finit par ce mat exact.",
      mistake: 'Laisser le fou qui protège la case de mat sans défense ou échangeable.',
    },
    {
      title: 'مات اپرا',
      hook: 'به نام بازی مشهور مورفی در اپرای پاریس: رخ در ردیف آخر با پشتیبانی فیل مات می‌کند.',
      body: [
        'در مات اپرا رخ در ردیف آخر (اغلب d8) کیش می‌دهد و فیلی روی قطر بلند (از g5 تا d8) از آن دفاع می‌کند. مهره‌های خود شاه، معمولاً وزیر یا فیلی کنارش، راه فرارش را می‌بندند.',
        'معمولاً پس از قربانی‌هایی می‌آید که ستون d را باز و مدافعان ردیف آخر را حذف می‌کنند. وقتی شاه حریف هنوز در مرکز است و فیلی روی قطر d8–h4 آچمز می‌کند، دنبال رسیدن رخ به d8 باش.',
      ],
      keys: ['رخ در ردیف آخر، با پشتیبانی فیل.', 'شاه هنوز در مرکز است یا با مهره‌های خودش بسته شده.', 'اغلب پس از قربانی‌ای که ستون را باز می‌کند.'],
      tip: 'بازی اپرای مورفی (۱۸۵۸) را مطالعه کن: هر حرکت با تهدید توسعه می‌دهد و دقیقاً با همین مات تمام می‌شود.',
      mistake: 'بی‌دفاع یا قابل تعویض گذاشتن فیلی که خانهٔ مات را پشتیبانی می‌کند.',
    }
  ),

  pillsbury: mate(
    '🗼',
    'pillsburysMate',
    'intermediate',
    {
      title: "Pillsbury's mate",
      hook: 'Rook on the g-file, bishop on the long diagonal: the castled king is caught in a crossfire.',
      body: [
        "In Pillsbury's mate a rook delivers check along the g-file (or the back rank) against a king on h8 or g8, while a bishop on the long diagonal (a1–h8) takes away the escape square. It usually appears after the g7 pawn has been sacrificed or exchanged.",
        'Watch for it when your bishop already aims at g7 or h8 and a rook can swing to the g-file. Removing the g7 pawn, often with a sacrifice, opens both lines at once.',
      ],
      keys: ['Rook checks on the g-file or back rank.', 'Bishop on the long diagonal covers the flight square.', 'Usually follows the removal of the g7 pawn.'],
      tip: 'A rook lift (Re3–g3) combined with a bishop on b2 is a classic attacking setup that aims for this mate.',
      mistake: 'Opening the g-file while the opponent can block it with a piece or exchange your dark-squared bishop.',
    },
    {
      title: 'Le mat de Pillsbury',
      hook: 'Tour sur la colonne g, fou sur la grande diagonale : le roi roqué est pris entre deux feux.',
      body: [
        "Dans le mat de Pillsbury, une tour donne échec sur la colonne g (ou la dernière rangée) contre un roi en h8 ou g8, tandis qu'un fou sur la grande diagonale (a1–h8) enlève la case de fuite. Il apparaît surtout après que le pion g7 a été sacrifié ou échangé.",
        "Surveille-le quand ton fou vise déjà g7 ou h8 et qu'une tour peut basculer sur la colonne g. Éliminer le pion g7, souvent par un sacrifice, ouvre les deux lignes à la fois.",
      ],
      keys: ['La tour fait échec sur la colonne g ou la dernière rangée.', 'Le fou de la grande diagonale couvre la case de fuite.', 'Suit en général la disparition du pion g7.'],
      tip: 'Un lift de tour (Te3–g3) combiné avec un fou en b2 est un dispositif d’attaque classique qui vise ce mat.',
      mistake: "Ouvrir la colonne g alors que l'adversaire peut l'intercepter ou échanger ton fou de cases noires.",
    },
    {
      title: 'مات پیلزبری',
      hook: 'رخ روی ستون g، فیل روی قطر بلند: شاه قلعه‌رفته میان دو آتش گیر می‌افتد.',
      body: [
        'در مات پیلزبری رخ از ستون g (یا ردیف آخر) به شاهی روی h8 یا g8 کیش می‌دهد و فیلی روی قطر بلند (a1–h8) خانهٔ فرار را می‌گیرد. معمولاً پس از قربانی یا تعویض پیادهٔ g7 پیدا می‌شود.',
        'وقتی فیلت از قبل g7 یا h8 را نشانه گرفته و رخی می‌تواند به ستون g بیاید، مراقبش باش. حذف پیادهٔ g7، اغلب با قربانی، هر دو خط را هم‌زمان باز می‌کند.',
      ],
      keys: ['رخ روی ستون g یا ردیف آخر کیش می‌دهد.', 'فیل قطر بلند خانهٔ فرار را می‌پوشاند.', 'معمولاً پس از حذف پیادهٔ g7.'],
      tip: 'بالا آوردن رخ (Re3–g3) همراه با فیل b2 چیدمان حملهٔ کلاسیکی است که این مات را هدف می‌گیرد.',
      mistake: 'باز کردن ستون g وقتی حریف می‌تواند آن را سد کند یا فیل خانه‌سیاه تو را تعویض کند.',
    }
  ),

  epaulette: mate(
    '🎖️',
    'epauletteMate',
    'intermediate',
    {
      title: 'The epaulette mate',
      hook: 'The king is flanked by its own rooks like epaulettes — and they leave it no room.',
      body: [
        'In the epaulette mate the king stands between two of its own pieces (often rooks) on the same rank. A queen gives check from straight in front, two squares away, covering the diagonal escapes; the side squares are already occupied.',
        'It is most common on the back rank or after the king has been driven to the edge. Whenever both squares beside a king are blocked by its own pieces, look for a queen check from the front.',
      ],
      keys: ['Both side squares blocked by the king\'s own pieces.', 'Queen checks from two squares in front.', 'The queen also covers the diagonal flight squares.'],
      tip: 'The pattern appears often in queen endings and back-rank situations: train your eye to notice crowded kings.',
      mistake: 'Giving check from the adjacent square, where the king can simply capture the queen.',
    },
    {
      title: 'Le mat des épaulettes',
      hook: 'Le roi est encadré par ses propres tours comme des épaulettes — qui ne lui laissent aucune place.',
      body: [
        "Dans le mat des épaulettes, le roi se trouve entre deux de ses pièces (souvent des tours) sur la même rangée. Une dame donne échec juste devant lui, à deux cases, et couvre les fuites en diagonale ; les cases latérales sont déjà occupées.",
        "Il est fréquent sur la dernière rangée ou quand le roi a été chassé vers le bord. Dès que les deux cases à côté d'un roi sont bloquées par ses pièces, cherche un échec de dame de face.",
      ],
      keys: ['Les deux cases latérales bloquées par les pièces du roi.', 'La dame fait échec à deux cases devant.', 'La dame couvre aussi les fuites en diagonale.'],
      tip: 'Le motif apparaît souvent en finale de dames et sur la dernière rangée : habitue ton œil aux rois encombrés.',
      mistake: 'Donner échec depuis la case voisine, où le roi peut simplement prendre la dame.',
    },
    {
      title: 'مات سردوشی',
      hook: 'شاه مثل سردوشی میان رخ‌های خودش است — و آنها جایی برایش نمی‌گذارند.',
      body: [
        'در مات سردوشی شاه میان دو مهرهٔ خودش (اغلب دو رخ) در یک ردیف ایستاده است. وزیر از روبه‌رو و با فاصلهٔ دو خانه کیش می‌دهد و فرارهای قطری را می‌پوشاند؛ خانه‌های کناری از قبل پر شده‌اند.',
        'بیشتر در ردیف آخر یا پس از رانده شدن شاه به لبه دیده می‌شود. هر وقت هر دو خانهٔ کنار شاه با مهره‌های خودش بسته‌اند، دنبال کیش وزیر از روبه‌رو باش.',
      ],
      keys: ['هر دو خانهٔ کناری با مهره‌های خود شاه بسته‌اند.', 'وزیر از دو خانه جلوتر کیش می‌دهد.', 'وزیر خانه‌های فرار قطری را هم می‌پوشاند.'],
      tip: 'این الگو در آخر بازی وزیر و وضعیت‌های ردیف آخر زیاد پیش می‌آید: چشمت را به دیدن شاه‌های محاصره‌شده عادت بده.',
      mistake: 'کیش دادن از خانهٔ کناری، جایی که شاه به‌سادگی وزیر را می‌گیرد.',
    }
  ),

  blindswine: mate(
    '🐷',
    'blindSwineMate',
    'advanced',
    {
      title: 'Two rooks on the seventh',
      hook: 'The "blind pigs": doubled rooks on the seventh rank devour everything and mate.',
      body: [
        'Two rooks on the seventh rank (the "pigs") attack every pawn there and trap the king on the back rank. Together they can deliver mate on the seventh or eighth rank, often in the corner with one rook protecting the other.',
        'Getting both rooks to the seventh is a strategic goal in many middlegames and endgames. Once they arrive, look for checks on g7/h7 or the back rank that force the king into the corner.',
      ],
      keys: ['Double your rooks on the seventh rank.', 'They protect each other and sweep the rank.', 'Mate comes on g7/h7 or the back rank.'],
      tip: 'If one rook is already on the seventh, bringing the second one there is often stronger than winning a pawn.',
      mistake: 'Taking pawns one by one while the opponent\'s king escapes up the board.',
    },
    {
      title: 'Deux tours en septième',
      hook: 'Les « cochons aveugles » : deux tours doublées en septième rangée dévorent tout et matent.',
      body: [
        "Deux tours en septième rangée (les « cochons ») attaquent tous les pions de cette rangée et enferment le roi sur sa dernière rangée. Ensemble, elles peuvent mater en septième ou huitième rangée, souvent dans le coin avec une tour qui protège l'autre.",
        "Amener les deux tours en septième est un objectif stratégique de nombreux milieux de partie et finales. Une fois arrivées, cherche les échecs en g7/h7 ou sur la dernière rangée qui forcent le roi dans le coin.",
      ],
      keys: ['Double tes tours en septième rangée.', 'Elles se protègent et balaient la rangée.', 'Le mat arrive en g7/h7 ou sur la dernière rangée.'],
      tip: "Si une tour est déjà en septième, y amener la seconde est souvent plus fort que gagner un pion.",
      mistake: "Prendre les pions un par un pendant que le roi adverse s'échappe.",
    },
    {
      title: 'دو رخ در ردیف هفتم',
      hook: '«خوک‌های کور»: دو رخ در ردیف هفتم همه‌چیز را می‌بلعند و مات می‌کنند.',
      body: [
        'دو رخ در ردیف هفتم (به «خوک‌ها» مشهورند) به همهٔ پیاده‌های آن ردیف حمله می‌کنند و شاه را در ردیف آخر زندانی می‌کنند. با هم می‌توانند در ردیف هفتم یا هشتم مات کنند، اغلب در گوشه و در حالی که یک رخ از دیگری دفاع می‌کند.',
        'رساندن هر دو رخ به ردیف هفتم هدف راهبردی بسیاری از وسط‌بازی‌ها و آخر بازی‌هاست. وقتی رسیدند، دنبال کیش روی g7/h7 یا ردیف آخر باش که شاه را به گوشه براند.',
      ],
      keys: ['رخ‌هایت را در ردیف هفتم دوبله کن.', 'از هم دفاع می‌کنند و ردیف را جارو می‌کنند.', 'مات روی g7/h7 یا ردیف آخر می‌آید.'],
      tip: 'اگر یک رخ از قبل در ردیف هفتم است، آوردن رخ دوم اغلب از بردن یک پیاده قوی‌تر است.',
      mistake: 'گرفتن پیاده‌ها یکی‌یکی در حالی که شاه حریف فرار می‌کند.',
    }
  ),

  morphy: mate(
    '🎩',
    'morphysMate',
    'advanced',
    {
      title: "Morphy's mate",
      hook: 'The bishop gives the mate on the long diagonal; the rook seals the file.',
      body: [
        "Morphy's mate is the mirror of Pillsbury's: the bishop delivers check along the long diagonal against a king in the corner (h8), and a rook on the g-file covers the only escape. The king's own pawn on h7 completes the cage.",
        'It often follows a rook or queen sacrifice that removes the defender of the diagonal or opens the g-file. When your bishop eyes the corner and the g-file is open, look for this finish.',
      ],
      keys: ['King in the corner, pawn on h7.', 'Bishop checks on the long diagonal.', 'Rook on the g-file covers g8/g7.'],
      tip: 'Exchange sacrifices on f6 or g7 frequently clear the diagonal for exactly this mate.',
      mistake: 'Giving the bishop check while the g-file is still closed: the king walks out via g8.',
    },
    {
      title: 'Le mat de Morphy',
      hook: 'Le fou mate sur la grande diagonale ; la tour verrouille la colonne.',
      body: [
        "Le mat de Morphy est le miroir de celui de Pillsbury : le fou donne échec sur la grande diagonale contre un roi dans le coin (h8), et une tour sur la colonne g couvre la seule fuite. Le propre pion h7 du roi complète la cage.",
        "Il suit souvent un sacrifice de tour ou de dame qui élimine le défenseur de la diagonale ou ouvre la colonne g. Quand ton fou vise le coin et que la colonne g est ouverte, cherche cette conclusion.",
      ],
      keys: ['Roi dans le coin, pion en h7.', 'Le fou fait échec sur la grande diagonale.', 'La tour sur la colonne g couvre g8/g7.'],
      tip: 'Les sacrifices de qualité en f6 ou g7 dégagent souvent la diagonale pour exactement ce mat.',
      mistake: 'Donner l’échec de fou alors que la colonne g est encore fermée : le roi sort par g8.',
    },
    {
      title: 'مات مورفی',
      hook: 'فیل روی قطر بلند مات می‌کند؛ رخ ستون را مهر و موم می‌کند.',
      body: [
        'مات مورفی آینهٔ مات پیلزبری است: فیل روی قطر بلند به شاهی در گوشه (h8) کیش می‌دهد و رخی روی ستون g تنها راه فرار را می‌پوشاند. پیادهٔ h7 خود شاه قفس را کامل می‌کند.',
        'اغلب پس از قربانی رخ یا وزیری می‌آید که مدافع قطر را حذف یا ستون g را باز می‌کند. وقتی فیلت گوشه را نشانه گرفته و ستون g باز است، دنبال این پایان باش.',
      ],
      keys: ['شاه در گوشه، پیاده روی h7.', 'فیل روی قطر بلند کیش می‌دهد.', 'رخ روی ستون g خانه‌های g8/g7 را می‌پوشاند.'],
      tip: 'قربانی کیفیت روی f6 یا g7 اغلب قطر را درست برای همین مات باز می‌کند.',
      mistake: 'کیش فیل وقتی ستون g هنوز بسته است: شاه از g8 بیرون می‌رود.',
    }
  ),
};
