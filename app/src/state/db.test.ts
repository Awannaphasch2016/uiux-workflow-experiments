import { describe, expect, it } from 'vitest';
import { getDB, resetDemo, run, subscribe } from './db';
import { DomainError } from '../domain/errors';
import { createGroup } from '../domain/catalog';
import { adminCtx } from '../domain/fixtures';

describe('state/db run()', () => {
  it('commits successes, notifies, and leaves the DB untouched on DomainError', () => {
    resetDemo();
    let calls = 0;
    const off = subscribe(() => calls++);
    const before = getDB();
    const ctx = adminCtx(before, 'BS');
    const g = run((db) => createGroup(db, ctx, 'Brand Z'));
    expect(g.name).toBe('Brand Z');
    expect(getDB()).not.toBe(before);
    expect(before.groups.some((x) => x.name === 'Brand Z')).toBe(false); // previous snapshot is immutable
    expect(getDB().groups.some((x) => x.name === 'Brand Z')).toBe(true);
    expect(calls).toBe(1);
    const snapshot = getDB();
    expect(() => run((db) => createGroup(db, ctx, 'brand z'))).toThrow(DomainError);
    expect(getDB()).toBe(snapshot);
    expect(calls).toBe(1);
    off();
  });
  it('seed JSON stays well below the localStorage quota', () => {
    resetDemo();
    expect(JSON.stringify(getDB()).length).toBeLessThan(1_500_000);
  });
});
