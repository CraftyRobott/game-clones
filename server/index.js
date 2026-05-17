const express = require("express");
const http = require("http");
const { Server } = require("colyseus");
const { WebSocketTransport } = require("@colyseus/ws-transport");

const { PoolRoom } = require("./rooms/PoolRoom");

const app = express();
app.use(express.static("client"));

const server = http.createServer(app);

const gameServer = new Server({
    transport: new WebSocketTransport({ server })
});

gameServer.define("pool", PoolRoom);

// expose broadcaster for matchmaking UI
global.ioBroadcast = (type, data) => {
    gameServer.broadcast(type, data);
};

gameServer.listen(2567);

console.log("Server running on http://localhost:2567");