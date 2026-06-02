const { Pool } = require("pg");

const db = new Pool({
  user: "budget_user",
  host: "localhost",
  database: "budget_app",
  password: "password123",
  port: 5432,
});

module.exports = db;