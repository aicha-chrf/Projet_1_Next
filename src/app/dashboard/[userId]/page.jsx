// cette page = un composant serveur => il a besoin de fonctionnalités front et react => donc on crée un composant client ( dossier component)
//  si ces fonctionnalités vont etre utilise dans tout le code => on met les fonctionnalités dans components global 
import Link from "next/link"
import { getUserPostsFromUserID } from "@/lib/serverMethods/blog/postMethods"
import DeletePostButton from "./compenents/DeletePostButton"

// quand on est sur un e page dynamique => on peut s extraire les params 
export default async function page({ params }) {
  const { userId } = await params


  const posts = await getUserPostsFromUserID(userId)


  return (
    <main className="u-main-container u-padding-content-container">
      <h1 className="text-3xl mb-5">Dashboard - Your articles</h1>

      <ul>
        {posts.length > 0 ? (
          posts.map(post => (
            <li 
            key={post._id}
            className="flex items-center mb-2 bg-slate-50 py-2 pl-4"
            >
              <Link 
              href={`/article/${post.slug}`}
              className="mr-auto underline underline-offset-2 text-lg text-violet-600"
              >
                {post.title}
              </Link>
              <Link 
              href={`/dashboard/edit/${post._id}`}
              className="bg-indigo-500  hover:bg-indigo-700 min-w-20 text-center text-white font-bold py-2 px-4 rounded mr-2"
              >Edit</Link>
              <DeletePostButton id={post._id.toString()} />
            </li>
          ))
        ) : (
          <li>You haven't created any articles yet.</li>
        )}

      </ul>
    </main>
  )
}
