
import { user_cookie_token } from "../../cookies.server";
import { data, Link } from "react-router";
import type { Route } from "./+types/all_events";
import EventOrderListDisplay from "../../components/EventOrderListDisplay";

type EventItem = {
  event_id: string;
  event_name: string;
  event_date: string;
  expected_guests: number;
  status: string;
};

export async function loader({ request }: Route.LoaderArgs) {
  const cookieHeader = request.headers.get("Cookie");
  const cookie = (await user_cookie_token.parse(cookieHeader)) || {};

  if (!cookie?.token) {
    throw new Response("You must log in to view your events.", {
      status: 401,
    });
  }

  const response = await fetch(
    `${import.meta.env.VITE_BACKEND_URL}/events`,
    {
      headers: {
        Authorization: `Bearer ${cookie.token}`,
      },
    },
  );

  const result = await response.json();

  if (!response.ok || !result.status) {
    throw data(
      {
        error: result.error?.message || "Failed to load your events.",
      },
      { status: response.status },
    );
  }

  return {
    events: result.data.events ?? [],
    role: result.data.role,
  };
}

export default function EventsPage({ loaderData }: Route.ComponentProps) {
  const events = loaderData.events as EventItem[];
  const role = loaderData.role as string;

  const isManager = role === "admin" || role === "booking_manager";

  return (
    <main className="relative flex flex-col max-w-4xl mx-auto h-full text-gray-700 bg-white shadow-md rounded-xl">

      {/* Page Header */}
      <div className="relative mx-4 mt-4">

        <div className="flex items-center justify-between gap-8 mb-8">
          <div className="border-b-2 p-4">
            <h1 className="text-2xl font-semibold">
              {isManager ? "All Events" : "My Events"}
            </h1>

            <p className="text-sm text-gray-500">
              {isManager
                ? "Review and manage customer event requests."
                : "View and track your event requests."}
            </p>
          </div>
        </div>

        {/* Event Filters - UI only for now */}
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">

          <div className="block w-full overflow-hidden md:w-max">
            <nav>
              <ul
                role="tablist"
                className="relative flex flex-row p-1 rounded-lg bg-blue-gray-50 bg-opacity-60"
              >
                <li
                  role="tab"
                  className="relative flex items-center justify-center px-4 py-2 font-sans text-sm bg-white rounded-md shadow cursor-pointer"
                  data-value="all"
                >
                  All
                </li>

                <li
                  role="tab"
                  className="relative flex items-center justify-center px-4 py-2 font-sans text-sm cursor-pointer"
                  data-value="completed"
                >
                  Completed
                </li>

                <li
                  role="tab"
                  className="relative flex items-center justify-center px-4 py-2 font-sans text-sm cursor-pointer"
                  data-value="pending"
                >
                  Pending
                </li>
              </ul>
            </nav>
          </div>

        </div>
      </div>

      {/* Events */}
      {events.length === 0 ? (
        <section className="p-6 space-y-3">

          <h2 className="font-medium">No events yet</h2>

          <p className="text-sm text-gray-500">
            {isManager
              ? "Customer event requests will appear here."
              : "Your event requests will appear here after you create one."}
          </p>

          {!isManager && (
            <Link
              to="/dashboard/orders/single_order/create_order"
              className="submit_button inline-block"
            >
              Create an event
            </Link>
          )}

        </section>
      ) : (
        <EventOrderListDisplay events={events} />
      )}

    </main>
  );
}
