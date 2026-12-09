"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { loginSchema, registerSchema } from "@/lib/validations/auth.schema";
import { formatZodFieldErrors } from "@/lib/validations/helpers";
import type { ActionResult } from "@/types";

export async function registerAction(
  _previousState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const formInput = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  };

  const validationResult = registerSchema.safeParse(formInput);
  if (!validationResult.success) {
    return {
      success: false,
      message: "Please fix the highlighted errors.",
      fieldErrors: formatZodFieldErrors(validationResult.error),
    };
  }

  try {
    await connectToDatabase();

    const cleanEmail = validationResult.data.email.toLowerCase().trim();
    const emailAlreadyUsed = await User.exists({ email: cleanEmail });

    if (emailAlreadyUsed) {
      return {
        success: false,
        message: "An account with this email already exists.",
        fieldErrors: {
          email: ["An account with this email already exists."],
        },
      };
    }

    const hashedPassword = await bcrypt.hash(validationResult.data.password, 12);

    await User.create({
      name: validationResult.data.name,
      email: cleanEmail,
      password: hashedPassword,
      role: "USER",
    });

    await signIn("credentials", {
      email: cleanEmail,
      password: validationResult.data.password,
      redirect: false,
    });

    return {
      success: true,
      message: "Account created successfully.",
    };
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        success: false,
        message: "Account created, please sign in manually.",
      };
    }
    return {
      success: false,
      message: "Unable to create account right now. Please try again.",
    };
  }
}

export async function loginAction(
  _previousState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const formInput = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };

  const validationResult = loginSchema.safeParse(formInput);
  if (!validationResult.success) {
    return {
      success: false,
      message: "Please enter a valid email and password.",
      fieldErrors: formatZodFieldErrors(validationResult.error),
    };
  }

  try {
    const cleanEmail = validationResult.data.email.toLowerCase().trim();

    await signIn("credentials", {
      email: cleanEmail,
      password: validationResult.data.password,
      redirect: false,
    });

    return {
      success: true,
      message: "Signed in successfully.",
    };
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        success: false,
        message: "Invalid email or password.",
      };
    }
    return {
      success: false,
      message: "Unable to sign in right now. Please try again.",
    };
  }
}

export async function googleSignInAction(callbackUrl: string = "/") {
  await signIn("google", { redirectTo: callbackUrl });
}

export async function logoutAction() {
  await signOut({ redirect: false });
}
