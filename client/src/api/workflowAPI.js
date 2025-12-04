import axios from 'axios';

const API_BASE_URL = '/api';

export const workflowAPI = {
    getAutomations: async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/automations`);
            return response.data;
        } catch (error) {
            console.error('Error fetching automations:', error);
            throw error;
        }
    },

    simulateWorkflow: async (workflow) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/simulate`, workflow);
            return response.data;
        } catch (error) {
            console.error('Error simulating workflow:', error);
            throw error;
        }
    },

    saveWorkflow: async (workflow) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/workflows`, workflow);
            return response.data;
        } catch (error) {
            console.error('Error saving workflow:', error);
            throw error;
        }
    },

    getWorkflows: async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/workflows`);
            return response.data;
        } catch (error) {
            console.error('Error fetching workflows:', error);
            throw error;
        }
    },
};
