import pool from "../../../config/db";
import { SignupInput } from "../auth.validation";

export const createUser = async (user: SignupInput, hashedPassword: string) => {
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [user.name, user.email, hashedPassword, user.role]
  );

  return result.rows[0];
};

export const findUserByEmail = async (email: string) => {
  const result = await pool.query(
    `SELECT id, name, email, password, role
     FROM users
     WHERE email = $1`,
    [email]
  );

  return result.rows[0] ?? null;
};