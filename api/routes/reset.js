const express = require("express");
const router = express.Router();
const db = require("../db");
const fs = require("fs");
const path = require("path");

router.post("/", async (req, res) => {
  try {
    const schemaPath = path.join(__dirname, "../sql/schema.sql");
    const schema = fs.readFileSync(schemaPath, "utf8");

    await db.query(schema);

    res.json({ message: "Demo data reset complete" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;