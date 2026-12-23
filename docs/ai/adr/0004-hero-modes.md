# ADR 0004 — Uma engine, dois modos

- **Status:** Accepted
- **Data:** 2026-12-23
- **Issues relacionadas:** #51, #48, #29

## Decisão

A Hero suporta por configuração os modos:

- `full journey` (`mode="full"`);
- `single destination` (`mode="single"` com `targetDestination`).

A engine compartilhada em `src/features/travel-experience/TravelExperience.tsx` usa a
configuração declarativa de `config/travelExperienceConfig.ts` e o manifesto de mídia
para evitar implementação duplicada por destino. Os destinos publicados reutilizam a
mesma engine em modo `single`; a homepage usa a playlist automática dos dez destinos.

Conteúdo, headlines, CTAs e fallbacks continuam em HTML/React e não dependem de WebGL
para funcionar.
