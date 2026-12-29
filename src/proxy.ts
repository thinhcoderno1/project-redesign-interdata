import { NextResponse, type NextRequest } from 'next/server'
import { handleLegacyUrl } from './lib/legacy-redirects'

export function proxy(request: NextRequest) {
  const legacy = handleLegacyUrl(request)
  if (legacy) return legacy

  return NextResponse.next()
}

export const config = {
  // Bỏ qua API, file tĩnh và ảnh
  matcher: ['/((?!api/|_next/|.*\\.(?:png|jpg|jpeg|gif|webp|avif|svg|ico|css|js|xml|txt|woff2?)$).*)'],
}
