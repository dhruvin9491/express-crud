const fs = require("fs");
const { dbFile } = require("./dbSetup");

const readFile = () => {
    return JSON.parse(fs.readFileSync(dbFile, "utf-8") || "[]");
};

const writeFile = (data) => {
    fs.writeFileSync(dbFile, JSON.stringify(data, null, 2));
};

const getUsers = () => {
    try {
        return { success: true, data: readFile(), message: "Users fetched" };
    } catch {
        return { success: false, message: "Failed to read users" };
    }
};

const getUserById = (id) => {
    const users = readFile();
    const user = users.find(u => u.id === id);

    if (!user) return { success: false, message: "User not found" };

    return { success: true, data: user };
};

const addUser = (user) => {
    try {
        const users = readFile();
        users.push(user);
        writeFile(users);

        return { success: true, data: user };
    } catch {
        return { success: false, message: "Failed to add user" };
    }
};

const updateUser = (id, newData) => {
    const users = readFile();
    const index = users.findIndex(u => u.id === id);

    if (index === -1) return { success: false, message: "User not found" };

    users[index] = { ...users[index], ...newData };
    writeFile(users);

    return { success: true, data: users[index] };
};

const deleteUser = (id) => {
    const users = readFile();
    const index = users.findIndex(u => u.id === id);

    if (index === -1) return { success: false, message: "User not found" };

    const deleted = users.splice(index, 1);
    writeFile(users);

    return { success: true, data: deleted[0] };
};

module.exports = {
    getUsers,
    getUserById,
    addUser,
    updateUser,
    deleteUser
};