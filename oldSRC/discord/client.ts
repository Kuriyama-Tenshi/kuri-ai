import { Client, GatewayIntentBits, Partials, Events } from "discord.js";
import * as messageHandler from "./messageHandler.js";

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
    console.log(`🤖 Tenshi is online as ${readyClient.user.tag}`);
  });

  // call whichever export is available on the messageHandler module
  // @ts-ignore
  (messageHandler as any).registerMessageHandler?.(client) ?? (messageHandler as any).default?.registerMessageHandler?.(client);

  void client.login(token).catch((err: unknown) => {
    console.error("Login failed:", err instanceof Error ? err.message : String(err));
  });
}