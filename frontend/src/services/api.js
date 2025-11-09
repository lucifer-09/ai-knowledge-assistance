import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Analyze code with the backend
 * @param {Object} payload - Analysis request
 * @param {string} payload.code - Code to analyze
 * @param {string} payload.language - Programming language
 * @param {string} payload.task - Task type (explain, find_bugs, optimize)
 * @param {string} payload.constraints - Optional constraints
 * @returns {Promise<Object>} - Analysis response
 */
export async function analyzeCode(payload) {
  try {
    const response = await apiClient.post('/analyze', payload);
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Analysis failed');
    } else if (error.request) {
      throw new Error('No response from server. Please check if the backend is running.');
    } else {
      throw new Error('Request failed: ' + error.message);
    }
  }
}

/**
 * Health check
 * @returns {Promise<Object>} - Health status
 */
export async function healthCheck() {
  try {
    const response = await apiClient.get('/health');
    return response.data;
  } catch (error) {
    throw new Error('Health check failed');
  }
}

