import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import PipelineServices from "../Services/authServices.js";

const initialState = {
    token: null,          // Ensure token exists in state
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
            return thunkAPI.rejectWithValue({
                status: error.response?.status,
                message: error.response?.data?.detail || error.response?.data?.message || "Pipeline execution failed",
            });
        }
    }
);

const AuthSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        // Define the missing synchronous actions here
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
            state.success = false;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(executeLivePipeline.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.success = false;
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

// Export the actions so AuthCard.jsx can import them cleanly
export const { setTokenSuccess, setAuthFailure, resetPipelineState } = AuthSlice.actions;
export default AuthSlice.reducer;