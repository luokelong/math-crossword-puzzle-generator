import React from 'react';
import type {
  DifficultyLevel,
  HostTier,
  MathOperation,
  MaxNumberOption,
  PaperConfig,
  PuzzlesPerPage,
  ThemeId,
  ThemeOption,
} from '../types/print';
import type { GeneratedMathCrossword } from '../utils/mathCrosswordEngine';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp black & white monochrome for low-ink printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#111111]', 'bg-[#E5E7EB]'],
  },
  {
    id: 'classroom-warmth',
    name: 'Classroom Warmth',
    description: 'Warm ivory paper with terracotta & honey-gold accents',
    isPro: true,
    swatchClasses: ['bg-[#FCF9F2]', 'bg-[#C2410C]', 'bg-[#FEF3C7]'],
  },
  {
    id: 'blueprint-grid',
    name: 'Blueprint Grid',
    description: 'Architectural navy drafting style with crisp ice-blue tiles',
    isPro: true,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1E3A5F]', 'bg-[#DBEAFE]'],
  },
  {
    id: 'botanical-sage',
    name: 'Botanical Sage',
    description: 'Calm forest green typography with soft sage accents',
    isPro: true,
    swatchClasses: ['bg-[#FAFBF9]', 'bg-[#1B4332]', 'bg-[#D8E8DF]'],
  },
];

interface ThemeVectorPalette {
  pageFill: string;
  titleFill: string;
  subtitleFill: string;
  mutedFill: string;
  accentFill: string;
  dividerStroke: string;
  givenFill: string;
  givenStroke: string;
  givenText: string;
  blankFill: string;
  blankStroke: string;
  answerFill: string;
  answerStroke: string;
  answerText: string;
  answerKeyGivenFill: string;
  answerKeyGivenStroke: string;
  answerKeyGivenText: string;
  operatorBadgeFill: string | null;
  operatorText: string;
  equalsText: string;
  bankTileFill: string;
  bankTileStroke: string;
  bankTileText: string;
  cornerTicksStroke: string | null;
  headerBandFill: string | null;
  headerBandTitle: string | null;
  headerBandSubtitle: string | null;
  titleFont: string;
  bodyFont: string;
  numberFont: string;
  metaFont: string;
}

const THEME_PALETTES: Record<ThemeId, ThemeVectorPalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    titleFill: '#111111',
    subtitleFill: '#4B5563',
    mutedFill: '#6B7280',
    accentFill: '#111111',
    dividerStroke: '#D1D5DB',
    givenFill: '#F3F4F6',
    givenStroke: '#374151',
    givenText: '#111111',
    blankFill: '#FFFFFF',
    blankStroke: '#111111',
    answerFill: '#E5E7EB',
    answerStroke: '#111111',
    answerText: '#111111',
    answerKeyGivenFill: '#FFFFFF',
    answerKeyGivenStroke: '#9CA3AF',
    answerKeyGivenText: '#6B7280',
    operatorBadgeFill: null,
    operatorText: '#111111',
    equalsText: '#374151',
    bankTileFill: '#FFFFFF',
    bankTileStroke: '#6B7280',
    bankTileText: '#111111',
    cornerTicksStroke: null,
    headerBandFill: null,
    headerBandTitle: null,
    headerBandSubtitle: null,
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    numberFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
  },
  'classroom-warmth': {
    pageFill: '#FCF9F2',
    titleFill: '#451A03',
    subtitleFill: '#78350F',
    mutedFill: '#92400E',
    accentFill: '#C2410C',
    dividerStroke: '#E7D8C5',
    givenFill: '#FEF3C7',
    givenStroke: '#B45309',
    givenText: '#451A03',
    blankFill: '#FFFFFF',
    blankStroke: '#9A3412',
    answerFill: '#FED7AA',
    answerStroke: '#C2410C',
    answerText: '#7C2D12',
    answerKeyGivenFill: '#FFFBEB',
    answerKeyGivenStroke: '#D9B89C',
    answerKeyGivenText: '#92400E',
    operatorBadgeFill: '#FFEDD5',
    operatorText: '#9A3412',
    equalsText: '#78350F',
    bankTileFill: '#FFFFFF',
    bankTileStroke: '#D97706',
    bankTileText: '#451A03',
    cornerTicksStroke: null,
    headerBandFill: '#C2410C',
    headerBandTitle: '#FFFBF5',
    headerBandSubtitle: '#FFEDD5',
    titleFont: '"Times", Georgia, serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    numberFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
  },
  'blueprint-grid': {
    pageFill: '#FFFFFF',
    titleFill: '#1E3A5F',
    subtitleFill: '#476582',
    mutedFill: '#64748B',
    accentFill: '#1D4ED8',
    dividerStroke: '#CBD5E1',
    givenFill: '#EBF2FA',
    givenStroke: '#3B6998',
    givenText: '#1E3A5F',
    blankFill: '#FFFFFF',
    blankStroke: '#1E3A5F',
    answerFill: '#DBEAFE',
    answerStroke: '#1D4ED8',
    answerText: '#1E3A8A',
    answerKeyGivenFill: '#F8FAFC',
    answerKeyGivenStroke: '#94A3B8',
    answerKeyGivenText: '#64748B',
    operatorBadgeFill: '#F1F5F9',
    operatorText: '#1D4ED8',
    equalsText: '#334155',
    bankTileFill: '#F8FAFC',
    bankTileStroke: '#3B6998',
    bankTileText: '#1E3A5F',
    cornerTicksStroke: '#3B6998',
    headerBandFill: null,
    headerBandTitle: null,
    headerBandSubtitle: null,
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    numberFont: '"Courier", monospace',
    metaFont: '"Courier", monospace',
  },
  'botanical-sage': {
    pageFill: '#FAFBF9',
    titleFill: '#1B4332',
    subtitleFill: '#406856',
    mutedFill: '#5C7C6D',
    accentFill: '#2D6A4F',
    dividerStroke: '#D4E2DA',
    givenFill: '#E8F0EC',
    givenStroke: '#4A7C66',
    givenText: '#1B4332',
    blankFill: '#FFFFFF',
    blankStroke: '#1B4332',
    answerFill: '#D1E7DD',
    answerStroke: '#1B4332',
    answerText: '#133325',
    answerKeyGivenFill: '#F4F8F5',
    answerKeyGivenStroke: '#A3BFB0',
    answerKeyGivenText: '#5C7C6D',
    operatorBadgeFill: '#EDF5F0',
    operatorText: '#2D6A4F',
    equalsText: '#406856',
    bankTileFill: '#FFFFFF',
    bankTileStroke: '#52796F',
    bankTileText: '#1B4332',
    cornerTicksStroke: null,
    headerBandFill: null,
    headerBandTitle: null,
    headerBandSubtitle: null,
    titleFont: '"Times", Georgia, serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    numberFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
  },
};

// Strictly Latin-1 / WinAnsi-safe labels for standard PDF Type 1 fonts in header/footer text
const PDF_SAFE_OP_LABELS: Record<MathOperation, string> = {
  add: '+',
  sub: '-',
  mul: '\u00D7',
  div: '\u00F7',
};

/**
 * Normalizes non-Latin-1 punctuation (Unicode minus, en/em dashes, ellipsis, curly quotes)
 * into WinAnsi-safe characters so standard PDF fonts never emit garbled glyphs on export.
 */
function toPdfSafeText(text: string): string {
  return text
    .replace(/[\u2212\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"');
}

function clampText(text: string, maxChars: number): string {
  const cleaned = toPdfSafeText(text.trim());
  if (cleaned.length <= maxChars) {
    return cleaned;
  }
  return `${cleaned.slice(0, Math.max(1, maxChars - 3)).trimEnd()}...`;
}

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/**
 * Computes an alphabetic baseline Y offset that centers digits consistently
 * in browsers and PDF vector export without relying on dominant-baseline: central.
 */
function centeredTextY(centerY: number, fontSize: number): number {
  return Number((centerY + fontSize * 0.355).toFixed(2));
}

/**
 * Renders +, -, x, /, and = as pure geometric SVG primitives so operator cells
 * are optically centered and 100% immune to PDF font encoding differences.
 */
function renderVectorMathSymbol(
  symbolType: MathOperation | 'equals',
  cx: number,
  cy: number,
  tileSize: number,
  color: string
) {
  const arm = Number((tileSize * 0.185).toFixed(2));
  const diag = Number((tileSize * 0.14).toFixed(2));
  const strokeWidth = Math.max(1.35, Math.min(2.3, Number((tileSize * 0.068).toFixed(2))));

  if (symbolType === 'add') {
    return (
      <g stroke={color} strokeWidth={strokeWidth} strokeLinecap="round">
        <line x1={cx - arm} y1={cy} x2={cx + arm} y2={cy} />
        <line x1={cx} y1={cy - arm} x2={cx} y2={cy + arm} />
      </g>
    );
  }

  if (symbolType === 'sub') {
    return (
      <line
        x1={cx - arm}
        y1={cy}
        x2={cx + arm}
        y2={cy}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    );
  }

  if (symbolType === 'mul') {
    return (
      <g stroke={color} strokeWidth={strokeWidth} strokeLinecap="round">
        <line x1={cx - diag} y1={cy - diag} x2={cx + diag} y2={cy + diag} />
        <line x1={cx + diag} y1={cy - diag} x2={cx - diag} y2={cy + diag} />
      </g>
    );
  }

  if (symbolType === 'div') {
    const dotOffset = Number((tileSize * 0.145).toFixed(2));
    const dotRadius = Math.max(1.1, Math.min(1.9, Number((strokeWidth * 0.72).toFixed(2))));
    return (
      <g>
        <line
          x1={cx - arm}
          y1={cy}
          x2={cx + arm}
          y2={cy}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy - dotOffset} r={dotRadius} fill={color} />
        <circle cx={cx} cy={cy + dotOffset} r={dotRadius} fill={color} />
      </g>
    );
  }

  // equals (=)
  const eqOffset = Math.max(2.1, Number((tileSize * 0.082).toFixed(2)));
  return (
    <g stroke={color} strokeWidth={strokeWidth} strokeLinecap="round">
      <line x1={cx - arm} y1={cy - eqOffset} x2={cx + arm} y2={cy - eqOffset} />
      <line x1={cx - arm} y1={cy + eqOffset} x2={cx + arm} y2={cy + eqOffset} />
    </g>
  );
}

export interface MathCrosswordCanvasProps {
  title: string;
  subtitle: string;
  operations: MathOperation[];
  difficulty: DifficultyLevel;
  maxNumber: MaxNumberOption;
  puzzlesPerPage: PuzzlesPerPage;
  showStudentHeader: boolean;
  showNumberBank: boolean;
  includeAnswerKey: boolean;
  puzzles: GeneratedMathCrossword[];
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

interface BoxRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function renderCrosswordGrid(
  puzzle: GeneratedMathCrossword,
  box: BoxRect,
  palette: ThemeVectorPalette,
  isAnswerKey: boolean,
  puzzlesPerPage: PuzzlesPerPage
) {
  const maxTileSize = puzzlesPerPage === 1 ? 40 : puzzlesPerPage === 2 ? 32 : 28;
  const rawTileSize = Math.min(box.w / puzzle.cols, box.h / puzzle.rows);
  const tileSize = Math.max(15, Math.min(maxTileSize, Math.floor(rawTileSize * 10) / 10));

  const gridW = tileSize * puzzle.cols;
  const gridH = tileSize * puzzle.rows;
  const originX = box.x + (box.w - gridW) / 2;
  const originY = box.y + (box.h - gridH) / 2;

  const pad = Math.max(1.2, tileSize * 0.06);
  const boxSize = tileSize - pad * 2;
  const cornerRadius = Math.max(2, Math.min(5, boxSize * 0.14));

  return (
    <g>
      {puzzle.cells.map((cell) => {
        const cx = originX + (cell.col + 0.5) * tileSize;
        const cy = originY + (cell.row + 0.5) * tileSize;
        const rx = originX + cell.col * tileSize + pad;
        const ry = originY + cell.row * tileSize + pad;
        const cellKey = `${puzzle.puzzleNumber}-${cell.row}-${cell.col}`;

        if (cell.kind === 'number') {
          const digits = String(cell.value).length;
          const baseFontSize =
            digits >= 3
              ? boxSize * 0.4
              : digits === 2
                ? boxSize * 0.48
                : boxSize * 0.54;
          const fontSize = Math.max(8, Math.min(18, Number(baseFontSize.toFixed(1))));

          if (cell.isBlank && !isAnswerKey) {
            return (
              <g key={cellKey}>
                <rect
                  x={rx}
                  y={ry}
                  width={boxSize}
                  height={boxSize}
                  rx={cornerRadius}
                  ry={cornerRadius}
                  fill={palette.blankFill}
                  stroke={palette.blankStroke}
                  strokeWidth={puzzlesPerPage === 4 ? 1.15 : 1.35}
                />
              </g>
            );
          }

          if (cell.isBlank && isAnswerKey) {
            return (
              <g key={cellKey}>
                <rect
                  x={rx}
                  y={ry}
                  width={boxSize}
                  height={boxSize}
                  rx={cornerRadius}
                  ry={cornerRadius}
                  fill={palette.answerFill}
                  stroke={palette.answerStroke}
                  strokeWidth={puzzlesPerPage === 4 ? 1.15 : 1.35}
                />
                <text
                  x={cx}
                  y={centeredTextY(cy, fontSize)}
                  fill={palette.answerText}
                  fontFamily={palette.numberFont}
                  fontSize={fontSize}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {String(cell.value)}
                </text>
              </g>
            );
          }

          // Given (pre-filled) number cell
          const fill = isAnswerKey ? palette.answerKeyGivenFill : palette.givenFill;
          const stroke = isAnswerKey ? palette.answerKeyGivenStroke : palette.givenStroke;
          const textFill = isAnswerKey ? palette.answerKeyGivenText : palette.givenText;

          return (
            <g key={cellKey}>
              <rect
                x={rx}
                y={ry}
                width={boxSize}
                height={boxSize}
                rx={cornerRadius}
                ry={cornerRadius}
                fill={fill}
                stroke={stroke}
                strokeWidth={puzzlesPerPage === 4 ? 0.85 : 1}
              />
              <text
                x={cx}
                y={centeredTextY(cy, fontSize)}
                fill={textFill}
                fontFamily={palette.numberFont}
                fontSize={fontSize}
                fontWeight={isAnswerKey ? 400 : 700}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {String(cell.value)}
              </text>
            </g>
          );
        }

        if (cell.kind === 'operator') {
          const badgeR = Math.max(6.5, Math.min(13, Number((tileSize * 0.34).toFixed(1))));

          return (
            <g key={cellKey}>
              {palette.operatorBadgeFill ? (
                <circle
                  cx={cx}
                  cy={cy}
                  r={badgeR}
                  fill={palette.operatorBadgeFill}
                />
              ) : null}
              {renderVectorMathSymbol(cell.operation, cx, cy, tileSize, palette.operatorText)}
            </g>
          );
        }

        // Equals sign cell
        return (
          <g key={cellKey}>
            {renderVectorMathSymbol('equals', cx, cy, tileSize, palette.equalsText)}
          </g>
        );
      })}
    </g>
  );
}

function renderNumberBankTiles(
  numbers: number[],
  box: BoxRect,
  palette: ThemeVectorPalette,
  compact: boolean
) {
  if (numbers.length === 0) return null;

  if (compact) {
    // Compact typographic number bank for 4-up quadrants
    const textValue = numbers.join('  ·  ');
    const maxLineChars = 38;
    const lines: string[] = [];

    if (textValue.length <= maxLineChars) {
      lines.push(textValue);
    } else {
      const mid = Math.ceil(numbers.length / 2);
      lines.push(numbers.slice(0, mid).join('  ·  '));
      lines.push(numbers.slice(mid).join('  ·  '));
    }

    return (
      <g>
        <text
          x={box.x + box.w / 2}
          y={box.y + 9}
          fill={palette.mutedFill}
          fontFamily={palette.bodyFont}
          fontSize={7.2}
          fontWeight={700}
          letterSpacing={0.5}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          NUMBER BANK
        </text>
        {lines.map((line, idx) => (
          <text
            key={idx}
            x={box.x + box.w / 2}
            y={box.y + 20 + idx * 11}
            fill={palette.bankTileText}
            fontFamily={palette.numberFont}
            fontSize={8.5}
            fontWeight={700}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {line}
          </text>
        ))}
      </g>
    );
  }

  // Tile chips for 1-up and 2-up sheets (clean bordered square tiles to cross off)
  const tileW = 24;
  const tileH = 19;
  const gapX = 5;
  const gapY = 5;
  const maxPerRow = Math.max(1, Math.floor((box.w + gapX) / (tileW + gapX)));
  const rows: number[][] = [];
  for (let i = 0; i < numbers.length; i += maxPerRow) {
    rows.push(numbers.slice(i, i + maxPerRow));
  }

  const labelY = box.y + 9;
  const startTilesY = box.y + 15;

  return (
    <g>
      <text
        x={box.x + box.w / 2}
        y={labelY}
        fill={palette.mutedFill}
        fontFamily={palette.bodyFont}
        fontSize={7.8}
        fontWeight={700}
        letterSpacing={0.7}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        NUMBER BANK (CROSS OFF AS YOU SOLVE)
      </text>
      {rows.map((rowNums, rIdx) => {
        const rowW = rowNums.length * tileW + (rowNums.length - 1) * gapX;
        const startX = box.x + (box.w - rowW) / 2;
        const y = startTilesY + rIdx * (tileH + gapY);

        return (
          <g key={rIdx}>
            {rowNums.map((num, cIdx) => {
              const x = startX + cIdx * (tileW + gapX);
              const digits = String(num).length;
              const fontSize = digits >= 3 ? 8.5 : 9.5;
              return (
                <g key={`${rIdx}-${cIdx}`}>
                  <rect
                    x={x}
                    y={y}
                    width={tileW}
                    height={tileH}
                    rx={3}
                    ry={3}
                    fill={palette.bankTileFill}
                    stroke={palette.bankTileStroke}
                    strokeWidth={0.8}
                  />
                  <text
                    x={x + tileW / 2}
                    y={centeredTextY(y + tileH / 2, fontSize)}
                    fill={palette.bankTileText}
                    fontFamily={palette.numberFont}
                    fontSize={fontSize}
                    fontWeight={700}
                    textAnchor="middle"
                    dominantBaseline="alphabetic"
                  >
                    {String(num)}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
}

export function MathCrosswordCanvas({
  title,
  subtitle,
  operations,
  difficulty,
  maxNumber,
  puzzlesPerPage,
  showStudentHeader,
  showNumberBank,
  includeAnswerKey,
  puzzles,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: MathCrosswordCanvasProps) {
  const palette = THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const centerX = widthPt / 2;

  const displayTitle = clampText(title || 'Math Crossword Challenge', 46);
  const displaySubtitle = clampText(
    subtitle || 'Fill in the missing numbers to complete every across and down equation',
    76
  );

  const opsLabel = operations.map((op) => PDF_SAFE_OP_LABELS[op]).join(' ');
  const totalBlanks = puzzles.reduce((acc, p) => acc + p.blankCount, 0);
  const sheetMetaLeft = `${capitalize(difficulty)} · ${opsLabel} · 1-${maxNumber} · #${puzzles[0]?.seedCode ?? '0000'}`;

  const pages: { isAnswerKey: boolean; pageNumber: number }[] = includeAnswerKey
    ? [
        { isAnswerKey: false, pageNumber: 1 },
        { isAnswerKey: true, pageNumber: 2 },
      ]
    : [{ isAnswerKey: false, pageNumber: 1 }];

  const totalPages = pages.length;
  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  return (
    <>
      {pages.map((page, pageIndex) => {
        const isAnswerKey = page.isAnswerKey;
        const hasBand = Boolean(palette.headerBandFill);

        // Compute clean vertical flow zones inside 36pt safe margins
        const headerHeight = hasBand ? 66 : 54;
        const headerBottomY = innerY + headerHeight;

        const showNameRow = showStudentHeader && !isAnswerKey;
        const studentRowHeight = showNameRow ? 28 : 0;
        const contentTopY = headerBottomY + studentRowHeight + 12;

        const footerY = innerY + innerH - 6;
        const footerDividerY = footerY - 14;
        const contentBottomY = footerDividerY - 10;
        const contentH = contentBottomY - contentTopY;

        return (
          <div
            key={`${paper.id}-${page.pageNumber}-${isAnswerKey ? 'key' : 'sheet'}`}
            className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
          >
            <svg
              ref={(el) => onRegisterSvg(pageIndex, el)}
              xmlns="http://www.w3.org/2000/svg"
              width={widthPt}
              height={heightPt}
              viewBox={`0 0 ${widthPt} ${heightPt}`}
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-auto block"
              role="img"
              aria-label={`${displayTitle}${isAnswerKey ? ' - Answer Key' : ''} - Page ${page.pageNumber} of ${totalPages}`}
            >
              {/* Full-bleed flat sheet background */}
              <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

              {/* Blueprint architectural corner ticks (minimalist framing without heavy outer box) */}
              {palette.cornerTicksStroke ? (
                <g stroke={palette.cornerTicksStroke} strokeWidth={1.1} fill="none">
                  {/* Top-left */}
                  <polyline points={`${innerX},${innerY + 12} ${innerX},${innerY} ${innerX + 12},${innerY}`} />
                  {/* Top-right */}
                  <polyline points={`${innerX + innerW - 12},${innerY} ${innerX + innerW},${innerY} ${innerX + innerW},${innerY + 12}`} />
                  {/* Bottom-left */}
                  <polyline points={`${innerX},${innerY + innerH - 12} ${innerX},${innerY + innerH} ${innerX + 12},${innerY + innerH}`} />
                  {/* Bottom-right */}
                  <polyline points={`${innerX + innerW - 12},${innerY + innerH} ${innerX + innerW},${innerY + innerH} ${innerX + innerW},${innerY + innerH - 12}`} />
                </g>
              ) : null}

              {/* Page Header */}
              {hasBand && palette.headerBandFill ? (
                <g>
                  <rect
                    x={innerX}
                    y={innerY}
                    width={innerW}
                    height={headerHeight}
                    rx={6}
                    ry={6}
                    fill={palette.headerBandFill}
                  />
                  <text
                    x={innerX + 18}
                    y={innerY + 29}
                    fill={palette.headerBandTitle ?? '#FFFFFF'}
                    fontFamily={palette.titleFont}
                    fontSize={20}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    {isAnswerKey ? `${displayTitle} - Answer Key` : displayTitle}
                  </text>
                  <text
                    x={innerX + 18}
                    y={innerY + 49}
                    fill={palette.headerBandSubtitle ?? '#FFFFFF'}
                    fontFamily={palette.bodyFont}
                    fontSize={10}
                    fontWeight={400}
                    dominantBaseline="alphabetic"
                  >
                    {isAnswerKey
                      ? 'Highlighted tiles show the solved missing numbers for each equation'
                      : displaySubtitle}
                  </text>
                </g>
              ) : (
                <g>
                  <text
                    x={innerX}
                    y={innerY + 24}
                    fill={palette.titleFill}
                    fontFamily={palette.titleFont}
                    fontSize={21}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    {displayTitle}
                  </text>

                  {isAnswerKey ? (
                    <text
                      x={innerX + innerW}
                      y={innerY + 22}
                      fill={palette.accentFill}
                      fontFamily={palette.bodyFont}
                      fontSize={10.5}
                      fontWeight={700}
                      letterSpacing={1}
                      textAnchor="end"
                      dominantBaseline="alphabetic"
                    >
                      ANSWER KEY
                    </text>
                  ) : (
                    <text
                      x={innerX + innerW}
                      y={innerY + 22}
                      fill={palette.mutedFill}
                      fontFamily={palette.metaFont}
                      fontSize={9}
                      fontWeight={700}
                      textAnchor="end"
                      dominantBaseline="alphabetic"
                    >
                      {`${capitalize(difficulty)} · ${opsLabel}`}
                    </text>
                  )}

                  <text
                    x={innerX}
                    y={innerY + 42}
                    fill={palette.subtitleFill}
                    fontFamily={palette.bodyFont}
                    fontSize={10}
                    fontWeight={400}
                    dominantBaseline="alphabetic"
                  >
                    {isAnswerKey
                      ? 'Shaded tiles indicate the solved missing numbers for quick grading'
                      : displaySubtitle}
                  </text>

                  <line
                    x1={innerX}
                    y1={headerBottomY}
                    x2={innerX + innerW}
                    y2={headerBottomY}
                    stroke={palette.dividerStroke}
                    strokeWidth={themeId === 'blueprint-grid' ? 1.2 : 0.9}
                  />
                </g>
              )}

              {/* Optional Student Name / Date / Score Row (Worksheet Page Only) */}
              {showNameRow ? (
                <g>
                  <text
                    x={innerX}
                    y={headerBottomY + 20}
                    fill={palette.mutedFill}
                    fontFamily={palette.bodyFont}
                    fontSize={9.5}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    Name:
                  </text>
                  <line
                    x1={innerX + 34}
                    y1={headerBottomY + 21}
                    x2={innerX + innerW * 0.54}
                    y2={headerBottomY + 21}
                    stroke={palette.dividerStroke}
                    strokeWidth={0.9}
                  />

                  <text
                    x={innerX + innerW * 0.57}
                    y={headerBottomY + 20}
                    fill={palette.mutedFill}
                    fontFamily={palette.bodyFont}
                    fontSize={9.5}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    Date:
                  </text>
                  <line
                    x1={innerX + innerW * 0.57 + 29}
                    y1={headerBottomY + 21}
                    x2={innerX + innerW * 0.8}
                    y2={headerBottomY + 21}
                    stroke={palette.dividerStroke}
                    strokeWidth={0.9}
                  />

                  <text
                    x={innerX + innerW * 0.83}
                    y={headerBottomY + 20}
                    fill={palette.mutedFill}
                    fontFamily={palette.bodyFont}
                    fontSize={9.5}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    Score:
                  </text>
                  <line
                    x1={innerX + innerW * 0.83 + 34}
                    y1={headerBottomY + 21}
                    x2={innerX + innerW - 22}
                    y2={headerBottomY + 21}
                    stroke={palette.dividerStroke}
                    strokeWidth={0.9}
                  />
                  <text
                    x={innerX + innerW}
                    y={headerBottomY + 20}
                    fill={palette.mutedFill}
                    fontFamily={palette.metaFont}
                    fontSize={9}
                    textAnchor="end"
                    dominantBaseline="alphabetic"
                  >
                    {`/${totalBlanks}`}
                  </text>
                </g>
              ) : null}

              {/* Puzzle Content Stage */}
              {puzzlesPerPage === 1 && puzzles[0] ? (
                (() => {
                  const puzzle = puzzles[0];
                  const showBankHere = showNumberBank && !isAnswerKey;
                  const bankRows = Math.max(1, Math.ceil(puzzle.numberBank.length / 17));
                  const bankHeight = showBankHere ? 20 + bankRows * 24 : 0;
                  const gridBox: BoxRect = {
                    x: innerX + 6,
                    y: contentTopY + 4,
                    w: innerW - 12,
                    h: contentH - bankHeight - (showBankHere ? 14 : 8),
                  };

                  return (
                    <g>
                      {renderCrosswordGrid(puzzle, gridBox, palette, isAnswerKey, 1)}
                      {showBankHere ? (
                        <g>
                          <line
                            x1={innerX + 24}
                            y1={contentBottomY - bankHeight - 4}
                            x2={innerX + innerW - 24}
                            y2={contentBottomY - bankHeight - 4}
                            stroke={palette.dividerStroke}
                            strokeWidth={0.7}
                          />
                          {renderNumberBankTiles(
                            puzzle.numberBank,
                            {
                              x: innerX + 8,
                              y: contentBottomY - bankHeight + 2,
                              w: innerW - 16,
                              h: bankHeight,
                            },
                            palette,
                            false
                          )}
                        </g>
                      ) : null}
                    </g>
                  );
                })()
              ) : puzzlesPerPage === 2 ? (
                (() => {
                  const slotGap = 20;
                  const slotH = (contentH - slotGap) / 2;
                  const showBankHere = showNumberBank && !isAnswerKey;

                  return (
                    <g>
                      {puzzles.slice(0, 2).map((puzzle, idx) => {
                        const slotY = contentTopY + idx * (slotH + slotGap);
                        const labelH = 16;
                        const bankRows = Math.max(1, Math.ceil(puzzle.numberBank.length / 17));
                        const bankH = showBankHere ? 18 + bankRows * 22 : 0;
                        const gridBox: BoxRect = {
                          x: innerX + 6,
                          y: slotY + labelH + 2,
                          w: innerW - 12,
                          h: Math.max(80, slotH - labelH - bankH - 6),
                        };

                        return (
                          <g key={puzzle.puzzleNumber}>
                            {idx === 1 ? (
                              <line
                                x1={innerX}
                                y1={slotY - slotGap / 2}
                                x2={innerX + innerW}
                                y2={slotY - slotGap / 2}
                                stroke={palette.dividerStroke}
                                strokeWidth={0.75}
                                strokeDasharray="4 4"
                              />
                            ) : null}
                            <text
                              x={innerX}
                              y={slotY + 11}
                              fill={palette.titleFill}
                              fontFamily={palette.bodyFont}
                              fontSize={10}
                              fontWeight={700}
                              dominantBaseline="alphabetic"
                            >
                              {`Puzzle ${idx + 1}`}
                            </text>
                            <text
                              x={innerX + innerW}
                              y={slotY + 11}
                              fill={palette.mutedFill}
                              fontFamily={palette.metaFont}
                              fontSize={8}
                              textAnchor="end"
                              dominantBaseline="alphabetic"
                            >
                              {`${puzzle.equations.length} equations · ${puzzle.blankCount} blanks`}
                            </text>

                            {renderCrosswordGrid(puzzle, gridBox, palette, isAnswerKey, 2)}

                            {showBankHere
                              ? renderNumberBankTiles(
                                  puzzle.numberBank,
                                  {
                                    x: innerX + 8,
                                    y: slotY + slotH - bankH,
                                    w: innerW - 16,
                                    h: bankH,
                                  },
                                  palette,
                                  false
                                )
                              : null}
                          </g>
                        );
                      })}
                    </g>
                  );
                })()
              ) : (
                // 4 Compact Puzzles (2 x 2)
                (() => {
                  const colGap = 24;
                  const rowGap = 22;
                  const cellW = (innerW - colGap) / 2;
                  const cellH = (contentH - rowGap) / 2;
                  const showBankHere = showNumberBank && !isAnswerKey;
                  const midX = innerX + cellW + colGap / 2;
                  const midY = contentTopY + cellH + rowGap / 2;

                  return (
                    <g>
                      {/* Clean cross hairline separating the 4 quadrants */}
                      <line
                        x1={midX}
                        y1={contentTopY + 4}
                        x2={midX}
                        y2={contentBottomY - 4}
                        stroke={palette.dividerStroke}
                        strokeWidth={0.75}
                        strokeDasharray="3 4"
                      />
                      <line
                        x1={innerX}
                        y1={midY}
                        x2={innerX + innerW}
                        y2={midY}
                        stroke={palette.dividerStroke}
                        strokeWidth={0.75}
                        strokeDasharray="3 4"
                      />

                      {puzzles.slice(0, 4).map((puzzle, idx) => {
                        const qRow = Math.floor(idx / 2);
                        const qCol = idx % 2;
                        const qX = innerX + qCol * (cellW + colGap);
                        const qY = contentTopY + qRow * (cellH + rowGap);
                        const labelH = 16;
                        const bankH = showBankHere ? 34 : 0;
                        const gridBox: BoxRect = {
                          x: qX + 2,
                          y: qY + labelH + 2,
                          w: cellW - 4,
                          h: Math.max(80, cellH - labelH - bankH - 6),
                        };

                        return (
                          <g key={puzzle.puzzleNumber}>
                            <text
                              x={qX}
                              y={qY + 11}
                              fill={palette.titleFill}
                              fontFamily={palette.bodyFont}
                              fontSize={9.5}
                              fontWeight={700}
                              dominantBaseline="alphabetic"
                            >
                              {`Puzzle ${idx + 1}`}
                            </text>
                            <text
                              x={qX + cellW}
                              y={qY + 11}
                              fill={palette.mutedFill}
                              fontFamily={palette.metaFont}
                              fontSize={7.8}
                              textAnchor="end"
                              dominantBaseline="alphabetic"
                            >
                              {`${puzzle.blankCount} blanks`}
                            </text>

                            {renderCrosswordGrid(puzzle, gridBox, palette, isAnswerKey, 4)}

                            {showBankHere
                              ? renderNumberBankTiles(
                                  puzzle.numberBank,
                                  {
                                    x: qX,
                                    y: qY + cellH - bankH + 2,
                                    w: cellW,
                                    h: bankH,
                                  },
                                  palette,
                                  true
                                )
                              : null}
                          </g>
                        );
                      })}
                    </g>
                  );
                })()
              )}

              {/* Subtle Footer Hairline */}
              <line
                x1={innerX}
                y1={footerDividerY}
                x2={innerX + innerW}
                y2={footerDividerY}
                stroke={palette.dividerStroke}
                strokeWidth={0.6}
              />

              {/* Footer Left Metadata */}
              <text
                x={innerX}
                y={footerY}
                fill={palette.mutedFill}
                fontFamily={palette.metaFont}
                fontSize={7.8}
                dominantBaseline="alphabetic"
              >
                {sheetMetaLeft}
              </text>

              {/* Conditional Centered Free Watermark (NEVER on Pro themes or Pro tier) */}
              {showFreeWatermark ? (
                <text
                  x={centerX}
                  y={footerY}
                  fill="#999999"
                  fontFamily={palette.bodyFont}
                  fontSize={8}
                  fontWeight={400}
                  letterSpacing={0.4}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  PrintReadyTool.com
                </text>
              ) : null}

              {/* Footer Right Page Counter */}
              <text
                x={innerX + innerW}
                y={footerY}
                fill={palette.titleFill}
                fontFamily={palette.metaFont}
                fontSize={7.8}
                fontWeight={700}
                textAnchor="end"
                dominantBaseline="alphabetic"
              >
                {`Page ${page.pageNumber} of ${totalPages}`}
              </text>
            </svg>
          </div>
        );
      })}
    </>
  );
}
