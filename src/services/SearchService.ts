import { BadRequestError } from "../errors/AppError";
import logger from "../config/Logger";
import { stockService } from "../services/StockService";
import { profile } from "console";

class SearchService {
  async searchMedicationsByStock(
    searchTerm: string,
    userLocation?: { lat: number; lng: number },
    filters: any = {}
  ): Promise<any[]> {
    try {
      if (!searchTerm || searchTerm.length < 3) {
        throw new BadRequestError("O termo de busca deve ter pelo menos 3 caracteres.");
      }

      logger.info(`Buscando no estoque: "${searchTerm}"`);

      const stocks = await stockService.searchStocksByMedicationName(searchTerm, filters);
      
      logger.info(`Encontrados ${stocks.length} estoques`);

      if (stocks.length === 0) {
        return [];
      }

      const results = this.groupByMedication(stocks, userLocation);

      logger.info(`✅ Busca concluída: ${results.length} medicamentos disponíveis`);
      return this.sortResults(results, filters);

    } catch (error) {
      logger.error("Erro ao buscar medicamentos por estoque:", error);
      throw error;
    }
  }

  private groupByMedication(stocks: any[], userLocation?: { lat: number; lng: number }): any[] {
    const medicationMap = new Map();
    
    stocks.forEach(stock => {
      const medicationKey = stock.idMedication;
      
      if (!medicationMap.has(medicationKey)) {
        medicationMap.set(medicationKey, {
          medication: {
            id: stock.idMedication,
            nameProduct: stock.medicationName,
            presentation: stock.presentation,
            pharmaceuticalForms: stock.pharmaceuticalForms,
            badge: stock.badge,
            regulatoryCategory: stock.regulatoryCategory,
            activeIngredient: stock.activeIngredient,
            consumeWay: stock.consumeWay,
            enterpriseName: stock.enterpriseName,
            enterpriseCNPJ: stock.enterpriseCNPJ,
            registrationSituation: stock.registrationSituation,
            requiresPrescription: !!(stock.badge && stock.badge !== '' && stock.badge !== 'Sem Tarja')
          },
          pharmacies: []
        });
      }

      const result = medicationMap.get(medicationKey);
      const distance = userLocation 
        ? this.calculateDistance(
            userLocation.lat, 
            userLocation.lng, 
            stock.pharmacy.location.coordinates[1], 
            stock.pharmacy.location.coordinates[0]
          )
        : undefined;

      result.pharmacies.push({
        pharmacy: {
          id: stock.pharmacy.id,
          CNPJ: stock.pharmacy.CNPJ,
          pharmacyName: stock.pharmacy.pharmacyName,
          CEP : stock.pharmacy.CEP,
          address: stock.pharmacy.address,
          addressNumber: stock.pharmacy.addressNumber,
          phone: stock.pharmacy.phone,
          location: stock.pharmacy.location,
          profileImage: stock.pharmacy.profileImage,
          isPharmacy: stock.pharmacy.isPharmacy
        },
        stock: {
          id: stock.id,
          quantity: stock.quantity,
          price: stock.price,
          isPopularPharmacy: stock.isPopularPharmacy
        },
        distance
      });
    });

    return Array.from(medicationMap.values());
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;

    return parseFloat(distance.toFixed(2));
  }

  private sortResults(results: any[], filters: any): any[] {
    if (filters.sortBy === "name") {
      return results.sort((a, b) => 
        a.medication.nameProduct.localeCompare(b.medication.nameProduct)
      );
    }
    
    if (filters.sortBy === "distance" && results[0]?.pharmacies[0]?.distance) {
      return results.map(result => ({
        ...result,
        pharmacies: result.pharmacies.sort((a: any, b: any) => a.distance - b.distance)
      })).sort((a, b) => a.pharmacies[0].distance - b.pharmacies[0].distance);
    }
    
    // Ordena por quantidade de farmácias disponíveis (padrão)
    return results.sort((a, b) => b.pharmacies.length - a.pharmacies.length);
  }
}

export const searchService = new SearchService();