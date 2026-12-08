import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import PipelineServices from "../Services/authServices.js";

const initialState = {
    token: null,
    analysisResult: null,
    loading: false,
    error: null,
    success: false,
};

export const executeLivePipeline = createAsyncThunk(
    "pipeline/executeLivePipeline",
    async (token, thunkAPI) => {
        try {
            const response = await PipelineServices.analyzeLivePipeline(token);
            return response;
        } catch (error) {
            const isTimeout = error.code === "ECONNABORTED" || !error.response;
            const fallbackMessage = isTimeout
                ? "Backend gateway is unreachable or waking up from cold start. Please retry in a few seconds."
                : "Pipeline execution failed";
            return thunkAPI.rejectWithValue({
                status: error.response?.status,
                message: error.response?.data?.detail || error.response?.data?.message || fallbackMessage,
            });
        }
    }
);

const AuthSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setTokenSuccess: (state, action) => {
            state.token = action.payload;
            state.error = null;
        },
        setAuthFailure: (state, action) => {
            state.error = action.payload;
            state.token = null;
        },
        resetPipelineState: (state) => {
            state.loading = false;
            state.error = null;
        },
        clearAuthSession: (state) => {
            state.token = null;
            state.analysisResult = null;
            state.loading = false;
            state.error = null;
            state.success = false;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(executeLivePipeline.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(executeLivePipeline.fulfilled, (state, action) => {
                state.loading = false;
                state.success = true;
                state.analysisResult = action.payload.data || action.payload;
            })
            .addCase(executeLivePipeline.rejected, (state, action) => {
                state.loading = false;
                const msg = action.payload?.message || action.payload;
                state.error = Array.isArray(msg) ? msg.join(", ") : msg;
                state.success = false;
            });
    },
});

export const { setTokenSuccess, setAuthFailure, resetPipelineState, clearAuthSession } = AuthSlice.actions;
export default AuthSlice.reducer;
