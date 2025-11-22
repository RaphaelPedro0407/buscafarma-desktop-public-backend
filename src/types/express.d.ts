import { IPharmacy } from "../interfaces/IPharmacy";
import { IUser } from "../interfaces/IUser";

declare global {
  namespace Express {
    interface Request {
      user?: IUser;
      pharmacy?: IPharmacy;
      newFilename?: string;
    }
  }
}

export {};