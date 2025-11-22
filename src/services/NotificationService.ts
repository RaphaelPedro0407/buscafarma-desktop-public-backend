import { NotificationDTO } from "../dtos/Notification/NotificationDTO";
import { INotification } from "../interfaces/INotification";
import { Notification } from "../models/Notification";
import { BadRequestError } from "../errors/AppError";
import Logger from "../config/Logger";

export class NotificationService {
  public async createNotification(data: NotificationDTO): Promise<Notification> {
    const notification = await Notification.create({
      recipientId: data.recipientId,
      recipientType: data.recipientType,
      senderId: data.senderId,
      message: data.message,
      isRead: data.isRead ?? false,
      createdAt: new Date(),
    });

    return notification;
  }
  
  public async notifySystem(recipientId: string, recipientType: 'user' | 'pharmacy', message: string): Promise<Notification> {
    return this.createNotification({
      recipientId,
      recipientType,
      senderId: "system",
      message,
      isRead: false,
    });
  }

  public async notifyUserToPharmacy(userId: string, pharmacyId: string, message: string): Promise<Notification> {
    return this.createNotification({
      recipientId: pharmacyId,
      recipientType: 'pharmacy',
      senderId: userId,
      message,
      isRead: false,
    });
  }

  public async notifyPharmacyToUser(pharmacyId: string, userId: string, message: string): Promise<Notification> {
    return this.createNotification({
      recipientId: userId,
      recipientType: 'user',
      senderId: pharmacyId,
      message,
      isRead: false,
    });
  }
  
  public async getUserNotifications(userId: string): Promise<Notification[]> {
    return await Notification.findAll({
      where: { recipientId: userId },
      order: [['createdAt', 'DESC']]
    });
  }

  public async getPharmacyNotifications(pharmacyId: string): Promise<Notification[]> {
    return await Notification.findAll({
      where: { recipientId: pharmacyId },
      order: [['createdAt', 'DESC']]
    });
  }

  public async markAsRead(notificationId: string, recipientId: string): Promise<Notification> {
    const notification = await Notification.findOne({
      where: { 
        id: notificationId, 
        recipientId: recipientId 
      }
    });

    if (!notification) {
      throw new BadRequestError("Notificação não encontrada.");
    }

    notification.isRead = true;
    await notification.save();

    return notification;
  }

  public async markAllAsRead(recipientId: string): Promise<void> {
    await Notification.update(
      { isRead: true },
      { 
        where: { 
          recipientId: recipientId,
          isRead: false 
        } 
      }
    );
  }

  public async getUnreadCount(recipientId: string): Promise<number> {
    return await Notification.count({
      where: { 
        recipientId: recipientId,
        isRead: false 
      }
    });
  }

  public async deleteNotification(notificationId: string, recipientId: string): Promise<void> {
    const notification = await Notification.findOne({
      where: { 
        id: notificationId, 
        recipientId: recipientId 
      }
    });

    if (!notification) {
      throw new BadRequestError("Notificação não encontrada.");
    }

    await notification.destroy();
  }
}

export const notificationService = new NotificationService();