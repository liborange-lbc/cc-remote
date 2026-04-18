import { describe, it, expect } from "vitest";
import {
  extractTextFromContent,
  splitMessage,
  parseCommand,
} from "../../src/bridge/utils.js";

describe("extractTextFromContent", () => {
  it("should extract text from valid JSON content", () => {
    const content = JSON.stringify({ text: "hello world" });
    expect(extractTextFromContent(content)).toBe("hello world");
  });

  it("should remove @mention placeholders", () => {
    const content = JSON.stringify({ text: "@_user_1 hello world" });
    const mentions = [{ key: "@_user_1", name: "Bot" }];
    expect(extractTextFromContent(content, mentions)).toBe("hello world");
  });

  it("should handle multiple mentions", () => {
    const content = JSON.stringify({
      text: "@_user_1 @_user_2 hello",
    });
    const mentions = [
      { key: "@_user_1", name: "Bot" },
      { key: "@_user_2", name: "User" },
    ];
    expect(extractTextFromContent(content, mentions)).toBe("hello");
  });

  it("should return raw content on invalid JSON", () => {
    expect(extractTextFromContent("not json")).toBe("not json");
  });

  it("should return empty string for empty text", () => {
    const content = JSON.stringify({ text: "" });
    expect(extractTextFromContent(content)).toBe("");
  });

  it("should handle content without text field", () => {
    const content = JSON.stringify({ image: "key123" });
    expect(extractTextFromContent(content)).toBe("");
  });
});

describe("splitMessage", () => {
  it("should not split short messages", () => {
    const result = splitMessage("hello world");
    expect(result).toEqual(["hello world"]);
  });

  it("should split at newline boundaries", () => {
    const line = "a".repeat(50);
    const text = `${line}\n${line}\n${line}`;
    const result = splitMessage(text, 110);
    expect(result.length).toBe(2);
    expect(result[0]).toBe(`${line}\n${line}`);
  });

  it("should hard split when no newline found", () => {
    const text = "a".repeat(200);
    const result = splitMessage(text, 100);
    expect(result.length).toBe(2);
    expect(result[0].length).toBe(100);
    expect(result[1].length).toBe(100);
  });

  it("should handle empty string", () => {
    expect(splitMessage("")).toEqual([""]);
  });
});

describe("parseCommand", () => {
  it("should detect /new command", () => {
    const result = parseCommand("/new");
    expect(result).toEqual({ isCommand: true, command: "new", args: "" });
  });

  it("should detect /help command", () => {
    const result = parseCommand("/help");
    expect(result).toEqual({ isCommand: true, command: "help", args: "" });
  });

  it("should detect /status command", () => {
    const result = parseCommand("/status");
    expect(result).toEqual({ isCommand: true, command: "status", args: "" });
  });

  it("should parse command with args", () => {
    const result = parseCommand("/search hello world");
    expect(result).toEqual({
      isCommand: true,
      command: "search",
      args: "hello world",
    });
  });

  it("should return isCommand false for regular text", () => {
    const result = parseCommand("hello world");
    expect(result).toEqual({ isCommand: false, command: "", args: "" });
  });

  it("should handle leading whitespace", () => {
    const result = parseCommand("  /new  ");
    expect(result).toEqual({ isCommand: true, command: "new", args: "" });
  });
});
