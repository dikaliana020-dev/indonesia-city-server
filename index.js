const http = require("http");
const { Server, Room } = require("@colyseus/core");
const { WebSocketTransport } = require("@colyseus/ws-transport");

const angka = (v, min, max) => Math.max(min, Math.min(max, Number(v) || 0));

class KotaRoom extends Room {
  onCreate() {
    this.maxClients = 8;
    this.onMessage("posisi", (client, d = {}) => {
      this.broadcast("posisi", {
        id: client.sessionId,
        x: angka(d.x, -100, 100), z: angka(d.z, -10000, 100),
        r: angka(d.r, -1000, 1000), motor: !!d.motor
      }, { except: client });
    });
  }
  onJoin() { this.broadcast("jumlah", this.clients.length, { afterNextPatch: false }); }
  onLeave(client) {
    this.broadcast("keluar", client.sessionId);
    this.broadcast("jumlah", this.clients.length);
  }
}

// header CORS untuk permintaan buat/gabung room sudah diatur oleh Colyseus
const server = new Server({ transport: new WebSocketTransport({ server: http.createServer() }) });
server.define("kota", KotaRoom);
const port = process.env.PORT || 2567;
server.listen(port).then(() => console.log("Server Indonesia City jalan di port " + port));
