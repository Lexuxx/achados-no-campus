import type { CampusItem } from '@/types/item';

const minutesAgo = (minutes: number) =>
  new Date(Date.now() - minutes * 60 * 1000).toISOString();

const hoursAgo = (hours: number) => minutesAgo(hours * 60);

export const demoItems: CampusItem[] = [
  {
    id: 'demo-headphones',
    title: 'Fone sem fio preto',
    kind: 'lost',
    category: 'Eletrônicos',
    location: 'Biblioteca · mesas do fundo',
    description:
      'Acho que deixei o estojo preto perto das mesas junto à janela. Tem uma pequena marca azul na tampa.',
    contact: '@aluno.demo01',
    createdAt: minutesAgo(18),
    status: 'open',
    isMine: false,
  },
  {
    id: 'demo-keys',
    title: 'Chaveiro com fita azul',
    kind: 'found',
    category: 'Chaves',
    location: 'Bloco B · térreo',
    description:
      'Encontrei perto da entrada do laboratório. Entrego para quem conseguir descrever as chaves.',
    contact: '@aluno.demo02',
    createdAt: minutesAgo(42),
    status: 'open',
    isMine: false,
  },
  {
    id: 'demo-wallet',
    title: 'Carteira preta pequena',
    kind: 'found',
    category: 'Acessórios',
    location: 'Cantina · balcão central',
    description:
      'Está guardada com a equipe da cantina. Não vou publicar os documentos que estão dentro.',
    custodyLocation: 'Cantina',
    contact: '@aluno.demo03',
    createdAt: hoursAgo(2),
    status: 'open',
    isMine: false,
  },
  {
    id: 'demo-notebook',
    title: 'Caderno de capa azul',
    kind: 'lost',
    category: 'Material de estudo',
    location: 'Bloco A · sala 203',
    description:
      'Caderno espiral com anotações de biologia. A capa tem uma etiqueta branca no canto.',
    contact: '@aluno.demo04',
    createdAt: hoursAgo(4),
    status: 'open',
    isMine: false,
  },
  {
    id: 'demo-bottle',
    title: 'Garrafa térmica verde',
    kind: 'found',
    category: 'Garrafas',
    location: 'Quadra coberta · arquibancada',
    description: 'Encontrei depois da aula da tarde. Está limpa e fechada.',
    contact: '@aluno.demo05',
    createdAt: hoursAgo(6),
    status: 'open',
    isMine: false,
  },
];
