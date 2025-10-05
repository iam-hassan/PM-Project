import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Standards API
export const standardsAPI = {
  getAll: () => api.get('/standards'),
  getByBook: (book, page = 1, limit = 20) => api.get(`/standards/${book}?page=${page}&limit=${limit}`),
  getChunk: (book, chunkId) => api.get(`/standards/${book}/chunk/${chunkId}`),
  getByPageRange: (book, startPage, endPage) => api.get(`/standards/${book}/pages/${startPage}/${endPage}`),
};

// Search API
export const searchAPI = {
  search: (query, standards = [], useAI = false, limit = 20, offset = 0) => 
    api.post('/search', { query, standards, useAI, limit, offset }),
  searchTopics: (topics, standards = []) => 
    api.post('/search/topics', { topics, standards }),
  getSuggestions: (query) => 
    api.get(`/search/suggest/${query}`),
};

// Comparison API
export const comparisonAPI = {
  compare: (topic, standards) => 
    api.post('/comparison', { topic, standards }),
  getHistory: (limit = 10) => 
    api.get(`/comparison/history?limit=${limit}`),
  compareMultiTopics: (topics, standards) => 
    api.post('/comparison/multi-topic', { topics, standards }),
};

// Insights API
export const insightsAPI = {
  getInsights: () => api.get('/insights'),
  getTopics: (standard = null) => 
    api.get('/insights/topics' + (standard ? `?standard=${standard}` : '')),
  getCoverage: () => api.get('/insights/coverage'),
  getStatistics: () => api.get('/insights/statistics'),
};

// Process API
export const processAPI = {
  generate: (scenario, selectedStandards, keywords = []) => 
    api.post('/process/generate', { scenario, selectedStandards, keywords }),
  validate: (userProcess, standards) => 
    api.post('/process/validate', { userProcess, standards }),
  getTemplates: () => api.get('/process/templates'),
};

export default api;
