import { ResetTypes } from "../enums/User/ResetTypes";

export interface IResetToken {
  id: string;
  userId?: string;
  pharmacyId?: string;
  accountType: "user" | "pharmacy";
  token: string;
  expiresAt: Date;
  userAgent: string;
  ip: string;
  type: ResetTypes
}
