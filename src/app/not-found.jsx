import Link from "next/link"

export default function NotFound() {
  return (
    // navbar fixed => alors faut déplacer d 1 padding top  
    <div className="pt-44 text-center">
      <h1 className="text-4xl mb-4">404 - Not Found</h1>
      <p className="mb-2">Could not find requested resource</p>
      <Link href="/" className="underline">Return Home</Link>
    </div>
  )
}