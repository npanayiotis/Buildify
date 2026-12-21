import { GET as exportGet } from "../export/[kind]/route";

/** Kept for old links: same as /export/messages. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return exportGet(req, { params: Promise.resolve({ id, kind: "messages" }) });
}
