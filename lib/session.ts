import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { db } from "@/lib/db"

type Check = { status: "ok"; id: string } | { status: "signed-out" } | { status: "expired" }

/**
 * A JWT stays valid until it expires, so we compare it with the database:
 * the user must still exist and the token must carry the current sessionVersion
 * (it changes when the password changes).
 */
async function checkSession(): Promise<Check> {
  const session = await auth()
  const id = session?.user?.id
  if (!id) return { status: "signed-out" }

  const user = await db.user.findUnique({ where: { id }, select: { sessionVersion: true } })
  if (!user || user.sessionVersion !== session.user.sessionVersion) return { status: "expired" }
  return { status: "ok", id }
}

/** The signed-in user's id, or null (for route handlers that answer 401). */
export async function currentUserId(): Promise<string | null> {
  const check = await checkSession()
  return check.status === "ok" ? check.id : null
}

/** Returns the signed-in user's id, or redirects to the login page. */
export async function requireUserId(): Promise<string> {
  const check = await checkSession()
  if (check.status === "signed-out") redirect("/login")
  // The cookie must be cleared, otherwise the middleware sends /login back to /dashboard
  if (check.status === "expired") redirect("/api/session-expired")
  return check.id
}
