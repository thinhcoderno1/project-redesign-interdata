import { NextResponse, type NextRequest } from 'next/server'
import { GONE, REDIRECTS } from './legacy-urls'

const GONE_HTML = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Trang không còn tồn tại | InterData</title>
</head>
<body style="font-family:system-ui,sans-serif;max-width:560px;margin:15vh auto;padding:0 20px;line-height:1.6">
<h1>Trang này không còn tồn tại</h1>
<p>Bạn có thể xem <a href="/blog/">các bài viết mới</a> hoặc quay về <a href="/">trang chủ</a>.</p>
</body>
</html>`

/** Trả về phản hồi 301 hoặc 410 cho URL cũ, hoặc null nếu là URL bình thường. */
export function handleLegacyUrl(request: NextRequest): Response | null {
  let path: string
  try {
    path = decodeURIComponent(request.nextUrl.pathname)
  } catch {
    return null
  }
  // Gộp dấu / thừa, luôn có dấu / ở cuối. Giữ nguyên chữ hoa, chữ thường.
  const key = `${path}/`.replace(/\/{2,}/g, '/')

  // Object.hasOwn tránh khớp nhầm với thuộc tính có sẵn của object
  if (Object.hasOwn(REDIRECTS, key)) {
    const target = new URL(REDIRECTS[key], request.url)
    target.search = request.nextUrl.search
    return NextResponse.redirect(target, 301)
  }

  if (GONE.has(key)) {
    return new Response(GONE_HTML, {
      status: 410,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    })
  }

  return null
}
