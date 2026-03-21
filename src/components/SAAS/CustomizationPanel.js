import React, { useState, useEffect } from "react";
import { Palette, Type, Settings, Image, Layout, Upload } from "lucide-react";

/** Last url(...) wins for layered backgrounds (e.g. gradient + image). */
const extractUrlFromCssBackground = (backgroundImage) => {
  if (!backgroundImage || backgroundImage === "none") return "";
  const matches = [...backgroundImage.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)];
  if (!matches.length) return "";
  return matches[matches.length - 1][1].trim();
};

const isSafeImgPreviewSrc = (src) => {
  if (!src || typeof src !== "string") return false;
  if (src.startsWith("data:image/")) return true;
  if (src.startsWith("https://") || src.startsWith("http://")) return true;
  if (src.startsWith("/")) return true;
  return false;
};

const isEditableElement = (element) => {
  if (!element) return false;
  const tagName = (element.tagName || "").toLowerCase();
  const blockedTags = [
    "html",
    "head",
    "body",
    "script",
    "style",
    "link",
    "meta",
  ];
  return !blockedTags.includes(tagName);
};

const getTargetElement = (component) => {
  if (!component) return null;
  if (component.element) return component.element;
  if (typeof component.getEl === "function") return component.getEl();
  return null;
};

const getEditableTextFromElement = (element) => {
  if (!element) return "";
  if (!element.children || element.children.length === 0) {
    return element.textContent || "";
  }

  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    if ((node.nodeValue || "").trim()) {
      return node.nodeValue;
    }
    node = walker.nextNode();
  }

  return element.textContent || "";
};

const setEditableTextOnElement = (element, value) => {
  if (!element) return false;
  if (!element.children || element.children.length === 0) {
    element.textContent = value;
    return true;
  }

  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let node = walker.nextNode();
  while (node) {
    if ((node.nodeValue || "").trim()) {
      node.nodeValue = value;
      return true;
    }
    node = walker.nextNode();
  }

  element.textContent = value;
  return true;
};

const getEditableFields = (element) => {
  if (!element) return [];
  const tag = (element.tagName || "").toLowerCase();
  const fields = [];

  fields.push({
    key: "text",
    label: "Text Content",
    value: getEditableTextFromElement(element),
  });

  if (tag === "a") {
    fields.push({
      key: "href",
      label: "Link URL",
      value: element.getAttribute("href") || "",
    });
  }

  if (tag === "img") {
    fields.push({
      key: "src",
      label: "Image URL",
      value: element.getAttribute("src") || "",
    });
    fields.push({
      key: "alt",
      label: "Image Alt Text",
      value: element.getAttribute("alt") || "",
    });
  }

  if (tag === "input" || tag === "textarea") {
    fields.push({
      key: "value",
      label: "Input Value",
      value: element.value || "",
    });
    fields.push({
      key: "placeholder",
      label: "Placeholder",
      value: element.getAttribute("placeholder") || "",
    });
  }

  if (tag === "button") {
    fields.push({
      key: "value",
      label: "Button Value",
      value: element.getAttribute("value") || "",
    });
  }

  return fields;
};

const applyFieldValue = (element, field, value) => {
  if (!element) return;
  switch (field) {
    case "text":
      setEditableTextOnElement(element, value);
      return;
    case "href":
      element.setAttribute("href", value || "#");
      return;
    case "src":
      element.setAttribute("src", value || "");
      return;
    case "alt":
      element.setAttribute("alt", value || "");
      return;
    case "value":
      element.value = value || "";
      element.setAttribute("value", value || "");
      return;
    case "placeholder":
      element.setAttribute("placeholder", value || "");
      return;
    default:
      return;
  }
};

const CustomizationPanel = ({
  selectedElement,
  onUpdateStyle,
  onUpdateContent,
  editor,
}) => {
  const [activeTab, setActiveTab] = useState("colors");

  const tabs = [
    { id: "colors", label: "Colors", icon: Palette },
    { id: "typography", label: "Typography", icon: Type },
    { id: "content", label: "Content", icon: Settings },
    { id: "media", label: "Media", icon: Image },
    { id: "layout", label: "Layout", icon: Layout },
  ];

  return (
    <aside className="flex h-full min-h-0 w-[min(400px,38vw)] min-w-[280px] max-w-[420px] shrink-0 border-r border-slate-200/90 bg-white shadow-[inset_-1px_0_0_rgba(15,23,42,0.04)]">
      {/* Shopify-style: narrow icon rail + main panel */}
      <nav
        className="flex w-[52px] shrink-0 flex-col gap-0.5 border-r border-slate-100 bg-slate-50/90 py-3 px-1.5"
        aria-label="Customize categories"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              title={tab.label}
              onClick={() => setActiveTab(tab.id)}
              className={`flex h-11 w-full flex-col items-center justify-center rounded-lg transition-colors ${
                active
                  ? "bg-white text-purple-700 shadow-sm ring-1 ring-slate-200/80"
                  : "text-slate-500 hover:bg-white/80 hover:text-slate-800"
              }`}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
            </button>
          );
        })}
      </nav>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      {/* Header */}
      <div className="border-b border-slate-100 bg-white px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold tracking-tight text-slate-900">
              Customize
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-500">
              {selectedElement
                ? (
                  <>
                    <span className="font-medium text-slate-700">
                      {selectedElement.tagName?.toLowerCase() || "element"}
                    </span>
                    <span className="text-slate-400"> — </span>
                    <span>edit properties below</span>
                  </>
                )
                : "Select something in the preview to edit"}
            </p>
          </div>
          {selectedElement && (
            <button
              onClick={() => {
                const targetEl = getTargetElement(selectedElement);
                if (!isEditableElement(targetEl)) {
                  alert("This element is protected and cannot be removed.");
                  return;
                }

                const confirmed = window.confirm(
                  `Are you sure you want to remove this ${
                    selectedElement.tagName?.toLowerCase() || "element"
                  }? This action cannot be undone.`,
                );

                if (confirmed) {
                  // Remove the element from the DOM
                  if (typeof selectedElement.remove === "function") {
                    selectedElement.remove();
                  } else {
                    targetEl?.remove();
                  }

                  // Mark content as modified to prevent HTML regeneration
                  if (onUpdateContent) {
                    onUpdateContent("remove", null, true);
                  }

                  console.log("Element removed:", selectedElement.tagName);
                  alert("Element removed successfully!");
                }
              }}
              className="shrink-0 rounded-lg p-2 text-red-500 transition-colors hover:bg-red-50 hover:text-red-700"
              title="Remove element"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-slate-50/40">
        {!selectedElement && (
          <div className="flex h-full min-h-[200px] items-center justify-center p-10 text-center">
            <div className="max-w-[220px] text-slate-500">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/80">
                <Settings className="h-7 w-7 text-slate-400" strokeWidth={1.5} />
              </div>
              <p className="text-sm leading-relaxed">
                Click any block in the preview. Settings for that element will
                appear here.
              </p>
            </div>
          </div>
        )}

        {selectedElement && activeTab === "colors" && (
          <ColorCustomization
            component={selectedElement}
            onUpdateStyle={onUpdateStyle}
          />
        )}
        {selectedElement && activeTab === "typography" && (
          <TypographyCustomization
            component={selectedElement}
            onUpdateStyle={onUpdateStyle}
          />
        )}
        {selectedElement && activeTab === "content" && (
          <ContentCustomization
            component={selectedElement}
            onUpdateContent={onUpdateContent}
          />
        )}
        {selectedElement && activeTab === "media" && (
          <MediaCustomization
            component={selectedElement}
            onUpdateStyle={onUpdateStyle}
            onUpdateContent={onUpdateContent}
          />
        )}
        {selectedElement && activeTab === "layout" && (
          <LayoutCustomization
            component={selectedElement}
            onUpdateStyle={onUpdateStyle}
          />
        )}
      </div>
      </div>
    </aside>
  );
};

// Color Customization Section
const ColorCustomization = ({ component, onUpdateStyle }) => {
  const [colors, setColors] = useState({
    backgroundColor: "#ffffff",
    color: "#1f2937",
    borderColor: "#e5e7eb",
  });

  // Convert RGB/RGBA to hex format
  const rgbToHex = (rgb) => {
    if (!rgb || rgb === "rgba(0, 0, 0, 0)" || rgb === "transparent")
      return "#ffffff";
    if (rgb.startsWith("#")) return rgb;

    const match = rgb.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (match) {
      const r = parseInt(match[1]);
      const g = parseInt(match[2]);
      const b = parseInt(match[3]);
      return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    }
    return "#ffffff";
  };

  // Load current styles when component changes
  useEffect(() => {
    const targetEl = getTargetElement(component);
    if (targetEl) {
      const computedStyle = window.getComputedStyle(targetEl);
      setColors({
        backgroundColor: rgbToHex(computedStyle.backgroundColor) || "#ffffff",
        color: rgbToHex(computedStyle.color) || "#1f2937",
        borderColor: rgbToHex(computedStyle.borderColor) || "#e5e7eb",
      });
    }
  }, [component]);

  const handleColorChange = (property, value) => {
    setColors((prev) => ({ ...prev, [property]: value }));

    // Apply the style directly to the element
    const targetEl = getTargetElement(component);
    if (targetEl) {
      const styleMap = {
        backgroundColor: "backgroundColor",
        color: "color",
        borderColor: "borderColor",
      };

      const cssProperty = styleMap[property] || property;
      targetEl.style[cssProperty] = value;
    }

    if (onUpdateStyle) {
      onUpdateStyle(property, value);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <p className="text-xs text-slate-500">
        Changes apply as you edit — no reload needed.
      </p>
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Background Color
        </label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={colors.backgroundColor}
            onChange={(e) =>
              handleColorChange("backgroundColor", e.target.value)
            }
            className="w-12 h-12 rounded border border-gray-300 cursor-pointer"
          />
          <input
            type="text"
            value={colors.backgroundColor}
            onChange={(e) =>
              handleColorChange("backgroundColor", e.target.value)
            }
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500/15"
            placeholder="#ffffff"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Text Color
        </label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={colors.color}
            onChange={(e) => handleColorChange("color", e.target.value)}
            className="w-12 h-12 rounded border border-gray-300 cursor-pointer"
          />
          <input
            type="text"
            value={colors.color}
            onChange={(e) => handleColorChange("color", e.target.value)}
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500/15"
            placeholder="#1f2937"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Border Color
        </label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={colors.borderColor}
            onChange={(e) => handleColorChange("borderColor", e.target.value)}
            className="w-12 h-12 rounded border border-gray-300 cursor-pointer"
          />
          <input
            type="text"
            value={colors.borderColor}
            onChange={(e) => handleColorChange("borderColor", e.target.value)}
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-500/15"
            placeholder="#e5e7eb"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-gray-200">
        <h4 className="text-sm font-medium text-gray-700 mb-3">
          Quick Presets
        </h4>
        <div className="grid grid-cols-4 gap-2">
          {[
            { bg: "#3b82f6", label: "Blue" },
            { bg: "#10b981", label: "Green" },
            { bg: "#f59e0b", label: "Orange" },
            { bg: "#8b5cf6", label: "Purple" },
            { bg: "#ef4444", label: "Red" },
            { bg: "#06b6d4", label: "Cyan" },
            { bg: "#ec4899", label: "Pink" },
            { bg: "#6b7280", label: "Gray" },
          ].map((preset, idx) => (
            <button
              key={idx}
              onClick={() => handleColorChange("backgroundColor", preset.bg)}
              className="w-full aspect-square rounded border-2 border-gray-200 hover:border-gray-400 transition-colors"
              style={{ backgroundColor: preset.bg }}
              title={preset.label}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

// Typography Customization Section
const TypographyCustomization = ({ component, onUpdateStyle }) => {
  const [typography, setTypography] = useState({
    fontFamily: "Inter",
    fontSize: "16px",
    fontWeight: "400",
    lineHeight: "1.5",
    textAlign: "left",
  });

  useEffect(() => {
    const targetEl = getTargetElement(component);
    if (targetEl) {
      const computedStyle = window.getComputedStyle(targetEl);
      setTypography({
        fontFamily: computedStyle.fontFamily?.replace(/['"]/g, "") || "Inter",
        fontSize: computedStyle.fontSize || "16px",
        fontWeight: computedStyle.fontWeight || "400",
        lineHeight: computedStyle.lineHeight || "1.5",
        textAlign: computedStyle.textAlign || "left",
      });
    }
  }, [component]);

  const fonts = [
    "Inter",
    "Roboto",
    "Open Sans",
    "Lato",
    "Montserrat",
    "Poppins",
    "Arial",
    "Georgia",
    "Times New Roman",
  ];
  const fontSizes = [
    "12px",
    "14px",
    "16px",
    "18px",
    "20px",
    "24px",
    "28px",
    "32px",
    "36px",
    "48px",
    "64px",
  ];
  const fontWeights = ["300", "400", "500", "600", "700", "800"];

  const handleChange = (property, value) => {
    setTypography((prev) => ({ ...prev, [property]: value }));

    // Apply the style directly to the element
    const targetEl = getTargetElement(component);
    if (targetEl) {
      const styleMap = {
        fontFamily: "fontFamily",
        fontSize: "fontSize",
        fontWeight: "fontWeight",
        lineHeight: "lineHeight",
        textAlign: "textAlign",
      };

      const cssProperty = styleMap[property] || property;
      targetEl.style[cssProperty] = value;
    }

    if (onUpdateStyle) {
      onUpdateStyle(property, value);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="text-xs text-green-600 mb-2">
        ✓ Typography changes apply instantly
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Font Family
        </label>
        <select
          value={typography.fontFamily}
          onChange={(e) => handleChange("fontFamily", e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
        >
          {fonts.map((font) => (
            <option key={font} value={font}>
              {font}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Font Size
        </label>
        <select
          value={typography.fontSize}
          onChange={(e) => handleChange("fontSize", e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
        >
          {fontSizes.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Font Weight
        </label>
        <select
          value={typography.fontWeight}
          onChange={(e) => handleChange("fontWeight", e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
        >
          {fontWeights.map((weight) => (
            <option key={weight} value={weight}>
              {weight === "300"
                ? "Light"
                : weight === "400"
                  ? "Regular"
                  : weight === "500"
                    ? "Medium"
                    : weight === "600"
                      ? "Semi Bold"
                      : weight === "700"
                        ? "Bold"
                        : "Extra Bold"}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Text Align
        </label>
        <div className="flex gap-2">
          {["left", "center", "right", "justify"].map((align) => (
            <button
              key={align}
              onClick={() => handleChange("textAlign", align)}
              className={`flex-1 px-3 py-2 text-sm border rounded ${
                typography.textAlign === align
                  ? "bg-blue-50 border-blue-500 text-blue-700"
                  : "border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {align.charAt(0).toUpperCase() + align.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Line Height: {typography.lineHeight}
        </label>
        <input
          type="range"
          min="1"
          max="2.5"
          step="0.1"
          value={parseFloat(typography.lineHeight)}
          onChange={(e) => handleChange("lineHeight", e.target.value)}
          className="w-full"
        />
      </div>
    </div>
  );
};

// Content Customization Section
const ContentCustomization = ({ component, onUpdateContent }) => {
  const [fields, setFields] = useState([]);

  useEffect(() => {
    const targetEl = getTargetElement(component);
    setFields(getEditableFields(targetEl));
  }, [component]);

  const handleFieldChange = (fieldKey, value) => {
    setFields((prev) =>
      prev.map((field) =>
        field.key === fieldKey ? { ...field, value } : field,
      ),
    );
  };

  const handleApplyChanges = () => {
    const targetEl = getTargetElement(component);
    if (!targetEl) return;
    if (!isEditableElement(targetEl)) {
      alert("This element is protected and cannot be edited.");
      return;
    }

    fields.forEach((field) => {
      applyFieldValue(targetEl, field.key, field.value);
      if (onUpdateContent) {
        onUpdateContent(field.key, field.value, true);
      }
    });

    targetEl.style.transform = "scale(1.02)";
    setTimeout(() => {
      targetEl.style.transform = "scale(1)";
    }, 150);
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Editable Fields
        </label>
        <div className="space-y-3">
          {fields.length === 0 && (
            <div className="text-sm text-gray-600">
              This element has no editable fields.
            </div>
          )}
          {fields.map((field) => (
            <div key={field.key}>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                {field.label}
              </label>
              {field.key === "text" ? (
                <textarea
                  value={field.value}
                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded text-sm text-gray-900 resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              ) : (
                <input
                  type="text"
                  value={field.value}
                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={handleApplyChanges}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
      >
        Apply Changes
      </button>

      {component && (
        <div className="mt-2 text-xs text-green-600 text-center">
          ✓ Changes applied instantly
        </div>
      )}

      {component && (
        <div className="mt-4 p-3 bg-gray-50 rounded text-xs">
          <div className="text-gray-800">
            <strong className="text-gray-900">Element:</strong>{" "}
            <span className="text-gray-700">{component.tagName}</span>
          </div>
          <div className="text-gray-800">
            <strong className="text-gray-900">Class:</strong>{" "}
            <span className="text-gray-700">
              {component.className || "none"}
            </span>
          </div>
          <div className="text-gray-800">
            <strong className="text-gray-900">ID:</strong>{" "}
            <span className="text-gray-700">{component.id || "none"}</span>
          </div>
        </div>
      )}
    </div>
  );
};

// Media Customization Section
const MediaCustomization = ({ component, onUpdateStyle, onUpdateContent }) => {
  const [imageUrl, setImageUrl] = useState("");
  /** Full computed background (gradients + overlays) — preview only */
  const [previewBgCss, setPreviewBgCss] = useState("");

  const resolveImageTarget = (targetEl) => {
    if (!targetEl) return { type: "none", element: null };
    const tag = (targetEl.tagName || "").toLowerCase();
    if (tag === "img") return { type: "img", element: targetEl };

    const nestedImg = targetEl.querySelector("img");
    if (nestedImg) return { type: "img", element: nestedImg };

    return { type: "background", element: targetEl };
  };

  useEffect(() => {
    const targetEl = getTargetElement(component);
    if (targetEl) {
      const resolved = resolveImageTarget(targetEl);
      if (resolved.type === "img" && resolved.element) {
        setPreviewBgCss("");
        setImageUrl(resolved.element.getAttribute("src") || "");
      } else if (resolved.element) {
        const computedStyle = window.getComputedStyle(resolved.element);
        const bgImage = computedStyle.backgroundImage || "";
        setPreviewBgCss(bgImage);
        setImageUrl(extractUrlFromCssBackground(bgImage));
      }
    }
  }, [component]);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result;
        setPreviewBgCss("");
        setImageUrl(result);

        const targetEl = getTargetElement(component);
        const resolved = resolveImageTarget(targetEl);
        if (resolved.element && result) {
          if (resolved.type === "img") {
            resolved.element.setAttribute("src", result);
            if (onUpdateContent) {
              onUpdateContent("src", result, true);
            }
          } else {
            resolved.element.style.backgroundImage = `url(${result})`;
            resolved.element.style.backgroundSize = "cover";
            resolved.element.style.backgroundPosition = "center";
            if (onUpdateStyle) {
              onUpdateStyle("backgroundImage", `url(${result})`);
            }
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlChange = (url) => {
    setPreviewBgCss("");
    setImageUrl(url);

    const targetEl = getTargetElement(component);
    const resolved = resolveImageTarget(targetEl);
    if (resolved.element && url) {
      if (resolved.type === "img") {
        resolved.element.setAttribute("src", url);
        if (onUpdateContent) {
          onUpdateContent("src", url, true);
        }
      } else {
        resolved.element.style.backgroundImage = `url(${url})`;
        resolved.element.style.backgroundSize = "cover";
        resolved.element.style.backgroundPosition = "center";
        if (onUpdateStyle) {
          onUpdateStyle("backgroundImage", `url(${url})`);
        }
      }
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="text-xs text-green-600 mb-2">
        ✓ Media changes apply instantly
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Image URL
        </label>
        <input
          type="text"
          value={imageUrl}
          onChange={(e) => handleUrlChange(e.target.value)}
          placeholder="https://example.com/image.jpg"
          className="w-full px-3 py-2 border border-gray-300 rounded text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-gray-700">or</span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Upload Image
        </label>
        <div className="flex items-center justify-center w-full">
          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <Upload className="w-8 h-8 mb-2 text-gray-600" />
              <p className="mb-2 text-sm text-gray-700">
                <span className="font-semibold">Click to upload</span>
              </p>
              <p className="text-xs text-gray-700">PNG, JPG or GIF</p>
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {imageUrl && (
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Preview
          </label>
          <div className="w-full h-40 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 relative">
            {previewBgCss &&
            previewBgCss !== "none" &&
            (previewBgCss.includes("gradient") ||
              previewBgCss.includes("linear-gradient") ||
              (previewBgCss.match(/url\(/gi) || []).length > 1) ? (
              <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: previewBgCss }}
              />
            ) : isSafeImgPreviewSrc(imageUrl) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageUrl}
                alt="Preview"
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-xs text-gray-500 px-3 text-center">
                Preview unavailable — use a direct image URL or upload a file.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Layout Customization Section
const LayoutCustomization = ({ component, onUpdateStyle }) => {
  const [layout, setLayout] = useState({
    padding: "20px",
    margin: "0px",
    borderRadius: "0px",
    width: "auto",
    height: "auto",
    display: "block",
  });

  useEffect(() => {
    const targetEl = getTargetElement(component);
    if (targetEl) {
      const computedStyle = window.getComputedStyle(targetEl);
      setLayout({
        padding: computedStyle.padding || "20px",
        margin: computedStyle.margin || "0px",
        borderRadius: computedStyle.borderRadius || "0px",
        width: computedStyle.width || "auto",
        height: computedStyle.height || "auto",
        display: computedStyle.display || "block",
      });
    }
  }, [component]);

  const handleChange = (property, value) => {
    setLayout((prev) => ({ ...prev, [property]: value }));
    if (onUpdateStyle) {
      onUpdateStyle(property, value);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Padding
        </label>
        <input
          type="text"
          value={layout.padding}
          onChange={(e) => handleChange("padding", e.target.value)}
          placeholder="20px or 10px 20px"
          className="w-full px-3 py-2 border border-gray-300 rounded text-sm text-gray-900"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Margin
        </label>
        <input
          type="text"
          value={layout.margin}
          onChange={(e) => handleChange("margin", e.target.value)}
          placeholder="0px or 10px auto"
          className="w-full px-3 py-2 border border-gray-300 rounded text-sm text-gray-900"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Border Radius: {layout.borderRadius}
        </label>
        <input
          type="range"
          min="0"
          max="50"
          value={parseInt(layout.borderRadius) || 0}
          onChange={(e) => handleChange("borderRadius", `${e.target.value}px`)}
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Width
        </label>
        <select
          value={layout.width}
          onChange={(e) => handleChange("width", e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
        >
          <option value="auto">Auto</option>
          <option value="100%">Full Width (100%)</option>
          <option value="75%">Three Quarters (75%)</option>
          <option value="50%">Half Width (50%)</option>
          <option value="33.33%">Third Width (33%)</option>
          <option value="25%">Quarter Width (25%)</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Display
        </label>
        <select
          value={layout.display}
          onChange={(e) => handleChange("display", e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
        >
          <option value="block">Block</option>
          <option value="inline-block">Inline Block</option>
          <option value="flex">Flex</option>
          <option value="grid">Grid</option>
          <option value="none">None (Hidden)</option>
        </select>
      </div>
    </div>
  );
};

export default CustomizationPanel;
