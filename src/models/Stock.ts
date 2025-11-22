import { DataTypes, Model, Optional } from "sequelize";
import { Database } from "../database/Connection";
import { IStock } from "../interfaces/IStock";
import { RegulatoryCategory } from "../enums/Medication/RegulatoryCategory";

type StockCreationAttributes = Optional<IStock, "id">;

export class Stock extends Model<IStock, StockCreationAttributes> implements IStock {
    declare id: string;
    declare idPharmacy: string;
    declare idMedication: string;
    declare medicationName: string;
    declare presentation: string;
    declare pharmaceuticalForms: string;
    declare badge: string;
    declare regulatoryCategory: RegulatoryCategory;
    declare activeIngredient: string;
    declare consumeWay: string;
    declare enterpriseName: string;
    declare enterpriseCNPJ: string;
    declare registrationSituation: number;
    declare quantity: number;
    declare reservedQuantity: number;
    declare totalQuantity: number;
    declare price: number;
    declare isPopularPharmacy: boolean;

    static initialize(): void {
        Stock.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },
            idPharmacy: {
                type: DataTypes.UUID,
                allowNull: false,
            },
            idMedication: {
                type: DataTypes.UUID,
                allowNull: false,
            },
            // DADOS DO MEDICAMENTO (ANVISA)
            medicationName: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            presentation: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            pharmaceuticalForms: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            badge: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            regulatoryCategory: {
                type: DataTypes.ENUM(...Object.values(RegulatoryCategory)),
                allowNull: false,
            },
            activeIngredient: {
                type: DataTypes.STRING(1000), // Pode ser longo
                allowNull: false,
            },
            consumeWay: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            enterpriseName: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            enterpriseCNPJ: {
                type: DataTypes.STRING(18),
                allowNull: false,
            },
            registrationSituation: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            quantity: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0,
            },
            reservedQuantity: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0,
            },
            totalQuantity: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 0,
            },
            price: {
                type: DataTypes.FLOAT,
                allowNull: true,
                defaultValue: 0
            },
            isPopularPharmacy: {
                type: DataTypes.BOOLEAN,
                defaultValue: false,
            }
        }, {
            sequelize: Database.getInstance(),
            tableName: "stock",
            timestamps: false,
            underscored: false,
        });
    }
}