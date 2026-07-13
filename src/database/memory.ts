import {
getDatabase
}
from "./database.js";


const db =
getDatabase();



export function addMemory(
userId:string,
category:string,
memory:string
){

db.prepare(`
INSERT INTO memories

(user_id,category,memory)

VALUES (?,?,?)

`)
.run(
userId,
category,
memory
);

}




export function getMemories(
userId:string
){

return db.prepare(`
SELECT

category,

memory

FROM memories

WHERE user_id=?

ORDER BY id DESC

LIMIT 50

`)
.all(userId) as any[];

}