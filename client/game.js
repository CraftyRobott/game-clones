const client = new Colyseus.Client("ws://localhost:2567");

let room;

function join(game) {
    client.joinOrCreate("pool").then(room => {
        console.log("joined room", room.id);

        room.onMessage("queue_update", (data) => {
            document.getElementById("queueInfo").innerText =
                `Players: ${data.current}/${data.max}`;
        });

        room.onMessage("match_found", (data) => {
            document.getElementById("waiting").style.display = "none";
            console.log("Game started. First turn:", data.turn);
        });
    });
}

window.join = join;