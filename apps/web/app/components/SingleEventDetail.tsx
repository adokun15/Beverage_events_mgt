/*type Drink = {
  drink_id: string;
  name: string;
  logo: string;
  crate_size: number;
  quantity: number;
};

type EventOrder = {
  event_id: string;
  name: string;
  total: number;
  status: string;
  event_date?: Date;
  expected_guests?: number;
  drinks?: Drink[];
};
*/
import { Link, useFetcher } from "react-router";
import { AssignNewDistributor } from "./AssignNewDistributor";
type Drink = {
  drink_id: string;
  name: string;
  image_url: string | null;
  quantity: number;
  unit_price_minor_units: number;
};

type EventOrder = {
  event_id: string;
  event_name: string;
  total?: number;
  event_date: string;
  expected_guests: number;
  rejection_reason: string | null;
  drinks: Drink[];
  event_poster_url?: string;
  created_at: Date;
  status:  "pending"
    | "approved"
    | "rejected"
    | "assigned"
    | "in_progress"
    | "completed"
    | "cancelled";
    handled_by?: string,
    distributor_phone? : string,
    distributor_email?: string,
    distributor_name?: string,
};

export default function EventPage({
  event,
  role,
}: {
  event: EventOrder;
  role: string;
}) {
  const fetcher = useFetcher();
  const isManager = role === "admin" || role === "booking_manager";

  return (
    <main
      className="
    mx-auto  space-y-6 p-6 max-w-5xl
    flex flex-row-reverse  rounded
    gap-y-6 flex-wrap gap-x-5
  "
    >
      {/*Toaster: later */}
      <div className="basis-full ">
        {fetcher.data?.error && (
          <p className="text-sm text-red-600">{fetcher.data.error}</p>
        )}

        {fetcher.data?.success && (
          <p className="text-sm text-green-700">Event updated successfully.</p>
        )}
      </div>

      {/* Tab for mobile */}
      <div className="hidden">
        <ul>
          <li>Events</li>
          <li>Action</li>
        </ul>
      </div>

      {/* Actions */}
      {isManager && event.status !== "assigned" && (
        <div className="md:w-fit w-full  min-w-1/5">
          <h3 className="font-semibold">Manage this event</h3>
          <p className="text-muted text-xs">
            Change the status of this event as an Administrative
          </p>

          {event.status === "pending" && (
            <div className="mt-6">
              <input
                id="approve"
                className="sr-only peer/approve"
                type="radio"
                name="action-tab"
                defaultChecked
              />
              <label
                htmlFor="approve"
                className="mx-1 px-2 py-1 rounded-full peer-checked/approve:border-2"
              >
                Approve
              </label>

              <input
                id="reject"
                className=" sr-only peer/reject"
                type="radio"
                name="action-tab"
              />
              <label
                htmlFor="reject"
                className="mx-1 px-2 py-1 rounded-full  peer-checked/reject:border-2"
              >
                Reject
              </label>

              <fetcher.Form
                method="post"
                className="mt-4 hidden peer-checked/approve:block"
              >
                <input type="hidden" name="action" value="approve" />
                <button
                  className="bg-primary cursor-pointer text-white w-fit"
                  type="submit"
                >
                  Approve event
                </button>
              </fetcher.Form>

              <fetcher.Form
                method="post"
                className="mt-4 max-w-md space-y-2 hidden peer-checked/reject:block"
              >
                <input type="hidden" name="action" value="reject" />
                <textarea
                  name="rejection_reason"
                  required
                  placeholder="Reason for rejection"
                  className="w-full resize-none rounded-lg border p-3"
                />
                <button
                  type="submit"
                  className="w-fit rounded-lg bg-danger px-4 py-2 text-white"
                >
                  Reject event
                </button>
              </fetcher.Form>
            </div>
          )}

          {/* Shown only to Admin */}
          {event.status === "approved" && <AssignNewDistributor />}
          {event.status === "cancelled" && 
        <div className="md:w-fit w-full h-fit mt-4 min-w-1/5  py-5   rounded-2xl">
         <p>This Event Has been Cancelled</p>
            </div>}

        </div>
      )}

      

      {/* To every online: ASSIGNED, COMPLETE AND IN-PROGRESS customer and user */}
      {event.status === "assigned" && (
        <div className="md:w-fit w-full h-fit  min-w-1/5 bg-cream py-5  px-4 rounded-2xl">
          <h3 className="font-semibold">Assigned Officer</h3>
            <p className="text-muted text-xs">
            This event order has been assigned for delivery
            </p>
            
            <div className="my-6 space-y-3">
              <h4 className=" text-muted font-medium">Details</h4>
              <p className="flex flex-col gap-y-0.5">
                <span className="font-medium">Name</span>
                <span className="pl-1">{event.distributor_name}</span>
              </p>
              <p className="flex flex-col gap-y-0.5">
                <span className="font-medium">Email</span>
                <span className="pl-1">{event.distributor_email}</span>
              </p>
              <p className="flex flex-col gap-y-0.5">
                <span className="font-medium">Phone Number</span>
                <span className="pl-1">{event.distributor_phone}</span>
              </p>
            </div>
            
            {role === 'admin' && <div className="my-6 space-y-3">
              <h4 className="text-muted font-medium">Admin Action</h4>
             <div className="flex gap-x-1 justify-between items-center">
              <p>
                Cancel This Event Order    
              </p>
                <fetcher.Form method="post"  >
                <input type="hidden" name="action" value="cancelled" />
                <button
                  type="submit"
                  className="w-fit rounded-lg bg-danger px-4 py-2 text-white"
                >
                  Cancel
                </button>
              </fetcher.Form>
             </div>
             <div className="flex gap-x-1 justify-between items-center">
              <p>
                View Officer In Charge
              </p>            
            <Link
              className="text-secondary block underline"
              to={`/admin/users/${event.handled_by}`}
            >
              Go
            </Link>
            </div>
            </div>
}
        </div>
      )}

      {/*  Event Details */}
      <div className="grow space-y-6">
        {/* Event Card */}
        <section className="rounded-2xl max-h-fit border card p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold">Event details</h2>

          <div className="space-y-5">
            <div className="flex items-center gap-3">
              {/*<CalendarDays className="h-5 w-5 text-gray-400" />*/}
              <div>
                <p className="text-xs text-gray-500">Event date</p>
                <p className="font-medium">
                  {new Date(event.event_date).toLocaleDateString("en-NG", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}{" "}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* <Users className="h-5 w-5 text-gray-400" /> */}
              <div>
                <p className="text-xs text-gray-500">Expected guests</p>
                <p className="font-medium">{event.expected_guests}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* <Clock3 className="h-5 w-5 text-gray-400" /> */}
              <div>
                <p className="text-xs text-gray-500">Status</p>

                <StatusBadge state={event.status} />
              </div>
            </div>

            {event.status === "rejected" && event.rejection_reason && (
              <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                <p className="font-semibold">Rejection reason</p>
                <p>{event.rejection_reason}</p>
              </div>
            )}
          </div>
        </section>

        {/* 4. Drinks Card */}
        <section className="rounded-2xl border card p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Drinks</h2>
            <span className="text-sm text-gray-500">
              {event?.drinks && event?.drinks.length} items
            </span>
          </div>

          <div className="space-y-3">
            {event.drinks &&
              event.drinks.map((drink) => (
                <div
                  key={drink.drink_id}
                  className="flex items-center justify-between rounded-xl border p-3"
                >
                  <div className="flex items-center gap-3">
                    {drink.image_url ? (
                      <img
                        src={drink.image_url}
                        alt={drink.name}
                        className="h-10 w-10 object-contain"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-500">
                        N/A
                      </div>
                    )}

                    <div>
                      <p className="font-medium">{drink.name}</p>
                      <p className="text-sm text-gray-500">
                        ₦
                        {(drink.unit_price_minor_units / 100).toLocaleString(
                          "en-NG",
                        )}{" "}
                        per unit
                      </p>
                    </div>
                  </div>

                  <span className="font-semibold">x{drink.quantity}</span>
                </div>
              ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function StatusBadge({ state }: { state: EventOrder["status"] }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-sm font-medium capitalize ${
        state === "completed"
          ? "bg-green-100 text-green-700"
          : state === "cancelled"
            ? "bg-red-100 text-red-700"
            : state === "in_progress"
              ? "bg-blue-100 text-blue-700"
              : state === "pending"
                ? "bg-yellow-100 text-yellow-700"
                : "bg-gray-100 text-gray-700"
      }`}
    >
      {state}
    </span>
  );
}
