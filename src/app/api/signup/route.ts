import { prismaClient } from "@/db";
import { Keypair } from "@solana/web3.js";
import { NextResponse } from "next/server";
import bs58 from "bs58";
import bcrypt from "bcrypt";
import { encrypt } from "@/lib/encryption";
export async function GET() {
  return NextResponse.json({ message: "signup API!" });
}

export async function POST(request: Request) {
  const data = await request.json();
  const username = data.username;
  const email = data.email;
  const password = data.password;

  try {
    const user = await prismaClient.user.findFirst({
      where: {
        email,
      },
    });
    if (user) {
      return NextResponse.json(
        { message: "User exist Please Sign in" },
        { status: 400 }
      );
    } else {
      const keypair = new Keypair();
      const publicKey = keypair.publicKey;
      const hashedPassword = await bcrypt.hash(password, 10);
      const { iv, content, tag } = encrypt(bs58.encode(keypair.secretKey));
      await prismaClient.user.create({
        data: {
          username,
          password: hashedPassword,
          email,
          publicKey: bs58.encode(publicKey.toBytes()),
          privateKey: JSON.stringify({ iv, content, tag }),
        },
      });
      return NextResponse.json({ message: "User signed up successfully" });
    }
  } catch (e) {
    NextResponse.json({ message: "DB error" }, { status: 500 });
  }
}
