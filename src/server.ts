import "reflect-metadata";
import logger from "./config/Logger";
import { ApiEnvironment } from "./enums/Api/ApiEnvironment";
import app from "./routes";
import { generateASCII } from "./utils/NameGenerator";
import { Database } from "./database/Connection";
import { config } from "dotenv";
import packageJson from "../package.json";

import { Request } from "express";
import { initModels } from "./database/InitModels";

config();

function test(req: Request) {
  console.log(req.user);
}


const API_NAME: string = packageJson.name;
const APP_VERSION: string = packageJson.version;
const API_VERSION: string = "v" + (process.env.API_VERSION || "1"); 
const ENVIRONMENT: string = process.env.ENVIRONMENT === "dev" ? ApiEnvironment.DEV : ApiEnvironment.PROD; 
const PORT: number = Number(process.env.API_PORT) || 8088;

const stopServer = async () => {
  logger.warn("Parando a aplicação...");
  await Database.disconnect();
  logger.warn("Conexão com o banco de dados encerrada");
  logger.end();

  setTimeout(() => {
    process.exit(0);
  }, 1000);
};

function getHorizontalSize(asciiArt: string): number {
  const size = Math.max(...asciiArt.split("\n").map((line) => line.length));
  return size;
}

const startServer = async () => {
  try {
    const asciiArt = await generateASCII(API_NAME);

    console.log("Conectando com o banco de dados...");
    await Database.connect();
    initModels();
    const horizontalSize = getHorizontalSize(asciiArt) + 1;

    console.log(asciiArt);
    console.log("=".repeat(horizontalSize));
    console.log(`Versão do app: ${APP_VERSION}`);
    console.log(`Versão API: ${API_VERSION}`);
    console.log(`Ambiente: ${ENVIRONMENT}`);
    console.log("=".repeat(horizontalSize));

    app.listen(PORT, () => {
      logger.info(`Aplicação iniciada com sucesso na porta ${PORT}`);
    });
  } catch (err) {
    logger.error(`Erro ao iniciar aplicação: ${err}`);
    stopServer();
  }
};

startServer();