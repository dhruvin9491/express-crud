const express = require("express");
const crypto = require("crypto");
const { initDB } = require("./db/dbSetup");
const { getUsers, getUserById, addUser, updateUser, deleteUser } = require("./db/dbService");
const logger = require("./middleware/logger");

const app = express();

// Middleware
app.use(express.json());
app.use(logger);

// Init DB
initDB();

/* ===================== GET ALL USERS ===================== */
// Query Example: /users?name=dhruvin
app.get("/users", (req, res) => {
    const { name } = req.query;

    const result = getUsers();
    if (!result.success) return res.status(500).json({ success: false, message: result.message, data: null });

    let users = result.data;
    if (name) users = users.filter(u => u.name.toLowerCase().includes(name.toLowerCase()));

    res.status(200).json({ success: true, message: "Users fetched successfully", data: users });
});

/* ===================== GET USER BY ID ===================== */
app.get("/users/:id", (req, res) => {
    const { id } = req.params;

    const result = getUserById(id);
    if (!result.success) return res.status(404).json({ success: false, message: result.message, data: null });

    res.status(200).json({ success: true, message: "User fetched successfully", data: result.data });
});

/* ===================== CREATE USER ===================== */
app.post("/users", (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, message: "Name, Email, Password are required", data: null });

    const newUser = { id: crypto.randomUUID(), name, email, password, createdAt: new Date().toLocaleString(), updatedAt: new Date().toLocaleString() };

    const result = addUser(newUser);
    if (!result.success) return res.status(500).json({ success: false, message: result.message, data: null });

    res.status(201).json({ success: true, message: "User created successfully", data: result.data });
});

/* ===================== UPDATE USER ===================== */
app.put("/users/:id", (req, res) => {
    const { id } = req.params;
    if (!id) return res.status(400).json({ success: false, message: "ID is required", data: null });
    if (!req.body || Object.keys(req.body).length === 0) return res.status(400).json({ success: false, message: "Body required to update user", data: null });

    const result = updateUser(id, { ...req.body, updatedAt: new Date().toLocaleString() });
    if (!result.success) return res.status(404).json({ success: false, message: result.message, data: null });

    res.status(200).json({ success: true, message: "User updated successfully", data: result.data });
});

/* ===================== DELETE USER ===================== */
app.delete("/users/:id", (req, res) => {
    const { id } = req.params;

    const result = deleteUser(id);
    if (!result.success) return res.status(404).json({ success: false, message: result.message, data: null });

    res.status(200).json({ success: true, message: "User deleted successfully", data: result.data });
});

/* ===================== 404 ===================== */
app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route not found", data: null });
});

/* ===================== SERVER ===================== */
app.listen(5000, () => {
    console.log("Server running on PORT 5000");
});