import { Request, Response } from "express";
import { ApiEnvironment } from "../enums/Api/ApiEnvironment";
import { config } from "dotenv";
import packageJson from "../../package.json";
import { ApiStatusResponse } from "../utils/Responses/ApiStatusResponse";
import { SuccessResponse } from "../utils/Responses/SuccessResponse";

const API_NAME: string = packageJson.name;
const API_VERSION: string = "v" + (process.env.API_VERSION || "1");
const ENVIRONMENT: string = process.env.ENVIRONMENT || "dev";
const environment: ApiEnvironment =
  ENVIRONMENT === "prod" ? ApiEnvironment.PROD : ApiEnvironment.DEV;
    
config();

class StatusController {
  static getStatus(req: Request, res: Response) {
    const response: ApiStatusResponse = {
      appName: API_NAME,
      latestVersion: API_VERSION,
      environment: environment,
    };

    res.status(200).json(SuccessResponse(response, "API está online"));
  }
}

export default StatusController;