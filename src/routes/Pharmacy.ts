import { Router } from "express";
import PharmacyController from "../controllers/PharmacyController";
import VerifyToken from "../middlewares/Auth";
import { ValidateRequest } from "../middlewares/ValidateRequest";
import JsonRequiredMiddleware from "../middlewares/JsonRequired";
import { PharmacyDTO } from "../dtos/Pharmacy/PharmacyDTO";
import pharmacyProfileUpload from "../config/MulterPharmacy";

const router = Router();

router.post(
  "/cadastrar",
  JsonRequiredMiddleware,
  ValidateRequest(PharmacyDTO, ["create"]),
  PharmacyController.register
);

router.put(
  "/editar",
  VerifyToken("pharmacy"),
  JsonRequiredMiddleware,
  ValidateRequest(PharmacyDTO, ["update"]),
  PharmacyController.edit
);

router.get("/minha-conta", VerifyToken("pharmacy"), PharmacyController.getInfo);
router.get("/detalhes-farmacia", PharmacyController.getPublicPharmacyInfo);
router.get("/buscar-CEP", VerifyToken("pharmacy"), PharmacyController.getPharmacyByCEP);
router.get("/buscar-CNPJ", VerifyToken("pharmacy"), PharmacyController.getPharmacyByCNPJ);
router.get("/buscar-email", VerifyToken("pharmacy"), PharmacyController.getPharmacyByEmail);

router.delete("/deletar", VerifyToken("pharmacy"), PharmacyController.deletePharmacy);

router.get(
  "/perfil/:imageId",
  PharmacyController.getProfileImage
);

router.post(
  "/enviar-perfil",
  VerifyToken("pharmacy"),
  pharmacyProfileUpload.single("image"),
  PharmacyController.setProfileImage
);

export default router;