const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { v4: uuidv4 } = require("uuid");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

app.get("/", (req, res) => {
    res.send("Game server running");
});

/**
 * Simple matchmaking queues by game type
 * Example:
 * {
 *   "8ball": [socket1, socket2]
 * }
 */
const queues = {};

/**
 * Active rooms
 * roomId -> { players: [socketId, socketId] }
 */
const rooms = {};

function joinQueue(game, socket) {
    if (!queues[game]) {
        queues[game] = [];
    }

    console.log(`[QUEUE] ${socket.id} joined ${game}`);

    queues[game].push(socket);

    // send queue size update to everyone in queue
    io.emit("queueUpdate", {
        game,
        size: queues[game].length
    });

    // if 2 players, start match
    if (queues[game].length >= 2) {
        const p1 = queues[game].shift();
        const p2 = queues[game].shift();

        const roomId = uuidv4();

        p1.join(roomId);
        p2.join(roomId);

        rooms[roomId] = {
            players: [p1.id, p2.id],
            turn: p1.id
        };

        console.log(`[MATCH] ${p1.id} vs ${p2.id} in room ${roomId}`);

        io.to(roomId).emit("matchFound", {
            roomId,
            players: [p1.id, p2.id],
            firstTurn: p1.id
        });
    }
}

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    /**
     * Join queue for a specific game
     */
    socket.on("joinQueue", (game) => {
        joinQueue(game, socket);
    });

    /**
     * Shot fired from client
     */
    socket.on("shotTaken", ({ roomId, angle, power }) => {
        const room = rooms[roomId];
        if (!room) return;

        const [p1, p2] = room.players;

        // send opponent shot
        socket.to(roomId).emit("opponentShot", {
            angle,
            power
        });

        // switch turn
        const nextTurn =
            room.turn === p1 ? p2 : p1;

        room.turn = nextTurn;

        io.to(roomId).emit("turnUpdate", {
            turn: nextTurn
        });
    });

    /**
     * disconnect cleanup
     */
    socket.on("disconnect", () => {
        console.log("Disconnected:", socket.id);

        for (const game in queues) {
            queues[game] = queues[game].filter(s => s.id !== socket.id);
        }

        for (const roomId in rooms) {
            const room = rooms[roomId];
            if (room.players.includes(socket.id)) {
                io.to(roomId).emit("playerLeft");
                delete rooms[roomId];
            }
        }
    });
});

server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});