import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { hashOtp, verifyOtp } from "../src/shared/security/otp.js";
import type { OtpContext } from "../src/shared/security/otp.js";

const main = (): void => {
    const secret = randomBytes(32);
    const wrongSecret = randomBytes(32);
    const otp = "048291";
    const context: OtpContext = {
        userId: randomUUID(),
        challengeId: randomUUID(),
        purpose: "EMAIL_VERIFICATION"
    };

    const hash = hashOtp(otp, context, secret);

    // 1. Digest format
    assert.match(hash, /^[a-f0-9]{64}$/);
    // 2. Correct OTP
    assert.equal(verifyOtp(otp, hash, context, secret), true);
    // 3. Incorrect OTP
    assert.equal(verifyOtp("123456", hash, context, secret), false);
    // 4. Incorrect secret
    assert.equal(verifyOtp(otp, hash, context, wrongSecret), false);
    // 5. Different user
    assert.equal(verifyOtp(otp, hash, { ...context, userId: randomUUID() }, secret), false);
    // 6. Different challenge
    assert.equal(verifyOtp(otp, hash, { ...context, challengeId: randomUUID() }, secret), false);
    // 7. Different purpose
    assert.equal(verifyOtp(otp, hash, { ...context, purpose: "PASSWORD_RESET" }, secret), false);
    // 8. Deterministic output
    assert.equal(hashOtp(otp, context, secret), hash);

    // 9. Malformed stored digests
    for (const invalidHash of ["", "abc", "z".repeat(64), "a".repeat(63), "a".repeat(65)]) {
        assert.equal(verifyOtp(otp, invalidHash, context, secret), false);
    }

    // 10. Invalid OTP format
    for (const invalidOtp of ["", "123", "abcdef", "123456789", "12 345", "48291"]) {
        assert.equal(verifyOtp(invalidOtp, hash, context, secret), false);
        assert.throws(() => hashOtp(invalidOtp, context, secret));
    }

    console.log("All OTP HMAC tests passed");
};

main();