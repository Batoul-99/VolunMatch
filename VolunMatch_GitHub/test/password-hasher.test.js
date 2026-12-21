const test = require("node:test");
const assert = require("node:assert/strict");
const { hashPassword, verifyPassword } = require("../BLL/PasswordHasher");

test("a password can be verified without storing plaintext", () => {
    const password = "example-password";
    const stored = hashPassword(password);
    assert.notEqual(stored, password);
    assert.equal(verifyPassword(password, stored), true);
    assert.equal(verifyPassword("wrong", stored), false);
});
test("each password hash uses a fresh salt", () => {
    assert.notEqual(hashPassword("example-password"), hashPassword("example-password"));
});
test("legacy plaintext and malformed hashes are rejected", () => {
    assert.equal(verifyPassword("example-password", "example-password"), false);
    assert.equal(verifyPassword("example-password", "scrypt$bad$bad"), false);
    assert.equal(verifyPassword("example-password", null), false);
    assert.throws(() => hashPassword(""));
});
