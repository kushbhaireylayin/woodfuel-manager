import NextAuth from "next-auth"
import { authOptions } from "@/lib/auth"

// Make the handlers async and await the params
export async function GET(
  req: Request,
  { params }: { params: Promise<{ nextauth: string[] }> }
) {
  const nextauthParams = await params;
  const handler = NextAuth(authOptions);
  return handler(req, { params: nextauthParams });
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ nextauth: string[] }> }
) {
  const nextauthParams = await params;
  const handler = NextAuth(authOptions);
  return handler(req, { params: nextauthParams });
}