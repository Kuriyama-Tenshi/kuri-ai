import { Client, GatewayIntentBits, Partials, Events } from "discord.js";
import { messageHandler } from "./messageHandler.js";
import { startReminderScheduler } from "../utilities/index.js";

export function startDiscord(token: string): void {
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.DirectMessages,
    ],
    partials: [Partials.Channel],
  });

  client.once(Events.ClientReady, readyClient => {
    console.log(`🤖 Online as ${readyClient.user.tag}`);
    startReminderScheduler(client);
  });

  client.on(Events.MessageCreate, message => {
    messageHandler(message).catch((err: unknown) => {
      console.error("Message handler error:", err instanceof Error ? err.stack ?? err.message : String(err));
    });
  });

  client.on(Events.Error, err => {
    console.error("Discord client error:", err.message);
  });

  void client.login(token).catch((err: unknown) => {
    console.error("Login failed:", err instanceof Error ? err.message : String(err));
  });
}
