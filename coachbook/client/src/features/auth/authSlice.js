import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

// App khulte hi token se user + center wapas laata hai (refresh ke baad bhi login bana rahe)
export const fetchMe = createAsyncThunk(
  "auth/fetchMe",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/auth/me");
      return data; // { user, center }
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || "Error");
    }
  },
);

const token = localStorage.getItem("token");

const authSlice = createSlice({
  name: "auth",
  initialState: {
    token,
    user: null,
    center: null,
    loading: !!token, // token hai to user load hone tak "loading"
  },
  reducers: {
    // Login/signup ke response se call hoga: { token, user, center }
    setCredentials(state, { payload }) {
      state.token = payload.token;
      state.user = payload.user;
      state.center = payload.center;
      state.loading = false;
      localStorage.setItem("token", payload.token); // MVP ke liye yahin rakha hai
    },
    logout(state) {
      state.token = null;
      state.user = null;
      state.center = null;
      state.loading = false;
      localStorage.removeItem("token");
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMe.fulfilled, (state, { payload }) => {
        state.user = payload.user;
        state.center = payload.center;
        state.loading = false;
      })
      .addCase(fetchMe.rejected, (state) => {
        state.token = null;
        state.user = null;
        state.center = null;
        state.loading = false;
        localStorage.removeItem("token");
      });
  },
});

export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
