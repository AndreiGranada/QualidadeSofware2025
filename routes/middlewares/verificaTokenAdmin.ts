import * as jwt from "jsonwebtoken"
import { Request, Response, NextFunction } from "express"
import { NivelAdmin } from "@prisma/client"

// Define uma interface para extender o Request
interface AuthenticatedRequest extends Request {
    adminLogadoId?: string;
    adminLogadoNome?: string;
    adminLogadoNivel?: NivelAdmin;
}

function verificaTokenAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    const { authorization } = req.headers

    if (!authorization) {
        res.status(401).json({ erro: "Token não informado" })
        return
    }

    const token = authorization.split(" ")[1]

    try {
        const decode = jwt.verify(token, process.env.JWT_KEY as string) as any

        // Adiciona as informações do admin logado ao request
        req.adminLogadoId = decode.adminLogadoId
        req.adminLogadoNome = decode.adminLogadoNome
        req.adminLogadoNivel = decode.adminLogadoNivel

        next()
    } catch (error) {
        res.status(401).json({ erro: "Token inválido" })
    }
}

// Middleware para verificar se o admin tem nível suficiente
function verificaNivelAdmin(nivelMinimo: NivelAdmin) {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
        const nivelAtual = req.adminLogadoNivel

        // Hierarquia de níveis: OPERADOR < MODERADOR < ADMINISTRADOR < SUPER_ADMIN
        const hierarquia = {
            [NivelAdmin.OPERADOR]: 1,
            [NivelAdmin.MODERADOR]: 2,
            [NivelAdmin.ADMINISTRADOR]: 3,
            [NivelAdmin.SUPER_ADMIN]: 4
        }

        if (!nivelAtual || hierarquia[nivelAtual] < hierarquia[nivelMinimo]) {
            res.status(403).json({ erro: "Nível de acesso insuficiente" })
            return
        }

        next()
    }
}

// Middleware específico para super admin
function verificaSuperAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    if (req.adminLogadoNivel !== NivelAdmin.SUPER_ADMIN) {
        res.status(403).json({ erro: "Acesso restrito a Super Administradores" })
        return
    }
    next()
}

export { verificaTokenAdmin, verificaNivelAdmin, verificaSuperAdmin, AuthenticatedRequest, NivelAdmin }
