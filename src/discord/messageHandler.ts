import type { Message } from "discord.js";
import { config } from "../config/config.js";
import { shouldSaveMemory } from "../ai/memoryLearning.js";
import { addMemory } from "../database/memory.js";
import { getRelationship, updateRelationship, getGreeting } from "../ai/personality.js";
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
import {
  createPollPayload,
  pickRandomMember,
  getDailyPrompt,
  getFunFact,
  getJoke,
  getMeme,
  parseReminderDelay,
  addReminder,
  sendAnonymousConfession,
} from "../utilities/index.js";

function normalize(text: string) {
  return text.toLowerCase().trim();
}

export async function messageHandler(message: Message) {
  console.log("[DEBUG] messageHandler fired. author:", message.author.tag, "bot:", message.author.bot, "content:", message.content);

  if (message.author.bot) return;
  if (!message.content) return;

  const content = normalize(message.content);
  console.log("[DEBUG] normalized content:", content, "| prefix:", config.prefix);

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

  const rel = updateRelationship(message.author.id);
  const greeting = getGreeting(rel.level);

  if (shouldSaveMemory(message.content)) {
    addMemory(message.author.id, "conversation", message.content);
  }

  if (!content.startsWith(config.prefix)) {
    console.log("[DEBUG] content doesn't start with prefix, ignoring");
    return;
  }

  const args = content.slice(config.prefix.length).trim().split(/\s+/);
  const command = args.shift() ?? "";
  console.log("[DEBUG] parsed command:", command, "args:", args);

  switch (command) {
    case "greet":
      await message.reply(greeting);
      break;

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

    case "poll": {
      const payload = createPollPayload(message.content);
      if (!payload) return void message.reply("Use: tenshi poll question | option1 | option2");
      await message.reply({ embeds: [payload.embed] });
      break;
    }

    case "pick": {
      const picked = pickRandomMember(message.content);
      if (!picked) return void message.reply("Use: tenshi pick A, B, C");
      await message.reply(`I picked **${picked}**.`);
      break;
    }

    case "daily":
      await message.reply(getDailyPrompt());
      break;

    case "fact":
      await message.reply(getFunFact());
      break;

    case "joke":
      await message.reply(getJoke());
      break;

    case "meme":
      await message.reply(getMeme());
      break;

    case "remind": {
      const delay = parseReminderDelay(args[0] ?? "");
      const text = args.slice(1).join(" ").trim();
      if (!delay || !text) return void message.reply("Use: tenshi remind 10m drink water");
      addReminder(message.author.id, message.channelId, text, Date.now() + delay);
      await message.reply(`Reminder set for ${args[0]}.`);
      break;
    }

    case "confess":
      if (!args.join(" ").trim()) return void message.reply("Use: tenshi confess your message");
      const ok = await sendAnonymousConfession(message.client, args.join(" "), message.guildId ?? undefined);
      await message.reply(ok ? "Sent." : "I couldn't send it.");
      break;

    case "cancel":
      clearGame(message.author.id);
      await message.reply("Current game cleared.");
      break;
  }
}