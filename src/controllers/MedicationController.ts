import { Request, Response } from "express";
import { SuccessResponse } from "../utils/Responses/SuccessResponse";
import { ErrorResponse } from "../utils/Responses/ErrorResponse";
import logger from "../config/Logger";
import { MedicationService } from "../services/MedicationService";

class MedicationController {

    static async searchByTerm(req: Request, res: Response) {
        try {
            const ALLOWED_ENDPOINTS = ["/", "/busca-st", "/principio-ativo", "/tarja", "/empresa-nome"];
            const ENDPOINTS_REQUIRING_TERM = ["/principio-ativo", "/tarja", "/empresa-nome"];

            const rawEndpoint = req.params.endpoint ? `/${req.params.endpoint}` : "/";
            const endpoint = ALLOWED_ENDPOINTS.includes(rawEndpoint) ? rawEndpoint : "/";

            const term = (req.query.term as string)?.trim();

            if (ENDPOINTS_REQUIRING_TERM.includes(endpoint) && !term) {
                return res.status(400).json(ErrorResponse("Termo de pesquisa não fornecido", 400));
            }

            const page = Math.max(parseInt(req.query.page as string) || 1, 1);
            const size = Math.min(Math.max(parseInt(req.query.size as string) || 20, 1), 500);

            const searchTerm = term || "";

            logger.info(`Buscando medicamentos: termo='${searchTerm}', página=${page}, tamanho=${size}, endpoint='${endpoint}'`);

            const medications = await MedicationService.searchByTerm(endpoint, searchTerm, page, size);

            return res.status(200).json(SuccessResponse(
                medications,
                "Medicamentos encontrados com sucesso",
                200
            ));
        } 
        catch (error: any) {
            const message = error.response?.data?.message || error.message || "Erro ao acessar medicamentos";
            const status = error.response?.status || 500;

            logger.error("Erro ao buscar medicamentos:", message);

            return res.status(status).json(ErrorResponse(message, status));
        }
    }

    static async getMedicationByProcessNumber(req: Request, res: Response) {
        try {
            const processNumber = req.params.processNumber?.trim(); 

            if (!processNumber)
                return res.status(400).json(ErrorResponse("Número do processo não fornecido", 400));

            logger.info(`Buscando medicamento pelo número do processo: ${processNumber}`);

            const medication = await MedicationService.getMedicationByProcessNumber(processNumber);

            return res.status(200).json(SuccessResponse(medication, "Medicamento encontrado com sucesso", 200));
        }
        catch (error: any) {
            const message = error.response?.data?.message || error.message || "Erro ao acessar medicamentos";
            const status = error.response?.status || 500;

            logger.error("Erro ao buscar medicamento:", message);

            return res.status(status).json(ErrorResponse("Não foi possível encontrar o medicamento pelo número do processo fornecido.", status));
        }
    }
}

export default MedicationController;