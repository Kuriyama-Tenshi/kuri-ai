import {
    getDatabase
}
from "../database/database.js";


const db=getDatabase();



export function saveContext(
    userId:string,
    context:string
){

    db.prepare(`

    INSERT INTO memories

    (
        user_id,
        category,
        memory
    )

    VALUES (?,?,?)

    `)
    .run(

        userId,

        "context",

        context

    );

}




export function getContext(
    userId:string
){

    return db.prepare(`

    SELECT memory

    FROM memories

    WHERE user_id=?

    AND category="context"

    ORDER BY id DESC

    LIMIT 5

    `)
    .all(userId) as any[];

}