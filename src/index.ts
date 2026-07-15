import { config } from "./config/config.js";
import { startDiscord } from "./discord/client.js";
import "./database/db.js"; // importing this runs migrations on startup

startDiscord(config.token);