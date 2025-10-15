"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const port = 3001;
// Só inicia o servidor quando não estiver em ambiente de teste
if (process.env.NODE_ENV !== 'test') {
    app_1.default.listen(port, () => {
        console.log(`Servidor rodando na porta: ${port}`);
    });
}
