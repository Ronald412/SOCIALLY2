import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../api/postApi";

// --- Thunks ---

export const createPost = createAsyncThunk(
  "post/createPost", // Fixed: Changed from "user/signupUser"
  async ({ formData, token }, { rejectWithValue }) => {
    try {
      const res = await api.createPost(formData, token);
      // Ensure we return the specific post object from your backend response
      return res.data.post; 
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Post creation failed");
    }
  }
);

export const fetchAllPosts = createAsyncThunk(
  "posts/fetchAllPosts",
  async (token, { rejectWithValue }) => {
    try {
      const res = await api.fetchAllPost(token);
      return res.data.posts;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Failed to fetch posts");
    }
  }
);

export const getUserPosts = createAsyncThunk(
  "user/getUserPosts",
  async (userId, { rejectWithValue }) => {
    try {
      const res = await api.getUserPostsAPI(userId);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch user posts");
    }
  }
);

export const fetchPostById = createAsyncThunk(
  "posts/fetchPostById",
  async ({ postId, token }, { rejectWithValue }) => {
    try {
      const res = await api.getPostById(postId, token);
      return res.data.post;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch post");
    }
  }
);

export const toggleLike = createAsyncThunk(
  "Post/toggleLike",
  async ({ postId, token }, { rejectWithValue }) => {
    try {
      const { data } = await api.toggleLike(postId, token);
      return {
        postId,
        userId: data.userId,
        liked: data.liked,
        totalLikes: data.totalLikes,
      };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const toggleSavePost = createAsyncThunk(
  "posts/toggleSavePost",
  async ({ postId, token }, { rejectWithValue }) => {
    try {
      const response = await api.toggleSave(postId, token);
      return { postId, saved: response.data.saved };
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to toggle save");
    }
  }
);

export const incrementPostView = createAsyncThunk(
  "posts/incrementPostView",
  async ({ postId, token }, { rejectWithValue }) => {
    try {
      const response = await api.incrementView(postId, token);
      return { postId, views: response.data.views };
    } catch (error) {
      return rejectWithValue(error.response?.data || "Failed to increment view");
    }
  }
);

export const updatePostThunk = createAsyncThunk(
  "post/updatePost",
  async ({ postId, formData, token }, { rejectWithValue }) => {
    try {
      const res = await api.updatePost(postId, formData, token);
      return res.data.updatedPost;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update post");
    }
  }
);

export const deletePostThunk = createAsyncThunk(
  "post/deletePost",
  async ({ postId, token }, { rejectWithValue }) => {
    try {
      const res = await api.deletePost(postId, token);
      return { postId, message: res.data.message };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to delete post");
    }
  }
);

const postSlice = createSlice({
  name: "post",
  initialState: {
    currentPost: null,
    userInfo: null,
    posts: [],
    userPosts: [],
    loading: false,
    postsLoading: false,
    curPostLoading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    reset: (state) => {
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // --- Create Post (CRITICAL FIX HERE) ---
      .addCase(createPost.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.loading = false;
        // Spread existing posts and add the new one at the start [index 0]
        state.posts = [action.payload, ...state.posts];
        // Also update user profile posts if they are currently loaded
        if (state.userPosts.length > 0) {
          state.userPosts = [action.payload, ...state.userPosts];
        }
      })
      .addCase(createPost.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // --- Fetch All Posts ---
      .addCase(fetchAllPosts.pending, (state) => {
        state.postsLoading = true;
        state.error = null;
      })
      .addCase(fetchAllPosts.fulfilled, (state, action) => {
        state.posts = action.payload;
        state.postsLoading = false;
      })
      .addCase(fetchAllPosts.rejected, (state, action) => {
        state.error = action.payload;
        state.postsLoading = false;
      })

      // --- Fetch Current Post ---
      .addCase(fetchPostById.pending, (state) => {
        state.curPostLoading = true;
        state.error = null;
      })
      .addCase(fetchPostById.fulfilled, (state, action) => {
        state.curPostLoading = false;
        state.currentPost = action.payload;
      })
      .addCase(fetchPostById.rejected, (state, action) => {
        state.curPostLoading = false;
        state.error = action.payload;
      })

      // --- Fetch Posts by User ---
      .addCase(getUserPosts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getUserPosts.fulfilled, (state, action) => {
        state.userInfo = action.payload.user;
        state.userPosts = action.payload.posts;
        state.loading = false;
      })
      .addCase(getUserPosts.rejected, (state, action) => {
        state.error = action.payload;
        state.loading = false;
      })

      // --- Toggle Like ---
      .addCase(toggleLike.fulfilled, (state, action) => {
        const { postId, liked, totalLikes, userId } = action.payload;
        const post = state.posts.find((p) => p._id === postId);
        if (post) {
          post.likesCount = totalLikes;
          post.likes = post.likes || [];
          if (liked) {
            if (!post.likes.includes(userId)) post.likes.push(userId);
          } else {
            post.likes = post.likes.filter((id) => id !== userId);
          }
        }
      })

      // --- Update Post ---
      .addCase(updatePostThunk.fulfilled, (state, action) => {
        state.loading = false;
        const updated = action.payload;
        state.posts = state.posts.map((p) => p._id === updated._id ? updated : p);
        state.userPosts = state.userPosts.map((p) => p._id === updated._id ? updated : p);
        if (state.currentPost?._id === updated._id) state.currentPost = updated;
      })

      // --- Delete Post ---
      .addCase(deletePostThunk.fulfilled, (state, action) => {
        const { postId } = action.payload;
        state.loading = false;
        state.posts = state.posts.filter((p) => p._id !== postId);
        state.userPosts = state.userPosts.filter((p) => p._id !== postId);
        if (state.currentPost?._id === postId) state.currentPost = null;
      });
  },
});

export const { clearError, reset } = postSlice.actions;
export default postSlice.reducer;