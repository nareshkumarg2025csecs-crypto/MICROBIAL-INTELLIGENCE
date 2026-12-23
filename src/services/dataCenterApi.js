import axios from 'axios';

export const DC_API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
).replace(/\/$/, '');

const TOKEN_KEY = 'mi_auth_token';

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage failures
  }
}

const dcClient = axios.create({
  baseURL: DC_API_BASE_URL,
  timeout: 45000,
  headers: { Accept: 'application/json' },
});

dcClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== 'all')
  );
}

// Auth
export async function fetchBootstrapStatus() {
  const { data } = await dcClient.get('/api/v1/auth/bootstrap-status');
  return data;
}
export async function registerUser(payload) {
  const { data } = await dcClient.post('/api/v1/auth/register', payload);
  return data;
}
export async function loginUser(payload) {
  const { data } = await dcClient.post('/api/v1/auth/login', payload);
  return data;
}
export async function fetchMe() {
  const { data } = await dcClient.get('/api/v1/auth/me');
  return data;
}

// Data Center (Admin + stats)
export async function fetchDataCenterStats() {
  const { data } = await dcClient.get('/api/v1/datacenter/stats');
  return data;
}
export async function fetchDataCenterSources() {
  const { data } = await dcClient.get('/api/v1/datacenter/sources');
  return data;
}
export async function testSourceConnection(sourceId) {
  const { data } = await dcClient.post(`/api/v1/datacenter/sources/${encodeURIComponent(sourceId)}/test`);
  return data;
}
export async function updateSourceConfig(sourceId, payload) {
  const { data } = await dcClient.patch(`/api/v1/datacenter/sources/${encodeURIComponent(sourceId)}/config`, payload);
  return data;
}
export async function fetchSourceDatasets(sourceId) {
  const { data } = await dcClient.get(`/api/v1/datacenter/sources/${encodeURIComponent(sourceId)}/datasets`);
  return data;
}
export async function previewSourceDataset(sourceId, params) {
  const { data } = await dcClient.get(`/api/v1/datacenter/sources/${encodeURIComponent(sourceId)}/preview`, {
    params: cleanParams(params),
    timeout: 60000,
  });
  return data;
}
export async function startDatasetImport(payload) {
  const { data } = await dcClient.post('/api/v1/datacenter/imports/start', payload);
  return data;
}
export async function uploadDatasetFile(sourceId, datasetName, file) {
  const form = new FormData();
  form.append('source_id', sourceId);
  form.append('dataset_name', datasetName || file.name);
  form.append('file', file);
  const { data } = await dcClient.post('/api/v1/datacenter/imports/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 120000,
  });
  return data;
}
export async function triggerLocalBackfill() {
  const { data } = await dcClient.post('/api/v1/datacenter/imports/backfill-local');
  return data;
}
export async function fetchImportJobs(limit = 40) {
  const { data } = await dcClient.get('/api/v1/datacenter/imports/jobs', { params: { limit } });
  return data;
}
export async function fetchImportJobRecords(jobId, status = 'all', limit = 100) {
  const { data } = await dcClient.get(`/api/v1/datacenter/imports/jobs/${encodeURIComponent(jobId)}/records`, {
    params: cleanParams({ status, limit }),
  });
  return data;
}
export async function cancelImportJob(jobId) {
  const { data } = await dcClient.post(`/api/v1/datacenter/imports/jobs/${encodeURIComponent(jobId)}/cancel`);
  return data;
}
export async function retryFailedJob(jobId) {
  const { data } = await dcClient.post(`/api/v1/datacenter/imports/jobs/${encodeURIComponent(jobId)}/retry-failed`);
  return data;
}
export async function reviewImportedRecord(recordId, qualityState, notes = '') {
  const { data } = await dcClient.post(`/api/v1/datacenter/imports/records/${recordId}/review`, {
    quality_state: qualityState,
    notes,
  });
  return data;
}
export async function fetchAuditLogs(limit = 80) {
  const { data } = await dcClient.get('/api/v1/datacenter/audit-logs', { params: { limit } });
  return data;
}
export async function fetchSyncLogs(limit = 40) {
  const { data } = await dcClient.get('/api/v1/datacenter/sync-logs', { params: { limit } });
  return data;
}
export async function runDueSyncsNow() {
  const { data } = await dcClient.post('/api/v1/datacenter/sync/run-due', {}, { timeout: 90000 });
  return data;
}

// Researcher Explorer
export async function fetchExplorerFacets() {
  const { data } = await dcClient.get('/api/v1/explorer/facets');
  return data;
}
export async function fetchExplorerMicroorganisms(params = {}) {
  const { data } = await dcClient.get('/api/v1/explorer/microorganisms', {
    params: cleanParams(params),
  });
  return data;
}
export async function fetchExplorerOrganismDetail(id) {
  const { data } = await dcClient.get(`/api/v1/explorer/microorganisms/${encodeURIComponent(id)}`);
  return data;
}
export async function fetchExplorerAmrOntology(q = '', limit = 60) {
  const { data } = await dcClient.get('/api/v1/explorer/amr-ontology', {
    params: cleanParams({ q, limit }),
  });
  return data;
}
export function getExplorerExportUrl(format, params = {}) {
  const qs = new URLSearchParams({ format, ...cleanParams(params) }).toString();
  return `${DC_API_BASE_URL}/api/v1/explorer/export?${qs}`;
}
