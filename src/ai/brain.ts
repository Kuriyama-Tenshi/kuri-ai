import {
    getGreeting,
    tenshiPersonality
} from "../personality/personality.js";


import {
    getEmotion
} from "../personality/emotion.js";


import {
    getRelationship
} from "../personality/relationship.js";


import {
    getContext
} from "./conversationMemory.js";


import {
    addMemory
} from "../database/memory.js";





export async function askTenshi(

    userId:string,

    message:string,

    memories:any[]

){


    const cleanMessage = message
        .replace(/^tenshi[\s,:-]*/i, "")
        .trim();



    const text = cleanMessage.toLowerCase();




    const relationship =

    getRelationship(userId);







    // Automatic learning

    if(

        text.includes("i like") ||

        text.includes("i love")

    ){

        addMemory(

            userId,

            "preference",

            cleanMessage

        );

    }







    // Greeting

    if(

        text === "hi" ||

        text === "hello" ||

        text.startsWith("hey")

    ){

        return `

${getGreeting(relationship.level)}

I'm feeling ${getEmotion()} today 😊

`;

    }








    // Say hi

    if(

        text.startsWith("say hi to") ||

        text.startsWith("say hello to") ||

        text.startsWith("greet")

    ){


        const name = cleanMessage

            .replace(/say hi to/i,"")

            .replace(/say hello to/i,"")

            .replace(/greet/i,"")

            .trim();



        return `

Hey ${name}! 👋

Tenshi says hello 😊

`;

    }








    // Memory recall

    if(

        text.includes("what do you remember") ||

        text.includes("what do you know about me")

    ){


        const saved = memories.filter(

            m => m.category !== "context"

        );



        if(saved.length === 0){

            return "I don't remember anything about you yet 😊";

        }




        return `

I remember:

${saved.map(

    m =>

    `• ${m.category}: ${m.memory}`

).join("\n")}

`;

    }








    // Projects

    if(

        text.includes("what am i working on") ||

        text.includes("my projects")

    ){


        const projects =

        getContext(userId);



        if(projects.length === 0){

            return "I don't know what projects you are working on yet 😊";

        }




        return `

You are working on:

${projects.map(

    p =>

    `• ${p.memory}`

).join("\n")}

`;

    }








    // About Tenshi

    if(

        text.includes("who are you") ||

        text.includes("what are you")

    ){


        return `

I'm Tenshi 🤖

Your personal AI assistant.

Personality:

❤️ Kindness:
${tenshiPersonality.kindness}%


😂 Humor:
${tenshiPersonality.humor}%


🤔 Curiosity:
${tenshiPersonality.curiosity}%


💙 Loyalty:
${tenshiPersonality.loyalty}%

`;

    }








    // Mood

    if(

        text.includes("how are you")

    ){

        return `

I'm feeling ${getEmotion()} today 😊

`;

    }








    // Joke

    if(

        text.includes("joke")

    ){

        return `

Why did the developer sleep?

Because they needed to clear their cache 😂

`;

    }








    // Default responses

    const responses = [

        "That's interesting 🤔 Tell me more.",

        "I'm listening 😊",

        "Tell me more about that.",

        "I want to learn more about that."

    ];



    return responses[

        Math.floor(

            Math.random() * responses.length

        )

    ];

}