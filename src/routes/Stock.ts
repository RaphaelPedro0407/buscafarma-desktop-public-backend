import { Router } from "express";
import StockController from "../controllers/StockController";
import { ValidateRequest } from "../middlewares/ValidateRequest";
import { StockDTO } from "../dtos/Stock/StockDTO";
import VerifyToken from "../middlewares/Auth";
import JsonRequiredMiddleware from "../middlewares/JsonRequired";

const router = Router();

router.get("/estoque/meu-estoque", VerifyToken("pharmacy") ,StockController.getStockByPharmacy);

router.get(
    "/estoque/buscar-estoque-medicamento",  
    StockController.getStockByIdPublic
);

router.get("/estoque/:id",StockController.getStockByPharmacyPublic);

router.delete("/estoque/deletar/:id", VerifyToken("pharmacy"), StockController.deleteStock);

router.put(
  "/estoque/editar-estoque/:id",
  VerifyToken("pharmacy"),
  JsonRequiredMiddleware,
  ValidateRequest(StockDTO, ["update"]),
  StockController.updateStock
);

router.get(
    "/estoque/buscar-medicamento-estoque/:id", 
    VerifyToken("pharmacy"), 
    StockController.getStockByMedication
);

router.post(
  "/estoque/registrar-medicamento",
  VerifyToken("pharmacy"),
  JsonRequiredMiddleware,
  ValidateRequest(StockDTO, ["create"]),
  StockController.registerStock
);

export default router;