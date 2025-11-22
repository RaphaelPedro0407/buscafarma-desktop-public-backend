import { User } from "../models/User";
import { Pharmacy } from "../models/Pharmacy";
import { Stock } from "../models/Stock";
import { Scheduling } from "../models/Scheduling";
import { Notification } from "../models/Notification";
import { RefreshToken } from "../models/RefreshToken";
import { ResetToken } from "../models/ResetToken";

export function initModels(): void {

  User.initialize();
  Pharmacy.initialize();
  Stock.initialize();
  Scheduling.initialize();
  Notification.initialize();
  RefreshToken.initialize();
  ResetToken.initialize();

  // Relacionamentos
  Stock.belongsTo(Pharmacy, { foreignKey: "idPharmacy", as: "pharmacy" });

  Scheduling.belongsTo(User, { foreignKey: "idUser", as: "user" });
  Scheduling.belongsTo(Pharmacy, { foreignKey: "idPharmacy", as: "pharmacy" });

  Notification.belongsTo(User, { foreignKey: "recipientId", as: "recipient" });
  Notification.belongsTo(User, { foreignKey: "senderId", as: "sender" });

  RefreshToken.belongsTo(User, { foreignKey: "userId", as: "user" });
  ResetToken.belongsTo(User, { foreignKey: "userId", as: "user" });
}