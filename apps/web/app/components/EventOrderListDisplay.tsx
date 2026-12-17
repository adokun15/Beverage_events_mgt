
import { Link } from "react-router";

interface EventOrder {
  event_id: string;
  event_name: string;
  event_date: string;
  expected_guests: number;
  status: string;
}

export default function EventOrderListDisplay({
  events,
}: {
  events: EventOrder[];
}) {
  if (!events || events.length === 0) {
    return (
      <p className="p-6 text-sm text-gray-500">
        You have not added any event yet!
      </p>
    );
  }

  return (
    <div className="w-full overflow-x-auto">

      <table className="w-full text-left table-auto min-w-max">

        {/* Table Header */}
        <thead>
          <tr>
            <th className="p-4 border-y border-blue-gray-100 bg-blue-gray-50/50">
              <p className="text-sm font-medium text-blue-gray-900 opacity-70">
                Event
              </p>
            </th>

            <th className="p-4 border-y border-blue-gray-100 bg-blue-gray-50/50">
              <p className="text-sm font-medium text-blue-gray-900 opacity-70">
                Guests
              </p>
            </th>

            <th className="p-4 border-y border-blue-gray-100 bg-blue-gray-50/50">
              <p className="text-sm font-medium text-blue-gray-900 opacity-70">
                Status
              </p>
            </th>

            <th className="p-4 border-y border-blue-gray-100 bg-blue-gray-50/50">
              <p className="text-sm font-medium text-blue-gray-900 opacity-70">
                Event Date
              </p>
            </th>

            <th className="p-4 border-y border-blue-gray-100 bg-blue-gray-50/50">
              <p className="text-sm font-medium text-blue-gray-900 opacity-70">
                Actions
              </p>
            </th>
          </tr>
        </thead>

        {/* Table Body */}
        <tbody>

          {events.map((event) => {

            const status = event.status.toLowerCase();

            const statusStyle =
              status === "completed"
                ? "bg-green-100 text-green-700"
                : status === "pending"
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-blue-gray-500/20 text-blue-gray-900";

            return (
              <tr
                key={event.event_id}
                className="border-b border-blue-gray-50 hover:bg-gray-50 transition-colors"
              >

                {/* Event Name */}
                <td className="p-4">
                  <div className="flex flex-col">
                    <p className="text-sm font-medium text-blue-gray-900">
                      {event.event_name}
                    </p>
                  </div>
                </td>

                {/* Expected Guests */}
                <td className="p-4">
                  <p className="text-sm text-blue-gray-900">
                    {event.expected_guests}
                  </p>
                </td>

                {/* Status */}
                <td className="p-4">
                  <div className="w-max">
                    <span
                      className={`inline-block px-2 py-1 text-xs font-semibold uppercase rounded-md ${statusStyle}`}
                    >
                      {event.status}
                    </span>
                  </div>
                </td>

                {/* Event Date */}
                <td className="p-4 whitespace-nowrap">
                  <p className="text-sm text-blue-gray-900">
                    {new Date(event.event_date).toLocaleDateString("en-NG", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </td>

                {/* Actions */}
                <td className="p-4">
                  <Link
                    to={`/events/${event.event_id}`}
                    className="font-medium text-secondary hover:text-secondary90"
                  >
                    View
                  </Link>
                </td>

              </tr>
            );
          })}

        </tbody>
      </table>
    </div>
  );
}
