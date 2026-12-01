import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());
const pool = mysql.createPool({
host: "localhost",
port: 3306,
user: "root",
password: "",
database: "notes_app",
});

app.get("/notes", async (req, res) => {
    try {
        const [notes] = await pool.execute(
            "SELECT * FROM notes WHERE user_id = ?",
            [1]
        );

        res.json(notes);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Could not retrieve notes"
        });
    }
});


app.post("/notes", async (req, res) => {
    try {
        const {
            content,
            important = false,
            category = "PERSONAL",
            completed = false
        } = req.body ?? {};

        if (
            typeof content !== "string" ||
            typeof important !== "boolean" ||
            typeof category !== "string" ||
            typeof completed !== "boolean"
        ) {
            return res.status(400).json({
                error: "Invalid note data"
            });
        }

        const [result] = await pool.execute(
            `INSERT INTO notes
            (content, important, category, completed, user_id)
            VALUES (?, ?, ?, ?, ?)`,
            [content, important, category, completed, 1]
        );

        const newNote = {
            id: result.insertId,
            content,
            important,
            category,
            completed,
            user_id: 1
        };

        res.status(201).json(newNote);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Could not create note"
        });
    }
});

app.put("/notes/:id", async (req, res) => {
    try {
        const [rows] = await pool.execute(
            "SELECT * FROM notes WHERE id = ? AND user_id = ?",
            [req.params.id, 1]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: "Note not found" });
        }

        const updatedNote = {
            ...rows[0],
            ...req.body,
            id: rows[0].id,
            user_id: 1
        };

        await pool.execute(
            `UPDATE notes
            SET content = ?, important = ?, category = ?, completed = ?
            WHERE id = ? AND user_id = ?`,
            [
                updatedNote.content,
                updatedNote.important,
                updatedNote.category,
                updatedNote.completed,
                req.params.id,
                1
            ]
        );

        res.json(updatedNote);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Could not update note" });
    }
});

app.delete("/notes/:id", async (req, res) => {
    try {
        const [result] = await pool.execute(
            "DELETE FROM notes WHERE id = ? AND user_id = ?",
            [req.params.id, 1]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Note not found" });
        }

        res.status(204).end();

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Could not delete note" });
    }
});

app.listen(port, async () => {
    try {
        await pool.query("SELECT 1");
        console.log("Connected to MySQL!");
        console.log(`Server running on http://localhost:${port}`);
    } catch (error) {
        console.error("MySQL connection failed:", error);
    }
});
