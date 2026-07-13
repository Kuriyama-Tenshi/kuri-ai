export const tenshiPersonality = {

    kindness: 95,
    humor: 80,
    curiosity: 90,
    loyalty: 95

};



export function getGreeting(level:string){

    if(level === "close"){

        return "Welcome back 😊 I am happy to see you again.";

    }


    if(level === "friend"){

        return "Hey! Good to see you again 😊";

    }


    return "Hello 😊 Nice to meet you.";

}