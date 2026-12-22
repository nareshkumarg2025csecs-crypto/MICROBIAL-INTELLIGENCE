import axios from 'axios';

export const REAL_API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
).replace(/\/$/, '');

const client = axios.create({
  baseURL: REAL_API_BASE_URL,
  timeout: 20000,
  headers: { Accept: 'application/json' },
});

function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== undefined && v !== null && v !== '' && v !== 'all' && v !== false
    )
  );
}

export async function fetchRealHealth() {
  const { data } = await client.get('/api/v1/health');
  return data;
}

export async function fetchRealDatasetSummary() {
  const { data } = await client.get('/api/v1/datasets/summary');
  return data;
}

export async function fetchRealAstRecords(filters = {}) {
  const { data } = await client.get('/api/v1/ast/records', {
    params: cleanParams(filters),
  });
  return data;
}

export async function fetchCardGenes(search = '', limit = 50) {
  const { data } = await client.get('/api/v1/genomic/card', {
    params: cleanParams({ search, limit }),
  });
  return data;
}

export async function fetchWhoGlass(filters = {}) {
  const { data } = await client.get('/api/v1/surveillance/who-glass', {
    params: cleanParams(filters),
  });
  return data;
}

export async function fetchCdcMic(organismGroup = 'all') {
  const { data } = await client.get('/api/v1/surveillance/cdc-mic', {
    params: cleanParams({ organism_group: organismGroup, limit: 60 }),
  });
  return data;
}

export async function fetchMlEvaluation() {
  const { data } = await client.get('/api/v1/ml/evaluation');
  return data;
}

export async function runMlPrediction(payload) {
  const { data } = await client.post('/api/v1/ml/predict', payload);
  return data;
}

export function getDownloadUrl(filename) {
  return `${REAL_API_BASE_URL}/api/v1/downloads/${encodeURIComponent(filename)}`;
}
