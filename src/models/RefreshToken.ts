import { DataTypes, Model, Optional } from "sequelize";
import { Database } from "../database/Connection";
import { IRefreshToken } from "../interfaces/IRefreshToken";

type RefreshTokenCreationAttributes = Optional<IRefreshToken, "id" | "createdAt">;

export class RefreshToken
  extends Model<IRefreshToken, RefreshTokenCreationAttributes>
  implements IRefreshToken
{
  declare id: string;
  declare userId: string;
  declare pharmacyId: string;
  declare accountType: "user" | "pharmacy";
  declare token: string;
  declare expiresAt: Date;
  declare readonly createdAt: Date;
  declare userAgent: string;
  declare ip: string;

  static initialize(): void {
    RefreshToken.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        userId: {
          type: DataTypes.UUID,
          allowNull: true,
          references: { model: "users", key: "id" },
          onDelete: "CASCADE",
        },
        pharmacyId: {
          type: DataTypes.UUID,
          allowNull: true,
          references: { model: "pharmacys", key: "id" },
          onDelete: "CASCADE",
        },
        accountType: {
          type: DataTypes.ENUM("user", "pharmacy"),
          allowNull: false,
          defaultValue: "user",
        },
        token: {
          type: DataTypes.UUID,
          allowNull: false,
        },
        expiresAt: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        createdAt: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        userAgent: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        ip: {
          type: DataTypes.STRING,
          allowNull: true,
        },
      },
      {
        sequelize: Database.getInstance(),
        tableName: "refreshTokens",
        timestamps: false, 
      }
    );
  }
}