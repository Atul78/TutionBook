import api from "./axios";

// params: { batchId?, search?, all? }
export const getStudents = (params) =>
  api.get("/students", { params }).then((r) => r.data);

export const createStudent = (body) =>
  api.post("/students", body).then((r) => r.data);

export const updateStudent = (id, body) =>
  api.patch(`/students/${id}`, body).then((r) => r.data);
