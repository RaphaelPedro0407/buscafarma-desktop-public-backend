import { Request, Response } from "express";
import { SuccessResponse } from "../utils/Responses/SuccessResponse";
import { ErrorResponse } from "../utils/Responses/ErrorResponse";
import { pharmacyService } from "../services/PharmacyService";
import { PharmacyDTO } from "../dtos/Pharmacy/PharmacyDTO";
import logger from "../config/Logger";
import { plainToClass } from "class-transformer";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { IPharmacy } from "../interfaces/IPharmacy";
import { authService } from "../services/AuthService";
import { ConsultProfile } from "../dtos/User/ConsultProfile";
import ImageService from "../services/ImageService";
import { ImageTypes } from "../enums/Image/ImageTypes";
import { NotificationService } from "../services/NotificationService";
import { isDataURI } from "class-validator";

class PharmacyController{

    static async register(req: Request, res: Response) {
        try {
            const createPharmacyDTO = plainToInstance(PharmacyDTO, req.body, {
                groups: ["create"],
                enableImplicitConversion: true
            });

            const errors = await validate(createPharmacyDTO, { groups: ["create"] });
            if (errors.length > 0) {
                return res.status(400).json(ErrorResponse(errors.toString(), 400));
            }

            const pharmacy = await pharmacyService.createPharmacy(createPharmacyDTO);

            logger.info(`Farmácia ${pharmacy.pharmacyName} criado.`);

            const response = {
                id: pharmacy.id,
                CNPJ: pharmacy.CNPJ,
                address: pharmacy.address,
                addressNumber: pharmacy.addressNumber,
                location: pharmacy.location,
                CEP: pharmacy.CEP,
                pharmacyName: pharmacy.pharmacyName,
                email: pharmacy.email,
                phone: pharmacy.phone,
                isPharmacy: pharmacy.isPharmacy
            };

            res.status(201).json(SuccessResponse(response, "Farmácia criada com sucesso!", 201));
        } catch (error) {
            logger.error(`Erro ao cadastrar farmácia.`, error);
            res.status(500).json(ErrorResponse("Erro interno do servidor.", 500));
        }
    }

    static async getPharmacyByEmail(req: Request, res: Response) {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json(ErrorResponse("e-mail é obrigatório.", 400));
        }

        const pharmacy = await pharmacyService.getPharmacyByEmail(email);
        if (!pharmacy) {
            return res.status(404).json(ErrorResponse("Farmácia não encontrada.", 404));
        }

        const response = {
            id: pharmacy.id,
            CNPJ: pharmacy.CNPJ,
            pharmacyName: pharmacy.pharmacyName,
            address: pharmacy.address,
            addressNumber: pharmacy.addressNumber,
            location: pharmacy.location,
            CEP: pharmacy.CEP,
            email: pharmacy.email,
            phone: pharmacy.phone,
            profileImage: pharmacy.profileImage,
        };

        return res.status(200).json(SuccessResponse(response, "Perfil da farmácia carregado com sucesso!", 200));

    } catch (error) {
        logger.error("Erro ao buscar informações da farmácia:", error);
        return res.status(500).json(ErrorResponse("Erro interno ao carregar perfil da farmácia.", 500));
    }
  }

    static async getPharmacyByCNPJ(req: Request, res: Response) {
    try {
        const { CNPJ } = req.body;
        if (!CNPJ) {
            return res.status(400).json(ErrorResponse("CPPJ é obrigatório.", 400));
        }

        const pharmacy = await pharmacyService.getPharmacyByCNPJ(CNPJ);
        if (!pharmacy) {
            return res.status(404).json(ErrorResponse("Farmácia não encontrada.", 404));
        }

        const response = {
            id: pharmacy.id,
            CNPJ: pharmacy.CNPJ,
            pharmacyName: pharmacy.pharmacyName,
            address: pharmacy.address,
            addressNumber: pharmacy.addressNumber,
            location: pharmacy.location,
            CEP: pharmacy.CEP,
            email: pharmacy.email,
            phone: pharmacy.phone,
            profileImage: pharmacy.profileImage,
        };

        return res.status(200).json(SuccessResponse(response, "Perfil da farmácia carregado com sucesso!", 200));

    } catch (error) {
        logger.error("Erro ao buscar informações da farmácia:", error);
        return res.status(500).json(ErrorResponse("Erro interno ao carregar perfil da farmácia.", 500));
    }
  }

  static async getPharmacyByCEP(req: Request, res: Response) {
    try {
        const { CEP } = req.body;
        if (!CEP) {
            return res.status(400).json(ErrorResponse("CEP é obrigatório.", 400));
        }

        const pharmacy = await pharmacyService.getPharmacyByCEP(CEP);
        if (!pharmacy) {
            return res.status(404).json(ErrorResponse("Farmácia não encontrada.", 404));
        }

        const response = {
            id: pharmacy.id,
            CNPJ: pharmacy.CNPJ,
            pharmacyName: pharmacy.pharmacyName,
            address: pharmacy.address,
            addressNumber: pharmacy.addressNumber,
            location: pharmacy.location,
            CEP: pharmacy.CEP,
            email: pharmacy.email,
            phone: pharmacy.phone,
            profileImage: pharmacy.profileImage,
        };

        return res.status(200).json(SuccessResponse(response, "Perfil da farmácia carregado com sucesso!", 200));

    } catch (error) {
        logger.error("Erro ao buscar informações da farmácia:", error);
        return res.status(500).json(ErrorResponse("Erro interno ao carregar perfil da farmácia.", 500));
    }
  }


  static async getInfo(req: Request, res: Response) {
    try {
      const loggedInPharmacy = req.pharmacy;

      if (!loggedInPharmacy) {
        return res.status(401).json(ErrorResponse("Farmácia não autenticada.", 401));
      }

      const pharmacy = await pharmacyService.getPharmacyById(loggedInPharmacy.id);
      if (!pharmacy) {
        return res.status(404).json(ErrorResponse("Farmácia não encontrado.", 404));
      }

      const response = {
        id: pharmacy.id,
        CNPJ: pharmacy.CNPJ,
        pharmacyName: pharmacy.pharmacyName,
        address: pharmacy.address,
        addressNumber: pharmacy.addressNumber,
        location: pharmacy.location,
        CEP: pharmacy.CEP,
        email: pharmacy.email,
        phone: pharmacy.phone,
        profileImage: pharmacy.profileImage,
      };

      return res.status(200).json(SuccessResponse(response, "Perfil da farmácia carregado com sucesso!", 200));
    } catch (error) {
      logger.error("Erro ao buscar informações da farmácia:", error);
      return res.status(500).json(ErrorResponse("Erro interno ao carregar perfil da farmácia.", 500));
    }
  }

  static async getPublicPharmacyInfo(req: Request, res: Response) {
    try {
      const { id } = req.query;

      if (!id) {
        return res.status(400).json(ErrorResponse("ID da farmácia é obrigatório.", 400));
      }

     const idString = id.toString();

      const pharmacy = await pharmacyService.getPharmacyById(idString);
      if (!pharmacy) {
        return res.status(404).json(ErrorResponse("Farmácia não encontrada.", 404));
      }

      const publicData = {
        id: pharmacy.id,
        CNPJ: pharmacy.CNPJ,
        pharmacyName: pharmacy.pharmacyName,
        address: pharmacy.address,
        addressNumber: pharmacy.addressNumber,
        CEP: pharmacy.CEP,
        phone: pharmacy.phone,
        profileImage: pharmacy.profileImage,
      };

      return res.status(200).json(
        SuccessResponse(publicData, "Informações públicas da farmácia carregadas!", 200)
      );

    } catch (error) {
      logger.error("Erro ao obter informações públicas da farmácia:", error);
      return res.status(500).json(ErrorResponse("Erro interno ao buscar farmácia.", 500));
    }
  }


  static async edit(req: Request, res: Response) {
    try {
      const loggedInPharmacy = req.pharmacy;
      if (!loggedInPharmacy) {
        return res.status(401).json(ErrorResponse("Farmácia não autenticada.", 401));
      }

      const pharmacyData = plainToClass(PharmacyDTO, req.body);
      const updatedPharmacy = await pharmacyService.updatePharmacy(loggedInPharmacy.id, pharmacyData);

      if (!updatedPharmacy) {
        return res.status(404).json(ErrorResponse("Farmácia não encontrada.", 404));
      }

      const response = {
        id: updatedPharmacy.id,
        CNPJ: updatedPharmacy.CNPJ,
        pharmacyName: updatedPharmacy.pharmacyName,
        address: updatedPharmacy.address,
        addressNumber: updatedPharmacy.addressNumber,
        location: updatedPharmacy.location,
        CEP: updatedPharmacy.CEP,
        email: updatedPharmacy.email,
        phone: updatedPharmacy.phone,
        profileImage: updatedPharmacy.profileImage,
      };

      return res.status(200).json(SuccessResponse(response, "Dados atualizados com sucesso!", 200));
    } catch (error: any) {
      const knownErrors = [
        "Este e-mail já está em uso. Tente outro.",
        "Nenhuma alteração válida detectada.",
        "Farmácia não encontrada",
        "A alteração de e-mail requer verificação.",
        "A alteração de senha requer verificação.",
      ];

      if (knownErrors.includes(error.message)) {
        logger.warn(`Falha ao atualizar farmácia: ${error.message}`);
        return res.status(400).json(ErrorResponse(error.message, 400));
      }

      logger.error("Erro inesperado ao atualizar farmácia:", error);
      return res.status(500).json(ErrorResponse("Erro interno ao atualizar farmácia.", 500));
    }
  }

    static async deletePharmacy(req: Request, res: Response) {
        try {
        const loggedInPharmacy = req.pharmacy;
        if (!loggedInPharmacy) {
            return res.status(401).json(ErrorResponse("Farmácia não autenticada.", 401));
        }

        await pharmacyService.deletePharmacy(loggedInPharmacy.id);
        await authService.deleteRefreshTokens(loggedInPharmacy.id);
        res.clearCookie("refreshToken");

        logger.info(`Farmácia deletada: ${loggedInPharmacy.id}`);

        return res.status(200).json(SuccessResponse(null, "Conta removida com sucesso.", 200));
        } catch (error) {
            
            if (error instanceof Error) {
                logger.error(`Erro ao deletar farmácia: ${error.message}`, error);
            } else {
                logger.error("Erro ao deletar farmácia:", error);
            }
        logger.error("Erro ao deletar farmácia:", error);
        return res.status(500).json(ErrorResponse("Erro interno ao excluir conta.", 500));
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
      const loggedInPharmacy = req.pharmacy;
      if (!loggedInPharmacy) {
        return res.status(401).json(ErrorResponse("Farmácia não autenticada.", 401));
      }

      if (!req.newFilename) {
        return res.status(400).json(ErrorResponse("Nenhum arquivo enviado.", 400));
      }

      const currentProfileImage = await pharmacyService.getPharmacyProfileImage(loggedInPharmacy.id);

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

      await pharmacyService.setPharmacyProfileImage(loggedInPharmacy.id, imageName);

      return res.status(200).json(SuccessResponse(null, successMessage, 200));
    } catch (error) {
      logger.error("Erro ao atualizar a imagem de perfil da farmácia", error);
      return res.status(500).json(ErrorResponse("Erro ao atualizar a imagem de perfil", 500));
    }
  }


}

export default PharmacyController;