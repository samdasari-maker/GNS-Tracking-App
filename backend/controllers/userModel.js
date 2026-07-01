const { getDatabase } = require("../config/database");

async function findByUsername(username){

    const db = getDatabase();

    return await db.get(

        "SELECT * FROM users WHERE username=?",

        [username]

    );

}

module.exports={

    findByUsername

};