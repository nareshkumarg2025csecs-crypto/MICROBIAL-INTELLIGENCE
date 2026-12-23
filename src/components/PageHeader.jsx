import React from 'react';
import SplitText from './reactbits/SplitText';
import AnimatedContent from './reactbits/AnimatedContent';

export default function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <AnimatedContent immediate distance={12}>
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200/70 pb-5 sm:flex-row sm:items-end">
        <div className="min-w-0">
          {eyebrow && (
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-700">
              {eyebrow}
            </p>
          )}
          <SplitText
            text={title}
            as="h2"
            stagger={0.03}
            className="text-2xl font-bold tracking-tight text-[#0F2942] sm:text-[28px]"
          />
          {description && (
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
    </AnimatedContent>
  );
}
