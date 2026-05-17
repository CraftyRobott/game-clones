const schema = require("@colyseus/schema");
const { Schema } = schema;

const rules = require("../rules/poolRules");

class Ball extends Schema {
    constructor(id, x, y, type) {
        super();
        this.id = id;
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.type = type;
        this.pocketed = false;
    }
}

class PoolState extends Schema {
    constructor() {
        super();

        this.players = new Map();
        this.balls = [];
        this.turn = null;
        this.phase = "waiting";

        this.initBalls();
        this.loop();
    }

    initBalls() {
        this.balls = [];

        this.balls.push(new Ball("cue", 200, 300, "cue"));

        for (let i = 0; i < 7; i++) {
            this.balls.push(new Ball("s" + i, 600 + i * 15, 300, "solid"));
            this.balls.push(new Ball("t" + i, 600 + i * 15, 320, "stripe"));
        }

        this.balls.push(new Ball("eight", 750, 300, "eight"));
    }

    shoot(sessionId, data) {
        if (sessionId !== this.turn) return;

        const cue = this.balls.find(b => b.id === "cue");
        if (!cue) return;

        cue.vx = Math.cos(data.angle) * data.power * 10;
        cue.vy = Math.sin(data.angle) * data.power * 10;
    }

    updatePhysics() {
        for (let b of this.balls) {
            if (b.pocketed) continue;

            b.x += b.vx;
            b.y += b.vy;

            b.vx *= 0.98;
            b.vy *= 0.98;

            if (Math.abs(b.vx) < 0.05) b.vx = 0;
            if (Math.abs(b.vy) < 0.05) b.vy = 0;

            if (rules.inPocket(b)) {
                b.pocketed = true;
            }
        }

        this.handleCollisions();
    }

    handleCollisions() {
        for (let i = 0; i < this.balls.length; i++) {
            for (let j = i + 1; j < this.balls.length; j++) {

                let a = this.balls[i];
                let b = this.balls[j];

                if (a.pocketed || b.pocketed) continue;

                let dx = b.x - a.x;
                let dy = b.y - a.y;
                let dist = Math.hypot(dx, dy);

                if (dist < 18) {
                    let nx = dx / dist;
                    let ny = dy / dist;

                    let p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;

                    a.vx -= p * nx;
                    a.vy -= p * ny;
                    b.vx += p * nx;
                    b.vy += p * ny;
                }
            }
        }
    }

    anyMoving() {
        return this.balls.some(b => Math.abs(b.vx) > 0.01 || Math.abs(b.vy) > 0.01);
    }

    resolveTurn() {
        this.turn = this.getNextTurn();
    }

    getNextTurn() {
        const ids = [...this.players.keys()];
        if (ids.length < 2) return this.turn;
        return this.turn === ids[0] ? ids[1] : ids[0];
    }

    loop() {
        setInterval(() => {
            this.updatePhysics();

            if (!this.anyMoving() && this.phase === "playing") {
                this.resolveTurn();
            }
        }, 16);
    }
}

module.exports = { PoolState };