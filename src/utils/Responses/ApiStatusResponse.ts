import { ApiEnvironment } from "../../enums/Api/ApiEnvironment";

export interface ApiStatusResponse {
  appName: string;
  latestVersion: string;
  environment: ApiEnvironment;
}