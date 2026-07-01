const jwt = require("jsonwebtoken");

const SECRET = "nextdefence2026";

function signToken(user){

    return jwt.sign(

        {

            id:user.id,

            username:user.username,

            role:user.role

        },

        SECRET,

        {

            expiresIn:"24h"

        }

    );

}

function verifyToken(token){

    return jwt.verify(token,SECRET);

}

module.exports={

    signToken,

    verifyToken

};