import dotenv from 'dotenv'

// Carrega variáveis de ambiente de um arquivo .env.test se existir
dotenv.config({ path: '.env.test' })

// Fallbacks úteis para testes
process.env.JWT_KEY = process.env.JWT_KEY || 'test-secret'
process.env.CLOUDINARY_URL = process.env.CLOUDINARY_URL || 'cloudinary://key:secret@restaurante'

// Mocks globais opcionais (nodemailer, cloudinary) podem ser definidos aqui se necessário
