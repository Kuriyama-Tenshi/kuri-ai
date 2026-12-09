# Tenshi bot: full setup from the beginning

Do every step in order. Do not skip any. After each step, check the "You should see" line before moving on.

---

## STEP 1. Install Node.js (skip if `node -v` already prints v18 or higher)
1. Go to https://nodejs.org and download the **LTS** version.
2. Run the installer with the default options.
3. Close and reopen PowerShell, then run:
       node -v
       npm -v
   You should see two version numbers (node v18 or higher).

## STEP 2. Set up the Discord application
1. Open https://discord.com/developers/applications and select your application.
2. **Bot** tab:
   - Set Username to `Tenshi` and save.
   - Under Privileged Gateway Intents, switch **Message Content Intent** ON and save.
   - Click **Reset Token**, copy the token, and keep it somewhere private for Step 5.
3. **OAuth2 > URL Generator**:
   - Scopes: tick `bot`.
   - Bot Permissions: View Channels, Send Messages, Read Message History, Embed Links.
4. Open the generated URL at the bottom, pick your server, and authorize.
   You should see the bot in the server's member list (offline for now).

## STEP 3. Start with a clean project folder
1. If an old `kuri-ai` folder exists, rename it to `kuri-ai-old` so nothing stale gets mixed in.
2. Unzip `tenshi-bot-project.zip` into a new folder:
       C:\Users\EVGA 3070\Documents\Projects\kuri-ai
3. Open that folder. You should see: `src`, `package.json`, `tsconfig.json`, `.env.example`, `.gitignore`, `SETUP.md`.
4. Open `src` and confirm these exist:
   - src/index.ts
   - src/config/config.ts
   - src/ai/ : commandMatcher.ts, emotion.ts, game.ts, memoryLearning.ts, personality.ts
   - src/database/ : db.ts, memory.ts, migrations.ts
   - src/discord/ : client.ts, messageHandler.ts
   - src/utilities/ : index.ts, logger.ts

## STEP 4. Make sure the code is the new version
Open `src/discord/messageHandler.ts` and search for the word `DEBUG`.
There should be NO matches. If you find any, you have an old file; re-extract the zip.

## STEP 5. Create the .env file with your token
1. In the project folder, copy `.env.example` and rename the copy to exactly `.env`
   (Windows may hide extensions: turn on View > File name extensions so it is not `.env.txt`).
2. Open `.env` and replace the placeholder so the file contains one line:
       DISCORD_TOKEN=your_real_token_here
   No quotes, no spaces, no extra lines.

## STEP 6. Install dependencies
Open PowerShell and run these one at a time, waiting for each to finish:
       cd "C:\Users\EVGA 3070\Documents\Projects\kuri-ai"
       npm install
       npm approve-scripts better-sqlite3
       npm approve-scripts esbuild
       npm rebuild better-sqlite3
       npm rebuild esbuild
You should see a `node_modules` folder appear, and no red errors on the rebuild lines.
(Warnings about vulnerabilities or a new npm version can be ignored.)

## STEP 7. Build
       npm run build
You should see no output other than the command echo, and a `dist` folder appears.
If you see errors, stop here and send them to Claude.

## STEP 8. Start the bot
       npm start
You should see:  Tenshi is online as Tenshi#....
The bot now shows online in your server. Leave this window open; closing it stops the bot.

## STEP 9. Test in the server
Type each of these in a channel the bot can see:
- hey tenshi            -> greeting
- @Tenshi hi            -> greeting (real @mention)
- tenshi flip a coin    -> heads or tails
- tenshi roll the dice  -> a number
- tenshi rock paper scissors, I pick rock
- tenshi tell me a joke
- tenshi remind me in 1m to stretch   -> pings you after about a minute
- tenshi let's play typing race       -> then type the phrase it shows

## STEP 10. Stop and restart later
- Stop: press Ctrl + C in the terminal.
- Start again: open PowerShell, `cd` into the project folder, then
  `npm run build` (only if code changed) and `npm start`.

---

## Troubleshooting quick list
- Bot online but silent: Message Content Intent is off (Step 2), or you ran `npm start` without `npm run build` after changing code.
- "Login failed": the token in `.env` is wrong, has quotes/spaces, or the file is named `.env.txt`.
- `tsx`/`esbuild` or `better-sqlite3` errors: redo the approve-scripts and rebuild lines in Step 6.
- Wrong bot name in the terminal: the token belongs to a different Discord application than the one you renamed.
- Never share or commit `.env`. If the token leaks, reset it in the Developer Portal.

## Later
Hosting: the bot must run 24/7 on a host with persistent disk. The SQLite file `tenshi-memory.db` is created next to where the bot runs.
