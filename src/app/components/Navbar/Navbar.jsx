//  pas  user client => donc on est coté serveur 

import Link from "next/link"
import { sessionInfo } from "@/lib/serverMethods/session/sessionMethods"
import NavbarDropdown from "./NavbarDropdown"



export default async function Navbar() {

  const session = await sessionInfo()
   
  return (
    //  faut mettre w-full : pasq :   fixed en css =>  prend la largeur d contenue seulement
    <nav className="fixed w-full bg-slate-50 p-4 border-b border-b-zinc-300">
        <div className="u-main-container flex py-4 "> 
            <Link href="/" className="mr-2 text-zinc-900 "> AXORIA </Link>
            {/* m auto => pasq on est dans un envirenement flex  */}
            <Link href ="/categories" className="mx-2 text-zinc-900 mr-auto"> Categories </Link>
            

            {/* afficher add an article si on est connecté sinon sign up et in  */}
            {session.success ? (

              //  si on est connecté => on montre add article 
            <> 
            <Link href="/dashboard/create" className="mr-4 text-zinc-900"> Add an article 
            </Link> 
           
            <NavbarDropdown userId={session.userId}/> 
            </>
              
            ) : (
              // return +ieurs element => oblgt de les entourer => on utilise les fragement 
              <>
            <Link href="/signin" className="mx-2 text-zinc-900"> Sign in  </Link> 
            <Link href="/signup" className="mx-2 text-zinc-900"> Sign up </Link> 
             </>

            )}
    </div>
    </nav>
  )
}