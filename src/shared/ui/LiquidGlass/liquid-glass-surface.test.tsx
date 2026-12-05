import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, cleanup, waitFor } from "@testing-library/react";
import { LiquidGlassSurface, glassPresets } from "./LiquidGlassSurface";

const instances: {
  options: Record<string, unknown>;
  update: ReturnType<typeof vi.fn>;
  destroy: ReturnType<typeof vi.fn>;
}[] = [];
let supported = true;

vi.mock("apple-liquid-glass-webgl", () => ({
  LiquidGlass: class {
    static isSupported = () => supported;
    update = vi.fn();
    destroy = vi.fn();
    constructor(
      _el: HTMLElement,
      public options: Record<string, unknown>
    ) {
      instances.push(this as never);
    }
  },
}));

beforeEach(() => {
  instances.length = 0;
  supported = true;
});
afterEach(cleanup);

describe("LiquidGlassSurface — presets de navegação", () => {
  it("nav/navScrolled são mais opacos e desfocados que bar, e crescem com o scroll", () => {
    const { bar, nav, navScrolled } = glassPresets;
    expect(nav.tint).toBeGreaterThan(bar.tint);
    expect(navScrolled.tint).toBeGreaterThan(nav.tint);
    expect(navScrolled.blur).toBeGreaterThan(nav.blur);
  });

  it("muda a aparência com update() sem recriar o renderer", async () => {
    const { rerender } = render(<LiquidGlassSurface look={glassPresets.nav} />);
    await waitFor(() => expect(instances).toHaveLength(1));
    expect(instances[0]!.options).toMatchObject({
      tint: glassPresets.nav.tint,
      material: { backdropBlur: glassPresets.nav.blur },
    });

    rerender(<LiquidGlassSurface look={glassPresets.navScrolled} />);
    await waitFor(() =>
      expect(instances[0]!.update).toHaveBeenLastCalledWith(
        expect.objectContaining({
          tint: glassPresets.navScrolled.tint,
          material: expect.objectContaining({ backdropBlur: glassPresets.navScrolled.blur }),
        })
      )
    );
    expect(instances).toHaveLength(1);
    expect(instances[0]!.destroy).not.toHaveBeenCalled();
  });

  it("destrói o renderer ao desmontar", async () => {
    const { unmount } = render(<LiquidGlassSurface />);
    await waitFor(() => expect(instances).toHaveLength(1));
    unmount();
    expect(instances[0]!.destroy).toHaveBeenCalledTimes(1);
  });

  it("sem WebGL2 mantém só a reserva em CSS", async () => {
    supported = false;
    const { container } = render(<LiquidGlassSurface look={glassPresets.nav} />);
    await new Promise((r) => setTimeout(r, 20));
    expect(instances).toHaveLength(0);
    expect(container.firstElementChild).toHaveClass("liquid-glass");
  });
});
