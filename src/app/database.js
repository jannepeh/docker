const mysql = require("mysql2/promise");
const sqlite3 = require("sqlite3");
const { open } = require("sqlite");

class DatabaseManager {
  constructor() {
    this.db = null;
    this.dbType = process.env.DB_TYPE || "sqlite";
  }

  async initialize() {
    console.log(`Database type: ${this.dbType}`);
    if (this.dbType === "mysql") {
      await this.initializeMySQL();
    } else {
      await this.initializeSQLite();
    }

    await this.createTables();
  }

  async initializeMySQL() {
    console.log("Connecting to MySQL database...");
    this.db = await mysql.createConnection({
      host: process.env.DB_HOST || "localhost",
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "chatdb",
    });
    console.log("Connected to MySQL database");
  }

  async initializeSQLite() {
    console.log("Connecting to SQLite database...");
    this.db = await open({
      filename: "/tmp/chat.db",
      driver: sqlite3.Database,
    });
    console.log("Connected to SQLite database");
  }

  async createTables() {
    if (this.dbType === "mysql") {
      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS messages (
          id INT AUTO_INCREMENT PRIMARY KEY,
          client_offset VARCHAR(255) UNIQUE,
          content TEXT,
          nickname VARCHAR(255),
          room VARCHAR(255),
          timestamp BIGINT
        )
      `);
    } else {
      await this.db.exec(`
        CREATE TABLE IF NOT EXISTS messages (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          client_offset TEXT UNIQUE,
          content TEXT,
          nickname TEXT,
          room TEXT,
          timestamp INTEGER
        );
      `);
    }
  }

  async insertMessage(content, nickname, room, timestamp, clientOffset) {
    if (this.dbType === "mysql") {
      const [result] = await this.db.execute(
        "INSERT INTO messages (content, nickname, room, timestamp, client_offset) VALUES (?, ?, ?, ?, ?)",
        [content, nickname, room, timestamp, clientOffset]
      );
      return { lastID: result.insertId };
    } else {
      const result = await this.db.run(
        "INSERT INTO messages (content, nickname, room, timestamp, client_offset) VALUES (?, ?, ?, ?, ?)",
        [content, nickname, room, timestamp, clientOffset]
      );
      return { lastID: result.lastID };
    }
  }

  async getMessagesByRoom(room, limit = 50) {
    if (this.dbType === "mysql") {
      // MySQL doesn't allow parameterized LIMIT in prepared statements
      const limitValue = parseInt(limit, 10); // Ensure it's a safe integer
      const [rows] = await this.db.execute(
        `SELECT * FROM messages WHERE room = ? ORDER BY id DESC LIMIT ${limitValue}`,
        [room]
      );
      return rows;
    } else {
      return await this.db.all(
        "SELECT * FROM messages WHERE room = ? ORDER BY id DESC LIMIT ?",
        [room, limit]
      );
    }
  }
}

module.exports = DatabaseManager;
