import test from 'node:test';
import assert from 'node:assert/strict';
import { extractPublicSupabaseConfig, parseContentRange } from './check_public_gore_supabase_read_permissions.mjs';

function jwt(role) {
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ role, iss: 'https://example.supabase.co/auth/v1' })}.signature`;
}

test('accepts only a public Supabase anon client token', () => {
  const token = jwt('anon');
  const result = extractPublicSupabaseConfig('<html></html>', `const url="https://example.supabase.co";const key="${token}";`);
  assert.equal(result.ok, true);
  assert.equal(result.host, 'example.supabase.co');
  assert.equal(result.role, 'anon');
  assert.equal(result.token, token);
});

test('refuses service-role and other non-anonymous credentials', () => {
  const result = extractPublicSupabaseConfig('', `"https://example.supabase.co" "${jwt('service_role')}"`);
  assert.deepEqual(result, { ok: false, reason: 'client_token_is_not_anon', role: 'service_role' });
});

test('refuses missing host or token', () => {
  assert.equal(extractPublicSupabaseConfig('', 'no public config').reason, 'public_client_config_not_found');
});

test('parses exact public row counts from Content-Range only', () => {
  assert.equal(parseContentRange('*/0'), 0);
  assert.equal(parseContentRange('0-0/27'), 27);
  assert.equal(parseContentRange('*/ *'), null);
  assert.equal(parseContentRange(null), null);
});
