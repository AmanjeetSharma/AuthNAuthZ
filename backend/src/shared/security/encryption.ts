import { randomBytes, createCipheriv, createDecipheriv } from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const KEY_LENGTH = 32;
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;

export interface EncryptedData {
    ciphertext: string;
    iv: string;
    authTag: string;
}

const validateKey = (key: Buffer): void => {
    if (key.length !== KEY_LENGTH) {
        throw new Error("Encryption key must be exactly 32 bytes");
    }
};

const decodeHex = (value: string, expectedLength?: number): Buffer => {
    if (!/^(?:[a-fA-F0-9]{2})*$/.test(value)) {
        throw new Error("Invalid hexadecimal data");
    }
    const buffer = Buffer.from(value, "hex");
    if (expectedLength !== undefined && buffer.length !== expectedLength) {
        throw new Error("Invalid encrypted data length");
    }
    return buffer;
};

export const encrypt = (plaintext: string, key: Buffer, aad?: string): EncryptedData => {
    validateKey(key);
    const iv = randomBytes(IV_LENGTH);
    const cipher = createCipheriv(ALGORITHM, key, iv, { authTagLength: AUTH_TAG_LENGTH });
    if (aad !== undefined) {
        cipher.setAAD(Buffer.from(aad, "utf8"));
    }
    const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return {
        ciphertext: ciphertext.toString("hex"),
        iv: iv.toString("hex"),
        authTag: authTag.toString("hex")
    };
};

export const decrypt = (data: EncryptedData, key: Buffer, aad?: string): string => {
    validateKey(key);
    const iv = decodeHex(data.iv, IV_LENGTH);
    const authTag = decodeHex(data.authTag, AUTH_TAG_LENGTH);
    const ciphertext = decodeHex(data.ciphertext);
    const decipher = createDecipheriv(ALGORITHM, key, iv, { authTagLength: AUTH_TAG_LENGTH });
    if (aad !== undefined) {
        decipher.setAAD(Buffer.from(aad, "utf8"));
    }
    decipher.setAuthTag(authTag);
    const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return plaintext.toString("utf8");
};