import { z } from "zod";

// SCHEMAS //
const usernameSchema = z.string()
   .trim()
   .min(4, "Username must be atleast 4 characters")
   .regex(/^[a-z_]+$/, "Username must only contain lowercase alphabetic and \"_\" characters.");

const emailSchema = z.string()
  .min(6, "Email must be atleast 5 characters")
  .regex(/^[a-z0-9_]+@[a-z]+\.[a-z]+(\.[a-z]+)?$/, "Incorrect email.");

const passwordSchema = z.string()
  .min(4, "Password must be atleast 4 characters");
//        //

function validate(data: string, schema: z.ZodString): string | null {
  const parsed = schema.safeParse(data);
  if (parsed.success) {
    return null;
  }

  const issues = parsed.error.issues.map(x => x.message);
  if (issues.length == 0) {
    return null;
  }

  return issues[0];
}

export function validateUsername(username: string): string | null {
  return validate(username, usernameSchema);
}

export function validateEmail(email: string): string | null {
  return validate(email, emailSchema);
}

export function validatePassword(password: string): string | null {
  return validate(password, passwordSchema);
}