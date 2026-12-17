import { randomInt } from "node:crypto";
import {
    generateHmac,
    verifyHmac
} from "./hmac.js";
import {
    encrypt,
    decrypt
} from "./encryption.js";
import type {
    EncryptedData
} from "./encryption.js";

export type OtpPurpose = "EMAIL_VERIFICATION" | "PASSWORD_RESET";


export interface OtpContext {
    userId: string;
    challengeId: string;
    purpose: OtpPurpose;
}


export const generateOtp = (
    length: number = 6
): string => {

    if (
        !Number.isInteger(length) ||
        length < 6 ||
        length > 8
    ) {
        throw new RangeError("OTP length must be an integer between 6 and 8");
    }

    const max = 10 ** length;

    return randomInt(0, max)
        .toString()
        .padStart(length, "0");
};


const buildOtpMessage = (
    otp: string,
    context: OtpContext
): string => {

    return JSON.stringify([
        "authnauthz:otp:v1",
        context.userId,
        context.challengeId,
        context.purpose,
        otp
    ]);

};


export const hashOtp = (
    otp: string,
    context: OtpContext,
    secret: Buffer
): string => {

    if (!/^\d{6,8}$/.test(otp)) {
        throw new Error("Invalid OTP format");
    }

    const message = buildOtpMessage(otp, context);

    return generateHmac(message, secret);
};


export const verifyOtp = (
    otp: string,
    expectedHash: string,
    context: OtpContext,
    secret: Buffer
): boolean => {

    if (!/^\d{6,8}$/.test(otp)) {
        return false;
    }

    const message = buildOtpMessage(
        otp,
        context
    );

    return verifyHmac(message, expectedHash, secret);
};


const buildOtpAAD = (
    context: OtpContext
): string => {

    return JSON.stringify([
        "authnauthz:otp:encryption:v1",
        context.userId,
        context.challengeId,
        context.purpose
    ]);

};


export const encryptOtp = (
    otp: string,
    context: OtpContext,
    key: Buffer
): EncryptedData => {

    if (!/^\d{6,8}$/.test(otp)) {
        throw new Error("Invalid OTP format");
    }

    return encrypt(
        otp,
        key,
        buildOtpAAD(context)
    );

};


export const decryptOtp = (
    data: EncryptedData,
    context: OtpContext,
    key: Buffer
): string => {

    const otp = decrypt(
        data,
        key,
        buildOtpAAD(context)
    );

    if (!/^\d{6,8}$/.test(otp)) {
        throw new Error("Invalid decrypted OTP format");
    }

    return otp;

};