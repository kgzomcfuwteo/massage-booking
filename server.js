const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

const db = new sqlite3.Database("./database.db");

// สร้างตาราง
db.run(`
CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  phone TEXT,
  department TEXT,
  date TEXT,
  time TEXT
)
`);

// ========== API จองคิว ==========
app.post("/api/book", (req, res) => {
  const { name, phone, department, date, time } = req.body;

  // เช็คเวลาซ้ำ
  db.get(
    "SELECT * FROM bookings WHERE date = ? AND time = ?",
    [date, time],
    (err, row) => {
      if (row) return res.json({ ok: false, msg: "ช่วงเวลานี้มีคนจองแล้ว" });

      db.run(
        `INSERT INTO bookings (name, phone, department, date, time)
         VALUES (?,?,?,?,?)`,
        [name, phone, department, date, time],
        () => {
          res.json({ ok: true, msg: "จองสำเร็จ" });
        }
      );
    }
  );
});

// ========== API ดึงข้อมูลทั้งหมด (Admin) ==========
app.get("/api/list", (req, res) => {
  db.all("SELECT * FROM bookings ORDER BY date, time", (err, rows) => {
    res.json(rows);
  });
});

// ========== API ลบจอง ==========
app.delete("/api/cancel/:id", (req, res) => {
  db.run("DELETE FROM bookings WHERE id = ?", [req.params.id], () => {
    res.json({ ok: true });
  });
});

// Render ต้องใช้ PORT จาก process.env
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running on " + PORT));
