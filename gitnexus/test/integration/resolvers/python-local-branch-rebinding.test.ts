/**
 * Python: a plain local (no parameter of the same name) rebound inside one
 * branch arm keeps that type inside the arm only. The sibling arm still sees
 * the earlier type, and after the join the receiver is either type (#4483).
 */
import { describe, it, expect, beforeAll } from 'vitest';
import path from 'path';
import { FIXTURES, getRelationships, runPipelineFromRepo, type PipelineResult } from './helpers.js';

describe('Python plain-local rebinding stays inside its branch arm (#4483)', () => {
  let result: PipelineResult;

  beforeAll(async () => {
    result = await runPipelineFromRepo(
      path.join(FIXTURES, 'python-local-branch-rebinding'),
      () => {},
    );
  }, 60000);

  const targetsOf = (source: string, method: string): string[] =>
    getRelationships(result, 'CALLS')
      .filter((c) => c.source === source && c.target === method)
      .map((c) => path.basename(c.targetFilePath))
      .sort();

  it('the arm that rebinds sees the new type', () => {
    expect(targetsOf('constructor_arms', 'save')).toEqual(['b.py']);
  });

  it('the sibling else arm still sees the type bound before the if', () => {
    expect(targetsOf('constructor_arms', 'before')).toEqual(['a.py']);
  });

  it('after the join, a one-arm rebinding does not win alone', () => {
    const targets = targetsOf('factory_join', 'before');
    expect(targets).not.toEqual(['b.py']);
    // Untyped (no edge) or both candidates are both sound.
    expect([[], ['a.py', 'b.py']]).toContainEqual(targets);
  });

  it('a rebinding with no sibling arm still types the call inside its arm', () => {
    expect(targetsOf('single_arm_stays', 'save')).toEqual(['b.py']);
  });

  it('a loop body may run zero times: after the loop the receiver is not only the new type', () => {
    expect([[], ['a.py', 'b.py']]).toContainEqual(targetsOf('loop_body', 'before'));
  });

  it('every arm rebinding to the same type carries it past the join', () => {
    expect(targetsOf('both_arms_settle', 'before')).toEqual(['b.py']);
  });

  it('a name with no value before the branch keeps the type its arm binds', () => {
    expect(targetsOf('no_earlier_value', 'before')).toEqual(['b.py']);
  });
});
