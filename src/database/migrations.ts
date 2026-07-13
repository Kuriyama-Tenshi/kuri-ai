import Database from "better-sqlite3";


export function runMigrations(
    db: Database.Database
){

    db.prepare(`
    CREATE TABLE IF NOT EXISTS migrations(

        id INTEGER PRIMARY KEY,

        name TEXT UNIQUE,

        applied_at DATETIME DEFAULT CURRENT_TIMESTAMP

    )
    `).run();



    const migrations = [

        {
            id:1,
            name:"users",

            run(){

                db.prepare(`
                CREATE TABLE IF NOT EXISTS users(

                    id TEXT PRIMARY KEY,

                    username TEXT,

                    messages INTEGER DEFAULT 0,

                    relationship INTEGER DEFAULT 0

                )
                `).run();

            }

        },


        {
            id:2,
            name:"memories",

            run(){

                db.prepare(`
                CREATE TABLE IF NOT EXISTS memories(

                    id INTEGER PRIMARY KEY AUTOINCREMENT,

                    user_id TEXT,

                    category TEXT,

                    memory TEXT

                )
                `).run();

            }

        },


        {
            id:3,
            name:"conversations",

            run(){

                db.prepare(`
                CREATE TABLE IF NOT EXISTS conversations(

                    id INTEGER PRIMARY KEY AUTOINCREMENT,

                    user_id TEXT,

                    message TEXT,

                    response TEXT

                )
                `).run();

            }

        }

    ];



    for(const migration of migrations){


        const exists =
        db.prepare(`
            SELECT id

            FROM migrations

            WHERE id=?

        `)
        .get(migration.id);



        if(!exists){


            console.log(
                `📦 Running migration: ${migration.name}`
            );


            migration.run();



            db.prepare(`
            INSERT INTO migrations

            (id,name)

            VALUES (?,?)

            `)
            .run(
                migration.id,
                migration.name
            );


        }

    }

}