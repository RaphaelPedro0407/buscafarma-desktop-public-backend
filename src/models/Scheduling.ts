import { DataTypes, Model, Optional } from "sequelize";
import { Database } from "../database/Connection";
import { IScheduling } from "../interfaces/IScheduling";
import { SchedulingStatus } from "../enums/Pharmacy/SchedulingStatus";
import { IMedicationItem } from "../interfaces/IMedicationItem";

type SchedulingCreationAttributes = Optional<IScheduling, "id" | "status" | "createdAt" | "pin" | "approvedAt" | "expiresAt">;

export class Scheduling extends Model<IScheduling, SchedulingCreationAttributes> implements IScheduling {
  declare id: string;
  declare idUser: string;
  declare idPharmacy: string;
  declare medications: IMedicationItem[];
  declare createdAt: Date;
  declare approvedAt?: Date;
  declare expiresAt?: Date;
  declare status: SchedulingStatus;
  declare pin: string;

  static initialize(): void {
    Scheduling.init(
      {
        id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
        idUser: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        idPharmacy: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
        medications: { 
          type: DataTypes.JSON,
          allowNull: false,
          defaultValue: []
        },
        createdAt: { 
          type: DataTypes.DATE, 
          allowNull: false,
          defaultValue: DataTypes.NOW 
        },
        approvedAt: { 
          type: DataTypes.DATE, 
          allowNull: true 
        },
        expiresAt: { 
          type: DataTypes.DATE, 
          allowNull: true 
        },
        status: { 
          type: DataTypes.ENUM("pendente", "aprovado", "recusado", "completado", "expirado", "cancelado"), 
          defaultValue: "pendente" 
        },
        pin: { 
          type: DataTypes.STRING(6), 
          allowNull: false,
          defaultValue: () => Math.random().toString().substring(2, 8)
        }
      },
      { sequelize: Database.getInstance(), tableName: "schedulings", timestamps: false }
    );
  }
}