import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { SessionManager } from "../../src/bridge/session-manager.js";

describe("SessionManager", () => {
  let manager: SessionManager;

  beforeEach(() => {
    manager = new SessionManager(1000); // 1 second timeout for tests
  });

  afterEach(() => {
    manager.stop();
  });

  it("should return null for unknown user", () => {
    expect(manager.get("unknown")).toBeNull();
  });

  it("should store and retrieve a session", () => {
    manager.set("user1", "session1", "chat1");
    const session = manager.get("user1");
    expect(session).not.toBeNull();
    expect(session!.sessionId).toBe("session1");
    expect(session!.openId).toBe("user1");
    expect(session!.chatId).toBe("chat1");
    expect(session!.isProcessing).toBe(false);
  });

  it("should update session on set", () => {
    manager.set("user1", "session1", "chat1");
    manager.set("user1", "session2", "chat1");
    const session = manager.get("user1");
    expect(session!.sessionId).toBe("session2");
  });

  it("should track processing state", () => {
    manager.set("user1", "session1", "chat1");
    expect(manager.isProcessing("user1")).toBe(false);

    manager.touch("user1", true);
    expect(manager.isProcessing("user1")).toBe(true);

    manager.touch("user1", false);
    expect(manager.isProcessing("user1")).toBe(false);
  });

  it("should return false for processing state of unknown user", () => {
    expect(manager.isProcessing("unknown")).toBe(false);
  });

  it("should reset a session", () => {
    manager.set("user1", "session1", "chat1");
    manager.reset("user1");
    expect(manager.get("user1")).toBeNull();
  });

  it("should track session count", () => {
    expect(manager.size()).toBe(0);
    manager.set("user1", "session1", "chat1");
    expect(manager.size()).toBe(1);
    manager.set("user2", "session2", "chat2");
    expect(manager.size()).toBe(2);
    manager.reset("user1");
    expect(manager.size()).toBe(1);
  });

  it("should expire sessions after timeout", async () => {
    manager.set("user1", "session1", "chat1");
    expect(manager.get("user1")).not.toBeNull();

    // Wait for session to expire
    await new Promise((resolve) => setTimeout(resolve, 1100));

    expect(manager.get("user1")).toBeNull();
  });

  it("should touch to keep session alive", async () => {
    manager.set("user1", "session1", "chat1");

    // Wait 500ms then touch
    await new Promise((resolve) => setTimeout(resolve, 500));
    manager.touch("user1");

    // Wait another 600ms - should still be alive since we touched
    await new Promise((resolve) => setTimeout(resolve, 600));
    expect(manager.get("user1")).not.toBeNull();
  });
});
