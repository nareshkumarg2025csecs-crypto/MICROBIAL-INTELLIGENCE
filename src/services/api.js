import axios from 'axios';
import {
  DEMO_DASHBOARD_SUMMARY,
  DEMO_ORGANISMS,
  DEMO_ANTIBIOTICS,
  DEMO_LABORATORIES,
  DEMO_AST_RECORDS,
  DEMO_MONTHLY_TRENDS,
  DEMO_YEARLY_TRENDS,
  DEMO_REGION_ANALYTICS,
  DEMO_DATASET_UPDATES,
  DEMO_REPORTS,
  DEMO_NOTIFICATIONS,
  buildComparisonDataset,
} from '../data/demoData';

/**
 * Backend Integration Configuration (Member 1 - Python FastAPI + PostgreSQL)
 * Set VITE_API_BASE_URL in `.env` (defaults to http://localhost:8000).
 * Set VITE_USE_MOCK_DATA=false once backend endpoints are agreed and running.
 */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(
  /\/$/,
  ''
);

export const USE_MOCK_DATA =
  String(import.meta.env.VITE_USE_MOCK_DATA ?? 'true').toLowerCase() !== 'false';

/**
 * Configurable route map — adjust paths here once Member 1 confirms final FastAPI routes.
 */
export const API_ROUTES = {
  dashboard: '/api/v1/dashboard/summary',
  microorganisms: '/api/v1/microorganisms',
  microorganismDetail: (id) => `/api/v1/microorganisms/${encodeURIComponent(id)}`,
  antibiotics: '/api/v1/antibiotics',
  laboratories: '/api/v1/laboratories',
  astComparison: '/api/v1/analytics/ast-comparison',
  amrAnalytics: '/api/v1/analytics/amr-trends',
  reports: '/api/v1/reports',
  notifications: '/api/v1/notifications',
  contact: '/api/v1/contact',
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status || 0;
    const message =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED'
        ? 'Request timed out while contacting the FastAPI backend.'
        : error.message || 'Network error while contacting the backend service.');

    const normalizedError = new Error(message);
    normalizedError.status = status;
    normalizedError.raw = error;
    return Promise.reject(normalizedError);
  }
);

function simulateDelay(payload, ms = 120) {
  return new Promise((resolve) => setTimeout(() => resolve(payload), ms));
}

function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== undefined && v !== null && v !== '' && v !== 'all'
    )
  );
}

/**
 * Dashboard Summary API
 */
export async function getDashboardData() {
  if (!USE_MOCK_DATA) {
    const { data } = await apiClient.get(API_ROUTES.dashboard);
    return data;
  }

  return simulateDelay({
    summary: DEMO_DASHBOARD_SUMMARY,
    updates: DEMO_DATASET_UPDATES,
    organisms: DEMO_ORGANISMS,
    antibiotics: DEMO_ANTIBIOTICS,
    laboratories: DEMO_LABORATORIES,
    yearlyTrends: DEMO_YEARLY_TRENDS,
    isDemo: true,
  });
}

/**
 * Microorganisms Search & Profile API
 */
export async function getMicroorganisms(filters = {}) {
  if (!USE_MOCK_DATA) {
    const { data } = await apiClient.get(API_ROUTES.microorganisms, {
      params: cleanParams(filters),
    });
    return data;
  }

  const { search = '', letter = 'all', category = 'all', gram = 'all' } = filters;
  const q = search.trim().toLowerCase();

  const items = DEMO_ORGANISMS.filter((org) => {
    const matchesSearch =
      !q ||
      org.scientificName.toLowerCase().includes(q) ||
      (org.commonName && org.commonName.toLowerCase().includes(q)) ||
      org.code.toLowerCase().includes(q) ||
      org.taxonomy.family.toLowerCase().includes(q) ||
      org.category.toLowerCase().includes(q);

    const matchesLetter =
      letter === 'all' || org.scientificName.toUpperCase().startsWith(letter.toUpperCase());

    const matchesCategory = category === 'all' || org.category === category;
    const matchesGram = gram === 'all' || org.gramStain === gram;

    return matchesSearch && matchesLetter && matchesCategory && matchesGram;
  });

  return simulateDelay(items);
}

export async function getMicroorganismById(id) {
  if (!USE_MOCK_DATA) {
    const { data } = await apiClient.get(API_ROUTES.microorganismDetail(id));
    return data;
  }

  const organism = DEMO_ORGANISMS.find((item) => item.id === id) || null;
  if (!organism) return simulateDelay(null);

  const astRecords = DEMO_AST_RECORDS.filter((rec) => rec.organismId === id);
  return simulateDelay({ organism, astRecords, isDemo: true });
}

/**
 * Antibiotics Reference API
 */
export async function getAntibiotics(filters = {}) {
  if (!USE_MOCK_DATA) {
    const { data } = await apiClient.get(API_ROUTES.antibiotics, {
      params: cleanParams(filters),
    });
    return data;
  }

  const { search = '', drugClass = 'all', classification = 'all' } = filters;
  const q = search.trim().toLowerCase();

  const items = DEMO_ANTIBIOTICS.filter((drug) => {
    const matchesSearch =
      !q ||
      drug.name.toLowerCase().includes(q) ||
      drug.code.toLowerCase().includes(q) ||
      drug.drugClass.toLowerCase().includes(q) ||
      drug.resistanceMechanisms.some((m) => m.toLowerCase().includes(q)) ||
      drug.resistanceGenes.some((g) => g.gene.toLowerCase().includes(q));

    const matchesClass = drugClass === 'all' || drug.drugClass === drugClass;
    const matchesClassification =
      classification === 'all' || drug.awareClassification === classification;

    return matchesSearch && matchesClass && matchesClassification;
  });

  return simulateDelay(items);
}

/**
 * AST Comparison API (Member 3 supplies actual calculations when connected)
 */
export async function getAstComparison({ organismId, antibioticCode, labIds, specimen = 'all' }) {
  if (!USE_MOCK_DATA) {
    const { data } = await apiClient.get(API_ROUTES.astComparison, {
      params: cleanParams({
        organism_id: organismId,
        antibiotic_code: antibioticCode,
        lab_ids: Array.isArray(labIds) ? labIds.join(',') : labIds,
        specimen,
      }),
    });
    return data;
  }

  return simulateDelay(buildComparisonDataset({ organismId, antibioticCode, labIds, specimen }));
}

/**
 * AMR Analytics API (Member 3 supplies trend & aggregation outputs when connected)
 */
export async function getAmrAnalytics(filters = {}) {
  if (!USE_MOCK_DATA) {
    const { data } = await apiClient.get(API_ROUTES.amrAnalytics, {
      params: cleanParams(filters),
    });
    return data;
  }

  const { region = 'all', labId = 'all' } = filters;
  const labs = labId === 'all' ? DEMO_LABORATORIES : DEMO_LABORATORIES.filter((l) => l.id === labId);
  const regions =
    region === 'all'
      ? DEMO_REGION_ANALYTICS
      : DEMO_REGION_ANALYTICS.filter((r) => r.region === region);

  return simulateDelay({
    monthlyTrends: DEMO_MONTHLY_TRENDS,
    yearlyTrends: DEMO_YEARLY_TRENDS,
    regionAnalytics: regions,
    laboratories: labs,
    organisms: DEMO_ORGANISMS,
    antibiotics: DEMO_ANTIBIOTICS,
    isDemo: true,
  });
}

/**
 * Reports & Notifications API
 */
export async function getReports() {
  if (!USE_MOCK_DATA) {
    const { data } = await apiClient.get(API_ROUTES.reports);
    return data;
  }

  return simulateDelay(DEMO_REPORTS);
}

export async function getNotifications() {
  if (!USE_MOCK_DATA) {
    const { data } = await apiClient.get(API_ROUTES.notifications);
    return data;
  }

  return simulateDelay(DEMO_NOTIFICATIONS);
}

/**
 * Contact Form Submission (Member 1 endpoint optional)
 */
export async function submitContactMessage(payload) {
  if (!USE_MOCK_DATA) {
    const { data } = await apiClient.post(API_ROUTES.contact, payload);
    return data;
  }

  return simulateDelay({
    status: 'received_demo',
    message:
      'Form validated locally in demonstration mode. No external email was sent until the backend endpoint is connected.',
    submittedAt: new Date().toISOString(),
  }, 250);
}
