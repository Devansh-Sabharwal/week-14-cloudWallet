import { NextResponse } from "next/server";

type Params = {
  params: {
    id: string;
  };
};

export async function GET(req: Request, { params }: Params) {
  const { id } = params;

  if (!id) {
    return NextResponse.json(
      { error: "Missing id parameter" },
      { status: 400 }
    );
  }

  return NextResponse.json({ id, message: `Fetched transaction ${id}` });
}
