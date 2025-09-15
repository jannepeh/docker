const express = require("express");
const app = express();
const http = require("http");
const server = http.createServer(app);
const { Server } = require("socket.io");
const io = new Server(server);
const { join } = require("path");
const DatabaseManager = require("./database");

async function main() {
  // Initialize database
  const dbManager = new DatabaseManager();
  await dbManager.initialize();

  // Setup routes
  app.get("/", (req, res) => {
    res.sendFile(join(__dirname, "index.html"));
  });

  // Socket.IO connection handler
  io.on("connection", (socket) => {
    console.log("a user connected");

    let currentRoom = "general";

    // Handle room joining with message history
    socket.on("join room", async (room) => {
      socket.join(room);
      currentRoom = room;
      console.log(`User ${socket.id} joined room ${room}`);

      // Send welcome message
      socket.emit("chat message", {
        text: `Welcome to the ${room} room!`,
        nickname: "System",
        room: room,
      });

      try {
        // Fetch room history from database
        const messages = await dbManager.getMessagesByRoom(room, 50);

        // Send history to the client
        if (messages.length > 0) {
          socket.emit("message history", messages.reverse());
        }
      } catch (err) {
        console.error("Error fetching message history:", err);
      }
    });

    // Handle room leaving
    socket.on("leave room", (room) => {
      socket.leave(room);
      console.log(`User ${socket.id} left room ${room}`);
    });

    // Handle disconnection
    socket.on("disconnect", () => {
      console.log("user disconnected", socket.id);
    });

    // Handle chat messages with database storage
    socket.on("chat message", async (msg, clientOffset) => {
      console.log("message: " + JSON.stringify(msg));

      // Convert string messages to object format
      if (typeof msg === "string") {
        msg = {
          content: msg,
          nickname: "Anonymous",
          room: currentRoom,
        };
      } else if (!msg.room) {
        msg.room = currentRoom;
      }

      let result;
      try {
        // Store the message in the database with room information
        result = await dbManager.insertMessage(
          msg.text || msg.content,
          msg.nickname,
          msg.room,
          Date.now(),
          clientOffset
        );

        // Send to the specific room with the database ID
        io.to(msg.room).emit("chat message", msg, result.lastID);
      } catch (e) {
        console.error("Failed to store message:", e);
        // Still try to send the message even if storage fails
        io.to(msg.room).emit("chat message", msg);
      }
    });
  });

  // Start the server
  const host = process.env.HOST || "localhost";
  const port = process.env.PORT || 3000;
  server.listen(port, host, () => {
    console.log(`server running at http://${host}:${port}`);
  });
}

// Execute the main function
main().catch((err) => {
  console.error("Failed to start server:", err);
});
