import { Router } from "express";
import MedicationController from "../controllers/MedicationController";
import VerifyToken from "../middlewares/Auth";
import JsonRequiredMiddleware from "../middlewares/JsonRequired";

const router = Router();

router.get("/processo/:processNumber", MedicationController.getMedicationByProcessNumber); //sempre em primeiro
router.get("/:endpoint?", MedicationController.searchByTerm);
export default router;