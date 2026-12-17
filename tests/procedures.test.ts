import { describe, it, expect } from 'vitest';
import { readdirSync } from 'node:fs';
import { PROCEDURE_ORDER, sortBySlugOrder } from '../src/lib/procedure-meta';

const list = (l: string) =>
  readdirSync(`src/content/procedures/${l}`).filter((f) => f.endsWith('.md')).map((f) => f.replace('.md', ''));

describe('procedures', () => {
  it('content covers exactly the featured procedures, in order', () => {
    expect([...list('en')].sort()).toEqual([...PROCEDURE_ORDER].sort());
    expect(sortBySlugOrder(list('en').map((slug) => ({ slug })))[0].slug).toBe('deep-plane-facelift');
  });
  it('has no dental, hair or obesity pages', () => {
    expect(list('en').join(' ')).not.toMatch(/dental|hair|obesity|gastric/);
  });
});
