//  on utilise un ecouteur d evenement => utiliser use client (obligtr)

"use client"
import { addPost } from "@/lib/serverActions/blog/postServerActions";
import { useState, useRef } from "react";

//hook => retoune des methodes pratique => utile pour naviguer 
import { useRouter } from "next/navigation";

export default function page() {
  const [tags, setTag] = useState([])

  const router = useRouter(null)
  
  const tagInputRef = useRef (null)
  const submitButtonRef = useRef (null)
  const serverValidationText = useRef(null)
  const imgUploadValidationText = useRef ()

  // e.preventDefault() bloque le rechargement de la page qui se produit normalement quand tu envoies un formulaire
  async function handleSubmit(e) {
    e.preventDefault()
  
  //  ici on utilise FormData => gérer les images + facilement
 
  const formData = new FormData(e.target)
  formData.set("tags", JSON.stringify(tags))
  console.log(formData);
  for (const [key,value] of formData.entries()){
    console.log(key,value);
  }
  
  serverValidationText.current.textContent = ""
  submitButtonRef.current.textContent = "saving post ..."
  submitButtonRef.current.disabled = true
  
  try {
    const result = await addPost (formData) 

    if (result.success) {
      submitButtonRef.current.textContent = "Post Saved ✅"
    
      let countdown = 3 
      serverValidationText.current.textContent = `Redirecting in ${countdown}...` 
      const interval = setInterval (() => {
        countdown -= 1 
        serverValidationText.current.textContent = `Redirecting in ${countdown}...` 
        if (countdown === 0 ) {
          clearInterval(interval) 
          router.push(`/article/${result.slug}`)
        
        
        }
      }, 1000)
    }
  }
  catch (error){
  serverValidationText.current.textContent = "submit"
  submitButtonRef.current.textContent = `$ {error.message}`
  submitButtonRef.current.disable = false

  }

  }

  function handleAddTag (e) { 
    e.preventDefault() 

    const newTag = tagInputRef.current.value.trim().toLowerCase() 
    
    if (newTag !== "" && !tags.includes(newTag) && tags.length <= 4 ) {
    setTag([...tags, newTag])
    tagInputRef.current.value = ""
  }
 
  }


  function handleRemoveTag (tagToRemove) {
    setTag( tags.filter(tag => tag !== tagToRemove))

  }
  function handleEnterOnTagInput (e) {
    if (e.key === "Enter") {
       e.preventDefault()
       handleAddTag(e)
    }
  }


   function handleFileChange(e) {
    const file = e.target.files[0]
    const validImageTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"]

    if (!validImageTypes.includes(file.type)) {
      imgUploadValidationText.current.textContent =
        "Please upload a valid image (JPEG, PNG or WebP)."
      e.target.value = ""
      return
    } else {
      imgUploadValidationText.current.textContent = ""
    }

// verifier si l image  fait bien 1280*720 OU inferieur 
// objet imahe & constructure d image 
      const img = new Image()
    img.addEventListener("load", checkImgSizeOnLoad)

    function checkImgSizeOnLoad() {
//  tester l image chargé 
      if (img.width > 1280 || img.height > 720) {
        imgUploadValidationText.current.textContent =
          "Image exceeds 1280x720 dimensions."
        e.target.value = ""
        URL.revokeObjectURL(img.src)
        return
      } else {
        imgUploadValidationText.current.textContent = ""
        URL.revokeObjectURL(img.src)
      }
    }


    // c est ça qui provoque le chargement de l image 
    img.src = URL.createObjectURL(file)
  }





  
//  formData pour regrouper les valeur de notre formulaire afin de les envoyer 

  
  return (
  <main className=" u-main-container bg-white p-7 mb-44 mt-32 "> 
   <h1 className="text-4xl mb-4 "> Write an article 📄</h1>
    <form onSubmit={handleSubmit}
    className="pb-6 ">
      {/* Titre */}
      <label htmlFor ="title"
      className="f-label"> Tiltle</label> 
      <input 
      type="text"
      name="title"
      className="sahdow border rounded w-full p-3 mb-7 text-gray-700 focus:outline-slate-400"
      id="title"
      placeholder="'Title"
      required/> 


      <label htmlFor="coverImage" className="f-label">
          Cover image (1280x720 for best quality, or less)
        </label>
        <input
          name="coverImage"
          className="shadow cursor-pointer border rounded w-full p-3 text-gray-700 mb-2 focus:outline-none focus:shadow-outline"
          // ajouter des fichier 
          type="file"
          id="coverImage"
          required
          placeholder="Article's cover image"
          onChange={handleFileChange}
        />
        <p ref={imgUploadValidationText} className="text-red-700 mb-7"></p>

      {/*  Tag */}
      <div className="mb-10"> 
        <label className="f-label" htmlFor="tag"> Add a Tag (Optional, max 5) </label>
             <div className="flex">
                <input 
                type = "text"
                className="shadow border rounded p-3 text-gray-700 focus:outline-slate-400"
                id="tag"
                placeholder =" Add a Tag" 
                ref= {tagInputRef}
                onKeyDown={handleEnterOnTagInput}/> 
             
             <button
             className="bg-indigo-500 hover:bg-indigo-700 text-white font-bold p-4 rounded mx-4 "
             onClick={handleAddTag}
             type="button">
            {/*  dans ce button faut ajouter le type psq on est dans un form , sinn lorsq on clique dessus => submit le form ( ce qu on veut pas )>  */}
             Add </button>
             

             <div className=" flex items-center grow whitespace-nowrap overflow-y-auto shadow border rounded px-3   "> 
              {/*  ici flex : pour que les tad soient l un apes l autre , dans la meme ligne  */}
              {/* grow => pour prendre l espace restant  
              whitespace .. pour que le text ne passe pas  a la ligne */}
            
              {tags.map(tag => (
                <span 
                key={tag}
                className="inline-blok whitespace-nowrap bg-gray-200 text-gray-700 rounded-full px-3 py-1 text-sm font-semibold mr-2"> {tag} 
                <button 
                type = "button"
                onClick={ () => handleRemoveTag (tag)}
                className="text-red-500 ml-2 "> &times;</button>
                </span>
              ) )}
             </div>
             </div>
      </div>

      <label htmlFor="markdownArticle"
             className="f-label"> Write your article using markdown - do not reapeat the already given title </label>
      <a target = "_blank"
         href="https://www.markdownguide.org/"
         className="block mb-4 text-blue-600"> How to use mackdown syntaxt?  </a>
      {/*  target = pour ouvrir le lien dans une nouvelle fenetre    */}
      {/*  block pour prendre toute la largeur ( comme dispaly:block) */}
      
      {/* Creer text area */}
      <textarea
      name="markdownArticle"
      id="markdownArticle"
      required
      // requierd :nv contenue pour chaque article
      className="min-h-44 text-xl shadow appearence-none border rounded w-full p-8 text-gray-700 mb-4 focus:outline-slate-400"> 
      {/* focus : quand l'UE clique dans le champ ou utilise Tab pour naviguer */}
      </textarea>

      
      <button
        ref = {submitButtonRef} 
        className="min-w-44 bg-indigo-500 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded border-none mb-4"> Submit
      </button> 
      <p
      ref={serverValidationText}> </p>
    </form>
    
  </main>
  )
}