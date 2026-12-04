import api from "./axios";

export const getAttendance = ({ batchId, date }) =>
  api.get("/attendance", { params: { batchId, date } }).then((r) => r.data);

// body: { batchId, date, absentIds: [] }
export const saveAttendance = (body) =>
  api.put("/attendance", body).then((r) => r.data);
