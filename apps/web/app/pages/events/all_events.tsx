
import { user_cookie_token } from "../../cookies.server";
import { data, Link } from "react-router";
import type { Route } from "./+types/all_events";
import EventOrderListDisplay from "../../components/EventOrderListDisplay";
import { FilterEventByAdministration, FilterEventForm } from "../../components/FilterModal";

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

  //filters
  const url = new URL(request.url);
  const page = Math.max(0, Number(url.searchParams.get("page")) || 0);
  const limit = url.searchParams.get("limit") || 20;
  const search = url.searchParams.get("search") || "";
  
  const new_query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    search: encodeURIComponent(search),
  });
  

  //Administative Filter;

  //Status, 
  const state = url.searchParams.get("status") || "";
  if (state) {
    new_query.set("status", encodeURIComponent(state));
  }
  
  // price-range(min, max),
  const price_from = url.searchParams.get("price_range_from") || 100;
  const price_to = url.searchParams.get("price_range_to") || 100000;
  if(price_from || price_to){
    new_query.set('price_range_from',encodeURIComponent(price_from));
    new_query.set('price_range_to',encodeURIComponent(price_to));
  }
  
  //  date_creation-range(ealier, furtherst),
  const date_from = url.searchParams.get("creation_date_from") || "";
  const date_to = url.searchParams.get("creation_date_to") || "";
  if(date_from && date_to){
    new_query.set('creation_date_from',encodeURIComponent(date_from));
    new_query.set('creation_date_to',encodeURIComponent(date_to));
  }
  
  //  guest_range(min, max),
  const guest_range_from = Math.max(0, Number(url.searchParams.get("guest_range_from")) || 10);
  const guest_range_to = Math.max(0, Number(url.searchParams.get("guest_range_to")) || 99999);
  if(guest_range_from || guest_range_to){
    new_query.set('guest_range_from',encodeURIComponent(guest_range_from));
    new_query.set('guest_range_to',encodeURIComponent(guest_range_to));
  }

  //  event_date-range()
  const event_date_from = url.searchParams.get("event_date_from") || "";
  const event_date_to = url.searchParams.get("event_date_to") || "";
  if(event_date_from && event_date_to){
    new_query.set('event_date_from',encodeURIComponent(event_date_from));
    new_query.set('event_date_to',encodeURIComponent(event_date_to));
  }


  const response = await fetch(
    `${import.meta.env.VITE_BACKEND_URL}/events?${new_query}`,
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
      <div className="relative mx-4 my-6 ">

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
            {isManager && <FilterEventByAdministration/> }
            {!isManager && <FilterEventForm/> }
          </div>

        </div>
      </div>

      {/* Events */}
      {events.length === 0 ? (
        <section className="p-6 space-y-3">
          <h2 className="font-medium">No events found</h2>  
        </section>
      ) : (
        <EventOrderListDisplay events={events} />
      )}

    </main>
  );
}
