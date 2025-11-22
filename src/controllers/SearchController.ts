import { Request, Response } from "express";
import { searchService } from "../services/SearchService";
import { SuccessResponse } from "../utils/Responses/SuccessResponse";
import { ErrorResponse } from "../utils/Responses/ErrorResponse";
import logger from "../config/Logger";

class SearchController {
  static async searchMedications(req: Request, res: Response) {
    try {
      const { 
        term, 
        lat, 
        lng,
        activeIngredient,
        regulatoryCategory,
        manufacturer,
        badge,
        pharmaceuticalForm,
        presentation,
        // filtros de preço
        minPrice, 
        maxPrice,
        // filtros de estoque
        onlyAvailable = 'true',
        minQuantity,
        isPopularPharmacy,
        // Ordenação
        sortBy
      } = req.query;

      if (!term) {
        return res.status(400).json(ErrorResponse("Termo de busca é obrigatório", 400));
      }

      const userLocation = lat && lng ? {
        lat: parseFloat(lat as string),
        lng: parseFloat(lng as string)
      } : undefined;

      const filters = {
        ...(activeIngredient && { activeIngredient: activeIngredient as string }),
        ...(regulatoryCategory && { regulatoryCategory: regulatoryCategory as string }),
        ...(manufacturer && { manufacturer: manufacturer as string }),
        ...(badge && { badge: badge as string }),
        ...(pharmaceuticalForm && { pharmaceuticalForm: pharmaceuticalForm as string }),
        ...(presentation && { presentation: presentation as string }),
        ...(minPrice && { minPrice: parseFloat(minPrice as string) }),
        ...(maxPrice && { maxPrice: parseFloat(maxPrice as string) }),
        ...(onlyAvailable !== undefined && { onlyAvailable: onlyAvailable === 'true' }),
        ...(minQuantity && { minQuantity: parseInt(minQuantity as string) }),
        ...(isPopularPharmacy !== undefined && { 
          isPopularPharmacy: isPopularPharmacy === 'true' 
        }),
        ...(sortBy && { sortBy: sortBy as string })
      };

      const results = await searchService.searchMedicationsByStock(
        term as string,
        userLocation,
        filters
      );

      return res.status(200).json(SuccessResponse(
        {
          results,
          stats: {
            totalMedications: results.length,
            totalPharmacies: results.reduce((sum, result) => sum + (result.pharmacies?.length ?? 0), 0)
          }
        },
        "Busca realizada com sucesso",
        200
      ));

    } catch (error: any) {
      logger.error("Erro na busca:", error);
      
      if (error.message.includes("pelo menos 3 caracteres")) {
        return res.status(400).json(ErrorResponse(error.message, 400));
      }
      
      return res.status(500).json(ErrorResponse("Erro interno na busca", 500));
    }
  }
}

export default SearchController;