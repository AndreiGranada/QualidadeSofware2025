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
const bcrypt_1 = __importDefault(require("bcrypt"));
const prisma = new client_1.PrismaClient();
function criarAdminInicial() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // Verifica se já existe algum super admin
            const superAdminExistente = yield prisma.admin.findFirst({
                where: {
                    nivel: client_1.NivelAdmin.SUPER_ADMIN
                }
            });
            if (superAdminExistente) {
                console.log("Já existe um super administrador cadastrado.");
                return;
            }
            // Criar senha hash
            const salt = bcrypt_1.default.genSaltSync(12);
            const senhaHash = bcrypt_1.default.hashSync("SuperAdmin123!", salt);
            // Criar super admin inicial
            const superAdmin = yield prisma.admin.create({
                data: {
                    nome: "Super Administrador",
                    email: "superadmin@restaurante.com",
                    senha: senhaHash,
                    nivel: client_1.NivelAdmin.SUPER_ADMIN,
                    ativo: true
                }
            });
            console.log("Super Administrador criado com sucesso:");
            console.log("Email: superadmin@restaurante.com");
            console.log("Senha: SuperAdmin123!");
            console.log("Nível: 1 (Super Admin - pode gerenciar tudo)");
            console.log("ID:", superAdmin.id);
            // Criar também um admin moderador de exemplo
            const senhaModeradorHash = bcrypt_1.default.hashSync("Moderador123!", salt);
            const moderador = yield prisma.admin.create({
                data: {
                    nome: "Administrador Moderador",
                    email: "moderador@restaurante.com",
                    senha: senhaModeradorHash,
                    nivel: client_1.NivelAdmin.MODERADOR,
                    ativo: true
                }
            });
            console.log("\nAdministrador Moderador criado com sucesso:");
            console.log("Email: moderador@restaurante.com");
            console.log("Senha: Moderador123!");
            console.log("Nível: 2 (Moderador - permissões intermediárias)");
            console.log("ID:", moderador.id);
        }
        catch (error) {
            console.error("Erro ao criar administradores:", error);
        }
        finally {
            yield prisma.$disconnect();
        }
    });
}
criarAdminInicial();
