import Link from 'next/link';

export default function Navigation() {
  return (
    <nav>
      <ul>
        <li><Link href="/">Dashboard</Link></li>
        <li><Link href="/market">Market</Link></li>
        <li><Link href="/ai-trade">AI Trade</Link></li>
        <li><Link href="/orders">Orders</Link></li>
        <li><Link href="/settings">Settings</Link></li>
        <li><Link href="/admin">Admin</Link></li>
      </ul>
    </nav>
  );
}
