export interface IRefreshToken{
  id: string;
  userId?: string;
  pharmacyId?: string;
  accountType: "user" | "pharmacy";
  token: string;
  expiresAt: Date;
  createdAt: Date;
  userAgent: string;
  ip: string;
}
