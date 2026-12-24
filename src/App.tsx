import React, { useEffect, useState } from 'react';
import {
  Menu, X, Search, Sun, Moon, Settings, History, Mic,
  Columns2, Calculator, Keyboard, PanelLeftClose, PanelLeftOpen,
} from 'lucide-react';
import { CALCULATOR_MODES, type CalcModeId } from './types';
import { CalcProvider, useCalc } from './context/CalcContext';
import { ModeIcon } from './components/ModeIcon';
import { DashboardView } from './components/DashboardView';
import { StandardCalculator } from './components/calculators/StandardCalculator';
import { ScientificCalculator } from './components/calculators/ScientificCalculator';
import { GraphingCalculator } from './components/calculators/GraphingCalculator';
import { ProgrammerCalculator } from './components/calculators/ProgrammerCalculator';
import { EquationSolver } from './components/calculators/EquationSolver';
import { MatrixCalculator } from './components/calculators/MatrixCalculator';
import { CalculusCalculator } from './components/calculators/CalculusCalculator';
import { StatisticsCalculator } from './components/calculators/StatisticsCalculator';
import { ProbabilityCalculator } from './components/calculators/ProbabilityCalculator';
import { ComplexCalculator } from './components/calculators/ComplexCalculator';
import { FractionCalculator } from './components/calculators/FractionCalculator';
import { GeometryCalculator } from './components/calculators/GeometryCalculator';
import { NumberTheoryCalculator } from './components/calculators/NumberTheoryCalculator';
import { UnitConverter } from './components/calculators/UnitConverter';
import { FinancialCalculator } from './components/calculators/FinancialCalculator';
import { DateTimeCalculator } from './components/calculators/DateTimeCalculator';
import { EngineeringCalculator } from './components/calculators/EngineeringCalculator';
import { HealthCalculator } from './components/calculators/HealthCalculator';
import { FormulaLibrary } from './components/features/FormulaLibrary';
import { NotebooksView } from './components/features/NotebooksView';
import { FloatingCalculator } from './components/features/FloatingCalculator';
import { VoiceModal } from './components/features/VoiceModal';
import {
  GlobalSearchModal,
  HistoryDrawer,
  SettingsModal,
  ShortcutsModal,
} from './components/features/WorkspaceModals';
import { OfflineIndicator, PWAInstallButton } from './components/features/PWAInstallControls';

function renderModeView(mode: CalcModeId): React.ReactNode {
  switch (mode) {
    case 'dashboard': return <DashboardView />;
    case 'standard': return <StandardCalculator />;
    case 'scientific': return <ScientificCalculator />;
    case 'graphing': return <GraphingCalculator />;
    case 'programmer': return <ProgrammerCalculator />;
    case 'solver': return <EquationSolver />;
    case 'matrix': return <MatrixCalculator />;
    case 'calculus': return <CalculusCalculator />;
    case 'statistics': return <StatisticsCalculator />;
    case 'probability': return <ProbabilityCalculator />;
    case 'complex': return <ComplexCalculator />;
    case 'fraction': return <FractionCalculator />;
    case 'geometry': return <GeometryCalculator />;
    case 'number-theory': return <NumberTheoryCalculator />;
    case 'converter': return <UnitConverter />;
    case 'financial': return <FinancialCalculator />;
    case 'datetime': return <DateTimeCalculator />;
    case 'engineering': return <EngineeringCalculator />;
    case 'health': return <HealthCalculator />;
    case 'formulas': return <FormulaLibrary />;
    case 'notebooks': return <NotebooksView />;
  }
}

const MODE_GROUPS: Array<'Core' | 'Advanced Math' | 'Science & Dev' | 'Everyday'> = [
  'Core',
  'Advanced Math',
  'Science & Dev',
  'Everyday',
];

const CalcShell: React.FC = () => {
  const {
    activeMode,
    setActiveMode,
    splitMode,
    setSplitMode,
    settings,
    updateSettings,
    floatingOpen,
    setFloatingOpen,
    setSearchOpen,
    setSettingsOpen,
    setShortcutsOpen,
    setVoiceOpen,
    setHistoryOpen,
  } = useCalc();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Global keyboard shortcuts (Ctrl+K, Alt+1..6, Esc)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (e.altKey) {
        const map: Record<string, CalcModeId> = {
          '1': 'standard',
          '2': 'scientific',
          '3': 'graphing',
          '4': 'programmer',
          '5': 'solver',
          '6': 'matrix',
        };
        if (map[e.key]) {
          e.preventDefault();
          setActiveMode(map[e.key]);
        }
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setSettingsOpen(false);
        setShortcutsOpen(false);
        setVoiceOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setActiveMode, setSearchOpen, setSettingsOpen, setShortcutsOpen, setVoiceOpen]);

  const activeTitle =
    activeMode === 'dashboard'
      ? 'Dashboard'
      : activeMode === 'formulas'
      ? 'Formula Library'
      : activeMode === 'notebooks'
      ? 'Notebooks'
      : CALCULATOR_MODES.find((m) => m.id === activeMode)?.label ?? 'CalcVerse';

  const isDark =
    settings.theme === 'dark' ||
    settings.theme === 'amoled' ||
    settings.theme === 'midnight';

  const toggleDark = () => {
    updateSettings({ theme: isDark ? 'light' : 'dark' });
  };

  const selectNav = (id: CalcModeId) => {
    setActiveMode(id);
    setMobileMenuOpen(false);
  };

  const sidebarContent = (compact: boolean) => (
    <div className="flex flex-col h-full">
      <div className="h-14 px-3 flex items-center justify-between border-b border-[var(--cv-border)] shrink-0">
        {!compact && (
          <button
            type="button"
            onClick={() => selectNav('dashboard')}
            className="font-display text-lg font-bold tracking-tight text-[var(--cv-text)] whitespace-nowrap"
          >
            CalcVerse
          </button>
        )}
        <button
          type="button"
          onClick={() => updateSettings({ sidebarCollapsed: !settings.sidebarCollapsed })}
          className="hidden lg:flex p-1.5 rounded-lg hover:bg-[var(--cv-surface-muted)] text-[var(--cv-text-subtle)]"
          title={compact ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {compact ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-[var(--cv-surface-muted)]"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-2 space-y-4">
        <div className="space-y-0.5">
          {[
            { id: 'dashboard' as CalcModeId, label: 'Dashboard' },
            { id: 'formulas' as CalcModeId, label: 'Formula Library' },
            { id: 'notebooks' as CalcModeId, label: 'Notebooks' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectNav(item.id)}
              title={compact ? item.label : undefined}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                activeMode === item.id
                  ? 'bg-[var(--cv-accent-soft)] text-[var(--cv-accent)]'
                  : 'text-[var(--cv-text-muted)] hover:bg-[var(--cv-surface-muted)] hover:text-[var(--cv-text)]'
              } ${compact ? 'justify-center' : ''}`}
            >
              <ModeIcon id={item.id} className="w-4 h-4 shrink-0" />
              {!compact && <span className="truncate">{item.label}</span>}
            </button>
          ))}
        </div>

        {MODE_GROUPS.map((group) => (
          <div key={group} className="space-y-0.5">
            {!compact && (
              <div className="px-2.5 pb-1 text-[11px] font-medium text-[var(--cv-text-subtle)]">
                {group}
              </div>
            )}
            {CALCULATOR_MODES.filter((m) => m.category === group).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => selectNav(m.id)}
                title={compact ? m.label : undefined}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                  activeMode === m.id
                    ? 'bg-[var(--cv-accent-soft)] text-[var(--cv-accent)]'
                    : 'text-[var(--cv-text-muted)] hover:bg-[var(--cv-surface-muted)] hover:text-[var(--cv-text)]'
                } ${compact ? 'justify-center' : ''}`}
              >
                <ModeIcon id={m.id} className="w-4 h-4 shrink-0" />
                {!compact && <span className="truncate">{m.shortLabel}</span>}
              </button>
            ))}
          </div>
        ))}
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--cv-bg)] text-[var(--cv-text)]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col border-r border-[var(--cv-border)] bg-[var(--cv-surface)] shrink-0 transition-[width] duration-150 ${
          settings.sidebarCollapsed ? 'w-16' : 'w-60'
        }`}
      >
        {sidebarContent(settings.sidebarCollapsed)}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex bg-black/40" onClick={() => setMobileMenuOpen(false)}>
          <aside className="w-64 h-full bg-[var(--cv-surface)] border-r border-[var(--cv-border)]" onClick={(e) => e.stopPropagation()}>
            {sidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-14 sticky top-0 z-30 bg-[var(--cv-surface)] border-b border-[var(--cv-border)] px-4 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded-lg hover:bg-[var(--cv-surface-muted)] shrink-0"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="font-display text-sm md:text-base font-semibold text-[var(--cv-text)] truncate">
              {activeTitle}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="cv-key px-2.5 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 whitespace-nowrap"
              title="Search calculators (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Search</span>
            </button>
            <PWAInstallButton />
            <button
              type="button"
              onClick={() => setSplitMode(splitMode ? null : activeMode === 'graphing' ? 'scientific' : 'graphing')}
              className={`hidden md:inline-flex p-2 rounded-lg border ${
                splitMode ? 'bg-[var(--cv-accent-soft)] text-[var(--cv-accent)] border-transparent' : 'cv-key'
              }`}
              title="Toggle split-screen mode"
              aria-label="Toggle split-screen mode"
            >
              <Columns2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setFloatingOpen(!floatingOpen)}
              className={`p-2 rounded-lg border ${
                floatingOpen ? 'bg-[var(--cv-accent-soft)] text-[var(--cv-accent)] border-transparent' : 'cv-key'
              }`}
              title="Toggle floating calculator"
              aria-label="Toggle floating calculator"
            >
              <Calculator className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setVoiceOpen(true)}
              className="cv-key p-2 rounded-lg"
              title="Voice calculator"
              aria-label="Voice calculator"
            >
              <Mic className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="cv-key p-2 rounded-lg"
              title="Calculation history"
              aria-label="Calculation history"
            >
              <History className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              className="hidden sm:inline-flex cv-key p-2 rounded-lg"
              title="Keyboard shortcuts"
              aria-label="Keyboard shortcuts"
            >
              <Keyboard className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleDark}
              className="cv-key p-2 rounded-lg"
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="cv-key p-2 rounded-lg"
              title="Settings"
              aria-label="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 p-4 md:p-6 overflow-x-hidden">
          {splitMode ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <div className="min-w-0">{renderModeView(activeMode)}</div>
              <div className="min-w-0 border-t xl:border-t-0 xl:border-l border-[var(--cv-border)] pt-6 xl:pt-0 xl:pl-6 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <select
                    value={splitMode}
                    onChange={(e) => setSplitMode(e.target.value as CalcModeId)}
                    className="cv-input rounded-lg px-2.5 py-1.5 font-medium"
                  >
                    {CALCULATOR_MODES.map((m) => (
                      <option key={m.id} value={m.id}>{m.label}</option>
                    ))}
                    <option value="formulas">Formula Library</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setSplitMode(null)}
                    className="text-[var(--cv-text-subtle)] hover:text-[var(--cv-text)]"
                  >
                    Close split view
                  </button>
                </div>
                {renderModeView(splitMode)}
              </div>
            </div>
          ) : (
            renderModeView(activeMode)
          )}
        </main>

        {/* Clean Footer */}
        <footer className="border-t border-[var(--cv-border)] px-6 py-4 text-xs text-[var(--cv-text-subtle)] flex flex-wrap items-center justify-between gap-2 no-print">
          <span>CalcVerse — One Calculator. Infinite Possibilities.</span>
          <span>All core calculations execute locally in your browser.</span>
        </footer>
      </div>

      {/* Overlays & Modals */}
      <FloatingCalculator />
      <VoiceModal />
      <GlobalSearchModal />
      <SettingsModal />
      <ShortcutsModal />
      <HistoryDrawer />
      <OfflineIndicator />
    </div>
  );
};

export default function App() {
  return (
    <CalcProvider>
      <CalcShell />
    </CalcProvider>
  );
}
