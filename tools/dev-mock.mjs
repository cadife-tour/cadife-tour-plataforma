// Inicia `next dev` com avaliações fictícias. Sem credenciais, sem tocar em arquivos .env.
import process from "node:process";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

/** Força mock + exibição pública real desligada; o resto do ambiente é preservado. */
export function mockEnv(env = process.env) {
  return {
    ...env,
    GOOGLE_REVIEWS_MODE: "mock",
    GOOGLE_REVIEWS_PUBLIC_DISPLAY_ENABLED: "false",
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nextBin = createRequire(import.meta.url).resolve("next/dist/bin/next");
  const child = spawn(process.execPath, [nextBin, "dev", ...process.argv.slice(2)], {
    stdio: "inherit",
    env: mockEnv(),
  });
  child.on("exit", (code) => process.exit(code ?? 0));
}
