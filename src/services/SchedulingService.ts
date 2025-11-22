import { IScheduling } from "../interfaces/IScheduling";
import { Scheduling } from "../models/Scheduling";
import { Op } from "sequelize";
import Logger from "../config/Logger";
import { SchedulingDTO } from "../dtos/Scheduling/SchedulingDTO";
import { BadRequestError, ConflictError } from "../errors/AppError";
import { SchedulingStatus } from "../enums/Pharmacy/SchedulingStatus";
import { IMedicationItem } from "../interfaces/IMedicationItem";
import { stockService } from "./StockService";
import { EmailService } from "./EmailService";
import { notificationService } from "./NotificationService"; 
import { userService } from "./UserService"; // ADICIONAR
import { pharmacyService } from "./PharmacyService"; 

export class SchedulingService {
    async requestScheduling(createScheduling: any): Promise<IScheduling> {
        if (!createScheduling.idUser || 
            !createScheduling.idPharmacy ||
            !createScheduling.medications || 
            createScheduling.medications.length === 0) {
            throw new BadRequestError("Todos os campos obrigatórios devem ser preenchidos.");
        }

        for (const med of createScheduling.medications) {
            if (!med.idStock || !med.quantity) 
                throw new BadRequestError("Cada medicamento deve ter ID do estoque e quantidade.");
        
            if (med.quantity <= 0 || med.quantity > 10) 
                throw new BadRequestError("Quantidade deve ser entre 1 e 10 unidades por medicamento.");
        }

        const medicationNames = await this.getMedicationNames(createScheduling.medications, createScheduling.idPharmacy);


        await this.checkExistingSchedulings(createScheduling.idUser, createScheduling.idPharmacy, createScheduling.medications);
        await this.validateStock(createScheduling.idPharmacy, createScheduling.medications);

        try {
            const user = await userService.getUserById(createScheduling.idUser);
            const pharmacy = await pharmacyService.getPharmacyById(createScheduling.idPharmacy);

            await this.reserveMedications(createScheduling.idPharmacy, createScheduling.medications);

            const scheduling = await Scheduling.create({
                idUser: createScheduling.idUser,
                idPharmacy: createScheduling.idPharmacy,
                medications: createScheduling.medications,
                status: SchedulingStatus.PENDING,
            });

                const medicationNames = await this.getMedicationNamesArray(createScheduling.medications, createScheduling.idPharmacy);
                
                try {
                    await notificationService.notifyUserToPharmacy(
                        user.id,
                        pharmacy.id,
                        `Novo agendamento de ${user.username} - Aguardando aprovação`
                    );
                } catch (notifyError) {
                    Logger.error("❌ Erro na notificação:", notifyError);
                }

                try {
                    await EmailService.sendNewSchedulingEmail(
                        pharmacy.email, 
                        pharmacy.pharmacyName, 
                        user.username,
                        medicationNames
                    );
                } catch (emailError) {
                    Logger.error("❌ Email falhou:", emailError);
                }

            return scheduling;
        }
        catch (error) {
            Logger.error("Erro ao criar agendamento: ", error);
            await this.releaseMedications(createScheduling.idPharmacy, createScheduling.medications);
            throw new BadRequestError("Erro ao criar agendamento");
        }
    }

    async manageScheduling(
        idPharmacy: string, 
        idScheduling: string, 
        newStatus: SchedulingStatus, 
        pin?: string
    ): Promise<IScheduling> {
        try {
            const scheduling = await Scheduling.findOne({ 
                where: { 
                    id: idScheduling, 
                    idPharmacy: idPharmacy 
                } 
            });

            if (!scheduling) {
                throw new BadRequestError("Agendamento não encontrado");
            }

            const user = await userService.getUserById(scheduling.idUser);
            const pharmacy = await pharmacyService.getPharmacyById(scheduling.idPharmacy);
            const medicationNames = await this.getMedicationNames(scheduling.medications, idPharmacy);

            switch (newStatus) {
                case SchedulingStatus.APPROVED:
                    scheduling.approvedAt = new Date();
                    scheduling.expiresAt = new Date();
                    scheduling.expiresAt.setDate(scheduling.expiresAt.getDate() + 7);
                    
                    try {
                        await notificationService.notifyPharmacyToUser(
                            pharmacy.id,
                            user.id,
                            `Agendamento aprovado - Retire até ${scheduling.expiresAt.toLocaleDateString()}`
                        );
                    } catch (notifyError) {
                        Logger.error("❌ Erro na notificação de aprovação:", notifyError);
                    }

                    try {
                        await EmailService.sendSchedulingConfirmedEmail(
                            user.email,
                            user.username,
                            medicationNames,
                            scheduling.expiresAt.toLocaleDateString()
                        );
                    } catch (emailError) {
                        Logger.error("❌ Email de aprovação falhou:", emailError);
                    }
                    break;

                case SchedulingStatus.REJECTED:
                    await this.releaseMedications(idPharmacy, scheduling.medications);

                    try {
                        await notificationService.notifyPharmacyToUser(
                            pharmacy.id,
                            user.id,
                            "Agendamento recusado pela farmácia"
                        );
                    } catch (notifyError) {
                        Logger.error("❌ Erro na notificação de rejeição:", notifyError);
                    }

                    try {
                        await EmailService.sendSchedulingCanceledByPharmacyEmail(
                            user.email,
                            user.username,
                            medicationNames,
                            "Farmácia não pôde atender seu pedido"
                        );
                    } catch (emailError) {
                        Logger.error("❌ Email de rejeição falhou:", emailError);
                    }
                    break;

                case SchedulingStatus.COMPLETED:
                    if (!pin) throw new BadRequestError("PIN é obrigatório para completar agendamento");
                    if (scheduling.pin !== pin) throw new BadRequestError("PIN inválido");

                    await this.confirmSale(idPharmacy, scheduling.medications);

                    try {
                        await notificationService.notifySystem(
                            pharmacy.id,
                            "pharmacy",
                            `Agendamento de ${user.username} concluído com sucesso`
                        );
                    } catch (notifyError) {
                        Logger.error("❌ Erro na notificação de conclusão:", notifyError);
                    }

                    try {
                        await EmailService.sendSchedulingCompletedEmail(
                            user.email,
                            user.username,
                            medicationNames
                        );
                    } catch (emailError) {
                        Logger.error("❌ Email de conclusão falhou:", emailError);
                    }
                    break;

                case SchedulingStatus.CANCELLED:
                    if (!pin) throw new BadRequestError("PIN é obrigatório para cancelar");
                    if (scheduling.pin !== pin) throw new BadRequestError("PIN inválido");
                    await this.releaseMedications(idPharmacy, scheduling.medications);

                    try {
                        await notificationService.notifyUserToPharmacy(
                            user.id,
                            pharmacy.id,
                            `${user.username} cancelou o agendamento`
                        );
                    } catch (notifyError) {
                        Logger.error("❌ Erro na notificação de cancelamento:", notifyError);
                    }

                    try {
                        await EmailService.sendSchedulingCanceledByUserEmail(
                            pharmacy.email,
                            pharmacy.pharmacyName,
                            user.username
                        );
                    } catch (emailError) {
                        Logger.error("❌ Email de cancelamento falhou:", emailError);
                    }
                    break;

                case SchedulingStatus.EXPIRED:
                    await this.releaseMedications(idPharmacy, scheduling.medications);

                    try {
                        await notificationService.notifySystem(
                            user.id,
                            "user",
                            "Agendamento expirou - você pode reagendar se necessário"
                        );
                    } catch (notifyError) {
                        Logger.error("❌ Erro na notificação de expiração:", notifyError);
                    }

                    try {
                        await EmailService.sendSchedulingExpiredEmail(
                            user.email,
                            user.username,
                            medicationNames
                        );
                    } catch (emailError) {
                        Logger.error("❌ Email de expiração falhou:", emailError);
                    }
                    break;
            }

            scheduling.status = newStatus;
            await scheduling.save();

            return scheduling;
        }
        catch (error) {
            Logger.error("Erro ao gerenciar agendamento: ", error);
            throw new BadRequestError("Erro ao gerenciar agendamento");
        }
    }

    private async confirmSale(idPharmacy: string, medications: IMedicationItem[]): Promise<void> {
        for (const med of medications) {
            await stockService.confirmSale(idPharmacy, med.idStock, med.quantity);
        }
    }
    
    async expireSchedulings(): Promise<void> {
        try {
            const now = new Date();
            
            const expiredSchedulings = await Scheduling.findAll({
                where: {
                    status: SchedulingStatus.APPROVED,
                    expiresAt: { [Op.lt]: now }
                }
            });

            for (const scheduling of expiredSchedulings) {
                await this.manageScheduling(
                    scheduling.idPharmacy, 
                    scheduling.id, 
                    SchedulingStatus.EXPIRED
                );
            }

            Logger.info(`Expirou ${expiredSchedulings.length} agendamentos`);
        } catch (error) {
            Logger.error("Erro ao expirar agendamentos: ", error);
        }
    }

    async checkExistingSchedulings(idUser: string, idPharmacy: string, medications: IMedicationItem[]): Promise<void> {
        const activeStatuses = [
            SchedulingStatus.PENDING,
            SchedulingStatus.APPROVED
        ];

        const existingSchedulings = await Scheduling.findAll({
            where: {
                idUser,
                idPharmacy,
                status: activeStatuses
            }
        });

        console.log("Agendamentos ativos encontrados:", existingSchedulings.length);
        
        const medicationCounts: { [idStock: string]: number } = {};
        for (const scheduling of existingSchedulings) {
            console.log("Agendamento:", scheduling.id, "Status:", scheduling.status);
            console.log("Medicamentos:", scheduling.medications);
            for (const med of scheduling.medications) {
                medicationCounts[med.idStock] = (medicationCounts[med.idStock] || 0) + med.quantity;
            }
        }

        console.log("Contagem atual por medicamento:", medicationCounts);

        for (const newMed of medications) {
            const existingQuantity = medicationCounts[newMed.idStock] || 0;
            const totalQuantity = existingQuantity + newMed.quantity;

            Logger.info(`Verificando ${newMed.idStock}:`);
            Logger.info(`Existente: ${existingQuantity}`);
            Logger.info(`Novo: ${newMed.quantity}`);
            Logger.info(`Total: ${totalQuantity}`);
            Logger.info(`Limite: 10`);

            if (totalQuantity > 10) {
                console.log("❌ LIMITE EXCEDIDO!");
                throw new ConflictError(
                    `Limite excedido para o medicamento. ` +
                    `Você já tem ${existingQuantity} unidades agendadas e está tentando adicionar mais ${newMed.quantity}. ` +
                    `Limite máximo: 10 unidades por medicamento.`
                );
            }
        }

        console.log("✅ Validação de limite passou!");
    }



    async getSchedulingsByUser(idUser: string): Promise<IScheduling[]> {
        try {
            const schedulings = await Scheduling.findAll({ where: { idUser } });
            return schedulings || [];
        }
        catch (error) {
            Logger.error("Erro ao buscar agendamentos do usuário: ", error);
            throw new BadRequestError("Erro ao buscar agendamentos do usuário");
        }
    }

    async getSchedulingById(id: string): Promise<IScheduling>{
        try{
            const schedling = await Scheduling.findOne({ where: { id }});

            if(!schedling)
                throw new BadRequestError("Agendamento não encontrado");

            return schedling
        }
        catch(error){
            Logger.error("Erro ao buscar agendamento: ", error);
            throw new BadRequestError("Erro ao buscar agendamento");
        }
    }

    async getSchedulingByPin(pin: number): Promise<IScheduling>{
        try{
            const schedling = await Scheduling.findOne({ where: { pin }});

            if(!schedling)
                throw new BadRequestError("Agendamento não encontrado");

            return schedling
        }
        catch(error){
            Logger.error("Erro ao buscar agendamento: ", error);
            throw new BadRequestError("Erro ao buscar agendamento");
        }
    }

    async getSchedulingsByPharmacy(idPharmacy: string): Promise<IScheduling[]> {
        try {
            const schedulings = await Scheduling.findAll({ where: { idPharmacy } });
            return schedulings || [];
        }
        catch (error) {
            Logger.error("Erro ao buscar agendamentos da farmácia: ", error);
            throw new BadRequestError("Erro ao buscar agendamentos da farmácia");
        }
    }

    async getSchedulingsByDate(pharmacyId: string, filters: {
        date?: string;
        dateType?: 'creation' | 'approval' | 'expiration';
        startDate?: string;
        endDate?: string;
    }): Promise<IScheduling[]> {
        
        const whereClause: any = { idPharmacy: pharmacyId };
        
        if (filters.date) {
            const dateType = filters.dateType || 'creation';
            
            const fieldMap = {
                creation: 'createdAt',
                approval: 'approvedAt', 
                expiration: 'expiresAt'
            };
            
            const field = fieldMap[dateType];
            whereClause[field] = {
                [Op.between]: [
                    new Date(filters.date + 'T00:00:00'),
                    new Date(filters.date + 'T23:59:59')
                ]
            };
        }
        
        if (filters.startDate && filters.endDate) {
            whereClause.createdAt = {
                [Op.between]: [
                    new Date(filters.startDate + 'T00:00:00'),
                    new Date(filters.endDate + 'T23:59:59')
                ]
            };
        }

        return await Scheduling.findAll({ where: whereClause });
    }

    async getSchedulingUserByStatus(status: SchedulingStatus, idUser: string): Promise<IScheduling[]>{
        try{
            const schedlings = await Scheduling.findAll({ where: { idUser, status }});


            return schedlings || []
        }
        catch(error){
            Logger.error("Erro ao buscar agendamentos: ", error);
            throw new BadRequestError("Erro ao buscar agendamentos");
        }
    }

    async getSchedulingByPharmacyAndStatus(status: SchedulingStatus, idPharmacy: string): Promise<IScheduling[]> {
        try {
            const schedulings = await Scheduling.findAll({ 
                where: { idPharmacy, status } 
            });

            return schedulings || [];
        }
        catch (error) {
            Logger.error("Erro ao buscar agendamentos da farmácia: ", error);
            throw new BadRequestError("Erro ao buscar agendamentos da farmácia");
        }
    }

    async validateStock(idPharmacy: string, medications: IMedicationItem[]): Promise<void> {
        for (const medication of medications) {
            const stock = await stockService.getStockById(medication.idStock, idPharmacy);

            if (!stock) {
                throw new ConflictError(`Estoque não encontrado para o medicamento ${medication.idStock}`);
            }

            if (stock.quantity < medication.quantity) {
                throw new ConflictError(
                    `Estoque insuficiente para ${stock.medicationName}. ` +
                    `Disponível: ${stock.quantity}, Solicitado: ${medication.quantity}`
                );
            }
        }
    }

    async reserveMedications(idPharmacy: string, medications: IMedicationItem[]): Promise<void> {
        for (const med of medications) {
           
            const reserved = await stockService.checkAndReserveStock(idPharmacy, med.idStock, med.quantity);
            
            if (!reserved) {
                throw new ConflictError(`Falha ao reservar medicamento ${med.idStock}`);
            }
        }
    }

    async releaseMedications(idPharmacy: string, medications: IMedicationItem[]): Promise<void> {
        for (const med of medications) {
            await stockService.releaseStock(idPharmacy, med.idStock, med.quantity);
        }
    }

    private async getMedicationNames(medications: IMedicationItem[], pharmacyId: string): Promise<string> {
        const names = await Promise.all(
            medications.map(async (med) => {
                const stock = await stockService.getStockById(med.idStock, pharmacyId);
                return stock.medicationName;
            })
        );
        return names.join(', ');
    }

    private async getMedicationNamesArray(medications: IMedicationItem[], pharmacyId: string): Promise<string[]> {
        const names = await Promise.all(
            medications.map(async (med) => {
                const stock = await stockService.getStockById(med.idStock, pharmacyId);
                return stock.medicationName;
            })
        );
        return names;
    }
}

export const schedulingService = new SchedulingService();