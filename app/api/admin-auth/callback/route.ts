import { finishAdminSignIn } from "../../../lib/admin-auth";

export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return finishAdminSignIn(request);
}
