import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../../../config/env";
import { AppError } from "../../../utils/app-error";
import {
  createUser,
  findUserByEmail,
} from "../repositories/auth.repository";
import { LoginInput, SignupInput } from "../auth.validation";

export const signupUser = async (userData: SignupInput) => {
  const existingUser = await findUserByEmail(userData.email);

  if (existingUser) {
    throw new AppError("Email already exists", 409);
  }

  const hashedPassword = await bcrypt.hash(userData.password, 10);

  const user = await createUser(userData, hashedPassword);

  return user;
};

export const loginUser = async (loginData: LoginInput) => {
  const user = await findUserByEmail(loginData.email);

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const isPasswordMatched = await bcrypt.compare(
    loginData.password,
    user.password
  );

  if (!isPasswordMatched) {
    throw new AppError("Invalid email or password", 401);
  }

const token = jwt.sign(
  {
    userId: user.id,
    email: user.email,
    role: user.role,
  },
  env.JWT_SECRET,
  {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  }
);

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};