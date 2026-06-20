//methode qui permet de savoir si un UE est connecté ou pas 



// lire les cookies coté backend
import { cookies } from "next/headers";
// verifirer si le modele session et user existe 
import { Session } from "@/lib/models/session";
import { User } from "@/lib/models/user";
import { connectToDB } from "@/lib/utils/db/connectToDB";


export async function sessionInfo(){

//   lire les cookies 
  const cookieStore = await cookies()
// verifier si on a un cookie session id 
  const sessionId = cookieStore.get("sessionId")?.value
  
  if(!sessionId) {
    //  rederiger 
    return {success: false}
  }
  
  await connectToDB()

//   verifier si la session existe encore 
  const session = await Session.findById(sessionId)
  
  if(!session || session.expiresAt < new Date()) {
    return {success: false}
  }
   //verifier si user existe dans la BDD 
  const user = await User.findById(session.userId) 

  if(!user) {
    return {success: false}
  }
// retourner success true avec id de UE 
  return {success: true, userId: user._id.toString()}
}