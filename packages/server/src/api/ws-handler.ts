import { WebSocketServer, WebSocket } from "ws";
import type { Server } from "http";
import { createLogger } from "../bridge/utils.js";

const log = createLogger("WebSocket");

export class WsStatusHandler {
  private wss: WebSocketServer | null = null;

  attach(server: Server): void {
    this.wss = new WebSocketServer({ server, path: "/ws/status" });

    this.wss.on("connection", (ws) => {
      log.info("WebSocket client connected");
      ws.on("close", () => {
        log.info("WebSocket client disconnected");
      });
    });

    log.info("WebSocket server attached at /ws/status");
  }

  /**
   * Broadcast a message to all connected clients.
   */
  broadcast(type: string, payload: unknown): void {
    if (!this.wss) return;

    const message = JSON.stringify({ type, payload });

    for (const client of this.wss.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    }
  }

  get clientCount(): number {
    return this.wss?.clients.size ?? 0;
  }
}
