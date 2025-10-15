"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const express_1 = require("express");
const zod_1 = require("zod");
const prisma = new client_1.PrismaClient();
const router = (0, express_1.Router)();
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
const pratoSchema = zod_1.z.object({
    nome: zod_1.z.string(),
    tipo: zod_1.z.nativeEnum(client_1.Tipo),
    num_pessoas: zod_1.z.number(),
    preco: zod_1.z.number(),
    acompanhamento: zod_1.z.string(),
    descricao: zod_1.z.string(),
    foto: zod_1.z.string(), // URL da foto
});
router.get("/", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const pratos = yield prisma.prato.findMany({
            orderBy: { nome: "desc" },
        });
        res.status(200).json(pratos);
    }
    catch (error) {
        res.status(500).json({ erro: error });
    }
}));
router.post("/", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const valida = pratoSchema.safeParse(req.body);
    if (!valida.success) {
        res.status(400).json({ erro: valida.error });
        return;
    }
    const { nome, tipo = "CARNE", num_pessoas, preco, acompanhamento, descricao, foto, } = valida.data;
    try {
        const prato = yield prisma.prato.create({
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
    }
    catch (error) {
        res.status(400).json({ error });
    }
}));
router.delete("/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    try {
        const prato = yield prisma.prato.delete({
            where: { id: Number(id) },
        });
        res.status(200).json(prato);
    }
    catch (error) {
        res.status(400).json({ erro: error });
    }
}));
router.put("/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const valida = pratoSchema.safeParse(req.body);
    if (!valida.success) {
        res.status(400).json({ erro: valida.error });
        return;
    }
    const { nome, tipo, num_pessoas, preco, acompanhamento, descricao, foto } = valida.data;
    try {
        const prato = yield prisma.prato.update({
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
    }
    catch (error) {
        res.status(400).json({ error });
    }
}));
router.get("/pesquisa/:termo", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { termo } = req.params;
    // tenta converter para número
    const termoNumero = Number(termo);
    // is Not a Number, ou seja, se não é um número: filtra por texto
    if (isNaN(termoNumero)) {
        try {
            const pratos = yield prisma.prato.findMany({
                where: {
                    nome: { contains: termo },
                },
            });
            res.status(200).json(pratos);
        }
        catch (error) {
            res.status(500).json({ erro: error });
        }
    }
    else {
        if (termoNumero <= 3000) {
            try {
                const pratos = yield prisma.prato.findMany({
                    where: { num_pessoas: termoNumero },
                });
                res.status(200).json(pratos);
            }
            catch (error) {
                res.status(500).json({ erro: error });
            }
        }
        else {
            try {
                const pratos = yield prisma.prato.findMany({
                    where: { preco: { lte: termoNumero } },
                });
                res.status(200).json(pratos);
            }
            catch (error) {
                res.status(500).json({ erro: error });
            }
        }
    }
}));
router.get("/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    try {
        const prato = yield prisma.prato.findUnique({
            where: { id: Number(id) },
        });
        res.status(200).json(prato);
    }
    catch (error) {
        res.status(400).json(error);
    }
}));
exports.default = router;
