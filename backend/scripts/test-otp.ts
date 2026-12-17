import assert from "node:assert/strict";

import { generateOtp } from "../src/shared/security/otp.js";


const main = (): void => {

    // Test default length
    const defaultOtp = generateOtp();

    assert.match(defaultOtp, /^\d{6}$/);


    // Test supported lengths
    for (const length of [6, 7, 8]) {

        for (let i = 0; i < 1000; i++) {

            const otp = generateOtp(length);

            assert.equal(otp.length, length);

            assert.match(otp, /^\d+$/);

        }

    }


    // Test invalid lengths
    const invalidLengths = [
        0,
        -1,
        4,
        5,
        9,
        6.5,
        NaN,
        Infinity
    ];

    for (const length of invalidLengths) {

        assert.throws(
            () => generateOtp(length),
            RangeError
        );

    }


    console.log("Default OTP length test passed");

    console.log("3000 OTP generation tests passed");

    console.log("Invalid length tests passed");

    console.log("All OTP tests passed");

};


main();