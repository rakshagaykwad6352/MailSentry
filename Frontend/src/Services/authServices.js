import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://mail-sentry-api.onrender.com";
const ANALYZE_LIVE_URL = `${BASE_URL}/api/analyze-live`;

// Configure global default parameters exactly like your reference sample
axios.defaults.withCredentials = true;

const analyzeLivePipeline = async (token) => {
    const response = await axios.post(
        ANALYZE_LIVE_URL, 
        { token }, 
        { withCredentials: true }
    );
    return response.data;
};

const PipelineServices = {
    analyzeLivePipeline,
};

export default PipelineServices;