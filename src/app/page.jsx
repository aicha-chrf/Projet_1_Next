
import { connectToDB } from "@/lib/utils/db/connectToDB"
import Link from "next/link"
import BlogCard from "./components/BlogCard"

//  la on va pas utiliser ces données statiques : on import drctm la methode  getPosts
import { getPosts } from "@/lib/serverMethods/blog/postMethods"




// const posts = [
//   {
//     author: "John doe",
//     title : "5 CSS tricks"

//   },
//   { 
//     author: "Victor Walls",
//     title : "How to code a navbar"

//   },
//   {
//     author: "Bruce Willis",
//     title : "How to setup Typescrit "
//   }
// ]


export default async function Home() {
  await connectToDB()
  const posts = await getPosts ()
  console.log (posts); 
  

  return <div className="u-main-container u-padding-content-container">
    <h1 className="t-main-title "> Stay up to date date with AXORIA</h1>
    <p className=" t-main-subtitle"> Tech news and useful Knowledge  </p> 
    <p className=" mr-4 text-md text-zinc-900"> Latest articles </p> 
  
    <ul className="u-articles-grid">
        {posts.map((post, id) => (
         <BlogCard post ={post}/> 
        ))}
    </ul>
  </div>
}
