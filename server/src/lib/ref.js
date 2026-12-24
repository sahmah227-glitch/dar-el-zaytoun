import crypto from "node:crypto";
const ALPHABET = "ACDEFGHJKLMNPQRSTUVWXYZ23456789";
/** A booking code such as DZ-7K4QP */
export function randomRef() {
    const bytes = crypto.randomBytes(5);
    let code = "";
    for (const byte of bytes)
        code += ALPHABET[byte % ALPHABET.length];
    return `DZ-${code}`;
}
