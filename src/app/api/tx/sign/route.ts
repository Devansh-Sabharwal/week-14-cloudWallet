import { Keypair, Transaction, Connection } from "@solana/web3.js";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prismaClient } from "@/db";
import { decrypt } from "@/lib/encryption";
import bs58 from "bs58";
const connection = new Connection("https://api.devnet.solana.com");

export async function POST(request: Request) {
  try {
    console.log("req reached");
    const cookieStore = await cookies();
    const token = cookieStore.get("auth")?.value;
    console.log("token", token);
    if (!token) return new NextResponse("Unauthorized", { status: 401 });
    const user = jwt.verify(token, process.env.JWT_SECRET!);
    console.log("user", user);
    //@ts-ignore
    const email = user.email;
    const u = await prismaClient.user.findFirst({
      where: {
        email,
      },
    });

    if (!u) return new NextResponse("Unauthorized", { status: 401 });
    const { iv, content, tag } = JSON.parse(u.privateKey!);
    const decryptedPrivateKey = decrypt({ iv, content, tag });

    const data = await request.json();

    const keyPair = Keypair.fromSecretKey(bs58.decode(decryptedPrivateKey));

    console.log("balance", await connection.getBalance(keyPair.publicKey));

    const serializedTx = data.tx;
    const tx = Transaction.from(Buffer.from(serializedTx));
    const { blockhash } = await connection.getLatestBlockhash();
    tx.recentBlockhash = blockhash;
    tx.feePayer = keyPair.publicKey;
    tx.sign(keyPair);

    const signature = await connection.sendTransaction(tx, [keyPair]);
    console.log(signature);

    return NextResponse.json({ message: "Transaction Sent Successfully" });
  } catch (e) {
    console.log(e);
  }
}
