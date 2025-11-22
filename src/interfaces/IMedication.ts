import { RegulatoryCategory } from "../enums/Medication/RegulatoryCategory";

export interface IMedication {
    id: string;
    code: string;
    nameProduct: string;
    nameComercial: string;
    presentation: string;
    pharmaceuticalForms: string;
    badge: string;
    regulatoryCategory: RegulatoryCategory;
    activeIngredient: string;
    consumeWay: string;
    enterpriseName: string;
    enterpriseCNPJ: string;
    registrationSituation: number;
  }
  