import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// RFP Services
export const rfpService = {
  createFromDescription: async (description) => {
    const response = await apiClient.post('/rfps/create-from-description', {
      description,
    });
    return response.data;
  },

  getAllRFPs: async () => {
    const response = await apiClient.get('/rfps');
    return response.data;
  },

  getRFPById: async (id) => {
    const response = await apiClient.get(`/rfps/${id}`);
    return response.data;
  },

  updateRFP: async (id, updates) => {
    const response = await apiClient.put(`/rfps/${id}`, updates);
    return response.data;
  },

  deleteRFP: async (id) => {
    const response = await apiClient.delete(`/rfps/${id}`);
    return response.data;
  },

  addVendorsToRFP: async (id, vendorIds) => {
    const response = await apiClient.post(`/rfps/${id}/vendors`, {
      vendorIds,
    });
    return response.data;
  },

  updateStatus: async (id, status) => {
    const response = await apiClient.patch(`/rfps/${id}/status`, { status });
    return response.data;
  },
};

// Vendor Services
export const vendorService = {
  createVendor: async (vendorData) => {
    const response = await apiClient.post('/vendors', vendorData);
    return response.data;
  },

  getAllVendors: async () => {
    const response = await apiClient.get('/vendors');
    return response.data;
  },

  getVendorById: async (id) => {
    const response = await apiClient.get(`/vendors/${id}`);
    return response.data;
  },

  updateVendor: async (id, updates) => {
    const response = await apiClient.put(`/vendors/${id}`, updates);
    return response.data;
  },

  deleteVendor: async (id) => {
    const response = await apiClient.delete(`/vendors/${id}`);
    return response.data;
  },

  updateRating: async (id, rating) => {
    const response = await apiClient.patch(`/vendors/${id}/rating`, {
      rating,
    });
    return response.data;
  },
};

// Proposal Services
export const proposalService = {
  createFromEmail: async (rfpId, vendorId, emailData) => {
    const response = await apiClient.post('/proposals/create-from-email', {
      rfpId,
      vendorId,
      emailData,
    });
    return response.data;
  },

  getProposalsByRFP: async (rfpId) => {
    const response = await apiClient.get(`/proposals/rfp/${rfpId}`);
    return response.data;
  },

  getProposalById: async (id) => {
    const response = await apiClient.get(`/proposals/${id}`);
    return response.data;
  },

  generateEvaluation: async (id) => {
    const response = await apiClient.post(`/proposals/${id}/evaluate`);
    return response.data;
  },

  compareProposals: async (rfpId) => {
    const response = await apiClient.get(`/proposals/${rfpId}/compare`);
    return response.data;
  },
};

// Email Services
export const emailService = {
  sendRFP: async (rfpId, vendorIds) => {
    const response = await apiClient.post('/email/send-rfp', {
      rfpId,
      vendorIds,
    });
    return response.data;
  },

  getStatus: async () => {
    const response = await apiClient.get('/email/status');
    return response.data;
  },
};

export default apiClient;
