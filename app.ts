import express from 'express'
import cors from 'cors'
import routesPratos from "./routes/pratos";
import routesFotos from "./routes/fotos";
import routesClientes from "./routes/clientes";
import routesAvaliacoes from "./routes/avaliacoes";
import routesLogin from "./routes/login";
import routesRecuperasenha from "./routes/recuperasenha";
import routesRedefinirsenha from "./routes/redefinirsenha";
import routesAdmins from "./routes/admins";
import routesAdminLogin from "./routes/adminLogin";
import routesAdminPratos from "./routes/adminPratos";
import routesAdminAvaliacoes from "./routes/adminAvaliacoes";
import routesDashboard from "./routes/dashboard";

const app = express()

app.use(express.json())
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))

// Middleware para logging de todas as requisições
app.use((req, res, next) => {
  console.log(`\n=== ${req.method} ${req.path} ===`);
  console.log('Headers:', req.headers);
  console.log('Body:', req.body);
  next();
})

app.use("/avaliacoes", routesAvaliacoes)
app.use("/pratos", routesPratos)
app.use("/fotos", routesFotos)
app.use("/clientes", routesClientes)
app.use("/clientes/login", routesLogin)
app.use("/clientes/cadastro", routesClientes)
app.use("/clientes/recuperasenha", routesRecuperasenha)
app.use("/clientes/redefinirsenha", routesRedefinirsenha)

// Rotas de Admin
app.use("/admins", routesAdmins)
app.use("/admins/login", routesAdminLogin)
app.use("/admin/pratos", routesAdminPratos)
app.use("/admin/avaliacoes", routesAdminAvaliacoes)
app.use("/dashboard", routesDashboard)

app.get('/', (req, res) => {
  res.send('API: Restaurante')
})

export default app
