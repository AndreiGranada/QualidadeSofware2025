"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const express_1 = require("express");
const verificaTokenAdmin_1 = require("./middlewares/verificaTokenAdmin");
const prisma = new client_1.PrismaClient();
const router = (0, express_1.Router)();
// Dashboard geral (necessita autenticação de admin)
router.get("/geral", verificaTokenAdmin_1.verificaTokenAdmin, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Total de pratos
        const totalPratos = yield prisma.prato.count();
        // Total de clientes
        const totalClientes = yield prisma.cliente.count();
        // Total de avaliações
        const totalAvaliacoes = yield prisma.avaliacao.count();
        // Total de fotos
        const totalFotos = yield prisma.foto.count();
        // Pratos por tipo
        const pratosPorTipo = yield prisma.prato.groupBy({
            by: ['tipo'],
            _count: {
                tipo: true
            }
        });
        // Avaliações recentes (últimos 7 dias)
        const seteDiasAtras = new Date();
        seteDiasAtras.setDate(seteDiasAtras.getDate() - 7);
        const avaliacoesRecentes = yield prisma.avaliacao.count({
            where: {
                createdAt: {
                    gte: seteDiasAtras
                }
            }
        });
        // Pratos mais avaliados
        const pratosMaisAvaliados = yield prisma.prato.findMany({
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
        });
        // Clientes mais ativos (que mais fizeram avaliações)
        const clientesMaisAtivos = yield prisma.cliente.findMany({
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
        });
        // Pratos em destaque
        const pratosDestaque = yield prisma.prato.count({
            where: {
                destaque: true
            }
        });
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
        });
    }
    catch (error) {
        res.status(400).json({ erro: error });
    }
}));
// Estatísticas para gráficos (necessita autenticação de admin)
router.get("/stats", verificaTokenAdmin_1.verificaTokenAdmin, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Totais básicos
        const totalPratos = yield prisma.prato.count();
        const totalClientes = yield prisma.cliente.count();
        const totalAvaliacoes = yield prisma.avaliacao.count();
        const totalFotos = yield prisma.foto.count();
        // Avaliações por estrela (simulação baseada em dados reais)
        const avaliacoes = yield prisma.avaliacao.findMany({
            select: {
                comentario: true
            }
        });
        const avaliacoesPorEstrela = [1, 2, 3, 4, 5].map(estrela => ({
            estrelas: estrela,
            quantidade: avaliacoes.filter(av => {
                const estrelasCalc = Math.min(5, Math.max(1, Math.floor(av.comentario.length / 20) + 1));
                return estrelasCalc === estrela;
            }).length
        }));
        // Avaliações por mês (últimos 6 meses)
        const avaliacoesPorMes = [];
        for (let i = 5; i >= 0; i--) {
            const data = new Date();
            data.setMonth(data.getMonth() - i);
            const mesAno = data.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
            const inicioMes = new Date(data.getFullYear(), data.getMonth(), 1);
            const fimMes = new Date(data.getFullYear(), data.getMonth() + 1, 0);
            const quantidade = yield prisma.avaliacao.count({
                where: {
                    createdAt: {
                        gte: inicioMes,
                        lte: fimMes
                    }
                }
            });
            avaliacoesPorMes.push({
                mes: mesAno,
                quantidade
            });
        }
        // Avaliações respondidas vs não respondidas
        const avaliacoesRespondidas = yield prisma.avaliacao.count({
            where: {
                resposta: {
                    not: null
                }
            }
        });
        const avaliacoesNaoRespondidas = totalAvaliacoes - avaliacoesRespondidas;
        // Média geral (simulada)
        const mediaGeral = avaliacoesPorEstrela.reduce((acc, curr) => acc + (curr.estrelas * curr.quantidade), 0) / totalAvaliacoes || 0;
        // Pratos por tipo
        const pratosPorTipo = yield prisma.prato.groupBy({
            by: ['tipo'],
            _count: {
                tipo: true
            }
        });
        // Pratos mais avaliados
        const pratosMaisAvaliados = yield prisma.prato.findMany({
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
        });
        const pratosMaisAvaliadosFormatted = pratosMaisAvaliados.map(prato => ({
            nome: prato.nome,
            quantidade: prato._count.avaliacao
        }));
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
        };
        res.status(200).json(stats);
    }
    catch (error) {
        console.error('Erro ao buscar estatísticas:', error);
        res.status(400).json({ erro: 'Erro ao buscar estatísticas' });
    }
}));
// Estatísticas de vendas por período
router.get("/estatisticas/:periodo", verificaTokenAdmin_1.verificaTokenAdmin, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { periodo } = req.params;
    try {
        let dataInicio = new Date();
        switch (periodo) {
            case 'semana':
                dataInicio.setDate(dataInicio.getDate() - 7);
                break;
            case 'mes':
                dataInicio.setMonth(dataInicio.getMonth() - 1);
                break;
            case 'ano':
                dataInicio.setFullYear(dataInicio.getFullYear() - 1);
                break;
            default:
                dataInicio.setDate(dataInicio.getDate() - 30);
        }
        // Avaliações no período
        const avaliacoesPeriodo = yield prisma.avaliacao.findMany({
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
        });
        // Novos clientes no período
        const novosClientes = yield prisma.cliente.count({
            where: {
                createdAt: {
                    gte: dataInicio
                }
            }
        });
        // Novos pratos no período
        const novosPratos = yield prisma.prato.count({
            where: {
                createdAt: {
                    gte: dataInicio
                }
            }
        });
        res.status(200).json({
            periodo,
            dataInicio,
            avaliacoesPeriodo: avaliacoesPeriodo.length,
            novosClientes,
            novosPratos,
            avaliacoes: avaliacoesPeriodo
        });
    }
    catch (error) {
        res.status(400).json({ erro: error });
    }
}));
// Relatório de pratos
router.get("/pratos/relatorio", verificaTokenAdmin_1.verificaTokenAdmin, (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const pratos = yield prisma.prato.findMany({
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
        });
        res.status(200).json(pratos);
    }
    catch (error) {
        res.status(400).json({ erro: error });
    }
}));
exports.default = router;
