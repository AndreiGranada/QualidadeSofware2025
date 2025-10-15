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
function createAdmin() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // Verificar se já existe um admin
            const existingAdmin = yield prisma.admin.findFirst({
                where: { email: 'admin@restaurante.com' }
            });
            if (existingAdmin) {
                console.log('Admin já existe:', existingAdmin.email);
                return;
            }
            // Criar hash da senha
            const hashedPassword = bcrypt_1.default.hashSync('admin123', 10);
            // Criar o admin
            const admin = yield prisma.admin.create({
                data: {
                    nome: 'Administrador',
                    email: 'admin@restaurante.com',
                    senha: hashedPassword,
                    nivel: client_1.NivelAdmin.SUPER_ADMIN,
                    ativo: true
                }
            });
            console.log('Admin criado com sucesso:', admin.email);
            console.log('Senha: admin123');
        }
        catch (error) {
            console.error('Erro ao criar admin:', error);
        }
        finally {
            yield prisma.$disconnect();
        }
    });
}
createAdmin();
