import React, { useState } from 'react';
import {
  ExternalLink,
  Mail,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Send,
} from 'lucide-react';
import { submitContactMessage } from '../services/api';
import PageHeader from '../components/PageHeader';
import ImageAttribution from '../components/ImageAttribution';
import {
  FlatIconTarget,
  FlatIconMicrobes,
  FlatIconPublication,
  FlatIconReports,
  FlatIconShield,
} from '../components/FlatIcons';

const DATA_SOURCES = [
  {
    name: 'BV-BRC (Bacterial & Viral Bioinformatics Resource Center)',
    description: 'Laboratory Method phenotypic AST isolates, strain metadata & genomes.',
    url: 'https://www.bv-brc.org/',
  },
  {
    name: 'CARD v4.0.2 — Comprehensive Antibiotic Resistance Database',
    description: 'Reference ontology and curated resistance gene families (CC BY 4.0).',
    url: 'https://card.mcmaster.ca/',
  },
  {
    name: 'WHO GLASS / Global Health Observatory & AWaRe',
    description: 'Global pathogen prioritization and country-level surveillance benchmarks.',
    url: 'https://www.who.int/initiatives/glass',
  },
  {
    name: 'NCBI Taxonomy & Datasets v2 · UniProt · GBIF · ICTV',
    description: 'Multi-kingdom taxonomy hierarchies, viral species lists, and identifiers.',
    url: 'https://www.ncbi.nlm.nih.gov/taxonomy',
  },
  {
    name: 'CLSI & EUCAST Reference Standards',
    description: 'Clinical breakpoint frameworks referenced for AST interpretation labels.',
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
        eyebrow="Platform Documentation"
        title="About MICROBIAL INTELLIGENCE"
        description="Unified Multi-Kingdom Microorganism & AMR Research Platform — architecture principles, scientific provenance guarantees, connected reference sources, and research inquiries."
      />

      {/* Overview & Significance */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="pitch-chart-card rounded-2xl border border-slate-200/90 bg-white p-6">
          <div className="flex items-center gap-3 text-[#0F2942]">
            <FlatIconTarget size={34} />
            <h3 className="font-display text-base font-bold">Project Overview &amp; Objectives</h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            MICROBIAL INTELLIGENCE unifies global microorganism taxonomy, strain-isolated genome
            metadata, and laboratory antimicrobial susceptibility testing (AST) into one traceable,
            auditable research workbench.
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
            {[
              'Standardize multi-kingdom microorganisms across Bacteria, Fungi, Viruses, Archaea, Parasites, Yeasts, and Protozoa.',
              'Preserve missing biological attributes strictly as NULL without fabrication.',
              'Keep isolate-level lab AST, CARD resistance ontology, WHO GLASS surveillance, and exploratory ML strictly separated.',
              'Maintain immutable raw staging records and full source provenance.',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="pitch-chart-card rounded-2xl border border-slate-200/90 bg-white p-6">
          <div className="flex items-center gap-3 text-[#0F2942]">
            <FlatIconMicrobes size={34} />
            <h3 className="font-display text-base font-bold">Research Significance &amp; Provenance</h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Antimicrobial resistance surveillance spans incompatible formats across dozens of
            public repositories. Modular validation, strain isolation, and license-aware export
            controls allow microbiologists to inspect provenance before drawing comparisons.
          </p>
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-teal-200 bg-teal-50/75 p-4 text-xs leading-relaxed text-teal-950">
            <FlatIconShield size={30} />
            <div>
              <strong>Scientific Integrity:</strong> All microorganism records, genome metadata, and
              AST observations across the platform are <strong>real public laboratory &amp;
              scientific datasets</strong> (BV-BRC, NCBI, EMBL-EBI, CARD v4.0.2, WHO GLASS, CDC,
              UniProt, GBIF, ICTV MSL41, AMR for R, Europe PMC). Only the{' '}
              <strong>exploratory ML benchmark/prediction model outputs</strong> are synthetic and
              non-clinical, and are strictly isolated from laboratory data.
            </div>
          </div>
        </section>
      </div>

      {/* Data Sources & Contact Form */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="pitch-chart-card rounded-2xl border border-slate-200/90 bg-white p-6 lg:col-span-5">
          <div className="flex items-center gap-3 text-[#0F2942]">
            <FlatIconPublication size={34} />
            <h3 className="font-display text-base font-bold">Connected Reference Sources</h3>
          </div>
          <ul className="mt-4 space-y-2.5">
            {DATA_SOURCES.map((src) => (
              <li
                key={src.name}
                className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 transition-colors hover:border-teal-200 hover:bg-teal-50/30"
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

        <section className="pitch-chart-card rounded-2xl border border-slate-200/90 bg-white p-6 lg:col-span-7">
          <div className="flex items-center gap-3 text-[#0F2942]">
            <FlatIconReports size={34} />
            <div>
              <h3 className="font-display text-base font-bold">Research &amp; Integration Inquiry</h3>
              <p className="text-xs text-slate-500">
                Validated inquiry form &mdash; submissions are validated locally in the browser (no external email relay configured).
              </p>
            </div>
          </div>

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
                  placeholder="Dr. A. Sharma"
                  className="pitch-select w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2 text-sm text-slate-800"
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
                  placeholder="researcher@institute.org"
                  className="pitch-select w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2 text-sm text-slate-800"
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
                className="pitch-select w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2 text-sm text-slate-800"
              >
                <option value="Researcher">Microbiology Researcher</option>
                <option value="Lab Lead">Laboratory Data Manager</option>
                <option value="Bioinformatician">Bioinformatics / Data Engineer</option>
                <option value="Evaluator">Academic Evaluator / Reviewer</option>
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
                placeholder="Describe dataset onboarding questions, institutional collaborations, or feedback…"
                className="pitch-select w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2 text-sm text-slate-800"
              />
              {errors.message && <p className="mt-1 text-xs text-rose-600">{errors.message}</p>}
            </div>

            {submitResult && (
              <div
                className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${
                  submitResult.ok
                    ? 'border-teal-200 bg-teal-50 text-teal-900'
                    : 'border-rose-200 bg-rose-50 text-rose-900'
                }`}
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{submitResult.message}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-full bg-[#0F2942] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#163A5C] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending…
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 text-teal-300" />
                  <span>Submit Inquiry</span>
                </>
              )}
            </button>
          </form>
        </section>
      </div>

      {/* Media Licensing & Scientific Credits */}
      <div className="pitch-chart-card rounded-2xl border border-slate-200/90 bg-white p-5">
        <div className="mb-3 flex items-center gap-2.5 text-[#0F2942]">
          <ShieldCheck className="h-4 w-4 text-teal-600" />
          <h3 className="font-display text-sm font-bold">Open-License Media &amp; Dataset Attributions</h3>
        </div>
        <ImageAttribution />
      </div>
    </div>
  );
}
