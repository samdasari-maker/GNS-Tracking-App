const sqlite3 = require("sqlite3");
const { open } = require("sqlite");

let db;

async function connectDatabase() {

    db = await open({

        filename: "./database/nextdefence.db",

        driver: sqlite3.Database

    });

    console.log("✅ SQLite Connected");

    // ==========================
    // USERS
    // ==========================

    await db.exec(`

    CREATE TABLE IF NOT EXISTS users(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        username TEXT UNIQUE,

        password TEXT,

        displayName TEXT,

        deviceId TEXT,

        role TEXT,

        createdAt TEXT

    );

    `);

    // ==========================
    // USER (LIVE DEVICE)
    // ==========================

    await db.exec(`

    CREATE TABLE IF NOT EXISTS user_device(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        deviceId TEXT UNIQUE,

        latitude REAL,

        longitude REAL,

        battery INTEGER,

        speed REAL,

        heading REAL,

        signal INTEGER,

        status TEXT,

        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP

    );

    `);

    // ==========================
    // WAYPOINTS
    // ==========================

    await db.exec(`

    CREATE TABLE IF NOT EXISTS waypoints(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        name TEXT,

        latitude REAL,

        longitude REAL,

        altitude REAL,

        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP

    );

    `);

    // ==========================
    // ROUTES
    // ==========================

    await db.exec(`

    CREATE TABLE IF NOT EXISTS routes(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        name TEXT,

        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP

    );

    `);

    // ==========================
    // ROUTE POINTS
    // ==========================

    await db.exec(`

    CREATE TABLE IF NOT EXISTS routepoints(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        routeId INTEGER,

        waypointId INTEGER,

        sequence INTEGER

    );

    `);

    // ==========================
    // TRACKS
    // ==========================

    await db.exec(`

    CREATE TABLE IF NOT EXISTS tracks(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        name TEXT,

        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP

    );

    `);

    // ==========================
    // TRACK POINTS
    // ==========================

    await db.exec(`

    CREATE TABLE IF NOT EXISTS trackpoints(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        trackId INTEGER,

        latitude REAL,

        longitude REAL,

        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP

    );

    `);

    // ==========================
    // SETTINGS
    // ==========================

    await db.exec(`

    CREATE TABLE IF NOT EXISTS settings(

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        mapTheme TEXT,

        units TEXT,

        voiceNavigation INTEGER,

        offlineMaps INTEGER

    );

    `);

    console.log("✅ Database Tables Ready");

}

function getDatabase(){

    return db;

}

module.exports={

    connectDatabase,

    getDatabase

};