import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeBase64Url,
  decodeJwtJson,
  isValidEmail,
  isValidPhone,
  isValidSizeLabel,
  isValidUuid,
  readJsonBodyWithLimit,
  selectJwkByKid,
  validateJwtClaims,
  verifyFileMagicBytes,
} from '../src/lib/security.ts';

test('UUID validation accepts valid UUIDs and blocks path traversal', () => {
  assert.equal(isValidUuid('550e8400-e29b-41d4-a716-446655440000'), true);
  assert.equal(isValidUuid('../../etc/passwd'), false);
  assert.equal(isValidUuid('not-a-uuid'), false);
});

test('Phone & email validators enforce required phone and optional valid email', () => {
  assert.equal(isValidPhone('+91 90821 20216'), true);
  assert.equal(isValidPhone('12345'), false);
  assert.equal(isValidEmail('customer@example.com'), true);
  assert.equal(isValidEmail('bad-email'), false);
});

test('JWT claims validator enforces alg, iss, aud, exp, nbf, and sub', () => {
  const iss = 'https://proj.supabase.co/auth/v1';
  const aud = 'authenticated';
  const now = 1700000000;

  assert.equal(
    validateJwtClaims({ alg: 'ES256' }, { sub: 'u1', iss, aud, exp: now + 300 }, iss, aud, now).ok,
    true,
  );
  assert.equal(
    validateJwtClaims({ alg: 'none' }, { sub: 'u1', iss, aud, exp: now + 300 }, iss, aud, now).ok,
    false,
  );
  assert.equal(
    validateJwtClaims({ alg: 'RS256' }, { sub: 'u1', iss: 'https://evil.example', aud, exp: now + 300 }, iss, aud, now).ok,
    false,
  );
  assert.equal(
    validateJwtClaims({ alg: 'RS256' }, { sub: 'u1', iss, aud: 'anon', exp: now + 300 }, iss, aud, now).ok,
    false,
  );
  assert.equal(
    validateJwtClaims({ alg: 'ES256' }, { sub: 'u1', iss, aud, exp: now - 10 }, iss, aud, now).ok,
    false,
  );
  assert.equal(
    validateJwtClaims({ alg: 'ES256' }, { sub: 'u1', iss, aud, exp: now + 300, nbf: now + 60 }, iss, aud, now).ok,
    false,
  );
});

test('File magic-byte verification blocks spoofed MIME types', () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
  const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37, 0, 0, 0, 0]);
  const fakeScript = new TextEncoder().encode('<script>alert(1)</script>');

  assert.equal(verifyFileMagicBytes(jpeg, 'image/jpeg'), true);
  assert.equal(verifyFileMagicBytes(png, 'image/png'), true);
  assert.equal(verifyFileMagicBytes(webp, 'image/webp'), true);
  assert.equal(verifyFileMagicBytes(pdf, 'application/pdf'), true);
  assert.equal(verifyFileMagicBytes(fakeScript, 'image/jpeg'), false);
  assert.equal(verifyFileMagicBytes(jpeg, 'image/png'), false);
});

test('readJsonBodyWithLimit enforces 32 KB ceiling even without Content-Length', async () => {
  const okReq = new Request('https://api.example.com/v1/enquiries', {
    method: 'POST',
    body: JSON.stringify({ name: 'RUHA' }),
  });
  const okRes = await readJsonBodyWithLimit(okReq, 1024);
  assert.equal(okRes.ok, true);

  const bigReq = new Request('https://api.example.com/v1/enquiries', {
    method: 'POST',
    body: JSON.stringify({ message: 'x'.repeat(2048) }),
  });
  const bigRes = await readJsonBodyWithLimit(bigReq, 512);
  assert.equal(bigRes.ok, false);
  if (!bigRes.ok) assert.equal(bigRes.status, 413);
});

test('decodeBase64Url & decodeJwtJson handle unpadded/padded base64url and reject invalid input', () => {
  const sample = { alg: 'RS256', kid: 'key-1', note: 'a>b?c' }; // includes URL-safe - and _ chars
  const json = JSON.stringify(sample);
  const padded = Buffer.from(json, 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_');
  const unpadded = padded.replace(/=+$/, '');

  // Ensure test covers unpadded length not divisible by 4
  assert.notEqual(unpadded.length % 4, 0);
  assert.deepEqual(decodeJwtJson(unpadded), sample);
  assert.deepEqual(decodeJwtJson(padded), sample);
  assert.equal(new TextDecoder().decode(decodeBase64Url(unpadded)), json);

  // Invalid / corrupted tokens must throw
  assert.throws(() => decodeJwtJson('%%%not-base64%%%'));
  assert.throws(() => decodeJwtJson(Buffer.from('{bad-json', 'utf8').toString('base64url')));
});

test('selectJwkByKid strictly matches valid kid and rejects missing/unknown kid', () => {
  const keys = [
    { kid: 'k-alpha', kty: 'RSA' },
    { kid: 'k-beta', kty: 'EC' },
  ];

  assert.deepEqual(selectJwkByKid(keys, 'k-beta'), keys[1]);
  assert.equal(selectJwkByKid(keys, undefined), null);
  assert.equal(selectJwkByKid(keys, ''), null);
  assert.equal(selectJwkByKid(keys, '   '), null);
  assert.equal(selectJwkByKid(keys, 'k-unknown'), null);
  // Single-key JWKS must still reject missing kid (no fallback to first key)
  assert.equal(selectJwkByKid([keys[0]], undefined), null);
});

test('App Check & JWT claim checks enforce nbf properly', () => {
  const iss = 'https://firebaseappcheck.googleapis.com/123456789';
  const aud = ['projects/123456789'];
  const now = 1700000000;

  // Valid with nbf in the past
  assert.equal(
    validateJwtClaims({ alg: 'RS256', kid: 'k1' }, { sub: 'app-1', iss, aud, nbf: now - 30, exp: now + 300 }, iss, 'projects/123456789', now).ok,
    true,
  );
  // Invalid when nbf is in the future
  const futureNbf = validateJwtClaims(
    { alg: 'RS256', kid: 'k1' },
    { sub: 'app-1', iss, aud, nbf: now + 1, exp: now + 300 },
    iss,
    'projects/123456789',
    now,
  );
  assert.equal(futureNbf.ok, false);
  assert.equal(futureNbf.reason, 'token_not_yet_valid');
});

test('isValidSizeLabel supports clothing, free-size, and jewellery sizes while blocking unsafe input', () => {
  for (const valid of ['XS', 'Small', 'Medium', 'Large', 'XL', 'XXL', 'Free Size', 'Custom', '2.4', '2.6', 'US 7', 'UK M', '18 in']) {
    assert.equal(isValidSizeLabel(valid), true, `Expected valid size: ${valid}`);
  }
  for (const invalid of ['', '   ', 'x'.repeat(33), '<script>', 'M; DROP TABLE products', 'S\nM']) {
    assert.equal(isValidSizeLabel(invalid), false, `Expected invalid size: ${invalid}`);
  }
});
