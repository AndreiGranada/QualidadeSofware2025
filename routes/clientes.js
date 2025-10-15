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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const express_1 = require("express");
const bcrypt_1 = __importDefault(require("bcrypt"));
const zod_1 = require("zod");
const prisma = new client_1.PrismaClient();
const router = (0, express_1.Router)();
const clienteSchema = zod_1.z.object({
    nome: zod_1.z.string().min(10, { message: "Nome deve possuir, no mínimo, 10 caracteres" }),
    email: zod_1.z.string().email(),
    senha: zod_1.z.string()
});
router.get("/", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const clientes = yield prisma.cliente.findMany();
        res.status(200).json(clientes);
    }
    catch (error) {
        res.status(400).json(error);
    }
}));
function validaSenha(senha) {
    const mensa = [];
    // .length: retorna o tamanho da string (da senha)
    if (senha.length < 8) {
        mensa.push("Erro... senha deve possuir, no mínimo, 8 caracteres");
    }
    // contadores
    let pequenas = 0;
    let grandes = 0;
    let numeros = 0;
    let simbolos = 0;
    // senha = "abc123"
    // letra = "a"
    // percorre as letras da variável senha
    for (const letra of senha) {
        // expressão regular
        if ((/[a-z]/).test(letra)) {
            pequenas++;
        }
        else if ((/[A-Z]/).test(letra)) {
            grandes++;
        }
        else if ((/[0-9]/).test(letra)) {
            numeros++;
        }
        else {
            simbolos++;
        }
    }
    if (pequenas == 0) {
        mensa.push("Erro... senha deve possuir letra(s) minúscula(s)");
    }
    if (grandes == 0) {
        mensa.push("Erro... senha deve possuir letra(s) maiúscula(s)");
    }
    if (numeros == 0) {
        mensa.push("Erro... senha deve possuir número(s)");
    }
    if (simbolos == 0) {
        mensa.push("Erro... senha deve possuir símbolo(s)");
    }
    return mensa;
}
router.post("/", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const valida = clienteSchema.safeParse(req.body);
    if (!valida.success) {
        res.status(400).json({ erro: valida.error });
        return;
    }
    const erros = validaSenha(valida.data.senha);
    if (erros.length > 0) {
        res.status(400).json({ erro: erros.join("; ") });
        return;
    }
    // 12 é o número de voltas (repetições) que o algoritmo faz
    // para gerar o salt (sal/tempero)
    const salt = bcrypt_1.default.genSaltSync(12);
    // gera o hash da senha acrescida do salt
    const hash = bcrypt_1.default.hashSync(valida.data.senha, salt);
    const { nome, email } = valida.data;
    // para o campo senha, atribui o hash gerado
    try {
        const cliente = yield prisma.cliente.create({
            data: { nome, email, senha: hash }
        });
        res.status(201).json(cliente);
    }
    catch (error) {
        res.status(400).json(error);
    }
}));
router.get("/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    try {
        const cliente = yield prisma.cliente.findFirst({
            where: { id }
        });
        res.status(200).json(cliente);
    }
    catch (error) {
        res.status(400).json(error);
    }
}));
exports.default = router;
