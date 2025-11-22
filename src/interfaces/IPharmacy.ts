export interface IPharmacy {
  id: string;
  CNPJ: string;
  pharmacyName: string;
  address: string;
  addressNumber: number;
  location: {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
  };
  CEP: string;
  isPharmacy: boolean;
  email: string;
  phone: string;
  profileImage?: string;
  pharmacyPassword: string;
  createdAt: Date;
  updatedAt: Date;
  passwordResetToken?: string;
}