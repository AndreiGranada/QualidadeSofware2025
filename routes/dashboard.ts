import { PrismaClient } from "@prisma/client"
import { Router } from "express"
import { verificaTokenAdmin, AuthenticatedRequest } from "./middlewares/verificaTokenAdmin"

const prisma = new PrismaClient()
const router = Router()

// Dashboard geral (necessita autenticação de admin)
router.get("/geral", verificaTokenAdmin, async (req: AuthenticatedRequest, res) => {
    try {
        // Total de pratos
        const totalPratos = await prisma.prato.count()

        // Total de clientes
        const totalClientes = await prisma.cliente.count()

        // Total de avaliações
        const totalAvaliacoes = await prisma.avaliacao.count()

        // Total de fotos
        const totalFotos = await prisma.foto.count()

        // Pratos por tipo
        const pratosPorTipo = await prisma.prato.groupBy({
            by: ['tipo'],
            _count: {
                tipo: true
            }
        })

        // Avaliações recentes (últimos 7 dias)
        const seteDiasAtras = new Date()
        seteDiasAtras.setDate(seteDiasAtras.getDate() - 7)

        const avaliacoesRecentes = await prisma.avaliacao.count({
            where: {
                createdAt: {
                    gte: seteDiasAtras
                }
            }
        })

        // Pratos mais avaliados
        const pratosMaisAvaliados = await prisma.prato.findMany({
            include: {
                _count: {
                    select: {
                        avaliacao: true
                    }
                },
                avaliacao: {
                    select: {
                        comentario: true,
                        createdAt: true,
                        cliente: {
                            select: {
                                nome: true
                            }
                        }
                    },
                    orderBy: {
                        createdAt: 'desc'
                    },
                    take: 1
                }
            },
            orderBy: {
                avaliacao: {
                    _count: 'desc'
                }
            },
            take: 5
        })

        // Clientes mais ativos (que mais fizeram avaliações)
        const clientesMaisAtivos = await prisma.cliente.findMany({
            include: {
                _count: {
                    select: {
                        avaliacao: true
                    }
                }
            },
            orderBy: {
                avaliacao: {
                    _count: 'desc'
                }
            },
            take: 5
        })

        // Pratos em destaque
        const pratosDestaque = await prisma.prato.count({
            where: {
                destaque: true
            }
        })

        res.status(200).json({
            totais: {
                pratos: totalPratos,
                clientes: totalClientes,
                avaliacoes: totalAvaliacoes,
                fotos: totalFotos,
                pratosDestaque: pratosDestaque,
                avaliacoesRecentes: avaliacoesRecentes
            },
            pratosPorTipo,
            pratosMaisAvaliados,
            clientesMaisAtivos
        })

    } catch (error) {
        res.status(400).json({ erro: error })
    }
})

// Estatísticas para gráficos (necessita autenticação de admin)
router.get("/stats", verificaTokenAdmin, async (req: AuthenticatedRequest, res) => {
    try {
        // Totais básicos
        const totalPratos = await prisma.prato.count()
        const totalClientes = await prisma.cliente.count()
        const totalAvaliacoes = await prisma.avaliacao.count()
        const totalFotos = await prisma.foto.count()

        // Avaliações por estrela (simulação baseada em dados reais)
        const avaliacoes = await prisma.avaliacao.findMany({
            select: {
                comentario: true
            }
        })

        const avaliacoesPorEstrela = [1, 2, 3, 4, 5].map(estrela => ({
            estrelas: estrela,
            quantidade: avaliacoes.filter(av => {
                const estrelasCalc = Math.min(5, Math.max(1, Math.floor(av.comentario.length / 20) + 1))
                return estrelasCalc === estrela
            }).length
        }))

        // Avaliações por mês (últimos 6 meses)
        const avaliacoesPorMes = []
        for (let i = 5; i >= 0; i--) {
            const data = new Date()
            data.setMonth(data.getMonth() - i)
            const mesAno = data.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })

            const inicioMes = new Date(data.getFullYear(), data.getMonth(), 1)
            const fimMes = new Date(data.getFullYear(), data.getMonth() + 1, 0)

            const quantidade = await prisma.avaliacao.count({
                where: {
                    createdAt: {
                        gte: inicioMes,
                        lte: fimMes
                    }
                }
            })

            avaliacoesPorMes.push({
                mes: mesAno,
                quantidade
            })
        }

        // Avaliações respondidas vs não respondidas
        const avaliacoesRespondidas = await prisma.avaliacao.count({
            where: {
                resposta: {
                    not: null
                }
            }
        })

        const avaliacoesNaoRespondidas = totalAvaliacoes - avaliacoesRespondidas

        // Média geral (simulada)
        const mediaGeral = avaliacoesPorEstrela.reduce((acc, curr) =>
            acc + (curr.estrelas * curr.quantidade), 0
        ) / totalAvaliacoes || 0

        // Pratos por tipo
        const pratosPorTipo = await prisma.prato.groupBy({
            by: ['tipo'],
            _count: {
                tipo: true
            }
        })

        // Pratos mais avaliados
        const pratosMaisAvaliados = await prisma.prato.findMany({
            include: {
                _count: {
                    select: {
                        avaliacao: true
                    }
                }
            },
            orderBy: {
                avaliacao: {
                    _count: 'desc'
                }
            },
            take: 5
        })

        const pratosMaisAvaliadosFormatted = pratosMaisAvaliados.map(prato => ({
            nome: prato.nome,
            quantidade: prato._count.avaliacao
        }))

        const stats = {
            totalAvaliacoes,
            totalClientes,
            totalPratos,
            totalFotos,
            avaliacoesPorEstrela,
            avaliacoesPorMes,
            avaliacoesRespondidas,
            avaliacoesNaoRespondidas,
            mediaGeral,
            pratosPorTipo,
            pratosMaisAvaliados: pratosMaisAvaliadosFormatted
        }

        res.status(200).json(stats)

    } catch (error) {
        console.error('Erro ao buscar estatísticas:', error)
        res.status(400).json({ erro: 'Erro ao buscar estatísticas' })
    }
})

// Estatísticas de vendas por período
router.get("/estatisticas/:periodo", verificaTokenAdmin, async (req: AuthenticatedRequest, res) => {
    const { periodo } = req.params

    try {
        let dataInicio = new Date()

        switch (periodo) {
            case 'semana':
                dataInicio.setDate(dataInicio.getDate() - 7)
                break
            case 'mes':
                dataInicio.setMonth(dataInicio.getMonth() - 1)
                break
            case 'ano':
                dataInicio.setFullYear(dataInicio.getFullYear() - 1)
                break
            default:
                dataInicio.setDate(dataInicio.getDate() - 30)
        }

        // Avaliações no período
        const avaliacoesPeriodo = await prisma.avaliacao.findMany({
            where: {
                createdAt: {
                    gte: dataInicio
                }
            },
            include: {
                prato: {
                    select: {
                        nome: true,
                        tipo: true,
                        preco: true
                    }
                },
                cliente: {
                    select: {
                        nome: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        })

        // Novos clientes no período
        const novosClientes = await prisma.cliente.count({
            where: {
                createdAt: {
                    gte: dataInicio
                }
            }
        })

        // Novos pratos no período
        const novosPratos = await prisma.prato.count({
            where: {
                createdAt: {
                    gte: dataInicio
                }
            }
        })

        res.status(200).json({
            periodo,
            dataInicio,
            avaliacoesPeriodo: avaliacoesPeriodo.length,
            novosClientes,
            novosPratos,
            avaliacoes: avaliacoesPeriodo
        })

    } catch (error) {
        res.status(400).json({ erro: error })
    }
})

// Relatório de pratos
router.get("/pratos/relatorio", verificaTokenAdmin, async (req: AuthenticatedRequest, res) => {
    try {
        const pratos = await prisma.prato.findMany({
            include: {
                _count: {
                    select: {
                        avaliacao: true,
                        fotos: true
                    }
                },
                avaliacao: {
                    select: {
                        comentario: true,
                        resposta: true,
                        createdAt: true,
                        cliente: {
                            select: {
                                nome: true
                            }
                        }
                    },
                    orderBy: {
                        createdAt: 'desc'
                    },
                    take: 3
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        })

        res.status(200).json(pratos)

    } catch (error) {
        res.status(400).json({ erro: error })
    }
})

export default router
