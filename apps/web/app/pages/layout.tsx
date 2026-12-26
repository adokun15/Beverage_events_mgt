import { Outlet, useLoaderData, useLocation } from "react-router";
import { AuthUserContext } from "../context";
import { OptionalAuthMiddleware } from "../middleware/auth";
import type { Route } from "../+types/root";
import NavigationBar from "../components/Navbar";
//import {{ OptionalAuthMiddleware } from "../middleware/auth.server";
//import NavigationBar from "../components/NavigationBar";

// eslint-disable-next-line react-refresh/only-export-components
export const middleware = [OptionalAuthMiddleware];

// eslint-disable-next-line react-refresh/only-export-components
export async function loader({ context }: Route.LoaderArgs) {
  return {
    user: context.get(AuthUserContext),
  };
}

export default function AppLayout() {
  const { user } = useLoaderData<typeof loader>();
  const  { pathname }= useLocation();

  return (
    <main className="space-y-8">
      { (pathname !== "/" && pathname  !== "/login" &&  pathname  !== "/register" &&  pathname  !== "/forgot_password")  && <NavigationBar user={user} />}
      <main className="relative">
        <Outlet />
      </main>
    </main>
  );
}
