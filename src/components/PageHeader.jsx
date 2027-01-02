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
      <div className="pitch-header-surface relative mb-6 overflow-hidden rounded-2xl p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.38]"
          style={{
            backgroundImage: 'radial-gradient(rgba(15,41,66,0.12) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
            maskImage: 'linear-gradient(to left, black, transparent 62%)',
            WebkitMaskImage: 'linear-gradient(to left, black, transparent 62%)',
          }}
        />
        <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-start gap-4">
            <div className="hidden shrink-0 rounded-2xl bg-white p-1.5 shadow-md shadow-slate-900/5 ring-1 ring-slate-200/80 transition-transform duration-300 hover:scale-105 sm:block">
              <FlatIcon size={46} />
            </div>
            <div className="min-w-0">
              {eyebrow && (
                <span className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-teal-200/80 bg-teal-50/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.15em] text-teal-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                  {eyebrow}
                </span>
              )}
              <SplitText
                text={title}
                as="h2"
                stagger={0.025}
                className="font-display text-2xl font-extrabold tracking-tight text-[#0F2942] sm:text-[30px]"
              />
              {description && (
                <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600">
                  {description}
                </p>
              )}
            </div>
          </div>
          {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
        </div>
      </div>
    </AnimatedContent>
  );
}
