
import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth.middleware";

const authorizeRoles = (...allowedRoles: string[]) => {
  return (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
        data: null,
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "You are not authorized to access this resource",
        data: null,
      });
      return;
    }

    next();
  };
};

export default authorizeRoles;
