import type { CustomField, Field } from "@puckeditor/core";
import { ColorInput, ImageInput } from "@/components/editor/fields";
import { BACKGROUND_OPTIONS } from "./ui";

export const imageField = (label = "Εικόνα"): CustomField<any> => ({
  type: "custom",
  label,
  render: ImageInput,
});

export const colorField = (label = "Χρώμα"): CustomField<any> => ({
  type: "custom",
  label,
  render: ColorInput,
});

export const text = (label: string, inline = false): Field => ({ type: "text", label, contentEditable: inline });
export const textarea = (label: string, inline = false): Field => ({ type: "textarea", label, contentEditable: inline });

export const linkField = (label = "Σύνδεσμος"): Field => ({
  type: "text",
  label,
  placeholder: "/contact, #menu, https://...",
});

export const backgroundField: Field = { type: "select", label: "Φόντο", options: BACKGROUND_OPTIONS };

export const anchorField: Field = {
  type: "text",
  label: "Anchor (για συνδέσμους #)",
  placeholder: "π.χ. menu",
};

export const columnsField = (options = [2, 3, 4]): Field => ({
  type: "select",
  label: "Στήλες",
  options: options.map((n) => ({ label: String(n), value: n })),
});

export const alignField: Field = {
  type: "radio",
  label: "Στοίχιση τίτλου",
  options: [
    { label: "Κέντρο", value: "center" },
    { label: "Αριστερά", value: "left" },
  ],
};
