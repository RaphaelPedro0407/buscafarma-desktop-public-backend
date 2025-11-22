import { DataTypes, Model, Optional } from "sequelize";
import { Database } from "../database/Connection";
import { IUser } from "../interfaces/IUser";
import bcrypt from "bcryptjs";

type UserCreationAttributes = Optional<
  IUser,
  "id" | "profileImage" | "passwordResetToken" | "createdAt" | "updatedAt"
>;

export class User extends Model<IUser, UserCreationAttributes> implements IUser
{
  declare id: string;
  declare username: string;
  declare email: string;
  declare profileImage?: string;
  declare userPassword: string;
  declare phone: string;
  declare passwordResetToken?: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  async comparePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.userPassword);
  }

  static initialize(): void {
    User.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        username: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true,
        },
        email: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true,
          validate: { isEmail: true },
        },
        profileImage: {
          type: DataTypes.STRING,
          allowNull: true,
          defaultValue: null,
        },
        userPassword: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        phone: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        passwordResetToken: {
          type: DataTypes.STRING,
          allowNull: true,
          defaultValue: null,
        },
        createdAt: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updatedAt: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
      },
      {
        sequelize: Database.getInstance(),
        tableName: "users",
        timestamps: true,
        hooks: {
          beforeCreate: async (user: User) => {
            if (user.userPassword) {
              user.userPassword = await bcrypt.hash(user.userPassword, 10);
            }
          },
          beforeUpdate: async (user: User) => {
            if (user.changed("userPassword")) {
              user.userPassword = await bcrypt.hash(user.userPassword, 10);
            }
          },
        },
      }
    );
  }
}
