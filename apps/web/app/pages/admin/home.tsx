import { user_cookie_token } from "../../cookies.server";
import type { Route } from "./+types/home";
import { useLoaderData} from "react-router"



type LoaderData = {

   total_events: number,
      pending_events: number,
      completed_events: number,
      total_users: number
  error?: string;
};

const adminActions = [
  {
    title: "Manage Events",
    description: "View and track events across the platform.",
    href: "/events",
  },
  {
    title: "Manage Users",
    description: "View accounts and manage user access.",
    href: "/admin/users",
  },
  {
    title: "Manage Beverages",
    description: "Maintain the beverage catalogue.",
    href: "/admin/beverages",
  },
];
export async function loader({ request }: Route.LoaderArgs) {
  const cookieHeader = request.headers.get("Cookie");
  const cookie = (await user_cookie_token.parse(cookieHeader)) || {};

  if (!cookie.token) {
    throw new Response("Unauthorized", { status: 401 });
  }
  const response = await fetch(
    `${import.meta.env.VITE_BACKEND_URL}/user/stat`,
    {
      headers: {
        Authorization: `Bearer ${cookie.token}`,
      },
    },
  );

  if (response.status === 401 || response.status === 403) {
    throw new Response("You are not authorized to view stats.", {
      status: response.status,
    });
  }

  if (!response.ok) {
    throw new Response("Failed to load stats.", {
      status: response.status,
    });
  }

  const result = await response.json();

  if(!result.status) {
    //Throw some Error
  }

  return {
     total_events: result.data?.stat.total_events,
      pending_events: result.data?.stat.pending_events,
      completed_events: result.data?.stat.completed_events,
      total_users: result.data?.stat.total_users
  };
}

export default function AdminHomePage() {
  const l = useLoaderData<typeof loader>() as LoaderData;
const adminStats = [
  { label: "Total Events", value: l.total_events },
  { label: "Pending Events", value: l.pending_events },
  { label: "Completed Events", value: l.completed_events },
  { label: "Total Users", value: l.total_users },
]; 
  return (
    <main className="space-y-12">
      <header className="border-b-2 py-6">
        <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Overview of events, users and platform management.
        </p>
      </header>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Overall Stat</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {adminStats.map((stat) => (
            <article key={stat.label} className="card space-y-2">
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="text-3xl font-semibold">{stat.value}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Quick Links</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {adminActions.map((item) => (
            <a
              key={item.title}
              href={item.href}
              className="card block space-y-2 transition hover:shadow-md"
            >
              <h3 className="font-semibold">{item.title}</h3>
              <p className="text-sm text-gray-500">{item.description}</p>
              <span className="text-sm font-medium">Open management →</span>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
