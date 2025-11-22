import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { ErrorResponse } from "../utils/Responses/Index";
import { userService } from "../services/UserService";
import { pharmacyService } from "../services/PharmacyService";

const SECRET_KEY = process.env.JWT_SECRET as string;

export default function VerifyToken(accountType: "user" | "pharmacy") {
  return async (req: Request, res: Response, next: NextFunction) => {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) return res.status(401).json(ErrorResponse("Token não fornecido", 401));

    let decoded: JwtPayload;
    try {
      decoded = jwt.verify(token, SECRET_KEY) as JwtPayload;
    } catch {
      return res.status(401).json(ErrorResponse("Token inválido ou expirado", 401));
    }

    if (!decoded?.id || !decoded?.type) {
      return res.status(401).json(ErrorResponse("Token malformado", 401));
    }

    const { id, type } = decoded;

    if (type !== accountType) {
      return res.status(403).json(ErrorResponse("Tipo de conta não autorizado para esta rota", 403));
    }

    try {
      if (accountType === "user") {
        const user = await userService.getUserById(id);
        if (!user) return res.status(401).json(ErrorResponse("Usuário não encontrado", 401));
        req.user = user;
      } else {
        const pharmacy = await pharmacyService.getPharmacyById(id);
        if (!pharmacy) return res.status(401).json(ErrorResponse("Farmácia não encontrada", 401));
        req.pharmacy = pharmacy;
      }

      next();
    } catch (error) {
      return res.status(500).json(ErrorResponse("Erro interno ao validar token", 500));
    }
  };
}