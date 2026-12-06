import type { InstitutionalCopy, Locale } from "./types";
import { institutionalInfo } from "./data";

const foundedYear = institutionalInfo.foundedYear;

/**
 * Conteúdo da seção Sobre Nós (Issue #39), separado da camada visual.
 *
 * Base institucional fornecida pelo proprietário em 06/12/2026. A história e a
 * origem do nome usam os fatos desse material; missão, visão e valores são
 * propostas editoriais pendentes de homologação. Nenhum parceiro, hotel ou
 * companhia é nomeado.
 */
export const aboutInstitutionalCopy: Record<Locale, InstitutionalCopy> = {
  pt: {
    eyebrow: "Sobre a CADIFE Tour",
    title: `Desde ${foundedYear}, uma nova experiência, uma nova memória.`,
    intro: `Fundada em ${foundedYear}, a CADIFE Tour nasceu da trajetória de Diego e Fernanda no turismo, iniciada em 2012. De Joinville para todo o Brasil, criamos viagens personalizadas para pessoas e empresas, com escuta, cuidado e atenção a cada detalhe.`,
    historyTitle: "Nossa história",
    history:
      "Nossa história começou em 2012, quando Diego e Fernanda iniciaram a formação profissional em turismo na Univille. Os primeiros estágios em hotéis, bares e restaurantes abriram caminho para experiências em navios de cruzeiro e hotelaria. Em 2020, essa trajetória e a paixão por viajar deram origem à CADIFE Tour.",
    timeline: [
      {
        year: "2012",
        title: "Formação e primeiros passos",
        description:
          "Início da formação em turismo na Univille e primeiros estágios em hotéis, bares e restaurantes.",
      },
      {
        title: "Cruzeiros e hotelaria",
        description:
          "Experiência internacional em navios de cruzeiro e hotelaria, com foco em hospitalidade, gastronomia e atendimento.",
      },
      {
        year: `${foundedYear}`,
        title: "Nasce a CADIFE Tour",
        description:
          "A trajetória de Diego e Fernanda e a paixão por viajar dão origem à agência, em Joinville.",
      },
      {
        title: "Hoje",
        description:
          "De Joinville para todo o Brasil, atendemos pessoas e empresas com soluções personalizadas.",
      },
    ],
    nameTitle: "A origem do nome",
    nameParts: [
      { token: "CA", label: "Casal" },
      { token: "DI", label: "Diego" },
      { token: "FE", label: "Fernanda" },
      { token: "Tour", label: "Turismo, descoberta e conexão com o mundo" },
    ],
    nameSummary:
      "CADIFE Tour é a expressão de um casal que transformou paixão e experiência no turismo em um propósito: ajudar outras pessoas a conhecer o mundo, realizar sonhos e construir novas memórias.",
    missionLabel: "Missão",
    mission:
      "Transformar sonhos e necessidades de viagem em experiências memoráveis, com soluções personalizadas, segurança e atendimento humanizado, cuidando de cada detalhe e construindo relações de confiança com pessoas e empresas.",
    visionLabel: "Visão",
    vision:
      "Ser reconhecida como referência em turismo personalizado e soluções de viagens para pessoas e empresas, conectando clientes ao mundo com excelência, ética e inovação.",
    valuesTitle: "Nossos valores",
    valuesIntro: "Os princípios que orientam cada decisão e cada atendimento.",
    values: [
      {
        title: "Compromisso com o cliente",
        description:
          "Colocamos as necessidades, os objetivos e a satisfação dos clientes no centro das decisões.",
      },
      {
        title: "Ética e transparência",
        description:
          "Construímos confiança por meio da honestidade, da responsabilidade e da clareza em cada etapa.",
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
          "Atuamos com cuidado, planejamento e responsabilidade na escolha de serviços e parceiros.",
      },
      {
        title: "Inovação e evolução contínua",
        description:
          "Usamos conhecimento e tecnologia para simplificar processos e aprimorar a experiência.",
      },
      {
        title: "Paixão por viajar",
        description:
          "Acreditamos no poder das viagens de conectar pessoas, ampliar horizontes e criar memórias.",
      },
    ],
    differentialsTitle: "Por que planejar sua viagem com a CADIFE Tour?",
    differentialsIntro:
      "Mais do que emitir passagens e reservas, entregamos segurança, curadoria e suporte em tempo real para momentos inesquecíveis.",
    workingTitle: "Como trabalhamos",
    workingIntro:
      "Soluções para pessoas e empresas, com independência para comparar e escolher o que faz sentido para cada viagem.",
    b2cTitle: "Viagens de lazer",
    b2cDescription:
      "Experiências personalizadas para viajantes individuais, casais, famílias e grupos, considerando diferentes destinos, estilos e objetivos.",
    b2cItems: [
      "Roteiros sob medida",
      "Atendimento antes, durante e depois da viagem",
      "Suporte humano em cada etapa",
    ],
    b2bTitle: "Viagens corporativas",
    b2bDescription:
      "Soluções para empresas que buscam organização, eficiência, condições comerciais competitivas e atendimento especializado.",
    b2bItems: [
      "Planejamento de viagens a trabalho",
      "Condições comerciais competitivas",
      "Atendimento dedicado às demandas da empresa",
    ],
    independenceTitle: "Independência para escolher melhor",
    independence:
      "Somos uma agência multibandeiras e multiparceiros, sem vínculo de exclusividade com um único fornecedor. Isso nos permite comparar produtos, serviços, tarifas e condições comerciais para encontrar alternativas adequadas a cada cliente, com apoio de uma rede nacional e internacional de parceiros.",
    closing: "De Joinville para o mundo.",
  },
  en: {
    eyebrow: "About CADIFE Tour",
    title: `Since ${foundedYear}, a new experience, a new memory.`,
    intro: `Founded in ${foundedYear}, CADIFE Tour was born from Diego and Fernanda's journey in tourism, which began in 2012. From Joinville to all of Brazil, we create personalized trips for people and companies, with listening, care, and attention to every detail.`,
    historyTitle: "Our story",
    history:
      "Our story began in 2012, when Diego and Fernanda started their professional training in tourism at Univille. Early internships in hotels, bars, and restaurants opened the door to experiences on cruise ships and in hospitality. In 2020, that journey and their passion for travel gave rise to CADIFE Tour.",
    timeline: [
      {
        year: "2012",
        title: "Training and first steps",
        description:
          "Start of tourism training at Univille and first internships in hotels, bars, and restaurants.",
      },
      {
        title: "Cruise ships and hospitality",
        description:
          "International experience on cruise ships and in hospitality, focused on service, gastronomy, and guest care.",
      },
      {
        year: `${foundedYear}`,
        title: "CADIFE Tour is founded",
        description:
          "Diego and Fernanda's journey and passion for travel give rise to the agency in Joinville.",
      },
      {
        title: "Today",
        description:
          "From Joinville to all of Brazil, we serve people and companies with personalized solutions.",
      },
    ],
    nameTitle: "The origin of the name",
    nameParts: [
      { token: "CA", label: "Couple" },
      { token: "DI", label: "Diego" },
      { token: "FE", label: "Fernanda" },
      { token: "Tour", label: "Tourism, discovery, and connection with the world" },
    ],
    nameSummary:
      "CADIFE Tour is the expression of a couple who turned their passion and experience in tourism into a purpose: helping others discover the world, fulfill dreams, and build new memories.",
    missionLabel: "Mission",
    mission:
      "To turn travel dreams and needs into memorable experiences, with personalized solutions, safety, and human service, caring for every detail and building trusted relationships with people and companies.",
    visionLabel: "Vision",
    vision:
      "To be recognized as a reference in personalized tourism and travel solutions for people and companies, connecting clients to the world through excellence, ethics, and innovation.",
    valuesTitle: "Our values",
    valuesIntro: "The principles behind every decision and every interaction.",
    values: [
      {
        title: "Commitment to the client",
        description:
          "We place our clients' needs, goals, and satisfaction at the center of every decision.",
      },
      {
        title: "Ethics and transparency",
        description: "We build trust through honesty, responsibility, and clarity at every stage.",
      },
      {
        title: "Humanization and empathy",
        description:
          "We value active listening, respect for individual needs, and closeness in every interaction.",
      },
      {
        title: "Service excellence",
        description:
          "We pursue quality, organization, and continuous improvement in every detail of the experience.",
      },
      {
        title: "Safety and responsibility",
        description:
          "We act with care, planning, and responsibility when selecting services and partners.",
      },
      {
        title: "Innovation and continuous evolution",
        description:
          "We use knowledge and technology to simplify processes and improve the experience.",
      },
      {
        title: "Passion for travel",
        description:
          "We believe in the power of travel to connect people, broaden horizons, and create memories.",
      },
    ],
    differentialsTitle: "Why plan your trip with CADIFE Tour?",
    differentialsIntro:
      "Beyond booking flights and hotels, we provide peace of mind, expert curation, and real-time support for unforgettable moments.",
    workingTitle: "How we work",
    workingIntro:
      "Solutions for people and companies, with the independence to compare and choose what makes sense for each trip.",
    b2cTitle: "Leisure travel",
    b2cDescription:
      "Personalized experiences for individual travelers, couples, families, and groups, considering different destinations, styles, and goals.",
    b2cItems: [
      "Tailor-made itineraries",
      "Support before, during, and after the trip",
      "Human support at every stage",
    ],
    b2bTitle: "Corporate travel",
    b2bDescription:
      "Solutions for companies seeking organization, efficiency, competitive commercial conditions, and specialized service.",
    b2bItems: [
      "Business travel planning",
      "Competitive commercial conditions",
      "Dedicated support for the company's needs",
    ],
    independenceTitle: "Independence to choose better",
    independence:
      "We are a multi-brand, multi-partner agency with no exclusivity to a single supplier. This allows us to compare products, services, fares, and commercial conditions to find alternatives that fit each client, supported by a national and international partner network.",
    closing: "From Joinville to the world.",
  },
  es: {
    eyebrow: "Sobre CADIFE Tour",
    title: `Desde ${foundedYear}, una nueva experiencia, un nuevo recuerdo.`,
    intro: `Fundada en ${foundedYear}, CADIFE Tour nació de la trayectoria de Diego y Fernanda en el turismo, iniciada en 2012. Desde Joinville para todo Brasil, creamos viajes personalizados para personas y empresas, con escucha, cuidado y atención a cada detalle.`,
    historyTitle: "Nuestra historia",
    history:
      "Nuestra historia comenzó en 2012, cuando Diego y Fernanda iniciaron su formación profesional en turismo en la Univille. Las primeras prácticas en hoteles, bares y restaurantes abrieron el camino a experiencias en cruceros y hotelería. En 2020, esa trayectoria y la pasión por viajar dieron origen a CADIFE Tour.",
    timeline: [
      {
        year: "2012",
        title: "Formación y primeros pasos",
        description:
          "Inicio de la formación en turismo en la Univille y primeras prácticas en hoteles, bares y restaurantes.",
      },
      {
        title: "Cruceros y hotelería",
        description:
          "Experiencia internacional en cruceros y hotelería, con foco en hospitalidad, gastronomía y atención.",
      },
      {
        year: `${foundedYear}`,
        title: "Nace CADIFE Tour",
        description:
          "La trayectoria de Diego y Fernanda y la pasión por viajar dan origen a la agencia, en Joinville.",
      },
      {
        title: "Hoy",
        description:
          "Desde Joinville para todo Brasil, atendemos a personas y empresas con soluciones personalizadas.",
      },
    ],
    nameTitle: "El origen del nombre",
    nameParts: [
      { token: "CA", label: "Pareja" },
      { token: "DI", label: "Diego" },
      { token: "FE", label: "Fernanda" },
      { token: "Tour", label: "Turismo, descubrimiento y conexión con el mundo" },
    ],
    nameSummary:
      "CADIFE Tour es la expresión de una pareja que transformó su pasión y experiencia en turismo en un propósito: ayudar a otras personas a conocer el mundo, cumplir sueños y construir nuevos recuerdos.",
    missionLabel: "Misión",
    mission:
      "Transformar sueños y necesidades de viaje en experiencias memorables, con soluciones personalizadas, seguridad y atención humanizada, cuidando cada detalle y construyendo relaciones de confianza con personas y empresas.",
    visionLabel: "Visión",
    vision:
      "Ser reconocida como referencia en turismo personalizado y soluciones de viajes para personas y empresas, conectando a los clientes con el mundo mediante excelencia, ética e innovación.",
    valuesTitle: "Nuestros valores",
    valuesIntro: "Los principios que orientan cada decisión y cada atención.",
    values: [
      {
        title: "Compromiso con el cliente",
        description:
          "Colocamos las necesidades, los objetivos y la satisfacción de los clientes en el centro de las decisiones.",
      },
      {
        title: "Ética y transparencia",
        description:
          "Construimos confianza mediante la honestidad, la responsabilidad y la claridad en cada etapa.",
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
          "Actuamos con cuidado, planificación y responsabilidad en la elección de servicios y socios.",
      },
      {
        title: "Innovación y evolución continua",
        description:
          "Usamos conocimiento y tecnología para simplificar procesos y mejorar la experiencia.",
      },
      {
        title: "Pasión por viajar",
        description:
          "Creemos en el poder de los viajes para conectar personas, ampliar horizontes y crear recuerdos.",
      },
    ],
    differentialsTitle: "¿Por qué planificar su viaje con CADIFE Tour?",
    differentialsIntro:
      "Más que emitir pasajes y hoteles, brindamos tranquilidad, curaduría experta y soporte en tiempo real.",
    workingTitle: "Cómo trabajamos",
    workingIntro:
      "Soluciones para personas y empresas, con independencia para comparar y elegir lo que tiene sentido para cada viaje.",
    b2cTitle: "Viajes de ocio",
    b2cDescription:
      "Experiencias personalizadas para viajeros individuales, parejas, familias y grupos, considerando diferentes destinos, estilos y objetivos.",
    b2cItems: [
      "Itinerarios a medida",
      "Atención antes, durante y después del viaje",
      "Soporte humano en cada etapa",
    ],
    b2bTitle: "Viajes corporativos",
    b2bDescription:
      "Soluciones para empresas que buscan organización, eficiencia, condiciones comerciales competitivas y atención especializada.",
    b2bItems: [
      "Planificación de viajes de trabajo",
      "Condiciones comerciales competitivas",
      "Atención dedicada a las necesidades de la empresa",
    ],
    independenceTitle: "Independencia para elegir mejor",
    independence:
      "Somos una agencia multimarca y multipartner, sin exclusividad con un único proveedor. Esto nos permite comparar productos, servicios, tarifas y condiciones comerciales para encontrar alternativas adecuadas a cada cliente, con el apoyo de una red nacional e internacional de socios.",
    closing: "Desde Joinville para el mundo.",
  },
};
