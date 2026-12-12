export function auditMode(taken, cap = 10) {
  const spots = Number(taken);
  const limit = Number(cap);
  if (!Number.isFinite(spots) || spots < 0) {
    throw new Error("AUDIT_SPOTS_TAKEN must be a real count");
  }
  if (!Number.isFinite(limit) || limit < 1) {
    throw new Error("AUDIT_SPOTS_CAP must be at least 1");
  }
  return spots >= limit ? "waitlist" : "open";
}
