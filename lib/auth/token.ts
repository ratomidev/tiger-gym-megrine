import { SignJWT, jwtVerify } from "jose";

export const SESSION_DURATION = 8 * 60 * 60;

export function sessionSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < 32) {
    throw new Error("Set JWT_SECRET to a random secret of at least 32 characters");
  }
  return new TextEncoder().encode(secret);
}

export function signSession(id: string, role: string, stamp: string) {
  return new SignJWT({ role, stamp })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION}s`)
    .sign(sessionSecret());
}

// Middleware can check the signature at the edge. Node handlers also check
// the current account state before returning protected data.
export async function verifySessionToken(token: string) {
  const secret = sessionSecret();
  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
      requiredClaims: ["sub", "exp", "iat"],
    });
    const { sub, role, stamp } = payload;
    if (typeof sub !== "string" || typeof stamp !== "string" ||
        (role !== "OWNER" && role !== "STAFF")) return null;
    return { id: sub, role, stamp };
  } catch {
    return null;
  }
}
