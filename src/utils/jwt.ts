import jwt from "jsonwebtoken";
import { ENV } from "../config/env";

export interface ITokenPayload {
  userId: string;
  role: "contributor" | "receiver" | "admin";
}

export const signAccessToken = (payload: ITokenPayload): string => {
  return jwt.sign(payload, ENV.JWT_SECRET, {
    expiresIn: ENV.JWT_ACCESS_EXPIRY as any,
  });
};

export const signRefreshToken = (payload: ITokenPayload): string => {
  return jwt.sign(payload, ENV.JWT_REFRESH_SECRET, {
    expiresIn: ENV.JWT_REFRESH_EXPIRY as any,
  });
};

export const verifyAccessToken = (token: string): ITokenPayload => {
  return jwt.verify(token, ENV.JWT_SECRET) as ITokenPayload;
};

export const verifyRefreshToken = (token: string): ITokenPayload => {
  return jwt.verify(token, ENV.JWT_REFRESH_SECRET) as ITokenPayload;
};
