// routes/recuperasenha.ts
import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { z } from "zod";
import { randomBytes } from "crypto";
import nodemailer from "nodemailer";
import dayjs from "dayjs";

const prisma = new PrismaClient();
const router = Router();

const recoverSchema = z.object({
  email: z.string().email(),
});

async function sendEmail(to: string, subject: string, html: string) {
  const transporter = nodemailer.createTransport({
    host: "sandbox.smtp.mailtrap.io",
    port: 587,
    auth: {
      user: process.env.MAILTRAP_USER!,
      pass: process.env.MAILTRAP_PASS!,
    },
  });

  await transporter.sendMail({
    from: '"Restaurante Granada Bistrot" <andrei.granada89@gmail.com>',
    to,
    subject,
    html,
  });
}

router.post("/", async (req, res) => {
  const validation = recoverSchema.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({ error: validation.error });
  }

  const { email } = validation.data;
  const cliente = await prisma.cliente.findUnique({ where: { email } });

  if (!cliente) {
    return res.status(400).json({ error: "Email não encontrado." });
  }

  const token = randomBytes(32).toString("hex");
  const expiracao = dayjs().add(1, "hour").toDate();

  await prisma.tokenRecuperacao.create({
    data: {
      token,
      expiracao,
      clienteId: cliente.id,
    },
  });

  const resetLink = `${process.env.FRONTEND_URL}/recuperasenha/${token}`;

  await sendEmail(
    email,
    "Recuperação de senha",
    `<p>Olá, ${cliente.nome},</p>
     <p>Para redefinir sua senha, clique no link abaixo:</p>
     <a href="${resetLink}">${resetLink}</a>
     <p>Este link expira em 1 hora.</p>`
  );

  return res.status(200).json({ message: "Email de recuperação enviado." });
});

export default router;
