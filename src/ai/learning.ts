import type { Message } from "discord.js";
import { PermissionFlagsBits } from "discord.js";
import {
  addPair,
  getRecentPairs,
  isOptedOut,
  optIn,
  optOut,
  forgetUser,
  clearGuild,
} from "../database/learning.js";

const MIN_LENGTH = 2;
const MAX_LENGTH = 200;
const ADJACENT_WINDOW_MS = 20_000; // a message right after someone else's counts as a reply
const MATCH_THRESHOLD = 0.5; // how similar a message must be to a learned prompt (0 to 1)
const TOP_BAND = 0.1; // pick randomly among matches this close to the best one

// Words that should never be learned or repeated. Add your server's own list here.
export const blockedWords: string[] = [];

const stopwords = new Set([
  "a", "an", "the", "is", "to", "of", "and", "it", "in", "that", "this",
  "for", "on", "with", "at", "be", "or", "so", "but", "just", "i",
]);

const fallbackReplies = [
  "I'm still learning how everyone talks here, give me a little time 💕",
  "Hmm, I'm not sure what to say to that yet. Keep chatting and I'll pick it up!",
  "Ooh, I haven't heard that one before. Teach me by chatting with everyone!",
];

export function randomFallback(): string {
  return fallbackReplies[Math.floor(Math.random() * fallbackReplies.length)];
}

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isBlocked(text: string): boolean {
  const lower = text.toLowerCase();
  return blockedWords.some(word => new RegExp(`\\b${escapeRegExp(word.toLowerCase())}\\b`).test(lower));
}

// Returns the cleaned text if it is safe to learn from, or null to skip it.
export function cleanForLearning(raw: string): string | null {
  const text = raw.trim().replace(/\s+/g, " ");
  if (text.length < MIN_LENGTH || text.length > MAX_LENGTH) return null;

  if (/^[!?\/.\-$%&;~^]/.test(text)) return null; // other bots' commands
  if (/https?:\/\/|www\./i.test(text)) return null; // links
  if (/<@[!&]?\d+>|<#\d+>|@everyone|@here/i.test(text)) return null; // mentions
  if (/`/.test(text)) return null; // code
  if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(text)) return null; // emails

  const withoutEmoji = text.replace(/<a?:\w+:\d+>/g, "");
  if (/\d{7,}/.test(withoutEmoji.replace(/[\s().-]/g, ""))) return null; // phone numbers, long IDs

  if (/\btenshi\b/i.test(text)) return null; // addressed to the bot, not chat between people
  if (isBlocked(text)) return null;

  return text;
}

function tokenize(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/<a?:\w+:\d+>/g, " ")
    .replace(/[^\p{L}\p{N}\s']/gu, " ")
    .split(/\s+/);
  return new Set(words.filter(w => w.length > 0 && !stopwords.has(w)));
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let shared = 0;
  for (const word of a) if (b.has(word)) shared++;
  return shared / (a.size + b.size - shared);
}

type LastMessage = { authorId: string; content: string; time: number };
const lastByChannel = new Map<string, LastMessage>();

// Called for every normal chat message (not ones addressed to the bot).
// Learns (prompt -> response) pairs from Discord replies, and from messages
// that directly follow someone else's within a few seconds.
export async function learnFromMessage(message: Message) {
  try {
    if (!message.guildId) return; // never learn from DMs
    if (message.author.bot) return;
    if (isOptedOut(message.author.id)) {
      lastByChannel.delete(message.channelId);
      return;
    }

    const cleaned = cleanForLearning(message.content);
    if (!cleaned) {
      lastByChannel.delete(message.channelId);
      return;
    }

    const previous = lastByChannel.get(message.channelId);
    let learned = false;

    // 1) Explicit Discord reply
    if (message.reference?.messageId) {
      try {
        const referenced = await message.fetchReference();
        if (!referenced.author.bot && referenced.author.id !== message.author.id) {
          const prompt = cleanForLearning(referenced.content);
          if (prompt && !isOptedOut(referenced.author.id) && prompt.toLowerCase() !== cleaned.toLowerCase()) {
            addPair(message.guildId, prompt, cleaned, referenced.author.id, message.author.id, "reply");
            learned = true;
          }
        }
      } catch {
        // referenced message was deleted or unavailable; skip
      }
    }

    // 2) Message right after someone else's
    if (
      !learned &&
      !message.reference &&
      previous &&
      previous.authorId !== message.author.id &&
      Date.now() - previous.time <= ADJACENT_WINDOW_MS &&
      previous.content.toLowerCase() !== cleaned.toLowerCase()
    ) {
      addPair(message.guildId, previous.content, cleaned, previous.authorId, message.author.id, "adjacent");
    }

    lastByChannel.set(message.channelId, {
      authorId: message.author.id,
      content: cleaned,
      time: Date.now(),
    });
  } catch (err) {
    console.error("Learning error:", err instanceof Error ? err.message : String(err));
  }
}

// Looks for a learned reply to something similar to what the user just said.
export function findLearnedReply(guildId: string, rawText: string): string | null {
  const query = tokenize(rawText.replace(/<@[!&]?\d+>/g, " ").replace(/\btenshi\b/gi, " "));
  if (query.size === 0) return null;

  const candidates: { score: number; response: string }[] = [];
  for (const pair of getRecentPairs(guildId)) {
    const score = jaccard(query, tokenize(pair.prompt));
    if (score >= MATCH_THRESHOLD && !isBlocked(pair.response)) {
      candidates.push({ score, response: pair.response });
    }
  }
  if (candidates.length === 0) return null;

  const best = Math.max(...candidates.map(c => c.score));
  const pool = candidates.filter(c => c.score >= best - TOP_BAND);
  return pool[Math.floor(Math.random() * pool.length)].response;
}

// Privacy commands, only reached when someone addresses the bot.
// Returns a reply string, or null if the message isn't one of these commands.
export function handleLearningCommand(message: Message, text: string): string | null {
  const t = text.toLowerCase();
  const userId = message.author.id;

  if (/(don'?t|do not|stop)\s+(learn|learning|saving|recording)\s+(from\s+)?(me|my)/.test(t)) {
    optOut(userId);
    return "Okay, I won't learn from your messages anymore, and I deleted everything I had from you. Say \"tenshi learn from me again\" if you change your mind.";
  }

  if (/(learn from me again|start learning from me|you can learn from me)/.test(t)) {
    optIn(userId);
    return "Thanks! I'll learn from your messages again.";
  }

  if (/forget\s+(everything\s+)?(about\s+)?(me|my messages)/.test(t)) {
    forgetUser(userId);
    return "Done, I deleted everything I had learned from your messages.";
  }

  if (/(clear|reset|wipe)\s+(everything\s+)?(you\s+)?(learned|learning)/.test(t)) {
    if (!message.guildId) return "That only works inside a server.";
    if (!message.member?.permissions.has(PermissionFlagsBits.ManageGuild)) {
      return "Only people with the Manage Server permission can clear what I've learned.";
    }
    clearGuild(message.guildId);
    return "Done, I cleared everything I learned in this server.";
  }

  return null;
}
