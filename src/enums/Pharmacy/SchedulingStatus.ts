export enum SchedulingStatus {
  PENDING = "pendente",     // Pendente de aprovação
  APPROVED = "aprovado",    // Aceito pela farmácia
  REJECTED = "recusado",    // Recusado pela farmácia  
  COMPLETED = "completado", // Retirado pelo usuário
  EXPIRED = "expirado",     // Passou do prazo
  CANCELLED = "cancelado"   // Cancelado pelo usuário
}