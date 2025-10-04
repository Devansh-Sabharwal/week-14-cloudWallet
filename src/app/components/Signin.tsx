"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SignIn() {
  const [password, setPassword] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const router = useRouter();
  const signin = async () => {
    try {
      const res = await fetch("http://localhost:3000/api/signin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          password,
          email,
        }),
      });
      const data = await res.json();
      console.log(data);
      localStorage.setItem("pubKey", data.pubKey);
      router.push("/dashboard");
    } catch (e) {
      console.log(e);
    }
  };
  return (
    <div>
      <input
        onChange={(e) => {
          setEmail(e.target.value);
        }}
        type="text"
        placeholder="email"
      />
      <input
        onChange={(e) => {
          setPassword(e.target.value);
        }}
        type="text"
        placeholder="password"
      />
      <div
        onClick={signin}
        className="text-lg px-4 py-2 rounded-xl bg-blue-500 text-white"
      >
        Submit
      </div>
    </div>
  );
}
