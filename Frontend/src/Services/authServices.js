import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://mail-sentry-api.onrender.com";

const apiClient = axios.create({
    baseURL: BASE_URL,
    timeout: 65000,
    headers: {
        "Content-Type": "application/json",
    },
});

const analyzeLivePipeline = async (token, messageId = null) => {
    const payload = messageId ? { token, message_id: messageId } : { token };
    const response = await apiClient.post("/api/analyze-live", payload);
    return response.data;
};

const fetchRecentMessages = async (token, maxResults = 10) => {
    const response = await apiClient.post("/api/messages", { token, max_results: maxResults });
    return response.data;
};

const checkHealth = async () => {
    const response = await apiClient.get("/health", { timeout: 10000 });
    return response.data;
};

const PipelineServices = {
    analyzeLivePipeline,
    fetchRecentMessages,
    checkHealth,
};

export default PipelineServices;
