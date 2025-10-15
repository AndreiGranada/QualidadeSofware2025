import request from 'supertest'
import app from '../../app'

describe('Admin Auth (E2E)', () => {
  it('deve falhar login sem email/senha', async () => {
    const res = await request(app).post('/admins/login').send({})
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('erro')
  })

  it('deve retornar erro para credenciais inválidas', async () => {
    const res = await request(app).post('/admins/login').send({ email: 'x@y.com', senha: 'Errada123!' })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('erro')
  })

  it('deve logar admin válido e retornar token', async () => {
    // Usa o SUPER_ADMIN criado pelo seed scripts/criarAdminInicial.ts
    const res = await request(app).post('/admins/login').send({ email: 'superadmin@restaurante.com', senha: 'SuperAdmin123!' })
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('token')
  })
})
