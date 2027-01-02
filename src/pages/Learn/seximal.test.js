/*
 * Guards the naming spec itself. Every case below is either a worked example
 * from codex 5_culture/interests/seximal/seximal.md or a boundary of the rules
 * stated there. If one of these fails, the drill is teaching the wrong system,
 * which is worse than not existing.
 */

import {
  bareOnes,
  buildSession,
  fromDigits,
  getLevel,
  isCorrect,
  pairName,
  roundOf,
  seximalName,
  SESSION_LENGTH,
  toDigits,
} from './seximal';

const s6 = (str) => fromDigits(str);

describe('single words and pairs', () => {
  test('digits below six are ordinary', () => {
    expect(pairName(0)).toBe('zero');
    expect(pairName(5)).toBe('five');
  });

  test('decimal 6 through 11 are irregular single words', () => {
    expect(seximalName(6)).toBe('six'); // 10s6
    expect(seximalName(7)).toBe('seven');
    expect(seximalName(11)).toBe('eleven'); // 15s6
  });

  test('the sixes-place words', () => {
    expect(seximalName(12)).toBe('dozen'); // 20s6
    expect(seximalName(13)).toBe('dozen-one');
    expect(seximalName(17)).toBe('dozen-five');
    expect(seximalName(18)).toBe('thirsy'); // 30s6
    expect(seximalName(24)).toBe('foursy'); // 40s6
    expect(seximalName(30)).toBe('fifsy'); // 50s6
    expect(seximalName(35)).toBe('fifsy-five'); // 55s6
  });
});

describe('nif and pair-reading', () => {
  test('100s6 is nif, spoken bare', () => {
    expect(seximalName(s6('100'))).toBe('nif');
  });

  test('worked examples from the spec', () => {
    expect(seximalName(s6('3251'))).toBe('thirsy-two nif fifsy-one');
    expect(seximalName(s6('5331'))).toBe('fifsy-three nif thirsy-one');
    expect(seximalName(s6('4321'))).toBe('foursy-three nif dozen-one');
    expect(seximalName(s6('1000'))).toBe('six nif');
  });
});

describe('unexian', () => {
  test('worked examples from the spec', () => {
    expect(seximalName(s6('523521'))).toBe(
      'fifsy-two unexian, thirsy-five nif dozen-one',
    );
    expect(seximalName(s6('13132'))).toBe(
      'one unexian, thirsy-one nif thirsy-two',
    );
  });
});

describe('numerals', () => {
  test('round-trips', () => {
    expect(toDigits(42313)).toBe('523521');
    expect(fromDigits('523521')).toBe(42313);
    expect(fromDigits('16')).toBeNull(); // 6 is not a base-six digit
    expect(fromDigits('nif')).toBeNull();
  });

  test('spacing and the base mark are typing, not knowledge', () => {
    [
      '12345',
      '1 2345',
      '1 2345₆',
      '12345₆',
      '12345s6',
      ' 1\u202f2345₆ ',
    ].forEach((typed) => expect(fromDigits(typed)).toBe(1865));
    ['', '₆', 's6', '1 2346₆', '12₆345'].forEach((typed) =>
      expect(fromDigits(typed)).toBeNull(),
    );
  });
});

describe('"one nif" and "nif" are both right, and so for unexian', () => {
  const nameItem = (digits) => ({
    kind: 'name-it',
    answerMode: 'name',
    value: s6(digits),
    name: seximalName(s6(digits)),
  });

  test.each([
    ['100', 'one nif'],
    ['100', 'nif'],
    ['105', 'one nif five'],
    ['10000', 'unexian'],
    ['10000', 'one unexian'],
    ['10105', 'unexian, one nif five'],
    ['1000000', 'one nif unexian'],
  ])('%s may be called "%s"', (digits, said) => {
    expect(isCorrect(nameItem(digits), said)).toBe(true);
  });

  test.each([
    ['4100', 'foursy nif'], // foursy-one nif
    ['100', 'two nif'],
    ['100', 'one'],
    ['10001', 'unexian'],
  ])('%s is still not "%s"', (digits, said) => {
    expect(isCorrect(nameItem(digits), said)).toBe(false);
  });

  test('no two numbers share a name once the optional one is dropped', () => {
    const seen = new Set();
    for (let n = 0; n < 50000; n += 1) seen.add(bareOnes(seximalName(n)));
    expect(seen.size).toBe(50000);
  });
});

describe('answer matching', () => {
  const item = {
    answerMode: 'digits',
    value: 31,
    digits: '51',
    name: 'fifsy-one',
  };

  test('accepts the digits it asked for', () => {
    expect(isCorrect(item, '51')).toBe(true);
    expect(isCorrect(item, ' 51 ')).toBe(true);
    expect(isCorrect(item, '52')).toBe(false);
  });

  test('accepts the spoken name too — it is the harder answer, not a wrong one', () => {
    expect(isCorrect(item, 'fifsy-one')).toBe(true);
    expect(isCorrect(item, 'Fifsy one')).toBe(true);
  });

  test('a name-mode item will not accept digits', () => {
    const named = {
      answerMode: 'name',
      value: 31,
      digits: '51',
      name: 'fifsy-one',
    };
    expect(isCorrect(named, '51')).toBe(false);
    expect(isCorrect(named, 'fifsy-one')).toBe(true);
  });

  test('an empty answer is never right', () => {
    expect(isCorrect(item, '')).toBe(false);
  });

  /*
   * A write-it card PROMPTS with the name ("fifsy-one — write the base-six
   * numeral"). Accepting the name there means typing the prompt back is graded
   * right, which is every write-it card in Levels 1 and 2, free.
   */
  test('a write-it card will not accept its own prompt typed back', () => {
    const writeIt = {
      kind: 'write-it',
      prompt: 'fifsy-one',
      answerMode: 'digits',
      value: 31,
      digits: '51',
      name: 'fifsy-one',
    };
    expect(isCorrect(writeIt, 'fifsy-one')).toBe(false);
    expect(isCorrect(writeIt, 'Fifsy one')).toBe(false);
    expect(isCorrect(writeIt, '51')).toBe(true);
  });

  test('no generated write-it card is answered by its own prompt', () => {
    ['1', '2'].forEach((id) => {
      buildSession(getLevel(id), 60)
        .filter((i) => i.kind === 'write-it')
        .forEach((i) => {
          expect(isCorrect(i, i.prompt)).toBe(false);
          expect(isCorrect(i, i.digits)).toBe(true);
        });
    });
  });
});

describe('the complement drill', () => {
  /*
   * Level 5 teaches nif − XY as a two-digit rule: (five−X)(six−Y). The prompt
   * has to show two digits too, or a learner meets "nif − 4₆" against a rule
   * about pairs and is never told to pad. Math.random is pinned so the
   * generator's first pick (index 0 of [complement, chain]) and the draw of n
   * are both deterministic — no sampling, no flakes.
   */
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('the smallest n is prompted with a leading zero', () => {
    jest.spyOn(Math, 'random').mockReturnValue(0); // pick → complement, n → 1
    const item = getLevel('5').generate();
    expect(item.kind).toBe('complement');
    expect(item.prompt).toBe('nif − 01₆');
    expect(item.value).toBe(35);
    expect(item.digits).toBe('55');
  });

  test('the largest n stays two digits — the pad never adds a third', () => {
    jest
      .spyOn(Math, 'random')
      .mockReturnValueOnce(0) // pick → complement
      .mockReturnValue(0.99); // n → 35
    const item = getLevel('5').generate();
    expect(item.kind).toBe('complement');
    expect(item.prompt).toBe('nif − 55₆');
    expect(item.prompt).toMatch(/^nif − [0-5]{2}₆$/);
    expect(item.value).toBe(1);
  });

  // The same rule, where the complement is buried inside a chain.
  test('a chain with a complement inside pads it to two digits too', () => {
    jest
      .spyOn(Math, 'random')
      .mockReturnValueOnce(0.99) // pick → chain
      .mockReturnValueOnce(0) // a
      .mockReturnValueOnce(0) // b → 2
      .mockReturnValueOnce(0) // c
      .mockReturnValueOnce(0.99) // → the complement form
      .mockReturnValue(0); // inner → 1
    const item = getLevel('5').generate();
    expect(item.kind).toBe('chain');
    expect(item.prompt).toBe('(nif − 01₆) + 2₆');
    expect(item.value).toBe(37);
  });

  /*
   * The hint under a complement answer states a rule. A learner who has just
   * got it wrong will apply that rule to the digits in front of them, so the
   * rule has to produce the answer for the question it is printed under.
   * "(five−X)(six−Y)" does not when Y is zero: nif − 20 would come out as
   * "36", which is not a base-six numeral, and the answer is 40.
   *
   * All 35 values of n, none sampled: the first Math.random picks the
   * complement generator, the second lands n on k + 1.
   */
  const everyComplement = () =>
    Array.from({ length: 35 }, (_, k) => {
      jest
        .spyOn(Math, 'random')
        .mockReturnValueOnce(0) // pick → complement
        .mockReturnValue((k + 0.5) / 35); // n → k + 1
      const item = getLevel('5').generate();
      jest.restoreAllMocks();
      const [, x, y] = item.prompt.match(/^nif − ([0-5])([0-5])₆$/);
      return { item, x: Number(x), y: Number(y) };
    });

  // What the hint's own rule gives for these digits; null if it states no rule.
  const byTheHint = ({ item, x, y }) => {
    if (item.explain.includes('(five−X)(six−Y)')) return `${5 - x}${6 - y}`;
    if (item.explain.includes('(six−X)0')) return `${6 - x}0`;
    return null;
  };

  test('the hint, applied to the digits in the prompt, gives the answer — for every n', () => {
    const all = everyComplement();
    expect(all).toHaveLength(35);
    expect(all.map(({ item }) => item.value)).toEqual(
      Array.from({ length: 35 }, (_, k) => 35 - k),
    );
    const wrong = all
      .filter((c) => byTheHint(c) !== c.item.digits.padStart(2, '0'))
      .map((c) => `${c.item.prompt} → hint gives ${byTheHint(c)}`);
    expect(wrong).toEqual([]);
  });

  test('only the five prompts ending in zero get the zero form of the hint', () => {
    const all = everyComplement();
    const zeroForm = all.filter(({ item }) =>
      item.explain.includes('(six−X)0'),
    );
    expect(zeroForm.map(({ item }) => item.prompt)).toEqual([
      'nif − 10₆',
      'nif − 20₆',
      'nif − 30₆',
      'nif − 40₆',
      'nif − 50₆',
    ]);
    all
      .filter(({ y }) => y === 0)
      .forEach(({ item }) => expect(item.explain).not.toContain('six−Y'));
  });

  // The wording itself, sentence for sentence, so that rewording a hint is a
  // deliberate change: thirty prompts carry the general rule, five the zero
  // form, and there is no third string.
  test('the two hints, word for word', () => {
    const tally = {};
    everyComplement().forEach(({ item }) => {
      tally[item.explain] = (tally[item.explain] || 0) + 1;
    });
    expect(tally).toEqual({
      'nif − XY = (five−X)(six−Y). It is a complement, not a big subtraction.': 30,
      'nif − X0 = (six−X)0. The last digit is already zero, so there is nothing to add back.': 5,
    });
  });
});

/*
 * Staged rounds. A level may split its drill into rounds, each a dozen drawn
 * from its own span, so a true beginner meets six..dozen-five before thirsy.
 * Level 1 is the first (and so far only) level that does.
 */
describe('staged rounds', () => {
  const level1 = getLevel('1');
  const values = (items) => items.map((i) => i.value);

  test('Level 1 runs in three rounds', () => {
    expect(level1.rounds).toHaveLength(3);
    level1.rounds.forEach((r) => expect(r.title).toEqual(expect.any(String)));
  });

  test('round 1 only asks for names, one to dozen-five, no repeats', () => {
    for (let n = 0; n < 20; n += 1) {
      const items = buildSession(level1, SESSION_LENGTH, 0);
      expect(items).toHaveLength(SESSION_LENGTH);
      expect(new Set(items.map((i) => i.kind))).toEqual(new Set(['name-it']));
      values(items).forEach((v) => {
        expect(v).toBeGreaterThanOrEqual(1);
        expect(v).toBeLessThanOrEqual(17);
      });
      expect(new Set(values(items)).size).toBe(SESSION_LENGTH);
    }
  });

  test('round 2 only asks for numerals over the same span', () => {
    const items = buildSession(level1, SESSION_LENGTH, 1);
    expect(new Set(items.map((i) => i.kind))).toEqual(new Set(['write-it']));
    values(items).forEach((v) => expect(v).toBeLessThanOrEqual(17));
  });

  test('round 3 is thirsy to fifsy-five, both directions, evenly', () => {
    for (let n = 0; n < 20; n += 1) {
      const items = buildSession(level1, SESSION_LENGTH, 2);
      values(items).forEach((v) => {
        expect(v).toBeGreaterThanOrEqual(18);
        expect(v).toBeLessThanOrEqual(35);
      });
      const names = items.filter((i) => i.kind === 'name-it').length;
      expect(names).toBe(SESSION_LENGTH / 2);
      expect(new Set(values(items)).size).toBe(SESSION_LENGTH);
    }
  });

  test('every round stays inside the level drillRange', () => {
    level1.rounds.forEach((r) => {
      expect(r.values.min).toBeGreaterThanOrEqual(level1.drillRange.min);
      expect(r.values.max).toBeLessThanOrEqual(level1.drillRange.max);
    });
  });

  test('a level without rounds ignores the round argument', () => {
    const items = buildSession(getLevel('3'), SESSION_LENGTH, 2);
    expect(items).toHaveLength(SESSION_LENGTH);
    items.forEach((i) => expect(['add', 'subtract']).toContain(i.kind));
  });

  test('roundOf clamps to the level', () => {
    expect(roundOf(level1, 0)).toBe(level1.rounds[0]);
    expect(roundOf(level1, 7)).toBe(null);
    expect(roundOf(getLevel('3'), 0)).toBe(null);
  });
});
