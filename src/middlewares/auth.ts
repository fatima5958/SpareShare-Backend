import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt";
import { UnauthorizedError, ForbiddenError } from "../utils/errors";
import { User, IUser } from "../modules/users/model";

// Extend express request interface inline to support req.user property mapping
declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}

export const protect = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token: string | undefined;

    // 1. Read token from Authorization Header or Cookies
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies && req.cookies.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return next(new UnauthorizedError("You are not logged in. Please log in to gain access."));
    }

    // 2. Verification of JWT
    const decoded = verifyAccessToken(token);

    // 3. Verify user still exists in database
    const currentUser = await User.findById(decoded.userId).select("+password");
    if (!currentUser) {
      return next(new UnauthorizedError("The user belonging to this token no longer exists."));
    }

    // 4. Verify user status is active
    if (currentUser.status !== "active") {
      return next(new ForbiddenError(`Your account has been ${currentUser.status}. Please contact support.`));
    }

    // 5. Store user reference in request context
    req.user = currentUser;
    next();
  } catch (error: any) {
    return next(new UnauthorizedError("Invalid or expired access token. Please re-authenticate."));
  }
};

export const restrictTo = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ForbiddenError("You do not have permission to perform this action."));
    }
    next();
  };
};
