import { Request, Response } from "express";
import { SuccessResponse } from "../utils/Responses/SuccessResponse";
import { ErrorResponse } from "../utils/Responses/ErrorResponse";
import { notificationService } from "../services/NotificationService";
import Logger from "../config/Logger";

class NotificationController {
    static async getUserNotifications(req: Request, res: Response) {
        try {
            const loggedInUser = req.user;
            if (!loggedInUser) {
                return res.status(401).json(ErrorResponse("Usuário não autenticado.", 401));
            }

            const notifications = await notificationService.getUserNotifications(loggedInUser.id);

            return res.status(200).json(SuccessResponse(notifications, "Notificações encontradas!", 200));
        } catch (error) {
            Logger.error("Erro ao buscar notificações do usuário: ", error);
            return res.status(500).json(ErrorResponse("Erro interno do servidor.", 500));
        }
    }

    static async getPharmacyNotifications(req: Request, res: Response) {
        try {
            const loggedInPharmacy = req.pharmacy;
            if (!loggedInPharmacy) {
                return res.status(401).json(ErrorResponse("Farmácia não autenticada.", 401));
            }

            const notifications = await notificationService.getPharmacyNotifications(loggedInPharmacy.id);

            return res.status(200).json(SuccessResponse(notifications, "Notificações encontradas!", 200));
        } catch (error) {
            Logger.error("Erro ao buscar notificações da farmácia: ", error);
            return res.status(500).json(ErrorResponse("Erro interno do servidor.", 500));
        }
    }

    static async markAsRead(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const loggedInUser = req.user || req.pharmacy;
            
            if (!loggedInUser) {
                return res.status(401).json(ErrorResponse("Não autenticado.", 401));
            }

            const notification = await notificationService.markAsRead(id, loggedInUser.id);

            return res.status(200).json(SuccessResponse(notification, "Notificação marcada como lida!", 200));
        } catch (error) {
            Logger.error("Erro ao marcar notificação como lida: ", error);
            return res.status(500).json(ErrorResponse("Erro interno do servidor.", 500));
        }
    }

    static async markAllAsRead(req: Request, res: Response) {
        try {
            const loggedInUser = req.user || req.pharmacy;
            
            if (!loggedInUser) {
                return res.status(401).json(ErrorResponse("Não autenticado.", 401));
            }

            await notificationService.markAllAsRead(loggedInUser.id);

            return res.status(200).json(SuccessResponse(null, "Todas as notificações marcadas como lidas!", 200));
        } catch (error) {
            Logger.error("Erro ao marcar notificações como lidas: ", error);
            return res.status(500).json(ErrorResponse("Erro interno do servidor.", 500));
        }
    }

    static async getUnreadCount(req: Request, res: Response) {
        try {
            const loggedInUser = req.user || req.pharmacy;
            
            if (!loggedInUser) {
                return res.status(401).json(ErrorResponse("Não autenticado.", 401));
            }

            const count = await notificationService.getUnreadCount(loggedInUser.id);

            return res.status(200).json(SuccessResponse({ count }, "Contagem de não lidas!", 200));
        } catch (error) {
            Logger.error("Erro ao contar notificações não lidas: ", error);
            return res.status(500).json(ErrorResponse("Erro interno do servidor.", 500));
        }
    }

    static async deleteNotification(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const loggedInUser = req.user || req.pharmacy;
            
            if (!loggedInUser) {
                return res.status(401).json(ErrorResponse("Não autenticado.", 401));
            }

            await notificationService.deleteNotification(id, loggedInUser.id);

            return res.status(200).json(SuccessResponse(null, "Notificação deletada!", 200));
        } catch (error) {
            Logger.error("Erro ao deletar notificação: ", error);
            return res.status(500).json(ErrorResponse("Erro interno do servidor.", 500));
        }
    }
}

export default NotificationController;