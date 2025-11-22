import { SchedulingStatus } from "../enums/Pharmacy/SchedulingStatus";
import { IMedicationItem } from "./IMedicationItem";

export interface IScheduling {
  id: string;
  idUser: string;
  idPharmacy: string;
  medications: IMedicationItem[];
  createdAt: Date;        
  approvedAt?: Date; 
  expiresAt?: Date;
  status: SchedulingStatus;
  pin: string;
}