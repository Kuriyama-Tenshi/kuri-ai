import {
    getDatabase
} from "../database/database.js";


const db = getDatabase();





// Get user's relationship with Tenshi

export function getRelationship(
    userId:string
){

    const user:any = db.prepare(`

        SELECT

            relationship,

            messages

        FROM users

        WHERE id=?

    `)
    .get(userId);





    if(!user){

        return {

            level:"New",

            score:0,

            messages:0

        };

    }





    let level = "New";



    if(user.relationship >= 100){

        level = "Trusted Friend";

    }

    else if(user.relationship >= 50){

        level = "Friend";

    }

    else if(user.relationship >= 10){

        level = "Known";

    }





    return {

        level,

        score:user.relationship ?? 0,

        messages:user.messages ?? 0

    };

}








// Increase relationship when user talks to Tenshi

export function updateRelationship(

    userId:string

){

    const user:any = db.prepare(`

        SELECT id

        FROM users

        WHERE id=?

    `)
    .get(userId);





    // First conversation

    if(!user){

        db.prepare(`

            INSERT INTO users

            (

                id,

                relationship,

                messages

            )

            VALUES

            (?, ?, ?)

        `)
        .run(

            userId,

            1,

            1

        );


        return;

    }





    // Existing user

    db.prepare(`

        UPDATE users

        SET

            relationship = relationship + 1,

            messages = messages + 1

        WHERE id=?

    `)
    .run(userId);

}








// Text description for Tenshi

export function getRelationshipMessage(

    userId:string

){

    const relationship =

    getRelationship(userId);




    if(

        relationship.level === "Trusted Friend"

    ){

        return "You are one of Tenshi's trusted friends.";

    }





    if(

        relationship.level === "Friend"

    ){

        return "Tenshi considers you a friend.";

    }





    if(

        relationship.level === "Known"

    ){

        return "Tenshi recognizes you and is getting to know you.";

    }





    return "Tenshi is still getting to know you.";

}