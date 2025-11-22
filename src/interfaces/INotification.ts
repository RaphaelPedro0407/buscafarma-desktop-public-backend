export interface INotification {
  id: string;
  recipientId: string;
  recipientType: 'user' | 'pharmacy';
  senderId?: string;
  message: string;
  createdAt: Date;
  isRead: boolean;
}