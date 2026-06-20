import { connectToDB } from "@/lib/utils/db/connectToDB";
import { Tag } from "@/lib/models/tag";


export async function getTags(){

  await connectToDB()

    //Agrégation 
    // aggregate => retourn just un tab avec des objets qui correspond aux diff tags qu on a dasn notre collection
    // on peut appliquer des filtres, faire une jointure .. 
    // on veut compter le nombr de posts
  const tags = await Tag.aggregate([
    // 
    {
      $lookup: {
        from: "posts",
        foreignField: "tags",
        localField: "_id",
        as: "postsWithTag"
      }

    //   compter 
    },
    {
      $addFields: {
       postCount: {$size: "$postsWithTag"}
      }
    },
    {
        // filtre : > 0 
      $match: {postCount: {$gt: 0}}
    },
    // trier dans l ordre decroissant 
    {
      $sort: {postCount: -1}
    },
    // supprimer 
    {
      $project: {postsWithTag: 0}
    }
  ])

  return tags
}