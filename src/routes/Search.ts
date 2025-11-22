import { Router } from "express";
import SearchController from "../controllers/SearchController";
import StatusController from "../controllers/StatusController";

const router = Router();

router.get("/pesquisar", SearchController.searchMedications);
router.get("/", StatusController.getStatus);

export default router;