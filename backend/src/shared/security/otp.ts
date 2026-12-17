import { randomInt } from "node:crypto";


export const generateOtp = (length: number = 6): string => {
    if (!Number.isInteger(length) || length < 6 || length > 8) {
        throw new RangeError("OTP length must be an integer between 6 and 8");
    }

    const max = 10 ** length;

    return randomInt(0, max)
        .toString()
        .padStart(length, "0");
};