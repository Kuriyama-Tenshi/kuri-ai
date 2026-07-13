import {
    addMemory
}
from "../database/memory.js";


import {
    saveContext
}
from "./conversationMemory.js";



export function learnMemory(
    userId:string,
    message:string
){

    // Remove Kuri trigger word
    const cleanMessage =
    message
    .replace(/^kuri\s*/i,"")
    .trim();


    const text =
    cleanMessage.toLowerCase();



    // Preferences

    const preferencePatterns = [

        "i like ",
        "i love ",
        "i enjoy ",
        "my favorite "

    ];



    for(const pattern of preferencePatterns){


        if(text.startsWith(pattern)){


            const memory =
            cleanMessage
            .substring(pattern.length)
            .trim();



            if(memory.length > 2){


                addMemory(

                    userId,

                    "preference",

                    memory

                );


                return {

                    learned:true,

                    response:
                    `I'll remember that you like ${memory} 😊`

                };

            }

        }

    }





    // Projects

    const projectPatterns = [

        "i am working on ",
        "i'm working on ",
        "i am building ",
        "i'm building "

    ];



    for(const pattern of projectPatterns){


        if(text.startsWith(pattern)){


            saveContext(

                userId,

                cleanMessage

            );


            return {

                learned:true,

                response:
                "Got it! I'll remember what you are working on 😊"

            };

        }

    }



    return {

        learned:false,

        response:null

    };

}