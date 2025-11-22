import "dotenv/config";

function required(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`❌ Missing required env var: ${key}`);
  }
  return value;
}

export const ENV = {
  APP: {
    PORT: Number(process.env.PORT) || 8088,
    VERSION: process.env.API_VERSION || "1.0.0",
    ENVIRONMENT: process.env.ENVIRONMENT || "dev",
    MAINTENANCE: process.env.MAINTENANCE || "false",
  },
  DB: {
    NAME: required("DB_NAME"),
    USER: required("DB_USER"),
    PASS: required("DB_PASS"),
    HOST: process.env.DB_HOST || "localhost",
    PORT: Number(process.env.DB_PORT) || 3306,
  },
  AUTH: {
    JWT_SECRET: required("JWT_SECRET"),
    JWT_EXPIRES: process.env.JWT_EXPIRES || "1d",
  },
  EMAIL:{
    SMTP_HOST: required("SMTP_HOST"),
    SMTP_PORT: Number(process.env.SMTP_PORT) || 587,
    SMTP_USER: required("SMTP_USER"),
    SMTP_PASS: required("SMTP_PASS"),
    SMTP_CHARSET: process.env.SMTP_CHARSET || "utf-8",
    SMPTP_SECURE: process.env.SMTP_SECURE || "SLL",
  }
};
