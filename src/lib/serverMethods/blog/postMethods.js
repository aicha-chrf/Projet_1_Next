import { connectToDB } from "@/lib/utils/db/connectToDB"
import { Post } from "@/lib/models/post"
import { Tag } from "@/lib/models/tag"
import { notFound } from "next/navigation"
import { User } from "@/lib/models/user"
import { Connection } from "mongoose"



//Recuperation des données 
//pour premier article 
export async function getPost(slug) {
   
        //   tjr on teste la cnx
        await connectToDB() 
        //  populate permet de rajouter ds infos au champs de liaiason 
        // trouver un article avec le slug 
        const post = await Post.findOne({slug}).populate({
            path: "author",
            select: "userName normalizedUserName"

        }).populate ({
            // populate => enrichir nos résultats
            // path : fait reference a notre collection 
            path : "tags", 
            select: "name slug"
        }) 
        
    if (!post) return notFound()
    
    
    return post 

}

// pour +ieurs articles
export async function getPosts() {
   
        await connectToDB()
        const posts = await Post.find({})
        return posts 

} 

// on récupère les posts d 'un UE
export async function getUserPostsFromUserID(userId) {
  await connectToDB()

//   chercher les posts
  const posts = await Post.find({author: userId}).select("title _id slug")

  return posts
}

// methode permet de retrouver le contenue des carts dans categories
export async function getPostsByTag(tagSlug) {

  await connectToDB()
// voir si le tag existe ou pas via le tag slug  
  const tag = await Tag.findOne({slug: tagSlug})
  
  if(!tag) {
    notFound()
  }

  // trouver les posts associes 
  // populate => récuperer les données d un doc de reference  
  // select => filtrage  
  const posts = await Post.find({tags: tag._id})
  .populate({
    path: "author",
    select: "userName"
  })
  .select("title coverImageUrl slug createdAt")
  // trier dans l ordre decroissant 
  .sort({createdAt: -1})

  return posts
}



export async function getPostsByAuthor(normalizedUserName) {

  await connectToDB()

  const author = await User.findOne({normalizedUserName})
  if(!author) {
    notFound()
  }

  const posts = await Post.find({author: author._id})
  .populate({
    path: "author",
    select: "userName normalizedUserName"
  })
  .select("title coverImageUrl slug createdAt")
  .sort({createdAt: -1})


  return {author, posts}
}


// Recuperer les données pour Edit post 

export async function getPostForEdit(id) {
  await connectToDB()

  const post = await Post.findOne({ _id: id})
  .populate({
    path: "author",
    select: "userName normalizedUserName"
  })
  .populate({
    path: "tags",
    select: "name slug"
  })

  if(!post) return notFound()

  return post
}
