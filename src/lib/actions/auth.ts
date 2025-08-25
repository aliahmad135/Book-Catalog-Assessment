"use server";

import { hash } from "bcrypt";
import { prisma } from "@/lib/db";
import { z } from "zod";

const signUpSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name is too long"),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100, "Password is too long"),
});

export async function signUpAction(formData: FormData) {
  try {
    const name = formData.get("name")?.toString().trim();
    const email = formData.get("email")?.toString().trim().toLowerCase();
    const password = formData.get("password")?.toString();

    const validationResult = signUpSchema.safeParse({
      name,
      email,
      password,
    });

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      return {
        error: firstError?.message || "Invalid input data",
        success: null,
      };
    }

    const {
      name: validName,
      email: validEmail,
      password: validPassword,
    } = validationResult.data;

    const existingUser = await prisma.user.findUnique({
      where: { email: validEmail },
    });

    if (existingUser) {
      return {
        error:
          "An account with this email already exists. Please sign in instead.",
        success: null,
      };
    }

    const hashedPassword = await hash(validPassword, 12);

    const newUser = await prisma.user.create({
      data: {
        name: validName,
        email: validEmail,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    return {
      error: null,
      success: "Account created successfully! You can now sign in.",
      user: newUser,
    };
  } catch (error) {
    console.error("Sign-up error:", error);

    if (error instanceof Error && error.message.includes("Unique constraint")) {
      return {
        error:
          "An account with this email already exists. Please sign in instead.",
        success: null,
      };
    }

    return {
      error: "An unexpected error occurred. Please try again later.",
      success: null,
    };
  }
}
