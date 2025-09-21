import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/classError";
import { decodedTokenAndFetchUser, GetSignature, TokenType } from "../utils/token";



export const authentication = (tokenType: TokenType = TokenType.accessToken) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    let token: string | undefined;
    let signature: string | undefined;
    if (tokenType === TokenType.accessToken) {
      const { authorization } = req.headers;
      const [prefix, t] = authorization?.split(' ') || [];
      if (!t || !prefix) throw new AppError('Wrong Token', 403);
      token = t;
      const sig = await GetSignature(tokenType, prefix);
      signature = sig === null ? undefined : sig;
      if (!signature) throw new AppError('Invalid Token', 403);
    }
    if (tokenType === TokenType.refreshToken) {
      if (req.cookies.admin_refresh_token) {
        token = req.cookies.admin_refresh_token;
        signature = process.env.REFRESH_TOKEN_ADMIN!;
      } else if (req.cookies.user_refresh_token) {
        token = req.cookies.user_refresh_token;
        signature = process.env.REFRESH_TOKEN_USER!;
      }
      if (!token || !signature) throw new AppError('Refresh token required', 400);
    }
    const decoded = await decodedTokenAndFetchUser(token!, signature!, req.path);
    if (!decoded) throw new AppError('Invalid Token', 403);

    req.user = decoded.user;
    req.decoded = decoded.decoded;
    return next();
  };
};
