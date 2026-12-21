/**
 * DEMONSTRATION DATA ONLY — NOT REAL LABORATORY OR CLINICAL FINDINGS.
 * Scientific taxonomy, antibiotic classes, and CARD gene names use standard public reference terminology.
 * All record counts, S/I/R percentages, laboratory names, regions, dates, and trends are synthetic
 * placeholders created strictly for frontend UI development and integration planning.
 */

export const DEMO_LABORATORIES = [
  {
    id: 'lab-north',
    code: 'LAB-01',
    name: 'Central Reference Lab (Demo)',
    region: 'North',
    city: 'Site A (Placeholder)',
    standard: 'CLSI M100',
    method: 'Broth Microdilution',
    astRecords: 1480,
    demoResistanceAvg: 29.4,
    lastUpdated: '2026-12-20',
    status: 'Synced',
  },
  {
    id: 'lab-west',
    code: 'LAB-02',
    name: 'Coastal Tertiary Diagnostics (Demo)',
    region: 'West',
    city: 'Site B (Placeholder)',
    standard: 'EUCAST v14',
    method: 'Disk Diffusion',
    astRecords: 1190,
    demoResistanceAvg: 33.1,
    lastUpdated: '2026-12-19',
    status: 'Synced',
  },
  {
    id: 'lab-south',
    code: 'LAB-03',
    name: 'Regional Microbiology Hub (Demo)',
    region: 'South',
    city: 'Site C (Placeholder)',
    standard: 'CLSI M100',
    method: 'Automated Panel',
    astRecords: 1060,
    demoResistanceAvg: 36.8,
    lastUpdated: '2026-12-18',
    status: 'Pending QC',
  },
  {
    id: 'lab-east',
    code: 'LAB-04',
    name: 'University Research Center (Demo)',
    region: 'East',
    city: 'Site D (Placeholder)',
    standard: 'EUCAST v14',
    method: 'Broth Microdilution',
    astRecords: 950,
    demoResistanceAvg: 26.7,
    lastUpdated: '2026-12-20',
    status: 'Synced',
  },
];

export const DEMO_ORGANISMS = [
  {
    id: 'escherichia-coli',
    code: 'ECO',
    scientificName: 'Escherichia coli',
    commonName: 'E. coli',
    gramStain: 'Gram-negative',
    category: 'Enterobacterales',
    morphology: 'Rod (bacillus)',
    oxygenRequirement: 'Facultative anaerobe',
    priorityLabel: 'Critical Priority (Ref.)',
    taxonomy: {
      domain: 'Bacteria',
      phylum: 'Pseudomonadota',
      class: 'Gammaproteobacteria',
      order: 'Enterobacterales',
      family: 'Enterobacteriaceae',
      genus: 'Escherichia',
      species: 'Escherichia coli',
    },
    description:
      'Gram-negative rod belonging to the Enterobacteriaceae family. Commonly tracked across multi-laboratory surveillance datasets for beta-lactam, fluoroquinolone, and aminoglycoside susceptibility profiles.',
    associatedAntibiotics: ['AMP', 'AMC', 'CRO', 'CIP', 'GEN', 'NIT', 'MEM', 'TZP'],
    amrSummary:
      'Reference surveillance focuses on extended-spectrum beta-lactamase (ESBL) genes (such as blaCTX-M), AmpC enzymes, and fluoroquinolone target-site mutations (gyrA/parC).',
    demoAstCount: 1240,
    demoSusceptiblePct: 68.4,
    demoIntermediatePct: 6.2,
    demoResistantPct: 25.4,
    labAvailability: [
      { labId: 'lab-north', records: 380, status: 'Available' },
      { labId: 'lab-west', records: 310, status: 'Available' },
      { labId: 'lab-south', records: 290, status: 'Available' },
      { labId: 'lab-east', records: 260, status: 'Available' },
    ],
    references: [
      {
        label: 'CARD — Comprehensive Antibiotic Resistance Database',
        url: 'https://card.mcmaster.ca/',
      },
      {
        label: 'WHO Bacterial Priority Pathogens List',
        url: 'https://www.who.int/publications/i/item/9789240093461',
      },
      {
        label: 'NCBI Taxonomy Browser (Escherichia coli)',
        url: 'https://www.ncbi.nlm.nih.gov/Taxonomy/Browser/wwwtax.cgi?id=562',
      },
    ],
  },
  {
    id: 'klebsiella-pneumoniae',
    code: 'KPN',
    scientificName: 'Klebsiella pneumoniae',
    commonName: 'K. pneumoniae',
    gramStain: 'Gram-negative',
    category: 'Enterobacterales',
    morphology: 'Encapsulated rod',
    oxygenRequirement: 'Facultative anaerobe',
    priorityLabel: 'Critical Priority (Ref.)',
    taxonomy: {
      domain: 'Bacteria',
      phylum: 'Pseudomonadota',
      class: 'Gammaproteobacteria',
      order: 'Enterobacterales',
      family: 'Enterobacteriaceae',
      genus: 'Klebsiella',
      species: 'Klebsiella pneumoniae',
    },
    description:
      'Encapsulated Gram-negative bacillus widely monitored in healthcare-associated AST networks. Included with synthetic demonstration counts to illustrate multi-lab comparison and resistance-gene linking.',
    associatedAntibiotics: ['CRO', 'TZP', 'CIP', 'GEN', 'MEM', 'AMK', 'CST'],
    amrSummary:
      'Key resistance mechanisms tracked in reference literature include ESBLs (blaSHV, blaCTX-M) and carbapenemases (blaKPC, blaNDM, blaOXA-48).',
    demoAstCount: 980,
    demoSusceptiblePct: 56.2,
    demoIntermediatePct: 7.4,
    demoResistantPct: 36.4,
    labAvailability: [
      { labId: 'lab-north', records: 310, status: 'Available' },
      { labId: 'lab-west', records: 250, status: 'Available' },
      { labId: 'lab-south', records: 230, status: 'Available' },
      { labId: 'lab-east', records: 190, status: 'Available' },
    ],
    references: [
      { label: 'CARD — Resistance Gene Catalog', url: 'https://card.mcmaster.ca/' },
      { label: 'NCBI Taxonomy (Klebsiella pneumoniae)', url: 'https://www.ncbi.nlm.nih.gov/Taxonomy/Browser/wwwtax.cgi?id=573' },
      { label: 'EUCAST Breakpoint Tables Overview', url: 'https://www.eucast.org/clinical_breakpoints' },
    ],
  },
  {
    id: 'staphylococcus-aureus',
    code: 'SAU',
    scientificName: 'Staphylococcus aureus',
    commonName: 'S. aureus',
    gramStain: 'Gram-positive',
    category: 'Gram-positive Cocci',
    morphology: 'Cocci in clusters',
    oxygenRequirement: 'Facultative anaerobe',
    priorityLabel: 'High Priority (Ref.)',
    taxonomy: {
      domain: 'Bacteria',
      phylum: 'Bacillota',
      class: 'Bacilli',
      order: 'Bacillales',
      family: 'Staphylococcaceae',
      genus: 'Staphylococcus',
      species: 'Staphylococcus aureus',
    },
    description:
      'Cluster-forming Gram-positive coccus commonly represented in AST panels evaluating beta-lactam, macrolide, tetracycline, glycopeptide, and oxazolidinone susceptibility.',
    associatedAntibiotics: ['AMC', 'CIP', 'DOX', 'AZM', 'VAN', 'LZD'],
    amrSummary:
      'Surveillance commonly tracks mecA/mecC-mediated methicillin resistance (MRSA), beta-lactamase blaZ, and glycopeptide MIC shifts.',
    demoAstCount: 1020,
    demoSusceptiblePct: 74.1,
    demoIntermediatePct: 4.5,
    demoResistantPct: 21.4,
    labAvailability: [
      { labId: 'lab-north', records: 320, status: 'Available' },
      { labId: 'lab-west', records: 270, status: 'Available' },
      { labId: 'lab-south', records: 225, status: 'Available' },
      { labId: 'lab-east', records: 205, status: 'Available' },
    ],
    references: [
      { label: 'CARD — mecA Reference', url: 'https://card.mcmaster.ca/' },
      { label: 'NCBI Taxonomy (Staphylococcus aureus)', url: 'https://www.ncbi.nlm.nih.gov/Taxonomy/Browser/wwwtax.cgi?id=1280' },
      { label: 'CLSI M100 Standards Overview', url: 'https://clsi.org/' },
    ],
  },
  {
    id: 'pseudomonas-aeruginosa',
    code: 'PAE',
    scientificName: 'Pseudomonas aeruginosa',
    commonName: 'P. aeruginosa',
    gramStain: 'Gram-negative',
    category: 'Non-fermenter',
    morphology: 'Slender rod',
    oxygenRequirement: 'Obligate aerobe',
    priorityLabel: 'High Priority (Ref.)',
    taxonomy: {
      domain: 'Bacteria',
      phylum: 'Pseudomonadota',
      class: 'Gammaproteobacteria',
      order: 'Pseudomonadales',
      family: 'Pseudomonadaceae',
      genus: 'Pseudomonas',
      species: 'Pseudomonas aeruginosa',
    },
    description:
      'Non-fermenting Gram-negative bacillus monitored closely for intrinsic drug resistance and acquired mechanisms affecting antipseudomonal beta-lactams, carbapenems, and aminoglycosides.',
    associatedAntibiotics: ['TZP', 'MEM', 'CIP', 'GEN', 'AMK', 'CST'],
    amrSummary:
      'Documented mechanisms include OprD porin alterations, RND efflux pumps (MexAB-OprM), AmpC derepression, and metallo-beta-lactamases (blaVIM, blaIMP).',
    demoAstCount: 740,
    demoSusceptiblePct: 63.7,
    demoIntermediatePct: 8.6,
    demoResistantPct: 27.7,
    labAvailability: [
      { labId: 'lab-north', records: 230, status: 'Available' },
      { labId: 'lab-west', records: 185, status: 'Available' },
      { labId: 'lab-south', records: 170, status: 'Available' },
      { labId: 'lab-east', records: 155, status: 'Available' },
    ],
    references: [
      { label: 'CARD — Efflux & Beta-Lactamase Entries', url: 'https://card.mcmaster.ca/' },
      { label: 'NCBI Taxonomy (Pseudomonas aeruginosa)', url: 'https://www.ncbi.nlm.nih.gov/Taxonomy/Browser/wwwtax.cgi?id=287' },
    ],
  },
  {
    id: 'enterococcus-faecalis',
    code: 'EFA',
    scientificName: 'Enterococcus faecalis',
    commonName: 'E. faecalis',
    gramStain: 'Gram-positive',
    category: 'Gram-positive Cocci',
    morphology: 'Cocci in pairs / short chains',
    oxygenRequirement: 'Facultative anaerobe',
    priorityLabel: 'Monitored Pathogen (Ref.)',
    taxonomy: {
      domain: 'Bacteria',
      phylum: 'Bacillota',
      class: 'Bacilli',
      order: 'Lactobacillales',
      family: 'Enterococcaceae',
      genus: 'Enterococcus',
      species: 'Enterococcus faecalis',
    },
    description:
      'Commensal and opportunistic Gram-positive coccus included in multi-laboratory surveillance for ampicillin, nitrofurantoin, fluoroquinolone, vancomycin, and linezolid susceptibility patterns.',
    associatedAntibiotics: ['AMP', 'CIP', 'NIT', 'DOX', 'VAN', 'LZD'],
    amrSummary:
      'Reference surveillance monitors intrinsic cephalosporin resistance, high-level aminoglycoside resistance genes, and acquired vancomycin resistance operons (vanA/vanB).',
    demoAstCount: 700,
    demoSusceptiblePct: 77.2,
    demoIntermediatePct: 5.1,
    demoResistantPct: 17.7,
    labAvailability: [
      { labId: 'lab-north', records: 240, status: 'Available' },
      { labId: 'lab-west', records: 175, status: 'Available' },
      { labId: 'lab-south', records: 145, status: 'Partial' },
      { labId: 'lab-east', records: 140, status: 'Available' },
    ],
    references: [
      { label: 'CARD — vanA/vanB Reference', url: 'https://card.mcmaster.ca/' },
      { label: 'NCBI Taxonomy (Enterococcus faecalis)', url: 'https://www.ncbi.nlm.nih.gov/Taxonomy/Browser/wwwtax.cgi?id=1351' },
      { label: 'WHO GLASS Surveillance Overview', url: 'https://www.who.int/initiatives/glass' },
    ],
  },
];

export const DEMO_ANTIBIOTICS = [
  {
    code: 'AMP',
    name: 'Ampicillin',
    drugClass: 'Penicillin',
    awareClassification: 'Access',
    route: 'Oral / IV',
    associatedOrganisms: ['Escherichia coli', 'Enterococcus faecalis'],
    resistanceMechanisms: ['Beta-lactamase hydrolysis', 'Altered penicillin-binding proteins (PBPs)'],
    resistanceGenes: [
      { gene: 'blaTEM-1', cardRef: 'https://card.mcmaster.ca/ontology/36333' },
      { gene: 'blaSHV-1', cardRef: 'https://card.mcmaster.ca/ontology/36334' },
    ],
    demoAstRecords: 1940,
    demoResistantPct: 38.2,
    references: [
      { label: 'CARD — Beta-Lactamase Entries', url: 'https://card.mcmaster.ca/' },
      { label: 'WHO AWaRe Classification', url: 'https://www.who.int/publications/i/item/2021-aware-classification' },
    ],
  },
  {
    code: 'AMC',
    name: 'Amoxicillin-Clavulanate',
    drugClass: 'BL/BLI Combination',
    awareClassification: 'Access',
    route: 'Oral / IV',
    associatedOrganisms: ['Escherichia coli', 'Staphylococcus aureus'],
    resistanceMechanisms: ['AmpC beta-lactamase overproduction', 'OXA-type enzymes', 'Altered PBPs'],
    resistanceGenes: [
      { gene: 'blaOXA-1', cardRef: 'https://card.mcmaster.ca/ontology/36500' },
      { gene: 'mecA', cardRef: 'https://card.mcmaster.ca/ontology/36019' },
    ],
    demoAstRecords: 1620,
    demoResistantPct: 26.4,
    references: [
      { label: 'CARD — Antibiotic Resistance Ontology', url: 'https://card.mcmaster.ca/ontology' },
    ],
  },
  {
    code: 'CRO',
    name: 'Ceftriaxone',
    drugClass: 'Cephalosporin (3rd Gen)',
    awareClassification: 'Watch',
    route: 'IV / IM',
    associatedOrganisms: ['Escherichia coli', 'Klebsiella pneumoniae'],
    resistanceMechanisms: ['Extended-spectrum beta-lactamases (ESBL)', 'AmpC enzymes'],
    resistanceGenes: [
      { gene: 'blaCTX-M-15', cardRef: 'https://card.mcmaster.ca/ontology/36283' },
      { gene: 'blaSHV-12', cardRef: 'https://card.mcmaster.ca/' },
    ],
    demoAstRecords: 2220,
    demoResistantPct: 39.1,
    references: [
      { label: 'CARD — CTX-M Family', url: 'https://card.mcmaster.ca/' },
      { label: 'WHO AWaRe Guide', url: 'https://www.who.int/publications/i/item/2021-aware-classification' },
    ],
  },
  {
    code: 'TZP',
    name: 'Piperacillin-Tazobactam',
    drugClass: 'BL/BLI Combination',
    awareClassification: 'Watch',
    route: 'IV',
    associatedOrganisms: ['Escherichia coli', 'Klebsiella pneumoniae', 'Pseudomonas aeruginosa'],
    resistanceMechanisms: ['Carbapenemases', 'High-level AmpC', 'Multidrug efflux pumps'],
    resistanceGenes: [
      { gene: 'blaKPC-2', cardRef: 'https://card.mcmaster.ca/ontology/38025' },
      { gene: 'blaNDM-1', cardRef: 'https://card.mcmaster.ca/ontology/36170' },
    ],
    demoAstRecords: 1960,
    demoResistantPct: 20.5,
    references: [{ label: 'CARD — Resistance Mechanisms', url: 'https://card.mcmaster.ca/' }],
  },
  {
    code: 'MEM',
    name: 'Meropenem',
    drugClass: 'Carbapenem',
    awareClassification: 'Watch',
    route: 'IV',
    associatedOrganisms: ['Escherichia coli', 'Klebsiella pneumoniae', 'Pseudomonas aeruginosa'],
    resistanceMechanisms: ['Carbapenemase hydrolysis', 'OprD porin loss', 'Efflux upregulation'],
    resistanceGenes: [
      { gene: 'blaKPC', cardRef: 'https://card.mcmaster.ca/' },
      { gene: 'blaNDM', cardRef: 'https://card.mcmaster.ca/' },
      { gene: 'blaOXA-48', cardRef: 'https://card.mcmaster.ca/' },
    ],
    demoAstRecords: 2960,
    demoResistantPct: 14.2,
    references: [
      { label: 'CARD — Carbapenemases', url: 'https://card.mcmaster.ca/' },
      { label: 'WHO GLASS Report Portal', url: 'https://www.who.int/initiatives/glass' },
    ],
  },
  {
    code: 'CIP',
    name: 'Ciprofloxacin',
    drugClass: 'Fluoroquinolone',
    awareClassification: 'Watch',
    route: 'Oral / IV',
    associatedOrganisms: [
      'Escherichia coli',
      'Klebsiella pneumoniae',
      'Staphylococcus aureus',
      'Pseudomonas aeruginosa',
      'Enterococcus faecalis',
    ],
    resistanceMechanisms: ['DNA gyrase/topoisomerase IV mutations', 'Plasmid qnr genes', 'Efflux pumps'],
    resistanceGenes: [
      { gene: 'qnrS1', cardRef: 'https://card.mcmaster.ca/' },
      { gene: 'gyrA (QRDR)', cardRef: 'https://card.mcmaster.ca/' },
    ],
    demoAstRecords: 3820,
    demoResistantPct: 33.4,
    references: [{ label: 'CARD — Fluoroquinolone Resistance', url: 'https://card.mcmaster.ca/' }],
  },
  {
    code: 'GEN',
    name: 'Gentamicin',
    drugClass: 'Aminoglycoside',
    awareClassification: 'Access',
    route: 'IV / IM',
    associatedOrganisms: ['Escherichia coli', 'Klebsiella pneumoniae', 'Pseudomonas aeruginosa'],
    resistanceMechanisms: ['Aminoglycoside-modifying enzymes', '16S rRNA methyltransferases'],
    resistanceGenes: [
      { gene: 'aac(3)-II', cardRef: 'https://card.mcmaster.ca/' },
      { gene: 'armA', cardRef: 'https://card.mcmaster.ca/' },
    ],
    demoAstRecords: 2650,
    demoResistantPct: 23.1,
    references: [{ label: 'CARD — Aminoglycoside Resistance', url: 'https://card.mcmaster.ca/' }],
  },
  {
    code: 'AMK',
    name: 'Amikacin',
    drugClass: 'Aminoglycoside',
    awareClassification: 'Access',
    route: 'IV / IM',
    associatedOrganisms: ['Klebsiella pneumoniae', 'Pseudomonas aeruginosa'],
    resistanceMechanisms: ['16S rRNA methyltransferases', 'AAC(6′)-Ib modification'],
    resistanceGenes: [
      { gene: 'rmtB', cardRef: 'https://card.mcmaster.ca/' },
      { gene: "aac(6')-Ib", cardRef: 'https://card.mcmaster.ca/' },
    ],
    demoAstRecords: 1470,
    demoResistantPct: 11.7,
    references: [{ label: 'CARD — Methyltransferases', url: 'https://card.mcmaster.ca/' }],
  },
  {
    code: 'VAN',
    name: 'Vancomycin',
    drugClass: 'Glycopeptide',
    awareClassification: 'Watch',
    route: 'IV',
    associatedOrganisms: ['Staphylococcus aureus', 'Enterococcus faecalis'],
    resistanceMechanisms: ['Peptidoglycan target modification (D-Ala-D-Lac)', 'Cell wall thickening'],
    resistanceGenes: [
      { gene: 'vanA', cardRef: 'https://card.mcmaster.ca/' },
      { gene: 'vanB', cardRef: 'https://card.mcmaster.ca/' },
    ],
    demoAstRecords: 1720,
    demoResistantPct: 4.8,
    references: [{ label: 'CARD — Glycopeptide Operons', url: 'https://card.mcmaster.ca/' }],
  },
  {
    code: 'LZD',
    name: 'Linezolid',
    drugClass: 'Oxazolidinone',
    awareClassification: 'Reserve',
    route: 'Oral / IV',
    associatedOrganisms: ['Staphylococcus aureus', 'Enterococcus faecalis'],
    resistanceMechanisms: ['23S rRNA point mutations', 'Methyltransferase modification', 'Efflux'],
    resistanceGenes: [
      { gene: 'cfr', cardRef: 'https://card.mcmaster.ca/' },
      { gene: 'optrA', cardRef: 'https://card.mcmaster.ca/' },
    ],
    demoAstRecords: 1590,
    demoResistantPct: 1.1,
    references: [{ label: 'CARD — Oxazolidinone Resistance', url: 'https://card.mcmaster.ca/' }],
  },
  {
    code: 'AZM',
    name: 'Azithromycin',
    drugClass: 'Macrolide',
    awareClassification: 'Watch',
    route: 'Oral / IV',
    associatedOrganisms: ['Staphylococcus aureus'],
    resistanceMechanisms: ['50S ribosomal methylation', 'Macrolide efflux pumps'],
    resistanceGenes: [
      { gene: 'erm(A/C)', cardRef: 'https://card.mcmaster.ca/' },
      { gene: 'msr(A)', cardRef: 'https://card.mcmaster.ca/' },
    ],
    demoAstRecords: 960,
    demoResistantPct: 31.8,
    references: [{ label: 'CARD — Macrolide Mechanisms', url: 'https://card.mcmaster.ca/' }],
  },
  {
    code: 'DOX',
    name: 'Doxycycline',
    drugClass: 'Tetracycline',
    awareClassification: 'Access',
    route: 'Oral / IV',
    associatedOrganisms: ['Staphylococcus aureus', 'Enterococcus faecalis'],
    resistanceMechanisms: ['Active efflux pumps', 'Ribosomal protection proteins'],
    resistanceGenes: [
      { gene: 'tet(K)', cardRef: 'https://card.mcmaster.ca/' },
      { gene: 'tet(M)', cardRef: 'https://card.mcmaster.ca/' },
    ],
    demoAstRecords: 1540,
    demoResistantPct: 17.6,
    references: [{ label: 'CARD — Tetracycline Resistance', url: 'https://card.mcmaster.ca/' }],
  },
  {
    code: 'NIT',
    name: 'Nitrofurantoin',
    drugClass: 'Nitrofuran',
    awareClassification: 'Access',
    route: 'Oral',
    associatedOrganisms: ['Escherichia coli', 'Enterococcus faecalis'],
    resistanceMechanisms: ['Nitroreductase mutations', 'Efflux pumps'],
    resistanceGenes: [
      { gene: 'nfsA', cardRef: 'https://card.mcmaster.ca/' },
      { gene: 'nfsB', cardRef: 'https://card.mcmaster.ca/' },
    ],
    demoAstRecords: 1580,
    demoResistantPct: 5.8,
    references: [{ label: 'CARD — Nitrofuran Resistance', url: 'https://card.mcmaster.ca/' }],
  },
  {
    code: 'CST',
    name: 'Colistin',
    drugClass: 'Polymyxin',
    awareClassification: 'Reserve',
    route: 'IV',
    associatedOrganisms: ['Klebsiella pneumoniae', 'Pseudomonas aeruginosa'],
    resistanceMechanisms: ['Lipopolysaccharide (LPS) modification', 'mgrB inactivation'],
    resistanceGenes: [
      { gene: 'mcr-1', cardRef: 'https://card.mcmaster.ca/' },
      { gene: 'mgrB', cardRef: 'https://card.mcmaster.ca/' },
    ],
    demoAstRecords: 730,
    demoResistantPct: 8.9,
    references: [{ label: 'CARD — Polymyxin Resistance', url: 'https://card.mcmaster.ca/' }],
  },
];

// Consolidated demonstration AST records powering Organism Profile & AST Comparison
export const DEMO_AST_RECORDS = [
  // E. coli
  { id: 'AST-001', organismId: 'escherichia-coli', antibioticCode: 'AMP', antibioticName: 'Ampicillin', labId: 'lab-north', specimen: 'Urine', n: 380, s: 39.5, i: 5.5, r: 55.0, method: 'Broth Microdilution' },
  { id: 'AST-002', organismId: 'escherichia-coli', antibioticCode: 'AMC', antibioticName: 'Amoxicillin-Clavulanate', labId: 'lab-west', specimen: 'Urine', n: 310, s: 64.5, i: 12.6, r: 22.9, method: 'Disk Diffusion' },
  { id: 'AST-003', organismId: 'escherichia-coli', antibioticCode: 'CRO', antibioticName: 'Ceftriaxone', labId: 'lab-north', specimen: 'Blood', n: 380, s: 67.1, i: 3.4, r: 29.5, method: 'Broth Microdilution' },
  { id: 'AST-004', organismId: 'escherichia-coli', antibioticCode: 'CIP', antibioticName: 'Ciprofloxacin', labId: 'lab-south', specimen: 'Urine', n: 290, s: 55.2, i: 7.6, r: 37.2, method: 'Automated Panel' },
  { id: 'AST-005', organismId: 'escherichia-coli', antibioticCode: 'GEN', antibioticName: 'Gentamicin', labId: 'lab-west', specimen: 'Blood', n: 310, s: 79.4, i: 4.2, r: 16.4, method: 'Disk Diffusion' },
  { id: 'AST-006', organismId: 'escherichia-coli', antibioticCode: 'NIT', antibioticName: 'Nitrofurantoin', labId: 'lab-east', specimen: 'Urine', n: 260, s: 91.2, i: 4.6, r: 4.2, method: 'Broth Microdilution' },
  { id: 'AST-007', organismId: 'escherichia-coli', antibioticCode: 'MEM', antibioticName: 'Meropenem', labId: 'lab-north', specimen: 'Blood', n: 380, s: 94.7, i: 1.8, r: 3.5, method: 'Broth Microdilution' },
  { id: 'AST-008', organismId: 'escherichia-coli', antibioticCode: 'TZP', antibioticName: 'Piperacillin-Tazobactam', labId: 'lab-east', specimen: 'Blood', n: 260, s: 83.1, i: 7.7, r: 9.2, method: 'Broth Microdilution' },

  // K. pneumoniae
  { id: 'AST-009', organismId: 'klebsiella-pneumoniae', antibioticCode: 'CRO', antibioticName: 'Ceftriaxone', labId: 'lab-north', specimen: 'Blood', n: 310, s: 47.4, i: 3.9, r: 48.7, method: 'Broth Microdilution' },
  { id: 'AST-010', organismId: 'klebsiella-pneumoniae', antibioticCode: 'TZP', antibioticName: 'Piperacillin-Tazobactam', labId: 'lab-west', specimen: 'Respiratory', n: 250, s: 58.4, i: 11.6, r: 30.0, method: 'Disk Diffusion' },
  { id: 'AST-011', organismId: 'klebsiella-pneumoniae', antibioticCode: 'CIP', antibioticName: 'Ciprofloxacin', labId: 'lab-south', specimen: 'Urine', n: 230, s: 51.7, i: 6.5, r: 41.8, method: 'Automated Panel' },
  { id: 'AST-012', organismId: 'klebsiella-pneumoniae', antibioticCode: 'GEN', antibioticName: 'Gentamicin', labId: 'lab-north', specimen: 'Blood', n: 310, s: 65.2, i: 5.5, r: 29.3, method: 'Broth Microdilution' },
  { id: 'AST-013', organismId: 'klebsiella-pneumoniae', antibioticCode: 'MEM', antibioticName: 'Meropenem', labId: 'lab-east', specimen: 'Blood', n: 190, s: 78.4, i: 5.3, r: 16.3, method: 'Broth Microdilution' },
  { id: 'AST-014', organismId: 'klebsiella-pneumoniae', antibioticCode: 'AMK', antibioticName: 'Amikacin', labId: 'lab-north', specimen: 'Respiratory', n: 310, s: 81.3, i: 6.1, r: 12.6, method: 'Broth Microdilution' },
  { id: 'AST-015', organismId: 'klebsiella-pneumoniae', antibioticCode: 'CST', antibioticName: 'Colistin', labId: 'lab-east', specimen: 'Blood', n: 190, s: 87.9, i: 0.0, r: 12.1, method: 'Broth Microdilution' },

  // S. aureus
  { id: 'AST-016', organismId: 'staphylococcus-aureus', antibioticCode: 'AMC', antibioticName: 'Amoxicillin-Clavulanate', labId: 'lab-west', specimen: 'Wound', n: 270, s: 67.4, i: 0.0, r: 32.6, method: 'Disk Diffusion' },
  { id: 'AST-017', organismId: 'staphylococcus-aureus', antibioticCode: 'AZM', antibioticName: 'Azithromycin', labId: 'lab-south', specimen: 'Respiratory', n: 225, s: 61.3, i: 5.3, r: 33.4, method: 'Automated Panel' },
  { id: 'AST-018', organismId: 'staphylococcus-aureus', antibioticCode: 'CIP', antibioticName: 'Ciprofloxacin', labId: 'lab-north', specimen: 'Wound', n: 320, s: 71.9, i: 4.1, r: 24.0, method: 'Broth Microdilution' },
  { id: 'AST-019', organismId: 'staphylococcus-aureus', antibioticCode: 'DOX', antibioticName: 'Doxycycline', labId: 'lab-west', specimen: 'Wound', n: 270, s: 86.3, i: 3.3, r: 10.4, method: 'Disk Diffusion' },
  { id: 'AST-020', organismId: 'staphylococcus-aureus', antibioticCode: 'VAN', antibioticName: 'Vancomycin', labId: 'lab-north', specimen: 'Blood', n: 320, s: 98.4, i: 1.3, r: 0.3, method: 'Broth Microdilution' },
  { id: 'AST-021', organismId: 'staphylococcus-aureus', antibioticCode: 'LZD', antibioticName: 'Linezolid', labId: 'lab-east', specimen: 'Blood', n: 205, s: 99.0, i: 0.0, r: 1.0, method: 'Broth Microdilution' },

  // P. aeruginosa
  { id: 'AST-022', organismId: 'pseudomonas-aeruginosa', antibioticCode: 'TZP', antibioticName: 'Piperacillin-Tazobactam', labId: 'lab-north', specimen: 'Respiratory', n: 230, s: 68.3, i: 9.1, r: 22.6, method: 'Broth Microdilution' },
  { id: 'AST-023', organismId: 'pseudomonas-aeruginosa', antibioticCode: 'MEM', antibioticName: 'Meropenem', labId: 'lab-west', specimen: 'Respiratory', n: 185, s: 72.4, i: 7.0, r: 20.6, method: 'Disk Diffusion' },
  { id: 'AST-024', organismId: 'pseudomonas-aeruginosa', antibioticCode: 'CIP', antibioticName: 'Ciprofloxacin', labId: 'lab-south', specimen: 'Urine', n: 170, s: 64.7, i: 8.2, r: 27.1, method: 'Automated Panel' },
  { id: 'AST-025', organismId: 'pseudomonas-aeruginosa', antibioticCode: 'GEN', antibioticName: 'Gentamicin', labId: 'lab-west', specimen: 'Wound', n: 185, s: 70.8, i: 4.9, r: 24.3, method: 'Disk Diffusion' },
  { id: 'AST-026', organismId: 'pseudomonas-aeruginosa', antibioticCode: 'AMK', antibioticName: 'Amikacin', labId: 'lab-east', specimen: 'Respiratory', n: 155, s: 84.5, i: 4.5, r: 11.0, method: 'Broth Microdilution' },
  { id: 'AST-027', organismId: 'pseudomonas-aeruginosa', antibioticCode: 'CST', antibioticName: 'Colistin', labId: 'lab-north', specimen: 'Blood', n: 230, s: 93.9, i: 0.0, r: 6.1, method: 'Broth Microdilution' },

  // E. faecalis
  { id: 'AST-028', organismId: 'enterococcus-faecalis', antibioticCode: 'AMP', antibioticName: 'Ampicillin', labId: 'lab-north', specimen: 'Urine', n: 240, s: 92.5, i: 2.5, r: 5.0, method: 'Broth Microdilution' },
  { id: 'AST-029', organismId: 'enterococcus-faecalis', antibioticCode: 'CIP', antibioticName: 'Ciprofloxacin', labId: 'lab-west', specimen: 'Urine', n: 175, s: 66.3, i: 9.7, r: 24.0, method: 'Disk Diffusion' },
  { id: 'AST-030', organismId: 'enterococcus-faecalis', antibioticCode: 'NIT', antibioticName: 'Nitrofurantoin', labId: 'lab-east', specimen: 'Urine', n: 140, s: 95.0, i: 2.9, r: 2.1, method: 'Broth Microdilution' },
  { id: 'AST-031', organismId: 'enterococcus-faecalis', antibioticCode: 'DOX', antibioticName: 'Doxycycline', labId: 'lab-south', specimen: 'Wound', n: 145, s: 58.6, i: 8.3, r: 33.1, method: 'Automated Panel' },
  { id: 'AST-032', organismId: 'enterococcus-faecalis', antibioticCode: 'VAN', antibioticName: 'Vancomycin', labId: 'lab-north', specimen: 'Blood', n: 240, s: 93.8, i: 1.7, r: 4.5, method: 'Broth Microdilution' },
  { id: 'AST-033', organismId: 'enterococcus-faecalis', antibioticCode: 'LZD', antibioticName: 'Linezolid', labId: 'lab-east', specimen: 'Blood', n: 140, s: 98.6, i: 0.7, r: 0.7, method: 'Broth Microdilution' },
];

export const DEMO_DASHBOARD_SUMMARY = {
  totalMicroorganisms: DEMO_ORGANISMS.length,
  totalAntibiotics: DEMO_ANTIBIOTICS.length,
  totalAstRecords: 4680,
  contributingLabs: DEMO_LABORATORIES.length,
  snapshotLabel: 'Demo Snapshot — Dec 2026',
};

export const DEMO_DATASET_UPDATES = [
  {
    id: 'UPD-104',
    title: 'E. coli & K. pneumoniae synthetic batch loaded',
    lab: 'Central Reference Lab (Demo)',
    records: 196,
    date: '2026-12-20',
    status: 'Validated',
  },
  {
    id: 'UPD-103',
    title: 'E. faecalis urinary panel preview updated',
    lab: 'University Research Center (Demo)',
    records: 112,
    date: '2026-12-20',
    status: 'Validated',
  },
  {
    id: 'UPD-102',
    title: 'S. aureus wound isolates awaiting QC review',
    lab: 'Regional Microbiology Hub (Demo)',
    records: 78,
    date: '2026-12-18',
    status: 'Pending QC',
  },
  {
    id: 'UPD-101',
    title: 'P. aeruginosa disk diffusion dataset refreshed',
    lab: 'Coastal Tertiary Diagnostics (Demo)',
    records: 94,
    date: '2026-12-17',
    status: 'Validated',
  },
];

// Monthly demonstration series (historical placeholders only — no seasonal claims)
export const DEMO_MONTHLY_TRENDS = [
  { month: 'Jan', resistance: 28.4, susceptibility: 65.2, records: 340 },
  { month: 'Feb', resistance: 29.1, susceptibility: 64.5, records: 325 },
  { month: 'Mar', resistance: 28.9, susceptibility: 64.9, records: 380 },
  { month: 'Apr', resistance: 30.2, susceptibility: 63.4, records: 395 },
  { month: 'May', resistance: 31.0, susceptibility: 62.6, records: 410 },
  { month: 'Jun', resistance: 30.4, susceptibility: 63.1, records: 390 },
  { month: 'Jul', resistance: 31.6, susceptibility: 62.0, records: 405 },
  { month: 'Aug', resistance: 31.2, susceptibility: 62.4, records: 420 },
  { month: 'Sep', resistance: 30.8, susceptibility: 62.9, records: 398 },
  { month: 'Oct', resistance: 31.9, susceptibility: 61.8, records: 412 },
  { month: 'Nov', resistance: 32.1, susceptibility: 61.6, records: 408 },
  { month: 'Dec', resistance: 32.4, susceptibility: 61.2, records: 397 },
];

export const DEMO_YEARLY_TRENDS = [
  { year: '2022', esbl: 24.5, fluoroquinolone: 31.0, carbapenem: 8.6, mrsa: 22.8 },
  { year: '2023', esbl: 26.9, fluoroquinolone: 32.4, carbapenem: 10.4, mrsa: 21.9 },
  { year: '2024', esbl: 29.1, fluoroquinolone: 34.8, carbapenem: 12.1, mrsa: 21.5 },
  { year: '2025', esbl: 30.8, fluoroquinolone: 36.2, carbapenem: 13.7, mrsa: 21.4 },
  { year: '2026', esbl: 32.4, fluoroquinolone: 37.5, carbapenem: 14.9, mrsa: 21.1 },
];

export const DEMO_REGION_ANALYTICS = [
  { region: 'North', records: 1480, resistantPct: 29.4, susceptiblePct: 64.1 },
  { region: 'West', records: 1190, resistantPct: 33.1, susceptiblePct: 60.4 },
  { region: 'South', records: 1060, resistantPct: 36.8, susceptiblePct: 56.9 },
  { region: 'East', records: 950, resistantPct: 26.7, susceptiblePct: 67.8 },
];

export const DEMO_REPORTS = [
  {
    id: 'RPT-2026-01',
    title: 'Multi-Laboratory Cumulative AST Summary',
    category: 'AST Summary',
    generatedAt: '2026-12-20',
    source: 'Synthetic Demonstration Dataset v1.0',
    filters: 'All organisms · All labs · All specimens',
    recordCount: 33,
    description:
      'Consolidated demonstration antibiogram table combining S/I/R percentages across E. coli, K. pneumoniae, S. aureus, P. aeruginosa, and E. faecalis.',
  },
  {
    id: 'RPT-2026-02',
    title: 'Laboratory Comparison Snapshot',
    category: 'AST Comparison',
    generatedAt: '2026-12-19',
    source: 'Synthetic Demonstration Dataset v1.0',
    filters: '4 demo laboratories · CLSI M100 / EUCAST v14',
    recordCount: 4,
    description:
      'Placeholder inter-laboratory comparison summary illustrating how Member 3 outputs can be packaged for downloadable CSV and PDF reports.',
  },
  {
    id: 'RPT-2026-03',
    title: 'Yearly AMR Trend Overview (2022–2026)',
    category: 'AMR Analytics',
    generatedAt: '2026-12-18',
    source: 'Synthetic Demonstration Dataset v1.0',
    filters: '2022–2026 · Key resistance indicators',
    recordCount: 5,
    description:
      'Annual historical placeholder indicators (ESBL, Fluoroquinolone-R, Carbapenem-R, MRSA). No predictive or seasonal claims are implied.',
  },
  {
    id: 'RPT-2026-04',
    title: 'Antibiotic Reference & CARD Gene Index',
    category: 'Reference',
    generatedAt: '2026-12-17',
    source: 'Public Reference Terminology + Demo Counts',
    filters: '14 antimicrobial agents · AWaRe tiers',
    recordCount: 14,
    description:
      'Structured index linking antimicrobial agents, chemical classes, WHO AWaRe categories, and CARD resistance gene references.',
  },
];

export const DEMO_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Demonstration mode active',
    detail: 'Connect Member 1 FastAPI server via VITE_API_BASE_URL to load real records.',
    time: 'Just now',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'Member 3 integration slots ready',
    detail: 'AST Comparison and AMR Analytics views accept standardized JSON payloads.',
    time: '2 hours ago',
    read: false,
  },
  {
    id: 'notif-3',
    title: 'QC review flag (Demo)',
    detail: 'Regional Microbiology Hub (Demo) has 1 synthetic batch pending review.',
    time: 'Yesterday',
    read: true,
  },
];

export const TEAM_MEMBERS = [
  {
    role: 'Member 1',
    title: 'Backend, Database & Data Engineering',
    responsibilities:
      'Python FastAPI backend, PostgreSQL schema, dataset collection, data cleaning pipelines, and REST API endpoints.',
  },
  {
    role: 'Member 2',
    title: 'Frontend & Website Interface',
    responsibilities:
      'React + Vite UI, responsive layout, navigation, search/filters, reusable tables, report exports, and API integration layer.',
  },
  {
    role: 'Member 3',
    title: 'AST Comparison & AMR Analytics',
    responsibilities:
      'Statistical AST comparison calculations, resistance trend aggregations, chart analysis models, and analytical payloads.',
  },
];

// Deterministic offsets strictly for frontend comparison preview until Member 3 connects real calculations
const LAB_PREVIEW_OFFSETS = {
  'lab-north': { s: 3.1, r: -2.4, factor: 0.31 },
  'lab-west': { s: -1.6, r: 1.5, factor: 0.25 },
  'lab-south': { s: -5.8, r: 5.2, factor: 0.23 },
  'lab-east': { s: 4.3, r: -3.9, factor: 0.21 },
};

function clampPct(n) {
  return Math.max(0, Math.min(100, Number(n.toFixed(1))));
}

export function buildComparisonDataset({ organismId, antibioticCode, labIds, specimen = 'all' }) {
  const organism = DEMO_ORGANISMS.find((o) => o.id === organismId) || DEMO_ORGANISMS[0];
  const baseRecord =
    DEMO_AST_RECORDS.find(
      (r) => r.organismId === organism.id && r.antibioticCode === antibioticCode
    ) ||
    DEMO_AST_RECORDS.find((r) => r.organismId === organism.id) ||
    DEMO_AST_RECORDS[0];

  const selectedLabs = DEMO_LABORATORIES.filter((l) => labIds.includes(l.id));
  const specimenMultiplier = specimen === 'all' ? 1 : 0.42;

  const rows = selectedLabs.map((lab) => {
    const offset = LAB_PREVIEW_OFFSETS[lab.id] || { s: 0, r: 0, factor: 0.25 };
    const s = clampPct(baseRecord.s + offset.s);
    const rRaw = clampPct(baseRecord.r + offset.r);
    const iRaw = Number((100 - s - rRaw).toFixed(1));
    const i = iRaw < 0 ? 0 : iRaw;
    const r = iRaw < 0 ? clampPct(100 - s) : rRaw;

    return {
      labId: lab.id,
      labCode: lab.code,
      labName: lab.name,
      region: lab.region,
      standard: lab.standard,
      method: lab.method,
      specimen: specimen === 'all' ? 'All Specimens' : specimen,
      sampleCount: Math.max(20, Math.round(baseRecord.n * 3.1 * offset.factor * specimenMultiplier)),
      s,
      i,
      r,
    };
  });

  return {
    organism,
    antibioticCode: baseRecord.antibioticCode,
    antibioticName: baseRecord.antibioticName,
    specimen,
    rows,
    sourceLabel: 'Demonstration Preview (Member 3 will provide verified calculations)',
    isDemo: true,
  };
}

export const AWARE_CLASSIFICATIONS = ['Access', 'Watch', 'Reserve'];
export const ANTIBIOTIC_CLASSES = [...new Set(DEMO_ANTIBIOTICS.map((a) => a.drugClass))].sort();
export const ORGANISM_CATEGORIES = [...new Set(DEMO_ORGANISMS.map((o) => o.category))].sort();
export const SPECIMEN_OPTIONS = ['Urine', 'Blood', 'Respiratory', 'Wound'];
