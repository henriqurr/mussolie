/**
 * Demo content for a fresh database. Photos are free-license images from
 * Unsplash (https://unsplash.com/license); replace them from the admin panel.
 */

export const img = (id: string, width = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;

export const PHOTOS = {
  rings: [
    'photo-1605100804763-247f67b3557e',
    'photo-1499899833954-5ecd9439d17f',
    'photo-1559006864-38a01f201f95',
    'photo-1587947330318-88fcd9055420',
    'photo-1589674781759-c21c37956a44',
    'photo-1586104195538-050b9f74f58e',
    'photo-1591209627710-d2427565a41f',
    'photo-1677948655785-898116437d92',
    'photo-1613945407943-59cd755fd69e',
    'photo-1512163143273-bde0e3cc7407',
    'photo-1603561591411-07134e71a2a9',
    'photo-1598560917807-1bae44bd2be8',
  ],
  bands: [
    'photo-1606800052052-a08af7148866',
    'photo-1553915632-175f60dd8e36',
    'photo-1562249004-1f7289c19c49',
    'photo-1622398925373-3f91b1e275f5',
    'photo-1615655114865-4cc1bda5901e',
    'photo-1617038260897-41a1f14a8ca0',
    'photo-1655707063513-a08dad26440e',
    'photo-1543294001-f7cd5d7fb516',
    'photo-1726507367666-08c5f025bdf6',
    'photo-1719924998065-0c60e329ef58',
  ],
  necklaces: [
    'photo-1605100804567-1ffe942b5cd6',
    'photo-1589128777073-263566ae5e4d',
    'photo-1588444837495-c6cfeb53f32d',
    'photo-1771515411694-57fb626159d1',
    'photo-1611107683227-e9060eccd846',
  ],
  bracelets: [
    'photo-1619119069152-a2b331eb392a',
    'photo-1573408301185-9146fe634ad0',
    'photo-1639065643006-e217c4fee12e',
  ],
  earrings: [
    'photo-1617038220319-276d3cfab638',
    'photo-1535632066927-ab7c9ab60908',
    'photo-1787520309842-6a8e4b7cdd7f',
    'photo-1693212793204-bcea856c75fe',
  ],
  lifestyle: [
    'photo-1762505464529-1a37df13674f',
    'photo-1762505464779-17f78cbfa8b4',
    'photo-1611652022419-a9419f74343d',
    'photo-1762505464446-c0760d740aee',
    'photo-1590166223826-12dee1677420',
    'photo-1529634806980-85c3dd6d34ac',
    'photo-1773134290548-e86562f13a7f',
  ],
  craft: [
    'photo-1772442125263-c9dd28bbd938',
    'photo-1772442125267-7640b4b5f2fe',
    'photo-1628058494685-6c2f796ac24a',
    'photo-1624585179018-25699030cb8f',
  ],
  diamonds: [
    'photo-1772047678465-b786569c7c64',
    'photo-1772047678324-e7575ecccc6e',
  ],
};

export const CATEGORIES = [
  {
    slug: 'aneis-de-noivado',
    name: 'Anéis de noivado',
    group: 'bridal',
    description:
      'Solitários, halos e três pedras desenhados para marcar o começo de uma história.',
    image: img(PHOTOS.rings[1], 900),
    bannerImage: img(PHOTOS.lifestyle[6], 2000),
  },
  {
    slug: 'aliancas',
    name: 'Alianças',
    group: 'bridal',
    description:
      'Alianças lisas, cravejadas e trabalhadas, feitas para o uso de todos os dias.',
    image: img(PHOTOS.bands[3], 900),
    bannerImage: img(PHOTOS.lifestyle[5], 2000),
  },
  {
    slug: 'aneis-eternidade',
    name: 'Anéis eternidade',
    group: 'bridal',
    description:
      'Uma volta inteira de diamantes para celebrar datas que merecem brilho.',
    image: img(PHOTOS.rings[5], 900),
    bannerImage: img(PHOTOS.lifestyle[1], 2000),
  },
  {
    slug: 'aliancas-masculinas',
    name: 'Masculinos',
    group: 'bridal',
    description:
      'Alianças e anéis masculinos com acabamentos escovados, polidos e texturizados.',
    image: img(PHOTOS.bands[7], 900),
    bannerImage: img(PHOTOS.bands[4], 2000),
  },
  {
    slug: 'colares',
    name: 'Colares e pingentes',
    group: 'jewelry',
    description:
      'Pingentes delicados e colares de presença, em ouro 18K e diamantes.',
    image: img(PHOTOS.necklaces[0], 900),
    bannerImage: img(PHOTOS.lifestyle[3], 2000),
  },
  {
    slug: 'pulseiras',
    name: 'Pulseiras',
    group: 'jewelry',
    description:
      'Riviera, elos e braceletes para usar sozinhos ou em composição.',
    image: img(PHOTOS.bracelets[2], 900),
    bannerImage: img(PHOTOS.bracelets[1], 2000),
  },
  {
    slug: 'brincos',
    name: 'Brincos e argolas',
    group: 'jewelry',
    description:
      'Pontos de luz, argolas e brincos de festa com lapidação precisa.',
    image: img(PHOTOS.earrings[0], 900),
    bannerImage: img(PHOTOS.lifestyle[4], 2000),
  },
  {
    slug: 'aneis',
    name: 'Anéis',
    group: 'jewelry',
    description: 'Anéis de pedra, aparadores e peças de coquetel.',
    image: img(PHOTOS.rings[10], 900),
    bannerImage: img(PHOTOS.lifestyle[0], 2000),
  },
] as const;

export const COLLECTIONS = [
  {
    slug: 'constelacao',
    name: 'Constelação',
    description:
      'Inspirada na estrela de quatro pontas da Mussoi: garras finas que deixam a pedra flutuar.',
    image: img(PHOTOS.rings[0], 1200),
  },
  {
    slug: 'heranca',
    name: 'Herança',
    description:
      'Milgrain feito à mão e perfis clássicos, pensados para passar de geração em geração.',
    image: img(PHOTOS.rings[3], 1200),
  },
  {
    slug: 'rubra',
    name: 'Rubra',
    description:
      'Ouro rosé e linhas orgânicas, com o calor do bordô que assina a casa.',
    image: img(PHOTOS.rings[10], 1200),
  },
  {
    slug: 'atelier',
    name: 'Atelier',
    description:
      'Peças de série limitada, criadas peça por peça na nossa bancada.',
    image: img(PHOTOS.craft[0], 1200),
  },
] as const;

type SeedProduct = {
  sku: string;
  name: string;
  subtitle: string;
  category: (typeof CATEGORIES)[number]['slug'];
  collection?: (typeof COLLECTIONS)[number]['slug'];
  style?: string;
  shapes?: string[];
  basePrice: number;
  priceMode?: 'display' | 'on-request';
  sellOnline?: boolean;
  featured?: boolean;
  isNew?: boolean;
  photos: string[];
  widths?: string[];
  description: string;
};

const ringCopy = (detail: string) =>
  `<p>${detail}</p><p>Feito à mão no ateliê Mussoi em ouro 18K ou platina. O preço indicado corresponde ao aro; a pedra central é escolhida com um especialista durante a visita.</p>`;

export const PRODUCTS: SeedProduct[] = [
  {
    sku: 'MS-104OV',
    name: 'Constelação Oval',
    subtitle: 'Anel de noivado oval com basket cravejado, 0,40 ct TW',
    category: 'aneis-de-noivado',
    collection: 'constelacao',
    style: 'solitaire',
    shapes: ['oval', 'round', 'emerald'],
    basePrice: 1289000,
    featured: true,
    isNew: true,
    photos: [PHOTOS.rings[0], PHOTOS.rings[1], PHOTOS.lifestyle[6]],
    widths: ['1,8 mm', '2,2 mm'],
    description: ringCopy(
      'A pedra oval repousa sobre um basket cravejado que leva luz para dentro do diamante. Quatro garras finas, em forma de estrela, mantêm a silhueta leve.'
    ),
  },
  {
    sku: 'MS-118R',
    name: 'Constelação Redondo',
    subtitle: 'Solitário redondo com aro pavê, 0,32 ct TW',
    category: 'aneis-de-noivado',
    collection: 'constelacao',
    style: 'pave',
    shapes: ['round', 'oval', 'princess'],
    basePrice: 1149000,
    isNew: true,
    photos: [PHOTOS.rings[2], PHOTOS.rings[4]],
    widths: ['1,6 mm', '2,0 mm'],
    description: ringCopy(
      'Aro pavê com diamantes cravados à mão até a metade da volta.'
    ),
  },
  {
    sku: 'MS-210HL',
    name: 'Herança Halo',
    subtitle: 'Anel halo com milgrain, 0,55 ct TW',
    category: 'aneis-de-noivado',
    collection: 'heranca',
    style: 'halo',
    shapes: ['round', 'pear', 'oval'],
    basePrice: 1690000,
    featured: true,
    photos: [PHOTOS.rings[3], PHOTOS.rings[5]],
    description: ringCopy(
      'Um halo de pequenos diamantes amplia a pedra central; o milgrain feito à mão contorna cada borda.'
    ),
  },
  {
    sku: 'MS-233TP',
    name: 'Herança Três Pedras',
    subtitle: 'Anel três pedras com laterais em gota, 0,70 ct TW',
    category: 'aneis-de-noivado',
    collection: 'heranca',
    style: 'three-stone',
    shapes: ['emerald', 'oval', 'round'],
    basePrice: 2180000,
    priceMode: 'on-request',
    isNew: true,
    photos: [PHOTOS.rings[6], PHOTOS.rings[7]],
    description: ringCopy(
      'Passado, presente e futuro: duas gotas laterais acompanham a pedra central.'
    ),
  },
  {
    sku: 'MS-301RS',
    name: 'Rubra Solitário',
    subtitle: 'Solitário em ouro rosé com garras orgânicas',
    category: 'aneis-de-noivado',
    collection: 'rubra',
    style: 'solitaire',
    shapes: ['oval', 'marquise'],
    basePrice: 980000,
    isNew: true,
    photos: [PHOTOS.rings[10], PHOTOS.rings[8]],
    description: ringCopy(
      'Garras em forma de folha envolvem a pedra; o ouro rosé aquece o brilho do diamante.'
    ),
  },
  {
    sku: 'MS-322MQ',
    name: 'Rubra Marquise',
    subtitle: 'Anel marquise com aro torcido, 0,25 ct TW',
    category: 'aneis-de-noivado',
    collection: 'rubra',
    style: 'vintage',
    shapes: ['marquise', 'pear'],
    basePrice: 1320000,
    photos: [PHOTOS.rings[8], PHOTOS.rings[9]],
    description: ringCopy(
      'Aro torcido com diamantes alternados e uma marquise posicionada na diagonal.'
    ),
  },
  {
    sku: 'MS-405PR',
    name: 'Atelier Princesa',
    subtitle: 'Anel princesa com halo duplo, 0,80 ct TW',
    category: 'aneis-de-noivado',
    collection: 'atelier',
    style: 'halo',
    shapes: ['princess', 'emerald'],
    basePrice: 2840000,
    priceMode: 'on-request',
    featured: true,
    photos: [PHOTOS.rings[4], PHOTOS.rings[0]],
    description: ringCopy(
      'Halo duplo e galeria vazada, produzido em série limitada no ateliê.'
    ),
  },
  {
    sku: 'MS-412GT',
    name: 'Atelier Gota',
    subtitle: 'Anel gota com aro fino, 0,20 ct TW',
    category: 'aneis-de-noivado',
    collection: 'atelier',
    style: 'classic',
    shapes: ['pear'],
    basePrice: 890000,
    photos: [PHOTOS.rings[7], PHOTOS.rings[2]],
    description: ringCopy(
      'Aro de 1,5 mm que deixa a gota em evidência, com cravação lateral discreta.'
    ),
  },
  {
    sku: 'MS-W104',
    name: 'Aliança Constelação',
    subtitle: 'Aliança cravejada que encaixa no anel Constelação',
    category: 'aliancas',
    collection: 'constelacao',
    style: 'pave',
    basePrice: 489000,
    sellOnline: true,
    isNew: true,
    photos: [PHOTOS.bands[3], PHOTOS.bands[0]],
    widths: ['1,8 mm', '2,2 mm'],
    description:
      '<p>Aliança com meia volta de diamantes, desenhada para encostar no anel de noivado Constelação sem deixar espaço.</p>',
  },
  {
    sku: 'MS-W210',
    name: 'Aliança Herança',
    subtitle: 'Aliança com milgrain e acabamento polido',
    category: 'aliancas',
    collection: 'heranca',
    style: 'classic',
    basePrice: 359000,
    sellOnline: true,
    photos: [PHOTOS.bands[0], PHOTOS.bands[5]],
    widths: ['3 mm', '4 mm', '5 mm'],
    description:
      '<p>Perfil anatômico confortável, com milgrain nas duas bordas.</p>',
  },
  {
    sku: 'MS-W300',
    name: 'Aliança Lisa Clássica',
    subtitle: 'Aliança lisa em perfil abaulado',
    category: 'aliancas',
    style: 'classic',
    basePrice: 289000,
    sellOnline: true,
    featured: true,
    photos: [PHOTOS.bands[1], PHOTOS.bands[6]],
    widths: ['3 mm', '4 mm', '5 mm', '6 mm'],
    description:
      '<p>A aliança de sempre, com interior anatômico e polimento espelhado.</p>',
  },
  {
    sku: 'MS-W322',
    name: 'Aliança Rubra',
    subtitle: 'Aliança em ouro rosé com textura martelada',
    category: 'aliancas',
    collection: 'rubra',
    style: 'vintage',
    basePrice: 329000,
    sellOnline: true,
    photos: [PHOTOS.bands[8], PHOTOS.bands[9]],
    widths: ['3 mm', '4 mm'],
    description:
      '<p>Textura martelada à mão que reflete a luz de forma irregular.</p>',
  },
  {
    sku: 'MS-E100',
    name: 'Eternidade Constelação',
    subtitle: 'Volta inteira de diamantes redondos, 1,00 ct TW',
    category: 'aneis-eternidade',
    collection: 'constelacao',
    style: 'pave',
    shapes: ['round'],
    basePrice: 1590000,
    featured: true,
    photos: [PHOTOS.rings[5], PHOTOS.rings[3]],
    description:
      '<p>Diamantes redondos cravados em garras compartilhadas por toda a volta.</p>',
  },
  {
    sku: 'MS-E140',
    name: 'Eternidade Oval',
    subtitle: 'Diamantes ovais em posição leste-oeste, 1,40 ct TW',
    category: 'aneis-eternidade',
    collection: 'atelier',
    style: 'classic',
    shapes: ['oval'],
    basePrice: 2390000,
    priceMode: 'on-request',
    isNew: true,
    photos: [PHOTOS.rings[9], PHOTOS.rings[6]],
    description:
      '<p>Ovais deitados lado a lado, formando uma linha contínua de luz.</p>',
  },
  {
    sku: 'MS-E080',
    name: 'Eternidade Esmeralda',
    subtitle: 'Lapidação esmeralda em cravação de canal, 0,80 ct TW',
    category: 'aneis-eternidade',
    collection: 'heranca',
    style: 'classic',
    shapes: ['emerald'],
    basePrice: 1840000,
    photos: [PHOTOS.rings[3], PHOTOS.rings[9]],
    description:
      '<p>Cravação em canal que protege as pedras e deixa as facetas em degrau aparentes.</p>',
  },
  {
    sku: 'MS-M500',
    name: 'Masculino Atelier',
    subtitle: 'Anel masculino escovado com friso polido',
    category: 'aliancas-masculinas',
    collection: 'atelier',
    style: 'classic',
    basePrice: 459000,
    sellOnline: true,
    photos: [PHOTOS.bands[7], PHOTOS.bands[4]],
    widths: ['5 mm', '6 mm', '7 mm'],
    description: '<p>Acabamento escovado com um friso central polido.</p>',
  },
  {
    sku: 'MS-M520',
    name: 'Masculino Herança',
    subtitle: 'Aliança masculina com diamante embutido',
    category: 'aliancas-masculinas',
    collection: 'heranca',
    style: 'classic',
    basePrice: 529000,
    sellOnline: true,
    isNew: true,
    photos: [PHOTOS.bands[4], PHOTOS.bands[2]],
    widths: ['5 mm', '6 mm'],
    description:
      '<p>Um único diamante embutido no centro, alinhado com o perfil da aliança.</p>',
  },
  {
    sku: 'MS-C100',
    name: 'Pingente Coração',
    subtitle: 'Pingente coração pavê em ouro branco',
    category: 'colares',
    collection: 'constelacao',
    basePrice: 689000,
    sellOnline: true,
    featured: true,
    photos: [PHOTOS.necklaces[0], PHOTOS.necklaces[1]],
    description:
      '<p>Coração pavê com corrente veneziana de 45 cm e regulagem em 40 cm.</p>',
  },
  {
    sku: 'MS-C140',
    name: 'Colar Estrela',
    subtitle: 'Pingente estrela de quatro pontas com diamante central',
    category: 'colares',
    collection: 'constelacao',
    basePrice: 459000,
    sellOnline: true,
    isNew: true,
    photos: [PHOTOS.necklaces[3], PHOTOS.necklaces[4]],
    description:
      '<p>A estrela da Mussoi em ouro 18K, com um diamante de 0,05 ct no centro.</p>',
  },
  {
    sku: 'MS-P200',
    name: 'Riviera Clássica',
    subtitle: 'Pulseira riviera, 2,00 ct TW',
    category: 'pulseiras',
    collection: 'heranca',
    basePrice: 2490000,
    priceMode: 'on-request',
    featured: true,
    photos: [PHOTOS.bracelets[2], PHOTOS.bracelets[1]],
    description:
      '<p>Diamantes redondos em garras de quatro pontas, com fecho duplo de segurança.</p>',
  },
  {
    sku: 'MS-P230',
    name: 'Pulseira Elos Rubra',
    subtitle: 'Pulseira de elos em ouro rosé',
    category: 'pulseiras',
    collection: 'rubra',
    basePrice: 789000,
    sellOnline: true,
    photos: [PHOTOS.bracelets[0], PHOTOS.bracelets[1]],
    description: '<p>Elos ovais polidos, articulados à mão um a um.</p>',
  },
  {
    sku: 'MS-B300',
    name: 'Argolas Constelação',
    subtitle: 'Argolas cravejadas, 0,60 ct TW',
    category: 'brincos',
    collection: 'constelacao',
    basePrice: 829000,
    sellOnline: true,
    isNew: true,
    photos: [PHOTOS.earrings[0], PHOTOS.earrings[2]],
    description:
      '<p>Argolas de 20 mm com cravação frontal e fecho de pressão.</p>',
  },
  {
    sku: 'MS-B320',
    name: 'Pontos de Luz',
    subtitle: 'Brincos ponto de luz, 0,30 ct TW',
    category: 'brincos',
    basePrice: 419000,
    sellOnline: true,
    featured: true,
    photos: [PHOTOS.earrings[2], PHOTOS.earrings[3]],
    description:
      '<p>Diamantes redondos em garras de quatro pontas, com tarraxa de segurança.</p>',
  },
  {
    sku: 'MS-A400',
    name: 'Anel Coquetel Rubra',
    subtitle: 'Anel com pedra rosa e halo de diamantes',
    category: 'aneis',
    collection: 'rubra',
    basePrice: 1190000,
    sellOnline: true,
    photos: [PHOTOS.rings[10], PHOTOS.rings[11]],
    description:
      '<p>Pedra central rosa em lapidação almofada, contornada por diamantes.</p>',
  },
];

export const PAGES = [
  {
    slug: 'origem-responsavel',
    title: 'Origem responsável',
    excerpt:
      'Diamantes certificados pelo Processo de Kimberley e ouro de fornecedores rastreáveis.',
    cover: img(PHOTOS.lifestyle[1], 2000),
    content:
      '<p>Todos os diamantes que usamos chegam com certificação do Processo de Kimberley, e o ouro vem de refinadoras com cadeia de custódia documentada.</p><h2>O que isso significa para você</h2><p>Cada peça sai do ateliê com certificado de garantia e, quando aplicável, com o laudo gemológico da pedra central.</p>',
  },
  {
    slug: 'feito-a-mao',
    title: 'Feito à mão',
    excerpt:
      'Cada peça passa pela bancada de um ourives antes de chegar até você.',
    cover: img(PHOTOS.craft[1], 2000),
    content:
      '<p>Fundição, montagem, cravação e polimento acontecem dentro do nosso ateliê, com a mesma equipe acompanhando a peça do começo ao fim.</p>',
  },
  {
    slug: 'selecao-de-pedras',
    title: 'Seleção de pedras',
    excerpt:
      'Critérios que vão além dos 4Cs: simetria, brilho e como a pedra conversa com o aro.',
    cover: img(PHOTOS.diamonds[1], 2000),
    content:
      '<p>Cor, pureza, lapidação e peso são o ponto de partida. Avaliamos também simetria, fluorescência e a forma como a pedra se comporta dentro do desenho escolhido.</p>',
  },
  {
    slug: 'nosso-atelie',
    title: 'Nosso ateliê',
    excerpt: 'Onde os desenhos viram joias, peça por peça.',
    cover: img(PHOTOS.craft[0], 2000),
    content:
      '<p>O ateliê Mussoi reúne desenho, modelagem e ourivesaria no mesmo espaço. É lá que recebemos clientes para visitas privadas.</p>',
  },
  {
    slug: 'filosofia',
    title: 'Filosofia de design',
    excerpt: 'Atemporal por princípio, pessoal por escolha.',
    cover: img(PHOTOS.lifestyle[2], 2000),
    content:
      '<p>Desenhamos peças que continuam fazendo sentido daqui a trinta anos. Os detalhes pessoais ficam por conta de quem usa: a pedra, o metal, a gravação.</p>',
  },
  {
    slug: 'sobre',
    title: 'Sobre a Mussoi',
    excerpt: 'Joalheria autoral de alta qualidade.',
    cover: img(PHOTOS.lifestyle[0], 2000),
    content:
      '<p>A Mussoi nasceu da vontade de fazer joias com tempo: tempo para desenhar, para escolher cada pedra e para atender cada cliente pessoalmente.</p>',
    footer: true,
  },
  {
    slug: 'garantia',
    title: 'Garantia',
    excerpt: 'Garantia vitalícia contra defeitos de fabricação.',
    content:
      '<p>Todas as joias Mussoi têm garantia vitalícia contra defeitos de fabricação. Limpeza e revisão das garras são gratuitas no primeiro ano.</p>',
    footer: true,
  },
  {
    slug: 'cuidados',
    title: 'Cuidados com a joia',
    excerpt: 'Como limpar e guardar suas peças.',
    content:
      '<ul><li>Guarde cada peça separadamente, no estojo original.</li><li>Evite contato com perfumes, cloro e produtos de limpeza.</li><li>Traga sua joia para revisão uma vez por ano.</li></ul>',
    footer: true,
  },
  {
    slug: 'perguntas-frequentes',
    title: 'Perguntas frequentes',
    excerpt: 'Prazos, medidas, pagamentos e visitas.',
    content:
      '<h3>Quanto tempo leva para produzir um anel?</h3><p>Entre 20 e 30 dias úteis após a escolha da pedra.</p><h3>Como descubro a medida do aro?</h3><p>Na visita medimos com anéis-padrão. À distância, enviamos um medidor sem custo.</p><h3>Posso comprar on-line?</h3><p>Alianças e joias marcadas como disponíveis podem ser compradas pelo site. Anéis de noivado são finalizados com um especialista.</p>',
    footer: true,
  },
  {
    slug: 'trocas-e-devolucoes',
    title: 'Trocas e devoluções',
    excerpt: 'Até 7 dias para compras on-line.',
    content:
      '<p>Compras feitas pelo site podem ser devolvidas em até 7 dias corridos após o recebimento, conforme o Código de Defesa do Consumidor. Peças personalizadas ou gravadas não têm troca.</p>',
    footer: true,
  },
  {
    slug: 'politica-de-privacidade',
    title: 'Política de privacidade',
    excerpt: 'Como tratamos seus dados.',
    content:
      '<p>Usamos seus dados apenas para responder contatos, confirmar visitas e processar pedidos, conforme a LGPD. Você pode pedir a exclusão dos seus dados a qualquer momento.</p>',
    footer: true,
  },
  {
    slug: 'termos-de-uso',
    title: 'Termos de uso',
    excerpt: 'Condições de uso do site.',
    content:
      '<p>Ao usar este site você concorda com estes termos. Preços e disponibilidade podem mudar sem aviso.</p>',
    footer: true,
  },
];

export const STORES = [
  {
    name: 'Ateliê Mussoi',
    address: 'Endereço de exemplo, 100',
    city: 'São Paulo',
    state: 'SP',
    zip: '01000-000',
    phone: '(11) 0000-0000',
    whatsapp: '5511900000000',
    hours: 'Seg a sex, 10h às 19h. Sáb, 10h às 14h.',
    image: img(PHOTOS.craft[0], 1200),
  },
  {
    name: 'Boutique Mussoi',
    address: 'Endereço de exemplo, 200',
    city: 'Rio de Janeiro',
    state: 'RJ',
    zip: '20000-000',
    phone: '(21) 0000-0000',
    whatsapp: '5521900000000',
    hours: 'Seg a sáb, 10h às 20h.',
    image: img(PHOTOS.lifestyle[2], 1200),
  },
];

export const HOME_SECTIONS = [
  {
    key: 'hero',
    type: 'hero',
    title: 'Destaque principal',
    data: {
      intervalSeconds: 7,
      slides: [
        {
          image: '/home/hero/anel-poster.jpg',
          imageAlt:
            'Anel de noivado em ouro com diamante oval e halo de pétalas sobre fundo âmbar',
          videoDesktop: '/home/hero/anel-16x9.mp4',
          videoMobile: '/home/hero/anel-9x16.mp4',
          title: 'Do primeiro sim a uma história só sua',
          text: 'Anéis de noivado desenhados e feitos à mão no nosso ateliê.',
          ctaLabel: 'Conhecer a coleção Constelação',
          ctaHref: '/colecoes/constelacao',
        },
        {
          image: '/home/hero-aliancas.jpg',
          imageAlt: 'Detalhe de anéis de diamante em mãos',
          title: 'Alianças para todos os dias',
          text: 'Perfis anatômicos, ouro 18K e acabamento feito à mão.',
          ctaLabel: 'Ver alianças',
          ctaHref: '/aliancas',
        },
      ],
    },
  },
  {
    key: 'novidades',
    type: 'productCarousel',
    title: 'Novidades',
    data: { title: 'Recém-saídos do ateliê', source: 'newest', limit: 8 },
  },
  {
    key: 'noivas',
    type: 'categoryGrid',
    title: 'Categorias de noivas',
    data: { title: 'Noivas', group: 'bridal' },
  },
  {
    key: 'personalize',
    type: 'featureBanner',
    title: 'Personalize seu anel',
    data: {
      image: img(PHOTOS.craft[2], 2000),
      imageAlt: 'Ourives trabalhando em uma joia na bancada',
      title: 'Desenhe o seu anel',
      text: 'Escolha a pedra, o metal e cada detalhe com um especialista Mussoi.',
      ctaLabel: 'Agendar personalização',
      ctaHref: '/agendamento?motivo=personalizar',
    },
  },
  {
    key: 'joias',
    type: 'categoryGrid',
    title: 'Categorias de joias',
    data: { title: 'Joias', group: 'jewelry' },
  },
  {
    key: 'padrao',
    type: 'standards',
    title: 'O padrão Mussoi',
    data: {
      title: 'O padrão Mussoi',
      items: [
        {
          title: 'Origem responsável',
          text: 'Diamantes certificados pelo Processo de Kimberley.',
          image: img(PHOTOS.lifestyle[1], 1400),
          href: '/p/origem-responsavel',
        },
        {
          title: 'Feito à mão',
          text: 'Cada peça passa pela bancada de um ourives.',
          image: img(PHOTOS.craft[1], 1400),
          href: '/p/feito-a-mao',
        },
        {
          title: 'Seleção de pedras',
          text: 'Critérios que vão além dos 4Cs.',
          image: img(PHOTOS.diamonds[1], 1400),
          href: '/p/selecao-de-pedras',
        },
        {
          title: 'Nosso ateliê',
          text: 'Onde os desenhos viram joias.',
          image: img(PHOTOS.craft[0], 1400),
          href: '/p/nosso-atelie',
        },
        {
          title: 'Filosofia de design',
          text: 'Atemporal por princípio, pessoal por escolha.',
          image: img(PHOTOS.lifestyle[2], 1400),
          href: '/p/filosofia',
        },
      ],
    },
  },
  {
    key: 'concierge',
    type: 'concierge',
    title: 'Atendimento',
    data: {
      image: img(PHOTOS.lifestyle[3], 2000),
      title: 'Sua escolha merece atenção pessoal',
      primaryLabel: 'Falar com um consultor',
      primaryHref: '/concierge',
      secondaryLabel: 'Agendar uma visita',
      secondaryHref: '/agendamento',
    },
  },
];

export const SETTINGS = {
  general: {
    siteName: 'Mussoi',
    tagline: 'Joalheria autoral',
    email: 'contato@mussoi.com.br',
    phone: '(11) 0000-0000',
    whatsapp: '5511900000000',
    address: 'São Paulo, SP',
  },
  social: {
    instagram: 'https://instagram.com/',
    facebook: 'https://facebook.com/',
    pinterest: 'https://pinterest.com/',
    youtube: '',
    tiktok: '',
  },
  announcement: {
    enabled: true,
    text: 'Visitas privadas ao ateliê com hora marcada',
    href: '/agendamento',
  },
  payment: {
    provider: 'mock',
    environment: 'teste',
    publicKey: '',
    secretKey: '',
    pixEnabled: true,
    cardEnabled: true,
    maxInstallments: 10,
  },
  shipping: {
    freeShippingFromCents: 500000,
    standardCents: 4900,
    expressCents: 9900,
    storePickup: true,
  },
};
