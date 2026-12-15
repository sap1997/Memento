export type BlogAuthor = { name: string; role: string };
export type BlogFaq = { question: string; answer: string };
export type BlogBlock =
  | { type: "p"; text: string }
  | { type: "h2"; id: string; text: string }
  | { type: "h3"; id: string; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "tip"; text: string }
  | { type: "cta"; label: string; href: string; note?: string };

export type BlogArticle = {
  slug: string;
  title: string;
  description: string;
  h1: string;
  publishedAt: string; // ISO date YYYY-MM-DD
  updatedAt: string;
  author: BlogAuthor;
  readingMinutes: number;
  primaryKeyword: string;
  tags: string[];
  occasionIds?: Array<
    | "birthday"
    | "anniversary"
    | "i-love-you"
    | "sorry"
    | "thank-you"
    | "friendship"
    | "proposal"
    | "missing-you"
    | "congratulations"
    | "just-because"
    | "christmas"
    | "new-year"
  >;
  relatedLandingSlugs: string[]; // e.g. birthday-surprise-for-girlfriend
  relatedArticleSlugs: string[];
  toc: Array<{ id: string; label: string }>;
  body: BlogBlock[];
  faqs?: BlogFaq[];
};

export const BLOG_AUTHOR: BlogAuthor = { name: "Wishora Editorial", role: "Guides & ideas" };

export const BLOG_ARTICLES: BlogArticle[] = [
  // ---------------------------------------------------------------------------
  // 1. Unique birthday surprise ideas for girlfriend
  // ---------------------------------------------------------------------------
  {
    slug: "unique-birthday-surprise-ideas-for-girlfriend",
    title: "25 Unique Birthday Surprise Ideas for Your Girlfriend",
    description:
      "25 birthday surprise ideas for your girlfriend, from simple at-home plans to digital reveals and long-distance options, with tips to make each one feel personal.",
    h1: "25 Unique Birthday Surprise Ideas for Your Girlfriend",
    publishedAt: "2026-11-15",
    updatedAt: "2026-11-28",
    author: BLOG_AUTHOR,
    readingMinutes: 9,
    primaryKeyword: "birthday surprise ideas for girlfriend",
    tags: ["birthday", "girlfriend", "surprise ideas", "romantic"],
    occasionIds: ["birthday", "i-love-you"],
    relatedLandingSlugs: [
      "birthday-surprise-for-girlfriend",
      "birthday-surprise",
      "love-letter",
      "personalised-digital-gifts",
    ],
    relatedArticleSlugs: [
      "create-personalised-online-birthday-surprise",
      "digital-birthday-surprise-for-boyfriend",
      "digital-gifts-for-long-distance-relationships",
    ],
    toc: [
      { id: "start-with-her", label: "Start with her, not the idea" },
      { id: "at-home-and-out", label: "10 offline surprises" },
      { id: "digital-ideas", label: "10 digital surprises" },
      { id: "hybrid-ideas", label: "5 ideas that mix both" },
      { id: "choosing-and-timing", label: "Choosing and timing your surprise" },
      { id: "common-mistakes", label: "Mistakes that spoil a good surprise" },
    ],
    body: [
      {
        type: "p",
        text: "Most birthday surprise lists are the same ten ideas: balloons, a cake, a restaurant booking. None of them is wrong. But a surprise lands because it shows you have been paying attention, and a generic plan can't show that. The 25 ideas below are written to be adapted. Each one comes with a way to make it specific to her, because the specificity is what she will remember a year from now.",
      },
      {
        type: "p",
        text: "The list is split into offline ideas, digital ideas, and a few that combine both. Some cost almost nothing. Some need a week of planning. Pick one, or stack two or three if the day is a big one.",
      },
      { type: "h2", id: "start-with-her", text: "Start with her, not the idea" },
      {
        type: "p",
        text: "Before you choose, spend ten minutes answering three questions honestly. They will filter this list down to the three or four ideas that suit her.",
      },
      {
        type: "ol",
        items: [
          "Does she enjoy being the centre of attention, or does she prefer quiet and one-on-one time? A surprise party for a person who dislikes crowds is a gift for you, not for her.",
          "What does she talk about wanting but never buys or books for herself? A class, a trip, a particular book, a place to eat. That is usually your best clue.",
          "What does she keep? People who save tickets, notes and photos respond to keepsakes. People who value experiences respond to plans and time together.",
        ],
      },
      {
        type: "tip",
        text: "Keep a running note on your phone through the year. Whenever she says “I'd love to try that” or “I always wanted…”, write it down. By her birthday you will have a list that no website can give you.",
      },
      { type: "h2", id: "at-home-and-out", text: "10 offline surprises" },
      { type: "h3", id: "offline-at-home", text: "At home" },
      {
        type: "ul",
        items: [
          "A scavenger hunt of notes. Hide ten short notes around the house, each pointing to the next and each recalling one memory, such as the first film you watched together. The last note leads to her gift. It takes an evening to prepare and costs nothing.",
          "Breakfast in bed, done properly. Do not guess. Make exactly what she orders when she is happy, whether that is masala omelette, filter coffee or a stack of pancakes, and add a handwritten card on the tray.",
          "A memory wall. Print 15 to 20 photos from the past year and put them up on a wall or along a string with clips, in the order they happened. Add one-line captions. When she walks in, she reads your year together.",
          "A jar of reasons. Write one reason you love her for each year of her age, or simply 30 reasons, on small slips. Make them specific (“the way you read the menu out loud in different accents”) rather than general (“you are kind”).",
          "Recreate your first date. Same food, same playlist, same seats if possible. If the first date was awkward, laugh about it. The effort of recreating it is the point.",
        ],
      },
      { type: "h3", id: "offline-out", text: "Out and about" },
      {
        type: "ul",
        items: [
          "A picnic at a place that matters. Pick the spot where you had your first long conversation or the park she mentions often. Bring a blanket, her favourite snacks and a speaker. Check the weather and have a backup plan.",
          "A class she has hinted at. Pottery, baking, dance, painting, a perfume workshop. Doing something new together is more memorable than being served something. Book a small-group or private session, and tell her to keep the afternoon free.",
          "A sunrise or sunset outing. A hilltop, a beach, a quiet lake or a rooftop. It is inexpensive, photographs well and gives you uninterrupted time to talk. Carry a flask of chai or coffee.",
          "A dinner with the people she loves. Ask two or three of her closest friends to join, but only if she enjoys that kind of evening. Coordinate privately, and make sure the table is for ten or fewer so she can talk to everyone.",
          "A day built around her interests. Plan an itinerary: a bookshop, her favourite chaat place, a short walk, a film. Print it as a small card with timings and hand it to her over breakfast. You become the host for the day.",
        ],
      },
      { type: "h2", id: "digital-ideas", text: "10 digital surprises" },
      {
        type: "p",
        text: "Digital surprises are not a lazy option. They work well when you are in different cities, when you want something she can revisit later, or when your handwriting is a crime. The best ones are still personal: your words, your photos and your timing.",
      },
      {
        type: "ul",
        items: [
          "An animated, personalised reveal page. Instead of a plain message on WhatsApp, you build a small page with her name, your photos and a message, and she opens it from a private link. Tools such as Wishora are made for this. You choose the occasion and reveal style, add your words, preview it, and send the link. It suits you if you want a moment that feels designed, not just typed.",
          "A video from friends and family. Ask 8 to 10 people for a 10 to 20 second clip each, then stitch them together in a free editor. Ask everyone to share one specific memory. Send reminders a week ahead, because collecting clips is the hard part.",
          "A playlist with a note for every song. Build 12 to 15 tracks that tell your story, and write one line beside each: why it is there. Share it on her music app and send the notes in a document or message.",
          "A digital photo timeline. Arrange photos chronologically, from the first picture you have together to last week, with a short caption for each. It works as a slideshow, a shared album or a simple web page.",
          "Voice notes through the day. Schedule or send short voice notes at times that matter: one when she wakes up, one at lunch, one in the evening. Your voice says more than text, especially when you are not together.",
          "A message at midnight. Be the first person to wish her, and make it more than “Happy birthday”. Send a proper letter-style message at 12:00 am: one memory, one thing you admire, one wish for the year ahead.",
          "A “how well do I know you” quiz. Create a short quiz about the two of you and let her answer. Use questions with funny, specific answers. It becomes a game and brings out inside jokes.",
          "An hour-by-hour message plan. Send a message or a small clue at set times, building towards an evening plan. It keeps her smiling the whole day and gives you control of the pacing, even from a distance.",
          "A map of your story. Use a free map tool to mark places that matter to you both, such as where you met, your first trip and the café you keep returning to. Add a note to each pin.",
          "A digital coupon book. Make 8 to 10 “vouchers” for experiences: a home-cooked dinner, a lazy Sunday, a movie of her choice. Make each redeemable, and put a date limit on a few so she actually uses them.",
        ],
      },
      { type: "h2", id: "hybrid-ideas", text: "5 ideas that mix both" },
      {
        type: "ul",
        items: [
          "A photo book with a QR code. Print a small photo book of your year. On the last page, add a QR code that leads to a video or message page. She gets something to hold and something to play.",
          "A gift with a hidden link. Wrap a small present with a note that says “Open this on your phone”. The link leads to a personal message or reveal. It turns an ordinary gift into a two-part moment.",
          "A cake with a secret. Ask the bakery for a simple design, then attach a small card with a link to a surprise message. She cuts the cake, scans, and reads.",
          "A time capsule for next year. Write a letter, collect a few small objects and a few photos, seal them in a box, and ask her to open it on her next birthday. Add a message page she can open at the same time.",
          "A gift in her name. If she cares about a cause, donate in her name and give her a written letter explaining why you chose it. It feels thoughtful, especially if material gifts are not her thing.",
        ],
      },
      {
        type: "cta",
        label: "Create a birthday surprise for her",
        href: "/create?occasion=birthday",
        note: "Add her name, your message and photos, preview it, then send a private link.",
      },
      { type: "h2", id: "choosing-and-timing", text: "Choosing and timing your surprise" },
      {
        type: "p",
        text: "If you are stuck between two ideas, choose the one that takes more attention and less money. A cheap, well-observed idea beats an expensive generic one nearly every time.",
      },
      { type: "h3", id: "match-effort", text: "Match the idea to the time you have" },
      {
        type: "ul",
        items: [
          "One evening: a scavenger hunt, a playlist with notes, a midnight message, or a jar of reasons.",
          "One week: a memory wall, a video from friends, a class booking, or a digital reveal page.",
          "One month: a trip, a photo book, a time capsule or a larger gathering.",
        ],
      },
      { type: "h3", id: "timing-the-day", text: "Think about the shape of the day" },
      {
        type: "p",
        text: "A good birthday has a small moment early, something in the middle, and a main event in the evening. You can spread a few small ideas across the day instead of putting everything into one big moment. A voice note in the morning, lunch at her favourite place, and a dinner or reveal in the evening feel generous without feeling staged.",
      },
      {
        type: "tip",
        text: "If she works on her birthday, move the main surprise to a weekend and keep a small gesture on the day itself. A rushed big surprise on a weekday evening can feel stressful instead of special.",
      },
      { type: "h2", id: "common-mistakes", text: "Mistakes that spoil a good surprise" },
      {
        type: "ul",
        items: [
          "Surprising someone who dislikes surprises. If she prefers knowing what is planned, tell her there will be a plan and keep the details secret.",
          "Inviting people without checking. A crowd she did not choose can turn a lovely evening into hosting duty.",
          "Public pressure. Avoid proposing, singing or making a speech in a restaurant unless you are certain she would enjoy it.",
          "Over-planning. A surprise that depends on ten things going right will fail on at least one. Keep a simple fallback.",
          "Forgetting the words. Presents are nice, but she will remember what you said. Write at least a few honest sentences of your own.",
        ],
      },
      {
        type: "p",
        text: "Whichever idea you choose, finish with a few honest lines about what the last year with her has meant to you. That is the part no one else can copy.",
      },
      {
        type: "cta",
        label: "Make her birthday message memorable",
        href: "/create?occasion=i-love-you",
        note: "Prefer a love-letter style reveal? Start here.",
      },
    ],
    faqs: [
      {
        question: "What is a good last-minute birthday surprise for a girlfriend?",
        answer:
          "A midnight message, a playlist with a note for each song, or a personalised digital reveal can all be put together in an evening. Add a small physical touch, such as her favourite dessert, and the whole thing feels planned.",
      },
      {
        question: "How do I surprise my girlfriend if we live in different cities?",
        answer:
          "Use digital ideas: a video from friends, voice notes through the day, a reveal page she can open from a private link, and a food delivery to her door at a time you choose. Our guide to long-distance digital gifts has more options.",
      },
      {
        question: "Should a birthday surprise be expensive?",
        answer:
          "No. What she will remember is how specific it was. A scavenger hunt of memories or a handwritten letter often means more than an expensive gift that could have been chosen for anyone.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 2. Digital birthday surprise for boyfriend
  // ---------------------------------------------------------------------------
  {
    slug: "digital-birthday-surprise-for-boyfriend",
    title: "How to Make a Digital Birthday Surprise for Your Boyfriend",
    description:
      "A step-by-step guide to planning a digital birthday surprise for your boyfriend: choose a format, write a message he will keep, pick the right photos and time it well.",
    h1: "How to Make a Digital Birthday Surprise for Your Boyfriend",
    publishedAt: "2026-11-18",
    updatedAt: "2026-11-29",
    author: BLOG_AUTHOR,
    readingMinutes: 8,
    primaryKeyword: "digital birthday surprise for boyfriend",
    tags: ["birthday", "boyfriend", "digital surprise", "how-to"],
    occasionIds: ["birthday", "i-love-you"],
    relatedLandingSlugs: [
      "birthday-surprise-for-boyfriend",
      "birthday-surprise",
      "online-love-letter",
      "personalised-digital-gifts",
    ],
    relatedArticleSlugs: [
      "create-personalised-online-birthday-surprise",
      "unique-birthday-surprise-ideas-for-girlfriend",
      "digital-gifts-for-long-distance-relationships",
    ],
    toc: [
      { id: "why-digital-works", label: "Why a digital surprise works" },
      { id: "pick-a-format", label: "Pick a format that suits him" },
      { id: "step-by-step", label: "Plan it step by step" },
      { id: "writing-the-message", label: "Write the message" },
      { id: "choosing-photos", label: "Choose photos and extras" },
      { id: "delivery-and-timing", label: "Delivery and timing" },
      { id: "what-to-avoid", label: "What to avoid" },
    ],
    body: [
      {
        type: "p",
        text: "Many boyfriends say they do not want anything for their birthday. Then they are quietly delighted when someone makes an effort. A digital surprise is a good fit for this type: it is low-pressure, it can be as private as you like, and it works whether you are in the same city or three time zones apart.",
      },
      {
        type: "p",
        text: "“Digital” does not have to mean “a text with a heart emoji”. Done well, it is a small experience you design: he opens something, sees your photos, reads your words and feels the thought behind it. This guide walks through how to build that, with decisions to make and mistakes to avoid.",
      },
      { type: "h2", id: "why-digital-works", text: "Why a digital surprise works" },
      {
        type: "ul",
        items: [
          "It travels. You can deliver it at midnight, in the middle of his meeting, or when he lands after a flight.",
          "It keeps. A physical card gets lost in a drawer. A link can be reopened on a bad day, years later.",
          "It suits shy people. Plenty of men are uncomfortable with public gestures. A private message on his phone lets him react in his own way.",
          "It scales to your budget. A heartfelt page you create in an hour can feel more considered than a rushed purchase.",
        ],
      },
      {
        type: "p",
        text: "It does not replace being together. The best approach is usually a digital surprise plus something small and physical: dinner, a drive, his favourite dessert. But when circumstances separate you, the digital part can carry the day on its own.",
      },
      { type: "h2", id: "pick-a-format", text: "Pick a format that suits him" },
      {
        type: "p",
        text: "Choose based on how he likes to receive affection, not on what looks most impressive.",
      },
      { type: "h3", id: "format-reveal-page", text: "A personalised reveal page" },
      {
        type: "p",
        text: "You build a small page with his name, your photos and your message, and send him a private link. It opens with an animated reveal, so there is a moment of surprise before he reads. This is the approach Wishora is built around: you choose the birthday occasion and reveal style, add your words and photos, preview it, then share the link on WhatsApp or Instagram. He does not need an app or an account to open it. It suits a boyfriend who enjoys something polished but may be embarrassed by a long public post.",
      },
      { type: "h3", id: "format-video", text: "A video message or montage" },
      {
        type: "p",
        text: "A short video of you talking to the camera, or a montage of clips from friends and family, works well if he likes humour or is close with his group. The risk is production time. Ask for clips at least a week ahead and set a deadline.",
      },
      { type: "h3", id: "format-letter-playlist", text: "A letter or a playlist" },
      {
        type: "p",
        text: "If he is a words-and-music person, write a proper letter and pair it with a playlist of songs that mean something to you both. Add one line beside each song explaining why it is on the list. It is the cheapest option and often the most personal.",
      },
      {
        type: "tip",
        text: "Not sure which one? Combine them. A reveal page with your letter, three photos and a link to a shared playlist covers all three without making the surprise feel overloaded.",
      },
      { type: "h2", id: "step-by-step", text: "Plan it step by step" },
      {
        type: "ol",
        items: [
          "Decide the moment. Midnight, morning, or the evening of his birthday. A single, well-chosen moment is better than five scattered ones.",
          "Choose the format using the options above, thinking about his personality and where he will be at that time.",
          "Collect your material one week ahead: 6 to 10 photos, any clips, and the songs or inside jokes you want to include.",
          "Write the message first, in plain text, before you design anything. Words are the part he will keep.",
          "Build and preview the surprise. Open it on your own phone, because that is how he will most likely see it. Check names, spellings and photo order.",
          "Get a trusted friend or sibling to look at it if you are unsure. A fresh pair of eyes will catch a wrong name or a photo you would rather not include.",
          "Schedule the sending. Decide in advance when you will send the link, and keep a backup plan if his phone is off.",
        ],
      },
      {
        type: "cta",
        label: "Build his birthday surprise",
        href: "/create?occasion=birthday",
        note: "Add his name, your photos and your words, then preview before sharing.",
      },
      { type: "h2", id: "writing-the-message", text: "Write the message" },
      {
        type: "p",
        text: "Most people get stuck on the message because they try to write something impressive. Aim for honest and specific instead. A simple structure helps.",
      },
      {
        type: "ol",
        items: [
          "Open with a real moment. “I was thinking about the night we got stuck in the rain outside the metro” is better than “Happy birthday to the best boyfriend”.",
          "Say what you admire. One or two specific qualities, with an example for each: how he stays calm when plans fail, how he remembers small things.",
          "Say what the year has been like. Mention something you did together, or something he supported you through.",
          "Say what you hope for him. A wish for the year ahead, not a generic one. If he is changing jobs, wish him confidence there.",
          "Close simply. A short, warm line is enough. You do not need a grand finish.",
        ],
      },
      {
        type: "p",
        text: "Keep the tone close to how you actually speak to him. If you tease each other, a little teasing belongs in the message. If you are more serious, do not force jokes. A rough, honest paragraph beats a polished one that sounds like someone else.",
      },
      {
        type: "tip",
        text: "Read the message aloud before you finalise it. Anything that sounds stiff when spoken will feel stiff when read.",
      },
      { type: "h2", id: "choosing-photos", text: "Choose photos and extras" },
      {
        type: "ul",
        items: [
          "Pick photos that tell a story, not just good ones. A blurry picture from your first trip together can matter more than a perfect selfie.",
          "Mix eras. Include one old photo, a few from the last year, and one recent one. The progression is quietly moving.",
          "Include him with others. A photo with his family or friends shows you notice who matters to him.",
          "Check consent. Avoid photos of other people that they would not want shared, and do not include anything private or that he would not want a friend to see by accident.",
          "Keep it focused. Six to ten photos usually feel generous. Twenty feels like scrolling.",
        ],
      },
      {
        type: "p",
        text: "For extras, a short voice note, a song he loves or a shared inside joke is enough. Resist adding a feature just because you can. Each element should earn its place.",
      },
      { type: "h2", id: "delivery-and-timing", text: "Delivery and timing" },
      {
        type: "p",
        text: "Timing shapes how a surprise feels. Think about where he will be when he opens it.",
      },
      {
        type: "ul",
        items: [
          "At midnight: he will be the first to know that you remembered, and this suits couples who stay up late or live in different time zones.",
          "In the morning: it sets the tone for his day and works well before a workday.",
          "In the evening, with you: send the link while you are together, or have him open it on your phone. You get to see his reaction.",
          "Right after a tough day: if you know he has a presentation or an exam, a message that arrives afterwards can feel like a hug from a distance.",
        ],
      },
      {
        type: "p",
        text: "When you send the link, add one short line: “Open this when you are alone for a few minutes.” It sets the right mood and avoids him opening it in a crowded office.",
      },
      { type: "h2", id: "what-to-avoid", text: "What to avoid" },
      {
        type: "ul",
        items: [
          "Overloading. More photos, songs and paragraphs do not make a stronger surprise. Edit hard.",
          "Using someone else's words. Quotes are fine if they mean something to you. A message made up entirely of borrowed lines feels hollow.",
          "Sending it too late. If you plan a digital surprise, send it at the moment you intended, not several hours later because you were nervous.",
          "Forgetting the real world. A link is lovely, but pair it with a call, a meal or a small gift if you can.",
        ],
      },
      {
        type: "p",
        text: "If you are building his surprise from far away, our guide to digital gifts for long-distance relationships has additional ideas for the rest of the day. And if you want more offline inspiration, the birthday ideas list for a girlfriend is easily adapted for a boyfriend.",
      },
      {
        type: "cta",
        label: "Start his surprise now",
        href: "/create?occasion=birthday",
      },
    ],
    faqs: [
      {
        question: "Is a digital birthday surprise romantic enough?",
        answer:
          "It can be, if it is personal. What makes a surprise romantic is the attention in it: specific memories, honest words and good timing. The format matters less than the thought.",
      },
      {
        question: "How long does it take to make one?",
        answer:
          "If you already have your photos and know what you want to say, you can build a simple reveal in under an hour. Allow a few days if you are collecting video clips from friends.",
      },
      {
        question: "What if my boyfriend is not an emotional person?",
        answer:
          "Keep the tone light and specific. Use humour, inside jokes and good photos, with a short sincere paragraph in the middle. He is likely to appreciate being noticed, even if he does not say much.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 3. Romantic anniversary surprise ideas
  // ---------------------------------------------------------------------------
  {
    slug: "romantic-anniversary-surprise-ideas",
    title: "15 Romantic Anniversary Surprise Ideas",
    description:
      "15 romantic anniversary surprise ideas for every budget and every stage of a relationship, covering home dates, experiences, digital surprises and ideas for long-married couples.",
    h1: "15 Romantic Anniversary Surprise Ideas",
    publishedAt: "2026-11-21",
    updatedAt: "2026-11-21",
    author: BLOG_AUTHOR,
    readingMinutes: 8,
    primaryKeyword: "romantic anniversary surprise ideas",
    tags: ["anniversary", "romantic", "surprise ideas", "couples"],
    occasionIds: ["anniversary", "i-love-you"],
    relatedLandingSlugs: [
      "anniversary-surprise",
      "anniversary-surprise-for-wife",
      "anniversary-surprise-for-husband",
      "love-letter",
    ],
    relatedArticleSlugs: [
      "digital-gifts-for-long-distance-relationships",
      "create-personalised-online-birthday-surprise",
      "unique-birthday-surprise-ideas-for-girlfriend",
    ],
    toc: [
      { id: "what-makes-it-romantic", label: "What makes an anniversary surprise romantic" },
      { id: "at-home", label: "Surprises at home" },
      { id: "experiences", label: "Experiences and outings" },
      { id: "digital-surprises", label: "Digital surprises" },
      { id: "by-stage", label: "Ideas by stage of relationship" },
      { id: "planning-tips", label: "Planning tips that help" },
    ],
    body: [
      {
        type: "p",
        text: "An anniversary is the one celebration that belongs only to the two of you. Nobody else needs to be impressed. That freedom is useful: the best anniversary surprises are rarely the most expensive ones. They are the ones that quietly say, “I remember how this started, and I'm glad we are still here.”",
      },
      {
        type: "p",
        text: "Below are 15 ideas, grouped by the kind of effort they need, followed by suggestions for different stages of a relationship and a few practical planning tips. Whether it is your first anniversary or your twenty-fifth, you should find something to adapt.",
      },
      { type: "h2", id: "what-makes-it-romantic", text: "What makes an anniversary surprise romantic" },
      {
        type: "p",
        text: "Romance is mostly attention. Three things tend to separate a memorable anniversary from a routine one.",
      },
      {
        type: "ul",
        items: [
          "It refers to your shared history. A callback to your first meeting, a trip, or a joke only you two understand.",
          "It reflects who your partner is now. People change. A surprise based on who they were five years ago can miss the mark.",
          "It is not rushed. Even a simple plan feels special if it was clearly thought about ahead of time.",
        ],
      },
      { type: "h2", id: "at-home", text: "Surprises at home" },
      {
        type: "p",
        text: "Home surprises give you privacy and control, and they often cost the least.",
      },
      {
        type: "ul",
        items: [
          "A dinner you cook, with a menu card. Write a menu with names that reference your story, such as “The pasta from our first trip to Goa”. Dim the lights, clear the table and put your phones away. It matters more than the food being perfect.",
          "A timeline of your years. Print one photo for each year together and put them in a line on a wall or shelf, with a short caption for each. Your partner walks along your relationship from the beginning to the present.",
          "Letters to open through the evening. Write three short letters labelled “Open before dinner”, “Open after dinner” and “Open before bed”. Each takes only a couple of minutes to read, and together they create a gentle arc for the night.",
          "A memory box. Collect ticket stubs, receipts from favourite cafés, a pressed flower, a printed message thread. Put them in a box with a short note about why each item matters.",
          "Breakfast with a letter. Start the day with your partner's favourite breakfast and a one-page letter on the tray. It is a small, unhurried way to begin the day, and it leaves the evening free for the main plan.",
        ],
      },
      { type: "h2", id: "experiences", text: "Experiences and outings" },
      {
        type: "ul",
        items: [
          "Return to where it began. Visit the café, the park or the street where you first met or had your first date. If it has closed or changed, go anyway and talk about how things have changed.",
          "A short trip with an unknown destination. Book a night away and keep the location secret until you are on the way. Tell your partner what to pack and let them guess. Choose somewhere within a few hours' travel so you spend time together, not in transit.",
          "A class you do together. Cooking, pottery, salsa, photography. Learning something side by side gives you a shared story that is different from your usual routines.",
          "A day in which your partner makes no decisions. Plan everything: breakfast, activities, dinner. Your partner simply follows. It is a particular kind of gift for a person who usually carries the planning in the relationship.",
          "A rooftop or terrace dinner. Set up a small table with lamps or candles (safely), a playlist and a home-cooked or ordered-in meal. You get the feel of a restaurant evening without the noise, and you can stay as long as you like.",
        ],
      },
      {
        type: "cta",
        label: "Create an anniversary surprise",
        href: "/create?occasion=anniversary",
        note: "Add your photos and a message, preview it, then send a private link.",
      },
      { type: "h2", id: "digital-surprises", text: "Digital surprises" },
      {
        type: "p",
        text: "Digital ideas are not only for couples who live apart. They are useful when you want to start the day with a small moment of surprise before an in-person evening, or when you want a keepsake you can reopen in years to come.",
      },
      {
        type: "ul",
        items: [
          "A personalised reveal page. Build a page with your partner's name, photos from across your years and a message, and send it from a private link on the morning of your anniversary. Wishora lets you pick the anniversary occasion, preview what your partner will see, and share the link without needing an app on their side. It is a nice opener for a day that ends with dinner.",
          "A “what I knew then, what I know now” message. Write two short lists: what you believed about your partner when you met, and what you know now. It is funny and moving, and it takes about twenty minutes.",
          "A shared playlist of your years. Choose one song for each year together, with a line about why. Play it in the car on the way to dinner.",
          "A video of messages from people who know you as a couple. Ask three or four close friends or family members for a short clip each, with one memory of you together. Keep it under three minutes.",
          "A letter delivered at midnight. Send it just after midnight on your anniversary so it is the first thing your partner reads. Open with one memory from the past year and end with one thing you are looking forward to.",
        ],
      },
      { type: "h2", id: "by-stage", text: "Ideas by stage of relationship" },
      { type: "h3", id: "first-few-years", text: "The first few years" },
      {
        type: "p",
        text: "You are still building your shared story, so lean on firsts: the first date, the first trip, the first photo together. A timeline, a return to your first-date place, or a letter about what you noticed first all work well. Avoid grand gestures that set expectations you cannot sustain every year.",
      },
      { type: "h3", id: "settled-years", text: "The settled middle years" },
      {
        type: "p",
        text: "Careers, children and family obligations can eat into couple time. A surprise that gives your partner a few uninterrupted hours is often the best gift. Arrange childcare or help from family, take the phones away, and plan a slow meal. A letter that thanks your partner for specific things they carry, seen and unseen, can be very moving at this stage.",
      },
      { type: "h3", id: "long-marriage", text: "Decades together" },
      {
        type: "p",
        text: "Long marriages have a vast shared archive. Dig into it: old photographs, letters, the first home you lived in, the songs from your wedding. Recreate a small part of your wedding day, or collect memories from your children or grandchildren as a gift to both of you. Your partner has already seen every grand gesture. What still lands is remembered detail.",
      },
      { type: "h2", id: "planning-tips", text: "Planning tips that help" },
      {
        type: "ul",
        items: [
          "Start two weeks ahead. Bookings, printing and collecting photographs all take longer than you expect.",
          "Choose a main event and one small extra. A dinner plus a morning message is easier to deliver well than five separate surprises.",
          "Set a budget before you start browsing. It is easy to overspend when you are looking for something perfect.",
          "Keep a backup. Weather, traffic and delayed deliveries happen. Have a simple fallback, such as cooking at home if the outing fails.",
          "Write something yourself. Whichever idea you pick, include a few sentences in your own words. People keep words long after they forget the gift.",
        ],
      },
      {
        type: "p",
        text: "If you are celebrating from a distance this year, take a look at our list of digital gifts for long-distance relationships. For a gift-oriented approach on a birthday, see our ideas for a girlfriend's birthday surprise.",
      },
      {
        type: "cta",
        label: "Start your anniversary surprise",
        href: "/create?occasion=anniversary",
      },
    ],
    faqs: [
      {
        question: "What is a good anniversary surprise on a small budget?",
        answer:
          "A home-cooked dinner with a handwritten menu, a timeline of photos, or a set of letters to open through the evening cost very little and are often more memorable than an expensive outing.",
      },
      {
        question: "How do I surprise my wife or husband after many years of marriage?",
        answer:
          "Use remembered detail. Go back to a place that matters in your story, revisit old photographs, or write about specific moments you have valued. After many years, thoughtful detail matters more than scale.",
      },
      {
        question: "Can I plan an anniversary surprise if we live apart?",
        answer:
          "Yes. Combine a digital surprise, such as a personalised reveal page or a video of messages, with a delivery to their door and a long video call in the evening.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 4. Create personalised online birthday surprise
  // ---------------------------------------------------------------------------
  {
    slug: "create-personalised-online-birthday-surprise",
    title: "How to Create a Personalised Online Birthday Surprise",
    description:
      "Learn how a personalised online birthday surprise works, what you can customise, how to write and preview it, and how to share it privately, with practical tips along the way.",
    h1: "How to Create a Personalised Online Birthday Surprise",
    publishedAt: "2026-11-24",
    updatedAt: "2026-11-30",
    author: BLOG_AUTHOR,
    readingMinutes: 8,
    primaryKeyword: "personalised online birthday surprise",
    tags: ["birthday", "online surprise", "how-to", "digital gifts"],
    occasionIds: ["birthday"],
    relatedLandingSlugs: [
      "birthday-surprise",
      "personalised-digital-gifts",
      "birthday-surprise-for-girlfriend",
      "birthday-surprise-for-boyfriend",
    ],
    relatedArticleSlugs: [
      "digital-birthday-surprise-for-boyfriend",
      "unique-birthday-surprise-ideas-for-girlfriend",
      "digital-gifts-for-long-distance-relationships",
    ],
    toc: [
      { id: "what-it-is", label: "What a personalised online surprise is" },
      { id: "what-you-can-personalise", label: "What you can personalise" },
      { id: "step-by-step", label: "Create one step by step" },
      { id: "writing-tips", label: "Writing tips that work" },
      { id: "preview-and-privacy", label: "Preview, privacy and sharing" },
      { id: "who-its-for", label: "Who it suits, and who it does not" },
    ],
    body: [
      {
        type: "p",
        text: "A birthday message on WhatsApp is quick, and everyone sends one. A personalised online surprise is something else: a small, private page built for one person, with their name, your photos and your words, opened from a link. This guide explains how that works, what you can customise, and how to make something worth opening.",
      },
      {
        type: "p",
        text: "It is written as a practical walkthrough. We use Wishora to describe the process, since that is what we know best, but the principles apply to any tool or even a hand-built page.",
      },
      { type: "h2", id: "what-it-is", text: "What a personalised online surprise is" },
      {
        type: "p",
        text: "Think of it as a digital greeting card that has a moment of reveal. Instead of a static image, the recipient opens a link and sees a short, animated experience. It starts with an opening that builds anticipation, and then shows your message and photos in a sequence you have chosen.",
      },
      {
        type: "p",
        text: "On Wishora, the recipient opens a private link in their browser. They do not need to install an app or log in. That matters because most surprises fail at the friction step: if someone has to create an account to read a birthday message, the moment is gone.",
      },
      { type: "h2", id: "what-you-can-personalise", text: "What you can personalise" },
      {
        type: "ul",
        items: [
          "The occasion. The colours, language and mood of a birthday surprise are different from an apology or an anniversary. Choosing the right occasion gives the whole page the right tone.",
          "The name. The recipient's name appears in the surprise, so it feels addressed to them and nobody else.",
          "Your message. This is the heart of the page. Write it in your own words, in whichever language you speak together.",
          "Your photos. A handful of images from your shared history, in an order that tells a story.",
          "The reveal style. The way the surprise opens and unfolds. Some styles are playful and some are quiet. Choose the one that matches the person.",
        ],
      },
      {
        type: "tip",
        text: "The easiest way to choose a reveal style is to ask: would this person laugh, or get teary? Pick a playful style for the first and a calmer one for the second.",
      },
      { type: "h2", id: "step-by-step", text: "Create one step by step" },
      {
        type: "ol",
        items: [
          "Decide who it is for and when they will open it. A surprise opened at midnight feels different from one opened over breakfast. Knowing the moment helps you decide what to write.",
          "Choose the occasion. For a birthday, pick the birthday occasion. If the message is more of a love letter, pick the occasion that fits the emotional core of what you want to say.",
          "Add their name and your name. Spell both carefully, and use the version they actually use. A nickname can work, if it is one they love.",
          "Write your message. Draft it in a notes app first, then paste it in. Keep paragraphs short, because they are read on a phone.",
          "Add photos. Choose 6 to 10, and arrange them in a sensible order, whether chronological or by theme.",
          "Pick a reveal style that suits the person and the mood.",
          "Preview it as the recipient will see it. Check names, spellings, order and how it looks on a phone screen.",
          "Share the private link. Send it by WhatsApp, Instagram or any messaging app, at the time you have planned.",
        ],
      },
      {
        type: "cta",
        label: "Try creating a birthday surprise",
        href: "/create?occasion=birthday",
        note: "You can preview the exact experience before you pay or share.",
      },
      { type: "h2", id: "writing-tips", text: "Writing tips that work" },
      {
        type: "p",
        text: "The reveal gets attention. The message earns the reaction. If you are not a natural writer, these habits help.",
      },
      { type: "h3", id: "be-specific", text: "Be specific, not grand" },
      {
        type: "p",
        text: "“You are the best brother” is warm, but forgettable. “You drove two hours to pick me up when my train was cancelled and never mentioned it again” is a memory. Specific details prove that you were paying attention.",
      },
      { type: "h3", id: "write-for-one-person", text: "Write for one person only" },
      {
        type: "p",
        text: "Imagine them reading it, and write the way you would speak if you were sitting next to them. Remove phrases you would never say aloud. If you usually tease them, keep a little of that. If you are usually serious, do not force jokes.",
      },
      { type: "h3", id: "keep-it-short", text: "Keep it short enough to read twice" },
      {
        type: "p",
        text: "Between 100 and 200 words is usually enough: a memory, a thing you admire, a wish for the year ahead. People return to short messages. Long ones are skimmed.",
      },
      { type: "h3", id: "message-starter", text: "A simple structure to borrow" },
      {
        type: "ul",
        items: [
          "One memory from the past year that made you smile.",
          "One quality of theirs that you quietly depend on.",
          "One wish for the coming year.",
          "One closing line, in your own voice.",
        ],
      },
      { type: "h2", id: "preview-and-privacy", text: "Preview, privacy and sharing" },
      {
        type: "p",
        text: "Always preview. Open the page the way the recipient will, on a phone, and read every word. Errors in a name or a date hurt more in a personalised surprise than in a generic one.",
      },
      {
        type: "p",
        text: "Wishora surprises are shared through a private, hard-to-guess link, which means only someone who has the link can open it. Treat the link the way you would treat a private note: send it to the intended person directly, rather than posting it in a large group chat or on a public profile.",
      },
      {
        type: "ul",
        items: [
          "Send it to one person, in a one-to-one chat.",
          "Add a line such as “Open this when you have a few minutes” so they give it attention.",
          "Choose photos that you and the recipient are comfortable having on a screen. Avoid anything you would not want shown if their phone is picked up by someone else.",
          "If you ask others to contribute photos or messages, tell them how they will be used.",
        ],
      },
      { type: "h3", id: "final-checklist", text: "A quick checklist before you send" },
      {
        type: "ul",
        items: [
          "Is the name spelled the way they spell it, including any nickname?",
          "Does the message sound like you, or like a greeting card?",
          "Are the photos in an order that tells a story, and is each one something you are happy for them to keep seeing?",
          "Have you read it once on a phone, start to finish, without skipping?",
          "Do you know exactly when you will send it, and what you will say alongside the link?",
        ],
      },
      {
        type: "p",
        text: "If you can answer yes to all five, you are ready. The surprise does not need to be elaborate. It needs to be accurate, warm and sent at the right moment.",
      },
      { type: "h2", id: "who-its-for", text: "Who it suits, and who it does not" },
      {
        type: "p",
        text: "A personalised online surprise works well for partners, close friends, siblings, parents who are comfortable with a smartphone, and anyone you cannot be with on their birthday. It also works when you are with them and want a small, sweet start to the day.",
      },
      {
        type: "p",
        text: "It is less suitable for someone who rarely uses a phone or who would find a link confusing. In that case, a printed letter or a call will do more good. It also does not replace presence: if you can be with the person, pair the surprise with time together.",
      },
      {
        type: "p",
        text: "If you are creating a surprise for a partner and want idea-level inspiration first, read our list of birthday surprise ideas for a girlfriend or our guide to a digital surprise for a boyfriend. Both can be adapted for friends and family.",
      },
      {
        type: "cta",
        label: "Create your surprise",
        href: "/create?occasion=birthday",
      },
    ],
    faqs: [
      {
        question: "Does the person I am surprising need an app or an account?",
        answer:
          "No. On Wishora, the recipient opens the private link in a browser, without installing an app or logging in.",
      },
      {
        question: "Can I see what they will see before I send it?",
        answer:
          "Yes. You can preview the surprise before you finalise it. Check it on a phone, since that is where most people will open it.",
      },
      {
        question: "How many photos should I add?",
        answer:
          "Between six and ten is a good range. Choose photos that tell a story, in an order that makes sense, rather than adding everything you have.",
      },
      {
        question: "Is it only for romantic birthdays?",
        answer:
          "No. It works for friends, siblings, parents and colleagues too. Choose a reveal style and message tone that suit the relationship.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 5. Digital gifts for long-distance relationships
  // ---------------------------------------------------------------------------
  {
    slug: "digital-gifts-for-long-distance-relationships",
    title: "Best Digital Gifts for Long-Distance Relationships",
    description:
      "Thoughtful digital gifts for long-distance relationships: personalised reveals, shared playlists, voice notes, virtual dates and more, with tips for time zones and timing.",
    h1: "Best Digital Gifts for Long-Distance Relationships",
    publishedAt: "2026-11-27",
    updatedAt: "2026-11-27",
    author: BLOG_AUTHOR,
    readingMinutes: 8,
    primaryKeyword: "digital gifts for long-distance relationships",
    tags: ["long distance", "digital gifts", "couples", "missing you"],
    occasionIds: ["missing-you", "i-love-you", "anniversary", "birthday"],
    relatedLandingSlugs: [
      "personalised-digital-gifts",
      "missing-you-message",
      "online-love-letter",
      "anniversary-surprise",
    ],
    relatedArticleSlugs: [
      "romantic-anniversary-surprise-ideas",
      "digital-birthday-surprise-for-boyfriend",
      "how-to-write-a-heartfelt-apology-message",
    ],
    toc: [
      { id: "what-makes-a-good-gift", label: "What makes a good long-distance gift" },
      { id: "gifts-for-feeling-close", label: "Gifts that help you feel close" },
      { id: "gifts-to-do-together", label: "Gifts to do together" },
      { id: "gifts-to-keep", label: "Gifts to keep" },
      { id: "time-zones-and-timing", label: "Time zones and timing" },
      { id: "common-pitfalls", label: "Common pitfalls" },
    ],
    body: [
      {
        type: "p",
        text: "Long-distance relationships have a particular problem with gifts. You cannot hand something over and watch a face change. Shipping can be slow, expensive or unreliable across borders. Birthdays and anniversaries arrive, and you are on a screen. The good news is that digital gifts, chosen well, can close a surprising amount of that gap.",
      },
      {
        type: "p",
        text: "This guide covers digital gifts that work across distance: what they are, who they suit, and how to avoid the common pitfalls. None of them requires a large budget, though a few require patience and planning.",
      },
      { type: "h2", id: "what-makes-a-good-gift", text: "What makes a good long-distance gift" },
      {
        type: "p",
        text: "Distance changes what people miss. It is not usually the object. It is presence, shared routine and the feeling of being thought about. A good long-distance gift does at least one of three things.",
      },
      {
        type: "ul",
        items: [
          "It makes the person feel remembered, with specific details that prove you were paying attention.",
          "It gives you something to do together, in real time.",
          "It gives them something to keep and reopen on days when the distance is heavy.",
        ],
      },
      {
        type: "p",
        text: "The ideas below are grouped under those three headings, so you can choose according to what the two of you need at the moment.",
      },
      { type: "h2", id: "gifts-for-feeling-close", text: "Gifts that help you feel close" },
      { type: "h3", id: "personalised-reveal", text: "A personalised reveal page" },
      {
        type: "p",
        text: "A reveal page is a private, personalised page with your partner's name, your photos and your words, opened from a link. It is a good fit when you want a surprise moment, not just a message. With Wishora, you pick an occasion (birthday, anniversary, missing you, or simply a love message), add your content, preview it and send the link by WhatsApp or Instagram. Your partner opens it in a browser, with no app to install. Because it is a private link, you can time it to land at midnight in their time zone.",
      },
      { type: "h3", id: "voice-notes", text: "A bundle of voice notes" },
      {
        type: "p",
        text: "Record ten short voice notes, labelled for different moments: “Open when you wake up”, “Open when you have had a bad day”, “Open when you miss me”. Voices carry warmth that text does not. Keep each note under a minute, and speak the way you would speak if you were next to them.",
      },
      { type: "h3", id: "letters-open-when", text: "“Open when” letters" },
      {
        type: "p",
        text: "These are classic for a reason. Write letters for specific moments: a stressful week, a birthday, a lonely evening. Send them as a set of documents or messages, labelled clearly. Your partner can open them as and when needed, and you will have effectively sent a gift that works for months.",
      },
      {
        type: "tip",
        text: "If you are unsure what to write when you miss someone, start with one specific thing you noticed this week that reminded you of them. It is easier than writing “I miss you” in the abstract.",
      },
      {
        type: "cta",
        label: "Send a missing-you surprise",
        href: "/create?occasion=missing-you",
        note: "Add your photos and words, preview it, and send a private link.",
      },
      { type: "h2", id: "gifts-to-do-together", text: "Gifts to do together" },
      { type: "h3", id: "virtual-date-kit", text: "A virtual date, planned by you" },
      {
        type: "p",
        text: "Plan an evening in detail: the menu both of you will cook, the film you will watch in sync, the questions you will ask. Send an itinerary beforehand, and order a small delivery to their door, such as dessert or flowers, at the time the date starts. The planning is the gift.",
      },
      { type: "h3", id: "shared-playlist-and-watchlist", text: "A shared playlist or watchlist" },
      {
        type: "p",
        text: "Create a playlist you both add to, and a watchlist of films or series to see together, each with an agreed viewing night. They give you recurring points of contact that are not just “How was your day?”",
      },
      { type: "h3", id: "online-games-and-quizzes", text: "Games and quizzes" },
      {
        type: "p",
        text: "A custom quiz about the two of you, a cooperative game, or a shared puzzle can make a call feel like an activity rather than a duty. Choose games with low setup effort, because technical hurdles dampen a romantic evening quickly.",
      },
      { type: "h3", id: "learn-something-together", text: "Learn something together" },
      {
        type: "p",
        text: "Choose a short online course, a language, or a recipe series, and set aside time weekly. It gives you shared progress and something new to talk about. Pick something with light commitment to start, such as a four-week course.",
      },
      { type: "h2", id: "gifts-to-keep", text: "Gifts to keep" },
      { type: "h3", id: "photo-timeline", text: "A photo and message timeline" },
      {
        type: "p",
        text: "Gather the pictures you have of the two of you, arrange them chronologically, and add one line to each. Present it as a shared album, a short video or a reveal page. It becomes a record that can be reopened on tough days.",
      },
      { type: "h3", id: "countdown", text: "A countdown to your next meeting" },
      {
        type: "p",
        text: "If you know when you will next meet, create a countdown with a small message or photo for each day or week. It shifts attention from the distance to the reunion. Even a simple shared note with a daily line does the job.",
      },
      { type: "h3", id: "video-from-people", text: "A video from the people who know you" },
      {
        type: "p",
        text: "Ask friends and family from both sides to record a short clip each, with a memory or a message. Combine them into one video. The partner who is far away sees that they belong to a wider circle, which can be comforting.",
      },
      { type: "h3", id: "physical-plus-digital", text: "A small physical gift with a digital layer" },
      {
        type: "p",
        text: "If you can ship something small, include a card with a link to a message page or a recorded video. The physical item makes it tangible and the digital part makes it personal. Check delivery times and customs rules well in advance.",
      },
      { type: "h2", id: "time-zones-and-timing", text: "Time zones and timing" },
      {
        type: "p",
        text: "Timing is half the gift in a long-distance relationship. A few habits help.",
      },
      {
        type: "ul",
        items: [
          "Work out the local time for your partner and schedule against that, not your own clock. A surprise that arrives at 3 am because you forgot the difference is a poor one.",
          "Choose a moment when they are free. Check their schedule if you can, without giving away the surprise.",
          "Keep a backup. Phones die and networks drop. Send the message at a time you can follow up, and have a second option ready.",
          "Think about how they will open it. If they share a room or a house, a private message may need a quiet moment. Add a note to the link, such as “Open when you have a few minutes alone”.",
        ],
      },
      { type: "h2", id: "common-pitfalls", text: "Common pitfalls" },
      {
        type: "ul",
        items: [
          "Sending too many things at once. A single, well-considered gift lands better than a flood of messages.",
          "Making it only about missing each other. Include something to look forward to, such as a plan for your next meeting.",
          "Over-engineering. A complicated virtual date with five apps will fall apart. Keep it simple.",
          "Ignoring their circumstances. If they are busy with exams or work, keep the gift light, and avoid creating pressure to respond.",
          "Treating digital as a substitute for communication. A gift supplements your regular conversation, it does not replace it.",
        ],
      },
      {
        type: "p",
        text: "For anniversaries apart, our list of romantic anniversary surprise ideas has options you can adapt. And if a message needs to carry something more serious, our guide on writing a heartfelt apology message covers how to say the harder things well.",
      },
      {
        type: "cta",
        label: "Create a surprise for them",
        href: "/create?occasion=i-love-you",
      },
    ],
    faqs: [
      {
        question: "What is the most thoughtful digital gift for a long-distance partner?",
        answer:
          "Something specific to the two of you: a personalised reveal with your photos and words, a bundle of voice notes, or a set of “open when” letters. Specific details matter more than the format.",
      },
      {
        question: "How do I make a long-distance birthday feel special?",
        answer:
          "Combine a surprise at the right time in their time zone, such as a personalised reveal at midnight, a delivery to their door, and a long video call. Add messages from friends if you can.",
      },
      {
        question: "Are digital gifts less meaningful than physical ones?",
        answer:
          "Not when they are personal. A physical gift can be generic. A message built from your shared memories is not. Many couples combine a small physical item with a digital layer.",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 6. How to write a heartfelt apology message
  // ---------------------------------------------------------------------------
  {
    slug: "how-to-write-a-heartfelt-apology-message",
    title: "How to Write a Heartfelt Apology Message",
    description:
      "A practical guide to writing a sincere apology message: what to include, what to avoid, templates for partners and friends, and how to follow up after you send it.",
    h1: "How to Write a Heartfelt Apology Message",
    publishedAt: "2026-11-30",
    updatedAt: "2026-11-30",
    author: BLOG_AUTHOR,
    readingMinutes: 9,
    primaryKeyword: "heartfelt apology message",
    tags: ["apology", "sorry", "relationships", "communication"],
    occasionIds: ["sorry"],
    relatedLandingSlugs: ["apology-message", "love-letter", "friendship-surprise", "online-love-letter"],
    relatedArticleSlugs: [
      "digital-gifts-for-long-distance-relationships",
      "romantic-anniversary-surprise-ideas",
      "create-personalised-online-birthday-surprise",
    ],
    toc: [
      { id: "before-you-write", label: "Before you write" },
      { id: "what-a-good-apology-contains", label: "What a good apology contains" },
      { id: "what-to-avoid", label: "What to avoid" },
      { id: "templates", label: "Templates you can adapt" },
      { id: "choosing-the-channel", label: "Choosing how to send it" },
      { id: "after-you-send", label: "After you send it" },
    ],
    body: [
      {
        type: "p",
        text: "Most apologies fail not because the person did not care, but because the message focused on the wrong thing. It explained, defended or hoped for quick forgiveness. A sincere apology does something simpler: it shows that you understand what happened, how it affected the other person, and what you will do differently.",
      },
      {
        type: "p",
        text: "This guide shows you how to write that kind of message. It is useful for partners, friends, parents, siblings and colleagues, and it includes templates you can adapt. It will not guarantee forgiveness, because nobody can promise that. It will help you say sorry in a way that deserves to be heard.",
      },
      { type: "h2", id: "before-you-write", text: "Before you write" },
      {
        type: "p",
        text: "The most important work happens before you type a word. Take a little time to answer these questions honestly, for yourself.",
      },
      {
        type: "ol",
        items: [
          "What exactly did I do, or fail to do? Name it plainly. If you cannot describe it in one sentence, you are not ready to apologise yet.",
          "How did it affect them? Think from their side. What did they feel, lose or have to deal with because of it?",
          "What was my part? Even if the situation was complicated, identify the piece that belongs to you.",
          "What do I want from this message? If the honest answer is “to stop feeling guilty” or “to make them forgive me”, pause. An apology is for the other person, not for your relief.",
          "Is now the right moment? If emotions are high, a short note that says you want to talk when they are ready may be better than a long message today.",
        ],
      },
      {
        type: "tip",
        text: "Write your first draft and do not send it. Come back after a few hours or a night's sleep and remove every sentence that explains or defends you. What remains is usually closer to an apology.",
      },
      { type: "h2", id: "what-a-good-apology-contains", text: "What a good apology contains" },
      {
        type: "p",
        text: "Most effective apologies include the same five elements, in roughly this order.",
      },
      { type: "h3", id: "say-sorry-clearly", text: "1. A clear “I'm sorry”" },
      {
        type: "p",
        text: "Begin directly. “I'm sorry for what I said at dinner” is much stronger than “I'm sorry if you felt hurt”. Do not bury the apology in a long introduction.",
      },
      { type: "h3", id: "name-what-you-did", text: "2. A specific naming of what you did" },
      {
        type: "p",
        text: "Describe the behaviour precisely: “I was dismissive when you told me about your day, and I looked at my phone while you were talking.” This tells them you actually understand. Vague wording such as “I was wrong” or “for everything” can feel like avoidance.",
      },
      { type: "h3", id: "acknowledge-impact", text: "3. An acknowledgement of the impact" },
      {
        type: "p",
        text: "Show that you have thought about how it felt on their side: “I can see that it made you feel unimportant, and that you had been waiting to share that for days.” You do not need to be dramatic. You need to be accurate.",
      },
      { type: "h3", id: "take-responsibility", text: "4. Responsibility, without excuses" },
      {
        type: "p",
        text: "You can give context, but keep it short and do not use it as a shield. “I was stressed about work, but that doesn't excuse how I spoke to you” takes responsibility. “I only said it because you…” does not.",
      },
      { type: "h3", id: "say-what-changes", text: "5. What you will do differently" },
      {
        type: "p",
        text: "This is the part that gives an apology weight. Make a small, concrete commitment you can keep: “From now on, I will put my phone away when we are talking.” Avoid grand promises such as “I will never do it again”, which you may not be able to guarantee. You can add a gentle line at the end that leaves room for them: “Whenever you are ready to talk, I will be here.”",
      },
      { type: "h2", id: "what-to-avoid", text: "What to avoid" },
      {
        type: "ul",
        items: [
          "“I'm sorry if…” This conditional wording suggests that the problem lies in how they reacted, not in what you did.",
          "“I'm sorry, but…” Anything after “but” cancels what came before it.",
          "Long explanations. Context is fine in a sentence. Paragraphs of explanation read as defence.",
          "Blame-sharing. Even when they also made mistakes, an apology is not the place to list them. That is a separate conversation.",
          "Asking for forgiveness in the message. “Please forgive me” puts pressure on them. Let them take the time they need.",
          "Over-the-top gestures. A grand gift or public declaration, without a real apology, can feel like an attempt to skip the difficult part.",
          "Repeating the message. If you have apologised sincerely, sending five follow-ups in an hour will make things worse.",
        ],
      },
      {
        type: "cta",
        label: "Create a heartfelt apology",
        href: "/create?occasion=sorry",
        note: "Write your words, add photos if they help, preview it, then send a private link.",
      },
      { type: "h2", id: "templates", text: "Templates you can adapt" },
      {
        type: "p",
        text: "Use these as a skeleton, not a script. Replace the details with your own, and adjust the language to the way you speak.",
      },
      { type: "h3", id: "template-partner", text: "To a partner" },
      {
        type: "p",
        text: "“I'm sorry for the way I spoke to you last night. I raised my voice and brushed off what you were saying instead of listening. I can see that it made you feel unheard, especially after the week you have had. I was tired and stressed, but that is not a reason to take it out on you. I will work on pausing before I respond when I am frustrated. I would like to talk when you feel ready, and I'll listen.”",
      },
      { type: "h3", id: "template-friend", text: "To a friend" },
      {
        type: "p",
        text: "“I owe you an apology. I cancelled on you at the last minute for the third time, and I did not even call. I know that must have felt like I did not value your time, and that is not true, but I understand why it looked that way. I'm sorry. I would like to make it up properly. If you are willing, I will plan a day around what suits you, and I will be there on time.”",
      },
      { type: "h3", id: "template-family", text: "To a parent or sibling" },
      {
        type: "p",
        text: "“I have been thinking about what I said at the family dinner. It was unfair, and it was said in front of everyone, which made it worse. I'm sorry. I know you have done a lot for me, and I did not show respect for that. I am not asking you to forget it quickly. I just wanted you to know that I regret it and that I will speak to you more carefully.”",
      },
      { type: "h3", id: "template-forgotten-occasion", text: "After missing something important" },
      {
        type: "p",
        text: "“I forgot your birthday, and I'm truly sorry. It was not because you do not matter to me. I let work take over and I did not check the date. I know it hurt, and you deserved better. I would like to make it up to you with a proper celebration, and I have set reminders so I never miss it again.”",
      },
      {
        type: "tip",
        text: "If your apology is long, put the clearest “I'm sorry” in the first line. Many people will read the opening and decide how to feel about the rest.",
      },
      { type: "h2", id: "choosing-the-channel", text: "Choosing how to send it" },
      {
        type: "p",
        text: "The right channel depends on the seriousness of the situation, the other person's preferences and how you normally communicate.",
      },
      {
        type: "ul",
        items: [
          "In person or by call: best for serious hurts, if the other person is willing. Your tone and presence matter. Consider sending a short message first to ask whether they are open to talking.",
          "A handwritten letter: suitable when you want them to be able to read and reread at their own pace. It signals effort.",
          "A text or chat message: suitable for smaller issues, or when they have asked for space and you want to show respect without pressure. Keep it short and clear.",
          "A private digital page: useful when the words matter and you cannot be there, or when you want to add something personal, such as photos from happier times. Wishora offers an apology occasion with a calm tone and a private link, so the message can be opened without being broadcast. It should carry real words, not replace them.",
        ],
      },
      {
        type: "p",
        text: "Avoid public channels, such as social media posts or group chats. A private apology respects the other person's dignity.",
      },
      { type: "h2", id: "after-you-send", text: "After you send it" },
      {
        type: "p",
        text: "Sending the message is not the end of the apology. What you do afterwards shows whether you meant it.",
      },
      {
        type: "ul",
        items: [
          "Give them time. Do not expect an immediate answer. Silence is not always rejection, and people often need time to process.",
          "Do not chase. One clear message is better than several. If they have asked for space, respect it.",
          "Listen when they are ready. They may have more to say than your message covered. Hear it without defending.",
          "Keep the commitment you made. If you said you would listen more, do it consistently over the next weeks. Actions repair trust more than words.",
          "Accept that forgiveness is theirs to give. You can apologise well and still not receive the response you hoped for. That does not mean the apology was wasted.",
        ],
      },
      {
        type: "p",
        text: "If the relationship is long-distance, where an apology cannot be delivered in person, our guide on digital gifts for long-distance relationships covers ways to follow up thoughtfully. And once things are repaired, a small celebration, such as the ideas in our romantic anniversary surprise guide, can help mark a fresh start.",
      },
      {
        type: "cta",
        label: "Write your apology",
        href: "/create?occasion=sorry",
      },
    ],
    faqs: [
      {
        question: "How long should an apology message be?",
        answer:
          "Usually between 100 and 250 words. It should be long enough to name what happened and how it affected them, and short enough that it does not turn into a defence.",
      },
      {
        question: "Should I apologise if I think we were both at fault?",
        answer:
          "Yes, for your part, and only your part. Apologise for what you did without listing what they did. The rest can be a separate conversation when emotions are calmer.",
      },
      {
        question: "What if they do not reply?",
        answer:
          "Give them time and avoid sending repeated messages. If a reasonable time has passed, a short, calm follow-up that does not demand a response is acceptable. Forgiveness cannot be rushed.",
      },
      {
        question: "Is it okay to apologise by text?",
        answer:
          "For small matters, yes. For serious ones, it is better to speak in person or send a thoughtful letter or private message. Where possible, follow up with a conversation.",
      },
    ],
  },
];

export function getArticle(slug: string): BlogArticle | undefined {
  return BLOG_ARTICLES.find((article) => article.slug === slug);
}

/** All articles, newest first (by publish date, then update date). */
export function listArticles(): BlogArticle[] {
  return [...BLOG_ARTICLES].sort((a, b) => {
    if (a.publishedAt !== b.publishedAt) return a.publishedAt < b.publishedAt ? 1 : -1;
    if (a.updatedAt !== b.updatedAt) return a.updatedAt < b.updatedAt ? 1 : -1;
    return 0;
  });
}
