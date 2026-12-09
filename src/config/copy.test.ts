import test from 'node:test';
import assert from 'node:assert/strict';
import { copy } from './copy';

function collectStrings(node: unknown, path = 'copy'): Array<{ path: string; value: string }> {
  if (typeof node === 'string') {
    return [{ path, value: node }];
  }
  if (typeof node === 'function') {
    const fn = node as (...args: unknown[]) => unknown;
    const sampleArgs = Array.from({ length: fn.length }, (_, idx) =>
      idx === 0 ? 2 : 'Sample'
    );
    try {
      const result = fn(...sampleArgs);
      if (typeof result === 'string') {
        return [{ path: `${path}()`, value: result }];
      }
    } catch {
      // Ignore typed signature mismatch when probing arity
    }
    return [];
  }
  if (node && typeof node === 'object') {
    return Object.entries(node).flatMap(([key, val]) =>
      collectStrings(val, `${path}.${key}`)
    );
  }
  return [];
}

test('src/config/copy.ts follows gallery voice invariants (no exclamation marks, no Oops, non-empty)', () => {
  const entries = collectStrings(copy);
  assert.ok(entries.length > 80, `Expected > 80 microcopy entries, found ${entries.length}`);

  for (const { path, value } of entries) {
    assert.ok(value.trim().length > 0, `Empty copy string at ${path}`);
    assert.equal(
      value.includes('!'),
      false,
      `Exclamation mark not allowed at ${path}: "${value}"`
    );
    assert.equal(
      /\boops\b/i.test(value),
      false,
      `"Oops" not allowed at ${path}: "${value}"`
    );
  }
});

test('src/config/copy.ts dynamic helpers format singular/plural and accession labels accurately', () => {
  assert.equal(copy.common.accessionNumber(0), 'No. 001');
  assert.equal(copy.common.accessionNumber(11), 'No. 012');
  assert.equal(copy.common.minRead(4), '4 min read');
  assert.equal(copy.shortlist.countHeading(1), '1 piece saved');
  assert.equal(copy.shortlist.countHeading(3), '3 pieces saved');
  assert.equal(copy.catalog.resultSummary(1, null), 'Showing 1 artwork');
  assert.equal(
    copy.catalog.resultSummary(4, 'Krishna Leela'),
    'Showing 4 artworks in Krishna Leela'
  );
  assert.equal(
    copy.nav.shortlistBadgeAriaLabel(1),
    'Open shortlist (1 work saved)'
  );
});
