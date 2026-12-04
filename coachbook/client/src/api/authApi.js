import api from "./axios";

export const loginApi = (body) =>
  api.post("/auth/login", body).then((r) => r.data);
export const signupApi = (body) =>
  api.post("/auth/signup", body).then((r) => r.data);
