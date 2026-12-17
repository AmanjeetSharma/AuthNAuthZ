import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { encrypt, decrypt } from "../src/shared/security/encryption.js";
import { encryptOtp, decryptOtp } from "../src/shared/security/otp.js";
import type { OtpContext } from "../src/shared/security/otp.js";

const main = (): void => {
    const key = randomBytes(32);
    const wrongKey = randomBytes(32);
    const otp = "048291";
    const context: OtpContext = {
        userId: randomUUID(),
        challengeId: randomUUID(),
        purpose: "EMAIL_VERIFICATION"
    };

    // 1. Encryption and decryption
    const encrypted = encryptOtp(otp, context, key);
    assert.equal(decryptOtp(encrypted, context, key), otp);

    // 2. Encrypted data format
    assert.match(encrypted.ciphertext, /^[a-f0-9]{12}$/);
    assert.match(encrypted.iv, /^[a-f0-9]{24}$/);
    assert.match(encrypted.authTag, /^[a-f0-9]{32}$/);

    // 3. Random IV generation
    const secondEncrypted = encryptOtp(otp, context, key);
    assert.notEqual(encrypted.iv, secondEncrypted.iv);
    assert.equal(decryptOtp(secondEncrypted, context, key), otp);

    // 4. Incorrect key
    assert.throws(() => decryptOtp(encrypted, context, wrongKey));

    // 5. Invalid key length
    assert.throws(() => encryptOtp(otp, context, randomBytes(16)));

    // 6. Tampered ciphertext
    const modifiedCiphertext = (encrypted.ciphertext[0] === "a" ? "b" : "a") + encrypted.ciphertext.slice(1);
    assert.throws(() => decryptOtp({ ...encrypted, ciphertext: modifiedCiphertext }, context, key));

    // 7. Tampered authentication tag
    const modifiedTag = (encrypted.authTag[0] === "a" ? "b" : "a") + encrypted.authTag.slice(1);
    assert.throws(() => decryptOtp({ ...encrypted, authTag: modifiedTag }, context, key));

    // 8. Tampered IV
    const modifiedIv = (encrypted.iv[0] === "a" ? "b" : "a") + encrypted.iv.slice(1);
    assert.throws(() => decryptOtp({ ...encrypted, iv: modifiedIv }, context, key));

    // 9. Different user
    assert.throws(() => decryptOtp(encrypted, { ...context, userId: randomUUID() }, key));

    // 10. Different challenge
    assert.throws(() => decryptOtp(encrypted, { ...context, challengeId: randomUUID() }, key));

    // 11. Different purpose
    assert.throws(() => decryptOtp(encrypted, { ...context, purpose: "PASSWORD_RESET" }, key));

    // 12. Invalid OTP format
    assert.throws(() => encryptOtp("123", context, key));

    // 13. Malformed encrypted data
    assert.throws(() => decryptOtp({ ...encrypted, ciphertext: "invalid-hex" }, context, key));

    // 14. Generic encryption utility
    const message = "Hello AuthNAuthZ";
    const encryptedMessage = encrypt(message, key);
    assert.equal(decrypt(encryptedMessage, key), message);

    // 15. Unicode support
    const unicodeMessage = "Hello World - \u00e9\u00f1\u00fc\u4f60\u597d";
    assert.equal(decrypt(encrypt(unicodeMessage, key), key), unicodeMessage);

    console.log("All OTP encryption tests passed");
};

main();