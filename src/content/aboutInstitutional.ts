import type { InstitutionalCopy, Locale } from "./types";
import { institutionalInfo } from "./data";

const foundedYear = institutionalInfo.foundedYear;

/**
 * Conteúdo da seção Sobre Nós (Issue #39), separado da camada visual.
 *
 * Fatos validados: fundação em 2020 e atendimento humano de Joinville para
 * todo o Brasil. Missão e visão são propostas pendentes de validação
 * institucional. A origem do nome permanece fora da UI até validação.
 */
export const aboutInstitutionalCopy: Record<Locale, InstitutionalCopy> = {
  pt: {
    eyebrow: "Sobre a CADIFE Tour",
    title: `Desde ${foundedYear}, viagens que começam pela escuta.`,
    history: `A CADIFE Tour nasceu em ${foundedYear} com uma ideia simples: entender a viagem antes de desenhar o roteiro. De Joinville para todo o Brasil, reunimos curadoria, reservas seguras e acompanhamento humano antes, durante e depois de cada embarque.`,
    missionLabel: "Missão",
    mission:
      "Transformar o planejamento de cada viagem em uma experiência leve, segura e personalizada, com escuta e cuidado em todas as etapas.",
    visionLabel: "Visão",
    vision:
      "Ser reconhecida como a agência de confiança de quem quer viajar com clareza, propósito e memórias que permanecem.",
    valuesLabel: "Nossos valores",
  },
  en: {
    eyebrow: "About CADIFE Tour",
    title: `Since ${foundedYear}, journeys that begin with listening.`,
    history: `CADIFE Tour was founded in ${foundedYear} with a simple idea: understand the journey before designing the itinerary. From Joinville to all of Brazil, we bring together curation, secure bookings, and human support before, during, and after every departure.`,
    missionLabel: "Mission",
    mission:
      "To make planning every trip a light, safe, and personal experience, with listening and care at every stage.",
    visionLabel: "Vision",
    vision:
      "To be recognized as the trusted agency for travelers who seek clarity, purpose, and memories that last.",
    valuesLabel: "Our values",
  },
  es: {
    eyebrow: "Sobre CADIFE Tour",
    title: `Desde ${foundedYear}, viajes que comienzan con la escucha.`,
    history: `CADIFE Tour nació en ${foundedYear} con una idea simple: entender el viaje antes de diseñar el itinerario. Desde Joinville para todo Brasil, reunimos curaduría, reservas seguras y acompañamiento humano antes, durante y después de cada embarque.`,
    missionLabel: "Misión",
    mission:
      "Transformar la planificación de cada viaje en una experiencia ligera, segura y personalizada, con escucha y cuidado en cada etapa.",
    visionLabel: "Visión",
    vision:
      "Ser reconocida como la agencia de confianza de quienes quieren viajar con claridad, propósito y recuerdos que permanecen.",
    valuesLabel: "Nuestros valores",
  },
};
