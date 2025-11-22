import { DataTypes, Model, Optional } from "sequelize";
import { Database } from "../database/Connection";
import { IPharmacy } from "../interfaces/IPharmacy";
import bcrypt from "bcryptjs";

type PharmacyCreationAttributes = Optional<IPharmacy, "id" | "profileImage" | "passwordResetToken" | "createdAt" | "updatedAt">;

export class Pharmacy extends Model<IPharmacy, PharmacyCreationAttributes> implements IPharmacy {
  declare id: string;
  declare CNPJ: string;
  declare pharmacyName: string;
  declare address: string;
  declare addressNumber: number;
  declare location: { type: "Point"; coordinates: [number, number] };
  declare CEP: string;
  declare isPharmacy: boolean;
  declare email: string;
  declare phone: string;
  declare profileImage?: string;
  declare pharmacyPassword: string;
  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
  declare passwordResetToken?: string;

  async comparePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.pharmacyPassword);
  }

  static initialize(): void {
    Pharmacy.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        CNPJ: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true,
        },
        pharmacyName: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        address: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        addressNumber: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        CEP: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        location: {
          type: DataTypes.GEOMETRY("POINT"),
          allowNull: false,
        },
        isPharmacy: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        email: {
          type: DataTypes.STRING,
          allowNull: false,
          unique: true,
          validate: { isEmail: true },
        },
        phone: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        profileImage: {
          type: DataTypes.STRING,
          allowNull: true,
          defaultValue: null,
        },
        pharmacyPassword: {
          type: DataTypes.STRING,
          allowNull: false,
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
        passwordResetToken: {
          type: DataTypes.STRING,
          allowNull: true,
          defaultValue: null,
        },
      },
      {
        sequelize: Database.getInstance(),
        tableName: "pharmacys",
        timestamps: true,
        hooks: {
          beforeCreate: async (pharmacy: Pharmacy) => {
            if (pharmacy.pharmacyPassword) {
              pharmacy.pharmacyPassword = await bcrypt.hash(pharmacy.pharmacyPassword, 10);
            }
          },
          beforeUpdate: async (pharmacy: Pharmacy) => {
            if (pharmacy.changed("pharmacyPassword")) {
              pharmacy.pharmacyPassword = await bcrypt.hash(pharmacy.pharmacyPassword, 10);
            }
          },
        },
      }
    );
  }
}