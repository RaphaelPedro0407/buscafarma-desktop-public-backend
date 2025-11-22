import { DataTypes, Model, Optional } from "sequelize";
import { Database } from "../database/Connection";
import { INotification } from "../interfaces/INotification";

type NotificationCreationAttributes = Optional<INotification, "id">;

export class Notification extends Model<INotification, NotificationCreationAttributes> implements INotification {
    declare id: string;
    declare recipientId: string;
    declare recipientType: 'user' | 'pharmacy'; // ADICIONE ESTE CAMPO
    declare senderId: string;
    declare message: string;
    declare createdAt: Date;
    declare isRead: boolean;
    
    static initialize(): void {
        Notification.init({
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },
            recipientId: {
                type: DataTypes.UUID,
                allowNull: false,
            },
            recipientType: {
                type: DataTypes.ENUM('user', 'pharmacy'),
                allowNull: false,
            },
            senderId: {
                type: DataTypes.UUID,
                allowNull: true
            },
            message: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
            isRead: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: false,
            },
        }, {
            sequelize: Database.getInstance(),
            tableName: "notifications", // Mude para lowercase
            timestamps: false,
        });
    }
}