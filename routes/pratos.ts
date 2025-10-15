import { Tipo, PrismaClient } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";

const prisma = new PrismaClient();

const router = Router();
// const prisma = new PrismaClient({
//   log: [
//     {
//       emit: 'event',
//       level: 'query',
//     },
//     {
//       emit: 'stdout',
//       level: 'error',
//     },
//     {
//       emit: 'stdout',
//       level: 'info',
//     },
//     {
//       emit: 'stdout',
//       level: 'warn',
//     },
//   ],
// })

// prisma.$on('query', (e) => {
//   console.log('Query: ' + e.query)
//   console.log('Params: ' + e.params)
//   console.log('Duration: ' + e.duration + 'ms')
// })
/*
router.get("/", async (req, res) => {
    try {
        const pratos = await prisma.prato.findMany({
            orderBy: { id: 'desc' },
        })
        res.status(200).json(pratos)
    } catch (error) {
        res.status(500).json({ erro: error })
    }
})

router.post("/", async (req, res) => {
    // recebe as variáveis vindas no corpo da requisição
    const {Nome, Tipo, Num_Pessoas, Preco, Acompanhamento, Informacoes  } = req.body

    // verifica se campos obrigatórios foram passados
    if (!Nome || !Tipo || !Num_Pessoas || !Preco || !Acompanhamento || !Informacoes) {
        res.status(400).json({ erro: "Informe os campos Nome, Tipo, Num_Pessoas, Preco, Acompanhamento e Informacoes" })
        return
    }

    try {
        const prato = await prisma.prato.create({
            data: { Nome, Tipo, Num_Pessoas, Preco, Acompanhamento, Informacoes }
        })
        res.status(201).json(prato)
    } catch (error) {
        res.status(400).json({ erro: error })
    }
})

router.put("/:id", async (req, res) => {
    // recebe o id passado como parâmetro
    const { id } = req.params

    const { Nome, Tipo, Num_Pessoas, Preco, Acompanhamento, Informacoes} = req.body

    // verifica se campos obrigatórios foram passados
    if (!Nome || !Tipo || !Num_Pessoas || !Preco || !Acompanhamento || !Informacoes) {
        res.status(400).json({ erro: "Informe os campos Nome, Tipo, Num_Pessoas, Preco, Acompanhamento e Informacoes" })
        return
    }

    try {
        const prato = await prisma.prato.update({
            where: { id: Number(id) },
            data: { Nome, Tipo, Num_Pessoas, Preco, Acompanhamento, Informacoes }
        })
        res.status(200).json(prato)
    } catch (error) {
        res.status(400).json({ erro: error })
    }
})

router.delete("/:id", async (req, res) => {
    // recebe o id passado como parâmetro
    const { id } = req.params

    // realiza a exclusão da viagem
    try {
        const prato = await prisma.prato.delete({
            where: { id: Number(id) }
        })
        res.status(200).json(prato)
    } catch (error) {
        res.status(400).json({ erro: error })
    }
})*/
const pratoSchema = z.object({
  nome: z.string(),
  tipo: z.nativeEnum(Tipo),
  num_pessoas: z.number(),
  preco: z.number(),
  acompanhamento: z.string(),
  descricao: z.string(),
  foto: z.string(), // URL da foto
});

router.get("/", async (req, res) => {
  try {
    const pratos = await prisma.prato.findMany({
      orderBy: { nome: "desc" },
    });
    res.status(200).json(pratos);
  } catch (error) {
    res.status(500).json({ erro: error });
  }
});

router.post("/", async (req, res) => {
  const valida = pratoSchema.safeParse(req.body);
  if (!valida.success) {
    res.status(400).json({ erro: valida.error });
    return;
  }

  const {
    nome,
    tipo = "CARNE",
    num_pessoas,
    preco,
    acompanhamento,
    descricao,
    foto,
  } = valida.data;

  try {
    const prato = await prisma.prato.create({
      data: {
        nome,
        tipo,
        num_pessoas,
        preco,
        acompanhamento,
        descricao,
        foto,
      },
    });
    res.status(201).json(prato);
  } catch (error) {
    res.status(400).json({ error });
  }
});

router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const prato = await prisma.prato.delete({
      where: { id: Number(id) },
    });
    res.status(200).json(prato);
  } catch (error) {
    res.status(400).json({ erro: error });
  }
});

router.put("/:id", async (req, res) => {
  const { id } = req.params;

  const valida = pratoSchema.safeParse(req.body);
  if (!valida.success) {
    res.status(400).json({ erro: valida.error });
    return;
  }

  const { nome, tipo, num_pessoas, preco, acompanhamento, descricao, foto} =
    valida.data;

  try {
    const prato = await prisma.prato.update({
      where: { id: Number(id) },
      data: {
        nome,
        tipo,
        num_pessoas,
        preco,
        acompanhamento,
        descricao,
        foto,
      },
    });
    res.status(200).json(prato);
  } catch (error) {
    res.status(400).json({ error });
  }
});

router.get("/pesquisa/:termo", async (req, res) => {
  const { termo } = req.params;

  // tenta converter para número
  const termoNumero = Number(termo);

  // is Not a Number, ou seja, se não é um número: filtra por texto
  if (isNaN(termoNumero)) {
    try {
      const pratos = await prisma.prato.findMany({
        where: {
          nome: { contains: termo },
        },
      });
      res.status(200).json(pratos);
    } catch (error) {
      res.status(500).json({ erro: error });
    }
  } else {
    if (termoNumero <= 3000) {
      try {
        const pratos = await prisma.prato.findMany({
          where: { num_pessoas: termoNumero },
        });
        res.status(200).json(pratos);
      } catch (error) {
        res.status(500).json({ erro: error });
      }
    } else {
      try {
        const pratos = await prisma.prato.findMany({
          where: { preco: { lte: termoNumero } },
        });
        res.status(200).json(pratos);
      } catch (error) {
        res.status(500).json({ erro: error });
      }
    }
  }
});
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const prato = await prisma.prato.findUnique({
      where: { id: Number(id) },
    });
    res.status(200).json(prato);
  } catch (error) {
    res.status(400).json(error);
  }
});

export default router;
