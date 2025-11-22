import { IUser } from "../../src/interfaces/IUser";
import { IPharmacy } from "../interfaces/IPharmacy";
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