import { withAuth } from "next-auth/middleware";

export default withAuth(
  function middleware(req) {
    console.log("User authenticated, proceeding to:", req.nextUrl.pathname);
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const pathname = req.nextUrl.pathname;

        const publicRoutes = [
          "/",
          "/auth/signin",
          "/auth/signup",
          "/auth/signout",
          "/api/auth",
        ];

        const isPublicRoute = publicRoutes.some((route) =>
          pathname.startsWith(route)
        );

        if (isPublicRoute) {
          return true;
        }

        return !!token;
      },
    },
    pages: {
      signIn: "/auth/signin",
    },
  }
);

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
