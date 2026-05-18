import Matter from "matter-js";

const Engine = Matter.Engine;
const World = Matter.World;
const Bodies = Matter.Bodies;
const Body = Matter.Body;
const Events = Matter.Events;

export class PoolGame {
    constructor(canvas, socket, roomId) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.socket = socket;
        this.roomId = roomId;

        this.engine = Engine.create();
        this.world = this.engine.world;

        this.balls = [];
        this.cueBall = null;

        this.isAiming = false;
        this.power = 0;
        this.angle = 0;
        this.myTurn = false;

        this.setup();
        this.bindInput();
        this.loop();
    }

    setup() {
        const w = this.canvas.width;
        const h = this.canvas.height;

        this.cueBall = Bodies.circle(200, h / 2, 10, {
            restitution: 0.9,
            friction: 0.02
        });

        World.add(this.world, this.cueBall);

        const colors = [
            "white", "yellow", "blue", "red",
            "purple", "orange", "green", "maroon"
        ];

        for (let i = 0; i < 8; i++) {
            const ball = Bodies.circle(500 + i * 22, h / 2, 10, {
                restitution: 0.9,
                friction: 0.02
            });

            ball.color = colors[i];
            World.add(this.world, ball);
            this.balls.push(ball);
        }

        Events.on(this.engine, "collisionStart", (event) => {
            this.handleCollision(event);
        });
    }

    bindInput() {
        this.canvas.addEventListener("mousedown", (e) => {
            if (!this.myTurn) return;

            this.isAiming = true;
        });

        this.canvas.addEventListener("mouseup", (e) => {
            if (!this.myTurn || !this.isAiming) return;

            this.shoot();
            this.isAiming = false;
        });

        this.canvas.addEventListener("mousemove", (e) => {
            if (!this.myTurn) return;

            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            this.angle = Math.atan2(
                y - this.cueBall.position.y,
                x - this.cueBall.position.x
            );

            this.power = Math.min(
                Math.hypot(x - this.cueBall.position.x, y - this.cueBall.position.y),
                100
            );
        });
    }

    shoot() {
        const force = this.power * 0.0005;

        Body.applyForce(this.cueBall, this.cueBall.position, {
            x: Math.cos(this.angle) * force,
            y: Math.sin(this.angle) * force
        });

        this.socket.emit("shotTaken", {
            roomId: this.roomId,
            angle: this.angle,
            power: this.power
        });

        this.myTurn = false;
    }

    handleCollision(event) {
        // future: sound + spin + rule detection
    }

    update() {
        Engine.update(this.engine);

        this.draw();
        requestAnimationFrame(() => this.update());
    }

    draw() {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.clearRect(0, 0, w, h);

        // table
        ctx.fillStyle = "#0b5d3d";
        ctx.fillRect(0, 0, w, h);

        // aiming line
        if (this.myTurn && this.isAiming) {
            ctx.strokeStyle = "white";
            ctx.beginPath();
            ctx.moveTo(this.cueBall.position.x, this.cueBall.position.y);
            ctx.lineTo(
                this.cueBall.position.x + Math.cos(this.angle) * this.power * 2,
                this.cueBall.position.y + Math.sin(this.angle) * this.power * 2
            );
            ctx.stroke();
        }

        // balls
        const allBalls = [this.cueBall, ...this.balls];

        allBalls.forEach(ball => {
            ctx.beginPath();
            ctx.fillStyle = ball.color || "white";
            ctx.arc(ball.position.x, ball.position.y, 10, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    loop() {
        this.update();
    }
}