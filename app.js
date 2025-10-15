"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const pratos_1 = __importDefault(require("./routes/pratos"));
const fotos_1 = __importDefault(require("./routes/fotos"));
const clientes_1 = __importDefault(require("./routes/clientes"));
const avaliacoes_1 = __importDefault(require("./routes/avaliacoes"));
const login_1 = __importDefault(require("./routes/login"));
const recuperasenha_1 = __importDefault(require("./routes/recuperasenha"));
const redefinirsenha_1 = __importDefault(require("./routes/redefinirsenha"));
const admins_1 = __importDefault(require("./routes/admins"));
const adminLogin_1 = __importDefault(require("./routes/adminLogin"));
const adminPratos_1 = __importDefault(require("./routes/adminPratos"));
const adminAvaliacoes_1 = __importDefault(require("./routes/adminAvaliacoes"));
const dashboard_1 = __importDefault(require("./routes/dashboard"));
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use((0, cors_1.default)({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
// Middleware para logging de todas as requisições
app.use((req, res, next) => {
    console.log(`\n=== ${req.method} ${req.path} ===`);
    console.log('Headers:', req.headers);
    console.log('Body:', req.body);
    next();
});
app.use("/avaliacoes", avaliacoes_1.default);
app.use("/pratos", pratos_1.default);
app.use("/fotos", fotos_1.default);
app.use("/clientes", clientes_1.default);
app.use("/clientes/login", login_1.default);
app.use("/clientes/cadastro", clientes_1.default);
app.use("/clientes/recuperasenha", recuperasenha_1.default);
app.use("/clientes/redefinirsenha", redefinirsenha_1.default);
// Rotas de Admin
app.use("/admins", admins_1.default);
app.use("/admins/login", adminLogin_1.default);
app.use("/admin/pratos", adminPratos_1.default);
app.use("/admin/avaliacoes", adminAvaliacoes_1.default);
app.use("/dashboard", dashboard_1.default);
app.get('/', (req, res) => {
    res.send('API: Restaurante');
});
exports.default = app;
