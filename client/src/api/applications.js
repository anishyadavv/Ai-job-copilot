import { apiRequest } from './client.js';

/** Application API — mirrors server routes */

export function getApplications() {
  return apiRequest('/applications');
}

export function getApplication(id) {
  return apiRequest(`/applications/${id}`);
}

export function createApplication(formData) {
  return apiRequest('/applications', {
    method: 'POST',
    body: formData,
  });
}

export function updateApplicationStatus(id, status, notes) {
  return apiRequest(`/applications/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, notes }),
  });
}

export function deleteApplication(id) {
  return apiRequest(`/applications/${id}`, { method: 'DELETE' });
}

export function analyzeJob(id) {
  return apiRequest(`/applications/${id}/analyze`, { method: 'POST' });
}

export function optimizeResume(id) {
  return apiRequest(`/applications/${id}/optimize-resume`, { method: 'POST' });
}

export function generateCoverLetter(id) {
  return apiRequest(`/applications/${id}/cover-letter`, { method: 'POST' });
}

export function checkHealth() {
  return apiRequest('/health');
}
