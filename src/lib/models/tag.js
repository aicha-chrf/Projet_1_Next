//  Apres la creation de nos tag niv front => faut les rajouter sur notre BDD
//  pour rajouter ces tags : on cree un modele

import mongoose from "mongoose"
//  mongoose permet de creer le schema souhaité 
const tagSchema = new mongoose.Schema({
    // Definir la structure de doc 
    name:{
        type: String,
        required : true,  
        trim : true, 
        unique : true,
        lowercase: true
    },

    slug: {
        type: String,
        unique: true
    }
})


export const Tag = mongoose.models?.Tag || mongoose.model("Tag", tagSchema)


