import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { name, email, message } = await request.json();

  const emailOk = typeof email === "string" && /^\S+@\S+\.\S+$/.test(email);
  const messageOk = typeof message === "string" && message.trim().length >= 3;

  if (!emailOk || !messageOk) {
    return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  }

  // TODO: enviar de verdade (Resend, Nodemailer, Formspree...).
  // Por enquanto só registra no terminal do servidor.
  console.log("Nova mensagem de contato:", { name, email, message });

  return NextResponse.json({ ok: true });
}