import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const SOURCE_ROOT = path.resolve(ROOT, "src");

/**
 * Dependências permitidas entre features.
 * O grafo deve permanecer acíclico; dependências para core/shared/content são livres.
 */
const ALLOWED_FEATURE_IMPORTS: Record<string, readonly string[]> = {
  destinations: ["marketing", "reviews", "travel-experience"],
  marketing: ["reviews", "travel-experience"],
  reviews: [],
  "travel-experience": [],
  "visual-journey": [],
};

function listSourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (entry.name === "test" || entry.name === "__tests__") return [];
      return listSourceFiles(fullPath);
    }

    if (!/\.(ts|tsx)$/.test(entry.name) || /\.test\.(ts|tsx)$/.test(entry.name)) return [];
    return [path.relative(ROOT, fullPath).split(path.sep).join("/")];
  });
}

function moduleSpecifiers(source: string): string[] {
  const specifiers = new Set<string>();
  const patterns = [/(?:from|import)\s+["']([^"']+)["']/g, /import\(\s*["']([^"']+)["']\s*\)/g];

  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) {
      specifiers.add(match[1]!);
    }
  }

  return [...specifiers];
}

function resolveImport(file: string, specifier: string): string | null {
  if (specifier.startsWith("@/")) return `src/${specifier.slice(2)}`;
  if (!specifier.startsWith(".")) return null;

  const resolved = path.posix.normalize(
    path.posix.join(path.posix.dirname(file), specifier.replaceAll("\\", "/"))
  );
  return resolved.startsWith("src/") ? resolved : null;
}

describe("Fronteiras arquiteturais (#29)", () => {
  it("mantém dependências apenas na direção permitida pelas camadas", () => {
    const violations: string[] = [];

    for (const file of listSourceFiles(SOURCE_ROOT)) {
      const source = readFileSync(path.join(ROOT, file), "utf8");
      const resolvedImports = moduleSpecifiers(source)
        .map((specifier) => resolveImport(file, specifier))
        .filter((target): target is string => target !== null);

      for (const target of resolvedImports) {
        if (
          file.startsWith("src/shared/") &&
          (target.startsWith("src/features/") || target.startsWith("src/app/"))
        ) {
          violations.push(`${file} não pode importar ${target} (shared deve ser agnóstico)`);
        }

        if (
          file.startsWith("src/core/") &&
          (target.startsWith("src/features/") || target.startsWith("src/app/"))
        ) {
          violations.push(`${file} não pode importar ${target} (core não depende de features)`);
        }

        if (
          file.startsWith("src/content/") &&
          (target.startsWith("src/core/") ||
            target.startsWith("src/shared/") ||
            target.startsWith("src/features/") ||
            target.startsWith("src/app/"))
        ) {
          violations.push(`${file} não pode importar ${target} (content deve ser autocontido)`);
        }

        if (file.startsWith("src/features/")) {
          const feature = file.split("/")[2]!;

          if (target.startsWith("src/app/")) {
            violations.push(`${file} não pode importar ${target} (features não importam app)`);
          }

          if (target.startsWith("src/features/")) {
            const targetFeature = target.split("/")[2]!;
            const allowed = ALLOWED_FEATURE_IMPORTS[feature] ?? [];

            if (targetFeature !== feature && !allowed.includes(targetFeature)) {
              violations.push(
                `${file} não pode importar ${target} (${feature} → ${targetFeature} não previsto)`
              );
            }
          }
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
