import Link from "next/link";

//https://nextjs.org/docs/pages/building-your-application/routing/linking-and-navigating
function Navigation() {
  return (
    <nav>
      <ul className="flex gap-6 p-4 border-b border-gray-200">
        <li>
          <Link href="/">Home</Link>
        </li>
        <li>
          <Link href="/game">Play</Link>
        </li>
        <li>
          <Link href="/history">History</Link>
        </li>
        <li>
          <Link href="/account">Account</Link>
        </li>
        <li>
          <Link href="/signup">Sign Up</Link>
        </li>
      </ul>
    </nav>
  )
}

export default Navigation;