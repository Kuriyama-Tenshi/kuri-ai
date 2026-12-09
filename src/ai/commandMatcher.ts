// Lets messageHandler.ts respond to natural phrasing ("hey tenshi, race me!")
// instead of requiring an exact "tenshi <command>" syntax.

const commandPhrases: Record<string, string[]> = {
  greet: ["hi tenshi", "hey tenshi", "hello tenshi", "yo tenshi", "hi", "hey", "hello", "yo"],
  rps: ["rock paper scissors", "rps"],
  coinflip: ["flip a coin", "coin flip", "coinflip", "flip"],
  dice: ["roll the dice", "roll dice", "dice roll", "dice"],
  guess: ["guessing game", "guess the number", "number guessing", "guess"],
  hangman: ["hangman"],
  scramble: ["word scramble", "unscramble", "scramble"],
  highlow: ["higher or lower", "higher lower", "highlow"],
  wouldyourather: ["would you rather", "wyr"],
  dare: ["dare me", "give me a dare", "dare"],
  truth: ["ask me a truth", "truth or dare", "truth"],
  "8ball": ["magic 8 ball", "8 ball", "8ball"],
  typingrace: ["typing race", "type race", "typing test", "race me", "typingrace"],
  poll: ["make a poll", "start a poll", "poll"],
  pick: ["pick one", "pick for me", "pick"],
  daily: ["daily prompt", "prompt of the day", "daily"],
  fact: ["fun fact", "random fact", "fact"],
  joke: ["tell me a joke", "make me laugh", "joke"],
  meme: ["send a meme", "meme"],
  remind: ["remind me", "set a reminder", "reminder"],
  confess: ["confession", "confess"],
  cancel: ["cancel game", "stop the game", "nevermind", "cancel"],
};

// Flattened once, longest phrase first, so multi-word phrases (e.g. "truth or
// dare") take priority over shorter single-word ones (e.g. "truth"/"dare")
// that might also appear in the same message.
const flatPhrases = Object.entries(commandPhrases)
  .flatMap(([command, phrases]) => phrases.map(phrase => ({ command, phrase })))
  .sort((a, b) => b.phrase.length - a.phrase.length);

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsPhrase(content: string, phrase: string): boolean {
  const pattern = new RegExp(`\\b${escapeRegExp(phrase).replace(/\s+/g, "\\s+")}\\b`, "i");
  return pattern.test(content);
}

export function mentionsTenshi(content: string): boolean {
  return /\btenshi\b/i.test(content);
}

export function matchCommand(content: string): { command: string; trigger: string } | null {
  for (const { command, phrase } of flatPhrases) {
    if (containsPhrase(content, phrase)) {
      return { command, trigger: phrase };
    }
  }
  return null;
}

// Removes the "tenshi" mention and the matched trigger phrase from a message,
// leaving whatever's left as usable arguments (e.g. "tenshi remind me in 10m
// to drink water" -> "in 10m to drink water"). Case is preserved since this
// runs against the raw message, not the lowercased copy used for matching.
export function extractArgs(rawContent: string, trigger: string): string {
  return rawContent
    .replace(/\btenshi\b/gi, "")
    .replace(new RegExp(`\\b${escapeRegExp(trigger).replace(/\s+/g, "\\s+")}\\b`, "i"), "")
    .replace(/\s+/g, " ")
    .trim();
}
