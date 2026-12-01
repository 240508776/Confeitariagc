window.GC = {
  whatsapp: '5585991062512',            // DDI 55 + DDD 85 + número, só dígitos
  whatsappLabel: '(85) 99106-2512',
  instagram: { url: 'https://www.instagram.com/gostinhocaseiro_2010/', handle: '@gostinhocaseiro2010' },

  entrada: 0.5,                         // sinal de 50%
  diasDoces: 3,                         // antecedência mínima para doces
  taxasEntrega: {
    'São Gonçalo': 15,
    Parada: 15,
    Bolso: 15,
    Siupe: 25,
    Taiba: 25,
    Pecém: 25,
    Matões: 30
  },

  /* Cada produto tem um campo "img". Para usar uma foto específica de um
     produto, coloque o arquivo em /img e troque o nome aqui. */
  centos: [
    { id: 'gourmet', nome: 'Doces gourmet', preco: 130, img: 'doces-1',
      desc: 'Sabores sofisticados, feitos à mão com ingredientes de qualidade.',
      sabores: ['Limão', 'Doce de leite', 'Ninho com Nutella', 'Maracujá', 'Ferrero Rocher', 'Ninho', 'Beijinho', 'Chocolate', 'Chocolate branco'] },
    { id: 'tradicional', nome: 'Doces tradicionais', preco: 95, img: 'doces-2',
      desc: 'Os clássicos de festa, no ponto certo e com sabor de casa.',
      sabores: ['Brigadeiro', 'Beijinho', 'Ninho'] }
  ],

  unidades: [
    { nome: 'Alfajor', preco: 4.00, img: 'alfajor' },
    { nome: 'Cupcakes', preco: 6.00, img: 'cupcakes' },
    { nome: 'Doces trufados', preco: 3.20, img: 'doces-trufados' },
    { nome: 'Copinhos de chocolate', preco: 1.90, img: 'copinho' },
    { nome: 'Suspiro saco', preco: 5.00, img: 'suspiro' },
    { nome: 'Brownie', preco: 6.00, img: 'brownie' }
  ],

  bolosCaseiros: {
    img: 'bolo-caseiro',
    desc: 'Bolos caseiros macios, com a receita e o carinho de sempre. Escolha o sabor e a cobertura.',
    sabores: ['Chocolate', 'Macaxeira', 'Ninho', 'Milho', 'Mole', 'Mesclado', 'Amanteigado', 'Coco'],
    coberturas: [
      { id: 'sem',   nome: 'Sem cobertura',         preco: 30 },
      { id: 'ninho', nome: 'Ninho / doce de leite', preco: 45 },
      { id: 'choc',  nome: 'Chocolate / maracujá',  preco: 45 }
    ]
  },

  salgados: {
    preco: 55, img: 'salgados',
    desc: 'Sempre fresquinhos e crocantes, perfeitos para festas e encontros.',
    sabores: ['Frango', 'Queijo', 'Carne', 'Calabresa', 'Pastéis', 'Canudinhos']
  },

  festa: {
    desc: 'Tamanho, massa, recheios e topper escolhidos por você.',
    imgs: ['bolo-festa-1', 'bolo-festa-2'],
    tamanhos: [
      { cm: 15, fatias: 18, preco: 105 },
      { cm: 20, fatias: 25, preco: 125 },
      { cm: 22, fatias: 35, preco: 155 },
      { cm: 26, fatias: 45, preco: 175 }
    ],
    massas: ['Baunilha', 'Chocolate'],
    recheios: ['Coco', 'Morango', 'Brigadeiro', 'Maracujá', 'Limão', 'Doce de leite', 'Ninho', 'Brigadeiro crocante']
  },

  /* Depoimentos: adicione aqui SOMENTE avaliações reais fornecidas pela
     proprietária. Enquanto a lista estiver vazia, a seção não aparece no site.
     Formato:  { nome: 'Nome do cliente', texto: 'Texto da avaliação.' }       */
  depoimentos: []
};