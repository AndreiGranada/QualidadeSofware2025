import request from 'supertest'
import app from '../../app'

describe('Pratos público', () => {
  it('GET /pratos deve responder 200', async () => {
    const res = await request(app).get('/pratos')
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
  })

  it('GET /pratos/pesquisa/:termo com texto', async () => {
    const res = await request(app).get('/pratos/pesquisa/arroz')
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
  })
})
