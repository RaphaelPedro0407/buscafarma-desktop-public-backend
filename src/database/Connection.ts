
import { Sequelize } from "sequelize";
import { ENV } from "../config/env";

export class Database {
  private static instance: Sequelize;

  public static async connect(): Promise<Sequelize> {
    if (!Database.instance) {
      Database.instance = new Sequelize(
        ENV.DB.NAME,
        ENV.DB.USER,
        ENV.DB.PASS,
        {
          host: ENV.DB.HOST,
          port: ENV.DB.PORT,
          dialect: "mysql",
          logging: false,
          pool: { max: 20, min: 0, acquire: 30000, idle: 10000 },
        }
      );

      try {
        await Database.instance.authenticate();
        console.log("✅ Conectado ao banco de dados com sucesso.");
      } catch (error) {
        console.error("❌ Erro ao conectar ao banco de dados:", error);
        throw error;
      }
    }

    return Database.instance;
  }

  public static getInstance(): Sequelize {
    if (!Database.instance) {
      throw new Error("Banco ainda não conectado. Rode Database.connect() primeiro.");
    }
    return Database.instance;
  }

  public static async disconnect(): Promise<void> {
    if (Database.instance) {
      try {
        await Database.instance.close();
        console.log("🔌 Conexão com o banco de dados encerrada.");
      } catch (error) {
        console.error("❌ Erro ao encerrar a conexão:", error);
      }
    }
  }
}
