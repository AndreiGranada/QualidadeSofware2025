import request from 'supertest'
import app from '../../app'

describe('Clientes', () => {
  it('lista clientes (DB de teste)', async () => {
    const res = await request(app).get('/clientes')
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
  })

  it('valida criação com dados inválidos (sem tocar DB)', async () => {
    const res = await request(app).post('/clientes').send({ nome: 'Joao', email: 'inv', senha: '123' })
    expect(res.status).toBe(400)
  })
})
