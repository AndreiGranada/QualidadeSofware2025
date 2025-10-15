import { verificaTokenAdmin, verificaNivelAdmin, verificaSuperAdmin, NivelAdmin } from '../../routes/middlewares/verificaTokenAdmin'
import jwt from 'jsonwebtoken'

function mockRes() {
  const res: any = {}
  res.status = jest.fn().mockReturnValue(res)
  res.json = jest.fn().mockReturnValue(res)
  return res
}

function mockNext() {
  return jest.fn()
}

describe('Middleware verificaTokenAdmin', () => {
  const secret = process.env.JWT_KEY || 'test-secret'

  it('retorna 401 quando Authorization não informado', () => {
    const req: any = { headers: {} }
    const res = mockRes()
    const next = mockNext()

    verificaTokenAdmin(req, res as any, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({ erro: 'Token não informado' })
    expect(next).not.toHaveBeenCalled()
  })

  it('retorna 401 quando token é inválido', () => {
    const req: any = { headers: { authorization: 'Bearer invalido' } }
    const res = mockRes()
    const next = mockNext()

    verificaTokenAdmin(req, res as any, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({ erro: 'Token inválido' })
    expect(next).not.toHaveBeenCalled()
  })

  it('popula req e chama next com token válido', () => {
    const token = jwt.sign({
      adminLogadoId: 'id1',
      adminLogadoNome: 'Admin Teste',
      adminLogadoNivel: NivelAdmin.MODERADOR,
    }, secret, { expiresIn: '1h' })

    const req: any = { headers: { authorization: `Bearer ${token}` } }
    const res = mockRes()
    const next = mockNext()

    verificaTokenAdmin(req, res as any, next)

    expect(next).toHaveBeenCalled()
    expect(req.adminLogadoId).toBe('id1')
    expect(req.adminLogadoNome).toBe('Admin Teste')
    expect(req.adminLogadoNivel).toBe(NivelAdmin.MODERADOR)
  })

  it('retorna 401 quando token está expirado', () => {
    const expiredPayload = {
      adminLogadoId: 'id1',
      adminLogadoNome: 'Admin Teste',
      adminLogadoNivel: NivelAdmin.MODERADOR,
      exp: Math.floor(Date.now() / 1000) - 60, // expira no passado
    }
    const token = jwt.sign(expiredPayload as any, secret)

    const req: any = { headers: { authorization: `Bearer ${token}` } }
    const res = mockRes()
    const next = mockNext()

    verificaTokenAdmin(req, res as any, next)

    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({ erro: 'Token inválido' })
    expect(next).not.toHaveBeenCalled()
  })
})

describe('Middleware verificaNivelAdmin', () => {
  it('bloqueia quando nível é insuficiente', () => {
    const req: any = { adminLogadoNivel: NivelAdmin.MODERADOR }
    const res = mockRes()
    const next = mockNext()

    const mw = verificaNivelAdmin(NivelAdmin.ADMINISTRADOR)
    mw(req, res as any, next)

    expect(res.status).toHaveBeenCalledWith(403)
    expect(res.json).toHaveBeenCalledWith({ erro: 'Nível de acesso insuficiente' })
    expect(next).not.toHaveBeenCalled()
  })

  it('permite quando nível atende ou ultrapassa mínimo', () => {
    const req: any = { adminLogadoNivel: NivelAdmin.SUPER_ADMIN }
    const res = mockRes()
    const next = mockNext()

    const mw = verificaNivelAdmin(NivelAdmin.ADMINISTRADOR)
    mw(req, res as any, next)

    expect(next).toHaveBeenCalled()
  })
})

describe('Middleware verificaSuperAdmin', () => {
  it('bloqueia quando não é SUPER_ADMIN', () => {
    const req: any = { adminLogadoNivel: NivelAdmin.ADMINISTRADOR }
    const res = mockRes()
    const next = mockNext()

    verificaSuperAdmin(req as any, res as any, next)

    expect(res.status).toHaveBeenCalledWith(403)
    expect(res.json).toHaveBeenCalledWith({ erro: 'Acesso restrito a Super Administradores' })
    expect(next).not.toHaveBeenCalled()
  })

  it('permite quando é SUPER_ADMIN', () => {
    const req: any = { adminLogadoNivel: NivelAdmin.SUPER_ADMIN }
    const res = mockRes()
    const next = mockNext()

    verificaSuperAdmin(req as any, res as any, next)

    expect(next).toHaveBeenCalled()
  })
})
