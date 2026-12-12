export function flagAgencia(value) {
  return value === "Sí" || value === "Si" || value === "Yes";
}

export function leadSubject(form, agencia) {
  const review = flagAgencia(agencia);
  if (form === "waitlist") {
    return review
      ? "REVISAR — lista de espera auditoría IA, posible agencia (no rechazar automático)"
      : "Lista de espera — auditoría IA — Creative's Den";
  }
  if (form === "auditoria") {
    return review
      ? "REVISAR — auditoría IA, posible agencia (no rechazar automático)"
      : "Nueva solicitud de auditoría IA — Creative's Den";
  }
  return "Nuevo mensaje — Creative's Den";
}
