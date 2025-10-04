"use client";
import { useState } from "react";
import {
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
  Connection,
} from "@solana/web3.js";

const connection = new Connection("https://api.devnet.solana.com");
const pubKey = localStorage.getItem("pubKey")!;
export default function App() {
  const sendSolana = async () => {
    const tx = new Transaction();
    const recipientAddress = new PublicKey(recipient);
    const ix = SystemProgram.transfer({
      fromPubkey: new PublicKey(pubKey),
      toPubkey: recipientAddress,
      lamports: amount * LAMPORTS_PER_SOL,
    });
    tx.add(ix);
    const recentHash = await connection.getLatestBlockhash();
    tx.recentBlockhash = recentHash.blockhash;
    tx.feePayer = new PublicKey(pubKey);
    const serializedTx = tx.serialize({
      requireAllSignatures: false,
      verifySignatures: false,
    });
    try {
      const res = await fetch("http://localhost:3000/api/tx/sign", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ tx: serializedTx }),
      });
      const data = await res.json();
      console.log(data);
    } catch (e) {
      console.log(e);
    }
  };
  const [recipient, setRecipient] = useState<string>("");
  const [amount, setAmount] = useState<number>(0);
  return (
    <div>
      <input
        type="text"
        onChange={(e) => setRecipient(e.target.value)}
        className="p-4 text-lg"
        placeholder="Enter recipient address"
      />
      <input
        type="number"
        onChange={(e) => setAmount(parseFloat(e.target.value))}
        className="p-4 text-lg"
        placeholder="Enter Amount"
      />
      <button
        onClick={sendSolana}
        className="px-4 py-2 rounded-xl bg-blue-500 text-white"
      >
        Submit
      </button>
    </div>
  );
}
