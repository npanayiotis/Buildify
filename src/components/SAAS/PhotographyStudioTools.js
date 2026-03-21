import React, { useCallback } from "react";
import {
  mergePhotographyTheme,
  DEFAULT_PHOTOGRAPHY_THEME,
  overlayOpacityToRgba,
  getHeroBackgroundPosition,
} from "../../lib/saas/websites/photographyTheme";
import { Layers, Eye, EyeOff } from "lucide-react";

const SECTION_META = [
  { id: "header", label: "Header" },
  { id: "hero", label: "Hero" },
  { id: "services", label: "Services" },
  { id: "footer", label: "Footer" },
];

/**
 * Shopify-style outline + global theme controls for Photography Studio only.
 */
export default function PhotographyStudioTools({
  theme: themeProp,
  onThemeChange,
  previewContainerRef,
}) {
  const theme = mergePhotographyTheme(null, themeProp);

  const scrollToSection = useCallback(
    (sectionId) => {
      const root = previewContainerRef?.current;
      if (!root) return;
      const el = root.querySelector(`[data-section="${sectionId}"]`);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [previewContainerRef],
  );

  const patchVisibility = (sectionId, visible) => {
    onThemeChange({
      visibility: { ...theme.visibility, [sectionId]: visible },
    });
    const root = previewContainerRef?.current;
    if (!root) return;
    const el = root.querySelector(`[data-section="${sectionId}"]`);
    if (!el) return;
    if (visible) el.classList.remove("hidden");
    else el.classList.add("hidden");
  };

  const updateHeroDom = (nextTheme) => {
    const root = previewContainerRef?.current;
    if (!root) return;
    const hero = root.querySelector('[data-section="hero"]');
    if (!hero) return;
    const t = mergePhotographyTheme(theme, nextTheme);
    const bgImg =
      hero.getAttribute("data-hero-image-url") ||
      themeProp?.heroImageUrl ||
      "";
    if (!bgImg) return;
    const ov = overlayOpacityToRgba(t.hero.overlayOpacity);
    const pos = getHeroBackgroundPosition(t.hero.focalPoint);
    hero.style.backgroundImage = `linear-gradient(${ov}, ${ov}), url('${bgImg}')`;
    hero.style.backgroundSize = "cover";
    hero.style.backgroundPosition = pos;
  };

  const handleTheme = (partial) => {
    onThemeChange(partial);
    if (partial.hero) {
      updateHeroDom(partial);
    }
  };

  return (
    <div className="space-y-8 p-6">
      <section>
        <h4 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <Layers className="h-3.5 w-3.5" />
          Page outline
        </h4>
        <p className="mb-3 text-xs leading-relaxed text-slate-500">
          Jump to a section or hide it on this page (like Shopify sections).
        </p>
        <ul className="space-y-1">
          {SECTION_META.map(({ id, label }) => {
            const on = theme.visibility?.[id] !== false;
            return (
              <li
                key={id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-white px-3 py-2.5 shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => scrollToSection(id)}
                  className="min-w-0 flex-1 text-left text-sm font-medium text-slate-800 hover:text-purple-700"
                >
                  {label}
                </button>
                <button
                  type="button"
                  title={on ? "Hide section" : "Show section"}
                  onClick={() => patchVisibility(id, !on)}
                  className="shrink-0 rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                >
                  {on ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-amber-600" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Brand colors
        </h4>
        <div className="space-y-4">
          <Field label="Primary">
            <div className="flex gap-2">
              <input
                type="color"
                value={theme.colors.primary}
                onChange={(e) =>
                  handleTheme({ colors: { primary: e.target.value } })
                }
                className="h-10 w-12 cursor-pointer rounded border border-slate-200"
              />
              <input
                type="text"
                value={theme.colors.primary}
                onChange={(e) =>
                  handleTheme({ colors: { primary: e.target.value } })
                }
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500/15"
              />
            </div>
          </Field>
          <Field label="Primary hover">
            <input
              type="color"
              value={theme.colors.primaryHover}
              onChange={(e) =>
                handleTheme({ colors: { primaryHover: e.target.value } })
              }
              className="h-10 w-full cursor-pointer rounded border border-slate-200"
            />
          </Field>
          <Field label="Page background">
            <input
              type="color"
              value={theme.colors.siteBackground}
              onChange={(e) =>
                handleTheme({ colors: { siteBackground: e.target.value } })
              }
              className="h-10 w-full cursor-pointer rounded border border-slate-200"
            />
          </Field>
          <Field label="Footer background">
            <input
              type="color"
              value={theme.colors.footerBackground}
              onChange={(e) =>
                handleTheme({ colors: { footerBackground: e.target.value } })
              }
              className="h-10 w-full cursor-pointer rounded border border-slate-200"
            />
          </Field>
        </div>
      </section>

      <section>
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Typography
        </h4>
        <Field label="Heading font (stack)">
          <input
            type="text"
            value={theme.typography.headingFont}
            onChange={(e) =>
              handleTheme({
                typography: { headingFont: e.target.value },
              })
            }
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500/15"
            placeholder="Georgia, serif"
          />
        </Field>
        <Field label="Body font (stack)">
          <input
            type="text"
            value={theme.typography.bodyFont}
            onChange={(e) =>
              handleTheme({
                typography: { bodyFont: e.target.value },
              })
            }
            className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500/15"
          />
        </Field>
        <Field label="Heading size">
          <select
            value={theme.typography.headingScale || "default"}
            onChange={(e) =>
              handleTheme({
                typography: { headingScale: e.target.value },
              })
            }
            className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500/15"
          >
            <option value="compact">Compact</option>
            <option value="default">Default</option>
            <option value="spacious">Spacious</option>
          </select>
        </Field>
      </section>

      <section>
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Hero
        </h4>
        <Field label="Overlay darkness">
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={theme.hero.overlayOpacity}
            onChange={(e) =>
              handleTheme({
                hero: { overlayOpacity: parseFloat(e.target.value, 10) },
              })
            }
            className="w-full"
          />
          <p className="mt-1 text-xs text-slate-500">
            {Math.round(theme.hero.overlayOpacity * 100)}% — darker overlays
            improve text contrast.
          </p>
        </Field>
        <Field label="Image focal point">
          <select
            value={theme.hero.focalPoint}
            onChange={(e) =>
              handleTheme({ hero: { focalPoint: e.target.value } })
            }
            className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="center">Center</option>
            <option value="top">Top</option>
            <option value="bottom">Bottom</option>
            <option value="left">Left</option>
            <option value="right">Right</option>
          </select>
        </Field>
        <Field label="Text alignment">
          <select
            value={theme.hero.alignContent || "center"}
            onChange={(e) =>
              handleTheme({ hero: { alignContent: e.target.value } })
            }
            className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="center">Center</option>
            <option value="left">Left</option>
          </select>
        </Field>
        <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={theme.hero.showSecondaryCta !== false}
            onChange={(e) =>
              handleTheme({ hero: { showSecondaryCta: e.target.checked } })
            }
            className="rounded border-slate-300 text-purple-600 focus:ring-purple-500"
          />
          Show secondary button
        </label>
      </section>

      <section>
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Spacing
        </h4>
        <Field label="Section vertical spacing">
          <select
            value={theme.sections.verticalSpacing || "default"}
            onChange={(e) =>
              handleTheme({
                sections: { verticalSpacing: e.target.value },
              })
            }
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="compact">Compact</option>
            <option value="default">Default</option>
            <option value="spacious">Spacious</option>
          </select>
        </Field>
      </section>

      <p className="text-xs leading-relaxed text-slate-400">
        Tip: Use <strong className="text-slate-600">Content</strong> and{" "}
        <strong className="text-slate-600">Media</strong> tabs to edit text and
        images on selected blocks.
      </p>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-slate-600">
        {label}
      </label>
      {children}
    </div>
  );
}

export { DEFAULT_PHOTOGRAPHY_THEME };
