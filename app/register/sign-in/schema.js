import { z } from "zod";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .nonempty("Email address is required")
    .email("Enter a valid email address"),
  password: z.string().nonempty("Password is required"),
});

export default loginSchema;
