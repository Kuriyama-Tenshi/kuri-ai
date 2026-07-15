import type { Message } from "discord.js";
import { config } from "../config/config.js";
import {
  hasActiveGame,
  clearGame,
  startCoinFlipMessage,
  startDiceMessage,
  startGuessGame,
  handleGuess,
  startHangman,
  handleHangman,
  startScramble,
  handleScramble,
  startHigherLower,
  handleHigherLower,
  startWouldYouRather,
  handleWouldYouRather,
  startTruthOrDare,
  startEightBall,
  handleEightBallQuestion,
  typingRace,
  handleTypingRace,
  startRPSMessage,
} from "../ai/game.js";

function normalize(text: string) {
  return text.toLowerCase().trim();
}

export async function messageHandler(message: Message) {
  if (message.author.bot) return;
  if (!message.content) return;

  const content = normalize(message.content);

  if (hasActiveGame(message.author.id)) {
    const reply =
      handleGuess(message.author.id, content) ??
      handleHangman(message.author.id, content) ??
      handleScramble(message.author.id, content) ??
      handleHigherLower(message.author.id, content) ??
      handleWouldYouRather(message.author.id, content) ??
      handleEightBallQuestion(message.author.id, content) ??
      handleTypingRace(message.author.id, content);

    if (reply) await message.reply(reply);
    return;
  }

  if (!content.startsWith(config.prefix)) return;

  const args = content.slice(config.prefix.length).split(/\s+/);
  const command = args.shift() ?? "";

  switch (command) {
    case "rps":
      await message.reply(startRPSMessage(args[0] ?? ""));
      break;

    case "coinflip":
    case "flip":
      await message.reply(startCoinFlipMessage());
      break;

    case "dice":
      await message.reply(startDiceMessage());
      break;

    case "guess":
      await message.reply(startGuessGame(message.author.id, Number(args[0]) || 10));
      break;

    case "hangman":
      await message.reply(startHangman(message.author.id));
      break;

    case "scramble":
      await message.reply(startScramble(message.author.id));
      break;

    case "highlow":
    case "higherlower":
      await message.reply(startHigherLower(message.author.id));
      break;

    case "wyr":
    case "wouldyourather":
      await message.reply(startWouldYouRather(message.author.id));
      break;

    case "truth":
      await message.reply(startTruthOrDare("truth"));
      break;

    case "dare":
      await message.reply(startTruthOrDare("dare"));
      break;

    case "8ball":
      await message.reply(startEightBall(message.author.id));
      break;

    case "typingrace":
      await message.reply(typingRace(message.author.id));
      break;

    case "cancel":
      clearGame(message.author.id);
      await message.reply("Current game cleared.");
      break;
  }
}