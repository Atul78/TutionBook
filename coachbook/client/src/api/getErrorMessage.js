// Server ka message ho to wahi, warna network/generic error
export default function getErrorMessage(err, t) {
  if (!err.response) return t("errors.network"); // server band ya internet nahi
  return err.response.data?.error || t("errors.generic");
}
