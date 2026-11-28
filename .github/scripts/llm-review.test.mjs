import assert from 'node:assert/strict';
import test from 'node:test';

import { validateReview } from './llm-review.mjs';

test('accepts structured approval and actionable rejection', () => {
  assert.equal(validateReview({ decision: 'approve', summary: 'No defects found', findings: [] }, []).decision, 'approve');
  assert.equal(validateReview({ decision: 'request_changes', summary: 'Bug', findings: [{ path: 'a.js', severity: 'high', description: 'Null dereference' }] }, ['a.js']).findings.length, 1);
});
test('fails closed on malformed or contradictory reviews', () => {
  for (const value of [null, {}, { decision: 'approve', summary: 'ok', findings: [{ path: 'a.js', severity: 'high', description: 'bug' }] }, { decision: 'request_changes', summary: 'bug', findings: [] }, { decision: 'request_changes', summary: 'bug', findings: [{ path: 'unknown', severity: 'high', description: 'bug' }] }]) {
    assert.throws(() => validateReview(value, ['a.js']));
  }
});
