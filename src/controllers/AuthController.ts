import { Request, Response } from "express";
import { plainToClass } from "class-transformer";
import bcrypt from "bcryptjs";

import { SuccessResponse } from "../utils/Responses/SuccessResponse";
import { ErrorResponse } from "../utils/Responses/ErrorResponse";
import logger from "../config/Logger";

import { UserDTO } from "../dtos/User/UserDTO";
import { userService } from "../services/UserService";
import { pharmacyService } from "../services/PharmacyService";
import { authService } from "../services/AuthService";
import { EmailService } from "../services/EmailService";

import { RefreshToken } from "../models/RefreshToken";
import { ResetToken } from "../models/ResetToken";
import { ResetTypes } from "../enums/User/ResetTypes";
import { PharmacyDTO } from "../dtos/Pharmacy/PharmacyDTO";
import { User } from "../models/User";
import { Pharmacy } from "../models/Pharmacy";

function respond(res: Response, status: number, data: any, message: string) {
  const body =
    status >= 400
      ? ErrorResponse(message, status)
      : SuccessResponse(data, message, status);
  return res.status(status).json(body);
}

class AuthController {
  static async login(req: Request, res: Response) {
    try {
      const { email, userPassword, type} = req.body;

      if (!email || !userPassword)
        return respond(res, 400, null, "Credenciais não fornecidas");

      if (type !== "user" && type !== "pharmacy")
        return res.status(400).json(ErrorResponse("Tipo de conta inválido."));

      const account = type === "user"
        ? await userService.getUserByEmail(email)
        : await pharmacyService.getPharmacyByEmail(email);

      if (!account)
        return respond(res, 404, null, `${type === "user" ? "Usuário" : "Farmácia"} não encontrado(a)`);

      const validPassword = await bcrypt.compare(
        userPassword, 
        type === "user" ? (account as User).userPassword : (account as Pharmacy).pharmacyPassword
      );

      if (!validPassword)
        return respond(res, 401, null, "Senha incorreta");

      const tokens = await authService.createTokens(
        account.id,
        type,
        req.headers["user-agent"] || "unknown",
        req.ip || "0.0.0.0"
      );

      res.cookie("refreshToken", tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      const payload: IAccountPayload = type === "user"
        ? {
            id: account.id,
            username: (account as User).username,
            email: account.email,
            accountType: type,
          }
        : {
            id: account.id,
            pharmacyName: (account as Pharmacy).pharmacyName,
            email: account.email,
            accountType: type,
          };

      return respond(res, 200, { ...payload, token: tokens.accessToken }, "Login bem-sucedido");
          } catch (error) {
              logger.error("Erro no login:", error);
              return respond(res, 500, null, "Erro interno no login");
          }
        }

  static async refresh(req: Request, res: Response) {
    try {
      const refreshToken = req.cookies.refreshToken;
      if (!refreshToken) return respond(res, 401, null, "Token não fornecido");

      const storedToken = await RefreshToken.findOne({ where: { token: refreshToken } });
      if (!storedToken) return respond(res, 401, null, "Token inválido");

      if (storedToken.expiresAt < new Date()) {
        await authService.deleteRefreshToken(storedToken.token);
        return respond(res, 401, null, "Token expirado");
      }

      const accountType = storedToken.accountType as "user" | "pharmacy";

      const account = accountType === "user"
        ? await userService.getUserById(storedToken.userId.toString())
        : await pharmacyService.getPharmacyById(storedToken.userId.toString());

      if (!account) {
        await authService.deleteRefreshToken(storedToken.token);
        return respond(res, 404, null, `${accountType === "user" ? "Usuário" : "Farmácia"} não encontrado`);
      }

      const newTokens = await authService.createTokens(
        account.id,
        accountType,
        req.headers["user-agent"] || "unknown",
        req.ip || "0.0.0.0"
      );

      res.cookie("refreshToken", newTokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      await authService.deleteRefreshToken(storedToken.token);

      const responseData = accountType === "user"
        ? {
            id: account.id,
            username: (account as User).username,
            email: account.email,
            accountType: accountType,
            token: newTokens.accessToken 
          }
        : {
            id: account.id,
            pharmacyName: (account as Pharmacy).pharmacyName,
            email: account.email,
            accountType: accountType,
            token: newTokens.accessToken 
          };

      return res.status(200).json({
        success: true,
        message: "Token atualizado com sucesso",
        statusCode: 200,
        data: responseData 
      });

    } catch (error) {
      logger.error("Erro ao atualizar token:", error);
      return respond(res, 401, null, "Não autorizado");
    }
  }


  static async logout(req: Request, res: Response) {
    try {
      const refreshToken = req.cookies.refreshToken;
      if (refreshToken) await authService.deleteRefreshToken(refreshToken);

      res.clearCookie("refreshToken");
      return respond(res, 200, null, "Usuário desconectado com sucesso");
    } catch (error) {
      logger.error("Erro ao fazer logout:", error);
      return respond(res, 500, null, "Erro ao tentar deslogar");
    }
  }

  static async requestResetInfo(req: Request, res: Response) {
    try {
      const { accountType, resetType, email } = req.body;

      if (!accountType || (accountType !== "user" && accountType !== "pharmacy"))
        return respond(res, 400, null, "Tipo de conta inválido");

      const account = accountType === "user"
        ? await userService.getUserByEmail(email)
        : await pharmacyService.getPharmacyByEmail(email);

      if (!account)
        return respond(res, 404, null, `${accountType === "user" ? "Usuário" : "Farmácia"} não encontrado`);

      const token = await authService.createResetToken(
        account.id,
        accountType,
        req.headers["user-agent"] || "unknown",
        req.ip || "0.0.0.0",
        resetType
      );

      const link = resetType === ResetTypes.PASSWORD
        ? `https://buscafarma.techgonz.com.br/auth/reset-pass?token=${token}`
        : `https://buscafarma.techgonz.com.br/auth/email/reset?token=${token}`;

      const name = accountType === "user" ? (account as User).username : (account as Pharmacy).pharmacyName;

      if (resetType === ResetTypes.PASSWORD) {
        await EmailService.sendPasswordResetEmail(account.email, name, link);
      } else {
        await EmailService.sendEmailResetEmail(account.email, name, link);
      }

      return respond(res, 200, null, "E-mail de redefinição enviado");
    } catch (error) {
      logger.error("Erro ao criar token de redefinição:", error);
      return respond(res, 500, null, "Erro ao criar token de redefinição");
    }
  }



  static async resetUserInfo(type: ResetTypes, req: Request, res: Response) {
    try {
      const userData = plainToClass(UserDTO, req.body);
      const storedToken = await ResetToken.findOne({ where: { token: userData.resetToken } });

      if (!storedToken || storedToken.type !== type)
        return respond(res, 401, null, "Token inválido");

      const user = await userService.getUserById(storedToken.userId.toString());
      if (!user) return respond(res, 404, null, "Usuário não encontrado");

      if (type === ResetTypes.PASSWORD) {
        if (!userData.userPassword)
          return respond(res, 400, null, "Senha não fornecida");

        const samePass = await user.comparePassword(userData.userPassword);
        if (samePass)
          return respond(res, 400, null, "Essa senha já está sendo utilizada");

        await userService.updateUserPassword(user.id, userData.userPassword);
      }

      if (type === ResetTypes.EMAIL) {
        if (!userData.email)
          return respond(res, 400, null, "E-mail não fornecido");

        const alreadyUsed = await userService.getUserByEmail(userData.email);
        if (alreadyUsed)
          return respond(res, 400, null, "E-mail já em uso");

        await userService.updateUserEmail(user.id, userData.email);
      }

      await authService.deleteToken(storedToken.token);
      await authService.deleteRefreshTokens(user.id); 

      return respond(res, 200, { id: user.id, email: user.email }, "Informações atualizadas com sucesso");
    } catch (error) {
      logger.error("Erro ao atualizar informações do usuário:", error);
      return respond(res, 500, null, "Erro ao atualizar informações do usuário");
    }
  }
}

export default AuthController;