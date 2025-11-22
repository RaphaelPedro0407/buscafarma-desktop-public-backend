import jwt from "jsonwebtoken";
import { RefreshToken } from "../models/RefreshToken";
import { v4 as uuidv4 } from "uuid";
import { ResetToken } from "../models/ResetToken";
import { ResetTypes } from "../enums/User/ResetTypes";

const SECRET_KEY = process.env.JWT_SECRET as string;

class AuthService {
  public async createTokens(
    userId: string,
    accountType: "user" | "pharmacy",
    userAgent: string,
    ip: string
  ): Promise<{ refreshToken: string; accessToken: string }> {
    const payload = { id: userId, type: accountType };
    const accessToken = jwt.sign(payload, SECRET_KEY, {
      expiresIn: "30min",
      subject: userId,
    });

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 dias

    let refreshToken = await RefreshToken.findOne({
      where: { userId, userAgent, ip },
    });

    if (refreshToken) {
      refreshToken.token = uuidv4();
      refreshToken.expiresAt = expiresAt;
      refreshToken.accountType = accountType;
      await refreshToken.save();
    } else {
      refreshToken = await RefreshToken.create({
        id: uuidv4(),
        ...(accountType === "user"
          ? { userId }
          : { pharmacyId: userId }),
        accountType,
        userAgent,
        ip,
        token: uuidv4(),
        expiresAt,
        createdAt: new Date(),
      });
    }

    return { accessToken, refreshToken: refreshToken.token };
  }

  public async deleteRefreshToken(refreshToken: string): Promise<boolean> {
    const deletedCount = await RefreshToken.destroy({
      where: { token: refreshToken },
      limit: 1,
    });

    return deletedCount > 0;
  }

  public async deleteRefreshTokens(userId: string): Promise<boolean> {
    const deletedCount = await RefreshToken.destroy({
      where: { userId },
    });

    return deletedCount > 0;
  }

  public async createResetToken(
    userId: string,
    accountType: "user" | "pharmacy",
    userAgent: string,
    ip: string,
    type: ResetTypes
  ): Promise<string> {
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 min

    let resetToken = await ResetToken.findOne({
      where: { userId, accountType, userAgent, ip, type },
    });

    if (resetToken) {
      resetToken.token = uuidv4();
      resetToken.expiresAt = expiresAt;
      resetToken.accountType = accountType;
      await resetToken.save();
    } else {
      resetToken = await ResetToken.create({
        id: uuidv4(),
        userId,
        accountType,
        userAgent,
        ip,
        type,
        token: uuidv4(),
        expiresAt,
      });
    }

    return resetToken.token;
  }

  public async deleteToken(resetToken: string): Promise<boolean> {
    const deletedCount = await ResetToken.destroy({
      where: { token: resetToken },
    });

    return deletedCount > 0;
  }
}

export const authService = new AuthService();