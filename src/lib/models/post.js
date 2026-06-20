//  définir le schéma et le modèle 
//  schéma :  la structure de notre modèle post
//  modele : va etre creer a partir du schéma => permet d utiliser les methodes associées au modele post 
//  slugufy (bib), faut l intaller d abord ( on l observe dans package json)

import mongoose from "mongoose";
import { stringify } from "postcss";
// on va creer un slug => faut importer slugify
import slugify from "slugify";


//  creer le schema avec mongoose
const postSchema = new mongoose.Schema({
    title : {
        type: String, 
        required : true 
    },
    markdownArticle : {
        type: String, 
        required : true 
        

    },

    markdownHTMLResult: {
       type : String,
       required: true
    },

    slug: {
        type : String,
        unique : true 
    },
    
    author: {
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User",
        required: true
    },

    coverImageUrl: {
        type: String,
        required : true
    },

    tags: [{
        type: mongoose.Schema.Types.ObjectId,
        ref : "Tag"
    }]


} , 
//  date de la mise en ligne de doc 
{ timestamps : true})


//  creer un middlewar 
postSchema.pre("save", async function(next)  {
    if (!this.slug) {

        let slugCandidate = slugify (this.title, {lower: true, strict: true}) 

        let slugExists = await mongoose.models.Post.findOne({ slug : slugCandidate})

        let counter = 1 
        while (slugExists) {
            slugCandidate = `${slugCandidate}-${counter}`
            slugExists = await mongoose.models.Post.findOne({ slug : slugCandidate})
            counter++
        }
        this.slug = slugCandidate
        console.log("Final slug", slugCandidate)
    }
    next ()
})
//  creer le modele
export const Post  = mongoose.models?.Post || mongoose.model("Post" , postSchema)