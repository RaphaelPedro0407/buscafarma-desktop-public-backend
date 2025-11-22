import Logger from "../config/Logger";
import { BadRequestError } from "../errors/AppError";
import axios from "axios";
import { IMedication } from "../interfaces/IMedication";
import { RegulatoryCategory } from "../enums/Medication/RegulatoryCategory";
import { resourceUsage } from "process";
import logger from "../config/Logger";

export class MedicationService {
  private static apiUrl = process.env.ANVISA_API_URI || "";

  static async searchByTerm(endpoint: string, term: string, page: number = 0, size: number = 20): Promise<{
    totalItens: number;
    totalPages: number;
    total: number;
    currentPage: number;
    pageSize: number;
    results: IMedication[];
  }> {
    
    if (!this.apiUrl) {
      Logger.error("ANVISA_API_URI não configurada no .env");
      throw new BadRequestError("Configuração da API de medicamentos ausente");
    }

    try {
      Logger.info(`Buscando medicamentos: termo=${term}, página=${page}, tamanho=${size}`);

      const { data } = await axios.get(this.apiUrl + endpoint, {
        params: {
          termo: term,
          pagina: page,
          tamanho: size,
        },
      });

      const results = (data.resultado || []) as any[];

      const mappedResults: IMedication[] = results.map((med) => ({
        id: med.numeroProcesso,
        code: med.codigo,
        nameProduct: med.nomeProduto,
        nameComercial: med.nomeComercial,
        presentation: med.apresentacao,
        pharmaceuticalForms: med.formasFarmaceuticas,
        badge: med.tarja,
        regulatoryCategory: med.categoriaRegulatoria as RegulatoryCategory,
        activeIngredient: med.principioAtivo,
        consumeWay: med.viasAdministracao,
        enterpriseName: med.empresaNome,
        enterpriseCNPJ: med.empresaCnpj,
        registrationSituation: med.situacaoRegistro,
      }));

      logger.info(mappedResults);

      return {
        totalItens: data.totalItens,
        totalPages: data.totalPaginas,
        total: data.total || mappedResults.length,
        currentPage: page,
        pageSize: size,
        results: mappedResults,
      };
    } catch (error: any) {
        const message = error.response?.data?.message || error.message || "Erro ao acessar medicamentos";
        Logger.error("Erro ao acessar medicamentos:", message);
        throw new BadRequestError(message);
    }
  }

  static async getMedicationByProcessNumber(processNumber: string): Promise<IMedication> {
    if (!this.apiUrl) {
      Logger.error("ANVISA_API_URI não configurada no .env");
      throw new BadRequestError("Configuração da API de medicamentos ausente");
    }

    try{
      Logger.info(`Buscando medicamento pelo número do processo: ${processNumber}`);

      const { data } = await axios.get(`${this.apiUrl}/numero-processo/${processNumber}`);

      Logger.info(this.apiUrl + "numero-processo" + processNumber);

      const med = data as any;

      return {
        id: med.numeroProcesso,
        code: med.codigo,
        nameProduct: med.nomeProduto,
        nameComercial: med.nomeComercial,
        presentation: med.apresentacao,
        pharmaceuticalForms: med.formasFarmaceuticas,
        badge: med.tarja,
        regulatoryCategory: med.categoriaRegulatoria as RegulatoryCategory,
        activeIngredient: med.principioAtivo,
        consumeWay: med.viasAdministracao,
        enterpriseName: med.empresaNome,
        enterpriseCNPJ: med.empresaCnpj,
        registrationSituation: med.situacaoRegistro,
      };
    }
    catch (error: any) {
      const message = error.response?.data?.message || error.message || "Erro ao buscar medicamento";
      Logger.error("Erro ao buscar medicamento:", message);
      throw new BadRequestError(message);
    }
  }
}

export const medicationService = new MedicationService();