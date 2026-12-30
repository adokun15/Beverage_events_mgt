import { data,Link, useSearchParams, useFetcher } from "react-router";
import type { Route } from "./+types/assigned_events";
import { user_cookie_token } from "../../cookies.server";
import { FilterEventByAdministration } from "../../components/FilterModal";
import { formatDate, formatNaira } from "../../utils";
import Modal from "../../components/Modal";
/*
type EventItem = {
  event_id: string;
  event_name: string;
  event_date: string;
  expected_guests: number;
  status: "assigned" | "in_progress" | "completed";
  first_name?: string;
  email?: string;
};
*/
type DrinkOrder = {
  drink_id: string;
  name: string;
  image_url?: string | null;
  quantity: number;
  unit_price_minor_units: number;
};


type EventItem = {
  customer_id: string;
  event_id: string;
  event_name: string;
  event_date: string;
  status: "assigned" | "in_progress" | "completed" | "cancelled";
  full_name?: string;
  email?: string;
  phone_number?: string;
  address?: string;
  created_at?: string;
  updated_at?: string;
//  total_price_minor_units?: number;
  drinks?: DrinkOrder[];
};


type EventsResponse = {
  status: boolean;
  data: {
    events: EventItem[];
    role: string;
  };
  error?: { message?: string };
};

// eslint-disable-next-line react-refresh/only-export-components
export async function loader({ request }: Route.LoaderArgs) {
  const cookieHeader = request.headers.get("Cookie");
  const cookie = (await user_cookie_token.parse(cookieHeader)) || {};

  if (!cookie.token) {
    throw new Response("Unauthorized", { status: 401 });
  }

  const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/events`, {
    headers: {
      Authorization: `Bearer ${cookie.token}`,
    },
  });

  const result: EventsResponse = await response.json();

  if (!response.ok || !result.status) {
    throw data(
      {
        error: result.error?.message ?? "Failed to load assigned events.",
      },
      { status: response.status },
    );
  }

  if (result.data.role !== "distribution_staff") {
    throw new Response("Forbidden", { status: 403 });
  }

  return { events: result.data.events ?? [] };
}

// eslint-disable-next-line react-refresh/only-export-components
export async function action({ request }: Route.ActionArgs) {
  const cookieHeader = request.headers.get("Cookie");
  const cookie = (await user_cookie_token.parse(cookieHeader)) || {};

  if (!cookie.token) {
    throw new Response("Unauthorized", { status: 401 });
  }

  const formData = await request.formData();
  const eventId = String(formData.get("event_id") || "");
  const status = String(formData.get("status") || "");

  if (!eventId || (status !== "in_progress" && status !== "completed")) {
    return data({ error: "Invalid event update." }, { status: 400 });
  }

  const response = await fetch(
    `${import.meta.env.VITE_BACKEND_URL}/events/${eventId}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${cookie.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    },
  );

  const result = await response.json();

  if (!response.ok || !result.status) {
    return data(
      {
        error: result.error?.message || "Failed to update event status.",
      },
      { status: response.status },
    );
  }

  return { success: true };
}

export function getEventTotal(event: EventItem): number | null {
  if (!event.drinks) return null;

  return event.drinks.reduce(
    (total, drink) =>
      total + drink.quantity * drink.unit_price_minor_units,
    0,
  );
}


export default function DistributionEventsPage({
  loaderData,
}: Route.ComponentProps) {
  const { events } = loaderData;
  const fetcher = useFetcher<typeof action>();
  const [searchParams, setSearchParams] = useSearchParams();

  const customerId = searchParams.get("customer");
  const drinksParam = searchParams.get("drinks");
  const requestedDrinkIds = drinksParam?.split(",").filter(Boolean) ?? [];

  // Find the customer whose details should appear in the modal.
  const selectedCustomerEvent = events.find((event) => event.customer_id === customerId);

  // Find the event containing the requested drink items.
  const selectedDrinksEvent = events.find((event) => {
    const eventDrinkIds = (event.drinks ?? []).map((drink) => drink.drink_id);
    return (
      requestedDrinkIds.length > 0 &&
      requestedDrinkIds.every((id) => eventDrinkIds.includes(id))
    );
  });

  const selectedDrinks =
    selectedDrinksEvent?.drinks?.filter((drink) => requestedDrinkIds.includes(drink.drink_id)) ?? [];

  function getModalHref(key: string, value: string) {
    const params = new URLSearchParams(searchParams);

    params.delete("customer");
    params.delete("drinks");
    params.set(key, value);

    return `?${params.toString()}`;
  }

  function closeModal() {
    const params = new URLSearchParams(searchParams);

    params.delete("customer");
    params.delete("drinks");

    setSearchParams(params);
  }

  const statusStyles = {
    assigned: "bg-amber-100 text-amber-800",
    in_progress: "bg-blue-100 text-blue-800",
    completed: "bg-emerald-100 text-emerald-800",
    cancelled: "bg-danger/60 text-danger",
  };

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">My Assigned Events</h1>
          <p className="text-sm text-gray-500">
            View your assigned events and track fulfilment.
          </p>
        </div>

        <FilterEventByAdministration/>
      </header>

      {events.length === 0 ? (
        <section className="card space-y-2">
          <h2 className="font-medium">No assigned events yet</h2>
          <p className="text-sm text-gray-500">
            Events assigned to you by the booking manager will appear here.
          </p>
        </section>
      ) : (
        <div className="space-y-4">
          {events.map((event) => {
            const customerName = event.full_name;
            const customerId = event.customer_id 
            const drinks = event.drinks ?? [];
            const drinkIds = drinks
              .map((drink) => drink.drink_id)
              .join(",");
            const totalPrice = getEventTotal(event);
            const updatingThisEvent =
              fetcher.state !== "idle" &&
              fetcher.formData?.get("event_id") === event.event_id;

            return (
              <article
                key={event.event_id}
                className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                {/* Event name and status */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <h2 className="text-lg font-semibold capitalize">
                    {event.event_name}
                  </h2>

                  <span
                    className={`w-fit rounded-full px-3 py-1 text-sm font-medium capitalize ${
                      statusStyles[event.status]
                    }`}
                  >
                    {event.status.replaceAll("_", " ")}
                  </span>
                </div>

                {/* Customer */}
                <div>
                  {customerId ? (
                    <Link
                      to={getModalHref("customer", customerId)}
                      className="inline-flex items-center gap-2 font-medium text-primary underline underline-offset-4 hover:opacity-75"
                    >
                        <img src="/icons/person.svg" alt="Calendar" className="size-5" />
                      {customerName || "View customer"}
                        <img src="/icons/outer_link_to_other_site.svg" alt="Calendar" className="size-5" />
                     </Link>
                  ) : (
                    <span className="text-sm text-gray-500">
                      Customer details unavailable
                    </span>
                  )}
                </div>

                {/* Event dates */}
                <div className="grid grid-cols-1 gap-4 border-y border-gray-100 py-4 sm:grid-cols-3">
                  <div className="space-y-1">
                    <p className="text-sm text-gray-500">Event Date</p>
                    <p className="font-semibold">
                      {formatDate(event.event_date)}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm text-gray-500">Order Created</p>
                    <p className="font-semibold">
                      {formatDate(event.created_at)}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm text-gray-500">Last Updated</p>
                    <p className="font-semibold">
                      {formatDate(event.updated_at)}
                    </p>
                  </div>
                </div>

                {/* Total and actions */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <p className="text-sm text-gray-500">Total Price</p>
                    <p className="text-2xl font-bold text-primary">
                      {formatNaira(totalPrice)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {drinks.length > 0 ? (
                      <Link
                        to={getModalHref("drinks", drinkIds)}
                        className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 font-medium text-white transition hover:opacity-90"
                      >
                        View drinks ({drinks.length})
                      </Link>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="cursor-not-allowed rounded-lg bg-gray-200 px-4 py-2.5 text-gray-500"
                      >
                        View drinks (0)
                      </button>
                    )}

                    {event.status === "assigned" && (
                      <fetcher.Form method="post">
                        <input
                          type="hidden"
                          name="event_id"
                          value={event.event_id}
                        />
                        <input
                          type="hidden"
                          name="status"
                          value="in_progress"
                        />

                        <button
                          type="submit"
                          disabled={updatingThisEvent}
                          className="submit_button cursor-pointer rounded-lg px-4 py-2.5 disabled:opacity-50"
                        >
                          {updatingThisEvent
                            ? "Updating..."
                            : "Start fulfilment"}
                        </button>
                      </fetcher.Form>
                    )}

                    {event.status === "in_progress" && (
                      <fetcher.Form method="post">
                        <input
                          type="hidden"
                          name="event_id"
                          value={event.event_id}
                        />
                        <input
                          type="hidden"
                          name="status"
                          value="completed"
                        />

                        <button
                          type="submit"
                          disabled={updatingThisEvent}
                          className="submit_button cursor-pointer rounded-lg bg-secondary px-4 py-2.5 disabled:opacity-50"
                        >
                          {updatingThisEvent
                            ? "Updating..."
                            : "Mark as completed"}
                        </button>
                      </fetcher.Form>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Action errors */}
      {fetcher.data &&
        "error" in fetcher.data &&
        fetcher.data.error && (
          <p className="text-sm text-red-600" role="alert">
            {fetcher.data.error}
          </p>
        )}

      {/* CUSTOMER MODAL */}
      {customerId && (
        <Modal title="Customer details" onClose={closeModal}>
          {selectedCustomerEvent ? (
            (() => {
              const customer = selectedCustomerEvent;
              const name = selectedCustomerEvent.full_name;

              return (
                <div className="space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-xl font-semibold text-primary">
                      {customer.full_name?.charAt(0) ?? "C"}
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold">
                        {name || "Customer"}
                      </h3>
                      <span className="text-sm text-gray-500">
                        Customer
                      </span>
                    </div>
                  </div>

                  <div className="space-y-4 border-t pt-4 text-sm">
                    <div>
                      <p className="text-gray-500">Phone number</p>
                      <p className="font-medium">
                        {customer.phone_number || "Not provided"}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-500">Email address</p>
                      <p className="font-medium">
                        {customer.email || "Not provided"}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-500">Address</p>
                      <p className="font-medium">
                        {customer.address || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
            <p className="text-sm text-gray-500">
              Customer information could not be found.
            </p>
          )}
        </Modal>
      )}

      {/* DRINKS MODAL */}
      {drinksParam && (
        <Modal title="Drinks in this order" onClose={closeModal}>
          {selectedDrinks.length > 0 ? (
            <div className="space-y-4">
              <div className="divide-y">
                {selectedDrinks.map((drink) => (
                  <div
                    key={drink.drink_id}
                    className="flex items-center gap-3 py-4"
                  >
                    {drink.image_url ? (
                      <img
                        src={drink.image_url}
                        alt={drink.name}
                        className="size-14 rounded-lg  object-contain"
                      />
                    ) : (
                      <div className="flex size-14 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                        No image
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{drink.name}</p>
                      <p className="text-sm text-gray-500">
                        {drink.quantity} x{" "}
                        {formatNaira(drink.unit_price_minor_units)}
                      </p>
                    </div>

                    <p className="font-semibold">
                      {formatNaira(
                        drink.quantity * drink.unit_price_minor_units,
                      )}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t pt-4">
                <span className="font-semibold">Order total</span>

                <span className="text-xl font-bold text-primary">
                  {formatNaira(
                    selectedDrinks.reduce(
                      (total, drink) =>
                        total +
                        drink.quantity * drink.unit_price_minor_units,
                      0,
                    ),
                  )}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-500">
              No matching drinks could be found.
            </p>
          )}
        </Modal>
      )}
    </main>
  );
}