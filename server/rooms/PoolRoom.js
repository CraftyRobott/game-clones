const { Room } = require("colyseus");
const { PoolState } = require("../state/PoolState");

class PoolRoom extends Room {

    onCreate() {
        this.setState(new PoolState());
        this.maxClients = 2;
    }

    onJoin(client) {
        this.state.players.set(client.sessionId, {
            id: client.sessionId
        });

        this.broadcast("queue_update", {
            current: this.clients.length,
            max: this.maxClients
        });

        if (this.clients.length === 2) {
            this.startGame();
        }
    }

    onLeave(client) {
        this.state.players.delete(client.sessionId);
    }

    startGame() {
        this.state.phase = "playing";

        const ids = [...this.state.players.keys()];
        this.state.turn = ids[0];

        this.broadcast("match_found", {
            turn: this.state.turn
        });
    }
}

module.exports = { PoolRoom };