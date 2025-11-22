import { IMedication } from './IMedication';
import { IPharmacy } from './IPharmacy';

export interface ISearchFilter {
    badge?: string;
    laboratory?: string;
    requiresPrescription?: boolean;
    pharmaceuticalForm?: string; 

    minPrice?: number;
    maxPrice?: number;

    onlyAvailable?: boolean;
    minQuantity?: number;

    pharmacyName?: string;
    isPopularPharmacy?: boolean;

    sortBy?: 'distance' | 'price' | 'name' | 'quantity';
    sortOrder?: 'asc' | 'desc';
}

export interface SearchResult {
  medication?: IMedication;           
  pharmacies?: PharmacyWithStock[];  
}

export interface PharmacyWithStock {
  pharmacy?: any;                 
  stock?: any;                       
  distance?: number;                
}