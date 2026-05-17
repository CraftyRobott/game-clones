function inPocket(ball) {
    const pockets = [
        [0, 0], [500, 0], [1000, 0],
        [0, 600], [500, 600], [1000, 600]
    ];

    return pockets.some(p => {
        let dx = ball.x - p[0];
        let dy = ball.y - p[1];
        return Math.hypot(dx, dy) < 25;
    });
}

module.exports = { inPocket };