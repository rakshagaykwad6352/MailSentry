import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import PipelineServices from '../services/authServices.js';
import { evaluateSecurityPosture } from '../utils/securityEvaluation.js';

const initialState = {
  token: null,
  analysisResult: null,
  recentMessages: [],
  messagesLoading: false,
  selectedMessageId: null,
  loading: false,
  error: null,
  success: false,
  scanHistory: [],
};

export const executeLivePipeline = createAsyncThunk(
  'pipeline/executeLivePipeline',
  async (arg, thunkAPI) => {
    const token = typeof arg === 'string' ? arg : arg?.token;
    const messageId = typeof arg === 'object' ? arg?.messageId || null : null;
    const forceRefresh = typeof arg === 'object' ? Boolean(arg?.forceRefresh) : false;

    if (messageId && !forceRefresh) {
      const history = thunkAPI.getState()?.auth?.scanHistory || [];
      const cached = history.find((entry) => entry.id === messageId);
      if (cached?.result) {
        return cached.result;
      }
    }

    try {
      const response = await PipelineServices.analyzeLivePipeline(token, messageId);
      return response;
    } catch (error) {
      const isTimeout = error.code === 'ECONNABORTED' || !error.response;
      const fallbackMessage = isTimeout
        ? 'Backend gateway is unreachable or waking up from cold start. Please retry in a few seconds.'
        : 'Pipeline execution failed';
      return thunkAPI.rejectWithValue({
        status: error.response?.status,
        message: error.response?.data?.detail || error.response?.data?.message || fallbackMessage,
      });
    }
  }
);

export const loadRecentMessages = createAsyncThunk(
  'pipeline/loadRecentMessages',
  async (token, thunkAPI) => {
    try {
      const response = await PipelineServices.fetchRecentMessages(token, 10);
      return response.messages || [];
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.detail || 'Unable to load inbox list'
      );
    }
  }
);

const AuthSlice = createSlice({
  name: 'auth',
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
    selectCachedScan: (state, action) => {
      const targetId = action.payload;
      const cached = state.scanHistory.find((entry) => entry.id === targetId);
      if (cached?.result) {
        state.analysisResult = cached.result;
        state.selectedMessageId = targetId;
        state.success = true;
        state.loading = false;
        state.error = null;
      }
    },
    clearAuthSession: (state) => {
      state.token = null;
      state.analysisResult = null;
      state.recentMessages = [];
      state.messagesLoading = false;
      state.selectedMessageId = null;
      state.loading = false;
      state.error = null;
      state.success = false;
      state.scanHistory = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(executeLivePipeline.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        if (typeof action.meta.arg === 'object' && action.meta.arg?.messageId) {
          state.selectedMessageId = action.meta.arg.messageId;
        }
      })
      .addCase(executeLivePipeline.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        const result = action.payload?.data || action.payload;
        state.analysisResult = result;

        const scannedId = result?.email_metadata?.id;
        if (scannedId) {
          state.selectedMessageId = scannedId;
          const posture = evaluateSecurityPosture(result);
          const entry = {
            id: scannedId,
            riskIndex: posture.riskIndex,
            threatLevel: posture.threatLevel,
            tone: posture.tone,
            scannedAt: Date.now(),
            result,
          };
          const existingIdx = state.scanHistory.findIndex((item) => item.id === scannedId);
          if (existingIdx >= 0) {
            state.scanHistory[existingIdx] = entry;
          } else {
            state.scanHistory.unshift(entry);
          }
        }
      })
      .addCase(executeLivePipeline.rejected, (state, action) => {
        state.loading = false;
        const msg = action.payload?.message || action.payload;
        state.error = Array.isArray(msg) ? msg.join(', ') : msg;
        state.success = false;
      })
      .addCase(loadRecentMessages.pending, (state) => {
        state.messagesLoading = true;
      })
      .addCase(loadRecentMessages.fulfilled, (state, action) => {
        state.messagesLoading = false;
        state.recentMessages = action.payload;
      })
      .addCase(loadRecentMessages.rejected, (state, action) => {
        state.messagesLoading = false;
        if (action.payload) {
          state.error = action.payload;
        }
      });
  },
});

export const {
  setTokenSuccess,
  setAuthFailure,
  resetPipelineState,
  selectCachedScan,
  clearAuthSession,
} = AuthSlice.actions;

export default AuthSlice.reducer;
