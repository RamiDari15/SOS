import { closeEditorSession, editorSessionStatus, openEditorSession } from "../../lib/admin-session";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export const GET = editorSessionStatus;
export const POST = openEditorSession;
export const DELETE = closeEditorSession;
