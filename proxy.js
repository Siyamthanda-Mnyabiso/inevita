import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

// Optimistic check only: keeps the admin session fresh and sends signed-out
// visitors to the login page. Real authorization happens in requireAdmin()
// and in the database policies.
export async function proxy(request) {
  // Without the Supabase variables the panel cannot work. Say so plainly
  // instead of crashing with a bare 500.
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return new NextResponse(
      "The admin panel is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, then redeploy.",
      { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex, nofollow" } },
    );
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(list) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const onLogin = pathname === "/executive/login";
  const onSetup = pathname === "/executive/setup";

  if (!user && !onLogin && !onSetup) {
    const url = request.nextUrl.clone();
    url.pathname = "/executive/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  if (user && onLogin && !request.nextUrl.searchParams.has("error")) {
    const url = request.nextUrl.clone();
    url.pathname = "/executive";
    url.search = "";
    return NextResponse.redirect(url);
  }

  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: ["/executive/:path*"],
};
