import type { CustomField, Field } from "@puckeditor/core";
import { BackgroundSwatches, ColorInput, ImageInput, TextColorSwatches } from "@/components/editor/fields";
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

export const backgroundField: CustomField<any> = { type: "custom", label: "Φόντο ενότητας", render: BackgroundSwatches };
/** Kept for anything that still lists the plain choices (e.g. tests, docs). */
export const BACKGROUND_CHOICES = BACKGROUND_OPTIONS;

export const textColorField: CustomField<any> = { type: "custom", label: "Χρώμα κειμένων", render: TextColorSwatches };
export const customBgField = colorField("Δικό σας χρώμα φόντου");
export const customTextField = colorField("Δικό σας χρώμα κειμένου");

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
