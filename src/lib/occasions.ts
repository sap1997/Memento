export const OCCASION_IDS = [
  "birthday",
  "anniversary",
  "i-love-you",
  "sorry",
  "thank-you",
  "friendship",
  "proposal",
  "missing-you",
  "congratulations",
  "just-because",
  "christmas",
  "new-year",
] as const;

export type OccasionId = (typeof OCCASION_IDS)[number];

export type RevealStyle = "gift" | "letter";

export type AmbientEffect =
  | "confetti"
  | "petals"
  | "hearts"
  | "bokeh"
  | "leaves"
  | "bubbles"
  | "stars"
  | "fireflies"
  | "streamers"
  | "sparkles"
  | "snow"
  | "champagne";

export interface OccasionTheme {
  scheme: "light" | "dark";
  /** Page background gradient start / end. */
  bg: string;
  bgEnd: string;
  /** Cards and panels that sit on the background. */
  surface: string;
  ink: string;
  muted: string;
  /** Strong brand colour for the occasion; also used as small text on bg. */
  accent: string;
  /** Text colour used on top of `accent`. */
  accentInk: string;
  soft: string;
  glow: string;
  /** Physical object colours: gift box body, ribbon, and letter paper. */
  box: string;
  ribbon: string;
  paper: string;
  /** Text colour on `paper`; defaults to `ink`. Needed for dark themes. */
  paperInk?: string;
}

export interface Occasion {
  id: OccasionId;
  name: string;
  /** One-line description used on occasion tiles. */
  blurb: string;
  /** Small line shown above the headline in the experience. */
  kicker: string;
  /** Headline template; `{recipient}` is replaced with the recipient's name. */
  headline: string;
  defaultMessage: string;
  finalQuestion: string;
  yesLabel: string;
  noLabel: string;
  defaultReveal: RevealStyle;
  effect: AmbientEffect;
  /** Whether a "since" date (together / friends since) makes sense. */
  asksSinceDate: boolean;
  sinceLabel?: string;
  theme: OccasionTheme;
}

export const OCCASIONS: Record<OccasionId, Occasion> = {
  birthday: {
    id: "birthday",
    name: "Birthday",
    blurb: "Make their day unforgettable",
    kicker: "Someone made a wish for you",
    headline: "Happy Birthday, {recipient}",
    defaultMessage:
      "Another year of you is the best gift the world got. I hope today feels as warm as you make everyone else feel. Make a wish — I already got mine.",
    finalQuestion: "Ready to make this your best year yet?",
    yesLabel: "Absolutely",
    noLabel: "Maybe later",
    defaultReveal: "gift",
    effect: "confetti",
    asksSinceDate: false,
    theme: {
      scheme: "light",
      bg: "#fff4e2",
      bgEnd: "#ffe2d4",
      surface: "#fffbf5",
      ink: "#3a1a10",
      muted: "#74463a",
      accent: "#ad3624",
      accentInk: "#ffffff",
      soft: "#ffd4a8",
      glow: "#ff9e4a",
      box: "#e8604c",
      ribbon: "#f6c453",
      paper: "#fff6e8",
    },
  },
  anniversary: {
    id: "anniversary",
    name: "Anniversary",
    blurb: "Celebrate every day together",
    kicker: "Every day with you counts",
    headline: "Happy Anniversary, {recipient}",
    defaultMessage:
      "From our first hello to this very moment, choosing you has been the easiest decision I've ever made. Here's to all the days behind us, and every one still ahead.",
    finalQuestion: "Would you choose me all over again?",
    yesLabel: "Always",
    noLabel: "Let me think",
    defaultReveal: "letter",
    effect: "petals",
    asksSinceDate: true,
    sinceLabel: "Together since",
    theme: {
      scheme: "light",
      bg: "#fbf0e6",
      bgEnd: "#f2dccd",
      surface: "#fff9f3",
      ink: "#2e1320",
      muted: "#664350",
      accent: "#8a2846",
      accentInk: "#fff6ee",
      soft: "#efd0b8",
      glow: "#e0a868",
      box: "#8a2846",
      ribbon: "#e2b66e",
      paper: "#fff6ea",
    },
  },
  "i-love-you": {
    id: "i-love-you",
    name: "I Love You",
    blurb: "Say it like never before",
    kicker: "There's something I need to tell you",
    headline: "{recipient}, I love you",
    defaultMessage:
      "I love the way you laugh at your own jokes, the way you say my name, and the quiet way you make everything feel like home. I don't say it enough — so I made you this.",
    finalQuestion: "Do you know how special you are to me?",
    yesLabel: "I do",
    noLabel: "Tell me more",
    defaultReveal: "letter",
    effect: "hearts",
    asksSinceDate: true,
    sinceLabel: "Together since",
    theme: {
      scheme: "light",
      bg: "#ffeef0",
      bgEnd: "#ffd9e0",
      surface: "#fff8f9",
      ink: "#3b0e1d",
      muted: "#743647",
      accent: "#a81b42",
      accentInk: "#ffffff",
      soft: "#ffc2d0",
      glow: "#ff7a9a",
      box: "#d6385e",
      ribbon: "#ffd1db",
      paper: "#fff5f7",
    },
  },
  sorry: {
    id: "sorry",
    name: "Sorry",
    blurb: "Say it sincerely",
    kicker: "Before anything else, I owe you this",
    headline: "I'm sorry, {recipient}",
    defaultMessage:
      "I got it wrong, and you didn't deserve that. No excuses — just the truth: you matter to me more than being right. I'd love the chance to make it better.",
    finalQuestion: "Can we start again?",
    yesLabel: "Yes, let's",
    noLabel: "Not yet",
    defaultReveal: "letter",
    effect: "bokeh",
    asksSinceDate: false,
    theme: {
      scheme: "light",
      bg: "#eef0f8",
      bgEnd: "#e1e0f1",
      surface: "#f9f9fd",
      ink: "#1e2142",
      muted: "#4b4f76",
      accent: "#464b96",
      accentInk: "#ffffff",
      soft: "#d8dbf0",
      glow: "#a9b2ea",
      box: "#6c72b8",
      ribbon: "#f3e6c8",
      paper: "#fbfaf6",
    },
  },
  "thank-you": {
    id: "thank-you",
    name: "Thank You",
    blurb: "Gratitude, beautifully wrapped",
    kicker: "A small thank you for something big",
    headline: "Thank you, {recipient}",
    defaultMessage:
      "For showing up, for every kindness you never mentioned, and for making things lighter just by being there. I noticed all of it, and I'm so grateful.",
    finalQuestion: "Will you let me return the favour?",
    yesLabel: "Of course",
    noLabel: "No need",
    defaultReveal: "gift",
    effect: "leaves",
    asksSinceDate: false,
    theme: {
      scheme: "light",
      bg: "#f2f5ea",
      bgEnd: "#e2ead5",
      surface: "#fbfcf7",
      ink: "#1c2a1b",
      muted: "#46593f",
      accent: "#3a6536",
      accentInk: "#ffffff",
      soft: "#d4e2c4",
      glow: "#b9d49a",
      box: "#5e8c56",
      ribbon: "#f4d9a6",
      paper: "#fdfbf4",
    },
  },
  friendship: {
    id: "friendship",
    name: "Friendship",
    blurb: "For your favourite person",
    kicker: "To my person, my partner in crime",
    headline: "Hey {recipient}, this one's for you",
    defaultMessage:
      "Through bad haircuts, worse decisions and the best late-night talks, you've been there. Thank you for being my constant. Life is better with you in it.",
    finalQuestion: "Best friends forever?",
    yesLabel: "Forever",
    noLabel: "Hmm…",
    defaultReveal: "gift",
    effect: "bubbles",
    asksSinceDate: true,
    sinceLabel: "Friends since",
    theme: {
      scheme: "light",
      bg: "#fff5dd",
      bgEnd: "#e2f3ee",
      surface: "#fffcf3",
      ink: "#12302b",
      muted: "#3b5b54",
      accent: "#146a5b",
      accentInk: "#ffffff",
      soft: "#ffe6a3",
      glow: "#8ed9c6",
      box: "#1f8a7a",
      ribbon: "#ffc94d",
      paper: "#fffbf0",
    },
  },
  proposal: {
    id: "proposal",
    name: "Proposal",
    blurb: "Ask the biggest question",
    kicker: "I've been waiting to ask you something",
    headline: "{recipient}, my forever",
    defaultMessage:
      "Every road I've taken has led me to you. I want to spend all my days making you laugh, holding your hand and building a life that feels like us.",
    finalQuestion: "Will you marry me?",
    yesLabel: "Yes!",
    noLabel: "No",
    defaultReveal: "letter",
    effect: "stars",
    asksSinceDate: true,
    sinceLabel: "Together since",
    theme: {
      scheme: "dark",
      bg: "#1c1430",
      bgEnd: "#3a1c3e",
      surface: "#2a1f40",
      ink: "#fbf3e6",
      muted: "#d7c6d9",
      accent: "#e9c47f",
      accentInk: "#2a1a10",
      soft: "#3a2b52",
      glow: "#f0d090",
      box: "#7a4a9e",
      ribbon: "#e9c47f",
      paper: "#fbf5ea",
      paperInk: "#2a1a2e",
    },
  },
  "missing-you": {
    id: "missing-you",
    name: "Missing You",
    blurb: "Close the distance",
    kicker: "Wherever you are right now",
    headline: "Missing you, {recipient}",
    defaultMessage:
      "The distance is real, but so is this: you're the first thing I think of in the morning and the last thing at night. Counting the days until I see you again.",
    finalQuestion: "Can I see you soon?",
    yesLabel: "Very soon",
    noLabel: "Count the days",
    defaultReveal: "letter",
    effect: "fireflies",
    asksSinceDate: true,
    sinceLabel: "Together since",
    theme: {
      scheme: "light",
      bg: "#e9eef8",
      bgEnd: "#dcd9ef",
      surface: "#f7f8fc",
      ink: "#17223a",
      muted: "#45526c",
      accent: "#324d7b",
      accentInk: "#ffffff",
      soft: "#d0dbef",
      glow: "#9db6e8",
      box: "#4e6ea6",
      ribbon: "#f2d7a0",
      paper: "#faf8f3",
    },
  },
  congratulations: {
    id: "congratulations",
    name: "Congratulations",
    blurb: "Cheer their big win",
    kicker: "Look at what you did",
    headline: "Congratulations, {recipient}!",
    defaultMessage:
      "All those late nights and quiet doubts led right here. You earned every bit of this moment, and I'm so proud of you. This is just the beginning.",
    finalQuestion: "Shall we celebrate together?",
    yesLabel: "Let's go",
    noLabel: "Later",
    defaultReveal: "gift",
    effect: "streamers",
    asksSinceDate: false,
    theme: {
      scheme: "light",
      bg: "#eef7f0",
      bgEnd: "#fff1d6",
      surface: "#fafdf9",
      ink: "#10291f",
      muted: "#3d594b",
      accent: "#185d43",
      accentInk: "#ffffff",
      soft: "#cde8d7",
      glow: "#f2c96b",
      box: "#1e6b4f",
      ribbon: "#e8b84a",
      paper: "#fffbf1",
    },
  },
  "just-because": {
    id: "just-because",
    name: "Just Because",
    blurb: "No reason needed",
    kicker: "No occasion. Just you.",
    headline: "Thinking of you, {recipient}",
    defaultMessage:
      "No special date, no big reason — I just wanted you to know you crossed my mind today and made me smile. So here's a little something to make you smile back.",
    finalQuestion: "Did this make you smile?",
    yesLabel: "It did",
    noLabel: "Try harder",
    defaultReveal: "gift",
    effect: "sparkles",
    asksSinceDate: false,
    theme: {
      scheme: "light",
      bg: "#f6eefb",
      bgEnd: "#ffe8dc",
      surface: "#fdf9ff",
      ink: "#2a1838",
      muted: "#5b476b",
      accent: "#7339a8",
      accentInk: "#ffffff",
      soft: "#e6d5f5",
      glow: "#f5b79b",
      box: "#8a4fbf",
      ribbon: "#ffc2a6",
      paper: "#fffaf6",
    },
  },
  christmas: {
    id: "christmas",
    name: "Christmas",
    blurb: "A royal winter surprise",
    kicker: "Under the lights, just for you",
    headline: "Merry Christmas, {recipient}",
    defaultMessage:
      "This season is warmer because you're in it. May your days feel quiet and golden, your evenings full of soft light, and your heart as full as mine feels writing this.",
    finalQuestion: "Shall we make next Christmas even sweeter?",
    yesLabel: "Yes, together",
    noLabel: "Ask again later",
    defaultReveal: "gift",
    effect: "snow",
    asksSinceDate: false,
    theme: {
      scheme: "dark",
      bg: "#0c1a14",
      bgEnd: "#1a2f24",
      surface: "#15261d",
      ink: "#f6f0e4",
      muted: "#c5d4c8",
      accent: "#d4a84b",
      accentInk: "#1a1408",
      soft: "#243d30",
      glow: "#e8c878",
      box: "#8b1e2d",
      ribbon: "#d4a84b",
      paper: "#f7f1e4",
      paperInk: "#1a241c",
    },
  },
  "new-year": {
    id: "new-year",
    name: "New Year",
    blurb: "Midnight gold, new beginnings",
    kicker: "Before the year turns",
    headline: "Happy New Year, {recipient}",
    defaultMessage:
      "Here's to every quiet hope we carry into midnight — and to walking into the next year with you beside me. May it be kind, brave, and full of the moments we choose on purpose.",
    finalQuestion: "Ready to step into this year together?",
    yesLabel: "Let's begin",
    noLabel: "One more wish",
    defaultReveal: "gift",
    effect: "champagne",
    asksSinceDate: false,
    theme: {
      scheme: "dark",
      bg: "#080c18",
      bgEnd: "#15122a",
      surface: "#12182a",
      ink: "#f6f0e4",
      muted: "#c8c2d6",
      accent: "#e2c27a",
      accentInk: "#1a1408",
      soft: "#1e2438",
      glow: "#f0d89a",
      box: "#1e3a5f",
      ribbon: "#e2c27a",
      paper: "#f8f4ea",
      paperInk: "#161820",
    },
  },
};

export const OCCASION_LIST: readonly Occasion[] = OCCASION_IDS.map((id) => OCCASIONS[id]);

export function isOccasionId(value: unknown): value is OccasionId {
  return typeof value === "string" && (OCCASION_IDS as readonly string[]).includes(value);
}

export function getOccasion(id: OccasionId): Occasion {
  return OCCASIONS[id];
}

/** Fills the `{recipient}` token. Output is plain text — never rendered as HTML. */
export function formatHeadline(occasion: Occasion, recipient: string): string {
  return occasion.headline.replace("{recipient}", recipient.trim() || "you");
}

export const REVEAL_STYLES: Record<RevealStyle, { name: string; description: string }> = {
  gift: {
    name: "Gift reveal",
    description: "A floating gift box — lid lifts, light escapes, then a typed note on paper.",
  },
  letter: {
    name: "Love letter",
    description: "A sealed envelope that opens into a letter that writes itself.",
  },
};
