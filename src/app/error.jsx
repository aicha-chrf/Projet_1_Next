"use client"
import Link from "next/link"
export default function error() {
  return (
    <div className="pt-44 text-center">
      <h1 className="text-4xl mb-4">A server error has occured</h1>
      {/* la on peut retouner +ieurs choses : page de contacte / formulaire ... */}
      <Link href="/" className="underline">Return home</Link>
    </div>
  )
}