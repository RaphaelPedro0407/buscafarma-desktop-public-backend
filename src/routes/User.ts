import { Router } from "express";
import StatusController from "../controllers/StatusController";
import UserController from "../controllers/UserController";
import { ValidateRequest } from "../middlewares/ValidateRequest";
import { UserDTO } from "../dtos/User/UserDTO";
import VerifyToken from "../middlewares/Auth";
import JsonRequiredMiddleware from "../middlewares/JsonRequired";
import imageProfileUpload from "../config/MulterProfile";

const router = Router();

router.get("/", StatusController.getStatus);

router.delete("/usuario/deletar", VerifyToken("user"), UserController.deleteUser);

router.put(
  "/usuario/editar",
  VerifyToken("user"),
  JsonRequiredMiddleware,
  ValidateRequest(UserDTO, ["update"]),
  UserController.edit
);

router.get("/usuario/conta", VerifyToken("user"), UserController.getInfo);

router.post(
  "/usuario/cadastrar",
  JsonRequiredMiddleware,
  ValidateRequest(UserDTO, ["create"]),
  UserController.register
);

router.get(
  "/usuario/perfil/:imageId",
  //VerifyToken("user"),
  UserController.getProfileImage
);

router.post(
  "/usuario/enviar-perfil",
  VerifyToken("user"),
  imageProfileUpload.single("image"),
  UserController.setProfileImage
);

export default router;