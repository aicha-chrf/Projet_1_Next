import { getPostForEdit } from "@/lib/serverMethods/blog/postMethods"

import ClientEditForm from "./(compenents)/ClientEditFrom"
import { Types } from "mongoose"

// les methodes ne peuvent pas s transformer en json 
export default async function page({ params }) {
  const { id } = await params
  
  const post = await getPostForEdit(id)
  const serializablePost = JSON.parse(
    JSON.stringify(post, (key, value) =>
      value instanceof Types.ObjectId ? value.toString() : value
    )
  )

  return <ClientEditForm post={serializablePost} />
}
