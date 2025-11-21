const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

// SQLite database
const db = new sqlite3.Database("database.db");

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, pin TEXT)`);
  db.get("SELECT COUNT(*) AS count FROM users", (err, row) => {
    if (err) throw err;
    if (row.count === 0) {
      db.run("INSERT INTO users (id, pin) VALUES (1, '1234')");
      console.log("Default PIN set to 1234");
    }
  });
});

// Validate current PIN
app.post("/api/validate-pin", (req, res) => {
  const { pin } = req.body;
  db.get("SELECT pin FROM users WHERE id = 1", (err, row) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    res.json({ success: row.pin === pin });
  });
});

// Change PIN
app.post("/api/change-pin", (req, res) => {
  const { currentPin, newPin } = req.body;

  if (!currentPin || !newPin || newPin.length !== 4) {
    return res.status(400).json({ success: false, error: "PIN must be 4 digits." });
  }

  db.get("SELECT pin FROM users WHERE id = 1", (err, row) => {
    if (err) return res.status(500).json({ success: false, error: err.message });
    if (row.pin !== currentPin) return res.json({ success: false, error: "Current PIN is incorrect." });

    db.run("UPDATE users SET pin = ? WHERE id = 1", [newPin], function(err) {
      if (err) return res.status(500).json({ success: false, error: err.message });
      res.json({ success: true, message: "PIN successfully changed!" });
    });
  });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:3000`));
