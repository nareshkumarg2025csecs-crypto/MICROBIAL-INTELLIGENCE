import React from 'react';
import { useLocation } from 'react-router-dom';
import SplitText from './reactbits/SplitText';
import AnimatedContent from './reactbits/AnimatedContent';
import { getFlatIconForPath } from './FlatIcons';

export default function PageHeader({ eyebrow, title, description, actions }) {
  const { pathname } = useLocation();
  const FlatIcon = getFlatIconForPath(pathname);

  return (
    <AnimatedContent immediate distance={14}>
      <div className="pitch-header-surface relative mb-6 overflow-hidden rounded-[12px] p-5 text-white sm:p-6">
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-start gap-4">
            <div className="hidden shrink-0 rounded-[12px] bg-white/10 p-1.5 ring-1 ring-white/20 transition-transform duration-300 hover:scale-105 sm:block">
              <FlatIcon size={46} />
            </div>
            <div className="min-w-0">
              {eyebrow && (
                <span className="font-mono-data mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  {eyebrow}
                </span>
              )}
              <SplitText
                text={title}
                as="h2"
                stagger={0.02}
                className="orca-headline text-2xl font-extrabold tracking-tight text-white sm:text-[32px]"
              />
              {description && (
                <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-white/75">
                  {description}
                </p>
              )}
            </div>
          </div>
          {actions && <div className="pitch-header-actions flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
        </div>
      </div>
    </AnimatedContent>
  );
}
