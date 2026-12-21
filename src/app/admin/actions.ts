"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, setSetting, templateAvailability } from "@/lib/platform";
import { getTemplate } from "@/templates";

export async function setTemplateEnabled(id: string, enabled: boolean) {
  await requireAdmin();
  if (!getTemplate(id)) return;
  const current = await templateAvailability();
  await setSetting("templates.enabled", { ...current, [id]: enabled });
  revalidatePath("/admin/templates");
  revalidatePath("/templates");
  revalidatePath("/");
}
