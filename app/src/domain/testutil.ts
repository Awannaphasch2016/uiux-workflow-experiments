import { DomainError } from './errors';

/** Runs fn and returns the thrown DomainError (fails when nothing is thrown). Test helper. */
export function err(fn: () => unknown): DomainError {
  try {
    fn();
  } catch (e) {
    if (e instanceof DomainError) return e;
    throw e;
  }
  throw new Error('expected DomainError');
}
