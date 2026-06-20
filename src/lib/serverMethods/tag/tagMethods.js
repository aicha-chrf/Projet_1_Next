// faut importer d abord le modele tag 
import { Tag } from "@/lib/models/tag";
import slugify from "slugify";
// Trouver ou creer un tag
export async function findOrCreateTag(tagName) {
    
const tagSlug = slugify(tagName, {lower: true, strict: true})

let tag = await Tag.findOne({slug: tagSlug})
    // si on le trouve=> retourn tag id 
    // si on le trouve pas => faut le creer 
  if(!tag) {
    tag = await Tag.create({name: tagName, slug: tagSlug})
  }

  return tag._id
}