import Link from 'next/link';

export function Header() {
  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
          </div>
          <span className="font-semibold text-gray-900 text-lg">Canal de Denúncias</span>
        </Link>
        <nav className="flex items-center gap-6">
          <Link href="/denunciar" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
            Submeter Denúncia
          </Link>
          <Link href="/acompanhar" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
            Acompanhar
          </Link>
        </nav>
      </div>
    </header>
  );
}
