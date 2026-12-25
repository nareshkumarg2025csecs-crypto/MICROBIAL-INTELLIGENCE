import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ExternalLink,
  Loader2,
  AlertTriangle,
  Info,
  Layers,
  Microscope,
  GitBranch,
  Dna,
  ShieldAlert,
  BookOpen,
  FileSearch,
} from 'lucide-react';
import { fetchExplorerOrganismDetail } from '../services/dataCenterApi';
import { getOrganismVisual } from '../utils/organismMedia';
import { getOrganismIcon } from '../components/ScientificIcons';
import StatusBadge from '../components/StatusBadge';
import TaxonomyTree from '../components/TaxonomyTree';
import AnimatedContent from '../components/reactbits/AnimatedContent';

const TABS = [
  { id: 'overview', label: 'Overview', icon: Info },
  { id: 'taxonomy', label: 'Taxonomy', icon: Layers },
  { id: 'characteristics', label: 'Characteristics', icon: Microscope },
  { id: 'strains', label: 'Strains', icon: GitBranch },
  { id: 'genomes', label: 'Genomes', icon: Dna },
  { id: 'amr', label: 'Antimicrobial Resistance', icon: ShieldAlert },
  { id: 'references', label: 'Scientific References', icon: BookOpen },
  { id: 'provenance', label: 'Data Provenance', icon: FileSearch },
];

export default function GlobalOrganismDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchExplorerOrganismDetail(id)
      .then((res) => { if (active) { setData(res); setError(''); } })
      .catch((err) => { if (active) setError(err.response?.data?.detail || err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin text-teal-600" /> Loading organism record…
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
        <div className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-5 w-5 text-amber-600" />
          <div>
            <p className="font-bold">Organism record unavailable</p>
            <p className="mt-1">{error}</p>
            <Link to="/explorer" className="mt-3 inline-flex items-center gap-1 font-semibold underline">
              <ArrowLeft className="h-4 w-4" /> Back to Global Explorer
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { organism: org, synonyms, external_ids, strains, characteristics, genomes, antimicrobial_resistance: amr, references, provenance } = data;
  const visual = getOrganismVisual(org.organism_group);
  const OrgIcon = getOrganismIcon(org.organism_group);

  return (
    <div className="space-y-6">
      <Link to="/explorer" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F2942]">
        <ArrowLeft className="h-4 w-4" /> Back to Global Microorganism Explorer
      </Link>

      {/* Rich Scientific Photographic Header */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="relative h-44 w-full overflow-hidden bg-[#081829] sm:h-52">
          <img
            src={visual.src}
            alt={visual.alt}
            className="h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081829] via-[#081829]/55 to-transparent" />
          <span className="absolute right-4 top-4 rounded-full bg-[#081829]/75 px-3 py-1 text-[10px] font-medium text-teal-100 backdrop-blur-sm">
            {visual.label} · not strain-specific
          </span>
          <div className="absolute inset-x-0 bottom-0 p-6 text-white">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-teal-200 backdrop-blur-sm">
                <OrgIcon className="h-4 w-4" />
              </span>
              <StatusBadge label={org.organism_group} variant="teal" />
              <StatusBadge label={org.quality_state} variant={org.quality_state === 'Verified' ? 'teal' : org.quality_state === 'Conflicting' ? 'Reserve' : 'Watch'} />
              {org.rank && <span className="rounded bg-white/15 px-2 py-0.5 text-[11px] font-semibold uppercase text-slate-100">{org.rank}</span>}
              {org.canonical_taxonomy_id && (
                <span className="rounded bg-teal-500/25 px-2 py-0.5 font-mono-data text-[11px] font-semibold text-teal-100 ring-1 ring-teal-300/30">
                  {org.taxonomy_authority || 'tax'}:{org.canonical_taxonomy_id}
                </span>
              )}
            </div>
            <h2 className="mt-2.5 text-2xl font-bold italic sm:text-3xl">{org.scientific_name}</h2>
            {org.common_name && <p className="mt-0.5 text-sm text-teal-100/90">Common name: {org.common_name}</p>}
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {org.conflict_notes && (
            <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900">
              <strong>Taxonomic Conflict Detected:</strong> {org.conflict_notes}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ['Synonyms', synonyms.length],
              ['Strains', strains.length],
              ['Genomes', genomes.length],
              ['AMR Records', amr.length],
              ['References', references.length],
            ].map(([lbl, val]) => (
              <div key={lbl} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase text-slate-500">{lbl}</p>
                <p className="mt-1 font-mono-data text-lg font-bold text-[#0F2942]">{val}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8 Required Tabs with Live Record Counts */}
      <div className="flex flex-wrap gap-1.5 border-b border-black/[0.08] pb-3">
        {TABS.map(({ id: tid, label, icon: Icon }) => {
          const tabCounts = {
            overview: synonyms.length + external_ids.length,
            taxonomy: [org.domain, org.kingdom, org.phylum, org.class_name, org.order_name, org.family, org.genus, org.species].filter(Boolean).length,
            characteristics: characteristics.length,
            strains: strains.length,
            genomes: genomes.length,
            amr: amr.length,
            references: references.length,
            provenance: provenance.length,
          };
          const count = tabCounts[tid] ?? 0;
          return (
            <button
              key={tid}
              type="button"
              onClick={() => setActiveTab(tid)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all ${activeTab === tid ? 'bg-[#0F2942] text-white shadow-sm' : 'border border-black/[0.08] bg-white text-slate-600 hover:border-teal-400 hover:text-[#0F2942]'}`}
            >
              <Icon className={`h-3.5 w-3.5 ${activeTab === tid ? 'text-teal-300' : 'text-slate-400'}`} />
              <span>{label}</span>
              <span className={`ml-0.5 rounded-full px-1.5 py-0.5 font-mono-data text-[10px] font-bold ${activeTab === tid ? 'bg-white/15 text-teal-200' : count > 0 ? 'bg-teal-50 text-teal-700' : 'bg-slate-100 text-slate-400'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Overview */}
      {activeTab === 'overview' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0F2942]">Identity &amp; Cross-Source Identifiers</h3>
            <dl className="divide-y divide-slate-100 text-xs">
              <div className="flex justify-between py-2"><dt className="text-slate-500">Scientific Name</dt><dd className="font-semibold italic text-[#0F2942]">{org.scientific_name}</dd></div>
              <div className="flex justify-between py-2"><dt className="text-slate-500">Common Name</dt><dd>{org.common_name || 'NULL (not reported)'}</dd></div>
              <div className="flex justify-between py-2"><dt className="text-slate-500">Organism Group</dt><dd>{org.organism_group}</dd></div>
              <div className="flex justify-between py-2"><dt className="text-slate-500">Status / Quality</dt><dd>{org.status} / {org.quality_state}</dd></div>
              <div className="flex justify-between py-2"><dt className="text-slate-500">Last Updated</dt><dd className="font-mono-data">{org.updated_at?.slice(0, 19).replace('T', ' ')} UTC</dd></div>
            </dl>
            <h4 className="pt-2 text-xs font-bold uppercase text-slate-400">External Identifiers</h4>
            <div className="flex flex-wrap gap-1.5">
              {external_ids.length === 0 ? <span className="text-xs text-slate-400">None recorded.</span> : external_ids.map((e) => (
                <span key={e.id} className="rounded bg-slate-100 px-2 py-1 font-mono-data text-[11px] text-[#0F2942]">
                  {e.id_type}: <strong>{e.external_id}</strong> ({e.source_id})
                </span>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0F2942]">Synonyms, Codes &amp; Previous Names</h3>
            {synonyms.length === 0 ? (
              <p className="text-xs text-slate-500">No synonyms reported by connected sources.</p>
            ) : (
              <ul className="divide-y divide-slate-100 text-xs">
                {synonyms.map((s) => (
                  <li key={s.id} className="flex items-center justify-between py-2">
                    <span className="font-medium text-[#0F2942]">{s.synonym}</span>
                    <span className="text-[10px] text-slate-500">{s.synonym_type} · {s.source_id}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Taxonomy */}
      {activeTab === 'taxonomy' && (
        <AnimatedContent immediate distance={10}>
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#0F2942]">Interactive Taxonomic Hierarchy Tree</h3>
                <p className="text-xs text-slate-500">Missing ranks are preserved strictly as NULL — never invented.</p>
              </div>
              {org.parent_taxonomy_id && (
                <span className="rounded bg-[#F2F6FA] px-2.5 py-1 font-mono-data text-[11px] font-semibold text-[#0F2942]">
                  Parent Tax ID: {org.parent_taxonomy_id}
                </span>
              )}
            </div>
            <TaxonomyTree organism={org} />
          </div>
        </AnimatedContent>
      )}

      {/* TAB 3: Characteristics */}
      {activeTab === 'characteristics' && (
        <div className="space-y-4">
          {characteristics.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
              No biological characteristics imported yet. Connect BacDive or EMBL-EBI BioSamples to enrich this organism.
            </div>
          ) : characteristics.map((c) => (
            <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F2942]">Source: {c.source_id}</span>
                <StatusBadge label={c.quality_state} variant="navy" />
              </div>
              <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
                {[
                  ['Morphology', c.morphology],
                  ['Gram Stain', c.gram_stain],
                  ['Oxygen Tolerance', c.oxygen_tolerance],
                  ['Growth Conditions', c.growth_conditions],
                  ['Host Organism', c.host],
                  ['Isolation Source', c.isolation_source],
                  ['Geographic Origin', c.geographic_origin],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-lg border border-slate-100 bg-slate-50 p-2.5">
                    <dt className="text-[10px] uppercase text-slate-400">{k}</dt>
                    <dd className="mt-0.5 font-medium text-[#0F2942]">{v || 'NULL'}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: Strains */}
      {activeTab === 'strains' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[10px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Strain Name</th>
                <th className="px-4 py-3">Identifier</th>
                <th className="px-4 py-3">Serovar</th>
                <th className="px-4 py-3">Culture Collection</th>
                <th className="px-4 py-3">Type Strain</th>
                <th className="px-4 py-3">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {strains.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No distinct strains recorded yet.</td></tr>
              ) : strains.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-2.5 font-semibold text-[#0F2942]">{s.strain_name}</td>
                  <td className="px-4 py-2.5 font-mono-data">{s.strain_identifier || '—'}</td>
                  <td className="px-4 py-2.5">{s.serovar || '—'}</td>
                  <td className="px-4 py-2.5">{s.culture_collection || '—'}</td>
                  <td className="px-4 py-2.5">{s.type_strain ? 'Yes' : 'No / Unreported'}</td>
                  <td className="px-4 py-2.5 font-mono-data text-teal-700">{s.source_id}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 5: Genomes */}
      {activeTab === 'genomes' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="custom-scrollbar overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Accession</th>
                  <th className="px-4 py-3">Assembly</th>
                  <th className="px-4 py-3">BioSample / BioProject</th>
                  <th className="px-4 py-3">Level</th>
                  <th className="px-4 py-3 text-right">Length (bp)</th>
                  <th className="px-4 py-3 text-right">GC %</th>
                  <th className="px-4 py-3">Origin / Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {genomes.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">No genome metadata imported yet.</td></tr>
                ) : genomes.map((g) => (
                  <tr key={g.id}>
                    <td className="px-4 py-2.5 font-mono-data font-semibold text-teal-700">{g.accession || '—'}</td>
                    <td className="px-4 py-2.5 font-mono-data">{g.assembly_accession || '—'}</td>
                    <td className="px-4 py-2.5 font-mono-data text-[10px]">{g.biosample_accession || '—'} / {g.bioproject_accession || '—'}</td>
                    <td className="px-4 py-2.5">{g.assembly_level || '—'}</td>
                    <td className="px-4 py-2.5 text-right font-mono-data">{g.sequence_length ? g.sequence_length.toLocaleString() : '—'}</td>
                    <td className="px-4 py-2.5 text-right font-mono-data">{g.gc_content != null ? g.gc_content : '—'}</td>
                    <td className="px-4 py-2.5">{g.geographic_origin || '—'} ({g.source_id})</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: Antimicrobial Resistance */}
      {activeTab === 'amr' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="custom-scrollbar overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Antibiotic</th>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Gene / Mechanism</th>
                  <th className="px-4 py-3">Phenotype</th>
                  <th className="px-4 py-3">MIC</th>
                  <th className="px-4 py-3">Method / Std</th>
                  <th className="px-4 py-3">Evidence / Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {amr.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">No organism-linked AMR records imported yet.</td></tr>
                ) : amr.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-2 font-semibold text-[#0F2942]">{a.antibiotic || '—'}</td>
                    <td className="px-4 py-2 text-slate-600">{a.antibiotic_class || '—'}</td>
                    <td className="px-4 py-2">{a.resistance_gene || '—'} {a.resistance_mechanism ? `(${a.resistance_mechanism})` : ''}</td>
                    <td className="px-4 py-2">{a.phenotype || a.interpretation || '—'}</td>
                    <td className="px-4 py-2 font-mono-data">{a.mic_value ? `${a.measurement_sign || ''}${a.mic_value} ${a.mic_unit || ''}` : '—'}</td>
                    <td className="px-4 py-2">{a.testing_method || '—'} / {a.interpretation_standard || '—'}</td>
                    <td className="px-4 py-2"><StatusBadge label={a.evidence_type} variant="navy" /> <span className="ml-1 font-mono-data text-[10px] text-slate-500">{a.source_id}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 7: Scientific References */}
      {activeTab === 'references' && (
        <div className="space-y-2.5">
          {references.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">No references stored.</div>
          ) : references.map((r) => (
            <div key={r.id} className="rounded-xl border border-slate-200 bg-white p-4 text-xs flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-bold text-[#0F2942]">{r.title || r.external_accession || r.source_id}</p>
                <p className="mt-0.5 text-slate-600">Provider: <strong>{r.provider_name || r.source_id}</strong> · Accession: <span className="font-mono-data">{r.external_accession || '—'}</span></p>
                <p className="mt-0.5 text-[11px] text-slate-500">License: {r.license || 'Not specified'} · Retrieved: {r.retrieved_at?.slice(0, 19).replace('T', ' ')} UTC</p>
              </div>
              {r.publication_url && (
                <a href={r.publication_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 font-semibold text-teal-700 hover:bg-teal-50">
                  Source <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {/* TAB 8: Data Provenance */}
      {activeTab === 'provenance' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="custom-scrollbar overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Dataset</th>
                  <th className="px-4 py-3">External Record ID</th>
                  <th className="px-4 py-3">Import Status</th>
                  <th className="px-4 py-3">Quality</th>
                  <th className="px-4 py-3">Imported At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {provenance.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">No raw provenance records linked.</td></tr>
                ) : provenance.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-2 font-mono-data font-semibold text-teal-700">{p.source_id}</td>
                    <td className="px-4 py-2">{p.dataset_name}</td>
                    <td className="px-4 py-2 font-mono-data text-[11px]">{p.external_record_id}</td>
                    <td className="px-4 py-2">{p.import_status}</td>
                    <td className="px-4 py-2"><StatusBadge label={p.quality_state} variant="navy" /></td>
                    <td className="px-4 py-2 font-mono-data text-[10px] text-slate-500">{p.imported_at?.slice(0, 19).replace('T', ' ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
