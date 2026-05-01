import { createHmac } from "crypto";

const SECRET = process.env.SESSION_SECRET || "vhp-bajrang-dal-secret-key-2024";

export function generateMemberHash(memberId: string, membershipNumber: string): string {
  return createHmac("sha256", SECRET)
    .update(`${memberId}:${membershipNumber}`)
    .digest("hex")
    .substring(0, 32);
}

export function verifyMemberHash(memberId: string, membershipNumber: string, hash: string): boolean {
  const expected = generateMemberHash(memberId, membershipNumber);
  return expected === hash;
}
