import { Request, Response } from "express";
import { plainToInstance, plainToClass } from "class-transformer";
import { validate } from "class-validator";
import bcrypt from "bcryptjs";

import { SuccessResponse } from "../utils/Responses/SuccessResponse";
import { ErrorResponse } from "../utils/Responses/ErrorResponse";
import { userService } from "../services/UserService";
import { authService } from "../services/AuthService";
import { UserDTO } from "../dtos/User/UserDTO";
import { ConsultProfile } from "../dtos/User/ConsultProfile";
import ImageService from "../services/ImageService";
import { ImageTypes } from "../enums/Image/ImageTypes";
import logger from "../config/Logger";
import { create } from "domain";

class UserController {
  static async register(req: Request, res: Response) {
    try {
      const createUserDTO = plainToInstance(UserDTO, req.body, {
        groups: ["create"],
        enableImplicitConversion: true,
      });

      const errors = await validate(createUserDTO, { groups: ["create"] });
      if (errors.length > 0) {
        logger.warn("Tentativa de cadastro com dados inválidos", { errors });
        return res
          .status(400)
          .json(ErrorResponse("Dados inválidos para cadastro.", 400));
      }

      const user = await userService.createUser(createUserDTO);
      logger.info(`Usuário criado com sucesso: ${user.username} (${user.email})`);

      const response = {
        id: user.id,
        username: user.username,
        email: user.email,
        phone: user.phone,
      };

      return res
        .status(201)
        .json(SuccessResponse(response, "Usuário registrado com sucesso!", 201));
    } catch (error) {
      logger.error("Erro ao registrar usuário:", error);
      return res
        .status(500)
        .json(ErrorResponse("Erro interno ao registrar usuário.", 500));
    }
  }

  static async edit(req: Request, res: Response) {
    try {
      const loggedInUser = req.user;
      if (!loggedInUser) {
        return res
          .status(401)
          .json(ErrorResponse("Usuário não autenticado.", 401));
      }

      const userData = plainToClass(UserDTO, req.body);
      const updatedUser = await userService.updateUser(loggedInUser.id, userData);

      if (!updatedUser) {
        return res
          .status(404)
          .json(ErrorResponse("Usuário não encontrado.", 404));
      }

      const response = {
        id: updatedUser.id,
        username: updatedUser.username,
        email: updatedUser.email,
        phone: updatedUser.phone,
      };

      return res
        .status(200)
        .json(SuccessResponse(response, "Dados atualizados com sucesso!", 200));
    } catch (error: any) {
      const knownErrors = [
        "Este e-mail já está em uso. Tente outro.",
        "Nenhuma alteração válida detectada.",
        "Usuário não encontrado",
        "A alteração de e-mail requer verificação.",
        "A alteração de senha requer verificação.",
      ];

      if (knownErrors.includes(error.message)) {
        logger.warn(`Falha ao atualizar usuário: ${error.message}`);
        return res.status(400).json(ErrorResponse(error.message, 400));
      }

      logger.error("Erro inesperado ao atualizar usuário:", error);
      return res
        .status(500)
        .json(ErrorResponse("Erro interno ao atualizar usuário.", 500));
    }
  }

  static async changePassword(req: Request, res: Response) {
    try {
      const loggedInUser = req.user;
      if (!loggedInUser) {
        return res.status(401).json(ErrorResponse("Usuário não autenticado.", 401));
      }

      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json(ErrorResponse("Senha atual e nova senha são obrigatórias.", 400));
      }

      await userService.updateUserPassword(loggedInUser.id, newPassword);

      logger.info(`Senha alterada com sucesso para o usuário: ${loggedInUser.id}`);

      return res.status(200).json(SuccessResponse(null, "Senha alterada com sucesso!", 200));
    } catch (error: any) {
      const knownErrors = [
        "Senha atual incorreta",
        "A nova senha não pode ser igual à senha atual",
        "Usuário não encontrado"
      ];

      if (knownErrors.includes(error.message)) {
        logger.warn(`Falha ao alterar senha: ${error.message}`);
        return res.status(400).json(ErrorResponse(error.message, 400));
      }

      logger.error("Erro inesperado ao alterar senha:", error);
      return res.status(500).json(ErrorResponse("Erro interno ao alterar senha.", 500));
    }
  }

  static async getInfo(req: Request, res: Response) {
    try {
      const loggedInUser = req.user;
      if (!loggedInUser) {
        return res
          .status(401)
          .json(ErrorResponse("Usuário não autenticado.", 401));
      }

      const user = await userService.getUserById(loggedInUser.id);
      if (!user) {
        return res
          .status(404)
          .json(ErrorResponse("Usuário não encontrado.", 404));
      }

      const response = {
        id: user.id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        profileImage: user.profileImage,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        
      };

      return res
        .status(200)
        .json(SuccessResponse(response, "Perfil carregado com sucesso!", 200));
    } catch (error) {
      logger.error("Erro ao buscar informações do usuário:", error);
      return res
        .status(500)
        .json(ErrorResponse("Erro interno ao carregar perfil.", 500));
    }
  }

  static async deleteUser(req: Request, res: Response) {
    try {
      const loggedInUser = req.user;
      if (!loggedInUser) {
        return res
          .status(401)
          .json(ErrorResponse("Usuário não autenticado.", 401));
      }

      await userService.deleteUser(loggedInUser.id);
      await authService.deleteRefreshTokens(loggedInUser.id);
      res.clearCookie("refreshToken");

      logger.info(`Usuário deletado: ${loggedInUser.id}`);

      return res
        .status(200)
        .json(SuccessResponse(null, "Conta removida com sucesso.", 200));
    } catch (error) {
      logger.error("Erro ao deletar usuário:", error);
      return res
        .status(500)
        .json(ErrorResponse("Erro interno ao excluir conta.", 500));
    }
  }

    static async getProfileImage(req: Request, res: Response) {
    try {
      const consultUserDto = plainToClass(ConsultProfile, req.params);

      const route = await ImageService.getImage(
        consultUserDto.imageId,
        ImageTypes.PROFILE
      );

      res.status(200).sendFile(route);
    } catch (error) {
      logger.error("Erro ao consultar a imagem de perfil do usuário", error);
      res
        .status(500)
        .json(
          ErrorResponse("Erro ao consultar a imagem de perfil usuário", 500)
        );
    }
  }

  static async setProfileImage(req: Request, res: Response) {
    try {
      const loggedInUser = req.user;
      if (!loggedInUser) {
        return res.status(401).json(ErrorResponse("Usuário não autenticado.", 401));
      }

      if (!req.newFilename) {
        return res.status(400).json(ErrorResponse("Nenhum arquivo enviado.", 400));
      }

      const currentProfileImage = await userService.getUserProfileImage(loggedInUser.id);

      let successMessage = "Imagem de perfil criada com sucesso";

      if (currentProfileImage) {
        try {
          await ImageService.deleteImage(currentProfileImage, ImageTypes.PROFILE);
          successMessage = "Imagem de perfil atualizada com sucesso";
        } catch (deleteError) {
          logger.warn("Não foi possível deletar imagem anterior:", deleteError);
        }
      }

      const imageName = req.newFilename;

      await userService.setUserProfileImage(loggedInUser.id, imageName);

      return res.status(200).json(SuccessResponse(null, successMessage, 200));
    } catch (error) {
      logger.error("Erro ao atualizar a imagem de perfil do usuário", error);
      return res.status(500).json(ErrorResponse("Erro ao atualizar a imagem de perfil", 500));
    }
  }
}

export default UserController;