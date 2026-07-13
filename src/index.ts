import "dotenv/config";

import {
    Client,
    GatewayIntentBits
} from "discord.js";


import {
    askTenshi
} from "./ai/brain.js";


import {
    getMemories
} from "./database/memory.js";


import {
    updateRelationship
} from "./personality/relationship.js";






const client = new Client({

    intents: [

        GatewayIntentBits.Guilds,

        GatewayIntentBits.GuildMessages,

        GatewayIntentBits.MessageContent

    ]

});







client.once("ready", () => {

    console.log(
        `🤖 Tenshi is online as ${client.user?.tag}`
    );

});









client.on(

    "messageCreate",

    async (message) => {



        // Ignore bots

        if(message.author.bot)
            return;





        console.log(
            "📩 Message received:",
            message.content
        );






        // Only respond when called

        if(

            !message.content
            .toLowerCase()
            .startsWith("tenshi")

        ){

            return;

        }







        try {



            // Build relationship

            try {

                updateRelationship(

                    message.author.id

                );

            }

            catch(error){

                console.log(
                    "Relationship error:",
                    error
                );

            }








            // Load memories

            let memories:any[] = [];



            try {


                memories =

                getMemories(

                    message.author.id

                );


            }

            catch(error){


                console.log(
                    "Memory error:",
                    error
                );


            }








            console.log(
                "🧠 Tenshi thinking..."
            );








            // Send to Tenshi brain

            const response =

            await askTenshi(

                message.author.id,

                message.content,

                memories

            );








            console.log(

                "🤖 Tenshi:",
                response

            );








            await message.reply({

                content: response

            });








        }

        catch(error){



            console.error(

                "❌ Tenshi Error:",

                error

            );



            await message.reply(

                "I had a small system error 🤖"

            );


        }




    }

);









client.login(

    process.env.DISCORD_TOKEN

);