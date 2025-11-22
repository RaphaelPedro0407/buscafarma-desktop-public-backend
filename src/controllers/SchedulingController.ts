import { Request, Response } from "express";

import { SuccessResponse } from "../utils/Responses/SuccessResponse";
import { ErrorResponse } from "../utils/Responses/ErrorResponse";
import { schedulingService } from "../services/SchedulingService";
import logger from "../config/Logger";
import { userService } from "../services/UserService";
import { pharmacyService } from "../services/PharmacyService";
import { stockService } from "../services/StockService";
import { MedicationService,} from "../services/MedicationService";
import { SchedulingStatus } from "../enums/Pharmacy/SchedulingStatus";
import { IScheduling } from "../interfaces/IScheduling";

class SchedulingController {
    static async requestScheduling(req: Request, res: Response){

            console.log("📨 BODY RECEBIDO NA REQUISIÇÃO:");
            console.log("📍 Headers:", req.headers);
            console.log("📦 Body completo:", JSON.stringify(req.body, null, 2));
            console.log("🔍 Content-Type:", req.headers['content-type']);
            console.log("👤 User no req:", req.user);
        try{
            const loggedInUser = req.user;
            if (!loggedInUser)
                return res.status(401).json(ErrorResponse("Usuário não autenticado.", 401));

            const { idPharmacy, medications } = req.body;

            if (!idPharmacy) {
                return res.status(400).json(ErrorResponse("ID da farmácia é obrigatório.", 400));
            }

            if (!medications || !Array.isArray(medications) || medications.length === 0) {
                return res.status(400).json(ErrorResponse("Deve haver pelo menos 1 medicamento.", 400));
            }

            for (const med of medications) {
                if (!med.idStock || typeof med.idStock !== 'string') {
                    return res.status(400).json(ErrorResponse("Cada medicamento deve ter ID do estoque válido.", 400));
                }
                if (!med.quantity || typeof med.quantity !== 'number' || med.quantity <= 0 || med.quantity > 10) {
                    return res.status(400).json(ErrorResponse("Quantidade deve ser entre 1 e 10 unidades por medicamento.", 400));
                }
            }
            const scheduling = await schedulingService.requestScheduling({
                idUser: loggedInUser.id,
                idPharmacy,
                medications
            } as any);

            const user = await userService.getUserById(scheduling.idUser);
            const userResponse = {
                id: user.id,
                username: user.username,
                email: user.email,
            }

            const pharmacy = await pharmacyService.getPharmacyById(scheduling.idPharmacy);
            const pharmacyResponse = {
                id: pharmacy.id,
                CNPJ: pharmacy.CNPJ,
                pharmacyName: pharmacy.pharmacyName,
                email: pharmacy.email,
            }

            const medicationsDetails = await Promise.all(
                scheduling.medications.map(async (med) => {
                    const stock = await stockService.getStockById(med.idStock, scheduling.idPharmacy);
                    const medication = await MedicationService.getMedicationByProcessNumber(stock.idMedication);
                    
                    return {
                        idStock: med.idStock,
                        quantity: med.quantity,
                        price: stock.price,
                        medicationName: stock.medicationName,
                        medicationDetails: medication
                    };
                })
            );

            const response = {
                id: scheduling.id,
                user: userResponse,
                pharmacy: pharmacyResponse,
                medications: medicationsDetails,
                status: scheduling.status,
                pin: scheduling.pin,
                createdAt: scheduling.createdAt,
                approvedAt: scheduling.approvedAt,
                expiresAt: scheduling.expiresAt
            };

            logger.info(`Agendamento criado com sucesso: ${scheduling.id}`);
            return res.status(201).json(SuccessResponse(response, "Agendamento criado com sucesso!", 201));

        }
        catch(error: any){
            logger.error("Erro ao criar agendamento: ", error);
            
            if (error.message?.includes("Estoque") || error.message?.includes("quantidade")) {
                return res.status(400).json(ErrorResponse(error.message, 400));
            }
            
            return res.status(500).json(ErrorResponse("Erro interno do servidor.", 500));
        }
    }

    static async manageSchedulingsByPharmacy(req: Request, res: Response){
        try{
            const loggedInPharmacy = req.pharmacy;
            if (!loggedInPharmacy)
                return res.status(401).json(ErrorResponse("Farmácia não autenticada.", 401));

            const { idScheduling, newStatus, pin} = req.body;

            const pharmacyAllowedStatuses = [
                SchedulingStatus.APPROVED,
                SchedulingStatus.REJECTED, 
                SchedulingStatus.COMPLETED
            ];

            if (!pharmacyAllowedStatuses.includes(newStatus))
                return res.status(403).json(ErrorResponse("Status não permitido para farmácia.", 403));
      
            const scheduling = await schedulingService.getSchedulingById(idScheduling);

            if (scheduling.idPharmacy !== loggedInPharmacy.id)
                return res.status(403).json(ErrorResponse("Agendamento não pertence a esta farmácia.", 403));

            if (newStatus === SchedulingStatus.COMPLETED && !pin)
                return res.status(400).json(ErrorResponse("PIN é obrigatório para completar o agendamento.", 400));

            const updatedScheduling = await schedulingService.manageScheduling(
                loggedInPharmacy.id,
                idScheduling,
                newStatus,
                pin
            );

            return res.status(200).json(SuccessResponse(
                updatedScheduling, 
                `Agendamento ${newStatus} com sucesso!`,
                200
            ));
        }
        catch(error){
            logger.error("Erro ao processar agendamento: ", error);
            return res.status(500).json(ErrorResponse("Erro interno do servidor.", 500));
        }
    }

    static async cancelSchedulingByUser(req: Request, res: Response){
        try {
            const loggedInUser = req.user;
            if (!loggedInUser)
                return res.status(401).json(ErrorResponse("Usuário não autenticado.", 401));


            const { idScheduling, pin } = req.body;

            if (!idScheduling || !pin)
                return res.status(400).json(ErrorResponse("ID do agendamento e PIN são obrigatórios.", 400));

            const scheduling = await schedulingService.getSchedulingById(idScheduling);

            if (scheduling.idUser !== loggedInUser.id) 
                return res.status(403).json(ErrorResponse("Agendamento não pertence a este usuário.", 403));

            const updatedScheduling = await schedulingService.manageScheduling(
                scheduling.idPharmacy,
                idScheduling,
                SchedulingStatus.CANCELLED,
                pin
            );

            return res.status(200).json(SuccessResponse(
                updatedScheduling, 
                "Agendamento cancelado com sucesso!",
                200
            ));

        } catch (error: any) {
            logger.error("Erro ao cancelar agendamento: ", error);
            return res.status(500).json(ErrorResponse("Erro interno do servidor.", 500));
        }
    }

    static async getPharmacySchedulings(req: Request, res: Response){
        try{
            const loggedInPharmacy = req.pharmacy;
            if (!loggedInPharmacy)
                return res.status(401).json(ErrorResponse("Farmácia não autenticada.", 401));

            const { status } = req.query;

            let schedulings: IScheduling[];

            if (status) {
                const schedulingStatus = status as SchedulingStatus;
                schedulings = await schedulingService.getSchedulingByPharmacyAndStatus(schedulingStatus, loggedInPharmacy.id);
            } else {
                schedulings = await schedulingService.getSchedulingsByPharmacy(loggedInPharmacy.id);
            }

            if (!schedulings || schedulings.length === 0) {
                return res.status(200).json(SuccessResponse([], "Nenhum agendamento encontrado.", 200));
            }
            
            return res.status(200).json(SuccessResponse(schedulings, "Agendamentos encontrados!", 200))
        }
        catch(error){
            logger.error("Erro ao buscar agendamentos: ", error);
            return res.status(500).json(ErrorResponse("Erro interno do servidor.", 500));
        }
    }

    static async getUserSchedulings(req: Request, res: Response) {
        try {
            const loggedInUser = req.user;
            if (!loggedInUser)
                return res.status(401).json(ErrorResponse("Usuário não autenticado.", 401));

            const { status } = req.query;

            let schedulings: IScheduling[];

            if (status) {
                const schedulingStatus = status as SchedulingStatus;
                schedulings = await schedulingService.getSchedulingUserByStatus(schedulingStatus, loggedInUser.id);
            } else {
                schedulings = await schedulingService.getSchedulingsByUser(loggedInUser.id);
            }

            if (!schedulings || schedulings.length === 0) {
                return res.status(200).json(SuccessResponse([], "Nenhum agendamento encontrado.", 200));
            }

            return res.status(200).json(SuccessResponse(schedulings, "Agendamentos encontrados com sucesso.", 200));
        }
        catch (error) {
            logger.error("Erro ao buscar agendamentos: ", error);
            return res.status(500).json(ErrorResponse("Erro interno ao buscar agendamentos.", 500));
        }
    }

    static async getSchedulingByPin(req: Request, res: Response){
        try{
            const { pin } = req.params;
            const pinNumber = Number(pin);

            if (!pin || Number.isNaN(pinNumber)) {
                return res.status(400).json(ErrorResponse("PIN inválido.", 400));
            }

            const scheduling = await schedulingService.getSchedulingByPin(pinNumber);

            return res.status(200).json(SuccessResponse(scheduling, "Agendamento encontrado!", 200));
        }
        catch(error: any){
            logger.error("Erro ao buscar agendamento por PIN: ", error);
            if (error?.message?.includes("Agendamento não encontrado")) {
                return res.status(404).json(ErrorResponse(error.message, 404));
            }
            return res.status(500).json(ErrorResponse("Erro interno do servidor.", 500));
        }
    }

    static async getSchedulingsByDate(req: Request, res: Response) {
        const { date, dateType, startDate, endDate } = req.query;

        const loggedInPharmacy = req.pharmacy;
        if (!loggedInPharmacy)
            return res.status(401).json(ErrorResponse("Farmácia não autenticada.", 401));

        
        const schedulings = await schedulingService.getSchedulingsByDate(loggedInPharmacy.id, {
            date: date as string,
            dateType: dateType as 'creation' | 'approval' | 'expiration',
            startDate: startDate as string,
            endDate: endDate as string
        });
        
        return res.json(SuccessResponse(schedulings));
    }
}

export default SchedulingController;