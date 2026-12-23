import type {
  DifficultyLevel,
  MathOperation,
  MaxNumberOption,
  PuzzlesPerPage,
} from '../types/print';

export type OperatorSymbol = '+' | '−' | '×' | '÷';

export const OPERATION_SYMBOLS: Record<MathOperation, OperatorSymbol> = {
  add: '+',
  sub: '−',
  mul: '×',
  div: '÷',
};

export interface NumberCell {
  kind: 'number';
  row: number;
  col: number;
  value: number;
  isBlank: boolean;
}

export interface OperatorCell {
  kind: 'operator';
  row: number;
  col: number;
  symbol: OperatorSymbol;
  operation: MathOperation;
}

export interface EqualsCell {
  kind: 'equals';
  row: number;
  col: number;
}

export type CrosswordCell = NumberCell | OperatorCell | EqualsCell;

export interface PlacedEquation {
  orientation: 'h' | 'v';
  row: number;
  col: number;
  operation: MathOperation;
  a: number;
  b: number;
  c: number;
  cellKeys: [string, string, string];
}

export interface GeneratedMathCrossword {
  puzzleNumber: number;
  seedCode: string;
  rows: number;
  cols: number;
  cells: CrosswordCell[];
  equations: PlacedEquation[];
  blankCount: number;
  totalNumbers: number;
  numberBank: number[];
}

export interface CrosswordGenerationOptions {
  operations: MathOperation[];
  difficulty: DifficultyLevel;
  maxNumber: MaxNumberOption;
  puzzlesPerPage: PuzzlesPerPage;
  seed: number;
}

// Deterministic Mulberry32 PRNG
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function cellKey(r: number, c: number): string {
  return `${r},${c}`;
}

function shuffleInPlace<T>(items: T[], rng: () => number): T[] {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }
  return items;
}

interface EquationTriple {
  a: number;
  b: number;
  c: number;
  op: MathOperation;
}

function evaluateOp(a: number, op: MathOperation, b: number): number | null {
  switch (op) {
    case 'add':
      return a + b;
    case 'sub':
      return a - b;
    case 'mul':
      return a * b;
    case 'div':
      if (b <= 0 || a % b !== 0) return null;
      return a / b;
  }
}

function isValidTriple(
  a: number,
  op: MathOperation,
  b: number,
  c: number,
  maxNumber: number,
  allowTrivialOne: boolean
): boolean {
  if (
    !Number.isInteger(a) ||
    !Number.isInteger(b) ||
    !Number.isInteger(c) ||
    a < 1 ||
    b < 1 ||
    c < 1
  ) {
    return false;
  }
  if (a > maxNumber || b > maxNumber || c > maxNumber) {
    return false;
  }
  if (!allowTrivialOne && (op === 'mul' || op === 'div')) {
    if (op === 'mul' && (a === 1 || b === 1)) return false;
    if (op === 'div' && (b === 1 || c === 1)) return false;
  }
  return evaluateOp(a, op, b) === c;
}

/**
 * Generates all valid (a, b, c) triples for an operation matching optional fixed slots.
 */
function findMatchingTriples(
  op: MathOperation,
  fixedA: number | undefined,
  fixedB: number | undefined,
  fixedC: number | undefined,
  maxNumber: number,
  difficulty: DifficultyLevel,
  allowTrivialOne: boolean
): EquationTriple[] {
  const results: EquationTriple[] = [];
  const minAddOperand = difficulty === 'hard' && maxNumber >= 20 ? 2 : 1;
  const minFactor = allowTrivialOne ? 1 : 2;

  // All 3 fixed
  if (fixedA !== undefined && fixedB !== undefined && fixedC !== undefined) {
    if (isValidTriple(fixedA, op, fixedB, fixedC, maxNumber, allowTrivialOne)) {
      results.push({ a: fixedA, b: fixedB, c: fixedC, op });
    }
    return results;
  }

  // Any 2 fixed -> solve the 3rd directly
  if (fixedA !== undefined && fixedB !== undefined) {
    const c = evaluateOp(fixedA, op, fixedB);
    if (c !== null && isValidTriple(fixedA, op, fixedB, c, maxNumber, allowTrivialOne)) {
      results.push({ a: fixedA, b: fixedB, c, op });
    }
    return results;
  }

  if (fixedA !== undefined && fixedC !== undefined) {
    let b: number | null = null;
    if (op === 'add') b = fixedC - fixedA;
    else if (op === 'sub') b = fixedA - fixedC;
    else if (op === 'mul' && fixedA > 0 && fixedC % fixedA === 0) b = fixedC / fixedA;
    else if (op === 'div' && fixedC > 0 && fixedA % fixedC === 0) b = fixedA / fixedC;
    if (b !== null && isValidTriple(fixedA, op, b, fixedC, maxNumber, allowTrivialOne)) {
      results.push({ a: fixedA, b, c: fixedC, op });
    }
    return results;
  }

  if (fixedB !== undefined && fixedC !== undefined) {
    let a: number | null = null;
    if (op === 'add') a = fixedC - fixedB;
    else if (op === 'sub') a = fixedB + fixedC;
    else if (op === 'mul' && fixedB > 0 && fixedC % fixedB === 0) a = fixedC / fixedB;
    else if (op === 'div') a = fixedB * fixedC;
    if (a !== null && isValidTriple(a, op, fixedB, fixedC, maxNumber, allowTrivialOne)) {
      results.push({ a, b: fixedB, c: fixedC, op });
    }
    return results;
  }

  // 0 or 1 fixed slot
  if (op === 'add') {
    if (fixedA !== undefined) {
      const maxB = maxNumber - fixedA;
      for (let b = minAddOperand; b <= maxB; b += 1) {
        const c = fixedA + b;
        if (c <= maxNumber) results.push({ a: fixedA, b, c, op });
      }
    } else if (fixedB !== undefined) {
      const maxA = maxNumber - fixedB;
      for (let a = minAddOperand; a <= maxA; a += 1) {
        const c = a + fixedB;
        if (c <= maxNumber) results.push({ a, b: fixedB, c, op });
      }
    } else if (fixedC !== undefined) {
      for (let a = minAddOperand; a <= fixedC - minAddOperand; a += 1) {
        const b = fixedC - a;
        if (b >= minAddOperand) results.push({ a, b, c: fixedC, op });
      }
    } else {
      for (let a = minAddOperand; a < maxNumber; a += 1) {
        for (let b = minAddOperand; b <= maxNumber - a; b += 1) {
          results.push({ a, b, c: a + b, op });
        }
      }
    }
    return results;
  }

  if (op === 'sub') {
    if (fixedA !== undefined) {
      for (let b = minAddOperand; b <= fixedA - minAddOperand; b += 1) {
        const c = fixedA - b;
        if (c >= minAddOperand) results.push({ a: fixedA, b, c, op });
      }
    } else if (fixedB !== undefined) {
      for (let c = minAddOperand; c <= maxNumber - fixedB; c += 1) {
        const a = fixedB + c;
        if (a <= maxNumber) results.push({ a, b: fixedB, c, op });
      }
    } else if (fixedC !== undefined) {
      for (let b = minAddOperand; b <= maxNumber - fixedC; b += 1) {
        const a = b + fixedC;
        if (a <= maxNumber) results.push({ a, b, c: fixedC, op });
      }
    } else {
      for (let a = minAddOperand * 2; a <= maxNumber; a += 1) {
        for (let b = minAddOperand; b <= a - minAddOperand; b += 1) {
          results.push({ a, b, c: a - b, op });
        }
      }
    }
    return results;
  }

  if (op === 'mul') {
    if (fixedA !== undefined) {
      if (fixedA < minFactor) return results;
      const maxB = Math.floor(maxNumber / fixedA);
      for (let b = minFactor; b <= maxB; b += 1) {
        results.push({ a: fixedA, b, c: fixedA * b, op });
      }
    } else if (fixedB !== undefined) {
      if (fixedB < minFactor) return results;
      const maxA = Math.floor(maxNumber / fixedB);
      for (let a = minFactor; a <= maxA; a += 1) {
        results.push({ a, b: fixedB, c: a * fixedB, op });
      }
    } else if (fixedC !== undefined) {
      for (let a = minFactor; a <= fixedC; a += 1) {
        if (fixedC % a === 0) {
          const b = fixedC / a;
          if (b >= minFactor) results.push({ a, b, c: fixedC, op });
        }
      }
    } else {
      for (let a = minFactor; a <= maxNumber; a += 1) {
        const maxB = Math.floor(maxNumber / a);
        for (let b = minFactor; b <= maxB; b += 1) {
          results.push({ a, b, c: a * b, op });
        }
      }
    }
    return results;
  }

  // op === 'div': a / b = c  <=>  a = b * c
  if (fixedA !== undefined) {
    for (let b = minFactor; b <= fixedA; b += 1) {
      if (fixedA % b === 0) {
        const c = fixedA / b;
        if (c >= minFactor) results.push({ a: fixedA, b, c, op });
      }
    }
  } else if (fixedB !== undefined) {
    if (fixedB < minFactor) return results;
    const maxC = Math.floor(maxNumber / fixedB);
    for (let c = minFactor; c <= maxC; c += 1) {
      results.push({ a: fixedB * c, b: fixedB, c, op });
    }
  } else if (fixedC !== undefined) {
    if (fixedC < minFactor) return results;
    const maxB = Math.floor(maxNumber / fixedC);
    for (let b = minFactor; b <= maxB; b += 1) {
      results.push({ a: b * fixedC, b, c: fixedC, op });
    }
  } else {
    for (let b = minFactor; b <= maxNumber; b += 1) {
      const maxC = Math.floor(maxNumber / b);
      for (let c = minFactor; c <= maxC; c += 1) {
        results.push({ a: b * c, b, c, op });
      }
    }
  }
  return results;
}

interface LayoutSpec {
  maxRows: number;
  maxCols: number;
  targetEquations: number;
  blankRatio: number;
  maxBlanksPerEquation: number;
}

function getLayoutSpec(
  puzzlesPerPage: PuzzlesPerPage,
  difficulty: DifficultyLevel
): LayoutSpec {
  if (puzzlesPerPage === 1) {
    if (difficulty === 'easy') {
      return {
        maxRows: 11,
        maxCols: 11,
        targetEquations: 9,
        blankRatio: 0.42,
        maxBlanksPerEquation: 2,
      };
    }
    if (difficulty === 'medium') {
      return {
        maxRows: 13,
        maxCols: 11,
        targetEquations: 12,
        blankRatio: 0.52,
        maxBlanksPerEquation: 2,
      };
    }
    return {
      maxRows: 13,
      maxCols: 11,
      targetEquations: 14,
      blankRatio: 0.62,
      maxBlanksPerEquation: 3,
    };
  }

  if (puzzlesPerPage === 2) {
    if (difficulty === 'easy') {
      return {
        maxRows: 7,
        maxCols: 11,
        targetEquations: 6,
        blankRatio: 0.42,
        maxBlanksPerEquation: 2,
      };
    }
    if (difficulty === 'medium') {
      return {
        maxRows: 7,
        maxCols: 11,
        targetEquations: 7,
        blankRatio: 0.52,
        maxBlanksPerEquation: 2,
      };
    }
    return {
      maxRows: 7,
      maxCols: 11,
      targetEquations: 9,
      blankRatio: 0.62,
      maxBlanksPerEquation: 3,
    };
  }

  // 4 Compact puzzles (2 x 2)
  if (difficulty === 'easy') {
    return {
      maxRows: 5,
      maxCols: 7,
      targetEquations: 4,
      blankRatio: 0.42,
      maxBlanksPerEquation: 2,
    };
  }
  if (difficulty === 'medium') {
    return {
      maxRows: 7,
      maxCols: 7,
      targetEquations: 5,
      blankRatio: 0.52,
      maxBlanksPerEquation: 2,
    };
  }
  return {
    maxRows: 7,
    maxCols: 7,
    targetEquations: 6,
    blankRatio: 0.62,
    maxBlanksPerEquation: 3,
  };
}

interface InternalGrid {
  numbers: Map<string, number>;
  symbols: Map<string, { kind: 'operator'; op: MathOperation } | { kind: 'equals' }>;
  equations: PlacedEquation[];
}

function getBounds(grid: InternalGrid): {
  minR: number;
  maxR: number;
  minC: number;
  maxC: number;
} {
  let minR = Infinity;
  let maxR = -Infinity;
  let minC = Infinity;
  let maxC = -Infinity;
  for (const key of grid.numbers.keys()) {
    const [r, c] = key.split(',').map(Number);
    if (r < minR) minR = r;
    if (r > maxR) maxR = r;
    if (c < minC) minC = c;
    if (c > maxC) maxC = c;
  }
  return { minR, maxR, minC, maxC };
}

function canPlaceEquationAt(
  grid: InternalGrid,
  orientation: 'h' | 'v',
  r: number,
  c: number,
  maxRows: number,
  maxCols: number
): boolean {
  if (r % 2 !== 0 || c % 2 !== 0) return false;

  const dr = orientation === 'v' ? 1 : 0;
  const dc = orientation === 'h' ? 1 : 0;

  // Symbol cells at +1 and +3 must be unoccupied
  if (grid.symbols.has(cellKey(r + dr, c + dc))) return false;
  if (grid.symbols.has(cellKey(r + 3 * dr, c + 3 * dc))) return false;

  // Cells immediately before (-1) and after (+5) must be empty so equations don't chain ambiguously
  if (grid.symbols.has(cellKey(r - dr, c - dc))) return false;
  if (grid.symbols.has(cellKey(r + 5 * dr, c + 5 * dc))) return false;

  // Also ensure the start/end number slots don't already belong to a same-direction equation
  if (grid.symbols.has(cellKey(r - dr, c - dc))) return false;

  // Check bounding box after adding this equation
  if (grid.numbers.size > 0) {
    const bounds = getBounds(grid);
    const endR = r + 4 * dr;
    const endC = c + 4 * dc;
    const nextMinR = Math.min(bounds.minR, r);
    const nextMaxR = Math.max(bounds.maxR, endR);
    const nextMinC = Math.min(bounds.minC, c);
    const nextMaxC = Math.max(bounds.maxC, endC);

    if (nextMaxR - nextMinR + 1 > maxRows) return false;
    if (nextMaxC - nextMinC + 1 > maxCols) return false;
  }

  return true;
}

function placeEquation(
  grid: InternalGrid,
  orientation: 'h' | 'v',
  r: number,
  c: number,
  triple: EquationTriple
): void {
  const dr = orientation === 'v' ? 1 : 0;
  const dc = orientation === 'h' ? 1 : 0;

  const k0 = cellKey(r, c);
  const k1 = cellKey(r + 2 * dr, c + 2 * dc);
  const k2 = cellKey(r + 4 * dr, c + 4 * dc);

  grid.numbers.set(k0, triple.a);
  grid.numbers.set(k1, triple.b);
  grid.numbers.set(k2, triple.c);
  grid.symbols.set(cellKey(r + dr, c + dc), { kind: 'operator', op: triple.op });
  grid.symbols.set(cellKey(r + 3 * dr, c + 3 * dc), { kind: 'equals' });

  grid.equations.push({
    orientation,
    row: r,
    col: c,
    operation: triple.op,
    a: triple.a,
    b: triple.b,
    c: triple.c,
    cellKeys: [k0, k1, k2],
  });
}

/**
 * Verifies that every blank cell can be deduced step-by-step without guessing.
 */
function isStepSolvable(
  allNumberKeys: string[],
  blankSet: Set<string>,
  equations: PlacedEquation[]
): boolean {
  const known = new Set<string>();
  for (const k of allNumberKeys) {
    if (!blankSet.has(k)) {
      known.add(k);
    }
  }

  let progress = true;
  while (progress) {
    progress = false;
    for (const eq of equations) {
      const [k0, k1, k2] = eq.cellKeys;
      const missing: string[] = [];
      if (!known.has(k0)) missing.push(k0);
      if (!known.has(k1)) missing.push(k1);
      if (!known.has(k2)) missing.push(k2);
      // Since every operand and result is a positive integer (>= 1),
      // any 2 known values in A op B = C uniquely determine the 3rd.
      if (missing.length === 1) {
        known.add(missing[0]);
        progress = true;
      }
    }
  }

  return known.size === allNumberKeys.length;
}

function selectBlanks(
  grid: InternalGrid,
  spec: LayoutSpec,
  rng: () => number
): Set<string> {
  const allKeys = Array.from(grid.numbers.keys());
  const targetBlanks = Math.max(
    grid.equations.length,
    Math.round(allKeys.length * spec.blankRatio)
  );
  const blankSet = new Set<string>();

  // Count how many equations share each number cell
  const cellDegree = new Map<string, number>();
  for (const eq of grid.equations) {
    for (const k of eq.cellKeys) {
      cellDegree.set(k, (cellDegree.get(k) ?? 0) + 1);
    }
  }

  const canBlankKey = (candidate: string): boolean => {
    if (blankSet.has(candidate)) return false;
    blankSet.add(candidate);

    // Check max blanks per equation constraint
    let violatesCap = false;
    for (const eq of grid.equations) {
      let count = 0;
      for (const k of eq.cellKeys) {
        if (blankSet.has(k)) count += 1;
      }
      if (count > spec.maxBlanksPerEquation) {
        violatesCap = true;
        break;
      }
    }

    const ok = !violatesCap && isStepSolvable(allKeys, blankSet, grid.equations);
    if (!ok) {
      blankSet.delete(candidate);
    }
    return ok;
  };

  // Pass 1: Give every equation at least 1 blank so no equation is fully pre-filled
  const eqOrder = shuffleInPlace([...grid.equations], rng);
  for (const eq of eqOrder) {
    const alreadyHasBlank = eq.cellKeys.some((k) => blankSet.has(k));
    if (alreadyHasBlank) continue;
    const slotOrder = shuffleInPlace([...eq.cellKeys], rng);
    for (const k of slotOrder) {
      if (canBlankKey(k)) break;
    }
  }

  // Pass 2: Fill up to targetBlanks while maintaining guaranteed solvability
  const candidates = shuffleInPlace([...allKeys], rng);
  // On harder difficulties, favor blanking shared intersection cells for multi-step chains
  if (spec.maxBlanksPerEquation >= 3) {
    candidates.sort((a, b) => (cellDegree.get(b) ?? 1) - (cellDegree.get(a) ?? 1));
  }

  for (const k of candidates) {
    if (blankSet.size >= targetBlanks) break;
    canBlankKey(k);
  }

  return blankSet;
}

function scoreTripleNaturalness(
  triple: EquationTriple,
  maxNumber: number,
  difficulty: DifficultyLevel,
  rng: () => number
): number {
  let score = rng() * 10;

  // Prefer variety (avoid A == B too frequently)
  if (triple.a === triple.b) score -= 3;
  // Avoid trivial 1s in mul/div
  if ((triple.op === 'mul' || triple.op === 'div') && (triple.a === 1 || triple.b === 1 || triple.c === 1)) {
    score -= 12;
  }
  // On medium/hard, prefer moderately larger numbers within range
  if (difficulty !== 'easy' && maxNumber >= 20) {
    const avg = (triple.a + triple.b + triple.c) / 3;
    if (avg >= maxNumber * 0.25) score += 3;
  }
  return score;
}

function buildSingleCrosswordAttempt(
  operations: MathOperation[],
  difficulty: DifficultyLevel,
  maxNumber: MaxNumberOption,
  spec: LayoutSpec,
  rng: () => number
): InternalGrid {
  const grid: InternalGrid = {
    numbers: new Map(),
    symbols: new Map(),
    equations: [],
  };

  const opCounts = new Map<MathOperation, number>();
  for (const op of operations) {
    opCounts.set(op, 0);
  }

  const pickOrderedOps = (): MathOperation[] => {
    const shuffled = shuffleInPlace([...operations], rng);
    shuffled.sort((a, b) => (opCounts.get(a) ?? 0) - (opCounts.get(b) ?? 0));
    return shuffled;
  };

  // Seed equation #1 centered around (20, 20)
  const firstOrientation: 'h' | 'v' = rng() < 0.65 ? 'h' : 'v';
  const orderedInitialOps = pickOrderedOps();
  let initialTriple: EquationTriple | null = null;

  for (const allowOne of [false, true]) {
    for (const op of orderedInitialOps) {
      const candidates = findMatchingTriples(
        op,
        undefined,
        undefined,
        undefined,
        maxNumber,
        difficulty,
        allowOne
      );
      if (candidates.length > 0) {
        // Sample up to 24 random candidates and pick the most natural
        const sampleSize = Math.min(24, candidates.length);
        let best = candidates[Math.floor(rng() * candidates.length)];
        let bestScore = -Infinity;
        for (let s = 0; s < sampleSize; s += 1) {
          const cand = candidates[Math.floor(rng() * candidates.length)];
          const sc = scoreTripleNaturalness(cand, maxNumber, difficulty, rng);
          if (sc > bestScore) {
            bestScore = sc;
            best = cand;
          }
        }
        initialTriple = best;
        break;
      }
    }
    if (initialTriple) break;
  }

  if (!initialTriple) {
    initialTriple = { a: 2, b: 3, c: 5, op: 'add' };
  }

  placeEquation(grid, firstOrientation, 20, 20, initialTriple);
  opCounts.set(initialTriple.op, (opCounts.get(initialTriple.op) ?? 0) + 1);

  // Grow interlocking equations iteratively
  const maxIterations = spec.targetEquations * 16;
  for (let iter = 0; iter < maxIterations; iter += 1) {
    if (grid.equations.length >= spec.targetEquations) break;

    const anchorKeys = shuffleInPlace(Array.from(grid.numbers.keys()), rng);
    const orderedOps = pickOrderedOps();

    interface PlacementOption {
      orientation: 'h' | 'v';
      r: number;
      c: number;
      triple: EquationTriple;
      score: number;
    }

    const bestHolder: { value: PlacementOption | null } = { value: null };
    const anchorLimit = Math.min(anchorKeys.length, 10);

    for (let aIdx = 0; aIdx < anchorLimit; aIdx += 1) {
      const [ar, ac] = anchorKeys[aIdx].split(',').map(Number);

      for (const orientation of (['h', 'v'] as const)) {
        const dr = orientation === 'v' ? 1 : 0;
        const dc = orientation === 'h' ? 1 : 0;

        // Anchor can sit at slot 0 (A), slot 1 (B), or slot 2 (C)
        for (const slot of [0, 1, 2]) {
          const startR = ar - slot * 2 * dr;
          const startC = ac - slot * 2 * dc;

          if (!canPlaceEquationAt(grid, orientation, startR, startC, spec.maxRows, spec.maxCols)) {
            continue;
          }

          const k0 = cellKey(startR, startC);
          const k1 = cellKey(startR + 2 * dr, startC + 2 * dc);
          const k2 = cellKey(startR + 4 * dr, startC + 4 * dc);

          const fixedA = grid.numbers.get(k0);
          const fixedB = grid.numbers.get(k1);
          const fixedC = grid.numbers.get(k2);
          const overlapCount =
            (fixedA !== undefined ? 1 : 0) +
            (fixedB !== undefined ? 1 : 0) +
            (fixedC !== undefined ? 1 : 0);

          if (overlapCount === 0) continue;

          // Try balanced operations first
          for (const allowOne of [false, true]) {
            for (let opIdx = 0; opIdx < orderedOps.length; opIdx += 1) {
              const op = orderedOps[opIdx];
              const matches = findMatchingTriples(
                op,
                fixedA,
                fixedB,
                fixedC,
                maxNumber,
                difficulty,
                allowOne
              );
              if (matches.length === 0) continue;

              const sampleCount = Math.min(8, matches.length);
              for (let m = 0; m < sampleCount; m += 1) {
                const triple = matches[Math.floor(rng() * matches.length)];
                // Prefer under-used ops, occasional multi-intersections (loops), and balanced orientation
                const opBalanceBonus = (orderedOps.length - opIdx) * 8;
                const loopBonus = overlapCount >= 2 ? 9 : 0;
                const hCount = grid.equations.filter((e) => e.orientation === 'h').length;
                const vCount = grid.equations.length - hCount;
                const orientBonus =
                  (orientation === 'h' && hCount <= vCount) ||
                  (orientation === 'v' && vCount <= hCount)
                    ? 4
                    : 0;
                const trivialPenalty = allowOne ? -14 : 0;

                const totalScore =
                  opBalanceBonus +
                  loopBonus +
                  orientBonus +
                  trivialPenalty +
                  scoreTripleNaturalness(triple, maxNumber, difficulty, rng);

                if (!bestHolder.value || totalScore > bestHolder.value.score) {
                  bestHolder.value = {
                    orientation,
                    r: startR,
                    c: startC,
                    triple,
                    score: totalScore,
                  };
                }
              }
            }
            if (bestHolder.value && !allowOne) break;
          }
        }
      }
    }

    const chosen = bestHolder.value;
    if (!chosen) break;
    placeEquation(
      grid,
      chosen.orientation,
      chosen.r,
      chosen.c,
      chosen.triple
    );
    opCounts.set(
      chosen.triple.op,
      (opCounts.get(chosen.triple.op) ?? 0) + 1
    );
  }

  return grid;
}

function finalizeCrossword(
  grid: InternalGrid,
  spec: LayoutSpec,
  puzzleNumber: number,
  seedCode: string,
  rng: () => number
): GeneratedMathCrossword {
  const bounds = getBounds(grid);
  const offsetR = bounds.minR;
  const offsetC = bounds.minC;
  const rows = bounds.maxR - bounds.minR + 1;
  const cols = bounds.maxC - bounds.minC + 1;

  const blankSet = selectBlanks(grid, spec, rng);
  const cells: CrosswordCell[] = [];
  const blankValues: number[] = [];

  for (const [key, value] of grid.numbers.entries()) {
    const [r, c] = key.split(',').map(Number);
    const isBlank = blankSet.has(key);
    if (isBlank) {
      blankValues.push(value);
    }
    cells.push({
      kind: 'number',
      row: r - offsetR,
      col: c - offsetC,
      value,
      isBlank,
    });
  }

  for (const [key, sym] of grid.symbols.entries()) {
    const [r, c] = key.split(',').map(Number);
    if (sym.kind === 'operator') {
      cells.push({
        kind: 'operator',
        row: r - offsetR,
        col: c - offsetC,
        symbol: OPERATION_SYMBOLS[sym.op],
        operation: sym.op,
      });
    } else {
      cells.push({
        kind: 'equals',
        row: r - offsetR,
        col: c - offsetC,
      });
    }
  }

  // Sort cells top-to-bottom, left-to-right for deterministic SVG DOM order
  cells.sort((a, b) => (a.row !== b.row ? a.row - b.row : a.col - b.col));

  // Sort number bank ascending so students can scan & cross off numbers easily
  const numberBank = [...blankValues].sort((a, b) => a - b);

  const normalizedEquations = grid.equations.map((eq) => ({
    ...eq,
    row: eq.row - offsetR,
    col: eq.col - offsetC,
  }));

  return {
    puzzleNumber,
    seedCode,
    rows,
    cols,
    cells,
    equations: normalizedEquations,
    blankCount: blankValues.length,
    totalNumbers: grid.numbers.size,
    numberBank,
  };
}

function formatSeedCode(seed: number): string {
  const normalized = Math.abs(Math.floor(seed)) % 1679616;
  return normalized.toString(36).toUpperCase().padStart(4, '0');
}

export function generateMathCrosswordSet(
  options: CrosswordGenerationOptions
): GeneratedMathCrossword[] {
  const safeOps: MathOperation[] =
    options.operations.length > 0 ? options.operations : ['add', 'sub'];
  const spec = getLayoutSpec(options.puzzlesPerPage, options.difficulty);
  const puzzles: GeneratedMathCrossword[] = [];

  for (let i = 0; i < options.puzzlesPerPage; i += 1) {
    // Derive unique sub-seed per puzzle on the sheet
    const puzzleSeed = ((options.seed * 2654435761) ^ ((i + 1) * 1013904223)) >>> 0;
    const rng = createRng(puzzleSeed);

    // Run a few fast attempts and pick the richest interlocking grid
    let bestGrid: InternalGrid | null = null;
    let bestScore = -1;
    const attempts = options.puzzlesPerPage === 1 ? 5 : 4;

    for (let attempt = 0; attempt < attempts; attempt += 1) {
      const candidate = buildSingleCrosswordAttempt(
        safeOps,
        options.difficulty,
        options.maxNumber,
        spec,
        rng
      );
      const uniqueOps = new Set(candidate.equations.map((e) => e.operation)).size;
      const score = candidate.equations.length * 10 + uniqueOps * 6 + candidate.numbers.size;
      if (score > bestScore) {
        bestScore = score;
        bestGrid = candidate;
      }
      if (
        candidate.equations.length >= spec.targetEquations &&
        uniqueOps >= Math.min(safeOps.length, candidate.equations.length)
      ) {
        break;
      }
    }

    const finalGrid = bestGrid ?? buildSingleCrosswordAttempt(
      safeOps,
      options.difficulty,
      options.maxNumber,
      spec,
      rng
    );

    puzzles.push(
      finalizeCrossword(
        finalGrid,
        spec,
        i + 1,
        formatSeedCode(options.seed + i),
        rng
      )
    );
  }

  return puzzles;
}
