import { z } from "zod";
import { passwordSchema } from "./shared";

export const loginSchema = z.object({
  email: z.string().email("emailInvalid"),
  password: z.string().min(1, "passwordRequired"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z.string().min(1, "nameRequired"),
    surname: z.string().min(1, "surnameRequired"),
    middle_name: z.string().optional(),
    email: z.string().email("emailInvalid"),
    phone: z
      .string({ error: "phoneInvalid" })
      .regex(/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/, "phoneInvalid"),
    password: passwordSchema,
    confirm_password: z.string().min(1, "confirmPasswordRequired"),
    accept_agreement: z.literal(true, { error: "agreementRequired" }),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "passwordMismatch",
    path: ["confirm_password"],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;
