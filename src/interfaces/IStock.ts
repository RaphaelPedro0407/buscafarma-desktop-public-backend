import { RegulatoryCategory } from "../enums/Medication/RegulatoryCategory";

export interface IStock {
  id: string;
  idPharmacy: string;
  idMedication: string;
  medicationName: string;
  presentation: string;
  pharmaceuticalForms: string;
  badge: string;
  regulatoryCategory: RegulatoryCategory;
  activeIngredient: string;
  consumeWay: string;
  enterpriseName: string;
  enterpriseCNPJ: string;
  registrationSituation: number;
  quantity: number;
  reservedQuantity: number;
  totalQuantity: number;
  price: number;
  isPopularPharmacy: boolean;
}