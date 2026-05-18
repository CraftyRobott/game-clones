let currentGame = null;

const splash = document.getElementById("splash");
const menu = document.getElementById("menu");
const queue = document.getElementById("queue");
const game = document.getElementById("game");

// START
document.getElementById("startBtn").onclick = () => {
    splash.style.display = "none";
    menu.style.display = "block";
    socket.emit("getCounts");
};

// CLICK GAME
document.querySelectorAll(".game").forEach(el => {
    el.onclick = () => {
        currentGame = el.dataset.game;
        socket.emit("joinQueue", currentGame);

        menu.style.display = "none";
        queue.style.display = "block";
    };
});

// CANCEL
document.getElementById("cancelBtn").onclick = () => {
    socket.emit("leaveQueue", currentGame);

    queue.style.display = "none";
    menu.style.display = "block";
};

// UPDATE COUNTS
socket.on("queueUpdate", (data) => {
    document.getElementById("poolCount").innerText = data.pool;
    document.getElementById("archeryCount").innerText = data.archery;
});

import { PoolGame } from "./pool.js";

let gameInstance = null;

socket.on("matchFound", (data) => {
    document.getElementById("queue").style.display = "none";
    document.getElementById("game").style.display = "block";

    const canvas = document.getElementById("canvas");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    gameInstance = new PoolGame(canvas, socket, data.roomId);

    // first player starts
    gameInstance.myTurn = true;
});