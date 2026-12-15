const crypto = require("crypto");
const { promisify } = require("util");

const scrypt = promisify(crypto.scrypt);
const KEY_LENGTH = 64;

/** Store passwords as salted scrypt hashes, never as plain text. */
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = await scrypt(password, salt, KEY_LENGTH);
  return `scrypt$${salt}$${derivedKey.toString("hex")}`;
}

async function verifyPassword(password, storedValue) {
  if (typeof storedValue !== "string") return false;

  const [algorithm, salt, storedHash] = storedValue.split("$");
  if (algorithm !== "scrypt" || !salt || !storedHash) return false;

  try {
    const derivedKey = await scrypt(password, salt, KEY_LENGTH);
    const expected = Buffer.from(storedHash, "hex");
    return expected.length === derivedKey.length && crypto.timingSafeEqual(expected, derivedKey);
  } catch (error) {
    return false;
  }
}

module.exports = { hashPassword, verifyPassword };
