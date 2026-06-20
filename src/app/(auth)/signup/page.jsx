"use client"
import { useRef } from "react"
import { register } from "@/lib/serverActions/session/sessionServerActions";
import { useRouter } from "next/navigation";

export default function page() {
  const serverInfoRef = useRef()
  const submitButtonRef = useRef()

  const router = useRouter()

  async function handleSubmit(e) {
    e.preventDefault()
    
    serverInfoRef.current.classList.add("hidden")
    serverInfoRef.current.textContent = ""
    submitButtonRef.current.textContent = "Saving User..."
    submitButtonRef.current.disabled = true

    try {
      const result = await register(new FormData(e.target))

      if(result.success) {
        submitButtonRef.current.textContent = "User created ✅"

        let countdown = 3
        serverInfoRef.current.classList.remove("hidden")
        serverInfoRef.current.textContent = `Redirecting in ${countdown}...`

        const interval = setInterval(() => {
          countdown -= 1
          serverInfoRef.current.textContent = `Redirecting in ${countdown}...`

          if(countdown === 0) {
            clearInterval(interval)
            router.push(`/signin`)
          }
        }, 1000)
      }
    }
    catch(error) {
      submitButtonRef.current.textContent = "Submit"
      serverInfoRef.current.classList.remove("hidden")
      serverInfoRef.current.textContent = `${error.message}`
      submitButtonRef.current.disabled = false
    }
    
  }

  return (
  
        <form 
        onSubmit={handleSubmit}
         className="max-w-md mx-auto mt-36 ">
        <label 
        htmlFor="userName"
        className="f-label"> Name or pseudo </label> 
        <input 
        type="text"
        name= "userName"
        className=" w-full sahdow border rounded p-3 mb-7 text-gray-700  focus:outline-slate-400 leading-tight "
        id="userName"
        placeholder="name or pseudo"
        required
        /> 
 
        <label 
        htmlFor="email"
        className="f-label">E-mail </label> 
        <input 
        type="email"
        name= "email"
        className=" w-full sahdow border rounded p-3 mb-7 text-gray-700  focus:outline-slate-400 leading-tight "
        id="email"
        placeholder="Email"
        /> 

        <label 
        htmlFor="password"
        className="f-label">Password </label> 
        <input 
        type="password"
        name= "password"
        className=" w-full sahdow border rounded p-3 mb-7 text-gray-700  focus:outline-slate-400 leading-tight "
        id="password"
        placeholder="your password"
        /> 

        <label 
        htmlFor="passwordRepeat"
        className="f-label">  Confirm your Password </label> 
        <input 
        type="password"
        name= "passwordRepeat"
        className=" w-full sahdow border rounded p-3 mb-7 text-gray-700  focus:outline-slate-400 leading-tight "
        id="passwordRepeat"
        placeholder="confirm your password"
        /> 
        
        <button
        ref = {submitButtonRef}
        className="bg-indigo-500 hover:bg-indigo-700 text-white font-bold p-4 rounded w-full mb-10 mt-14" > Submit </button>
        <p 
        className=" hidden text-center mb-10   "
        ref={serverInfoRef}> Les potentielles  erreur </p>
        <a 
        className= "mb-5 underline text-blue-600 text-center block"
        href ="./signin"> Already have an account ? log in </a>
        
        </form> 

        )}
    
    