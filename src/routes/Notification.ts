import { Router } from "express";
import NotificationController from "../controllers/NotificationController";
import VerifyToken from "../middlewares/Auth";

const router = Router();

// usuario
router.get("/usuario/notificacoes", VerifyToken("user"), NotificationController.getUserNotifications);
router.put("/usuario/notificacoes/marcar-lida/:id", VerifyToken("user"), NotificationController.markAsRead);
router.put("/usuario/notificacoes/marcar-todas-lidas", VerifyToken("user"), NotificationController.markAllAsRead);
router.get("/usuario/notificacoes/nao-lidas", VerifyToken("user"), NotificationController.getUnreadCount);
router.delete("/usuario/notificacoes/:id", VerifyToken("user"), NotificationController.deleteNotification);

// farmacia
router.get("/farmacia/notificacoes", VerifyToken("pharmacy"), NotificationController.getPharmacyNotifications);
router.put("/farmacia/notificacoes/marcar-lida/:id", VerifyToken("pharmacy"), NotificationController.markAsRead);
router.put("/farmacia/notificacoes/marcar-todas-lidas", VerifyToken("pharmacy"), NotificationController.markAllAsRead);
router.get("/farmacia/notificacoes/nao-lidas", VerifyToken("pharmacy"), NotificationController.getUnreadCount);
router.delete("/farmacia/notificacoes/:id", VerifyToken("pharmacy"), NotificationController.deleteNotification);

export default router;