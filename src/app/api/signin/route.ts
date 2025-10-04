import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { prismaClient } from "@/db";
import bcrypt from "bcrypt";
export async function GET() {
  return NextResponse.json({ message: "Auth API!" });
}

export async function POST(request: Request) {
  const data = await request.json();
  const email = data.email;
  const password = data.password;
  const user = await prismaClient.user.findFirst({
    where: {
      email,
    },
  });
  if (!user) {
    return NextResponse.json(
      { message: "User doesn't exist Please Sign up" },
      { status: 400 }
    );
  } else {
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { message: "Incorrect Password" },
        { status: 401 }
      );
    }
    const token = jwt.sign({ email }, process.env.JWT_SECRET!, {
      expiresIn: "1d",
    });
    const cookieStore = await cookies();
    cookieStore.set("auth", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24, // 1 day
    });
    return NextResponse.json({
      message: "User signed in successfully!",
      pubKey: user.publicKey,
    });
  }
}
