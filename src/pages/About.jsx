import React, { useState } from 'react';
import {
  Target,
  FlaskConical,
  Users,
  BookOpen,
  ExternalLink,
  Mail,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { submitContactMessage } from '../services/api';
import { TEAM_MEMBERS } from '../data/demoData';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import ImageAttribution from '../components/ImageAttribution';

const DATA_SOURCES = [
  {
    name: 'CARD — Comprehensive Antibiotic Resistance Database',
    description: 'Reference ontology and curated resistance gene metadata.',
    url: 'https://card.mcmaster.ca/',
  },
  {
    name: 'WHO Bacterial Priority Pathogens List & AWaRe',
    description: 'Global pathogen prioritization and antimicrobial stewardship classification.',
    url: 'https://www.who.int/initiatives/glass',
  },
  {
    name: 'NCBI Taxonomy Browser',
    description: 'Standardized taxonomic hierarchy for bacterial species profiles.',
    url: 'https://www.ncbi.nlm.nih.gov/taxonomy',
  },
  {
    name: 'CLSI & EUCAST Reference Standards',
    description: 'Frameworks referenced for naming AST interpretation standards.',
    url: 'https://www.eucast.org/clinical_breakpoints',
  },
];

export default function About() {
  const [form, setForm] = useState({ name: '', email: '', role: 'Researcher', message: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Please enter your name.';
    if (!form.email.trim()) {
      next.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.message.trim().length < 10) {
      next.message = 'Please enter a message of at least 10 characters.';
    }
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    setSubmitResult(null);

    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await submitContactMessage(form);
      setSubmitResult({ ok: true, message: res.message });
      setForm({ name: '', email: '', role: 'Researcher', message: '' });
    } catch (err) {
      setSubmitResult({ ok: false, message: err.message || 'Could not submit message.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Project Documentation"
        title="About MICROBIAL INTELLIGENCE"
        description="Multi-Laboratory Microbial & AMR Intelligence Platform — objectives, research significance, public reference sources, team roles, and contact form."
      />

      {/* Overview & Significance */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 text-[#0F2942]">
            <Target className="h-5 w-5 text-teal-600" />
            <h3 className="text-base font-bold">Project Overview &amp; Objectives</h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            MICROBIAL INTELLIGENCE brings structured antimicrobial susceptibility testing (AST)
            exploration and antimicrobial resistance (AMR) trend visualization into one consistent
            web interface for multi-laboratory biomedical research teams.
          </p>
          <ul className="mt-4 space-y-2 text-sm text-slate-700">
            {[
              'Standardize how microorganisms, antibiotics, and AST records are browsed.',
              'Support transparent laboratory-wise comparison workflows with sample counts.',
              'Provide credible links to CARD, WHO, NCBI, CLSI, and EUCAST documentation.',
              'Maintain strict separation between frontend UI, backend APIs, and analytics.',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 text-[#0F2942]">
            <FlaskConical className="h-5 w-5 text-teal-600" />
            <h3 className="text-base font-bold">Research Significance</h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Antimicrobial resistance is a global public health challenge requiring consistent data
            curation across diverse diagnostic centers. By keeping datasets, analytical logic, and
            visual presentation modular, research teams can validate susceptibility comparisons
            before sharing findings.
          </p>
          <div className="mt-4 rounded-lg border border-teal-200 bg-teal-50/70 p-4 text-xs leading-relaxed text-teal-950">
            <strong>Scientific Integrity:</strong> All microorganism records, genome metadata, and
            AST observations in the live modules are <strong>real public laboratory &amp; scientific
            datasets</strong> retrieved across international platforms and countries (BV-BRC, NCBI,
            EMBL-EBI, CARD v4.0.2, WHO GLASS, CDC, UniProt, GBIF, Europe PMC). Only the{' '}
            <strong>ML comparison/prediction model outputs</strong> (and legacy dashboard preview
            widgets) are synthetic/model-generated and are kept strictly separated from real lab
            results.
          </div>
        </section>
      </div>

      {/* Team Members */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center gap-2 text-[#0F2942]">
          <Users className="h-5 w-5 text-teal-600" />
          <h3 className="text-base font-bold">Team Responsibilities</h3>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {TEAM_MEMBERS.map((member) => (
            <div
              key={member.role}
              className={`rounded-xl border p-4 ${
                member.role === 'Member 2'
                  ? 'border-teal-300 bg-teal-50/40'
                  : 'border-slate-200 bg-[#F8FAFC]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-data text-xs font-semibold text-teal-700">
                  {member.role}
                </span>
                {member.role === 'Member 2' && <StatusBadge label="This Module" variant="teal" />}
              </div>
              <h4 className="mt-2 text-sm font-bold text-[#0F2942]">{member.title}</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                {member.responsibilities}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Data Sources & Contact Form */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="flex items-center gap-2 text-[#0F2942]">
            <BookOpen className="h-5 w-5 text-teal-600" />
            <h3 className="text-base font-bold">Reference Data Sources</h3>
          </div>
          <ul className="mt-4 space-y-3">
            {DATA_SOURCES.map((src) => (
              <li
                key={src.name}
                className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5"
              >
                <a
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2942] hover:text-teal-700"
                >
                  <span>{src.name}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                </a>
                <p className="mt-1 text-xs text-slate-500">{src.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="flex items-center gap-2 text-[#0F2942]">
            <Mail className="h-5 w-5 text-teal-600" />
            <h3 className="text-base font-bold">Contact &amp; Integration Inquiry</h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Validated form prepared for Member 1&apos;s optional contact endpoint. Currently operates
            locally in demonstration mode.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Dr. A. Researcher"
                  className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                    errors.name
                      ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-200'
                      : 'border-slate-200 bg-slate-50 focus:border-teal-500 focus:bg-white focus:ring-teal-500/20'
                  }`}
                />
                {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@institution.org"
                  className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                    errors.email
                      ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-200'
                      : 'border-slate-200 bg-slate-50 focus:border-teal-500 focus:bg-white focus:ring-teal-500/20'
                  }`}
                />
                {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-role"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Role
              </label>
              <select
                id="contact-role"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              >
                <option value="Researcher">Researcher</option>
                <option value="Laboratory Partner">Laboratory Partner</option>
                <option value="Backend Collaborator">Backend Collaborator (Member 1)</option>
                <option value="Analytics Collaborator">Analytics Collaborator (Member 3)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Share dataset questions, API integration details, or feedback…"
                className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${
                  errors.message
                    ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-200'
                    : 'border-slate-200 bg-slate-50 focus:border-teal-500 focus:bg-white focus:ring-teal-500/20'
                }`}
              />
              {errors.message && <p className="mt-1 text-xs text-rose-600">{errors.message}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F2942] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#163A5C] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin text-teal-300" />}
              <span>{submitting ? 'Validating…' : 'Submit Message'}</span>
            </button>

            {submitResult && (
              <div
                className={`flex items-start gap-2 rounded-lg border px-4 py-3 text-xs ${
                  submitResult.ok
                    ? 'border-teal-200 bg-teal-50 text-teal-900'
                    : 'border-rose-200 bg-rose-50 text-rose-900'
                }`}
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                <p>{submitResult.message}</p>
              </div>
            )}
          </form>
        </section>
      </div>

      <ImageAttribution />
    </div>
  );
}
