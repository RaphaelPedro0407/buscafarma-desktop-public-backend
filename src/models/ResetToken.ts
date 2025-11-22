import { DataTypes, Model, Optional } from "sequelize";
import { Database } from "../database/Connection";
import { IResetToken } from "../interfaces/IResetToken"; 
import { ResetTypes } from "../enums/User/ResetTypes";

type ResetTokenCreationAttributes = Optional<IResetToken, "id">;

export class ResetToken extends Model<IResetToken, ResetTokenCreationAttributes> implements IResetToken {
  declare id: string;
  declare userId: string;
  declare pharmacyId: string;
  declare accountType: "user" | "pharmacy";
  declare token: string;
  declare expiresAt: Date;
  declare userAgent: string;
  declare ip: string;
  declare type: ResetTypes;

  static initialize(): void {
    ResetToken.init(
      {
        id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
        userId: { type: DataTypes.UUID, allowNull: true, onDelete: "CASCADE" },
        pharmacyId: { type: DataTypes.UUID, allowNull: true, onDelete: "CASCADE" },
        accountType: { type: DataTypes.ENUM("user", "pharmacy"), allowNull: false, defaultValue: "user",},
        token: { type: DataTypes.UUID, allowNull: false },
        expiresAt: { type: DataTypes.DATE, allowNull: false },
        userAgent: { type: DataTypes.STRING, allowNull: true },
        ip: { type: DataTypes.STRING, allowNull: true },
        type: DataTypes.ENUM(...Object.values(ResetTypes)),
      },
      {
        sequelize: Database.getInstance(),
        tableName: "resetTokens",
        timestamps: false,
        underscored: false,
      }
    );
  }
}
