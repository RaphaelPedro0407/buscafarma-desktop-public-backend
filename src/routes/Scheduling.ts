import { Router } from "express";
import SchedulingController from "../controllers/SchedulingController";
import VerifyToken from "../middlewares/Auth";

const router = Router();

router.post("/agendamento/solicitar", VerifyToken("user"), SchedulingController.requestScheduling);
router.put("/agendamento/cancelar", VerifyToken("user"), SchedulingController.cancelSchedulingByUser);
router.get("/agendamento/meus-agendamentos", VerifyToken("user"), SchedulingController.getUserSchedulings);

router.put("/farmacia/gerenciar-agendamento", VerifyToken("pharmacy"), SchedulingController.manageSchedulingsByPharmacy);
router.get("/farmacia/agendamentos", VerifyToken("pharmacy"), SchedulingController.getPharmacySchedulings);

router.get("/agendamento/data", VerifyToken("pharmacy"), SchedulingController.getSchedulingsByDate);
router.get("/agendamento/pin/:pin", SchedulingController.getSchedulingByPin);

export default router;