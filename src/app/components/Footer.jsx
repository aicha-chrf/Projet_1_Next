
import Link from "next/link"
function Footer() {
  return (
    <footer className=" text-center bg-white p-4 border-t border-t-zinc-300 ">
        {/* lien pour une nav intern : on utilise Link  */}
        {/* Link : sans rechargement de page en intern */}
        <Link href="#"> Axoria -All right reserved </Link> 
    </footer>
  )
}
export default Footer