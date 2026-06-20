import { redirect } from "next/navigation"
import { sessionInfo } from "@/lib/serverMethods/session/sessionMethods"

// faut mettre children en para => pour retourner le reste de la page
export default async function layout({ children }) {
  const session = await sessionInfo()

  if (!session.success) {
    // redirection 
    redirect("/signin")
  }

  return <>{children}</>
}