import request from 'supertest'
import app from '../../app'

describe('Segurança Admin - Token obrigatório', () => {
  it('GET /admins sem token deve retornar 401', async () => {
    const res = await request(app).get('/admins')
    expect(res.status).toBe(401)
    expect(res.body).toHaveProperty('erro')
  })
})
