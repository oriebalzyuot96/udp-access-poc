import type { TokenClaims } from '../interfaces/token-claims.interface';

// Simulated tokens look like JWTs (header.payload.signature) so they can be pasted into a decoder,
// but the signature is a fixed marker: nothing here is real cryptography.
const SIGNATURE = 'simulated-signature';

const toBase64Url = (text: string): string =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const fromBase64Url = (part: string): string => {
  const binary = atob(part.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
};

export function encodeToken(claims: TokenClaims): string {
  return [toBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: 'sim-1' })), toBase64Url(JSON.stringify(claims)), SIGNATURE].join('.');
}

/** Returns the claims of a well-formed token with the expected signature, or null. */
export function decodeToken(token: string | null | undefined): TokenClaims | null {
  const parts = token?.split('.') ?? [];
  if (parts.length !== 3 || parts[2] !== SIGNATURE) return null;
  try {
    return JSON.parse(fromBase64Url(parts[1] ?? '')) as TokenClaims;
  } catch {
    return null;
  }
}

export const randomId = (prefix: string): string => `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
