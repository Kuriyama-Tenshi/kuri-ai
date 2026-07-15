import type { Client } from "discord.js";
import { EmbedBuilder } from "discord.js";

type Reminder = {
  userId: string;
  channelId: string;
  text: string;
  when: number;
};

const reminders: Reminder[] = [];

export function createPollPayload(input: string): { embed: EmbedBuilder } | null {
  const parts = input.replace(/^poll\s*/i, "").split("|").map(s => s.trim()).filter(Boolean);
  if (parts.length < 3) return null;
  const [question, ...options] = parts;
  const embed = new EmbedBuilder()
    .setTitle(question)
    .setDescription(options.map((o, i) => `**${i + 1}.** ${o}`).join("\n"))
    .setColor(0x8b5cf6);
  return { embed };
}

export function pickRandomMember(input: string): string | null {
  const parts = input.replace(/^pick\s*/i, "").split(",").map(s => s.trim()).filter(Boolean);
  if (!parts.length) return null;
  return parts[Math.floor(Math.random() * parts.length)] ?? null;
}

export function getDailyPrompt() { return "What made you smile today?"; }
export function getFunFact() { return "Honey never spoils."; }
export function getJoke() { return "Why did the scarecrow win an award? Because he was outstanding in his field."; }
export function getMeme() { return "No meme source is configured yet."; }

export function parseReminderDelay(raw: string): number | null {
  const match = raw.trim().match(/^(\d+)(s|m|h|d)$/i);
  if (!match) return null;
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  if (!Number.isFinite(amount) || amount <= 0) return null;
  if (unit === "s") return amount * 1000;
  if (unit === "m") return amount * 60 * 1000;
  if (unit === "h") return amount * 60 * 60 * 1000;
  if (unit === "d") return amount * 24 * 60 * 60 * 1000;
  return null;
}

export function addReminder(userId: string, channelId: string, text: string, when: number) {
  reminders.push({ userId, channelId, text, when });
}

export async function sendAnonymousConfession(client: Client, confession: string, guildId?: string) {
  const guild = guildId ? client.guilds.cache.get(guildId) : null;
  if (!guild) return false;
  const channel = guild.channels.cache.find(ch => ch.isTextBased() && !ch.isDMBased());
  if (!channel || !channel.isTextBased()) return false;
  await channel.send({
    embeds: [new EmbedBuilder().setTitle("Anonymous Confession").setDescription(confession).setColor(0x22c55e)],
  });
  return true;
}