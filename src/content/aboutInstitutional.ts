import type { InstitutionalCopy, Locale } from "./types";
import { institutionalInfo } from "./data";

const foundedYear = institutionalInfo.foundedYear;

/**
 * Conteúdo da seção Sobre Nós (Issue #39), separado da camada visual.
 *
 * Fonte: documento institucional v1.0 enviado pelo proprietário (06/12/2026) e
 * revisão de 07/12/2026. A redação em português é a fonte oficial das
 * traduções: história, origem do nome, missão, visão, valores e modelo de
 * atuação seguem o documento sem síntese editorial. A copy dos diferenciais
 * comerciais permanece a aprovada na Issue #37.
 */
export const aboutInstitutionalCopy: Record<Locale, InstitutionalCopy> = {
  pt: {
    eyebrow: "Sobre a CADIFE Tour",
    title: "Uma nova experiência, uma nova memória.",
    intro: [
      "Mais do que planejar viagens, acreditamos em conectar pessoas a experiências que transformam, inspiram e se tornam memórias para toda a vida.",
      "Fundada em 2020, a CADIFE Tour nasceu da união de uma paixão em comum e de uma trajetória profissional no turismo iniciada em 2012 por seus fundadores, Diego e Fernanda.",
      "Com sede em Joinville, Santa Catarina, atendemos pessoas e empresas de todo o Brasil, oferecendo soluções personalizadas em turismo nacional, internacional, receptivo, emissivo e corporativo.",
      "Nossa essência está na escuta ativa, no atendimento humanizado e no cuidado com cada detalhe. Entendemos que cada pessoa, cada empresa e cada viagem possuem necessidades diferentes. Por isso, buscamos soluções que respeitem seus objetivos, expectativas, preferências e orçamento.",
    ],
    historyTitle: "Nossa história — uma paixão que se transformou em propósito",
    history: [
      "Nossa história começou em 2012, quando Diego e Fernanda iniciaram sua formação profissional no setor turístico por meio de um curso de extensão e capacitação realizado na Universidade da Região de Joinville — Univille.",
      "Os primeiros estágios em hotéis, bares e restaurantes abriram caminho para uma trajetória de experiências nacionais e internacionais, incluindo a atuação profissional a bordo de navios de cruzeiro de duas grandes companhias do setor. Depois, a experiência em hotelaria ampliou essa vivência em hospitalidade, gastronomia, atendimento e turismo.",
      "Em 2020, essa experiência, somada à paixão por explorar o mundo e proporcionar momentos especiais, deu origem à CADIFE Tour. Desde então, temos ajudado centenas de viajantes a transformar planos em experiências e experiências em memórias inesquecíveis.",
    ],
    timeline: [
      {
        year: "2012",
        title: "Formação e estágios",
        description:
          "Curso de extensão e capacitação profissional em turismo na Univille e primeiros estágios em hotéis, bares e restaurantes.",
      },
      {
        title: "Cruzeiros e hotelaria",
        description:
          "Experiências nacionais e internacionais, incluindo atuação a bordo de navios de cruzeiro de duas grandes companhias do setor e vivência em hotelaria.",
      },
      {
        year: `${foundedYear}`,
        title: "Nasce a CADIFE Tour",
        description:
          "A paixão por explorar o mundo e proporcionar momentos especiais dá origem à agência, em Joinville.",
      },
      {
        title: "Hoje",
        description:
          "De Joinville para o mundo, transformamos planos em experiências e experiências em memórias inesquecíveis.",
      },
    ],
    nameTitle: "A origem do nosso nome",
    nameIntro: "O nome CADIFE representa a união que deu origem ao nosso propósito:",
    nameParts: [
      { token: "CA", label: "Casal" },
      { token: "DI", label: "Diego" },
      { token: "FE", label: "Fernanda" },
      { token: "Tour", label: "Turismo, descoberta e conexão com o mundo" },
    ],
    nameSummary:
      "CADIFE Tour é a expressão de um casal que transformou sua paixão e experiência profissional no turismo em um propósito: ajudar outras pessoas a conhecer o mundo, realizar sonhos e construir novas memórias.",
    missionLabel: "Nossa missão",
    mission:
      "Transformar sonhos e necessidades de viagem em experiências memoráveis, oferecendo soluções personalizadas com excelência, praticidade, segurança e atendimento humanizado, cuidando de cada detalhe e construindo relações de confiança com pessoas e empresas.",
    visionLabel: "Nossa visão",
    vision:
      "Ser reconhecida como referência em turismo personalizado e soluções de viagens para pessoas e empresas, conectando clientes ao mundo por meio da excelência, da inovação, da ética e do compromisso com experiências que geram valor e memórias duradouras.",
    valuesTitle: "Nossos valores",
    valuesIntro: "Os princípios que orientam cada decisão e cada atendimento.",
    values: [
      {
        title: "Compromisso com o cliente",
        description:
          "Colocamos as necessidades, os objetivos e a satisfação de nossos clientes no centro de nossas decisões.",
      },
      {
        title: "Ética e transparência",
        description:
          "Construímos relações de confiança por meio da honestidade, da responsabilidade e da clareza em todas as etapas.",
      },
      {
        title: "Humanização e empatia",
        description:
          "Valorizamos a escuta ativa, o respeito às individualidades e a proximidade em cada atendimento.",
      },
      {
        title: "Excelência em serviços",
        description:
          "Buscamos qualidade, organização e aprimoramento contínuo em cada detalhe da experiência.",
      },
      {
        title: "Segurança e responsabilidade",
        description:
          "Atuamos com cuidado, planejamento e responsabilidade na seleção de serviços, parceiros e soluções.",
      },
      {
        title: "Inovação e evolução contínua",
        description:
          "Utilizamos conhecimento, tecnologia e novas possibilidades para simplificar processos e aprimorar a experiência de nossos clientes.",
      },
      {
        title: "Paixão por viajar",
        description:
          "Acreditamos no poder das viagens de conectar pessoas, ampliar horizontes, transformar perspectivas e criar memórias.",
      },
    ],
    differentialsEyebrow: "Cuidado em cada etapa",
    differentialsTitle: "Por que planejar sua viagem com a CADIFE Tour?",
    differentialsIntro:
      "Mais do que emitir passagens e reservas, entregamos segurança, curadoria e suporte em tempo real para momentos inesquecíveis.",
    workingTitle: "Como trabalhamos",
    workingIntro:
      "Soluções para pessoas e empresas, com independência para comparar e escolher o que faz sentido para cada viagem.",
    b2cTitle: "Viagens de lazer (B2C)",
    b2cDescription:
      "Experiências personalizadas para viajantes individuais, casais, famílias e grupos, considerando diferentes destinos, estilos e objetivos de viagem.",
    b2cItems: [
      "Roteiros sob medida",
      "Atendimento antes, durante e depois da viagem",
      "Suporte humano em cada etapa",
    ],
    b2bTitle: "Viagens corporativas (B2B)",
    b2bDescription:
      "Soluções para empresas que buscam organização, eficiência, condições comerciais competitivas e atendimento especializado em suas demandas de viagem.",
    b2bItems: [
      "Planejamento de viagens a trabalho",
      "Condições comerciais competitivas",
      "Atendimento dedicado às demandas da empresa",
    ],
    independenceTitle: "Independência para oferecer melhores possibilidades",
    independence: [
      "Somos uma agência multimarcas e multiparceiros (multibandeiras), sem vínculo de exclusividade com um único fornecedor. Essa independência nos permite comparar diferentes produtos, serviços, tarifas e condições comerciais, buscando alternativas competitivas e adequadas às necessidades de cada cliente.",
      "Contamos com uma ampla rede de parceiros nacionais e internacionais, incluindo operadoras, companhias aéreas, redes hoteleiras, companhias de cruzeiros, receptivos e prestadores de serviços especializados. Também contamos com parceiros jurídicos e profissionais especializados que podem auxiliar em processos relacionados a vistos e outras necessidades documentais de viagem, conforme cada situação.",
      "Nosso objetivo é reunir soluções em uma experiência integrada, simplificando o planejamento e reduzindo a complexidade para nossos clientes.",
    ],
    closing: "De Joinville para o mundo. Uma nova experiência, uma nova memória.",
  },
  en: {
    eyebrow: "About CADIFE Tour",
    title: "A new experience, a new memory.",
    intro: [
      "More than planning trips, we believe in connecting people with experiences that transform, inspire, and become memories for a lifetime.",
      "Founded in 2020, CADIFE Tour was born from a shared passion and from a professional journey in tourism that began in 2012 with its founders, Diego and Fernanda.",
      "Based in Joinville, Santa Catarina, we serve people and companies throughout Brazil, offering personalized solutions in domestic, international, inbound, outbound, and corporate tourism.",
      "Our essence lies in active listening, humanized service, and care for every detail. We understand that every person, every company, and every trip has different needs. That is why we seek solutions that respect their goals, expectations, preferences, and budget.",
    ],
    historyTitle: "Our story — a passion that became a purpose",
    history: [
      "Our story began in 2012, when Diego and Fernanda started their professional training in the tourism sector through an extension and professional qualification course at the University of the Region of Joinville — Univille.",
      "Early internships in hotels, bars, and restaurants paved the way for a journey of national and international experiences, including professional work on board cruise ships of two major companies in the industry. Later, experience in hotel operations broadened this background in hospitality, gastronomy, service, and tourism.",
      "In 2020, this experience, combined with a passion for exploring the world and creating special moments, gave rise to CADIFE Tour. Since then, we have helped hundreds of travelers turn plans into experiences and experiences into unforgettable memories.",
    ],
    timeline: [
      {
        year: "2012",
        title: "Training and internships",
        description:
          "Extension and professional qualification course in tourism at Univille and first internships in hotels, bars, and restaurants.",
      },
      {
        title: "Cruise ships and hospitality",
        description:
          "National and international experiences, including work on board cruise ships of two major companies in the industry and hands-on experience in hospitality.",
      },
      {
        year: `${foundedYear}`,
        title: "CADIFE Tour is founded",
        description:
          "The passion for exploring the world and creating special moments gives rise to the agency in Joinville.",
      },
      {
        title: "Today",
        description:
          "From Joinville to the world, we turn plans into experiences and experiences into unforgettable memories.",
      },
    ],
    nameTitle: "The origin of our name",
    nameIntro: "The name CADIFE represents the union that gave rise to our purpose:",
    nameParts: [
      { token: "CA", label: "Casal (couple)" },
      { token: "DI", label: "Diego" },
      { token: "FE", label: "Fernanda" },
      { token: "Tour", label: "Tourism, discovery, and connection with the world" },
    ],
    nameSummary:
      "CADIFE Tour is the expression of a couple who turned their passion and professional experience in tourism into a purpose: helping others discover the world, fulfill dreams, and build new memories.",
    missionLabel: "Our mission",
    mission:
      "To turn travel dreams and needs into memorable experiences, offering personalized solutions with excellence, practicality, safety, and humanized service, caring for every detail and building relationships of trust with people and companies.",
    visionLabel: "Our vision",
    vision:
      "To be recognized as a reference in personalized tourism and travel solutions for people and companies, connecting clients to the world through excellence, innovation, ethics, and a commitment to experiences that generate value and lasting memories.",
    valuesTitle: "Our values",
    valuesIntro: "The principles behind every decision and every interaction.",
    values: [
      {
        title: "Commitment to the client",
        description:
          "We place our clients' needs, goals, and satisfaction at the center of our decisions.",
      },
      {
        title: "Ethics and transparency",
        description:
          "We build relationships of trust through honesty, responsibility, and clarity at every stage.",
      },
      {
        title: "Humanization and empathy",
        description:
          "We value active listening, respect for individual differences, and closeness in every interaction.",
      },
      {
        title: "Service excellence",
        description:
          "We pursue quality, organization, and continuous improvement in every detail of the experience.",
      },
      {
        title: "Safety and responsibility",
        description:
          "We act with care, planning, and responsibility in the selection of services, partners, and solutions.",
      },
      {
        title: "Innovation and continuous evolution",
        description:
          "We use knowledge, technology, and new possibilities to simplify processes and improve our clients' experience.",
      },
      {
        title: "Passion for travel",
        description:
          "We believe in the power of travel to connect people, broaden horizons, transform perspectives, and create memories.",
      },
    ],
    differentialsEyebrow: "Care at every step",
    differentialsTitle: "Why plan your trip with CADIFE Tour?",
    differentialsIntro:
      "Beyond booking flights and hotels, we provide peace of mind, expert curation, and real-time support for unforgettable moments.",
    workingTitle: "How we work",
    workingIntro:
      "Solutions for people and companies, with the independence to compare and choose what makes sense for each trip.",
    b2cTitle: "Leisure travel (B2C)",
    b2cDescription:
      "Personalized experiences for individual travelers, couples, families, and groups, considering different destinations, styles, and travel goals.",
    b2cItems: [
      "Tailor-made itineraries",
      "Support before, during, and after the trip",
      "Human support at every stage",
    ],
    b2bTitle: "Corporate travel (B2B)",
    b2bDescription:
      "Solutions for companies seeking organization, efficiency, competitive commercial conditions, and specialized service for their travel demands.",
    b2bItems: [
      "Business travel planning",
      "Competitive commercial conditions",
      "Dedicated support for the company's needs",
    ],
    independenceTitle: "Independence to offer better possibilities",
    independence: [
      "We are a multi-brand and multi-partner agency (multi-supplier), with no exclusivity agreement with a single supplier. This independence allows us to compare different products, services, fares, and commercial conditions, seeking competitive alternatives suited to each client's needs.",
      "We have a broad network of national and international partners, including tour operators, airlines, hotel chains, cruise lines, inbound operators, and specialized service providers. We also work with legal partners and specialized professionals who can assist with processes related to visas and other travel documentation needs, depending on each situation.",
      "Our goal is to bring solutions together into an integrated experience, simplifying planning and reducing complexity for our clients.",
    ],
    closing: "From Joinville to the world. A new experience, a new memory.",
  },
  es: {
    eyebrow: "Sobre CADIFE Tour",
    title: "Una nueva experiencia, un nuevo recuerdo.",
    intro: [
      "Más que planificar viajes, creemos en conectar a las personas con experiencias que transforman, inspiran y se convierten en recuerdos para toda la vida.",
      "Fundada en 2020, CADIFE Tour nació de la unión de una pasión en común y de una trayectoria profesional en el turismo iniciada en 2012 por sus fundadores, Diego y Fernanda.",
      "Con sede en Joinville, Santa Catarina, atendemos a personas y empresas de todo Brasil, ofreciendo soluciones personalizadas en turismo nacional, internacional, receptivo, emisivo y corporativo.",
      "Nuestra esencia está en la escucha activa, la atención humanizada y el cuidado de cada detalle. Entendemos que cada persona, cada empresa y cada viaje tienen necesidades diferentes. Por eso, buscamos soluciones que respeten sus objetivos, expectativas, preferencias y presupuesto.",
    ],
    historyTitle: "Nuestra historia — una pasión que se transformó en propósito",
    history: [
      "Nuestra historia comenzó en 2012, cuando Diego y Fernanda iniciaron su formación profesional en el sector turístico mediante un curso de extensión y capacitación profesional realizado en la Universidad de la Región de Joinville — Univille.",
      "Las primeras prácticas en hoteles, bares y restaurantes abrieron el camino para una trayectoria de experiencias nacionales e internacionales, incluida la actuación profesional a bordo de cruceros de dos grandes compañías del sector. Después, la experiencia en hotelería amplió esa vivencia en hospitalidad, gastronomía, atención y turismo.",
      "En 2020, esa experiencia, sumada a la pasión por explorar el mundo y brindar momentos especiales, dio origen a CADIFE Tour. Desde entonces, hemos ayudado a cientos de viajeros a transformar planes en experiencias y experiencias en recuerdos inolvidables.",
    ],
    timeline: [
      {
        year: "2012",
        title: "Formación y prácticas",
        description:
          "Curso de extensión y capacitación profesional en turismo en la Univille y primeras prácticas en hoteles, bares y restaurantes.",
      },
      {
        title: "Cruceros y hotelería",
        description:
          "Experiencias nacionales e internacionales, incluida la actuación a bordo de cruceros de dos grandes compañías del sector y vivencia en hotelería.",
      },
      {
        year: `${foundedYear}`,
        title: "Nace CADIFE Tour",
        description:
          "La pasión por explorar el mundo y brindar momentos especiales da origen a la agencia, en Joinville.",
      },
      {
        title: "Hoy",
        description:
          "Desde Joinville para el mundo, transformamos planes en experiencias y experiencias en recuerdos inolvidables.",
      },
    ],
    nameTitle: "El origen de nuestro nombre",
    nameIntro: "El nombre CADIFE representa la unión que dio origen a nuestro propósito:",
    nameParts: [
      { token: "CA", label: "Casal (pareja)" },
      { token: "DI", label: "Diego" },
      { token: "FE", label: "Fernanda" },
      { token: "Tour", label: "Turismo, descubrimiento y conexión con el mundo" },
    ],
    nameSummary:
      "CADIFE Tour es la expresión de una pareja que transformó su pasión y experiencia profesional en el turismo en un propósito: ayudar a otras personas a conocer el mundo, cumplir sueños y construir nuevos recuerdos.",
    missionLabel: "Nuestra misión",
    mission:
      "Transformar sueños y necesidades de viaje en experiencias memorables, ofreciendo soluciones personalizadas con excelencia, practicidad, seguridad y atención humanizada, cuidando cada detalle y construyendo relaciones de confianza con personas y empresas.",
    visionLabel: "Nuestra visión",
    vision:
      "Ser reconocida como referencia en turismo personalizado y soluciones de viajes para personas y empresas, conectando a los clientes con el mundo mediante la excelencia, la innovación, la ética y el compromiso con experiencias que generan valor y recuerdos duraderos.",
    valuesTitle: "Nuestros valores",
    valuesIntro: "Los principios que orientan cada decisión y cada atención.",
    values: [
      {
        title: "Compromiso con el cliente",
        description:
          "Colocamos las necesidades, los objetivos y la satisfacción de nuestros clientes en el centro de nuestras decisiones.",
      },
      {
        title: "Ética y transparencia",
        description:
          "Construimos relaciones de confianza mediante la honestidad, la responsabilidad y la claridad en todas las etapas.",
      },
      {
        title: "Humanización y empatía",
        description:
          "Valoramos la escucha activa, el respeto a las individualidades y la cercanía en cada atención.",
      },
      {
        title: "Excelencia en servicios",
        description:
          "Buscamos calidad, organización y mejora continua en cada detalle de la experiencia.",
      },
      {
        title: "Seguridad y responsabilidad",
        description:
          "Actuamos con cuidado, planificación y responsabilidad en la selección de servicios, socios y soluciones.",
      },
      {
        title: "Innovación y evolución continua",
        description:
          "Utilizamos conocimiento, tecnología y nuevas posibilidades para simplificar procesos y mejorar la experiencia de nuestros clientes.",
      },
      {
        title: "Pasión por viajar",
        description:
          "Creemos en el poder de los viajes para conectar personas, ampliar horizontes, transformar perspectivas y crear recuerdos.",
      },
    ],
    differentialsEyebrow: "Cuidado en cada etapa",
    differentialsTitle: "¿Por qué planificar su viaje con CADIFE Tour?",
    differentialsIntro:
      "Más que emitir pasajes y hoteles, brindamos tranquilidad, curaduría experta y soporte en tiempo real.",
    workingTitle: "Cómo trabajamos",
    workingIntro:
      "Soluciones para personas y empresas, con independencia para comparar y elegir lo que tiene sentido para cada viaje.",
    b2cTitle: "Viajes de ocio (B2C)",
    b2cDescription:
      "Experiencias personalizadas para viajeros individuales, parejas, familias y grupos, considerando diferentes destinos, estilos y objetivos de viaje.",
    b2cItems: [
      "Itinerarios a medida",
      "Atención antes, durante y después del viaje",
      "Soporte humano en cada etapa",
    ],
    b2bTitle: "Viajes corporativos (B2B)",
    b2bDescription:
      "Soluciones para empresas que buscan organización, eficiencia, condiciones comerciales competitivas y atención especializada en sus demandas de viaje.",
    b2bItems: [
      "Planificación de viajes de trabajo",
      "Condiciones comerciales competitivas",
      "Atención dedicada a las necesidades de la empresa",
    ],
    independenceTitle: "Independencia para ofrecer mejores posibilidades",
    independence: [
      "Somos una agencia multimarca y multipartner (multibandeiras), sin vínculo de exclusividad con un único proveedor. Esta independencia nos permite comparar diferentes productos, servicios, tarifas y condiciones comerciales, buscando alternativas competitivas y adecuadas a las necesidades de cada cliente.",
      "Contamos con una amplia red de socios nacionales e internacionales, incluyendo operadores, aerolíneas, cadenas hoteleras, compañías de cruceros, receptivos y prestadores de servicios especializados. También contamos con socios jurídicos y profesionales especializados que pueden auxiliar en procesos relacionados con visados y otras necesidades documentales de viaje, según cada situación.",
      "Nuestro objetivo es reunir soluciones en una experiencia integrada, simplificando la planificación y reduciendo la complejidad para nuestros clientes.",
    ],
    closing: "Desde Joinville para el mundo. Una nueva experiencia, un nuevo recuerdo.",
  },
};
