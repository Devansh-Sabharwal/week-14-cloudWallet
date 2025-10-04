import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ message: "Auth API!" });
}

export async function POST(request: Request) {
  const data = await request.json();
  const username = data.username;
  const password = data.password;
  return NextResponse.json({ username, password });
}
