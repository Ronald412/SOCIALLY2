import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../api/userApi";

// --- Thunks ---
export const fetchCurrentAuthUser = createAsyncThunk(
  "user/fetchCurrentUser",
  async (token, { rejectWithValue }) => {
    try {
      const res = await api.CurrentAuthUser(token);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Auth check failed");
    }
  }
);

export const fetchAllUser = createAsyncThunk(
  "user/fetchAllUser",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.fetchAllUserAPI();
      return res.data;
    } catch (err) {
      // Return just the string message
      return rejectWithValue(err.response?.data?.message || "Failed to fetch users");
    }
  }
);

export const toggleFollow = createAsyncThunk(
  "user/toggleFollow",
  async ({ userId, token }, { rejectWithValue }) => {
    try {
      const res = await api.toggleFollowAPI(userId, token);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to toggle follow");
    }
  }
);

const userSlice = createSlice({
  name: "authUser",
  initialState: {
    users: [],
    viewingUser: null,
    currentAuthUser: null,
    loading: false,
    authUserLoading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => { state.error = null; },
    reset: (state) => {
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Auth Check
      .addCase(fetchCurrentAuthUser.pending, (state) => {
        state.authUserLoading = true;
        state.error = null;
      })
      .addCase(fetchCurrentAuthUser.fulfilled, (state, action) => {
        state.authUserLoading = false;
        state.currentAuthUser = action.payload;
      })
      .addCase(fetchCurrentAuthUser.rejected, (state, action) => {
        state.authUserLoading = false;
        state.error = typeof action.payload === 'string' ? action.payload : "Auth failed";
      })

      // Fetch All Users
      .addCase(fetchAllUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllUser.fulfilled, (state, action) => {
        state.loading = false;
        // Ensure users is ALWAYS an array
        state.users = Array.isArray(action.payload) ? action.payload : (action.payload?.users || []);
      })
      .addCase(fetchAllUser.rejected, (state, action) => {
        state.loading = false;
        state.error = typeof action.payload === 'string' ? action.payload : "Error loading users";
      })

      // Toggle Follow
      .addCase(toggleFollow.fulfilled, (state, action) => {
        const { user, isFollowing } = action.payload;
        state.users = state.users.map((u) => (u._id === user._id ? user : u));
        
        if (state.currentAuthUser) {
          const alreadyFollowing = state.currentAuthUser.following?.some(f => f._id === user._id);
          if (isFollowing && !alreadyFollowing) {
            state.currentAuthUser.following.push(user);
          } else if (!isFollowing) {
            state.currentAuthUser.following = state.currentAuthUser.following.filter(f => f._id !== user._id);
          }
        }
      });
  },
});

export const { clearError, reset } = userSlice.actions;
export default userSlice.reducer;
