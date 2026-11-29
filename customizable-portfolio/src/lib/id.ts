import { randomBytes } from "crypto";

const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz";

/** Short, URL-safe, sortable-enough unique id (time prefix + 12 random chars). */
export function createId(): string {
  const time = Date.now().toString(36);
  const bytes = randomBytes(12);
  let rand = "";
  for (const b of bytes) rand += ALPHABET[b % ALPHABET.length];
  return `c${time}${rand}`;
}
