import "server-only";
import { env } from "@/lib/env";

/** Minimal client for the Vercel REST API. Every customer site gets its own Vercel project. */

export class VercelError extends Error {
  constructor(message: string, public status: number, public code?: string) {
    super(message);
  }
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!env.vercelToken) throw new VercelError("VERCEL_TOKEN is not set", 500);
  const url = new URL(`https://api.vercel.com${path}`);
  if (env.vercelTeamId) url.searchParams.set("teamId", env.vercelTeamId);
  const res = await fetch(url, {
    ...init,
    headers: { Authorization: `Bearer ${env.vercelToken}`, "Content-Type": "application/json", ...init.headers },
    cache: "no-store",
  });
  const text = await res.text();
  const json = text ? JSON.parse(text) : {};
  if (!res.ok) {
    throw new VercelError(json?.error?.message ?? `Vercel API ${res.status}`, res.status, json?.error?.code);
  }
  return json as T;
}

export function projectNameFor(slug: string) {
  return `${env.vercelProjectPrefix}${slug}`.toLowerCase().replace(/[^a-z0-9._-]/g, "-").slice(0, 100);
}

export async function ensureProject(name: string): Promise<{ id: string; name: string }> {
  try {
    return await api(`/v9/projects/${encodeURIComponent(name)}`);
  } catch (e) {
    if (!(e instanceof VercelError) || e.status !== 404) throw e;
  }
  return api("/v11/projects", { method: "POST", body: JSON.stringify({ name, framework: null }) });
}

export type DeployFile = { file: string; data: string };

type Deployment = { id: string; url: string; readyState: string; alias?: string[]; errorMessage?: string };

export async function deployFiles(project: { id: string; name: string }, files: DeployFile[]) {
  const created = await api<Deployment>("/v13/deployments?skipAutoDetectionConfirmation=1", {
    method: "POST",
    body: JSON.stringify({
      name: project.name,
      project: project.id,
      target: "production",
      files: files.map((f) => ({ file: f.file, data: f.data, encoding: "utf-8" })),
      projectSettings: { framework: null, buildCommand: null, installCommand: null, outputDirectory: null },
    }),
  });

  // Static deployments are usually ready within a few seconds.
  let dep = created;
  for (let i = 0; i < 30 && !["READY", "ERROR", "CANCELED"].includes(dep.readyState); i++) {
    await new Promise((r) => setTimeout(r, 2000));
    dep = await api<Deployment>(`/v13/deployments/${dep.id}`);
  }
  if (dep.readyState !== "READY") {
    throw new VercelError(dep.errorMessage ?? `Deployment ${dep.readyState}`, 500);
  }
  return { id: dep.id, productionUrl: `https://${project.name}.vercel.app` };
}

export async function deleteProject(idOrName: string) {
  try {
    await api(`/v9/projects/${encodeURIComponent(idOrName)}`, { method: "DELETE" });
  } catch (e) {
    if (!(e instanceof VercelError) || e.status !== 404) throw e;
  }
}

/** Adds a domain to a project. With `redirectTo`, visitors of this domain are sent to the main one (www <-> non-www). */
export async function addDomain(projectId: string, domain: string, redirectTo?: string) {
  return api<{ name: string; verified: boolean }>(`/v10/projects/${projectId}/domains`, {
    method: "POST",
    body: JSON.stringify(redirectTo ? { name: domain, redirect: redirectTo, redirectStatusCode: 308 } : { name: domain }),
  });
}

/** Whether a domain is still free to register (throws for endings Vercel doesn't sell, e.g. some country domains). */
export async function registrarAvailability(domain: string) {
  return api<{ available: boolean }>(`/v1/registrar/domains/${encodeURIComponent(domain)}/availability`);
}

export async function removeDomain(projectId: string, domain: string) {
  try {
    await api(`/v9/projects/${projectId}/domains/${encodeURIComponent(domain)}`, { method: "DELETE" });
  } catch (e) {
    if (!(e instanceof VercelError) || e.status !== 404) throw e;
  }
}

export type DomainStatus = {
  verified: boolean;
  misconfigured: boolean;
  verification?: { type: string; domain: string; value: string }[];
};

export async function domainStatus(projectId: string, domain: string): Promise<DomainStatus> {
  const [info, config] = await Promise.all([
    api<{ verified: boolean; verification?: DomainStatus["verification"] }>(
      `/v9/projects/${projectId}/domains/${encodeURIComponent(domain)}`,
    ),
    api<{ misconfigured: boolean }>(`/v6/domains/${encodeURIComponent(domain)}/config`),
  ]);
  return { verified: info.verified, misconfigured: config.misconfigured, verification: info.verification };
}
