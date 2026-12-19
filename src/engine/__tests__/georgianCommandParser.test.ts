import { describe, expect, it } from 'vitest';
import { createSeedData } from '../../data/seedData';
import { parseGeorgianCommand } from '../georgianCommandParser';

describe('Georgian AI Command Parser', () => {
  it('parses teacher name, Georgian weekday, and Roman period range', () => {
    const seed = createSeedData();
    const parsed = parseGeorgianCommand(
      'გიორგი ოთხშაბათს II-III გაკვეთილებზე ვერ იქნება, იპოვე ჩანაცვლება',
      seed.teachers,
      seed.profiles,
    );

    expect(parsed.intent).toBe('register_absence');
    expect(parsed.teacher_id).toBe('t1');
    expect(parsed.day).toBe(2);
    expect(parsed.periods).toEqual([2, 3]);
    expect(parsed.confidence).toBeGreaterThan(0.8);
  });

  it('parses inflected teacher name with Arabic period numbers', () => {
    const seed = createSeedData();
    const parsed = parseGeorgianCommand(
      'ნინომ პარასკევს 1-2 საათზე ვერ მოვა',
      seed.teachers,
      seed.profiles,
    );

    expect(parsed.intent).toBe('register_absence');
    expect(parsed.teacher_id).toBe('t2');
    expect(parsed.day).toBe(4);
    expect(parsed.periods).toEqual([1, 2]);
  });
});
