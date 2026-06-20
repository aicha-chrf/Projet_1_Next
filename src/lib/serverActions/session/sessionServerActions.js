"use server"
import { User } from "@/lib/models/user"
import { connectToDB } from "@/lib/utils/db/connectToDB"
import slugify from "slugify"
import bcrypt from "bcryptjs"
import { Session } from "@/lib/models/session"
// ensemble de methodes utilitaire , qui va mettre en place des cookies
import { cookies } from "next/headers"
import AppError from "@/lib/utils/db/errorHandling/customError"


export async function register(formData) {

    const {userName, email, password, passwordRepeat} = 
    Object.fromEntries(formData)

    
    try {
      if (typeof userName !== "string" || userName.trim().length < 3) {
          throw new AppError ("Username must be at least 3 characters long ")
  
      }
  
      if (typeof password !== "string" || password.trim().length < 6 ) {
          throw new AppError ("password must be at least 6 characters long")}
  
      if (password !== passwordRepeat) {
          throw new AppError ("passwords do not match ")
      }

       
       const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      
       if(typeof email !== "string" || !emailRegex.test(email.trim())) {
      throw new AppError("Invalid email format")
    }

       
       await connectToDB ()
    const user = await User.findOne({ 
      $or: [{userName}, {email}]
     })

    
    if (user) {
      throw new AppError(user.userName === userName ? "Username already exists" : "Email already exists")
    }

       
     const normalizedUserName = slugify(userName, { lower: true, strict: true })

        //  Crypt le MP => bib instalé bcrypt 
        //  crypt sera effectué meme a la bdd 
     

    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    const newUser = new User({
      userName,
      normalizedUserName,
      email,
      password: hashedPassword
    })

    await newUser.save()


    return { success: true }
  }
    catch(error) {

    if(error instanceof AppError) {
      throw error
    }

    throw new Error(error.message || "An error occured while signing up the user")
  }
    }

    // la methode login 
    export async function login (formData) {
      //  Extraire les données qu on veut dans formData ( pour l auth : on a besoin password et username )
      // const userName = formData.get("userName")
      // const password = formData.get("password")
      //   y 2 methodes
      const {userName, password} = Object.fromEntries(formData)
    
  //gerer la connexion 
    try {
      
      await connectToDB()

      // Authentification user
      const  user = await User.findOne ({userName : userName }) 
       // UE => pas trouvé 
      if (!user) {
        throw new Error ("Invalid credentials")

      }

        // bcrypt => compare les password  
      const isPasswordVlaid = await bcrypt.compare(password, user.password)
      if (!isPasswordVlaid) {
        throw new Error ("invalid credentials")
      }

      // creer une session et envoyer une requete cokkie 
      let session
      const existingSession = await Session.findOne({
        userId : user._id, 
        expiresAt : { $gt : new Date()}
        
      })

      // gerer quelqu'1 connecté
      if (existingSession) {
        session = existingSession

        // manipulation des dates en ms en js
        existingSession.expiresAt = new Date (Date.now () + 7* 24* 60 *60 * 1000)
        await existingSession.save()
     
      }
      else {
        session = new Session ({
        userId : user._id,
        expiresAt:  new Date (Date.now () + 7* 24* 60 *60 * 1000)

        })
        await session.save()

    
    }
    // Mise en place de cookie => apres sa cereation => mettre quelque config pour la sécurité  
    const cookieStore = await cookies ()

    cookieStore.set("sessionId", session._id.toString (), {
    httpOnly: true,
    secure : process.env.NODE_ENV ==="production",
    path: "/", 
    maxAge: 7* 24 * 60 * 60, // en min 
    sameSite : "Lax" // CSRF 


 })

 return {success: true}


  }


    catch (error){
      console.error("Error while log in ", error)

      throw new Error (error.message)
    }


 }

 export async function logOut(formData){
  
  
  const cookieStore = await cookies ()
  const sessionId = cookieStore.get("sessionId")?.value

  try {
    await Session.findByIdAndDelete(sessionId)
    
    cookieStore.set("sessionId", "", {
      httpOnly : true,
      secure : process.env.NODE_ENV === "production", 
      path : "/",
      maxAge : 0, //supprime immédiatement le cookie
      sameSite : "strict"

    })
    
    return {success : true}

  }
  catch (error){
    console.log(error)

  }
 }

//  export async function isPrivatePage (pathname){
//   const privateSegment = ["/dashboard", "/settings/profile"]

//   return privateSegment.some(segment => pathname === segment) || pathname.startsWith(segment + "/")
  
//  }

 export async function isPrivatePage(pathname) {
  const privateSegment = ["/dashboard", "/settings/profile"]

  return privateSegment.some(segment => 
    pathname === segment || pathname.startsWith(segment + "/")
  )
}