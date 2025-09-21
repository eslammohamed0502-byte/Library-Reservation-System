import { NextFunction, Request, Response } from "express";

import { AppError } from "../utils/classError"


export const authorization = (accessRoles: string[] = []) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const userRole = req?.user?.role;

    if (!userRole || !accessRoles.includes(userRole)) {
      throw new AppError("Forbidden: You don't have enough permission to access this resource", 403);
    }

    return next();
  };
};
