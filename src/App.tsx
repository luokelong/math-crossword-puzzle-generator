import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Lock, Shuffle } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import {
  MathCrosswordCanvas,
  THEME_OPTIONS,
} from './components/MathCrosswordCanvas';
import type {
  DifficultyLevel,
  HostContext,
  HostTier,
  MathOperation,
  MaxNumberOption,
  PaperSize,
  PuzzlesPerPage,
  ThemeId,
  ToastNotice,
} from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';
import { generateMathCrosswordSet } from './utils/mathCrosswordEngine';

interface MathCrosswordFormState extends Record<string, unknown> {
  title: string;
  subtitle: string;
  operations: MathOperation[];
  difficulty: DifficultyLevel;
  maxNumber: MaxNumberOption;
  puzzlesPerPage: PuzzlesPerPage;
  showStudentHeader: boolean;
  showNumberBank: boolean;
  includeAnswerKey: boolean;
  seed: number;
  paperSize: PaperSize;
  themeId: ThemeId;
}

const TOOL_SLUG = 'math-crossword-puzzle-generator';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);

const DEFAULT_FORM_STATE: MathCrosswordFormState = {
  title: 'Math Crossword Challenge',
  subtitle: 'Fill in the missing numbers to complete every across and down equation',
  operations: ['add', 'sub'],
  difficulty: 'medium',
  maxNumber: 20,
  puzzlesPerPage: 1,
  showStudentHeader: true,
  showNumberBank: true,
  includeAnswerKey: true,
  seed: 4219,
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));
const VALID_OPERATIONS: MathOperation[] = ['add', 'sub', 'mul', 'div'];
const VALID_DIFFICULTIES = new Set<DifficultyLevel>(['easy', 'medium', 'hard']);
const VALID_MAX_NUMBERS = new Set<MaxNumberOption>([10, 20, 50, 100]);
const VALID_PUZZLES_PER_PAGE = new Set<PuzzlesPerPage>([1, 2, 4]);

const OPERATION_OPTIONS: { id: MathOperation; symbol: string; label: string }[] = [
  { id: 'add', symbol: '+', label: 'Add' },
  { id: 'sub', symbol: '−', label: 'Sub' },
  { id: 'mul', symbol: '×', label: 'Mul' },
  { id: 'div', symbol: '÷', label: 'Div' },
];

const DIFFICULTY_OPTIONS: { id: DifficultyLevel; label: string }[] = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
];

const MAX_NUMBER_OPTIONS: MaxNumberOption[] = [10, 20, 50, 100];

const LAYOUT_OPTIONS: { value: PuzzlesPerPage; label: string }[] = [
  { value: 1, label: '1 Large' },
  { value: 2, label: '2 Medium' },
  { value: 4, label: '4 Compact' },
];

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: MathCrosswordFormState
): MathCrosswordFormState {
  const title =
    typeof raw.title === 'string' ? raw.title.slice(0, 80) : defaults.title;
  const subtitle =
    typeof raw.subtitle === 'string' ? raw.subtitle.slice(0, 110) : defaults.subtitle;

  const rawOpsArray = Array.isArray(raw.operations) ? raw.operations : [];
  const rawOps = VALID_OPERATIONS.filter((op) => rawOpsArray.includes(op));
  const operations: MathOperation[] =
    rawOps.length > 0 ? rawOps : [...defaults.operations];

  const difficulty: DifficultyLevel =
    typeof raw.difficulty === 'string' &&
    VALID_DIFFICULTIES.has(raw.difficulty as DifficultyLevel)
      ? (raw.difficulty as DifficultyLevel)
      : defaults.difficulty;

  const maxNumber: MaxNumberOption =
    typeof raw.maxNumber === 'number' &&
    VALID_MAX_NUMBERS.has(raw.maxNumber as MaxNumberOption)
      ? (raw.maxNumber as MaxNumberOption)
      : defaults.maxNumber;

  const puzzlesPerPage: PuzzlesPerPage =
    typeof raw.puzzlesPerPage === 'number' &&
    VALID_PUZZLES_PER_PAGE.has(raw.puzzlesPerPage as PuzzlesPerPage)
      ? (raw.puzzlesPerPage as PuzzlesPerPage)
      : defaults.puzzlesPerPage;

  const showStudentHeader =
    typeof raw.showStudentHeader === 'boolean'
      ? raw.showStudentHeader
      : defaults.showStudentHeader;

  const showNumberBank =
    typeof raw.showNumberBank === 'boolean'
      ? raw.showNumberBank
      : defaults.showNumberBank;

  const includeAnswerKey =
    typeof raw.includeAnswerKey === 'boolean'
      ? raw.includeAnswerKey
      : defaults.includeAnswerKey;

  const seed =
    typeof raw.seed === 'number' && Number.isFinite(raw.seed) && raw.seed >= 1
      ? Math.floor(raw.seed) % 999999
      : defaults.seed;

  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;

  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    title,
    subtitle,
    operations,
    difficulty,
    maxNumber,
    puzzlesPerPage,
    showStudentHeader,
    showNumberBank,
    includeAnswerKey,
    seed,
    paperSize,
    themeId,
  };
}

function toSafeFilename(rawTitle: string): string {
  const slug = rawTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || TOOL_SLUG}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const {
    title,
    subtitle,
    operations,
    difficulty,
    maxNumber,
    puzzlesPerPage,
    showStudentHeader,
    showNumberBank,
    includeAnswerKey,
    seed,
    paperSize,
    themeId,
  } = formState;

  const pageCount = includeAnswerKey ? 2 : 1;

  const updateFormField = useCallback(
    <K extends keyof MathCrosswordFormState>(
      field: K,
      value: MathCrosswordFormState[K]
    ) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const puzzles = useMemo(
    () =>
      generateMathCrosswordSet({
        operations,
        difficulty,
        maxNumber,
        puzzlesPerPage,
        seed,
      }),
    [operations, difficulty, maxNumber, puzzlesPerPage, seed]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  // Keep ref array trimmed cleanly when pageCount toggles between 1 and 2
  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleToggleOperation = useCallback(
    (op: MathOperation) => {
      setFormState((prev) => {
        const exists = prev.operations.includes(op);
        if (exists) {
          if (prev.operations.length <= 1) {
            return prev;
          }
          return {
            ...prev,
            operations: prev.operations.filter((item) => item !== op),
          };
        }
        const nextOps = VALID_OPERATIONS.filter(
          (item) => item === op || prev.operations.includes(item)
        );
        return {
          ...prev,
          operations: nextOps,
        };
      });
    },
    [setFormState]
  );

  const handleShufflePuzzle = useCallback(() => {
    setFormState((prev) => {
      const jump = Math.floor(Math.random() * 8999) + 137;
      const nextSeed = ((prev.seed + jump) % 999983) + 1;
      return { ...prev, seed: nextSeed };
    });
  }, [setFormState]);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Workspace reset',
      detail: 'Restored default math crossword settings, US Letter paper, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(title);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    // Wait two frames so the loading spinner and disabled button paint before synchronous
    // SVG serialization or window.print() runs.
    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        // Native bridges may synchronously invoke __PRINTREADY_EXPORT_COMPLETE__ during exportSvgStream.
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const totalEquations = puzzles.reduce((sum, item) => sum + item.equations.length, 0);
  const totalBlanks = puzzles.reduce((sum, item) => sum + item.blankCount, 0);

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector (top bar across desktop & mobile) */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Worksheet Details */}
      <section aria-labelledby="section-details" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-details" className="text-xs font-semibold text-slate-900">
            1. Worksheet Details
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="sheet-title" className="text-xs font-medium text-slate-700">
              Sheet Title
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {title.length}/80
            </span>
          </div>
          <input
            id="sheet-title"
            type="text"
            value={title}
            maxLength={80}
            onChange={(e) => updateFormField('title', e.target.value)}
            placeholder="Math Crossword Challenge"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="sheet-subtitle" className="text-xs font-medium text-slate-700">
              Instructions / Subtitle
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {subtitle.length}/110
            </span>
          </div>
          <input
            id="sheet-subtitle"
            type="text"
            value={subtitle}
            maxLength={110}
            onChange={(e) => updateFormField('subtitle', e.target.value)}
            placeholder="Fill in the missing numbers to complete every across and down equation"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>

        <label className="flex items-center justify-between gap-3 pt-0.5 cursor-pointer select-none">
          <span className="text-xs font-medium text-slate-700">
            Student Name, Date &amp; Score Line
          </span>
          <input
            type="checkbox"
            checked={showStudentHeader}
            onChange={(e) => updateFormField('showStudentHeader', e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer"
          />
        </label>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Puzzle Builder */}
      <section aria-labelledby="section-puzzle" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-puzzle" className="text-xs font-semibold text-slate-900">
            2. Puzzle Builder
          </h2>
          <span className="text-[11px] text-slate-500 font-tabular whitespace-nowrap">
            {totalEquations} equations · {totalBlanks} blanks
          </span>
        </div>

        {/* Operations Multi-Select */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">Operations</span>
            <span className="text-[11px] text-slate-400">Select one or more</span>
          </div>
          <div
            role="group"
            aria-label="Arithmetic operations"
            className="grid grid-cols-4 gap-1.5"
          >
            {OPERATION_OPTIONS.map((op) => {
              const isSelected = operations.includes(op.id);
              const isOnlySelected = isSelected && operations.length === 1;
              return (
                <button
                  key={op.id}
                  type="button"
                  aria-pressed={isSelected}
                  disabled={isOnlySelected}
                  title={
                    isOnlySelected
                      ? 'At least one operation must remain active'
                      : `Toggle ${op.label}`
                  }
                  onClick={() => handleToggleOperation(op.id)}
                  className={`min-h-[38px] px-2 py-1.5 rounded-xl border text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50/80 text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-100/70'
                  } ${isOnlySelected ? 'cursor-default opacity-95' : 'cursor-pointer'}`}
                >
                  <span className="text-sm leading-none" aria-hidden="true">
                    {op.symbol}
                  </span>
                  <span>{op.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Difficulty */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Difficulty</span>
          <div
            role="group"
            aria-label="Puzzle difficulty"
            className="grid grid-cols-3 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {DIFFICULTY_OPTIONS.map((item) => {
              const active = difficulty === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateFormField('difficulty', item.id)}
                  className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Number Range */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Number Range</span>
          <div
            role="group"
            aria-label="Maximum number range"
            className="grid grid-cols-4 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {MAX_NUMBER_OPTIONS.map((num) => {
              const active = maxNumber === num;
              return (
                <button
                  key={num}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateFormField('maxNumber', num)}
                  className={`min-h-[32px] px-2 py-1 rounded-lg text-xs font-medium font-tabular whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  1–{num}
                </button>
              );
            })}
          </div>
        </div>

        {/* Puzzles per Page */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">
            Puzzles per Page
          </span>
          <div
            role="group"
            aria-label="Puzzles per page layout"
            className="grid grid-cols-3 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {LAYOUT_OPTIONS.map((item) => {
              const active = puzzlesPerPage === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateFormField('puzzlesPerPage', item.value)}
                  className={`min-h-[32px] px-2 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Worksheet Toggles */}
        <div className="space-y-2.5 pt-0.5">
          <label className="flex items-center justify-between gap-3 cursor-pointer select-none">
            <div>
              <span className="text-xs font-medium text-slate-700 block">
                Show Number Bank
              </span>
              <span className="text-[11px] text-slate-400 block">
                Lists missing numbers below each puzzle to cross off
              </span>
            </div>
            <input
              type="checkbox"
              checked={showNumberBank}
              onChange={(e) => updateFormField('showNumberBank', e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer shrink-0"
            />
          </label>

          <label className="flex items-center justify-between gap-3 cursor-pointer select-none">
            <div>
              <span className="text-xs font-medium text-slate-700 block">
                Include Answer Key Page
              </span>
              <span className="text-[11px] text-slate-400 block">
                Appends a matching Page 2 solution sheet
              </span>
            </div>
            <input
              type="checkbox"
              checked={includeAnswerKey}
              onChange={(e) => updateFormField('includeAnswerKey', e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer shrink-0"
            />
          </label>
        </div>

        {/* Generate New Puzzle Action */}
        <button
          type="button"
          onClick={handleShufflePuzzle}
          className="w-full min-h-[40px] px-3.5 py-2 rounded-xl bg-white text-slate-900 border border-slate-300 hover:border-slate-900 hover:bg-slate-50 active:bg-slate-100 text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
        >
          <Shuffle className="w-3.5 h-3.5 text-slate-700 shrink-0" aria-hidden="true" />
          <span>Generate New Puzzle</span>
          <span className="text-slate-400 font-mono font-tabular font-normal">
            · #{puzzles[0]?.seedCode ?? '0000'}
          </span>
        </button>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            3. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Classroom Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 20–28 lb (75–105 gsm) copy paper
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Select &ldquo;Actual Size&rdquo; in your PDF viewer so every writing tile stays
          proportionate and roomy for pencils or dry-erase sleeves.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Print Only Page 1 for Students
          </strong>
          When the Answer Key is enabled, print Page 1 in bulk for the class and keep a single copy
          of Page 2 for fast grading.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Verified Solvable Equations
          </strong>
          Every generated crossword uses exact whole-number arithmetic and is checked for
          step-by-step logical solvability with zero guessing.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Math Crossword Puzzle Generator"
      toolSubtitle="Customize operations, difficulty, layouts, answer key & themes"
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <MathCrosswordCanvas
          title={title}
          subtitle={subtitle}
          operations={operations}
          difficulty={difficulty}
          maxNumber={maxNumber}
          puzzlesPerPage={puzzlesPerPage}
          showStudentHeader={showStudentHeader}
          showNumberBank={showNumberBank}
          includeAnswerKey={includeAnswerKey}
          puzzles={puzzles}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
