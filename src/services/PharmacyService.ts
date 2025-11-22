import { IPharmacy } from "../interfaces/IPharmacy";
import { Pharmacy } from "../models/Pharmacy";

import Logger from "../config/Logger";
import { PharmacyDTO } from "../dtos/Pharmacy/PharmacyDTO";
import bcrypt from "bcryptjs";
import { BadRequestError, ConflictError } from "../errors/AppError";


export class PharmacyService {
    
async createPharmacy(data: PharmacyDTO) {
    const {
      CNPJ,
      pharmacyName,
      address,
      addressNumber,
      CEP,
      latitude,
      longitude,
      isPharmacy,
      email,
      phone,
      pharmacyPassword,
    } = data;

    if (!latitude || !longitude) {
      throw new Error("Latitude e longitude são obrigatórias.");
    }
    try{
        const pharmacy = await Pharmacy.create({
            CNPJ,
            pharmacyName,
            address,
            addressNumber,
            CEP,
            isPharmacy,
            email,
            phone,
            pharmacyPassword,
            location: { type: "Point", coordinates: [longitude, latitude] },
        });

        return pharmacy;
    }
    catch(error){
        Logger.error("Erro ao criar farmácia: ", error);
        throw new BadRequestError("Erro ao criar farmácia");
    }
  }

  async updatePharmacyPassword(id: string, newPassword: string): Promise<IPharmacy> {
      const pharmacy = await Pharmacy.findByPk(id);
  
      if (!pharmacy)
          throw new BadRequestError("Farmácia não encontrada");
  
      const hashedPassword = await bcrypt.hash(newPassword, 10);
  
      await pharmacy.update({ pharmacyPassword: hashedPassword });
  
      return pharmacy;
   }

  async updatePharmacyEmail(id: string, email: string): Promise<IPharmacy>{
       const pharmacy = await Pharmacy.findByPk(id);
   
       if (!pharmacy) {
         throw new BadRequestError("Farmácia não encontrada");
       }
   
       const existingPharmacy = await Pharmacy.findOne({ where: { email } });
   
       if (existingPharmacy && existingPharmacy.id !== id) {
         throw new ConflictError("Email já está em uso.");
       }
   
       await pharmacy.update({ email });
   
       return pharmacy;
  }
  
    async updatePharmacy  (id: string, updatePharmacy: PharmacyDTO): Promise<IPharmacy> {
      const pharmacy = await Pharmacy.findByPk(id);
  
      if (!pharmacy) {
          throw new BadRequestError("Farmácia não encontrada");
      }
  
      if (updatePharmacy.email) {
          throw new BadRequestError("A alteração do email requer verificação");
      }
  
      if (updatePharmacy.pharmacyPassword) {
          throw new BadRequestError("A alteração da senha requer verificação");
      }
  
      const allowedUpdates = ['pharmacyName', 'phone', 'address', 'addressNumber', 'CEP', 'longitude', 'latitude'];
  
      const filteredPharmacyData = Object.fromEntries(
          Object.entries(updatePharmacy).filter(
          ([key, value]) => allowedUpdates.includes(key) && value !== undefined
          )
      ) as Partial<PharmacyDTO>;
  
      if (Object.keys(filteredPharmacyData).length === 0) {
          throw new BadRequestError("Nenhuma alteração válida fornecida");
      }
  
      const isDataEqual = Object.keys(filteredPharmacyData).every(
          (key) =>
          filteredPharmacyData[key as keyof PharmacyDTO] ===
          (pharmacy.get(key as keyof IPharmacy) as any)
      );
  
      if (isDataEqual) {
          throw new BadRequestError("Nenhuma alteração detectada. Os dados são iguais.");
      }
  
      await pharmacy.update(filteredPharmacyData);
  
      return pharmacy;
    }

    async getPharmacyById(id: string): Promise<Pharmacy> {
        const pharmacy = await Pharmacy.findByPk(id);
    
        if (!pharmacy) {
          throw new BadRequestError("Farmácia não encontrada");
        }
    
        return pharmacy;
    }

    async getPharmacyByEmail(email: string): Promise<Pharmacy | null> {
        const pharmacy = await Pharmacy.findOne({
          where: { email },
        });
        return pharmacy;
    }

    async getPharmacyByCEP(CEP: string): Promise<Pharmacy | null> {
      const pharmacy = await Pharmacy.findOne({
        where: { CEP },
      });
      return pharmacy;
  }

    async getPharmacyByCNPJ(CNPJ: string): Promise<Pharmacy | null> {
      const pharmacy = await Pharmacy.findOne({
        where: { CNPJ },
      });
      return pharmacy;
  }

    async deletePharmacy(id: string): Promise<void> {
      const pharmacy = await Pharmacy.findByPk(id);

      if (!pharmacy) {
        throw new BadRequestError("Farmácia não encontrada");
      }

      await pharmacy.destroy();
    }

      async getAllPharmacys(): Promise<IPharmacy[] | null> {
        const pharmacys = await Pharmacy.findAll();
        if (!pharmacys || pharmacys.length === 0) {
          return null;
        }
        return pharmacys.map(pharmacy => pharmacy.toJSON() as IPharmacy);
      }
    
      async getPharmacyProfileImage(id: string): Promise<string | null>{
        const pharmacy = await Pharmacy.findByPk(id);
    
        if(!pharmacy){
            throw new BadRequestError("A farmácia não existe");
        }
    
        if (!pharmacy.profileImage) {
            return null;
        }
    
        return pharmacy.profileImage;
      }
    
      async setPharmacyProfileImage(id: string, imageName: string): Promise<boolean> {
        const pharmacy = await Pharmacy.findByPk(id);
    
        if (!pharmacy) {
            throw new BadRequestError("A farmácia não existe");
        }
    
        if (pharmacy.profileImage === imageName) return false;
    
        await pharmacy.update({ profileImage: imageName });
    
        return true; 
      }
}


export const pharmacyService = new PharmacyService();