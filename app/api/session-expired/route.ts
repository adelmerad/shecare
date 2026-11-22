import { signOut } from "@/auth"

// Reached when a session is no longer valid (password changed or account deleted
// on another device): clear the cookie, then go to the login page.
export async function GET() {
  await signOut({ redirectTo: "/login" })
}
