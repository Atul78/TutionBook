import api from "./axios";

export const getBatches = (all = false) =>
  api.get("/batches", { params: all ? { all: true } : {} }).then((r) => r.data);

export const createBatch = (body) =>
  api.post("/batches", body).then((r) => r.data);

export const updateBatch = (id, body) =>
  api.patch(`/batches/${id}`, body).then((r) => r.data);
