import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://mail-sentry-api.onrender.com";

const apiClient = axios.create({
    baseURL: BASE_URL,
    timeout: 65000,
    headers: {
        "Content-Type": "application/json",
    },
});

const analyzeLivePipeline = async (token) => {
    const response = await apiClient.post("/api/analyze-live", { token });
    return response.data;
};

const checkHealth = async () => {
    const response = await apiClient.get("/health", { timeout: 10000 });
    return response.data;
};

const PipelineServices = {
    analyzeLivePipeline,
    checkHealth,
};

export default PipelineServices;
