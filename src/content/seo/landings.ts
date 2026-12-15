/**
 * SEO landing page content for Wishora (wishora.in).
 *
 * Facts used here are taken from the product itself:
 *  - Mini ₹49: animated reveal, names, message (up to 400 characters), reveal style, private link. No photos.
 *  - Premium ₹99: everything in Mini + 1 photo in a Polaroid frame, ambient music, extra animations,
 *    and a "together for N days" counter on occasions that ask for a since-date (anniversary,
 *    i-love-you, friendship, proposal, missing-you).
 *  - Ultimate ₹199: everything in Premium + up to 5 photos, custom song upload, scheduled unlock
 *    (5 minutes to 365 days ahead), a finale animation and a longer reveal.
 *  - Reveal styles: "gift" (floating gift box, tap to open) and "letter" (sealed envelope, letter writes itself).
 *    The optional closing question belongs to the letter reveal (up to 120 characters).
 *  - Recipients open a private link: no app, no login. Senders preview before paying.
 *  - Unpaid drafts are deleted after 48 hours. Paid surprises stay available for 365 days.
 *  - Photos: JPEG, PNG or WebP, up to 5 MB each.
 *
 * No testimonials, ratings or traffic claims are made anywhere in this file.
 */

export type LandingFaq = { question: string; answer: string };
export type LandingSection = { heading: string; body: string[] };
export type LandingPage = {
  slug: string;
  title: string; // SEO title without brand suffix
  description: string; // meta description ~150-160 chars
  h1: string;
  eyebrow: string;
  intro: string[]; // 2-3 paragraphs
  occasionId:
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
    | null;
  packageHint?: "mini" | "premium" | "ultimate";
  primaryKeyword: string;
  secondaryKeywords: string[];
  ctaLabel: string;
  sections: LandingSection[]; // How it works, what they open, personalisation, why Wishora — UNIQUE per page
  faqs: LandingFaq[]; // 4-6 genuinely useful FAQs
  relatedSlugs: string[]; // other landing slugs
  relatedBlogSlugs?: string[]; // optional blog article slugs if known
  exampleIds?: string[]; // from EXAMPLE_GIFTS ids
};

export const LANDING_PAGES: LandingPage[] = [
  /* ------------------------------------------------------------------ */
  /* 1. birthday-surprise                                                */
  /* ------------------------------------------------------------------ */
  {
    slug: "birthday-surprise",
    title: "Birthday Surprise Online: Personalised Digital Gift",
    description:
      "Plan a birthday surprise online from ₹49. Add their name, your message and photos, preview it, then send a private link on WhatsApp. No app needed to open.",
    h1: "Birthday Surprise Online, Made Personal and Sent in Minutes",
    eyebrow: "Birthday surprises",
    intro: [
      "Birthdays have a way of sneaking up on us. Maybe you are in another city, maybe the cake order fell through, or maybe you simply want the day to feel a little more thought-through than a forwarded greeting. A personalised birthday surprise on Wishora gives you something they can open on their phone, with their name on it and your words inside.",
      "Your person taps a floating gift box, confetti bursts, and a birthday cake with candles appears before your message writes itself out. It is made for the moment they open it, not recycled from a template they have seen forty times on their family group.",
      "You choose the package, write the message, preview exactly what they will see, and only then pay. Then you share a private link wherever you normally talk to them. Starts at ₹49.",
    ],
    occasionId: "birthday",
    packageHint: "premium",
    primaryKeyword: "birthday surprise online",
    secondaryKeywords: [
      "online birthday surprise",
      "digital birthday gift",
      "personalised birthday surprise",
      "birthday surprise link",
      "last minute birthday gift online",
    ],
    ctaLabel: "Create a birthday surprise",
    sections: [
      {
        heading: "How a Wishora birthday surprise works",
        body: [
          "Pick Birthday, choose Mini, Premium or Ultimate, and pick the gift-box reveal (or the sealed-letter reveal if you want something quieter). Add your name, theirs and your message. You can write up to 400 characters, which is roughly the length of a good voice note transcribed.",
          "Check the live preview, pay securely through Razorpay, and you get a private link. Send it on WhatsApp, Instagram or SMS. Nothing is visible to anyone until payment is confirmed, so you are not left with a half-finished page floating around.",
        ],
      },
      {
        heading: "What they open on their birthday",
        body: [
          "The birthday experience opens with a gift box that floats on screen. When they tap it, confetti goes off and a cake with candles appears, followed by a headline with their name and your message typed out line by line.",
          "With Premium, a photo of the two of you sits in a Polaroid frame. With Ultimate you can add up to five photos as a small gallery, plus a finale animation for the last moment. It plays on any phone browser, so your aunt in Pune and your cousin in Dubai can both open it without installing anything.",
        ],
      },
      {
        heading: "Make the message sound like you",
        body: [
          "The best birthday messages are specific. Instead of 'Wishing you a very happy birthday', try mentioning the thing only you two would know: the terrible dance at your cousin's wedding, the way they always remember your chai order.",
          "A simple structure that works inside 400 characters: one line about what you noticed this year, one line about what they mean to you, and one line about what you wish for them. Read it aloud once. If it sounds like something you would actually say, it is ready.",
        ],
      },
      {
        heading: "Timing it for midnight or the morning",
        body: [
          "If you want the surprise to arrive exactly at 12:00 am, or when they wake up, the Ultimate package lets you schedule an unlock time. Until then your recipient sees only a countdown, so even if you send the link early they cannot peek.",
          "Scheduled unlocks must be at least five minutes ahead and up to a year away, which also works nicely if you want to set up a birthday surprise weeks in advance and stop worrying about forgetting.",
        ],
      },
      {
        heading: "Why Wishora for birthdays",
        body: [
          "It is a digital gift built for feelings rather than a generic e-card. Every surprise carries the recipient's name, your message and a theme designed for birthdays specifically. There is no account for the recipient to create and no app to install.",
          "Your surprise stays available for 365 days after payment, so they can reopen it on the next birthday if they like. After that it is permanently deleted.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I send a birthday surprise to someone in another city or country?",
        answer:
          "Yes. The surprise is a private link that opens in any modern phone or laptop browser, so distance does not matter. You send the link yourself on WhatsApp, Instagram, email or SMS, whichever you usually use with them.",
      },
      {
        question: "Which package is best for a birthday?",
        answer:
          "Mini (₹49) is a sweet text-only reveal. Premium (₹99) adds a photo in a Polaroid frame and extra animations, which is the sweet spot for most people. Ultimate (₹199) adds up to five photos, a finale animation and the option to schedule the unlock for midnight or morning.",
      },
      {
        question: "Can I see the surprise before I pay?",
        answer:
          "Yes, the builder shows a preview of the exact experience your recipient will open before the payment step. If you do not pay, the unpaid draft and any uploaded photos are deleted automatically after 48 hours.",
      },
      {
        question: "Will they need to download an app or create an account?",
        answer:
          "No. They tap the link and it opens in their browser. There is no app and no login for the person receiving the surprise.",
      },
      {
        question: "How long does the birthday surprise stay available?",
        answer:
          "Paid surprises stay available for 365 days after payment (or after the unlock time for scheduled ones). After that, the names, message and photos are permanently deleted.",
      },
    ],
    relatedBlogSlugs: ["create-personalised-online-birthday-surprise", "unique-birthday-surprise-ideas-for-girlfriend", "digital-birthday-surprise-for-boyfriend"],
    relatedSlugs: [
      "birthday-surprise-for-girlfriend",
      "birthday-surprise-for-boyfriend",
      "birthday-surprise-for-wife",
      "birthday-surprise-for-husband",
      "personalised-digital-gifts",
      "friendship-surprise",
    ],
    exampleIds: ["riya-birthday"],
  },

  /* ------------------------------------------------------------------ */
  /* 2. birthday-surprise-for-girlfriend                                 */
  /* ------------------------------------------------------------------ */
  {
    slug: "birthday-surprise-for-girlfriend",
    title: "Birthday Surprise for Girlfriend: Personalised Online Gift",
    description:
      "A birthday surprise for your girlfriend that feels like you. Add her name, a photo and your words, preview it, and send a private link. Starts at ₹49.",
    h1: "Birthday Surprise for Girlfriend She'll Actually Keep",
    eyebrow: "For your girlfriend",
    intro: [
      "Girlfriend birthdays come with pressure: the plan, the gift, the message, the photo. If you are doing a cake and dinner, the digital surprise can be the part she opens first thing in the morning, before you even meet. If you are in a long-distance relationship, it can be the main event.",
      "On Wishora you build a small animated experience with her name, your message and a photo of the two of you. She taps a floating gift box, confetti goes off, and your words appear one line at a time. It is the kind of thing people screenshot and send to their best friend with three crying-laughing emojis.",
      "You preview it before paying, and nothing goes live until you do. Mini starts at ₹49.",
    ],
    occasionId: "birthday",
    packageHint: "premium",
    primaryKeyword: "birthday surprise for girlfriend",
    secondaryKeywords: [
      "birthday gift for girlfriend online",
      "romantic birthday surprise for girlfriend",
      "long distance birthday surprise for girlfriend",
      "birthday wish for girlfriend",
      "digital birthday gift for girlfriend",
    ],
    ctaLabel: "Create her birthday surprise",
    sections: [
      {
        heading: "How to set it up in about five minutes",
        body: [
          "Choose Birthday, pick a package, and select the gift reveal for something playful or the letter reveal if you want it more romantic. Add her name and yours, write your message, and upload a photo if your package includes one.",
          "Preview it on your own phone first, since that is where she will most likely open it. When you are happy, pay and copy the private link.",
        ],
      },
      {
        heading: "What she sees when she opens it",
        body: [
          "A gift box floats on a warm birthday-coloured background. She taps it, confetti bursts, a cake with candles appears, and a headline with her name leads into your message. A Premium surprise also shows your photo in a Polaroid frame, so it feels like a snapshot pulled out of a drawer.",
          "With Ultimate, you can put up to five photos in a gallery: the first trip, a silly selfie, the one where she is pretending not to smile. A finale animation closes the experience.",
        ],
      },
      {
        heading: "What to write when you are not a poet",
        body: [
          "You do not need a sonnet. Start with something you genuinely love about her that she may not hear often: how she handles a bad day, how she remembers everyone's birthdays but hers, how she laughs before the end of her own joke.",
          "Then add one line about what you want for her this year. Keep her nickname if you have one. Four sentences is plenty, and the 400-character limit actually helps because it stops you from over-explaining.",
        ],
      },
      {
        heading: "Making the surprise land at the right moment",
        body: [
          "If you want her phone to light up at midnight, choose Ultimate and schedule the unlock for 12:00 am. She will see a countdown until then, so even if she gets the link at 9 pm, the surprise itself waits.",
          "Pair it with whatever you already planned: flowers delivered to her office, a table booked, a cake hidden in the fridge. The digital surprise carries the words, and the rest carries the day.",
        ],
      },
      {
        heading: "Why it works better than a plain wish",
        body: [
          "A birthday text from you is expected. A little experience with her name, your photo and your own words is something she did not see coming, and it starts at just ₹49.",
          "Your surprise stays available for 365 days, so she can open it again on a bad day, or next birthday.",
        ],
      },
    ],
    faqs: [
      {
        question: "Which package should I pick for my girlfriend's birthday?",
        answer:
          "Premium at ₹99 is a good default because it adds a photo of the two of you in a Polaroid frame. Pick Ultimate at ₹199 if you want up to five photos or want it to unlock at midnight. Mini at ₹49 works if you would rather let a heartfelt message do the talking.",
      },
      {
        question: "Can I make it a surprise if we share a phone or social accounts?",
        answer:
          "The surprise is just a private link, so you control when and where it is sent. For extra control, schedule the unlock time with Ultimate so she only sees a countdown until the moment you chose.",
      },
      {
        question: "Can I use it for a long-distance birthday?",
        answer:
          "Yes, it works well for that. She can open it in any browser on any phone, and you can pair it with a video call at the exact time it unlocks so you are both there when she sees it.",
      },
      {
        question: "What kind of photos can I upload?",
        answer:
          "JPEG, PNG or WebP files up to 5 MB each. Premium includes one photo and Ultimate includes up to five.",
      },
      {
        question: "Can she reply or react inside the surprise?",
        answer:
          "The surprise is a one-way gift from you to her, so there is nothing for her to type inside it. Her reaction usually happens where you shared the link, like your WhatsApp chat or a call.",
      },
    ],
    relatedBlogSlugs: ["unique-birthday-surprise-ideas-for-girlfriend", "create-personalised-online-birthday-surprise"],
    relatedSlugs: [
      "birthday-surprise",
      "birthday-surprise-for-boyfriend",
      "love-letter",
      "online-love-letter",
      "missing-you-message",
      "anniversary-surprise",
    ],
    exampleIds: ["riya-birthday"],
  },

  /* ------------------------------------------------------------------ */
  /* 3. birthday-surprise-for-boyfriend                                  */
  /* ------------------------------------------------------------------ */
  {
    slug: "birthday-surprise-for-boyfriend",
    title: "Birthday Surprise for Boyfriend: Digital Gift He'll Love",
    description:
      "Not sure what to gift your boyfriend? Make a personalised digital birthday surprise with your message and photos. Preview first, share a private link. From ₹49.",
    h1: "Birthday Surprise for Boyfriend, Minus the Cringe",
    eyebrow: "For your boyfriend",
    intro: [
      "Ask a boyfriend what he wants for his birthday and the answer is usually 'nothing, just come over'. That is a hard brief. A watch he will not wear or a shirt that does not fit feels like effort in the wrong direction.",
      "A personalised digital surprise is a different kind of gift. It is small, it is funny or sweet depending on how you write it, and it lets you say the things you do not manage to say over dinner. He opens it on his phone, taps a gift box, and your message appears with his name on it.",
      "You decide how soppy it gets. Keep it short and teasing, or let one honest paragraph through. Preview before you pay, from ₹49.",
    ],
    occasionId: "birthday",
    packageHint: "mini",
    primaryKeyword: "birthday surprise for boyfriend",
    secondaryKeywords: [
      "birthday gift for boyfriend online",
      "digital birthday gift for boyfriend",
      "birthday wishes for boyfriend",
      "unique birthday surprise for boyfriend",
      "birthday gift for boyfriend who has everything",
    ],
    ctaLabel: "Create his birthday surprise",
    sections: [
      {
        heading: "A gift for the guy who says he wants nothing",
        body: [
          "The trick with a hard-to-gift boyfriend is to make something that cannot be returned, cannot be outgrown and does not take up shelf space. A digital surprise sits on his phone, he can reopen it for 365 days, and it only costs you your time to write a few honest lines.",
          "It also pairs well with a physical gift. Hand over the watch, then send the link for the part that actually matters.",
        ],
      },
      {
        heading: "What he sees on screen",
        body: [
          "He taps the link and a gift box floats in front of him. One tap, confetti, a cake, and a headline with his name followed by your message typed out. It is playful and quick, so even a guy who does not love sentimental things will get through it without squirming.",
          "If you pick Premium, you add a photo in a Polaroid frame. Pick a good one: his terrible concert selfie or the trip where he got lost and refused to admit it.",
        ],
      },
      {
        heading: "How to write it without being cheesy",
        body: [
          "Start with a joke only you two would get. Follow with one real line, such as 'You make bad days easier and I do not say that enough.' End with a wish. That mix of teasing and honesty is easier for most guys to receive than three paragraphs of poetry.",
          "Skip the generic lines. 'Happy birthday to the best boyfriend' says nothing. 'Happy birthday to the man who still thinks he is a good navigator' says everything.",
        ],
      },
      {
        heading: "Gift reveal or letter reveal?",
        body: [
          "The gift box reveal is lighter and more celebratory, so it suits most birthdays. The letter reveal opens a sealed envelope and writes your message out like a letter, and you can end it with a closing question like 'Ready for another year of me?'. That question can be up to 120 characters.",
          "If he is a joker, use the gift reveal. If you are celebrating a milestone like his 25th or 30th, the letter might feel more fitting.",
        ],
      },
      {
        heading: "Keep it affordable, keep it personal",
        body: [
          "Mini at ₹49 is enough for a message-only surprise. Premium at ₹99 adds a photo, and Ultimate at ₹199 lets you add up to five photos and schedule the unlock for midnight, so his phone buzzes the moment his birthday begins.",
          "There is no app for him to install and no account to create. He just taps the link you send.",
        ],
      },
    ],
    faqs: [
      {
        question: "What if my boyfriend is not into sentimental stuff?",
        answer:
          "Write it your way. Humour works inside the 400-character message limit, and the gift reveal is celebratory rather than mushy. The experience is a short, light tap-and-open, not a long movie.",
      },
      {
        question: "Can I send it as a joke and a real gift together?",
        answer:
          "Yes. Plenty of people send the digital surprise alongside a physical gift. The message can be funny and still have one honest line in it.",
      },
      {
        question: "Can I schedule it for midnight?",
        answer:
          "Yes, with the Ultimate package at ₹199. You choose the date and time and he sees a countdown until then. The unlock time has to be at least five minutes ahead and no more than 365 days away.",
      },
      {
        question: "How do I send it to him?",
        answer:
          "After payment you get a private link. Paste it in WhatsApp, Instagram, SMS or email, whichever you usually use with him.",
      },
      {
        question: "Does he need to log in or install anything?",
        answer:
          "No. He opens the link in his phone browser and the surprise plays straight away.",
      },
    ],
    relatedBlogSlugs: ["digital-birthday-surprise-for-boyfriend", "create-personalised-online-birthday-surprise"],
    relatedSlugs: [
      "birthday-surprise",
      "birthday-surprise-for-girlfriend",
      "birthday-surprise-for-husband",
      "friendship-surprise",
      "personalised-digital-gifts",
      "thank-you-message",
    ],
    exampleIds: ["riya-birthday"],
  },

  /* ------------------------------------------------------------------ */
  /* 4. birthday-surprise-for-wife                                       */
  /* ------------------------------------------------------------------ */
  {
    slug: "birthday-surprise-for-wife",
    title: "Birthday Surprise for Wife: A Personal Digital Gift",
    description:
      "Surprise your wife on her birthday with a personalised digital gift: her name, your words, your photos. Preview before paying, share a private link. From ₹49.",
    h1: "Birthday Surprise for Wife That Says What Daily Life Doesn't",
    eyebrow: "For your wife",
    intro: [
      "After a few years of marriage, birthdays can slip into routine: a cake, a card, a dinner out if the schedule allows. Meanwhile she is the person who remembers everyone else's dates, runs the house calendar and absorbs the small stresses nobody sees.",
      "A birthday surprise from you does not need to be extravagant to land. A personalised digital gift lets you say the thing you keep meaning to say, and lets her open it when she has a quiet minute: a gift box, confetti, a cake, and a message written for her.",
      "It works whether you are in the same house or travelling for work. Preview first, then pay from ₹49.",
    ],
    occasionId: "birthday",
    packageHint: "premium",
    primaryKeyword: "birthday surprise for wife",
    secondaryKeywords: [
      "birthday gift for wife online",
      "birthday wishes for wife",
      "romantic birthday surprise for wife",
      "digital birthday gift for wife",
      "birthday surprise for wife when you are away",
    ],
    ctaLabel: "Create her birthday surprise",
    sections: [
      {
        heading: "A birthday gift about her, not about the occasion",
        body: [
          "Most wives can tell the difference between a gift bought in a hurry and a gift that shows you were paying attention. The second kind does not have to cost more. It needs specifics: what she did this year, what you noticed, what you are grateful for.",
          "That is why this surprise is built around your own message and her name rather than a pre-written greeting. You write what you mean, and the experience wraps it nicely.",
        ],
      },
      {
        heading: "What she opens",
        body: [
          "She taps a floating gift box and confetti bursts. A cake with candles appears, followed by a birthday headline with her name and your message. With Premium, a photo sits in a Polaroid frame: a wedding picture, a recent holiday, or a candid you took when she was not looking.",
          "With Ultimate you can add up to five photos, which makes a nice small gallery of the years you have been together, plus a finale animation to close it.",
        ],
      },
      {
        heading: "Ideas for what to say",
        body: [
          "Name one thing she handled this year that you did not say thank you for. Name one small habit of hers you love. Add one thing you want to do together in the coming year, such as a trip or a quiet weekend.",
          "If you have been married a while, it is fine to be plain. 'I see how much you carry, and I am grateful' is more moving than a poem lifted from the internet. You have up to 400 characters, so choose each line.",
        ],
      },
      {
        heading: "For when you are travelling or busy",
        body: [
          "If you are travelling on her birthday, Ultimate lets you schedule the unlock so the surprise arrives at the right time even if your day gets hectic. Set it a few days ahead and it takes care of itself, and she will see a countdown until it opens.",
          "Then call her when it unlocks. The surprise carries your words, and your voice carries the rest.",
        ],
      },
      {
        heading: "Why it works for long marriages and new ones",
        body: [
          "It is private, it is personal and it does not need her to download or sign up for anything. She can reopen it for 365 days after payment, which makes it a small keepsake too.",
          "Start with Mini at ₹49 if the message is the gift, or choose Premium at ₹99 for the photo.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is this suitable if we have been married for many years?",
        answer:
          "Yes. A plain, honest message works well in long marriages. The experience is celebratory without being over the top, and you control every word of the message.",
      },
      {
        question: "Can I add a family photo or a wedding photo?",
        answer:
          "Yes, with Premium (one photo) or Ultimate (up to five photos). Photos can be JPEG, PNG or WebP up to 5 MB each.",
      },
      {
        question: "Can I send it to her while I am away from home?",
        answer:
          "Yes. It is a private link you can share on WhatsApp or any app. With Ultimate you can also schedule the unlock for the exact date and time you choose.",
      },
      {
        question: "Can the surprise be in Hindi or another language?",
        answer:
          "You write the message yourself, so you can write it in whichever language you speak with her. Try a short preview on your phone to check how it looks before paying.",
      },
      {
        question: "What happens if I start and do not finish paying?",
        answer:
          "Unpaid drafts and uploaded photos are automatically deleted after 48 hours, and nothing is visible to anyone until payment is confirmed.",
      },
    ],
    relatedBlogSlugs: ["create-personalised-online-birthday-surprise", "unique-birthday-surprise-ideas-for-girlfriend"],
    relatedSlugs: [
      "birthday-surprise-for-husband",
      "birthday-surprise",
      "anniversary-surprise-for-wife",
      "thank-you-message",
      "love-letter",
      "personalised-digital-gifts",
    ],
    exampleIds: ["riya-birthday"],
  },

  /* ------------------------------------------------------------------ */
  /* 5. birthday-surprise-for-husband                                    */
  /* ------------------------------------------------------------------ */
  {
    slug: "birthday-surprise-for-husband",
    title: "Birthday Surprise for Husband: Personalised Online Gift",
    description:
      "Give your husband a birthday surprise he can open anywhere. Add his name, your message and photos, preview, then share a private link. Starts at ₹49.",
    h1: "Birthday Surprise for Husband, Even When He Says 'No Gifts'",
    eyebrow: "For your husband",
    intro: [
      "Husbands are famously hard to buy for. He has a drawer of unused gadgets, a wardrobe he never expands, and a line ready to go: 'I do not need anything.' Meanwhile you would like to mark the day in a way that feels like you.",
      "A personalised digital surprise gets around the problem. He opens a link on his phone, taps a floating gift box, and finds a message written by you, with his name, and maybe a photo from a holiday or from the early days. It takes up no space, it cannot be returned and he can reopen it.",
      "It works whether you are across the table or across time zones. Mini starts at ₹49.",
    ],
    occasionId: "birthday",
    packageHint: "ultimate",
    primaryKeyword: "birthday surprise for husband",
    secondaryKeywords: [
      "birthday gift for husband online",
      "birthday wishes for husband",
      "romantic birthday surprise for husband",
      "digital birthday gift for husband",
      "birthday gift for husband who has everything",
    ],
    ctaLabel: "Create his birthday surprise",
    sections: [
      {
        heading: "The 'I don't need anything' problem, solved",
        body: [
          "When he says he wants nothing, he usually means he does not want you to spend on clutter. A digital surprise respects that. It costs ₹49 to ₹199, it does not need unwrapping, and what it delivers is your attention.",
          "Pair it with a favourite meal or a small physical gift if you like, and let the digital part carry the words.",
        ],
      },
      {
        heading: "What he gets to open",
        body: [
          "The birthday theme opens with a floating gift box. On tap, confetti, a cake with candles, a headline with his name and then your message written out slowly. If you add a photo with Premium, it sits in a Polaroid frame. With Ultimate you can put in up to five and finish with a special finale animation.",
          "It plays in his phone browser, so there is nothing for him to install. If he is at work, he can open it during a quiet moment between meetings.",
        ],
      },
      {
        heading: "Writing something he will reread",
        body: [
          "Husbands often do not hear what they do right. Tell him. Mention one thing he did this year that made your life easier, one thing about him you would not change, and one thing you are looking forward to doing together.",
          "Keep it grounded. If he is the kind of man who shows love by fixing the leaking tap and driving you to the airport, say thank you for that. It will mean more than a borrowed line.",
        ],
      },
      {
        heading: "Make it arrive first thing",
        body: [
          "With Ultimate, schedule the unlock for the moment his birthday starts or for when he wakes up. Until then, he only sees a countdown. It is a simple way to make sure your message is the first good thing he reads that day.",
          "You can set the unlock time anywhere from five minutes to a year ahead, so it is also useful if you know you will be travelling or buried in work on the day.",
        ],
      },
      {
        heading: "A small, private gift",
        body: [
          "The link is private to the people you share it with. It stays available for 365 days after payment, then names, message and photos are permanently deleted.",
          "If you are unsure, build the draft and preview it. Nothing is visible to anyone until you pay.",
        ],
      },
    ],
    faqs: [
      {
        question: "What if my husband is not very expressive himself?",
        answer:
          "That is fine. The surprise is a one-way gift from you. He does not need to type or reply, only open the link and enjoy it.",
      },
      {
        question: "Which package works best for a husband's birthday?",
        answer:
          "Premium at ₹99 is a good start because you can add a photo of the two of you. Choose Ultimate at ₹199 if you want a small photo gallery and a midnight or morning unlock. Mini at ₹49 works if the message itself is the gift.",
      },
      {
        question: "Can I send it to him at his office or while he is travelling?",
        answer:
          "Yes. It opens in any browser, so it works on a phone, laptop or tablet. Share the link on WhatsApp or email and he can open it wherever he is.",
      },
      {
        question: "Can we both see it together on a video call?",
        answer:
          "Yes. If you schedule the unlock time with Ultimate, you can start a video call a minute earlier and watch him open it live.",
      },
      {
        question: "Can I make changes after I pay?",
        answer:
          "Review and preview carefully before paying. Once the surprise is paid for and shared, treat it as final and check names, spellings and dates first.",
      },
    ],
    relatedBlogSlugs: ["create-personalised-online-birthday-surprise", "digital-birthday-surprise-for-boyfriend"],
    relatedSlugs: [
      "birthday-surprise-for-wife",
      "birthday-surprise",
      "anniversary-surprise-for-husband",
      "birthday-surprise-for-boyfriend",
      "thank-you-message",
      "personalised-digital-gifts",
    ],
    exampleIds: ["riya-birthday"],
  },

  /* ------------------------------------------------------------------ */
  /* 6. anniversary-surprise                                             */
  /* ------------------------------------------------------------------ */
  {
    slug: "anniversary-surprise",
    title: "Anniversary Surprise Online: Personalised Digital Gift",
    description:
      "Create an anniversary surprise with a days-together counter, your photos and a letter that writes itself. Preview first, share a private link. From ₹49.",
    h1: "Anniversary Surprise Online With Your Days Together Counted",
    eyebrow: "Anniversary surprises",
    intro: [
      "An anniversary is the one date that belongs entirely to two people. Whether it is your first or your twenty-fifth, the question is the same: how do you mark it in a way that feels like your story and not a template?",
      "A Wishora anniversary surprise opens as a sealed envelope that turns into a letter writing itself. Add a 'together since' date and Premium shows a counter of days you have been together. Add photos and they appear as framed memories. The theme is warm and quiet, with drifting petals, rather than loud and festive.",
      "You write the words, preview the result and share a private link. Mini starts at ₹49, Premium at ₹99, Ultimate at ₹199.",
    ],
    occasionId: "anniversary",
    packageHint: "premium",
    primaryKeyword: "anniversary surprise online",
    secondaryKeywords: [
      "digital anniversary gift",
      "online anniversary surprise",
      "anniversary surprise for couple",
      "long distance anniversary surprise",
      "anniversary message online",
    ],
    ctaLabel: "Create an anniversary surprise",
    sections: [
      {
        heading: "How the anniversary surprise comes together",
        body: [
          "Choose Anniversary, pick a package and add both names. Enter the date you got together (or married) so the experience can count the days. Write your message of up to 400 characters, and add a closing question like 'Would you choose me all over again?' if you use the letter reveal.",
          "Preview it, pay securely, and share the private link by WhatsApp, Instagram or whatever you two use. Nothing shows until payment is confirmed.",
        ],
      },
      {
        heading: "What your partner opens",
        body: [
          "A sealed envelope opens and a letter appears, written line by line. With Premium, a counter shows how many days you have been together, and one photo sits in a Polaroid frame. With Ultimate you can add up to five photos and a special finale animation.",
          "Petals drift in the background and the colours are deep wine and gold, so the mood is intimate rather than party-like.",
        ],
      },
      {
        heading: "Counting the days is a quiet kind of romantic",
        body: [
          "Seeing '1,096 days' written out makes a number feel real. It reminds both of you that a relationship is made of ordinary mornings as well as milestones. That is the point of the counter, and it is only available on occasions where a shared start date makes sense.",
          "If you are not sure of the exact date, use the one you both remember as the start: the first date, the engagement, the wedding.",
        ],
      },
      {
        heading: "Anniversaries at different stages",
        body: [
          "For a first anniversary, keep it light and recall the small things: the awkward first meeting, the first fight about directions. For five or ten years, add what has changed and what has stayed the same. For twenty-five years or more, a gallery of photos from different decades says more than any paragraph.",
          "If you are apart on the day, schedule an unlock with Ultimate and plan a call at that moment.",
        ],
      },
      {
        heading: "Why Wishora",
        body: [
          "The experience is designed per occasion. The anniversary theme, effects and wording differ from the birthday one, so it feels made for this moment. There is no app or login for your partner, and the surprise stays available for 365 days.",
          "You can reopen it together on your next anniversary and see how far you have come.",
        ],
      },
    ],
    faqs: [
      {
        question: "Does the days-together counter come with every package?",
        answer:
          "The counter is part of Premium (₹99) and Ultimate (₹199). Mini (₹49) gives you the animated reveal, names and message without the counter or photos.",
      },
      {
        question: "Can I use it for a wedding anniversary and a dating anniversary?",
        answer:
          "Yes. Just enter the date that marks your beginning, whether that is the day you met, started dating or got married.",
      },
      {
        question: "Can I schedule it to unlock on our anniversary?",
        answer:
          "Yes, Ultimate includes scheduled unlock. You choose the date and time, anywhere from five minutes to 365 days ahead. Your partner sees a countdown until it opens.",
      },
      {
        question: "Is this good for long-distance couples?",
        answer:
          "It works well. You can share the link on WhatsApp and set the unlock to a time when you can be on a video call together.",
      },
      {
        question: "How long can we keep the surprise?",
        answer:
          "It stays available for 365 days after payment, or after the unlock time if you scheduled it. After that, it is permanently deleted.",
      },
    ],
    relatedBlogSlugs: ["romantic-anniversary-surprise-ideas", "digital-gifts-for-long-distance-relationships"],
    relatedSlugs: [
      "anniversary-surprise-for-wife",
      "anniversary-surprise-for-husband",
      "love-letter",
      "missing-you-message",
      "proposal-surprise",
      "personalised-digital-gifts",
    ],
    exampleIds: ["meera-anniversary"],
  },

  /* ------------------------------------------------------------------ */
  /* 7. anniversary-surprise-for-wife                                    */
  /* ------------------------------------------------------------------ */
  {
    slug: "anniversary-surprise-for-wife",
    title: "Anniversary Surprise for Wife: A Letter She'll Reopen",
    description:
      "Make an anniversary surprise for your wife with a days-together counter, photos and your own words. Preview it, share a private link, from ₹49. No app needed.",
    h1: "Anniversary Surprise for Wife That Says 'I'd Choose You Again'",
    eyebrow: "For your wife",
    intro: [
      "The anniversary dinner and the flowers are lovely, but what she usually keeps is something she can read again. If you are the husband who is better at showing love than writing it, this is a gentle way to do both.",
      "The surprise opens as a sealed envelope, turns into a letter and writes your message out as if you were sitting beside her. Premium counts the days you have been together, and your photo from the wedding or a recent trip sits in a Polaroid frame.",
      "You can end it with a question only the two of you understand. Preview first, share the private link, from ₹49.",
    ],
    occasionId: "anniversary",
    packageHint: "premium",
    primaryKeyword: "anniversary surprise for wife",
    secondaryKeywords: [
      "anniversary gift for wife online",
      "anniversary wishes for wife",
      "digital anniversary gift for wife",
      "romantic anniversary surprise for wife",
      "wedding anniversary surprise for wife",
    ],
    ctaLabel: "Create her anniversary surprise",
    sections: [
      {
        heading: "The part of the anniversary she can keep",
        body: [
          "Flowers fade and dinners end, but a letter stays. This surprise is built around your own message so that she can open it again on a quiet evening or on a hard day and remember how you felt on this one.",
          "It stays available for 365 days after payment, which means she can reread it until your next anniversary.",
        ],
      },
      {
        heading: "What she sees, step by step",
        body: [
          "She taps the link and sees a sealed envelope. It opens, and the letter writes itself line by line, starting with her name. If you chose Premium, a counter shows the number of days since your wedding, and one photo appears in a Polaroid frame.",
          "At the end you can ask a closing question of up to 120 characters. The default is 'Would you choose me all over again?', but you can change it into something that belongs to your marriage, like an inside joke.",
        ],
      },
      {
        heading: "What to write to a wife of many years",
        body: [
          "Start with the small things: how she makes the house a home, how she steadies you when plans fall apart, the way she reads your mood before you say a word. Then add what you want to do with the next year.",
          "Avoid listing everything. Four honest lines are better than twenty generic ones. If you are writing for a first anniversary, keep it warm and playful. For a milestone like 10 or 25 years, a short reflection on how far you have come works beautifully.",
        ],
      },
      {
        heading: "Pairing it with the rest of your day",
        body: [
          "Send the link in the morning with a short note like 'Open this when you have a quiet moment.' Or choose Ultimate, schedule the unlock for dinner time and let the surprise appear just before you meet.",
          "Ultimate also lets you build a small gallery of up to five photos: the wedding, the first home, the kids, a recent holiday.",
        ],
      },
      {
        heading: "Why not just send a text?",
        body: [
          "A text vanishes in the scroll. A surprise has a beginning, a middle and a last page. It treats your words with the weight they deserve, and it is private to the link you share.",
          "It also costs less than a bouquet. Mini is ₹49, Premium ₹99, Ultimate ₹199.",
        ],
      },
    ],
    faqs: [
      {
        question: "What should I enter as the 'together since' date?",
        answer:
          "Use the date that feels like the beginning to you both: your wedding day, the day you got engaged or the day you first met. The counter simply shows the days from then to now.",
      },
      {
        question: "Can I change the closing question?",
        answer:
          "Yes. With the letter reveal you can customise the closing question, up to 120 characters, so it fits your marriage rather than being a generic line.",
      },
      {
        question: "Is Premium enough or should I go for Ultimate?",
        answer:
          "Premium (₹99) gives the days-together counter and one photo. Ultimate (₹199) adds up to five photos, a finale animation and the option to schedule the unlock time. Choose Ultimate if you want a photo gallery or want the surprise to arrive at a particular hour.",
      },
      {
        question: "Can I send it if we live in different cities for work?",
        answer:
          "Yes. It is a private link, so distance does not matter. Many couples find it helps to schedule the unlock and plan a video call at the same time.",
      },
      {
        question: "Will she need to create an account?",
        answer:
          "No. She opens the link in her browser and the surprise plays. There is no app and no login.",
      },
    ],
    relatedBlogSlugs: ["romantic-anniversary-surprise-ideas"],
    relatedSlugs: [
      "anniversary-surprise",
      "anniversary-surprise-for-husband",
      "birthday-surprise-for-wife",
      "love-letter",
      "online-love-letter",
      "thank-you-message",
    ],
    exampleIds: ["meera-anniversary"],
  },

  /* ------------------------------------------------------------------ */
  /* 8. anniversary-surprise-for-husband                                 */
  /* ------------------------------------------------------------------ */
  {
    slug: "anniversary-surprise-for-husband",
    title: "Anniversary Surprise for Husband: Digital Gift with Photos",
    description:
      "Surprise your husband on your anniversary with a photo gallery, a days-together counter and your own words. Preview, then share a private link. From ₹49.",
    h1: "Anniversary Surprise for Husband, Told in Photos and Words",
    eyebrow: "For your husband",
    intro: [
      "Husbands often get the short end of anniversary effort. A card, maybe a dinner, and then back to routine. If you want to do something that tells him you remember the whole journey, a photo-led surprise is a good way to do it.",
      "On Wishora you can add up to five photos with the Ultimate package, a counter of the days you have been together, and a letter written in your own voice. He opens it on his phone and gets a small tour of your years together.",
      "Pick the photos that matter, write a few honest lines, preview it and share the link. Starts at ₹49.",
    ],
    occasionId: "anniversary",
    packageHint: "ultimate",
    primaryKeyword: "anniversary surprise for husband",
    secondaryKeywords: [
      "anniversary gift for husband online",
      "anniversary wishes for husband",
      "digital anniversary gift for husband",
      "romantic anniversary surprise for husband",
      "photo anniversary gift for husband",
    ],
    ctaLabel: "Create his anniversary surprise",
    sections: [
      {
        heading: "Build the story in five photos",
        body: [
          "Ultimate lets you add up to five photos, so think of them as chapters: the early days, a trip, a family moment, a recent candid, and one from the wedding or your first year. They do not have to be perfect. The imperfect ones are usually his favourites.",
          "Photos can be JPEG, PNG or WebP up to 5 MB each. If you only want one, Premium includes a single photo in a Polaroid frame.",
        ],
      },
      {
        heading: "What he sees when he opens it",
        body: [
          "A sealed envelope opens into a letter that writes itself with your message. A counter shows how many days you have been together, and your photos appear in frames. Ultimate adds a longer reveal and a finale animation to close.",
          "The mood is warm and quiet rather than flashy, so it works for a husband who does not enjoy a loud gesture.",
        ],
      },
      {
        heading: "Writing as the wife, in your own voice",
        body: [
          "Mention something he does that he thinks goes unnoticed: handling the bills without complaint, remembering your mother's medicines, driving you to a flight at 4 am. Thank him for it plainly.",
          "Then add a hope for the year ahead. Use the closing question to ask him something light, such as 'Shall we do it all again?' It can be up to 120 characters.",
        ],
      },
      {
        heading: "Timing it for the day",
        body: [
          "If you want it to arrive at a certain moment, schedule the unlock with Ultimate: at midnight when the anniversary starts, or at 7 pm when you meet for dinner. Until then he only sees a countdown.",
          "You can set it from five minutes to a year ahead, so it works even if you are planning weeks in advance.",
        ],
      },
      {
        heading: "Simple, private, and kept for a year",
        body: [
          "There is no app and no login for him. He taps your link and it plays. The surprise stays available for 365 days after payment and is then permanently deleted.",
          "Mini at ₹49 is an animated message, Premium at ₹99 adds the counter and one photo, and Ultimate at ₹199 adds the gallery and scheduling.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I add photos with the cheapest package?",
        answer:
          "No. Mini (₹49) does not include photos. Premium (₹99) includes one photo and Ultimate (₹199) includes up to five.",
      },
      {
        question: "Can I include old photos that are not in digital form?",
        answer:
          "If you can take a clear photo or scan of the print, you can upload it as a JPEG, PNG or WebP file under 5 MB.",
      },
      {
        question: "Can I surprise him at midnight?",
        answer:
          "Yes. Choose Ultimate, pick the unlock date and time, and share the link beforehand. He will see only a countdown until then.",
      },
      {
        question: "What if I do not know our exact start date?",
        answer:
          "Choose a date you both treat as the beginning, such as the wedding, engagement or first date. The counter is just a way of putting your time together into numbers.",
      },
      {
        question: "Is the surprise private?",
        answer:
          "It is available through a private link that only the people you share it with can use. Nothing is visible until payment is confirmed.",
      },
    ],
    relatedBlogSlugs: ["romantic-anniversary-surprise-ideas"],
    relatedSlugs: [
      "anniversary-surprise",
      "anniversary-surprise-for-wife",
      "birthday-surprise-for-husband",
      "love-letter",
      "proposal-surprise",
      "personalised-digital-gifts",
    ],
    exampleIds: ["meera-anniversary"],
  },

  /* ------------------------------------------------------------------ */
  /* 9. love-letter                                                      */
  /* ------------------------------------------------------------------ */
  {
    slug: "love-letter",
    title: "Love Letter: How to Write One and Send It Beautifully",
    description:
      "Write a love letter that sounds like you, then turn it into a sealed digital envelope that opens and writes itself. Preview first. Starts at ₹49.",
    h1: "Love Letter: Say It Properly, Then Let It Open Like an Envelope",
    eyebrow: "Love letters",
    intro: [
      "Most of us have thought, 'I should tell them how I feel', and then not done it because the words felt too big or too awkward. A love letter is the old solution to that problem: slow down, say it properly, and let the other person read it in their own time.",
      "On Wishora your letter becomes a small experience. A sealed envelope appears, opens, and your words write themselves line by line under their name. You choose the message, the reveal style and the photos that go with it.",
      "This page is about the writing: how to start, what to include and how to keep it sincere. When you are ready, build it from ₹49.",
    ],
    occasionId: "i-love-you",
    packageHint: "premium",
    primaryKeyword: "love letter",
    secondaryKeywords: [
      "love letter for boyfriend",
      "love letter for girlfriend",
      "how to write a love letter",
      "romantic love letter",
      "love letter ideas",
    ],
    ctaLabel: "Write your love letter",
    sections: [
      {
        heading: "How to begin when you do not know what to say",
        body: [
          "Start with a moment, not a feeling. Instead of 'I love you so much', begin with something you remember: the way they looked at you when you were stressed, a drive home that was quiet and perfect. Moments are specific, and specific is what makes a letter believable.",
          "Then say what that moment taught you about them. 'That was when I realised you notice everything about me' does more work than ten adjectives.",
        ],
      },
      {
        heading: "A simple structure for a love letter",
        body: [
          "Three parts are enough. First, a moment you remember. Second, what you love about them, one or two true things. Third, what you hope for with them, however small. If you only have 400 characters, as the builder allows, that is about three or four sentences.",
          "End with something that opens a door rather than closes it: a question, a promise or an invitation. The letter reveal lets you add a closing question of up to 120 characters, for example 'Do you know how special you are to me?'",
        ],
      },
      {
        heading: "What the digital letter looks like",
        body: [
          "The I Love You theme is soft pink with drifting hearts. A sealed envelope opens and the letter writes itself, which gives each sentence a moment to land. If you add a 'together since' date, Premium shows a counter of days together.",
          "Premium also lets you add a Polaroid-framed photo. Ultimate allows up to five photos, a finale animation and a scheduled unlock if you want it to arrive at a particular time.",
        ],
      },
      {
        heading: "What to avoid",
        body: [
          "Avoid copying lines from film dialogues or the internet unless you really mean them. Avoid long apologies in a love letter, because that is a different message. And avoid writing the whole thing when you are tired or in a rush, because it shows.",
          "Write a first draft, leave it for an hour, then read it as if you were them. Cut anything that sounds like a greeting card.",
        ],
      },
      {
        heading: "Why make it digital",
        body: [
          "A handwritten letter needs postage, or a visit. A digital love letter can be opened tonight. It also keeps the feeling of a letter, with the pacing and the sealed envelope, which a plain text cannot.",
          "If your focus is the sending rather than the writing, see our guide to sending a love letter online.",
        ],
      },
    ],
    faqs: [
      {
        question: "How long should a love letter be?",
        answer:
          "Short is fine. The builder allows a message of up to 400 characters, which is enough for three or four honest sentences. A short, specific message usually lands better than a long general one.",
      },
      {
        question: "Can I write it in Hindi, Hinglish or another language?",
        answer:
          "You type the message yourself, so you can write in whichever language or mix you speak with them. Preview it on your phone to check how it looks.",
      },
      {
        question: "Is a love letter only for couples?",
        answer:
          "No. People send them to a spouse, a partner, a fiancé or someone they are about to confess to. Choose the words that fit the relationship.",
      },
      {
        question: "Does the letter come with photos?",
        answer:
          "Premium includes one photo in a Polaroid frame and Ultimate includes up to five. Mini does not include photos.",
      },
      {
        question: "Can I preview before I pay?",
        answer:
          "Yes. You can see exactly what the recipient will see before the payment step. Unpaid drafts are deleted after 48 hours.",
      },
    ],
    relatedBlogSlugs: ["digital-gifts-for-long-distance-relationships", "romantic-anniversary-surprise-ideas"],
    relatedSlugs: [
      "online-love-letter",
      "anniversary-surprise",
      "proposal-surprise",
      "missing-you-message",
      "birthday-surprise-for-girlfriend",
      "apology-message",
    ],
    exampleIds: ["meera-anniversary", "zoya-proposal"],
  },

  /* ------------------------------------------------------------------ */
  /* 10. online-love-letter                                              */
  /* ------------------------------------------------------------------ */
  {
    slug: "online-love-letter",
    title: "Send a Love Letter Online: Private, Instant, No App",
    description:
      "Send a love letter online as a private link. Share it on WhatsApp in seconds; it opens in any browser with no app or login. Preview before you pay. From ₹49.",
    h1: "Send a Love Letter Online, Privately and Instantly",
    eyebrow: "Online love letters",
    intro: [
      "Sometimes the problem is not what to write, it is how to get it to them. They are in another city, you are not allowed to visit this month, or the post takes a week and you do not want to wait. An online love letter solves delivery without turning your feelings into an email.",
      "With Wishora, your letter lives behind a private link. You share it on WhatsApp, Instagram or SMS, and they open it in their phone browser. A sealed envelope opens and your message writes itself out. There is nothing to download and no account to create.",
      "This page covers the sending side: privacy, timing and how it compares to email or a handwritten letter. Mini starts at ₹49.",
    ],
    occasionId: "i-love-you",
    packageHint: "premium",
    primaryKeyword: "send love letter online",
    secondaryKeywords: [
      "online love letter",
      "digital love letter",
      "send a love letter to girlfriend online",
      "send a love letter to boyfriend online",
      "long distance love letter",
    ],
    ctaLabel: "Send a love letter online",
    sections: [
      {
        heading: "How sending works",
        body: [
          "You build the letter in the Wishora builder, preview it and pay securely through Razorpay. After payment you get a private link. You paste that link into WhatsApp, Instagram, SMS or email and send it as you would any message.",
          "The person who receives it taps the link. The envelope opens in their browser straight away.",
        ],
      },
      {
        heading: "Online letter versus email versus handwritten",
        body: [
          "Email is easy to send but easy to miss, and it looks like everything else in the inbox. A handwritten letter is beautiful but slow, and not always possible across distance. An online love letter from Wishora is quick like a message and ceremonial like a letter, because of the sealed envelope and the line-by-line reveal.",
          "It is not a replacement for a handwritten note if you can deliver one. Many people send both: the handwritten one in the post and the digital one for the same night.",
        ],
      },
      {
        heading: "Privacy and control",
        body: [
          "Nothing is visible until your payment is confirmed. The letter is available only through the private link you share. Paid letters stay available for 365 days and are then permanently deleted, including names, messages and photos.",
          "If you want to control timing, the Ultimate package lets you schedule an unlock time. The recipient sees only a countdown until then, even if they get the link early.",
        ],
      },
      {
        heading: "Getting the timing right for long distance",
        body: [
          "If you are in different time zones, choose a time that works for the person receiving it, such as early evening their time, not midnight yours. Combine the unlock time with a video call so you can be there when they read it.",
          "If you are in the same city but cannot meet, send the link with a short line like 'Open this when you are alone.' It sets the tone.",
        ],
      },
      {
        heading: "Pick a package that matches the moment",
        body: [
          "Mini (₹49) delivers a sealed letter with your message. Premium (₹99) adds a photo and a days-together counter. Ultimate (₹199) adds a gallery of up to five photos, a finale and scheduling.",
          "If your struggle is the words rather than the sending, see our guide to writing a love letter.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is a Wishora online love letter private?",
        answer:
          "It can only be opened through the private link you share, and nothing is visible before payment is confirmed. Share the link only with the person it is meant for, since anyone who has the link can open it.",
      },
      {
        question: "Can I send it on WhatsApp?",
        answer:
          "Yes. After payment you receive a link you can paste into WhatsApp, Instagram, SMS or email. The recipient opens it in their phone browser.",
      },
      {
        question: "Does the other person need an app or an account?",
        answer:
          "No. They need only the link and a phone or laptop browser.",
      },
      {
        question: "Can I send it to someone in another country?",
        answer:
          "Yes. It is a web link, so it works wherever they have an internet connection. Consider the time difference if you schedule an unlock with Ultimate.",
      },
      {
        question: "What if I lose the link?",
        answer:
          "Wishora has a recover option that checks the details you enter against the payment record. Keep your payment confirmation handy to use it.",
      },
    ],
    relatedBlogSlugs: ["digital-gifts-for-long-distance-relationships"],
    relatedSlugs: [
      "love-letter",
      "missing-you-message",
      "personalised-digital-gifts",
      "anniversary-surprise",
      "proposal-surprise",
      "apology-message",
    ],
    exampleIds: ["meera-anniversary"],
  },

  /* ------------------------------------------------------------------ */
  /* 11. apology-message                                                 */
  /* ------------------------------------------------------------------ */
  {
    slug: "apology-message",
    title: "Apology Message: Say Sorry Sincerely, Digitally",
    description:
      "Write an apology message that owns the mistake, then deliver it as a private digital letter. Preview first, share a link, and ask for a fresh start. From ₹49.",
    h1: "Apology Message That Actually Sounds Like You Mean It",
    eyebrow: "Saying sorry",
    intro: [
      "A good apology is hard. You are embarrassed, they are hurt, and a quick 'sorry yaar' in the chat often makes things worse. If you want to apologise with care, especially to a partner, parent or friend you have let down, it helps to slow down and say it properly.",
      "Wishora lets you turn your apology into a private digital letter. They open a sealed envelope and your words write themselves out, in a soft, calm theme. The closing question, such as 'Can we start again?', gives them a way to respond without pressure.",
      "A link is not a substitute for a real conversation, but it can be the first step. Mini is ₹49 and is usually enough.",
    ],
    occasionId: "sorry",
    packageHint: "mini",
    primaryKeyword: "apology message",
    secondaryKeywords: [
      "sorry message for girlfriend",
      "sorry message for boyfriend",
      "how to say sorry",
      "apology letter for friend",
      "sorry message online",
    ],
    ctaLabel: "Create an apology message",
    sections: [
      {
        heading: "What a good apology contains",
        body: [
          "Three things: name what you did, acknowledge how it affected them, and say what you will do differently. 'I am sorry I forgot your presentation and made it about my day' is stronger than 'sorry if I hurt you'.",
          "Avoid 'but'. Anything after 'I am sorry, but' cancels the apology. And avoid asking them to forgive you in the first line. Let them feel heard first.",
        ],
      },
      {
        heading: "What the recipient sees",
        body: [
          "A calm, muted-blue theme with soft drifting lights. A sealed envelope opens into a letter that writes slowly, which stops the message from feeling like a rushed chat bubble. At the end, an optional closing question like 'Can we start again?' lets them decide how to answer.",
          "The experience is gentle on purpose. It should not feel like a performance or a grand gesture, just a considered message.",
        ],
      },
      {
        heading: "Keeping it within 400 characters",
        body: [
          "The limit actually helps an apology, because long apologies tend to turn into explanations. Try: one sentence naming the mistake, one sentence on the impact, one sentence on what you will change, and one line inviting them to talk when they are ready.",
          "Read it back as if you received it. If any line sounds defensive, cut it.",
        ],
      },
      {
        heading: "When a link is the wrong tool",
        body: [
          "If the hurt is serious, deliver the apology in person or on a call as well. Use the digital letter as a follow-up or as the first message that opens the door, especially if they are not ready to talk yet.",
          "Give them time. Do not send the link and then ask three times if they have opened it.",
        ],
      },
      {
        heading: "Why people choose this for sorry",
        body: [
          "It is private, it does not need an app, and it gives your message the pause that a chat bubble cannot. It also stays available for 365 days after payment, so they can reread it when they are ready.",
          "Unpaid drafts are deleted after 48 hours and nothing is visible before payment, so you can write and rewrite calmly.",
        ],
      },
    ],
    faqs: [
      {
        question: "Which package should I choose for an apology?",
        answer:
          "Mini at ₹49 is usually enough, since the message is what matters. Premium (₹99) adds a photo if you want to include a shared memory, but a photo can also feel heavy in an apology, so use it only if it fits.",
      },
      {
        question: "Is a digital apology sincere enough?",
        answer:
          "Sincerity comes from the words and the follow-through, not the medium. A thoughtful message plus a real conversation and changed behaviour is what repairs trust.",
      },
      {
        question: "Can I use it for a friend, parent or colleague?",
        answer:
          "Yes. The sorry theme works for anyone you owe an apology. Just adjust the tone of your message to the relationship.",
      },
      {
        question: "What should the closing question say?",
        answer:
          "Keep it open and low-pressure, for example 'Can we talk when you are ready?' The letter reveal lets you write your own question of up to 120 characters.",
      },
      {
        question: "What if they do not reply?",
        answer:
          "Give them space. An apology is not a request for an instant answer. Follow up in person or with a short message after a few days if the situation allows.",
      },
    ],
    relatedBlogSlugs: ["how-to-write-a-heartfelt-apology-message"],
    relatedSlugs: [
      "love-letter",
      "thank-you-message",
      "friendship-surprise",
      "missing-you-message",
      "online-love-letter",
      "personalised-digital-gifts",
    ],
    exampleIds: ["ishaan-sorry"],
  },

  /* ------------------------------------------------------------------ */
  /* 12. thank-you-message                                               */
  /* ------------------------------------------------------------------ */
  {
    slug: "thank-you-message",
    title: "Thank You Message: A Digital Gift for Parents and Mentors",
    description:
      "Say thank you to your parents, teacher or mentor with a personalised digital gift. Add their name and your words, preview it, share a private link. From ₹49.",
    h1: "Thank You Message for the People Who Rarely Hear It",
    eyebrow: "Saying thank you",
    intro: [
      "Gratitude is the feeling we most often skip. We assume our parents know, our teacher remembers, our friend understands. But the people who do the most for us tend to hear 'thank you' the least.",
      "A thank-you surprise on Wishora is a small, warm experience: a gift box floats on screen, they tap it, and a message in your words appears under their name. The theme is leafy green and gentle, with drifting leaves, and it plays in any phone browser.",
      "It is suited to Maa and Papa, a favourite teacher, a mentor, a colleague who went out of their way, or anyone who helped when you needed it. Starts at ₹49.",
    ],
    occasionId: "thank-you",
    packageHint: "mini",
    primaryKeyword: "thank you message",
    secondaryKeywords: [
      "thank you message for mom",
      "thank you message for teacher",
      "thank you message for mentor",
      "thank you gift online",
      "digital thank you card",
    ],
    ctaLabel: "Create a thank-you surprise",
    sections: [
      {
        heading: "Who this is for",
        body: [
          "Parents who rarely hear it out loud. A teacher whose lessons you only understood years later. A mentor who gave you time. A senior at work who covered for you. A neighbour who looked after your home. A friend who showed up on the worst day.",
          "The thank-you theme is warm without being romantic, which makes it comfortable for family, colleagues and friends alike.",
        ],
      },
      {
        heading: "What they open",
        body: [
          "A gift box floats on a sage-green background. They tap it, leaves drift and a message appears with their name at the top, written out gently. Premium adds a photo in a Polaroid frame, and Ultimate lets you add up to five photos and a finale animation.",
          "You can also end with a closing question such as 'Will you let me return the favour?' if you pick the letter reveal.",
        ],
      },
      {
        heading: "Writing a thank-you that goes beyond 'thanks for everything'",
        body: [
          "Be specific about what they did and what it changed. 'Thank you for the tiffins you packed every morning, even when you were tired' is more moving than 'thank you for all you do.' Name the memory, then name the effect.",
          "For a teacher or mentor, say what you do differently now because of them. For a parent, mention one sacrifice you only understand as an adult. Keep it within 400 characters and let one detail do the heavy lifting.",
        ],
      },
      {
        heading: "Occasions where it fits well",
        body: [
          "Teachers' Day, a parent's birthday, a promotion you owe to someone's guidance, after a wedding to thank the people who helped, or no occasion at all. In fact, the unexpected ones often mean the most.",
          "If you want to send it at a certain time, such as the morning of a parent's birthday, Ultimate offers scheduled unlock.",
        ],
      },
      {
        heading: "Why it is easy for them to receive",
        body: [
          "They do not need an app or an account. A parent who is not comfortable with new technology only has to tap the link in WhatsApp. The surprise stays available for 365 days after payment, so they can reread it.",
          "Mini at ₹49 is enough for most thank-yous. Choose Premium at ₹99 if you want to add a photo.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is this suitable for a parent who is not tech-savvy?",
        answer:
          "Yes. They only need to tap the link you send on WhatsApp. It opens in their phone browser with no app and no login.",
      },
      {
        question: "Can I use it to thank a colleague or boss?",
        answer:
          "Yes, as long as the relationship allows it. Keep the message warm and professional, and choose Mini if you want to keep it simple.",
      },
      {
        question: "What package should I choose?",
        answer:
          "Mini (₹49) is a good fit for a message-only thank-you. Premium (₹99) adds a photo in a Polaroid frame. Ultimate (₹199) adds up to five photos and scheduled unlock.",
      },
      {
        question: "Can I send it after an event, like a wedding or a farewell?",
        answer:
          "Yes. Many people send thank-yous after the event, once they have the time to write properly. You can also schedule it with Ultimate.",
      },
      {
        question: "Can I add a family photo?",
        answer:
          "Yes, with Premium (one photo) or Ultimate (up to five photos). Photos can be JPEG, PNG or WebP up to 5 MB each.",
      },
    ],
    relatedBlogSlugs: ["digital-gifts-for-long-distance-relationships", "create-personalised-online-birthday-surprise"],
    relatedSlugs: [
      "birthday-surprise-for-wife",
      "friendship-surprise",
      "apology-message",
      "personalised-digital-gifts",
      "birthday-surprise",
      "love-letter",
    ],
    exampleIds: ["maa-thank-you"],
  },

  /* ------------------------------------------------------------------ */
  /* 13. proposal-surprise                                               */
  /* ------------------------------------------------------------------ */
  {
    slug: "proposal-surprise",
    title: "Proposal Surprise: A Digital Way to Ask 'Will You Marry Me?'",
    description:
      "Plan a proposal surprise with a starry reveal, your photos and a final question she can answer. Schedule the unlock, preview first, share privately. From ₹49.",
    h1: "Proposal Surprise: Ask the Big Question With a Reveal",
    eyebrow: "Proposals",
    intro: [
      "A proposal is one of the few moments you plan for months and live for seconds. Whether you are asking in person with a ring or setting the scene from a distance, a digital proposal can add a layer of story to the moment.",
      "On Wishora, the proposal theme is dark and starry, with gold accents. A sealed envelope opens, your letter writes itself, and the experience ends on the question you chose to ask, with Yes and No buttons she can tap.",
      "You can use it alongside an in-person proposal, as a pre-reveal before you meet, or as a keepsake afterwards. Preview it first. Ultimate is ₹199, and you can start from ₹49.",
    ],
    occasionId: "proposal",
    packageHint: "ultimate",
    primaryKeyword: "proposal surprise",
    secondaryKeywords: [
      "digital proposal",
      "online proposal idea",
      "how to propose to girlfriend",
      "how to propose to boyfriend",
      "long distance proposal idea",
    ],
    ctaLabel: "Create a proposal surprise",
    sections: [
      {
        heading: "How a digital proposal fits into the real one",
        body: [
          "The best way to use this is as part of a plan, not instead of it. Some people send it in the morning to build anticipation before a dinner. Some use it as the opening, then follow up in person. Others use it as the story of the proposal that they can look at later.",
          "If you are proposing from a distance, schedule the unlock with Ultimate for a time when you can be on a video call, so you are both present.",
        ],
      },
      {
        heading: "What she opens",
        body: [
          "A dark purple sky with drifting stars and gold light. A sealed envelope opens and your letter writes itself line by line. If you add a 'together since' date, Premium and Ultimate show a counter of days together, and your photos appear in frames. Ultimate adds up to five photos, a longer reveal and a finale animation.",
          "At the end she sees the final question. The default is 'Will you marry me?' but you can change it, up to 120 characters, to match how you two talk.",
        ],
      },
      {
        heading: "Writing the letter before the question",
        body: [
          "Do not rush to the question. Spend your message on why: a moment you knew, something about her that changed you, a small thing you want to build. Then let the question arrive naturally.",
          "Four or five honest sentences are enough. You have up to 400 characters, so choose the ones that only you could write.",
        ],
      },
      {
        heading: "Planning, privacy and timing",
        body: [
          "Write and preview the whole thing ahead of the day, but remember that unpaid drafts are deleted after 48 hours. While you build it, Ultimate lets you schedule the unlock anywhere between five minutes and 365 days away.",
          "Only share the link with her, since anyone with the link can open it. Consider sending it only when you are ready, or use the scheduled unlock so it stays locked until then.",
        ],
      },
      {
        heading: "Pick the package for the moment",
        body: [
          "Mini (₹49) gives the sealed letter and the question. Premium (₹99) adds the counter and a photo. Ultimate (₹199) is the full version, with a photo gallery, scheduling and a finale. For something you will only do once, most people choose Ultimate.",
          "If you are still working on the words, you may find our guide to writing a love letter useful.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I change the final question?",
        answer:
          "Yes. The default is 'Will you marry me?' but with the letter reveal you can write your own closing question, up to 120 characters.",
      },
      {
        question: "Is this meant to replace proposing in person?",
        answer:
          "Most people use it alongside an in-person moment, not instead of one. It works as a build-up, an opening or a keepsake.",
      },
      {
        question: "Can I schedule it to open at a specific time?",
        answer:
          "Yes, with Ultimate. Choose a date and time between five minutes and 365 days ahead. She sees a countdown until it unlocks.",
      },
      {
        question: "Can it be used for a proposal to a boyfriend or a same-sex partner?",
        answer:
          "Yes. You write the names and the message, so it works for any couple.",
      },
      {
        question: "What if she does not tap the link in time?",
        answer:
          "The surprise stays available for 365 days after payment, or after the unlock time if scheduled, so she can open it when she is ready.",
      },
    ],
    relatedBlogSlugs: ["romantic-anniversary-surprise-ideas", "digital-gifts-for-long-distance-relationships"],
    relatedSlugs: [
      "love-letter",
      "online-love-letter",
      "anniversary-surprise",
      "missing-you-message",
      "birthday-surprise-for-girlfriend",
      "personalised-digital-gifts",
    ],
    exampleIds: ["zoya-proposal"],
  },

  /* ------------------------------------------------------------------ */
  /* 14. personalised-digital-gifts                                      */
  /* ------------------------------------------------------------------ */
  {
    slug: "personalised-digital-gifts",
    title: "Personalised Digital Gifts Online in India from ₹49",
    description:
      "Personalised digital gifts for birthdays, anniversaries, sorry, thank you and more. Mini ₹49, Premium ₹99, Ultimate ₹199. Preview before you pay.",
    h1: "Personalised Digital Gifts for Every Feeling, From ₹49",
    eyebrow: "All occasions",
    intro: [
      "Not every gift needs wrapping paper, and not every occasion has time for delivery. A personalised digital gift is something you create online, with their name and your words, and share as a private link they open on their phone.",
      "Wishora is built around twelve occasions: birthday, Christmas, New Year, anniversary, I love you, sorry, thank you, friendship, proposal, missing you, congratulations and just because. Each has its own theme, animation and wording, so a Christmas reveal never feels like a birthday card.",
      "Pick an occasion, choose Mini (₹49), Premium (₹99) or Ultimate (₹199), preview it and pay only when you are happy.",
    ],
    occasionId: null,
    packageHint: "premium",
    primaryKeyword: "personalised digital gifts",
    secondaryKeywords: [
      "digital gifts online india",
      "online gift for someone far away",
      "last minute digital gift",
      "personalised online surprise",
      "digital gift for girlfriend",
      "christmas digital gift",
      "new year surprise online",
    ],
    ctaLabel: "Choose an occasion and start",
    sections: [
      {
        heading: "What counts as a personalised digital gift here",
        body: [
          "On Wishora, a digital gift is an animated, interactive experience. Not a gift card, not a PDF. Your recipient taps a link and sees a gift box or a sealed envelope open, followed by a headline with their name and your message.",
          "It can include photos, a counter of days together for relationship occasions, and an unlock time that you schedule in advance.",
        ],
      },
      {
        heading: "Choose by occasion",
        body: [
          "Birthday opens with a floating gift box, confetti and a cake. Christmas is deep forest green with gold and soft snowfall. New Year is midnight navy with rising champagne light. Anniversary and I Love You open a sealed letter with petals or hearts.",
          "Sorry uses a calm, muted tone. Thank You is leafy and warm. Friendship is playful. Proposal is dark and starry. Missing You is for distance, Congratulations is celebratory, and Just Because is for a random good day.",
        ],
      },
      {
        heading: "What each package includes",
        body: [
          "Mini at ₹49: one animated reveal, both names, your message of up to 400 characters, a choice of reveal style and a private link. Premium at ₹99: everything in Mini, plus a photo in a Polaroid frame, ambient music, extra animations and, for relationship occasions, a days-together counter. Ultimate at ₹199: everything in Premium, plus up to five photos, a custom song upload, a scheduled unlock and a finale animation.",
          "Prices are per surprise. There is no subscription and the recipient does not pay anything.",
        ],
      },
      {
        heading: "Digital versus physical gifts",
        body: [
          "A physical gift carries weight and can be held. A digital one arrives faster, costs less and can be personal in a way that most shop-bought gifts cannot. They are not rivals. Many people pair a small physical gift with a Wishora link carrying the message.",
          "Digital is most useful when you are far away, when you have left it late, or when the thing you want to give is words rather than an object.",
        ],
      },
      {
        heading: "Privacy and how long it lasts",
        body: [
          "Nothing is visible until payment is confirmed. The surprise is only reachable through a private link. Paid surprises stay available for 365 days, then names, messages and photos are permanently deleted. Unpaid drafts are deleted after 48 hours.",
          "The recipient needs no app and no account. You share the link on WhatsApp, Instagram, SMS or email.",
        ],
      },
    ],
    faqs: [
      {
        question: "What is a personalised digital gift?",
        answer:
          "It is a gift you create online and share as a link rather than a physical item. On Wishora it is an animated experience with the recipient's name, your message and, depending on the package, photos.",
      },
      {
        question: "How much does it cost?",
        answer:
          "Mini is ₹49, Premium is ₹99 and Ultimate is ₹199. Prices are per surprise and you can preview before you pay.",
      },
      {
        question: "Can I use it if the person is in another country?",
        answer:
          "Yes. It opens in any modern browser with an internet connection, so you can send it anywhere.",
      },
      {
        question: "What photo formats and sizes are supported?",
        answer:
          "JPEG, PNG and WebP, up to 5 MB each. Mini has no photos, Premium includes one and Ultimate includes up to five.",
      },
      {
        question: "How do I share it?",
        answer:
          "After payment you get a private link. Paste it into WhatsApp, Instagram, SMS or email.",
      },
      {
        question: "Can I schedule a gift for a future date?",
        answer:
          "Yes, with Ultimate. Choose an unlock time between five minutes and 365 days ahead. The recipient sees a countdown until then.",
      },
    ],
    relatedBlogSlugs: ["create-personalised-online-birthday-surprise", "digital-gifts-for-long-distance-relationships", "unique-birthday-surprise-ideas-for-girlfriend"],
    relatedSlugs: [
      "christmas-surprise",
      "new-year-surprise",
      "birthday-surprise",
      "anniversary-surprise",
      "love-letter",
      "proposal-surprise",
    ],
    exampleIds: [
      "riya-birthday",
      "aria-christmas",
      "noah-new-year",
      "meera-anniversary",
      "zoya-proposal",
      "sana-friendship",
    ],
  },

  /* ------------------------------------------------------------------ */
  /* 15. friendship-surprise                                             */
  /* ------------------------------------------------------------------ */
  {
    slug: "friendship-surprise",
    title: "Friendship Surprise: Digital Gift for Your Best Friend",
    description:
      "Surprise your best friend with a personalised digital gift: a friends-since counter, your photo and a message that's only yours. Preview first. From ₹49.",
    h1: "Friendship Surprise for the Friend Who Has Been There Through Everything",
    eyebrow: "Friendship",
    intro: [
      "Some friendships do not have a calendar date. There is no anniversary, no card aisle that quite fits, and yet the person has seen your worst haircut and your best day. A friendship surprise is for them.",
      "On Wishora, the friendship theme is bright and a little cheeky, with floating bubbles and a gift box to tap. Premium adds a friends-since counter and a Polaroid photo, which are perfect for the school or college friend you have known for ten years.",
      "Use it for a birthday, Friendship Day, after a move or for no reason at all. Mini starts at ₹49.",
    ],
    occasionId: "friendship",
    packageHint: "premium",
    primaryKeyword: "friendship surprise",
    secondaryKeywords: [
      "gift for best friend online",
      "friendship day surprise",
      "digital gift for best friend",
      "message for best friend",
      "long distance friendship gift",
    ],
    ctaLabel: "Create a friendship surprise",
    sections: [
      {
        heading: "For the friends who never get the big gesture",
        body: [
          "Romantic partners get the dinners and the roses. Friends often get a forwarded meme. But for many people a best friend is the longest relationship of their lives. This is a way to say it without it feeling awkward.",
          "A playful tone helps. You can be warm and funny in the same message, which is how most good friendships talk.",
        ],
      },
      {
        heading: "What your friend sees",
        body: [
          "A gift box floats among bubbles on a sunny, mint-and-yellow background. They tap it, and a message appears with their name, in your words. With Premium, a counter shows how long you have been friends, from the date you enter, along with one photo in a Polaroid frame.",
          "Ultimate adds up to five photos, which is ideal for a throwback gallery: school uniform photos, the college trip, the wedding where you were the loudest one.",
        ],
      },
      {
        heading: "Message ideas that are not 'You are the best'",
        body: [
          "Mention one memory only the two of you would get: the exam you both nearly failed, the road trip with the wrong turn, the call at 2 am when things fell apart. Then say what that friendship means.",
          "For a closing question with the letter reveal, try something light like 'Still best friends?' The default friendship question is 'Best friends forever?' and you can edit it up to 120 characters.",
        ],
      },
      {
        heading: "Good occasions for a friendship surprise",
        body: [
          "Friendship Day, which falls on the first Sunday of August in India, is the obvious one. But a friend's birthday, a farewell before they move, a tough week or a good news day also work well. If a friend is going through something hard, a surprise with no pressure can be a gentle way to say 'I am here'.",
          "If you want it to arrive at a particular moment, Ultimate lets you schedule the unlock.",
        ],
      },
      {
        heading: "Easy to send, easy to open",
        body: [
          "Send the link in your friend group chat or privately. They open it in their phone browser with no app and no account. It stays available for 365 days after payment.",
          "Mini is ₹49, Premium is ₹99 and Ultimate is ₹199. Preview before you pay.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I use this for Friendship Day?",
        answer:
          "Yes. You can create it ahead and share the link on the day, or with Ultimate schedule it to unlock at a specific time.",
      },
      {
        question: "What does the friends-since counter do?",
        answer:
          "With Premium or Ultimate, you enter the date you became friends and the experience shows how many days it has been. Mini does not include the counter.",
      },
      {
        question: "Can I send it to a friend in another city or country?",
        answer:
          "Yes. It is a private link that opens in any browser, so distance does not matter.",
      },
      {
        question: "Can I do a group surprise?",
        answer:
          "A surprise is addressed to one recipient with one sender name. For a group gift, one person can create it and mention the group in the message.",
      },
      {
        question: "Is it only for best friends?",
        answer:
          "No. Use it for any friend who matters to you, including old school friends, college friends or a work friend who became more than a colleague.",
      },
    ],
    relatedBlogSlugs: ["digital-gifts-for-long-distance-relationships", "unique-birthday-surprise-ideas-for-girlfriend"],
    relatedSlugs: [
      "birthday-surprise",
      "thank-you-message",
      "apology-message",
      "missing-you-message",
      "personalised-digital-gifts",
      "birthday-surprise-for-boyfriend",
    ],
    exampleIds: ["sana-friendship"],
  },

  /* ------------------------------------------------------------------ */
  /* 16. missing-you-message                                             */
  /* ------------------------------------------------------------------ */
  {
    slug: "missing-you-message",
    title: "Missing You Message: Digital Surprise for Long Distance",
    description:
      "Send a missing-you message as a sealed digital letter with a days-together counter and your photos. Share a private link on WhatsApp. Starts at ₹49.",
    h1: "Missing You Message for Someone Far Away",
    eyebrow: "Missing you",
    intro: [
      "Distance is one of the most ordinary hard things. A partner in another city for work, a friend who moved abroad, a parent you only see at festivals. 'Miss you' typed into a chat is true, but it disappears into the rest of the day.",
      "A missing-you surprise on Wishora gives the feeling a little room. A sealed envelope opens under a night-blue sky with drifting fireflies, and your message writes itself out. The closing question, 'Can I see you soon?', makes the wish visible.",
      "Mini is ₹49, and you can add a counter and photos in Premium or Ultimate.",
    ],
    occasionId: "missing-you",
    packageHint: "premium",
    primaryKeyword: "missing you message",
    secondaryKeywords: [
      "long distance relationship gift",
      "miss you message for boyfriend",
      "miss you message for girlfriend",
      "long distance surprise",
      "online gift for long distance relationship",
    ],
    ctaLabel: "Create a missing-you surprise",
    sections: [
      {
        heading: "Saying 'I miss you' without repeating yourself",
        body: [
          "When you say it every day it can start to lose its shape. A missing-you surprise lets you say it once, properly. Name the small things you miss: the sound of their key in the door, the way they hog the blanket, the weekend rituals.",
          "Then say what you are looking forward to: the date you will see each other, the first thing you will do. Hope makes missing bearable.",
        ],
      },
      {
        heading: "What the experience feels like",
        body: [
          "The theme is a cool evening blue with fireflies. A sealed envelope opens and your letter writes itself, slowly enough that each line is felt. Premium adds a counter of days since you have been together and one photo. Ultimate adds up to five photos and a finale.",
          "The closing question can be changed to something that fits your situation, such as 'How many days until we meet?'",
        ],
      },
      {
        heading: "Making use of the unlock time",
        body: [
          "If you are in different time zones, Ultimate's scheduled unlock is useful. Choose the evening in their time zone, the end of their working day, when they are most likely to be alone and unhurried.",
          "You can also pair the unlock with a video call so you can both be there when it opens.",
        ],
      },
      {
        heading: "Beyond romantic distance",
        body: [
          "The same theme works for a sibling abroad, a friend who moved, a grandparent or a parent far from home. Adjust the tone in your message. For family, focus on small shared habits and the next time you will meet.",
          "If your relationship is a romantic one and you want to write more, see our love letter pages.",
        ],
      },
      {
        heading: "Why Wishora for distance",
        body: [
          "The recipient only needs the link: no app, no account. It stays available for 365 days after payment, so they can reopen it on a hard day. Nothing is visible before payment, and you can preview the whole experience first.",
          "Mini at ₹49, Premium at ₹99, Ultimate at ₹199.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I use this for a friend or family member, not just a partner?",
        answer:
          "Yes. The missing-you theme is not limited to couples. Write the message for whoever you miss.",
      },
      {
        question: "Does the counter work for long-distance couples?",
        answer:
          "With Premium or Ultimate you enter a 'together since' date and the experience shows the days since then. It is a good way to remind both of you how long you have been building this.",
      },
      {
        question: "Can I schedule it for a specific time zone?",
        answer:
          "Yes, with Ultimate you choose the date and time of unlock. Check the time carefully against the other person's time zone before saving.",
      },
      {
        question: "How do I send it?",
        answer:
          "After payment you get a private link. Share it on WhatsApp, Instagram, SMS or email.",
      },
    ],
    relatedBlogSlugs: ["digital-gifts-for-long-distance-relationships", "how-to-write-a-heartfelt-apology-message"],
    relatedSlugs: [
      "love-letter",
      "online-love-letter",
      "anniversary-surprise",
      "birthday-surprise-for-girlfriend",
      "friendship-surprise",
      "personalised-digital-gifts",
    ],
    exampleIds: ["meera-anniversary"],
  },

  /* ------------------------------------------------------------------ */
  /* 17. christmas-surprise                                              */
  /* ------------------------------------------------------------------ */
  {
    slug: "christmas-surprise",
    title: "Christmas Surprise Online: A Royal Digital Gift from ₹49",
    description:
      "Send a Christmas surprise with snowfall, gold accents and your message. Preview a private link, share on WhatsApp. Mini ₹49, Premium ₹99, Ultimate ₹199.",
    h1: "Christmas Surprise: A Royal Winter Reveal They Will Reopen",
    eyebrow: "Christmas",
    intro: [
      "Christmas mornings fill up fast: group chats, forwards, the same playlist. A Wishora Christmas surprise gives them a quiet, private moment that feels chosen — deep forest green, soft snowfall and gold light, with their name written into the headline.",
      "They tap a floating gift box under falling snow. Your words arrive slowly, and with Premium or Ultimate a photo sits in a Polaroid frame like something pulled from a mantel.",
      "Create it ahead of Christmas Eve, preview every frame, then share the private link when you are ready. Mini starts at ₹49.",
    ],
    occasionId: "christmas",
    packageHint: "premium",
    primaryKeyword: "christmas surprise online",
    secondaryKeywords: [
      "digital christmas gift",
      "online christmas surprise",
      "personalised christmas message",
      "christmas gift for girlfriend online",
      "last minute christmas gift digital",
    ],
    ctaLabel: "Create a Christmas surprise",
    sections: [
      {
        heading: "Why a digital Christmas surprise still feels special",
        body: [
          "Physical gifts matter, but the words often get rushed into a card. A digital reveal lets you write the message properly, schedule it for Christmas morning with Ultimate, and let them open it in bed before the day begins.",
          "It also works when you are far away, when the courier is late, or when you want something private that only they see.",
        ],
      },
      {
        heading: "What they open on Christmas",
        body: [
          "A deep green winter scene with soft snowfall and gold accents. A gift box floats; when they tap it, the lid lifts and a Merry Christmas headline with their name leads into your message.",
          "Premium adds one photo in a Polaroid frame. Ultimate adds up to five photos, a longer reveal, a finale animation and a scheduled unlock so it opens at the hour you choose.",
        ],
      },
      {
        heading: "Writing a Christmas message that is not generic",
        body: [
          "Skip 'Season's greetings'. Name one memory from this year, one thing you are grateful for about them, and one hope for the days ahead. Four honest sentences beat a long greeting-card paragraph.",
          "You have up to 400 characters. Leave room for their name in the headline — Wishora places it for you.",
        ],
      },
      {
        heading: "Timing and privacy for the holidays",
        body: [
          "Unpaid drafts are deleted after 48 hours, so finish and pay when the words feel right. Paid surprises stay available for 365 days, which means they can reopen it next Christmas if they like.",
          "Only share the private link with them. Anyone with the link can open it, so avoid posting it in large family groups unless that is the point.",
        ],
      },
      {
        heading: "Which package for Christmas",
        body: [
          "Mini (₹49) is enough for a warm message and gift reveal. Premium (₹99) is the sweet spot if you have one favourite photo from the year. Ultimate (₹199) is ideal when you want a gallery and a Christmas-morning unlock.",
          "Pair it with a small physical gift if you like — the link carries the story.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I schedule the Christmas surprise for Christmas morning?",
        answer:
          "Yes, with Ultimate. Choose an unlock time between five minutes and 365 days ahead. They see a countdown until then.",
      },
      {
        question: "Does it work for friends and family, not only partners?",
        answer:
          "Yes. Write the names and message for whoever you are celebrating with — parents, siblings, friends or a partner.",
      },
      {
        question: "Can I send it if we are in different cities or countries?",
        answer:
          "Yes. It opens in any modern browser. No app or account is needed for the recipient.",
      },
      {
        question: "How long does the Christmas surprise stay available?",
        answer:
          "For 365 days after payment, or after the unlock time if scheduled. Then it is permanently deleted.",
      },
      {
        question: "Is this only for Christmas Day?",
        answer:
          "No. Use it for Christmas Eve, Boxing Day, or any winter holiday moment when you want a private reveal.",
      },
    ],
    relatedBlogSlugs: ["create-personalised-online-birthday-surprise", "digital-gifts-for-long-distance-relationships"],
    relatedSlugs: [
      "new-year-surprise",
      "birthday-surprise",
      "anniversary-surprise",
      "love-letter",
      "thank-you-message",
      "personalised-digital-gifts",
    ],
    exampleIds: ["aria-christmas"],
  },

  /* ------------------------------------------------------------------ */
  /* 18. new-year-surprise                                               */
  /* ------------------------------------------------------------------ */
  {
    slug: "new-year-surprise",
    title: "New Year Surprise Online: Midnight Digital Gift from ₹49",
    description:
      "Send a New Year surprise with champagne light, gold accents and your message. Preview first, share a private link. From ₹49.",
    h1: "New Year Surprise: Step Into Midnight With a Royal Reveal",
    eyebrow: "New Year",
    intro: [
      "New Year's Eve is loud. A Wishora New Year surprise is the quiet toast between you two: midnight navy, rising champagne light and a headline with their name before your words arrive.",
      "Use it as a midnight unlock, a morning-after note, or a private wish before the countdown. They open a private link — no app, no login.",
      "Mini starts at ₹49. Premium and Ultimate add photos and, with Ultimate, a scheduled unlock timed to the stroke of twelve.",
    ],
    occasionId: "new-year",
    packageHint: "ultimate",
    primaryKeyword: "new year surprise online",
    secondaryKeywords: [
      "digital new year gift",
      "online new year message",
      "happy new year surprise",
      "new year gift for girlfriend",
      "midnight new year surprise",
    ],
    ctaLabel: "Create a New Year surprise",
    sections: [
      {
        heading: "A midnight moment that is only theirs",
        body: [
          "Group chats fill with fireworks stickers. This is different: a dark, gold-lit reveal that opens when you choose. Ultimate's scheduled unlock is built for midnight in their time zone.",
          "If you will be together, send it a few minutes before twelve so you can watch their face. If you are apart, time it so you are both on a call when it unlocks.",
        ],
      },
      {
        heading: "What the New Year experience looks like",
        body: [
          "A midnight navy background with rising champagne glow. They tap a gift box and see a Happy New Year headline with their name, then your message line by line.",
          "Premium adds a Polaroid photo. Ultimate adds up to five photos, a longer reveal and a finale animation — fitting for a year you want to begin deliberately.",
        ],
      },
      {
        heading: "What to write for the year ahead",
        body: [
          "Name one hope you share, one thing you are proud of from this year, and one small promise for the next. Keep it specific; avoid empty resolutions language.",
          "The default closing question is 'Ready to step into this year together?' You can edit it with the letter reveal, up to 120 characters.",
        ],
      },
      {
        heading: "Planning ahead of New Year's Eve",
        body: [
          "Unpaid drafts expire after 48 hours, so finish and pay a day or two early if you want a midnight unlock. Paid surprises stay for 365 days — long enough to reopen on a quiet January evening.",
          "Preview the whole experience before you pay so the tone matches how you two talk.",
        ],
      },
      {
        heading: "Packages for a New Year toast",
        body: [
          "Mini (₹49) covers the reveal and message. Premium (₹99) is strong if you have one photo from the year you are leaving. Ultimate (₹199) is the package for a timed midnight unlock and a fuller gallery.",
          "You can also send a New Year surprise in the first week of January if midnight got away from you — the theme still fits a fresh start.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I make it unlock at midnight?",
        answer:
          "Yes, with Ultimate. Set the unlock time carefully against the recipient's time zone so it opens at the stroke of twelve for them.",
      },
      {
        question: "Is this only for romantic partners?",
        answer:
          "No. It works for friends, siblings or anyone you want to step into the year with. Adjust the message accordingly.",
      },
      {
        question: "What if they open it the next morning?",
        answer:
          "That is fine. The surprise stays available for 365 days after payment or after the unlock time, so they can open it when the night settles.",
      },
      {
        question: "Can I use photos from this past year?",
        answer:
          "Yes. Premium includes one photo; Ultimate includes up to five. JPEG, PNG or WebP, up to 5 MB each.",
      },
      {
        question: "How do I share it on New Year's Eve?",
        answer:
          "After payment you get a private link. Send it on WhatsApp, Instagram, SMS or email — ideally just before you want them to open it, or rely on the scheduled unlock.",
      },
    ],
    relatedBlogSlugs: ["romantic-anniversary-surprise-ideas", "digital-gifts-for-long-distance-relationships"],
    relatedSlugs: [
      "christmas-surprise",
      "birthday-surprise",
      "love-letter",
      "anniversary-surprise",
      "proposal-surprise",
      "personalised-digital-gifts",
    ],
    exampleIds: ["noah-new-year"],
  },
];

export const LANDING_SLUGS: string[] = LANDING_PAGES.map((page) => page.slug);

export const LANDING_BY_SLUG: Record<string, LandingPage> = Object.fromEntries(
  LANDING_PAGES.map((page) => [page.slug, page]),
);

export const landingUpdatedAt = "2026-12-15";

export function getLanding(slug: string): LandingPage | undefined {
  return LANDING_BY_SLUG[slug];
}
