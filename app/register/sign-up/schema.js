import { z } from "zod";

const signupSchema = z
  .object({
    username: z.string().trim().nonempty("Full name is required"),
    email: z
      .string()
      .trim()
      .email("Enter a valid email address")
      .nonempty("Email address is required"),
    password: z
      .string()
      .min(6, "Min 6 chars required")
      .nonempty("Field required"),
    confirm_password: z.string().nonempty("Field required"),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

export default signupSchema;
