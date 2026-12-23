/**
 * Maps organism groups to locally stored, open-license scientific imagery
 * (Wikimedia Commons — see /images/ATTRIBUTIONS.json for exact source & license).
 * Always labeled transparently as representative imagery, never misrepresented as
 * strain-specific micrographs.
 */
export function getOrganismVisual(group = '') {
  const g = String(group || '').toLowerCase();
  if (g.includes('virus')) {
    return {
      src: '/images/cat-virus.jpg',
      alt: 'Representative transmission electron micrograph of viral particles',
      label: 'Representative viral micrograph (open-license Wikimedia Commons)',
    };
  }
  if (g.includes('fung') || g.includes('yeast')) {
    return {
      src: '/images/cat-fungi.jpg',
      alt: 'Representative micrograph of Candida albicans fungal/yeast cells',
      label: 'Representative fungal / yeast micrograph (CC0)',
    };
  }
  if (g.includes('archaea') || g.includes('parasite') || g.includes('protozoa')) {
    return {
      src: '/images/cat-genome.jpg',
      alt: 'Representative DNA molecular helix and genomic research visual',
      label: 'Representative genomic / molecular visual (Public domain)',
    };
  }
  return {
    src: '/images/cat-bacteria.jpg',
    alt: 'Representative Escherichia coli culture plate micrograph',
    label: 'Representative bacterial culture micrograph (CC BY 4.0)',
  };
}

export const SCIENTIFIC_GALLERY = [
  {
    id: 'bacteria',
    group: 'Bacteria',
    title: 'Bacterial Pathogens',
    subtitle: 'Enterobacterales, ESKAPE, Gram-negative & Gram-positive lab isolates',
    src: '/images/cat-bacteria.jpg',
    alt: 'Escherichia coli EMB agar culture plate micrograph',
    license: 'CC BY 4.0',
    to: '/microorganisms?group=Bacteria',
  },
  {
    id: 'viruses',
    group: 'Virus',
    title: 'Viruses & Viral Taxonomy',
    subtitle: 'NCBI & ICTV-aligned viral taxonomy and genomic metadata',
    src: '/images/cat-virus.jpg',
    alt: 'Transmission electron micrograph of viral particles',
    license: 'Public domain',
    to: '/microorganisms?group=Virus',
  },
  {
    id: 'fungi',
    group: 'Yeast',
    title: 'Fungi & Priority Yeasts',
    subtitle: 'Candida auris, Aspergillus, Cryptococcus & MycoBank mappings',
    src: '/images/cat-fungi.jpg',
    alt: 'Candida albicans microscopy photograph',
    license: 'CC0',
    to: '/microorganisms?group=Yeast',
  },
  {
    id: 'genomes',
    group: 'Genomes',
    title: 'AMR Genomes & Ontology',
    subtitle: 'CARD v4.0.2 ARO genes, AMRFinderPlus alleles & assembly metadata',
    src: '/images/cat-genome.jpg',
    alt: 'DNA double helix molecular model',
    license: 'Public domain',
    to: '/explorer',
  },
];
