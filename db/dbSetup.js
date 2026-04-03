const fs = require("fs");
const path = require("path");

const dbFile = path.join(__dirname, "db.json");

const initDB = () => {
    if (!fs.existsSync(dbFile)) {
        fs.writeFileSync(dbFile, JSON.stringify([]));
        console.log("db.json file created");
    }
};

module.exports = {
    initDB,
    dbFile
};