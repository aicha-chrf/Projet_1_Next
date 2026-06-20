"use server";                                      

import { connectToDB } from "@/lib/utils/db/connectToDB"
import {Post} from "@/lib/models/post"
import { Tag } from "@/lib/models/tag"
import slugify from "slugify"
//  formData : les donnée de notre formulaire 
//  marked transform le text markdown en texte html  
import { marked } from "marked"
import { JSDOM } from "jsdom"

//  purifier le code html
import createDOMPurify from "dompurify" 
import Prism from "prismjs"
import { markedHighlight } from "marked-highlight"
//  ici on veut gérer les trois langage html css js

import "prismjs/components/prism-markup"
import "prismjs/components/prism-css"
import "prismjs/components/prism-javascript"
import AppError from "@/lib/utils/db/errorHandling/customError"
import { sessionInfo } from "@/lib/serverMethods/session/sessionMethods"
// crypto vient directement dans node js :  package.json
import crypto from "crypto"

// sharp = pour manipuler des images
// mais faut l installer d abord : pas comme crypto 
import sharp from "sharp" 
import { revalidatePath } from "next/cache"

//  coté backend => pas d objet window
// methode de netoyage => utilise widow
const window = new JSDOM("").window
const DOMPurify = createDOMPurify(window)


export async function addPost(formData) { 
    //  Extraire les données dans notre formulaire 
const {title, markdownArticle, tags, coverImage } = Object.fromEntries(formData)   

try {
    //  Validation pour title et markdown 
    if (typeof title !== "string" || title.trim().length <3) {
        throw new AppError ("Invalid data")

    }

    if (typeof markdownArticle!== "string" || markdownArticle.trim().length === 0){
        throw new AppError ("Invalid data")
    }

    //  on attend une cnx 
    await connectToDB ()

    // sessionInfo => methode qui nous retourn la présence de l'UE ou pas 
  
    const session = await sessionInfo()
    if (!session.success) {
        throw new AppError ("authentification required ")
    }

    // Gestion de upload d'image
        if (!coverImage || !(coverImage instanceof File)) {
      throw new AppError("Invalid data")
      // AppError :  err personnalise
    }

    const validImageTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"]

    if (!validImageTypes.includes(coverImage.type)) {
      throw new AppError("Invalid Data")
    }
    // charger l image dabord=> pour pouvoir lire la H et lalargeur de l image 
    const imageBuffer = Buffer.from(await coverImage.arrayBuffer())

    const { width, height } = await sharp(imageBuffer).metadata()

    if (width > 1280 || height > 720) {
      throw new AppError("Invalid Data")
    }

    // jusqu a la : l image est presente & h et L verifiés 


    // créer un nom unique d image 
    // crypto = dependance qui apporte des Api dispo sur node 
    //  crypto = fait des operations cryptographique 
    
    const uniqueFileName = `${crypto.randomUUID()}_${coverImage.name.trim()}`

    // creer une @ qui mous permet de stocker l image dans le storage 

    // chercher dans env 
    const uploadUrl = `${process.env.BUNNY_STORAGE_HOST}/${process.env.BUNNY_STORAGE_ZONE}/${uniqueFileName}`

    const publicImageUrl = `https://axoriaBlogPullZone.b-cdn.net/${uniqueFileName}`

    const response = await fetch(uploadUrl, {
    //   mettre l image en ligne 
      method: "PUT",

      headers: {
    //    passer la clé 
        "AccessKey": process.env.BUNNY_STORAGE_API_KEY,
        // mode de mise en ligne de l image 
        "Content-type": "application/octet-stream"
      },
      body: imageBuffer
    })
    // Reponse d une requete http
    if (!response.ok) {
      throw new AppError(`Error while uploading the image : ${response.statusText}`)
    }

    // GESTION DES TAGS
    
    if (typeof tags !=="string" ) {
        throw new AppError("Invalid data ")
    }
    const tagNamesArray = JSON.parse(tags)
    
    if (!Array.isArray(tagNamesArray)){
        throw new AppError("Tags must be a valid array")

    }

    //  creer un tab avec des object id a l'interieur
     const tagIds = await Promise.all(tagNamesArray.map(async (tagName) => {
        //  faut normaliser noms tags : ce qu on fait en front , on doit le refaire en back 
    const normalizedTagName = tagName.trim().toLowerCase()
        //  chercher si le tag existe deja ou non
    let tag = await Tag.findOne ({ name: normalizedTagName})
        //  creation d un tag s il n existe pas 
        if (!tag) {
            tag = await Tag.create ({name : normalizedTagName, slug: slugify (normalizedTagName, {strict : true}) })
        }
        return tag._id
        }))



    // Gestion de markdown 
    marked.use(
        markedHighlight({
            highlight : (code, language) => {
                const validLanguage = Prism.languages[language] ? language : 'plaintext' 
            return Prism.highlight(code, Prism.languages[validLanguage], validLanguage)
            
            }
        })
    )
    
    
    let markdownHTMLResult = marked(markdownArticle)
    console.log( markdownHTMLResult, "markdawnHTMLResult")
    
    markdownHTMLResult = DOMPurify.sanitize(markdownHTMLResult)
    
    
    //  utiliser le modèle  post pour creer instances d docs avec un titre et le contenue de l article  

    const newPost = new Post ({
        title,
        markdownArticle,
        markdownHTMLResult,
        tags : tagIds,
        coverImageUrl: publicImageUrl.trim(),
        author: session.userId
        // lier les posts avec les auteurs 
        // session => au debut de code ;; c est la personne est connecté ou pas 
    })
     
    //  save ce post dans BDD
    //  slug : text unique (represente un titre generlm) => permet de trouver une ressource (ce qu on voit a la fin d 1 URL)
    const savedPost = await newPost.save () 
        console.log("post sauvegardé avec succès ")
    
    
    return { success: true, slug: savedPost.slug}
}
catch (error){
   console.error("Error while creating the poste :", error)
  
   if (error instanceof AppError){
    throw error 
   }

   throw new Error ("An error occured while creating the post")
}
}

// edit article
export async function editPost(formData) {

  const {postToEditStringified, title, markdownArticle, coverImage, tags} = Object.fromEntries(formData)

  const postToEdit = JSON.parse(postToEditStringified)
 
  try {

    await connectToDB()

    const session = await sessionInfo()
    if(!session.success) {
      throw new Error()
    }

    const updatedData = {}

    if(typeof title !== "string") throw new Error()
    if(title.trim() !== postToEdit.title) {
      updatedData.title = title 
      updatedData.slug = await generateUniqueSlug(title)
    }
 
    // gerer le markdown 
    if(typeof markdownArticle !== "string") throw new Error()
    if(markdownArticle.trim() !== postToEdit.markdownArticle){
      updatedData.markdownHTMLResult = DOMPurify.sanitize(marked(markdownArticle))
      updatedData.markdownArticle = markdownArticle
    }

    // l'image
    if(typeof coverImage !== "object") throw new Error()

    if(coverImage.size > 0) {
      const validImageTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"]

      if (!validImageTypes.includes(coverImage.type)) {
        throw new Error()
      }

      const imageBuffer = Buffer.from(await coverImage.arrayBuffer())
      const {width, height} = await sharp(imageBuffer).metadata()
      if(width > 1280 || height > 720){
        throw new Error()
      }

      // Delete image
      const toDeleteImageFileName = postToEdit.coverImageUrl.split("/").pop()
      const deleteUrl = `${process.env.BUNNY_STORAGE_HOST}/${process.env.BUNNY_STORAGE_ZONE}/${toDeleteImageFileName}`

      const imageDeletionResponse = await fetch(deleteUrl, {
        method: "DELETE",
        headers: {"AccessKey": process.env.BUNNY_STORAGE_API_KEY}
      })

      if(!imageDeletionResponse.ok) {
        throw new AppError(`Error while deleting the image ${imageDeletionResponse.statusText}`)
      }

      // Upload new image
      const imageToUploadFileName = `${crypto.randomUUID()}_${coverImage.name}`
      const imageToUploadUrl = `${process.env.BUNNY_STORAGE_HOST}/${process.env.BUNNY_STORAGE_ZONE}/${imageToUploadFileName}`
      const imageToUploadPublicUrl = `https://pull-zone-axoriablog.b-cdn.net/${imageToUploadUrl}`


      const imageToUploadResponse = await fetch(imageToUploadUrl, {
        method: "PUT",
        headers: {
          "AccessKey": process.env.BUNNY_STORAGE_API_KEY,
          "Content-Type": "application/octet-stream"
        },
        body: imageBuffer
      })

      if(!imageToUploadResponse) {
        throw new Error(`Error while uploading the new image : ${imageToUploadResponse.statusText}`)
      }

      updatedData.coverImageUrl = imageToUploadPublicUrl
    }

    // Tags management
    if(typeof tags !== "string") throw new Error()

    const tagNamesArray = JSON.parse(tags)
    if(!Array.isArray(tagNamesArray)) throw new Error()
    
    if(!areTagsSimilar(tagNamesArray, postToEdit.tags)) {
      const tagIds = await Promise.all(tagNamesArray.map(tag => findOrCreateTag(tag)))
      updatedData.tags = tagIds
    }
    
    if(Object.keys(updatedData).length === 0) throw new Error()

    const updatedPost = await Post.findByIdAndUpdate(postToEdit._id, updatedData, {new: true})


    revalidatePath(`/article/${postToEdit.slug}`)

    return {success: true, slug: updatedPost.slug}

  } catch (error) {

    if (error instanceof AppError) {
      throw error
    }
    console.error(error)
    throw new Error("An error occured while creating the post")
  }

}







// Suppression d un article 

export async function deletePost(id) {
  try {
    await connectToDB()

    const user = await sessionInfo()
    // vérifier si l'UE est connecté ou pas 
    if (!user) {
      throw new AppError("Authentication required")
    }
    
    //  UE a l autorisation => donc faut trouver le poste 
    // methode mongoose 
    const post = await Post.findById(id)
    if (!post) {
      throw new AppError("Post not found")
    }

    // post trouvé => le supprimer 
    await Post.findByIdAndDelete(id)

    // les images  ne sont pas stockés dans la BDD mongo
    //  Alors faut les supprimer dans Bunny CDN 

    if (post.coverImageUrl) {
      
    //   trouver le fileName 
      const fileName = post.coverImageUrl.split("/").pop()
    //   creer l @ de suppression 
      const deleteUrl = `${process.env.BUNNY_STORAGE_HOST}/${process.env.BUNNY_STORAGE_ZONE}/${fileName}`
    // envoyer @ de suppression avec la bonne methode et les accees 
      const response = await fetch(deleteUrl, {
        method: "DELETE",
        headers: { "AccessKey": process.env.BUNNY_STORAGE_API_KEY }
      })

      if (!response.ok) {
        throw new AppError(`Failed to delete image: ${response.statusText}`)
      }
    }
    
// envoyer la revalidation 
revalidatePath(`/article/${post.slug}`)

  } catch (error) {

    if (error instanceof AppError) {
      throw error
    }
    console.error(error)
    throw new Error("An error occured while creating the post")
  }
}



