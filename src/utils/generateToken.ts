import jwt from "jsonwebtoken";

export const generateToken = (
  id: string,
  role: string,
  building?: string
): string => {
  return jwt.sign({ _id: id, role, building }, process.env.JWT_SECRET!);
};
