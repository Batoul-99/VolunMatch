const { randomBytes, scryptSync, timingSafeEqual } = require("node:crypto");

// Store a versioned salt and derived key, never a plaintext password.
function hashPassword(password) {
    if (typeof password !== "string" || password.length === 0) {
        throw new TypeError("A password is required.");
    }
    const salt = randomBytes(16).toString("hex");
    const key = scryptSync(password, salt, 64).toString("hex");
    return `scrypt$${salt}$${key}`;
}

function verifyPassword(password, stored) {
    if (typeof password !== "string" || typeof stored !== "string") return false;
    const parts = stored.split("$");
    if (parts.length !== 3 || parts[0] !== "scrypt" ||
        !/^[a-f0-9]{32}$/.test(parts[1]) || !/^[a-f0-9]{128}$/.test(parts[2])) {
        return false;
    }
    const expected = Buffer.from(parts[2], "hex");
    const actual = scryptSync(password, parts[1], 64);
    return timingSafeEqual(expected, actual);
}

module.exports = { hashPassword, verifyPassword };
