// More lessons: essentials, advanced tactics, mating drills and endgames.
// Same shape as LESSONS in lessons.js (merged there).

export const MORE_LESSONS = {
  trapped: {
    icon: '🪤',
    theme: 'trappedPiece',
    level: 'beginner',
    minutes: 2,
    text: {
      en: {
        title: 'The trapped piece',
        hook: 'A piece with no safe square is already lost: you only have to attack it.',
        body: [
          'A piece is trapped when every square it can go to is attacked, or it cannot move at all. Then a simple attack wins it, even if it is defended, because it can neither escape nor be traded evenly.',
          'Typical victims: a bishop that grabbed a pawn on a2 or h7 and gets shut in by a pawn move, a knight on the rim, or a queen that went pawn-hunting deep in enemy territory. Before attacking, count its escape squares; after taking them away, the win is often a pawn move.',
        ],
        keys: ['Count the escape squares of pieces far from home.', 'Take away the squares first, then attack.', 'Pawns are the best trappers: cheap and hard to remove.'],
        tip: 'When your opponent grabs a pawn with a bishop or queen, ask: how does that piece get back? If it cannot, look for the trap.',
        mistake: 'Attacking the piece too early, when it still has a square to run to.',
      },
      fr: {
        title: 'La pièce piégée',
        hook: 'Une pièce sans case de fuite est déjà perdue : il suffit de l’attaquer.',
        body: [
          "Une pièce est piégée quand toutes les cases où elle peut aller sont attaquées, ou qu'elle ne peut plus bouger. Une simple attaque la gagne alors, même si elle est défendue, car elle ne peut ni fuir ni s'échanger à égalité.",
          "Victimes typiques : un fou qui a pris un pion en a2 ou h7 et se fait enfermer par un coup de pion, un cavalier au bord, ou une dame partie chasser les pions au fond du camp adverse. Avant d'attaquer, compte ses cases de fuite ; une fois qu'elles sont prises, le gain tient souvent à un coup de pion.",
        ],
        keys: ['Compte les cases de fuite des pièces loin de leur camp.', "Enlève d'abord les cases, attaque ensuite.", 'Les pions sont les meilleurs pièges : bon marché et difficiles à chasser.'],
        tip: "Quand l'adversaire prend un pion avec un fou ou la dame, demande-toi : comment cette pièce rentre-t-elle ? Si elle ne peut pas, cherche le piège.",
        mistake: "Attaquer la pièce trop tôt, quand elle a encore une case pour s'enfuir.",
      },
      fa: {
        title: 'مهرهٔ به دام افتاده',
        hook: 'مهره‌ای که خانهٔ امنی ندارد از دست رفته است: فقط باید به آن حمله کنی.',
        body: [
          'مهره‌ای به دام افتاده که همهٔ خانه‌هایی که می‌تواند برود زیر حمله باشند یا اصلاً نتواند حرکت کند. آن‌وقت یک حملهٔ ساده آن را می‌برد، حتی اگر دفاع شده باشد، چون نه فرار می‌کند و نه تعویض برابر دارد.',
          'قربانیان معمول: فیلی که پیادهٔ a2 یا h7 را گرفته و با یک حرکت پیاده محبوس می‌شود، اسبی در لبهٔ صفحه، یا وزیری که برای شکار پیاده به عمق اردوی حریف رفته است. پیش از حمله خانه‌های فرارش را بشمار؛ وقتی گرفته شدند، برد اغلب با یک حرکت پیاده است.',
        ],
        keys: ['خانه‌های فرار مهره‌های دور از خانه را بشمار.', 'اول خانه‌ها را بگیر، بعد حمله کن.', 'پیاده‌ها بهترین تله‌گذارند: ارزان و سخت برای دفع.'],
        tip: 'وقتی حریف با فیل یا وزیر پیاده‌ای می‌گیرد بپرس: این مهره چطور برمی‌گردد؟ اگر نمی‌تواند، دنبال تله باش.',
        mistake: 'حملهٔ زودهنگام به مهره، وقتی هنوز خانه‌ای برای فرار دارد.',
      },
    },
  },

  f2f7: {
    icon: '🗡️',
    theme: 'attackingF2F7',
    level: 'beginner',
    minutes: 2,
    text: {
      en: {
        title: 'Attacking f7 (and f2)',
        hook: 'At the start of the game, f7 is defended only by the king: the weakest square on the board.',
        body: [
          'Before castling, the pawn on f7 (f2 for White) is protected by the king alone. A bishop on c4 and a knight or queen aimed at it create threats from move three: the Scholar\'s mate, the Fried Liver and many quick wins all hit this square.',
          'The attack works best when the king is still in the centre and pieces block its defence. A sacrifice on f7 often drags the king out, after which checks and forks follow.',
        ],
        keys: ['Bishop on c4 + knight on g5 or queen on h5 = pressure on f7.', 'A sacrifice on f7 pulls the king into the open.', 'Defend by castling early or by ...e6/...d5 to block the bishop.'],
        tip: 'After a sacrifice on f7, look for a knight check on e6 or g5 that forks the king and queen.',
        mistake: 'Sacrificing on f7 when the king can simply step to g8 or e7 safely and you have no follow-up.',
      },
      fr: {
        title: 'Attaquer f7 (et f2)',
        hook: 'En début de partie, f7 n’est défendu que par le roi : la case la plus faible de l’échiquier.',
        body: [
          "Avant le roque, le pion f7 (f2 pour les Blancs) n'est protégé que par le roi. Un fou en c4 et un cavalier ou la dame braqués dessus créent des menaces dès le troisième coup : le coup du berger, le Fried Liver et beaucoup de gains rapides frappent cette case.",
          "L'attaque marche le mieux quand le roi est encore au centre et que ses pièces gênent sa défense. Un sacrifice en f7 force souvent le roi à sortir, puis viennent les échecs et les fourchettes.",
        ],
        keys: ['Fou en c4 + cavalier en g5 ou dame en h5 = pression sur f7.', 'Un sacrifice en f7 attire le roi à découvert.', 'Défense : roquer tôt, ou ...e6/...d5 pour bloquer le fou.'],
        tip: 'Après un sacrifice en f7, cherche un échec de cavalier en e6 ou g5 qui fourche le roi et la dame.',
        mistake: "Sacrifier en f7 quand le roi peut tranquillement aller en g8 ou e7 et que tu n'as pas de suite.",
      },
      fa: {
        title: 'حمله به f7 (و f2)',
        hook: 'در شروع بازی، f7 فقط با شاه دفاع می‌شود: ضعیف‌ترین خانهٔ صفحه.',
        body: [
          'پیش از قلعه، پیادهٔ f7 (برای سفید f2) فقط با شاه دفاع می‌شود. فیلی روی c4 و اسب یا وزیری که آن را نشانه گرفته از حرکت سوم تهدید می‌سازند: مات چوپان، «جگر سرخ‌کرده» و بسیاری از بردهای سریع به همین خانه ضربه می‌زنند.',
          'حمله وقتی بهتر جواب می‌دهد که شاه هنوز در مرکز است و مهره‌هایش جلوی دفاع را گرفته‌اند. قربانی روی f7 اغلب شاه را بیرون می‌کشد و بعد کیش‌ها و چنگال‌ها می‌آیند.',
        ],
        keys: ['فیل c4 + اسب g5 یا وزیر h5 = فشار روی f7.', 'قربانی روی f7 شاه را به فضای باز می‌کشد.', 'دفاع: قلعهٔ زود، یا ...e6/...d5 برای بستن فیل.'],
        tip: 'بعد از قربانی روی f7 دنبال کیش اسب روی e6 یا g5 باش که شاه و وزیر را چنگال کند.',
        mistake: 'قربانی روی f7 وقتی شاه به‌راحتی به g8 یا e7 می‌رود و تو ادامه‌ای نداری.',
      },
    },
  },

  clearance: {
    icon: '🧹',
    theme: 'clearance',
    level: 'advanced',
    minutes: 3,
    text: {
      en: {
        title: 'Clearance',
        hook: 'Sometimes your own piece is in the way: move it with tempo and the line opens.',
        body: [
          'A clearance moves a piece off a square, line or diagonal so that another piece can use it. The cleared piece usually goes with a threat — a check, a capture, a sacrifice — so the opponent has no time to react to what opens behind it.',
          'Spot it when you see a winning idea that fails only because one of your own pieces stands on the key square. Ask how that piece can leave with the strongest possible threat.',
        ],
        keys: ['Your own piece blocks the decisive square or line.', 'Clear it with check, capture or a sacrifice to keep the initiative.', 'Common: a pawn push or a knight sacrifice opening a bishop diagonal.'],
        tip: 'When you find a mate that "would work if my piece weren\'t there", you have found the clearance.',
        mistake: 'Moving the blocking piece quietly, giving the opponent a free move to close the line.',
      },
      fr: {
        title: 'Le dégagement',
        hook: 'Parfois ta propre pièce gêne : déplace-la avec gain de temps et la ligne s’ouvre.',
        body: [
          "Un dégagement retire une pièce d'une case, d'une colonne ou d'une diagonale pour qu'une autre pièce puisse l'utiliser. La pièce dégagée part en général avec une menace — échec, prise, sacrifice — pour que l'adversaire n'ait pas le temps de réagir à ce qui s'ouvre derrière.",
          "Repère-le quand une idée gagnante échoue seulement parce qu'une de tes pièces occupe la case clé. Demande-toi comment cette pièce peut partir avec la menace la plus forte.",
        ],
        keys: ['Ta propre pièce bloque la case ou la ligne décisive.', "Dégage avec échec, prise ou sacrifice pour garder l'initiative.", "Classique : une poussée de pion ou un sacrifice de cavalier qui ouvre la diagonale d'un fou."],
        tip: "Quand tu trouves un mat qui « marcherait si ma pièce n'était pas là », tu as trouvé le dégagement.",
        mistake: "Déplacer la pièce gênante tranquillement, ce qui laisse à l'adversaire un coup pour refermer la ligne.",
      },
      fa: {
        title: 'خالی کردن خط',
        hook: 'گاهی مهرهٔ خودت سر راه است: با تهدید جابه‌جایش کن تا خط باز شود.',
        body: [
          'در خالی کردن خط، مهره‌ای را از یک خانه، ستون یا قطر کنار می‌بری تا مهرهٔ دیگری از آن استفاده کند. معمولاً مهرهٔ کنار رفته با تهدید حرکت می‌کند — کیش، گرفتن، قربانی — تا حریف فرصت واکنش به آنچه پشتش باز می‌شود نداشته باشد.',
          'وقتی ایدهٔ بردی می‌بینی که فقط به خاطر یکی از مهره‌های خودت روی خانهٔ کلیدی کار نمی‌کند، به آن فکر کن. بپرس آن مهره چطور می‌تواند با قوی‌ترین تهدید کنار برود.',
        ],
        keys: ['مهرهٔ خودت خانه یا خط تعیین‌کننده را بسته است.', 'با کیش، گرفتن یا قربانی خط را باز کن تا ابتکار بماند.', 'رایج: پیش‌روی پیاده یا قربانی اسب که قطر فیل را باز می‌کند.'],
        tip: 'وقتی ماتی پیدا می‌کنی که «اگر مهرهٔ خودم آنجا نبود کار می‌کرد»، خالی کردن خط را پیدا کرده‌ای.',
        mistake: 'جابه‌جا کردن آرام مهرهٔ مزاحم و دادن یک حرکت مجانی به حریف برای بستن خط.',
      },
    },
  },

  doublecheck: {
    icon: '⚡',
    theme: 'doubleCheck',
    level: 'intermediate',
    minutes: 2,
    text: {
      en: {
        title: 'Double check',
        hook: 'Two checks at once: blocking and capturing are useless, the king must move.',
        body: [
          'A double check happens when a piece moves to give check and uncovers a second check from a piece behind it. Since no single move can block or capture two checking pieces, the only legal answer is a king move — often there is none, and it is mate.',
          'This makes double check the strongest form of discovered attack: the moving piece may land on a square where it can be taken, because the opponent never gets the time to take it.',
        ],
        keys: ['Moving piece checks + the piece behind it checks.', 'Only a king move answers it.', 'The moving piece can go anywhere, even onto a defended square.'],
        tip: 'Whenever your bishop, rook or queen is lined up with the enemy king behind one of your pieces, look for a move of that piece that also gives check.',
        mistake: 'Settling for a simple discovered check when a double check was available and forced mate.',
      },
      fr: {
        title: 'L’échec double',
        hook: 'Deux échecs à la fois : interposer ou prendre ne sert à rien, le roi doit bouger.',
        body: [
          "Un échec double se produit quand une pièce donne échec en se déplaçant et découvre un second échec d'une pièce placée derrière elle. Aucun coup ne peut interposer ou prendre deux pièces à la fois : la seule réponse légale est un coup de roi — souvent il n'y en a pas, et c'est mat.",
          "C'est la forme la plus forte de l'attaque à la découverte : la pièce qui bouge peut aller sur une case où elle est en prise, car l'adversaire n'a jamais le temps de la prendre.",
        ],
        keys: ['La pièce qui bouge fait échec + la pièce derrière aussi.', 'Seul un coup de roi y répond.', 'La pièce qui bouge peut aller partout, même sur une case défendue.'],
        tip: "Quand ton fou, ta tour ou ta dame vise le roi adverse derrière une de tes pièces, cherche un coup de cette pièce qui donne aussi échec.",
        mistake: "Se contenter d'un simple échec à la découverte alors qu'un échec double forçait le mat.",
      },
      fa: {
        title: 'کیش دوگانه',
        hook: 'دو کیش هم‌زمان: سد کردن و گرفتن بی‌فایده است، شاه باید حرکت کند.',
        body: [
          'کیش دوگانه وقتی رخ می‌دهد که مهره‌ای با حرکتش کیش بدهد و هم‌زمان کیش دومی را از مهرهٔ پشت سرش باز کند. هیچ حرکتی نمی‌تواند دو مهرهٔ کیش‌دهنده را سد کند یا بگیرد؛ تنها پاسخ قانونی حرکت شاه است — و اغلب چنین حرکتی وجود ندارد و مات است.',
          'این قوی‌ترین شکل حملهٔ باز است: مهرهٔ حرکت‌کننده می‌تواند به خانه‌ای برود که زیر حمله است، چون حریف هرگز فرصت گرفتنش را پیدا نمی‌کند.',
        ],
        keys: ['مهرهٔ حرکت‌کننده کیش می‌دهد + مهرهٔ پشتش هم.', 'فقط حرکت شاه پاسخ آن است.', 'مهرهٔ حرکت‌کننده می‌تواند هر جا برود، حتی خانهٔ دفاع‌شده.'],
        tip: 'هر وقت فیل، رخ یا وزیرت پشت یکی از مهره‌هایت روی خط شاه حریف است، دنبال حرکتی از آن مهره بگرد که خودش هم کیش بدهد.',
        mistake: 'قانع شدن به یک کیش باز ساده وقتی کیش دوگانه مات اجباری داشت.',
      },
    },
  },

  discoveredcheck: {
    icon: '🎭',
    theme: 'discoveredCheck',
    level: 'intermediate',
    minutes: 2,
    text: {
      en: {
        title: 'Discovered check',
        hook: 'The king is in check from a piece that did not move: the one that moved is free to grab anything.',
        body: [
          'In a discovered check, moving one piece unveils a check from another. The opponent must deal with the check, so the piece that moved gets a free move: it can capture the queen, attack something big, or return to safety next turn.',
          'The "windmill" is its famous form: a rook and bishop alternate discovered checks, and each time the rook collects another piece.',
        ],
        keys: ['Line up a long-range piece with the enemy king behind one of your own.', 'The uncovering piece should capture or attack the biggest target.', 'Repeated discovered checks can sweep the board (windmill).'],
        tip: 'Rank the possible moves of the uncovering piece by what they win; usually the best is a capture of the queen or a rook.',
        mistake: 'Uncovering the check with a quiet move and wasting the free tempo.',
      },
      fr: {
        title: 'L’échec à la découverte',
        hook: 'Le roi est en échec par une pièce qui n’a pas bougé : celle qui a bougé peut tout prendre.',
        body: [
          "Dans un échec à la découverte, le déplacement d'une pièce démasque un échec d'une autre. L'adversaire doit parer l'échec : la pièce qui a bougé gagne un coup gratuit. Elle peut prendre la dame, attaquer une grosse pièce ou se remettre à l'abri au coup suivant.",
          'Le « moulin » en est la forme célèbre : une tour et un fou alternent les échecs à la découverte, et la tour ramasse une pièce à chaque fois.',
        ],
        keys: ['Aligne une pièce à longue portée avec le roi adverse derrière une des tiennes.', 'La pièce qui démasque doit prendre ou attaquer la plus grosse cible.', 'Des échecs à la découverte répétés peuvent tout raser (le moulin).'],
        tip: 'Classe les coups possibles de la pièce qui démasque selon ce qu’ils gagnent ; le meilleur est souvent la prise de la dame ou d’une tour.',
        mistake: "Démasquer l'échec avec un coup tranquille et gaspiller le temps gratuit.",
      },
      fa: {
        title: 'کیش باز',
        hook: 'شاه با مهره‌ای کیش است که حرکت نکرده: مهرهٔ حرکت‌کرده آزاد است هر چیزی را بگیرد.',
        body: [
          'در کیش باز، حرکت یک مهره کیش مهرهٔ دیگری را آشکار می‌کند. حریف باید به کیش جواب بدهد، پس مهرهٔ حرکت‌کرده یک حرکت مجانی می‌گیرد: می‌تواند وزیر را بگیرد، به مهرهٔ بزرگی حمله کند یا در نوبت بعد به جای امن برگردد.',
          '«آسیاب بادی» شکل مشهور آن است: رخ و فیل به نوبت کیش باز می‌دهند و رخ هر بار مهرهٔ دیگری را جمع می‌کند.',
        ],
        keys: ['یک مهرهٔ دوربرد را پشت مهرهٔ خودت روی خط شاه حریف بچین.', 'مهرهٔ بازکننده باید بزرگ‌ترین هدف را بگیرد یا به آن حمله کند.', 'کیش‌های باز پیاپی می‌توانند صفحه را جارو کنند (آسیاب بادی).'],
        tip: 'حرکت‌های ممکن مهرهٔ بازکننده را بر اساس آنچه می‌برند مرتب کن؛ بهترین معمولاً گرفتن وزیر یا رخ است.',
        mistake: 'باز کردن کیش با یک حرکت آرام و هدر دادن زمان مجانی.',
      },
    },
  },

  quietmove: {
    icon: '🤫',
    theme: 'quietMove',
    level: 'advanced',
    minutes: 3,
    text: {
      en: {
        title: 'The quiet move',
        hook: 'No check, no capture — and yet it wins, because the threat cannot be met.',
        body: [
          'A quiet move neither checks nor captures, but creates a threat the opponent cannot parry: a mating net, a double threat, or a zugzwang. Strong players find these because they look for threats, not just forcing moves.',
          'They often come at the end of a combination: after the checks run out, one calm move — a king step, a rook lift, a pawn push — tightens the net. Ask what you would play if it were your move again.',
        ],
        keys: ['Look for threats, not just checks and captures.', 'Typical: cutting off the king, adding an attacker, taking a flight square.', 'Check that the opponent has no forcing reply (checks) first.'],
        tip: 'If all your forcing moves fail, imagine you could pass: what would you threaten? Then find the quiet move that sets it up.',
        mistake: 'Giving a check that drives the king to safety instead of a quiet move that keeps it trapped.',
      },
      fr: {
        title: 'Le coup tranquille',
        hook: 'Ni échec ni prise — et pourtant il gagne, car la menace est imparable.',
        body: [
          "Un coup tranquille ne donne pas échec et ne prend rien, mais crée une menace que l'adversaire ne peut parer : un filet de mat, une double menace ou un zugzwang. Les bons joueurs les trouvent parce qu'ils cherchent des menaces, pas seulement des coups forcés.",
          "Ils arrivent souvent à la fin d'une combinaison : quand les échecs sont épuisés, un coup calme — un pas de roi, un lift de tour, une poussée de pion — resserre le filet. Demande-toi ce que tu jouerais si c'était encore ton tour.",
        ],
        keys: ['Cherche des menaces, pas seulement des échecs et des prises.', 'Typique : couper le roi, ajouter un attaquant, prendre une case de fuite.', "Vérifie d'abord que l'adversaire n'a pas de réponse forcée (échecs)."],
        tip: 'Si tous tes coups forcés échouent, imagine que tu peux passer : que menacerais-tu ? Trouve ensuite le coup tranquille qui le prépare.',
        mistake: "Donner un échec qui met le roi à l'abri au lieu d'un coup tranquille qui le garde prisonnier.",
      },
      fa: {
        title: 'حرکت آرام',
        hook: 'نه کیش، نه گرفتن — و باز هم می‌برد، چون تهدیدش دفع‌شدنی نیست.',
        body: [
          'حرکت آرام نه کیش می‌دهد و نه چیزی می‌گیرد، اما تهدیدی می‌سازد که حریف نمی‌تواند دفع کند: تور مات، تهدید دوگانه یا زوگزوانگ. بازیکنان قوی آن را پیدا می‌کنند چون دنبال تهدیدند، نه فقط حرکت‌های اجباری.',
          'اغلب در پایان یک ترکیب می‌آید: وقتی کیش‌ها تمام می‌شوند، یک حرکت آرام — قدمی از شاه، بالا آمدن رخ، پیش‌روی پیاده — تور را تنگ می‌کند. بپرس اگر دوباره نوبت تو بود چه بازی می‌کردی.',
        ],
        keys: ['دنبال تهدید باش، نه فقط کیش و گرفتن.', 'رایج: بریدن راه شاه، افزودن مهاجم، گرفتن خانهٔ فرار.', 'اول مطمئن شو حریف پاسخ اجباری (کیش) ندارد.'],
        tip: 'اگر همهٔ حرکت‌های اجباری‌ات شکست خوردند، فرض کن می‌توانی نوبت را رد کنی: چه تهدید می‌کردی؟ بعد حرکت آرامی که آن را آماده می‌کند پیدا کن.',
        mistake: 'دادن کیشی که شاه را به جای امن می‌فرستد به جای حرکت آرامی که آن را در دام نگه می‌دارد.',
      },
    },
  },

  defensive: {
    icon: '🛡️',
    theme: 'defensiveMove',
    level: 'advanced',
    minutes: 3,
    text: {
      en: {
        title: 'Finding the defence',
        hook: 'Half of chess is stopping the other side’s idea — with the only move that holds.',
        body: [
          'In these positions your opponent threatens something serious and only one move keeps the balance. Start by naming the threat precisely: what does the last move attack, and what would they play if it were their turn again?',
          'Then list the defences: move the target, defend it, block the line, or — best of all — counter with a stronger threat of your own, such as a check that gains time. Check each candidate against the opponent\'s most forcing reply.',
        ],
        keys: ['Name the threat before looking for moves.', 'Defend, block, move away — or counter-attack with tempo.', 'Prefer defences that also improve your position.'],
        tip: 'A counter-threat that is bigger than theirs is often the only defence. Look at checks and attacks on their queen first.',
        mistake: 'Panicking and grabbing material instead of meeting the threat, or defending passively when a counterattack existed.',
      },
      fr: {
        title: 'Trouver la défense',
        hook: 'La moitié des échecs consiste à arrêter l’idée adverse — avec le seul coup qui tient.',
        body: [
          "Dans ces positions, l'adversaire menace quelque chose de sérieux et un seul coup garde l'équilibre. Commence par nommer précisément la menace : qu'attaque son dernier coup, et que jouerait-il si c'était encore son tour ?",
          "Puis liste les défenses : déplacer la cible, la défendre, intercepter la ligne ou — le mieux — contrer par une menace plus forte, comme un échec qui gagne du temps. Vérifie chaque candidat contre la réponse la plus forcée de l'adversaire.",
        ],
        keys: ['Nomme la menace avant de chercher des coups.', 'Défendre, intercepter, s’écarter — ou contre-attaquer avec gain de temps.', 'Préfère les défenses qui améliorent aussi ta position.'],
        tip: 'Une contre-menace plus grosse que la sienne est souvent la seule défense. Regarde d’abord les échecs et les attaques sur sa dame.',
        mistake: "Paniquer et prendre du matériel au lieu de parer la menace, ou se défendre passivement alors qu'une contre-attaque existait.",
      },
      fa: {
        title: 'پیدا کردن دفاع',
        hook: 'نیمی از شطرنج متوقف کردن ایدهٔ طرف مقابل است — با تنها حرکتی که نگه می‌دارد.',
        body: [
          'در این وضعیت‌ها حریف تهدید جدی دارد و فقط یک حرکت تعادل را حفظ می‌کند. اول تهدید را دقیق نام ببر: حرکت آخرش به چه حمله می‌کند و اگر دوباره نوبتش بود چه می‌کرد؟',
          'بعد دفاع‌ها را فهرست کن: هدف را جابه‌جا کن، از آن دفاع کن، خط را سد کن یا — بهتر از همه — با تهدیدی قوی‌تر پاسخ بده، مثل کیشی که زمان می‌خرد. هر گزینه را در برابر اجباری‌ترین پاسخ حریف بسنج.',
        ],
        keys: ['پیش از گشتن دنبال حرکت، تهدید را نام ببر.', 'دفاع، سد کردن، کنار رفتن — یا ضدحمله با زمان.', 'دفاع‌هایی را ترجیح بده که وضعیتت را هم بهتر می‌کنند.'],
        tip: 'ضدتهدیدی بزرگ‌تر از تهدید او اغلب تنها دفاع است. اول کیش‌ها و حمله به وزیرش را ببین.',
        mistake: 'وحشت کردن و گرفتن مهره به جای دفع تهدید، یا دفاع منفعل وقتی ضدحمله وجود داشت.',
      },
    },
  },

  sacrifice: {
    icon: '🔥',
    theme: 'sacrifice',
    level: 'advanced',
    minutes: 3,
    text: {
      en: {
        title: 'The sacrifice',
        hook: 'Give material on purpose, and take back more — or the king.',
        body: [
          'A sacrifice gives up material to gain something bigger: a mating attack, a decisive fork, a promoted pawn, or a lasting initiative. A sound sacrifice is calculated: you see the forced line that wins the material back with interest.',
          'Good sacrifices usually remove a key defender, drag the king into the open, or open lines toward it. Before you sacrifice, check what the opponent can do if they simply decline it.',
        ],
        keys: ['Count what you get back, not what you give.', 'Typical targets: pawns shielding the king, defenders of key squares.', 'Forcing moves after the sacrifice keep the opponent busy.'],
        tip: 'Calculate the sacrifice to the end of the checks and captures; if the result is clearly good, play it without fear.',
        mistake: 'Sacrificing "on general grounds" when the opponent can return the material and survive.',
      },
      fr: {
        title: 'Le sacrifice',
        hook: 'Donne du matériel exprès, et reprends plus — ou le roi.',
        body: [
          "Un sacrifice cède du matériel pour obtenir davantage : une attaque de mat, une fourchette décisive, un pion qui va à dame ou une initiative durable. Un sacrifice correct est calculé : tu vois la suite forcée qui récupère le matériel avec intérêts.",
          "Les bons sacrifices éliminent un défenseur clé, attirent le roi à découvert ou ouvrent des lignes vers lui. Avant de sacrifier, vérifie ce que l'adversaire peut faire s'il refuse simplement le cadeau.",
        ],
        keys: ['Compte ce que tu récupères, pas ce que tu donnes.', 'Cibles typiques : les pions devant le roi, les défenseurs de cases clés.', "Des coups forcés après le sacrifice occupent l'adversaire."],
        tip: "Calcule le sacrifice jusqu'au bout des échecs et des prises ; si le résultat est clairement bon, joue-le sans crainte.",
        mistake: "Sacrifier « sur principe » alors que l'adversaire peut rendre le matériel et survivre.",
      },
      fa: {
        title: 'قربانی',
        hook: 'عمداً مهره بده و بیشتر پس بگیر — یا شاه را.',
        body: [
          'قربانی یعنی دادن مهره برای چیزی بزرگ‌تر: حملهٔ مات، چنگال تعیین‌کننده، پیاده‌ای که وزیر می‌شود یا ابتکار ماندگار. قربانی درست محاسبه شده است: رشتهٔ اجباری‌ای را می‌بینی که مهره را با سود پس می‌گیرد.',
          'قربانی‌های خوب معمولاً مدافع کلیدی را حذف می‌کنند، شاه را به فضای باز می‌کشند یا خط‌هایی به سمتش باز می‌کنند. پیش از قربانی ببین اگر حریف آن را نپذیرد چه می‌کند.',
        ],
        keys: ['آنچه پس می‌گیری را بشمار، نه آنچه می‌دهی.', 'هدف‌های رایج: پیاده‌های جلوی شاه، مدافعان خانه‌های کلیدی.', 'حرکت‌های اجباری بعد از قربانی حریف را مشغول نگه می‌دارند.'],
        tip: 'قربانی را تا پایان کیش‌ها و گرفتن‌ها محاسبه کن؛ اگر نتیجه آشکارا خوب است، بی‌ترس بازی‌اش کن.',
        mistake: 'قربانی «بر اساس اصول کلی» وقتی حریف می‌تواند مهره را پس بدهد و جان سالم به در ببرد.',
      },
    },
  },

  kingattack: {
    icon: '🏹',
    theme: 'kingsideAttack',
    level: 'advanced',
    minutes: 3,
    text: {
      en: {
        title: 'Attacking the castled king',
        hook: 'More attackers than defenders near the king: that is when combinations appear.',
        body: [
          'An attack on the castled king succeeds when you bring more pieces to that side than your opponent can defend with. Pawn storms, rook lifts and sacrifices on h7, g7 or the pawn shield break the cover, and then mate threats follow.',
          'Count attackers against defenders around the king. When you have the majority, look for forcing moves that open lines: a sacrifice on h6/h7, a pawn break on g5/f5, or a queen arriving with check.',
        ],
        keys: ['Bring pieces first, open lines second.', 'Classic breaks: Bxh7+, Nxg7/Nf5, pawn storms with g4–g5.', 'Remove or deflect the knight on f6: it is the king\'s best defender.'],
        tip: 'The "Greek gift" (Bxh7+, Ng5+, Qh5) works when your knight can reach g5 and nothing defends h7 except the king.',
        mistake: 'Starting the attack with two pieces against four defenders — it bounces off and leaves your own king weak.',
      },
      fr: {
        title: 'Attaquer le roi roqué',
        hook: 'Plus d’attaquants que de défenseurs près du roi : c’est là que naissent les combinaisons.',
        body: [
          "Une attaque contre le roi roqué réussit quand tu amènes plus de pièces de ce côté que l'adversaire ne peut en mettre en défense. Avalanches de pions, lifts de tour et sacrifices en h7, g7 ou sur le bouclier de pions brisent la couverture, puis viennent les menaces de mat.",
          "Compte attaquants et défenseurs autour du roi. Quand tu as la majorité, cherche les coups forcés qui ouvrent des lignes : un sacrifice en h6/h7, une rupture g5/f5, ou la dame qui arrive avec échec.",
        ],
        keys: ["D'abord amener les pièces, ensuite ouvrir les lignes.", 'Ruptures classiques : Fxh7+, Cxg7/Cf5, avalanche g4–g5.', 'Élimine ou dévie le cavalier f6 : c’est le meilleur défenseur du roi.'],
        tip: "Le « cadeau grec » (Fxh7+, Cg5+, Dh5) fonctionne quand ton cavalier peut aller en g5 et que seul le roi défend h7.",
        mistake: 'Lancer l’attaque avec deux pièces contre quatre défenseurs — elle rebondit et affaiblit ton propre roi.',
      },
      fa: {
        title: 'حمله به شاه قلعه‌رفته',
        hook: 'مهاجم بیشتر از مدافع نزدیک شاه: همین‌جاست که ترکیب‌ها پیدا می‌شوند.',
        body: [
          'حمله به شاه قلعه‌رفته وقتی موفق است که بیشتر از آنچه حریف می‌تواند دفاع کند مهره به آن جناح بیاوری. هجوم پیاده‌ها، بالا آمدن رخ و قربانی روی h7، g7 یا سپر پیاده پوشش را می‌شکنند و بعد تهدیدهای مات می‌آیند.',
          'مهاجمان و مدافعان اطراف شاه را بشمار. وقتی اکثریت با توست، دنبال حرکت‌های اجباری بگرد که خط باز می‌کنند: قربانی روی h6/h7، شکست پیاده با g5/f5 یا رسیدن وزیر با کیش.',
        ],
        keys: ['اول مهره‌ها را بیاور، بعد خط باز کن.', 'شکست‌های کلاسیک: Bxh7+، Nxg7/Nf5، هجوم g4–g5.', 'اسب f6 را حذف یا منحرف کن: بهترین مدافع شاه است.'],
        tip: '«هدیهٔ یونانی» (Bxh7+، Ng5+، Qh5) وقتی کار می‌کند که اسبت به g5 برسد و جز شاه چیزی از h7 دفاع نکند.',
        mistake: 'شروع حمله با دو مهره در برابر چهار مدافع — حمله پس زده می‌شود و شاه خودت ضعیف می‌ماند.',
      },
    },
  },

  advancedpawn: {
    icon: '🚀',
    theme: 'advancedPawn',
    level: 'intermediate',
    minutes: 2,
    text: {
      en: {
        title: 'The dangerous advanced pawn',
        hook: 'A pawn on the sixth or seventh rank is worth far more than one point.',
        body: [
          'A pawn close to promotion ties the opponent\'s pieces to its queening square. Tactics often revolve around it: deflect the blocker, sacrifice a piece to clear the way, or use the threat of promotion to win time for another blow.',
          'Defending against it is just as important: blockade it with a piece (ideally a knight), attack it from behind with a rook, and never let it advance with check.',
        ],
        keys: ['The promotion square is a target: remove whatever guards it.', 'A piece sacrifice is often worth a new queen.', 'Rooks belong behind passed pawns — yours and theirs.'],
        tip: 'When a pawn reaches the seventh rank, look for a check or a capture that deflects the last piece guarding the queening square.',
        mistake: 'Forgetting under-promotion: sometimes a knight, not a queen, wins with check.',
      },
      fr: {
        title: 'Le pion avancé dangereux',
        hook: 'Un pion en sixième ou septième rangée vaut bien plus qu’un point.',
        body: [
          "Un pion proche de la promotion attache les pièces adverses à sa case de promotion. Les tactiques tournent souvent autour de lui : dévier le bloqueur, sacrifier une pièce pour libérer le passage, ou utiliser la menace de promotion pour gagner un temps pour un autre coup.",
          "S'en défendre est tout aussi important : le bloquer avec une pièce (idéalement un cavalier), l'attaquer par derrière avec une tour, et ne jamais le laisser avancer avec échec.",
        ],
        keys: ['La case de promotion est une cible : élimine ce qui la garde.', 'Un sacrifice de pièce vaut souvent une nouvelle dame.', 'Les tours se placent derrière les pions passés — les tiens et les siens.'],
        tip: 'Quand un pion atteint la septième rangée, cherche un échec ou une prise qui dévie la dernière pièce gardant la case de promotion.',
        mistake: 'Oublier la sous-promotion : parfois un cavalier, pas une dame, gagne avec échec.',
      },
      fa: {
        title: 'پیادهٔ پیشرفتهٔ خطرناک',
        hook: 'پیاده‌ای در ردیف ششم یا هفتم خیلی بیشتر از یک امتیاز ارزش دارد.',
        body: [
          'پیاده‌ای نزدیک به ارتقا مهره‌های حریف را به خانهٔ ارتقایش بند می‌کند. تاکتیک‌ها اغلب حول آن می‌چرخند: منحرف کردن مهرهٔ سدکننده، قربانی مهره برای باز کردن راه، یا استفاده از تهدید ارتقا برای خریدن زمان برای ضربه‌ای دیگر.',
          'دفاع در برابرش هم همان‌قدر مهم است: با یک مهره (ترجیحاً اسب) سدش کن، با رخ از پشت به آن حمله کن و هرگز نگذار با کیش جلو برود.',
        ],
        keys: ['خانهٔ ارتقا هدف است: نگهبانش را حذف کن.', 'قربانی یک مهره اغلب به یک وزیر تازه می‌ارزد.', 'جای رخ پشت پیادهٔ رونده است — چه مال تو، چه مال حریف.'],
        tip: 'وقتی پیاده به ردیف هفتم می‌رسد، دنبال کیش یا گرفتنی بگرد که آخرین نگهبان خانهٔ ارتقا را منحرف کند.',
        mistake: 'فراموش کردن ارتقای کم‌ارزش: گاهی اسب، نه وزیر، با کیش می‌برد.',
      },
    },
  },

  mate1: {
    icon: '1️⃣',
    theme: 'mateIn1',
    level: 'beginner',
    minutes: 1,
    text: {
      en: {
        title: 'Mate in one',
        hook: 'Train your eye: every check, every time, before anything else.',
        body: [
          'Mate-in-one positions build the most important habit in chess: look at every check first. Most missed wins at club level are simple mates nobody looked for.',
          'For each check, ask three questions: can the king move to a safe square, can the check be blocked, can the checking piece be captured? If the answer is no three times, it is mate.',
        ],
        keys: ['List every check, even the "impossible" ones.', 'King escape, block, capture: rule out all three.', 'Look at the king\'s flight squares first: what already covers them?'],
        tip: 'Do these fast and often; speed comes from pattern recognition, not calculation.',
        mistake: 'Playing the first check you see without checking whether the king escapes.',
      },
      fr: {
        title: 'Mat en un',
        hook: 'Entraîne ton œil : chaque échec, à chaque fois, avant tout le reste.',
        body: [
          "Les mats en un construisent l'habitude la plus importante aux échecs : regarder d'abord tous les échecs. La plupart des gains manqués en club sont des mats simples que personne n'a cherchés.",
          "Pour chaque échec, pose trois questions : le roi peut-il fuir sur une case sûre, l'échec peut-il être intercepté, la pièce qui donne échec peut-elle être prise ? Si la réponse est trois fois non, c'est mat.",
        ],
        keys: ['Liste tous les échecs, même les « impossibles ».', 'Fuite, interposition, prise : exclus les trois.', 'Regarde d’abord les cases de fuite du roi : qu’est-ce qui les couvre déjà ?'],
        tip: "Fais-les vite et souvent : la vitesse vient de la reconnaissance des motifs, pas du calcul.",
        mistake: "Jouer le premier échec venu sans vérifier si le roi s'échappe.",
      },
      fa: {
        title: 'مات در یک حرکت',
        hook: 'چشمت را تمرین بده: همهٔ کیش‌ها، هر بار، پیش از هر چیز.',
        body: [
          'وضعیت‌های مات در یک حرکت مهم‌ترین عادت شطرنج را می‌سازند: اول همهٔ کیش‌ها را ببین. بیشتر بردهای از دست‌رفته در سطح باشگاهی مات‌های ساده‌ای‌اند که کسی دنبالشان نگشت.',
          'برای هر کیش سه سؤال بپرس: آیا شاه به خانهٔ امنی می‌رود، آیا کیش سدشدنی است، آیا مهرهٔ کیش‌دهنده گرفته می‌شود؟ اگر هر سه پاسخ منفی است، مات است.',
        ],
        keys: ['همهٔ کیش‌ها را فهرست کن، حتی «غیرممکن»‌ها را.', 'فرار، سد، گرفتن: هر سه را رد کن.', 'اول خانه‌های فرار شاه را ببین: چه چیزی آنها را پوشش می‌دهد؟'],
        tip: 'سریع و زیاد حلشان کن؛ سرعت از الگوشناسی می‌آید، نه از محاسبه.',
        mistake: 'بازی کردن اولین کیشی که می‌بینی بدون بررسی فرار شاه.',
      },
    },
  },

  mate2: {
    icon: '2️⃣',
    theme: 'mateIn2',
    level: 'intermediate',
    minutes: 2,
    text: {
      en: {
        title: 'Mate in two',
        hook: 'The first move forces, the second finishes: learn to see one step ahead.',
        body: [
          'In a mate in two, your first move leaves the opponent only bad options. Often it is a check or a sacrifice that removes a defender or pulls the king onto a fatal square; sometimes it is a quiet move that takes the last flight square.',
          'Work backwards: find the mating pattern you would like to deliver, then ask what stops it right now — a defender, a blocking piece, an escape square — and find the forcing move that removes that obstacle.',
        ],
        keys: ['Start from the final picture, then find the first move.', 'Sacrifices that force the king or a defender are typical.', 'Check every reply to your first move, not just the obvious one.'],
        tip: 'If your first move is a quiet one, make sure the opponent has no check: one spite check can ruin the mate.',
        mistake: 'Checking for one reply only and missing the defence that refutes the idea.',
      },
      fr: {
        title: 'Mat en deux',
        hook: 'Le premier coup force, le second achève : apprends à voir un coup plus loin.',
        body: [
          "Dans un mat en deux, ton premier coup ne laisse à l'adversaire que de mauvaises options. C'est souvent un échec ou un sacrifice qui élimine un défenseur ou attire le roi sur une case fatale ; parfois un coup tranquille qui prend la dernière case de fuite.",
          "Travaille à rebours : trouve le motif de mat que tu voudrais donner, puis demande-toi ce qui l'empêche maintenant — un défenseur, une pièce qui bloque, une case de fuite — et trouve le coup forcé qui supprime cet obstacle.",
        ],
        keys: ["Pars de l'image finale, puis trouve le premier coup.", 'Les sacrifices qui forcent le roi ou un défenseur sont typiques.', 'Vérifie chaque réponse à ton premier coup, pas seulement la plus évidente.'],
        tip: "Si ton premier coup est tranquille, assure-toi que l'adversaire n'a pas d'échec : un échec de dépit peut ruiner le mat.",
        mistake: "Ne vérifier qu'une réponse et manquer la défense qui réfute l'idée.",
      },
      fa: {
        title: 'مات در دو حرکت',
        hook: 'حرکت اول اجبار می‌کند، دومی تمام می‌کند: یاد بگیر یک قدم جلوتر را ببینی.',
        body: [
          'در مات دوحرکتی، حرکت اولت فقط گزینه‌های بد برای حریف باقی می‌گذارد. اغلب کیش یا قربانی‌ای است که مدافعی را حذف می‌کند یا شاه را به خانه‌ای مرگبار می‌کشد؛ گاهی حرکتی آرام است که آخرین خانهٔ فرار را می‌گیرد.',
          'از آخر به اول کار کن: الگوی ماتی را که می‌خواهی بزنی پیدا کن، بعد بپرس الان چه چیزی جلویش را گرفته — مدافع، مهرهٔ سدکننده، خانهٔ فرار — و حرکت اجباری‌ای را که آن مانع را برمی‌دارد پیدا کن.',
        ],
        keys: ['از تصویر نهایی شروع کن، بعد حرکت اول را پیدا کن.', 'قربانی‌هایی که شاه یا مدافع را مجبور می‌کنند رایج‌اند.', 'همهٔ پاسخ‌ها به حرکت اولت را بررسی کن، نه فقط پاسخ بدیهی را.'],
        tip: 'اگر حرکت اولت آرام است، مطمئن شو حریف کیشی ندارد: یک کیش از سر لج می‌تواند مات را خراب کند.',
        mistake: 'بررسی فقط یک پاسخ و ندیدن دفاعی که ایده را رد می‌کند.',
      },
    },
  },

  zugzwang: {
    icon: '⏳',
    theme: 'zugzwang',
    level: 'advanced',
    minutes: 3,
    text: {
      en: {
        title: 'Zugzwang',
        hook: 'Every move makes things worse — and the opponent has to move.',
        body: [
          'Zugzwang is a position where the side to move would rather pass: any move weakens their position, loses material or allows mate. It is most common in endgames, where few pieces remain and every tempo matters.',
          'To create it, keep your own position solid and use spare moves — a waiting king or pawn move — so that the opponent runs out of useful moves first. Opposition in king and pawn endings is the purest example.',
        ],
        keys: ['Ask: what if my opponent had to pass here?', 'Spare tempi (pawn moves held in reserve) decide zugzwang battles.', 'Triangulation with the king can hand the move to the opponent.'],
        tip: 'Do not rush pawn moves in the endgame: an unmoved pawn is a spare tempo you may need later.',
        mistake: 'Making a committal move when a waiting move would have put the opponent in zugzwang.',
      },
      fr: {
        title: 'Le zugzwang',
        hook: 'Chaque coup aggrave les choses — et l’adversaire doit jouer.',
        body: [
          "Le zugzwang est une position où le camp au trait préférerait passer : tout coup affaiblit sa position, perd du matériel ou permet le mat. Il est surtout fréquent en finale, quand il reste peu de pièces et que chaque temps compte.",
          "Pour le créer, garde ta position solide et utilise des coups d'attente — un coup de roi ou de pion — pour que l'adversaire soit à court de coups utiles le premier. L'opposition dans les finales de rois et pions en est l'exemple le plus pur.",
        ],
        keys: ['Demande-toi : et si mon adversaire devait passer ici ?', 'Les temps de réserve (coups de pion gardés) décident les batailles de zugzwang.', 'La triangulation du roi peut donner le trait à l’adversaire.'],
        tip: "Ne te précipite pas sur les coups de pion en finale : un pion non joué est un temps de réserve dont tu pourrais avoir besoin.",
        mistake: "Jouer un coup engageant alors qu'un coup d'attente aurait mis l'adversaire en zugzwang.",
      },
      fa: {
        title: 'زوگزوانگ',
        hook: 'هر حرکتی اوضاع را بدتر می‌کند — و حریف مجبور است حرکت کند.',
        body: [
          'زوگزوانگ وضعیتی است که طرفِ صاحب نوبت ترجیح می‌دهد نوبتش را رد کند: هر حرکتی وضعیتش را ضعیف می‌کند، مهره از دست می‌دهد یا راه مات را باز می‌کند. بیشتر در آخر بازی پیش می‌آید، جایی که مهره‌ها کم‌اند و هر حرکت مهم است.',
          'برای ساختنش وضعیت خودت را محکم نگه دار و از حرکت‌های انتظاری — حرکتی از شاه یا پیاده — استفاده کن تا حریف زودتر حرکت مفیدش تمام شود. اپوزیسیون در آخر بازی شاه و پیاده خالص‌ترین نمونه است.',
        ],
        keys: ['بپرس: اگر حریف اینجا مجبور به رد نوبت بود چه؟', 'حرکت‌های ذخیره (پیاده‌های حرکت‌نکرده) نبردهای زوگزوانگ را تعیین می‌کنند.', 'مثلث‌سازی با شاه می‌تواند نوبت را به حریف بدهد.'],
        tip: 'در آخر بازی برای حرکت پیاده عجله نکن: پیادهٔ حرکت‌نکرده یک حرکت ذخیره است که شاید بعداً لازمش داشته باشی.',
        mistake: 'انجام حرکتی متعهدکننده وقتی یک حرکت انتظاری حریف را در زوگزوانگ می‌گذاشت.',
      },
    },
  },

  minorendgame: {
    icon: '♗',
    theme: 'bishopEndgame',
    level: 'intermediate',
    minutes: 3,
    text: {
      en: {
        title: 'Bishop and knight endgames',
        hook: 'Minor-piece endings are won by the active king and the better piece.',
        body: [
          'Bishops love open boards with pawns on both wings; knights love closed positions and outposts close to the action. A bishop can stop a passed pawn from afar, while a knight must get close — the most common tactical theme in these endings.',
          'Put your pawns on the opposite colour to your bishop so it can defend them and attack theirs. Activate the king early, and look for pawn breakthroughs and knight forks on the king and pawn.',
        ],
        keys: ['Activate the king first.', 'Bishop: pawns on the opposite colour. Knight: get close to the pawns.', 'Opposite-coloured bishops are drawish; same-coloured are about activity.'],
        tip: 'A knight cannot lose a tempo: in tight positions, the side with the bishop can often win the zugzwang battle.',
        mistake: 'Putting all your pawns on the same colour as your own bishop, making it a "big pawn".',
      },
      fr: {
        title: 'Finales de fous et de cavaliers',
        hook: 'Les finales de pièces mineures se gagnent avec le roi actif et la meilleure pièce.',
        body: [
          "Les fous aiment les positions ouvertes avec des pions sur les deux ailes ; les cavaliers aiment les positions fermées et les avant-postes proches de l'action. Un fou peut arrêter un pion passé de loin, alors qu'un cavalier doit s'approcher — le thème tactique le plus courant de ces finales.",
          "Place tes pions sur la couleur opposée à ton fou pour qu'il puisse les défendre et attaquer les siens. Active le roi tôt, et cherche les percées de pions et les fourchettes de cavalier sur le roi et un pion.",
        ],
        keys: ["Active d'abord le roi.", 'Fou : pions sur la couleur opposée. Cavalier : s’approcher des pions.', 'Fous de couleurs opposées : tendance nulle ; même couleur : tout est activité.'],
        tip: "Un cavalier ne peut pas perdre un temps : dans les positions serrées, le camp au fou gagne souvent la bataille de zugzwang.",
        mistake: 'Mettre tous tes pions sur la couleur de ton propre fou, qui devient un « gros pion ».',
      },
      fa: {
        title: 'آخر بازی فیل و اسب',
        hook: 'آخر بازی‌های مهرهٔ سبک را شاه فعال و مهرهٔ بهتر می‌برد.',
        body: [
          'فیل صفحهٔ باز با پیاده در هر دو جناح را دوست دارد؛ اسب وضعیت بسته و پایگاه‌های نزدیک به صحنهٔ نبرد را. فیل از دور جلوی پیادهٔ رونده را می‌گیرد، ولی اسب باید نزدیک شود — رایج‌ترین موضوع تاکتیکی این آخر بازی‌ها.',
          'پیاده‌هایت را روی رنگ مخالف فیلت بگذار تا از آنها دفاع کند و به پیاده‌های حریف حمله کند. شاه را زود فعال کن و دنبال شکست پیاده‌ای و چنگال اسب روی شاه و پیاده باش.',
        ],
        keys: ['اول شاه را فعال کن.', 'فیل: پیاده‌ها روی رنگ مخالف. اسب: به پیاده‌ها نزدیک شو.', 'فیل‌های غیرهم‌رنگ میل به تساوی دارند؛ در هم‌رنگ‌ها همه‌چیز فعالیت است.'],
        tip: 'اسب نمی‌تواند یک حرکت «وقت تلف کند»: در وضعیت‌های تنگ، طرف دارای فیل اغلب نبرد زوگزوانگ را می‌برد.',
        mistake: 'گذاشتن همهٔ پیاده‌ها روی رنگ فیل خودت و تبدیل آن به «پیادهٔ بزرگ».',
      },
    },
  },

  queenendgame: {
    icon: '♕',
    theme: 'queenEndgame',
    level: 'advanced',
    minutes: 3,
    text: {
      en: {
        title: 'Queen endgames',
        hook: 'Checks everywhere: the side that controls them controls the result.',
        body: [
          'In queen endings, the passed pawn and king safety matter more than material. The defender hopes for perpetual check; the attacker must hide their king from checks, ideally in front of or next to their own passed pawn.',
          'Tactics are constant: skewers of king and queen, queen trades into a won pawn ending, and mating nets around an exposed king. Before every check, ask where the enemy king will go and whether you can trade queens on favourable terms.',
        ],
        keys: ['A far-advanced passed pawn beats an extra pawn elsewhere.', 'Hide your king from checks near your pawn.', 'Look for skewers and queen trades that win the pawn ending.'],
        tip: 'If you are defending, centralise your queen: from the centre it can give checks from every direction.',
        mistake: 'Grabbing pawns while the opponent\'s queen starts an endless series of checks.',
      },
      fr: {
        title: 'Finales de dames',
        hook: 'Des échecs partout : qui les contrôle contrôle le résultat.',
        body: [
          "Dans les finales de dames, le pion passé et la sécurité du roi comptent plus que le matériel. Le défenseur espère l'échec perpétuel ; l'attaquant doit abriter son roi des échecs, idéalement devant ou à côté de son propre pion passé.",
          "Les tactiques sont constantes : enfilades roi-dame, échanges de dames vers une finale de pions gagnée, filets de mat autour d'un roi exposé. Avant chaque échec, demande-toi où ira le roi adverse et si tu peux échanger les dames à ton avantage.",
        ],
        keys: ["Un pion passé très avancé vaut mieux qu'un pion de plus ailleurs.", 'Abrite ton roi des échecs près de ton pion.', 'Cherche les enfilades et les échanges de dames qui gagnent la finale de pions.'],
        tip: 'En défense, centralise ta dame : depuis le centre, elle peut donner des échecs dans toutes les directions.',
        mistake: "Ramasser des pions pendant que la dame adverse commence une série d'échecs sans fin.",
      },
      fa: {
        title: 'آخر بازی وزیر',
        hook: 'کیش از همه طرف: هر که کیش‌ها را کنترل کند نتیجه را کنترل می‌کند.',
        body: [
          'در آخر بازی وزیر، پیادهٔ رونده و امنیت شاه از مقدار مهره مهم‌ترند. مدافع به کیش دائم امید دارد؛ مهاجم باید شاهش را از کیش‌ها پنهان کند، ترجیحاً جلو یا کنار پیادهٔ رونده‌اش.',
          'تاکتیک‌ها همیشگی‌اند: سیخ شاه و وزیر، تعویض وزیر و رسیدن به آخر بازی پیادهٔ برنده، و تور مات دور شاه بی‌دفاع. پیش از هر کیش بپرس شاه حریف کجا می‌رود و آیا می‌توانی وزیرها را با شرایط خوب تعویض کنی.',
        ],
        keys: ['پیادهٔ روندهٔ خیلی جلو از یک پیادهٔ اضافه در جای دیگر بهتر است.', 'شاهت را نزدیک پیاده‌ات از کیش‌ها پنهان کن.', 'دنبال سیخ و تعویض وزیری باش که آخر بازی پیاده را می‌برد.'],
        tip: 'اگر مدافعی، وزیرت را مرکزی کن: از مرکز می‌تواند از هر سو کیش بدهد.',
        mistake: 'جمع کردن پیاده‌ها در حالی که وزیر حریف یک سری کیش بی‌پایان را شروع می‌کند.',
      },
    },
  },
};
