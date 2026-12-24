import React from 'react';
import {
  Calculator,
  FlaskConical,
  LineChart,
  Binary,
  Variable,
  Grid3x3,
  Sigma,
  BarChart3,
  Dices,
  Compass,
  Divide,
  Shapes,
  Hash,
  ArrowLeftRight,
  Landmark,
  CalendarClock,
  Cpu,
  HeartPulse,
  LayoutDashboard,
  BookOpen,
  NotebookPen,
} from 'lucide-react';
import type { CalcModeId } from '../types';

export const ModeIcon: React.FC<{ id: CalcModeId; className?: string }> = ({
  id,
  className = 'w-4 h-4',
}) => {
  switch (id) {
    case 'dashboard': return <LayoutDashboard className={className} />;
    case 'standard': return <Calculator className={className} />;
    case 'scientific': return <FlaskConical className={className} />;
    case 'graphing': return <LineChart className={className} />;
    case 'programmer': return <Binary className={className} />;
    case 'solver': return <Variable className={className} />;
    case 'matrix': return <Grid3x3 className={className} />;
    case 'calculus': return <Sigma className={className} />;
    case 'statistics': return <BarChart3 className={className} />;
    case 'probability': return <Dices className={className} />;
    case 'complex': return <Compass className={className} />;
    case 'fraction': return <Divide className={className} />;
    case 'geometry': return <Shapes className={className} />;
    case 'number-theory': return <Hash className={className} />;
    case 'converter': return <ArrowLeftRight className={className} />;
    case 'financial': return <Landmark className={className} />;
    case 'datetime': return <CalendarClock className={className} />;
    case 'engineering': return <Cpu className={className} />;
    case 'health': return <HeartPulse className={className} />;
    case 'formulas': return <BookOpen className={className} />;
    case 'notebooks': return <NotebookPen className={className} />;
  }
};
