const queues = {
    pool: [],
    archery: [],
    chess: []
};

function joinQueue(game, socket, io) {
    if (!queues[game]) queues[game] = [];

    queues[game].push(socket);

    broadcastCounts(io);

    if (queues[game].length >= 2) {
        const p1 = queues[game].shift();
        const p2 = queues[game].shift();

        const roomId = `${game}-${Date.now()}`;

        p1.emit("matchFound", { roomId });
        p2.emit("matchFound", { roomId });

        broadcastCounts(io);
    }
}

function leaveQueue(game, socket, io) {
    if (!queues[game]) return;

    queues[game] = queues[game].filter(s => s !== socket);

    broadcastCounts(io);
}

function getCounts() {
    return {
        pool: queues.pool.length,
        archery: queues.archery.length,
        chess: queues.chess.length
    };
}

function broadcastCounts(io) {
    io.emit("queueUpdate", getCounts());
}

module.exports = { joinQueue, leaveQueue, getCounts };