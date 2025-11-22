import { Request, Response } from "express";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";

import { SuccessResponse } from "../utils/Responses/SuccessResponse";
import { ErrorResponse } from "../utils/Responses/ErrorResponse";
import { stockService } from "../services/StockService";
import { StockDTO } from "../dtos/Stock/StockDTO";
import logger from "../config/Logger";

class StockController {
    static async registerStock(req: Request, res: Response) {
        try {
            const loggedInPharmacy = req.pharmacy;
            if (!loggedInPharmacy) {
                return res.status(401).json(ErrorResponse("Farmácia não autenticada.", 401));
            }

            req.body.idPharmacy = loggedInPharmacy.id;

            const stockData = plainToInstance(StockDTO, req.body, {
                groups: ["create"],
                enableImplicitConversion: true,
            });

            const errors = await validate(stockData, { groups: ["create"] });
            if (errors.length > 0) {
                logger.warn("Tentativa de registro com dados inválidos", { errors });
                return res.status(400).json(ErrorResponse("Dados inválidos para registro.", 400));
            }

            const stock = await stockService.registerStock(stockData);

            const response = {
                id: stock.id,
                idPharmacy: stock.idPharmacy,
                idMedication: stock.idMedication,
                quantity: stock.quantity,
                reservedQuantity: stock.reservedQuantity,
                totalQuantity: stock.totalQuantity,
                price: stock.price,
                isPopularPharmacy: stock.isPopularPharmacy,
                medicationName: stock.medicationName,
                presentation: stock.presentation,
                pharmaceuticalForms: stock.pharmaceuticalForms,
                badge: stock.badge,
                regulatoryCategory: stock.regulatoryCategory,
                activeIngredient: stock.activeIngredient,
                consumeWay: stock.consumeWay,
                enterpriseName: stock.enterpriseName,
                enterpriseCNPJ: stock.enterpriseCNPJ,
                registrationSituation: stock.registrationSituation
            };

            logger.info(`Estoque registrado com sucesso: ${stock.id}`);
            return res.status(201).json(SuccessResponse(response, "Medicamento registrado no estoque com sucesso!", 201));
        }
        catch (error: any) {
            logger.error("Erro ao registrar medicamento no estoque:", error);

            if (error.message.includes("não encontrado") || 
                error.message.includes("já está") ||
                error.message.includes("não pode")) {
                return res.status(400).json(ErrorResponse(error.message, 400));
            }
            
            return res.status(500).json(ErrorResponse("Erro interno ao registrar medicamento no estoque.", 500));
        }
    }

    static async getStockByPharmacy(req: Request, res: Response) {
        try {
            const loggedInPharmacy = req.pharmacy;
            if (!loggedInPharmacy) {
                return res.status(401).json(ErrorResponse("Farmácia não autenticada.", 401));
            }

            const onlyAvailable = req.query.available === 'true';
            const stockItems = await stockService.getPharmacyStock(loggedInPharmacy.id, onlyAvailable);

            const enrichedStock = stockItems.map((stock) => ({
                id: stock.id,
                idPharmacy: stock.idPharmacy,
                idMedication: stock.idMedication,
                quantity: stock.quantity,
                reservedQuantity: stock.reservedQuantity,
                totalQuantity: stock.totalQuantity,
                price: stock.price,
                isPopularPharmacy: stock.isPopularPharmacy,
                medicationName: stock.medicationName,
                presentation: stock.presentation,
                pharmaceuticalForms: stock.pharmaceuticalForms,
                badge: stock.badge,
                regulatoryCategory: stock.regulatoryCategory,
                activeIngredient: stock.activeIngredient,
                consumeWay: stock.consumeWay,
                enterpriseName: stock.enterpriseName,
                enterpriseCNPJ: stock.enterpriseCNPJ,
                registrationSituation: stock.registrationSituation
            }));

            logger.info(`Estoque obtido com sucesso para a farmácia: ${loggedInPharmacy.id}`);
            return res.status(200).json(SuccessResponse(enrichedStock, "Estoque da farmácia obtido com sucesso!", 200));
        }
        catch (error) {
            logger.error("Erro ao obter estoque da farmácia:", error);
            return res.status(500).json(ErrorResponse("Erro interno ao obter estoque da farmácia.", 500));
        }
    }

    static async getStockByPharmacyPublic(req: Request, res: Response) {
    try {
        const { id } = req.params;

        if (!id) {
            return res
                .status(400)
                .json(ErrorResponse("ID da farmácia não informado.", 400));
        }

        const onlyAvailable = req.query.available === "true";

        const stockItems = await stockService.getPharmacyStock(id, onlyAvailable);

        if (!stockItems || stockItems.length === 0) {
            return res
                .status(404)
                .json(ErrorResponse("Nenhum estoque encontrado para esta farmácia.", 404));
        }

        const enrichedStock = stockItems.map((stock) => ({
            id: stock.id,
            idPharmacy: stock.idPharmacy,
            idMedication: stock.idMedication,
            quantity: stock.quantity,
            reservedQuantity: stock.reservedQuantity,
            totalQuantity: stock.totalQuantity,
            price: stock.price,
            isPopularPharmacy: stock.isPopularPharmacy,
            medicationName: stock.medicationName,
            presentation: stock.presentation,
            pharmaceuticalForms: stock.pharmaceuticalForms,
            badge: stock.badge,
            regulatoryCategory: stock.regulatoryCategory,
            activeIngredient: stock.activeIngredient,
            consumeWay: stock.consumeWay,
            enterpriseName: stock.enterpriseName,
            enterpriseCNPJ: stock.enterpriseCNPJ,
            registrationSituation: stock.registrationSituation,
        }));

        logger.info(`Estoque público obtido para a farmácia: ${id}`);
        return res
            .status(200)
            .json(SuccessResponse(enrichedStock, "Estoque da farmácia obtido com sucesso!", 200));
    } catch (error) {
        logger.error("Erro ao obter estoque público da farmácia:", error);
        return res
            .status(500)
            .json(ErrorResponse("Erro interno ao obter estoque da farmácia.", 500));
    }
}


    static async getStockByMedication(req: Request, res: Response) {
        try {
            const medicationId = req.params.id;
            const pharmacyId = req.pharmacy?.id;

            if (!pharmacyId) {
                return res.status(401).json(ErrorResponse("Farmácia não fornecida.", 401));
            }

            const stock = await stockService.getMedicationInStock(medicationId, pharmacyId);

            const response = {
                id: stock.id,
                idPharmacy: stock.idPharmacy,
                idMedication: stock.idMedication,
                quantity: stock.quantity,
                reservedQuantity: stock.reservedQuantity,
                totalQuantity: stock.totalQuantity,
                price: stock.price,
                isPopularPharmacy: stock.isPopularPharmacy,
                medicationName: stock.medicationName,
                presentation: stock.presentation,
                pharmaceuticalForms: stock.pharmaceuticalForms,
                badge: stock.badge,
                regulatoryCategory: stock.regulatoryCategory,
                activeIngredient: stock.activeIngredient,
                consumeWay: stock.consumeWay,
                enterpriseName: stock.enterpriseName,
                enterpriseCNPJ: stock.enterpriseCNPJ,
                registrationSituation: stock.registrationSituation
            };

            logger.info(`Estoque obtido com sucesso para o medicamento: ${medicationId}`);
            return res.status(200).json(SuccessResponse(response, "Estoque do medicamento obtido com sucesso!", 200));
        }
        catch (error: any) {
            logger.error("Erro ao obter estoque por medicamento:", error);
            
            if (error.message.includes("não encontrado")) {
                return res.status(404).json(ErrorResponse(error.message, 404));
            }
            
            return res.status(500).json(ErrorResponse("Erro interno ao obter estoque por medicamento.", 500));
        }
    }

    static async updateStock(req: Request, res: Response) {
        try {
            const loggedInPharmacy = req.pharmacy;
            if (!loggedInPharmacy) {
                return res.status(401).json(ErrorResponse("Farmácia não autenticada.", 401));
            }

            const medicationId = req.params.id;
            const updateData = plainToInstance(StockDTO, req.body);

            const updatedStock = await stockService.updateStock(medicationId, loggedInPharmacy.id, updateData);

            const response = {
                id: updatedStock.id,
                idPharmacy: updatedStock.idPharmacy,
                idMedication: updatedStock.idMedication,
                quantity: updatedStock.quantity,
                reservedQuantity: updatedStock.reservedQuantity,
                totalQuantity: updatedStock.totalQuantity,
                price: updatedStock.price,
                isPopularPharmacy: updatedStock.isPopularPharmacy,
                medicationName: updatedStock.medicationName,
                presentation: updatedStock.presentation,
                pharmaceuticalForms: updatedStock.pharmaceuticalForms,
                badge: updatedStock.badge,
                regulatoryCategory: updatedStock.regulatoryCategory,
                activeIngredient: updatedStock.activeIngredient,
                consumeWay: updatedStock.consumeWay,
                enterpriseName: updatedStock.enterpriseName,
                enterpriseCNPJ: updatedStock.enterpriseCNPJ,
                registrationSituation: updatedStock.registrationSituation
            };

            logger.info(`Estoque atualizado com sucesso para o medicamento: ${medicationId}`);
            return res.status(200).json(SuccessResponse(response, "Estoque atualizado com sucesso!", 200));
        }
        catch (error: any) {
            logger.error("Erro ao atualizar estoque:", error);
            
            if (error.message.includes("não encontrado") || 
                error.message.includes("Nenhum") ||
                error.message.includes("não pode")) {
                return res.status(400).json(ErrorResponse(error.message, 400));
            }
            
            return res.status(500).json(ErrorResponse("Erro interno ao atualizar estoque.", 500));
        }
    }

    static async deleteStock(req: Request, res: Response) {
        try {
            const loggedInPharmacy = req.pharmacy;
            if (!loggedInPharmacy) {
                return res.status(401).json(ErrorResponse("Farmácia não autenticada.", 401));
            }
            
            const medicationId = req.params.id;
            await stockService.deleteMedicationFromStock(medicationId, loggedInPharmacy.id);

            logger.info(`Estoque deletado com sucesso para o medicamento: ${medicationId}`);
            return res.status(200).json(SuccessResponse(null, "Medicamento removido do estoque com sucesso!", 200));
        }
        catch (error: any) {
            logger.error("Erro ao deletar estoque:", error);
            
            if (error.message.includes("não encontrado")) {
                return res.status(404).json(ErrorResponse(error.message, 404));
            }
            
            return res.status(500).json(ErrorResponse("Erro interno ao deletar estoque.", 500));
        }
    }

    static async searchStocksPublic(req: Request, res: Response) {
        try {
            const { q } = req.query;

            if (!q || typeof q !== "string") {
                return res.status(400).json(ErrorResponse("Parâmetro de busca 'q' é obrigatório.", 400));
            }

            const results = await stockService.searchStocksByMedicationName(q);

            return res.status(200).json(SuccessResponse(results, "Busca realizada com sucesso!", 200));
        } 
        catch (error) {
            logger.error("Erro ao buscar medicamentos:", error);
            return res.status(500).json(ErrorResponse("Erro interno ao buscar medicamentos.", 500));
        }
    }

        static async getStockByIdPublic(req: Request, res: Response) {


            console.log("body: " + req.body);

        try {
            const stockId = req.query.stockId?.toString();
            const pharmacyId = req.query.pharmacyId?.toString();

            if (!stockId) {
                return res.status(401).json(ErrorResponse("Medicamento não fornecido.", 401));
            }

            if (!pharmacyId) {
                return res.status(401).json(ErrorResponse("Farmácia não fornecida.", 401));
            }

            const stock = await stockService.getStockById(stockId, pharmacyId);

            const response = {
                id: stock.id,
                idPharmacy: stock.idPharmacy,
                idMedication: stock.idMedication,
                quantity: stock.quantity,
                reservedQuantity: stock.reservedQuantity,
                totalQuantity: stock.totalQuantity,
                price: stock.price,
                isPopularPharmacy: stock.isPopularPharmacy,
                medicationName: stock.medicationName,
                presentation: stock.presentation,
                pharmaceuticalForms: stock.pharmaceuticalForms,
                badge: stock.badge,
                regulatoryCategory: stock.regulatoryCategory,
                activeIngredient: stock.activeIngredient,
                consumeWay: stock.consumeWay,
                enterpriseName: stock.enterpriseName,
                enterpriseCNPJ: stock.enterpriseCNPJ,
                registrationSituation: stock.registrationSituation
            };

            logger.info(`Estoque obtido com sucesso para o medicamento: ${stockId}`);
            return res.status(200).json(SuccessResponse(response, "Estoque do medicamento obtido com sucesso!", 200));
        }
        catch (error: any) {
            logger.error("Erro ao obter estoque por medicamento:", error);
            
            if (error.message.includes("não encontrado")) {
                return res.status(404).json(ErrorResponse(error.message, 404));
            }
            
            return res.status(500).json(ErrorResponse("Erro interno ao obter estoque por medicamento.", 500));
        }
    }
}

export default StockController;