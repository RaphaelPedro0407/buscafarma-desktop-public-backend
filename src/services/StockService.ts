import { IStock } from "../interfaces/IStock";
import { Stock } from "../models/Stock";
import { Pharmacy } from "../models/Pharmacy";
import { pharmacyService } from "../services/PharmacyService";
import { MedicationService } from "../services/MedicationService";
import logger from "../config/Logger";
import { StockDTO } from "../dtos/Stock/StockDTO";
import { BadRequestError, ConflictError } from "../errors/AppError";
import { Op } from "sequelize";

export class StockService {
  private async validateStockData(stockData: StockDTO): Promise<void> {
    const pharmacy = await pharmacyService.getPharmacyById(stockData.idPharmacy);
    if (!pharmacy)
      throw new BadRequestError("Farmácia não encontrada");

    const medication = await MedicationService.getMedicationByProcessNumber(stockData.idMedication);
    if (!medication)
      throw new BadRequestError("Medicamento não encontrado");

    if (stockData.quantity < 0)
      throw new BadRequestError("Quantidade não pode ser negativa");

    const existing = await Stock.findOne({
      where: {
        idPharmacy: stockData.idPharmacy,
        idMedication: stockData.idMedication,
      },
    });

    if (existing)
      throw new ConflictError("Medicamento já está no estoque");

    if (!pharmacy.isPharmacy)
      stockData.price = 0;
  }

  async registerStock(stockData: StockDTO): Promise<IStock> {
    try {
      console.log('Registrando estoque:', stockData);
      
      await this.validateStockData(stockData);

      const medication = await MedicationService.getMedicationByProcessNumber(stockData.idMedication);

      medication.badge = !medication.badge ? "Sem Tarja" : medication.badge;

      const stock = await Stock.create({
        idPharmacy: stockData.idPharmacy,
        idMedication: stockData.idMedication,
        medicationName: medication.nameProduct,
        presentation: medication.presentation,
        pharmaceuticalForms: medication.pharmaceuticalForms,
        badge: medication.badge,
        regulatoryCategory: medication.regulatoryCategory,
        activeIngredient: medication.activeIngredient,
        consumeWay: medication.consumeWay,
        enterpriseName: medication.enterpriseName,
        enterpriseCNPJ: medication.enterpriseCNPJ,
        registrationSituation: medication.registrationSituation,
        quantity: stockData.quantity,
        reservedQuantity: 0,
        totalQuantity: stockData.quantity,
        price: stockData.price,
        isPopularPharmacy: stockData.isPopularPharmacy,
      });

      console.log('✅ Estoque registrado:', stock.id);
      return stock;

    } catch (error) {
      console.error('❌ Erro ao registrar estoque:', error);
      throw error; 
    }
  }

  async searchStocksByMedicationName(
    searchTerm: string,
    filters: {
      minPrice?: number;
      maxPrice?: number;
      onlyAvailable?: boolean;
      minQuantity?: number;
      isPopularPharmacy?: boolean;
      
      activeIngredient?: string;
      regulatoryCategory?: string;
      manufacturer?: string;
      badge?: string;
      pharmaceuticalForm?: string;
      presentation?: string;
    } = {}
  ): Promise<any[]> {
    
    const whereClause: any = {
      [Op.or]: [
        { medicationName: { [Op.like]: `%${searchTerm}%` } },
        { activeIngredient: { [Op.like]: `%${searchTerm}%` } },
        { enterpriseName: { [Op.like]: `%${searchTerm}%` } }
      ]
    };

    if (filters.onlyAvailable !== false)
      whereClause.quantity = { [Op.gt]: 0 };
    
    if (filters.minQuantity) {
      whereClause.quantity = { 
        ...whereClause.quantity, 
        [Op.gte]: filters.minQuantity 
      };
    }

    if (filters.minPrice || filters.maxPrice) {
      whereClause.price = {};
      if (filters.minPrice) whereClause.price[Op.gte] = filters.minPrice;
      if (filters.maxPrice) whereClause.price[Op.lte] = filters.maxPrice;
    }

    if (filters.isPopularPharmacy !== undefined)
      whereClause.isPopularPharmacy = filters.isPopularPharmacy;

    if (filters.activeIngredient)
      whereClause.activeIngredient = { [Op.like]: `%${filters.activeIngredient}%` };
    
    if (filters.regulatoryCategory)
      whereClause.regulatoryCategory = filters.regulatoryCategory;
    
    if (filters.manufacturer)
      whereClause.enterpriseName = { [Op.like]: `%${filters.manufacturer}%` };
    
    if (filters.badge)
      whereClause.badge = filters.badge;
    
    if (filters.pharmaceuticalForm)
      whereClause.pharmaceuticalForms = { [Op.like]: `%${filters.pharmaceuticalForm}%` };
    
    if (filters.presentation)
      whereClause.presentation = { [Op.like]: `%${filters.presentation}%` };

    try {
      const stocks = await Stock.findAll({
        where: whereClause,
        include: [{
          model: Pharmacy,
          as: 'pharmacy',
          attributes: ['id', 'pharmacyName', 'address', 'addressNumber', 'location', 'phone', 'profileImage', 'CNPJ', 'CEP', 'isPharmacy']
        }],
        limit: 200,
        order: [
          ['quantity', 'DESC'],
          ['price', 'ASC']
        ]
      });

      logger.info(`✅ Busca no stock: ${stocks.length} resultados para "${searchTerm}"`);
      return stocks;

    } catch (error) {
      logger.error("❌ Erro na busca de stocks:", error);
      throw error;
    }
  }

  async updateStock(medicationId: string, pharmacyId: string, updateData: Partial<StockDTO>): Promise<IStock> {
    const stock = await this.getMedicationInStock(medicationId, pharmacyId);

    const allowedUpdates: (keyof StockDTO)[] = ['quantity', 'price', 'isPopularPharmacy'];
    const updates = (Object.keys(updateData) as (keyof StockDTO)[]).filter(key => 
      allowedUpdates.includes(key) && updateData[key] !== undefined
    );

    if (updates.length === 0)
      throw new BadRequestError("Nenhum campo válido para atualizar");

    if (updateData.quantity !== undefined && updateData.quantity < 0)
      throw new BadRequestError("Quantidade não pode ser negativa");

    const hasChanges = updates.some(key => 
      updateData[key] !== stock.get(key as keyof IStock)
    );

    if (!hasChanges)
      throw new BadRequestError("Nenhuma alteração detectada");

    await stock.update(updateData);
    return stock;
  }

  async getMedicationInStock(medicationId: string, pharmacyId: string): Promise<Stock> {
    const stock = await Stock.findOne({
      where: { 
        idMedication: medicationId, 
        idPharmacy: pharmacyId 
      }
    });

    if (!stock)
      throw new BadRequestError("Medicamento não encontrado no estoque");

    return stock;
  }

  async getStockById(stockId: string, pharmacyId: string): Promise<Stock> {
    const stock = await Stock.findOne({
      where: {
        id: stockId,
        idPharmacy: pharmacyId
      }
    });
    console.log("📋 STOCK ENCONTRADO:", stock ? stock.id : "NÃO ENCONTRADO");

    if (!stock) 
      throw new BadRequestError("Medicamento não encontrado no estoque");

    return stock;
  }

  async getPharmacyStock(pharmacyId: string, onlyAvailable: boolean = false): Promise<Stock[]> {
    const where: any = { idPharmacy: pharmacyId };
    
    if (onlyAvailable) {
      where.quantity = { [Op.gt]: 0 };
    }

    return await Stock.findAll({ where });
  }

  async deleteMedicationFromStock(medicationId: string, pharmacyId: string): Promise<void> {
    const stock = await this.getMedicationInStock(medicationId, pharmacyId);
    await stock.destroy();
  }

  async checkAndReserveStock(pharmacyId: string, stockId: string, quantity: number): Promise<boolean> {
      try {
          console.log("Tentando reservar - pharmacyId:", pharmacyId, "stockId:", stockId, "quantity:", quantity);
          
          const stock = await this.getStockById(stockId, pharmacyId);
          console.log("Stock encontrado:", stock);
          console.log("📦 ESTOQUE ANTES:", stock.quantity);

          if (stock.quantity >= quantity) {
              await stock.update({
                quantity: stock.quantity - quantity,
                reservedQuantity: stock.reservedQuantity + quantity
              });
              console.log("Reserva realizada com sucesso");

              await stock.reload();
              console.log("✅ ESTOQUE DEPOIS:", stock.quantity);
              return true;
          }
          
          console.log("Estoque insuficiente. Disponível:", stock.quantity, "Solicitado:", quantity);
          return false;
      } catch (error) {
          console.log("Erro na reserva:", error);
          return false;
      }
  }

  async releaseStock(pharmacyId: string, stockId: string, quantity: number): Promise<void> {
    const stock = await this.getStockById(stockId, pharmacyId);
    
    await stock.update({
      quantity: stock.quantity + quantity,
      reservedQuantity: Math.max(0, stock.reservedQuantity - quantity)
    });
  }

  async confirmSale(pharmacyId: string, stockId: string, quantity: number): Promise<void> {
    const stock = await this.getStockById(stockId, pharmacyId);
  
    await stock.update({
      reservedQuantity: Math.max(0, stock.reservedQuantity - quantity),
      totalQuantity: Math.max(0, stock.totalQuantity - quantity)
    });
    
    console.log("Pedido finalizado - Reservado:", stock.reservedQuantity, "Total:", stock.totalQuantity);
  }
}

export const stockService = new StockService();