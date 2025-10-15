import express from 'express'
import cors from 'cors'
import app from './app'

const port = 3001

// Só inicia o servidor quando não estiver em ambiente de teste
if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`Servidor rodando na porta: ${port}`)
  })
}
