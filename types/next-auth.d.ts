import type { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: { id: string; sessionVersion: number } & DefaultSession["user"]
  }

  interface User {
    sessionVersion?: number
  }
}
