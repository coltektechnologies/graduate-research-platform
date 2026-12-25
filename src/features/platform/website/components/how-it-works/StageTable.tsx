import { motion } from 'motion/react';
import { cn } from '@/shared/utils/cn';
import type { SectionIntroContent, StageGroup } from '@/features/platform/website/types';
import { RevealSection } from '../common/RevealSection';
import { SectionIntro } from '../common/SectionIntro';
import { TONE_CHIP } from '../common/tones';
import { fadeUp } from '../motion/presets';

export interface StageTableProps {
  intro: SectionIntroContent;
  columns: { stage: string; happens: string; owner: string; status: string };
  externalNote: string;
  groups: StageGroup[];
}

/** Wide screens: number, stage, what happens, owner, status. Phones: number, then the rest stacked. */
const ROW = 'grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 gap-y-2 md:grid-cols-[3rem_minmax(0,1.1fr)_minmax(0,1.8fr)_minmax(0,1.15fr)_minmax(0,0.9fr)] md:gap-x-5';
const STACK = 'col-start-2 md:col-start-auto';

/** Every stage of a case, grouped into phases, with who owns the next action at each. */
export function StageTable({ intro, columns, externalNote, groups }: StageTableProps) {
  // Number the stages straight through all the phases.
  const starts = groups.map((_, index) => groups.slice(0, index).reduce((total, phase) => total + phase.stages.length, 0));
  return (
    <RevealSection className="flex flex-col gap-9">
      <SectionIntro {...intro} />
      <motion.div variants={fadeUp} className="overflow-hidden rounded-lg border border-border bg-surface shadow-xs">
        <div className={cn(ROW, 'hidden bg-surface-muted/60 px-7 py-3.5 type-label text-fg-muted md:grid')}>
          <span />
          <span>{columns.stage}</span>
          <span>{columns.happens}</span>
          <span>{columns.owner}</span>
          <span>{columns.status}</span>
        </div>
        {groups.map((phase, phaseIndex) => (
          <div key={phase.name}>
            <div className="flex items-center justify-between gap-3 border-t border-border bg-hero-panel px-5 py-3 sm:px-7">
              <span className="type-label text-fg">{phase.name}</span>
              <span className="type-caption text-fg-muted">{phase.range}</span>
            </div>
            {phase.stages.map((stage, stageIndex) => {
              const number = (starts[phaseIndex] ?? 0) + stageIndex + 1;
              return (
                <div
                  key={stage.title}
                  className={cn(ROW, 'items-center border-t border-border/60 px-5 py-5 sm:px-7', stage.external && 'bg-warning-soft/40')}
                >
                  <span
                    className={cn(
                      'inline-flex size-9 items-center justify-center rounded-full border-[1.5px] type-label',
                      stage.external ? 'border-warning text-warning' : 'border-border-strong text-fg',
                    )}
                  >
                    {number}
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="type-card-heading text-fg">{stage.title}</span>
                    {stage.external && <span className="type-caption font-semibold text-warning">{externalNote}</span>}
                  </span>
                  <span className={cn(STACK, 'type-body text-fg-muted')}>{stage.text}</span>
                  <span className={STACK}>
                    <span className={cn('inline-flex items-center gap-2 rounded-pill px-3 py-1 type-caption font-semibold', TONE_CHIP[stage.ownerTone])}>
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                      {stage.owner}
                    </span>
                  </span>
                  <span className={cn(STACK, 'type-body text-fg')}>{stage.status}</span>
                </div>
              );
            })}
          </div>
        ))}
      </motion.div>
    </RevealSection>
  );
}
