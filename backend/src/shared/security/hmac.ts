import {
    createHmac,
    timingSafeEqual
} from "node:crypto";


export const generateHmac = (
    message: string,
    secret: Buffer
): string => {

    return createHmac("sha256", secret)
        .update(message, "utf8")
        .digest("hex");
};


export const verifyHmac = (
    message: string,
    expectedHmac: string,
    secret: Buffer
): boolean => {

    if (!/^[a-fA-F0-9]{64}$/.test(expectedHmac)) {
        return false;
    }

    const actualHmac = generateHmac(message, secret);

    const actualBuffer = Buffer.from(actualHmac, "hex");

    const expectedBuffer = Buffer.from(expectedHmac, "hex");

    return timingSafeEqual(actualBuffer, expectedBuffer);
};