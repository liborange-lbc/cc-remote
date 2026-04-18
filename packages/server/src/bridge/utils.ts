/**
 * Extract plain text from a Feishu message content JSON string.
 * Removes @mention placeholders like @_user_1.
 */
export function extractTextFromContent(
  content: string,
  mentions?: Array<{ key: string; name: string }>,
): string {
  try {
    const parsed = JSON.parse(content);
    let text: string = parsed.text || "";

    // Remove @mention placeholders
    if (mentions) {
      for (const mention of mentions) {
        text = text.replace(mention.key, "").trim();
      }
    }

    return text.trim();
  } catch {
    return content;
  }
}

/**
 * Split a long message into chunks that fit Feishu's message size limit.
 * Feishu text messages have a 150KB limit; we use 30000 chars as safe boundary.
 */
export function splitMessage(text: string, maxLength = 30000): string[] {
  if (text.length <= maxLength) {
    return [text];
  }

  const chunks: string[] = [];
  let remaining = text;

  while (remaining.length > 0) {
    if (remaining.length <= maxLength) {
      chunks.push(remaining);
      break;
    }

    // Try to split at a newline boundary
    let splitIndex = remaining.lastIndexOf("\n", maxLength);
    if (splitIndex <= 0) {
      splitIndex = maxLength;
    }

    chunks.push(remaining.slice(0, splitIndex));
    remaining = remaining.slice(splitIndex);
  }

  return chunks;
}

/**
 * Create a logger with a prefix.
 */
export function createLogger(prefix: string) {
  return {
    info: (...args: unknown[]) =>
      console.log(`[${prefix}]`, new Date().toISOString(), ...args),
    error: (...args: unknown[]) =>
      console.error(`[${prefix}]`, new Date().toISOString(), ...args),
    warn: (...args: unknown[]) =>
      console.warn(`[${prefix}]`, new Date().toISOString(), ...args),
  };
}

/**
 * Check if a message is a command (starts with /).
 */
export function parseCommand(text: string): {
  isCommand: boolean;
  command: string;
  args: string;
} {
  const trimmed = text.trim();
  if (!trimmed.startsWith("/")) {
    return { isCommand: false, command: "", args: "" };
  }

  const spaceIndex = trimmed.indexOf(" ");
  if (spaceIndex === -1) {
    return { isCommand: true, command: trimmed.slice(1), args: "" };
  }

  return {
    isCommand: true,
    command: trimmed.slice(1, spaceIndex),
    args: trimmed.slice(spaceIndex + 1).trim(),
  };
}
