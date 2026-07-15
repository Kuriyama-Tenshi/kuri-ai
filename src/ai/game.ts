// Consolidated from the old ai/game.ts and ai/brain.ts, which were duplicates.
// This is the stricter-typed version (readonly arrays / `as const`).

type GameType =
  | "rps"
  | "coinflip"
  | "dice"
  | "guess"
  | "hangman"
  | "scramble"
  | "highlow"
  | "wouldyourather"
  | "truthordare"
  | "8ball"
  | "simonsays"
  | "typingrace"
  | "tictactoe"
  | "connectfour"
  | "blackjack"
  | "memorymatch";

type ActiveGame = {
  type: GameType;
  active: boolean;
  data?: unknown;
};

type GuessState = {
  answer: number;
  attempts: number;
  max: number;
};

type HangmanState = {
  word: string;
  guessed: string[];
  attempts: number;
};

type ScrambleState = {
  word: string;
  scrambled: string;
};

type HighLowState = {
  current: number;
  next: number;
};

type TypingRaceState = {
  phrase: string;
  start: number;
};

type WouldYouRatherState = {
  prompt: string;
  option1: string;
  option2: string;
};

const activeGames = new Map<string, ActiveGame>();

const words = [
  "banana",
  "discord",
  "tenshi",
  "computer",
  "galaxy",
  "pencil",
  "dragon",
  "astronaut",
];

const typingPhrases = [
  "the quick brown fox jumps over the lazy dog",
  "pack my box with five dozen liquor jugs",
  "sphinx of black quartz judge my vow",
  "how vexingly quick daft zebras jump",
  "five quacking zephyrs jolt my wax bed",
  "jackdaws love my big sphinx of quartz",
  "the five boxing wizards jump quickly",
  "bright vixens jump dozy fowl quack",
  "quick zephyrs blow vexing daft jim",
  "waltz bad nymph for quick jigs vex",
  "crazy fredrick bought many very exquisite opal jewels",
  "we promptly judged antique ivory buckles for the next prize",
  "sixty zippers were quickly picked from the woven jute bag",
  "a mad boxer shot a quick gloved jab to the jaw of his dizzy opponent",
  "the job requires extra pluck and zeal from every young wage earner",
  "each freakish zebra has long been viewed as a jolly little joke",
  "just keep moving forward no matter how slow you go",
  "typing games are a fun way to build speed and accuracy",
  "practice makes progress even when perfection feels far away",
  "small steps every day create big improvements over time",
  "the stars shimmer softly above the silent valley",
  "beneath the old bridge the river moved like glass",
  "autumn leaves drifted quietly across the empty road",
  "a gentle breeze carried the scent of rain and pine",
  "moonlight spilled across the field like silver paint",
  "the lantern glowed warmly in the dark little room",
  "every storm eventually gives way to brighter skies",
  "he whispered a promise and walked into the dawn",
  "she carried hope in her pocket like a lucky charm",
  "the cat slept on the windowsill all afternoon",
  "the dog barked once and then fell silent",
  "birds circled overhead before disappearing into mist",
  "the bakery smelled like cinnamon and fresh bread",
  "the library was quiet except for a single page turning",
  "the train arrived late but everyone still smiled",
  "the child laughed when the balloon touched the ceiling",
  "fresh snow covered the street in a soft white blanket",
  "the campfire crackled while the night grew colder",
  "a distant thunderstorm rolled across the hills",
  "the garden bloomed with bright red roses",
  "the river curved through the town like a ribbon",
  "music filled the room and lifted every mood",
  "the painter mixed blue and gold on the canvas",
  "the old clock ticked steadily through the night",
  "a single candle flickered beside the bed",
  "the mountain trail climbed higher than expected",
  "the fisherman cast a line into the calm water",
  "the astronaut floated silently through the station",
  "the code compiled without a single warning",
  "always test your ideas before you trust them",
  "clean code is easier to read than clever code",
  "debugging teaches patience more than anything else",
  "write once read many is a useful habit",
  "the cursor blinked like a tiny heartbeat",
  "the keyboard clacked under rapid fingers",
  "simple words can still make a strong impression",
  "a tiny typo can change the whole meaning",
  "precision matters when every second counts",
  "focus on accuracy before chasing speed",
  "speed comes naturally after enough practice",
  "the forest floor was soft with moss and pine needles",
  "a fox darted past the trees and vanished",
  "the waterfall thundered into the pool below",
  "sunlight broke through the clouds in narrow beams",
  "the air smelled fresh after the summer rain",
  "a bicycle leaned against the fence by the gate",
  "the market buzzed with voices and color",
  "the chef sprinkled herbs over the finished dish",
  "the artist sketched a face in a few quick strokes",
  "the student copied the quote carefully onto paper",
  "the comet flashed briefly across the night sky",
  "the hallway echoed with soft footsteps",
  "the pillow was warm and perfectly still",
  "the jar of cookies disappeared by noon",
  "the bridge swayed slightly in the wind",
  "the sailor watched the horizon for signs of land",
  "the owl turned its head without making a sound",
  "the baby reached for the shiny spoon",
  "the elevator doors opened with a quiet ding",
  "the rain tapped gently against the windowpane",
  "the meadow was dotted with tiny wildflowers",
  "the clouds looked like brushed cotton",
  "the melody stayed in her head all day",
  "the clock on the wall was always a little fast",
  "the suitcase was heavier than it looked",
  "the magician smiled before the final reveal",
  "the red fox crossed the snowy path",
  "the warm soup helped after the long walk",
  "the candle burned down to a small pool of wax",
  "the notebook was full of half finished ideas",
  "the captain pointed toward the glowing lighthouse",
  "the phone buzzed once and then went quiet",
  "the little robot rolled across the table",
  "the storm passed leaving the sky clear and bright",
  "the meadow smelled like grass and rain",
  "the moon hung low over the sleeping town",
  "the suitcase held more memories than clothes",
  "the paper airplane glided across the room",
  "the parade moved slowly through the crowded street",
  "the kitten chased the string with endless energy",
  "the baker pulled fresh rolls from the oven",
  "the compass pointed north without hesitation",
  "the river sparkled beneath the afternoon sun",
  "the final answer was hidden in plain sight",
];

const eightBallAnswers = [
  "Yes.",
  "No.",
  "Maybe.",
  "Definitely.",
  "Absolutely not.",
  "Ask again later.",
  "Most likely.",
  "I wouldn't count on it.",
];

const truthQuestions = [
  "What is your biggest fear?",
  "What is something you're embarrassed about?",
  "What is a secret you've never told anyone?",
];

const dareQuestions = [
  "Say something nice about the person last mentioned in chat.",
  "Type your last emoji 5 times.",
  "Write a fake movie title about yourself.",
];

const eitherOr = [
  ["Coffee or tea?", "coffee", "tea"],
  ["Cats or dogs?", "cats", "dogs"],
  ["Summer or winter?", "summer", "winter"],
] as const;

function normalize(text: string) {
  return text.toLowerCase().trim().replace(/[^\w\s]/g, "");
}

function randomItem<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffleWord(word: string) {
  return word.split("").sort(() => Math.random() - 0.5).join("");
}

export function clearGame(userId: string) {
  activeGames.delete(userId);
}

export function getActiveGame(userId: string) {
  return activeGames.get(userId);
}

export function hasActiveGame(userId: string) {
  return activeGames.get(userId)?.active ?? false;
}

export function startRPS(move: string) {
  const userMove = normalize(move);
  const botMove = randomItem(["rock", "paper", "scissors"] as const);
  let result: "win" | "lose" | "draw" = "draw";

  if (userMove === botMove) {
    result = "draw";
  } else if (
    (userMove === "rock" && botMove === "scissors") ||
    (userMove === "paper" && botMove === "rock") ||
    (userMove === "scissors" && botMove === "paper")
  ) {
    result = "win";
  } else {
    result = "lose";
  }

  return { userMove, botMove, result };
}

export function coinFlip() {
  return randomItem(["heads", "tails"] as const);
}

export function diceRoll(sides = 6) {
  return Math.floor(Math.random() * sides) + 1;
}

export function startGuessGame(userId: string, max = 10) {
  const answer = Math.floor(Math.random() * max) + 1;
  activeGames.set(userId, {
    type: "guess",
    active: true,
    data: { answer, attempts: 0, max } as GuessState,
  });
  return `I'm thinking of a number between 1 and ${max}. Try to guess it.`;
}

export function handleGuess(userId: string, input: string) {
  const game = activeGames.get(userId);
  if (!game || game.type !== "guess" || !game.active) return null;

  const state = game.data as GuessState;
  const guess = Number(normalize(input));
  if (Number.isNaN(guess)) return "Please send a number.";

  state.attempts++;

  if (guess === state.answer) {
    clearGame(userId);
    return `Correct! You got it in ${state.attempts} tries.`;
  }

  if (state.attempts >= 5) {
    clearGame(userId);
    return `Out of tries. The answer was ${state.answer}.`;
  }

  return guess < state.answer ? "Too low." : "Too high.";
}

export function startHangman(userId: string) {
  const word = randomItem(words);
  activeGames.set(userId, {
    type: "hangman",
    active: true,
    data: { word, guessed: [], attempts: 6 } as HangmanState,
  });
  return `Hangman started! Word: ${"_ ".repeat(word.length).trim()}`;
}

export function handleHangman(userId: string, input: string) {
  const game = activeGames.get(userId);
  if (!game || game.type !== "hangman" || !game.active) return null;

  const state = game.data as HangmanState;
  const guess = normalize(input);

  if (guess.length === 1) {
    if (!state.guessed.includes(guess)) state.guessed.push(guess);
    if (!state.word.includes(guess)) state.attempts--;
  } else {
    if (guess === state.word) {
      clearGame(userId);
      return `You won! The word was ${state.word}.`;
    }
    state.attempts--;
  }

  const display = state.word
    .split("")
    .map(ch => (state.guessed.includes(ch) ? ch : "_"))
    .join(" ");

  if (!display.includes("_")) {
    clearGame(userId);
    return `You solved it! ${state.word}`;
  }

  if (state.attempts <= 0) {
    clearGame(userId);
    return `Game over. The word was ${state.word}.`;
  }

  return `${display} | Attempts left: ${state.attempts}`;
}

export function startScramble(userId: string) {
  const word = randomItem(words);
  const scrambled = shuffleWord(word);
  activeGames.set(userId, {
    type: "scramble",
    active: true,
    data: { word, scrambled } as ScrambleState,
  });
  return `Unscramble this word: **${scrambled}**`;
}

export function handleScramble(userId: string, input: string) {
  const game = activeGames.get(userId);
  if (!game || game.type !== "scramble" || !game.active) return null;

  const state = game.data as ScrambleState;
  if (normalize(input) === state.word) {
    clearGame(userId);
    return "Correct!";
  }

  return "Nope, try again.";
}

export function startHigherLower(userId: string) {
  const current = diceRoll(100);
  const next = diceRoll(100);
  activeGames.set(userId, {
    type: "highlow",
    active: true,
    data: { current, next } as HighLowState,
  });
  return `Higher or lower than ${current}?`;
}

export function handleHigherLower(userId: string, input: string) {
  const game = activeGames.get(userId);
  if (!game || game.type !== "highlow" || !game.active) return null;

  const state = game.data as HighLowState;
  const guess = normalize(input);

  if (guess !== "higher" && guess !== "lower") return "Type higher or lower.";

  const correct = state.next > state.current ? "higher" : "lower";
  const result = guess === correct ? "Correct!" : `Wrong. It was ${correct}.`;
  clearGame(userId);
  return `${result} The number was ${state.next}.`;
}

export function startWouldYouRather(userId: string) {
  const [prompt, option1, option2] = randomItem(eitherOr);
  activeGames.set(userId, {
    type: "wouldyourather",
    active: true,
    data: { prompt, option1, option2 } as WouldYouRatherState,
  });
  return `Would you rather: **${prompt}**`;
}

export function handleWouldYouRather(userId: string, input: string) {
  const game = activeGames.get(userId);
  if (!game || game.type !== "wouldyourather" || !game.active) return null;

  const state = game.data as WouldYouRatherState;
  const guess = normalize(input);
  clearGame(userId);

  if (guess.includes(state.option1) || guess.includes(state.option2)) {
    return `Nice choice — you picked **${guess}**.`;
  }

  return `You answered **${input}**. Either works for me 💕`;
}

export function startTruthOrDare(type: "truth" | "dare") {
  return type === "truth" ? randomItem(truthQuestions) : randomItem(dareQuestions);
}

export function eightBall() {
  return randomItem(eightBallAnswers);
}

export function startEightBall(userId: string) {
  activeGames.set(userId, {
    type: "8ball",
    active: true,
  });
  return "Ask me a yes/no question, and I’ll answer like a Magic 8 Ball.";
}

export function handleEightBallQuestion(userId: string, input: string) {
  const game = activeGames.get(userId);
  if (!game || game.type !== "8ball" || !game.active) return null;

  const question = normalize(input);
  if (!question) return "Ask a question.";

  const answer = randomItem(eightBallAnswers);
  clearGame(userId);
  return answer;
}

export function simonSays() {
  const actions = ["jump", "clap", "spin", "sit down", "wave", "touch your nose"];
  return `Simon says ${randomItem(actions)}.`;
}

export function typingRace(userId: string) {
  const phrase = randomItem(typingPhrases);
  activeGames.set(userId, {
    type: "typingrace",
    active: true,
    data: { phrase, start: Date.now() } as TypingRaceState,
  });
  return `Type this as fast as you can:\n**${phrase}**`;
}

export function handleTypingRace(userId: string, input: string) {
  const game = activeGames.get(userId);
  if (!game || game.type !== "typingrace" || !game.active) return null;

  const state = game.data as TypingRaceState;
  if (normalize(input) === normalize(state.phrase)) {
    const time = ((Date.now() - state.start) / 1000).toFixed(2);
    clearGame(userId);
    return `Nice! You typed it in ${time}s.`;
  }

  return "Not exact. Try again.";
}

export function startCoinFlipMessage() {
  return `It landed on **${coinFlip()}**.`;
}

export function startDiceMessage() {
  return `You rolled a **${diceRoll()}**.`;
}

export function startRPSMessage(move: string) {
  const result = startRPS(move);
  if (result.result === "win") return `I chose **${result.botMove}**. You win!`;
  if (result.result === "lose") return `I chose **${result.botMove}**. You lose!`;
  return `I chose **${result.botMove}**. It's a draw!`;
}
