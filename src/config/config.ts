import "dotenv/config";
  export const config = {
    prefix: "tenshi",
    token: process.env.DISCORD_TOKEN ?? "",
  };