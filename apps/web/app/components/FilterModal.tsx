import { useSearchParams } from "react-router";
import { useRef } from "react";

export function FilterEventByAdministration() {
  const [searchParams] = useSearchParams();
  const modal = useRef(null);

  function openFilters() {
    modal.current.classList.add("is-open");
    modal.current.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  function closeFilters() {
    modal.current.classList.remove("is-open");
    modal.current.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  const search = searchParams.get('search') ?? ""
  const status = searchParams.get("status") ?? "";
  const minGuests = searchParams.get("guest_range_from") || null;
  const maxGuests = searchParams.get("guest_range_to") || "";
  const price_from = searchParams.get("price_range_from") || null;
  const price_to = searchParams.get("price_range_to") || null;
  const date_from = searchParams.get("creation_date_from") || "";
  const date_to = searchParams.get("creation_date_to") || "";
  const event_date_from = searchParams.get("event_date_from") || "";
  const event_date_to = searchParams.get("event_date_to") || "";
  
  return (
    <main>
      <button
        type="button"
        onClick={openFilters}
        className="filter-trigger"
        id="openFilters"
      >
        Filters
      </button>

      <div
        ref={modal}
        className="filter-modal"
        id="filterModal"
        aria-hidden="true"
      >
        <div
          className="filter-modal__overlay"
          id="closeFilters"
          onClick={closeFilters}
        >
          <button>Close</button>
        </div>

        <section
          className="filter-modal__content"
          role="dialog"
          aria-modal="true"
          aria-labelledby="filterModalTitle"
        >
          <header className="filter-modal__header">
            <div>
              <h2 id="filterModalTitle">Filter</h2>
            </div>
            <button
              onClick={closeFilters}
              type="button"
              id="dismissFilters"
              aria-label="Close filters"
            >
              &times;
            </button>
          </header>

          <form method="GET" className="report-filters">
            <input
              type="search"
              className="report-filters__search"
              name="search"
              defaultValue={search}
              placeholder="Search Event Name"
            />
            <div>
              <h3>Guest Range</h3>
              <label>
                From
                <input 
                defaultValue={minGuests}
                type="number" name="guest_range_from" min={10} />
              </label>
              <label>
                To
                <input
                  type="number"
                  name="guest_range_to"
                  min={10}
                  defaultValue={maxGuests}
                  className="out-of-range:border-red-700 border"
                  max={999999}
                />
              </label>
            </div>

            <div>
              <h3>Status</h3>
              <select name="status" defaultValue={status}>
                <option value="">All Status</option>
                <option value="in_progress">In Progress</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
                <option value="approved">Approved</option>
                <option value="assigned">Assigned</option>
                <option value="cancelled">Cancelled</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div>
              <h3>Event Date</h3>
              <label>
                From
                <input type="date" defaultValue={event_date_from} name="event_date_from" />
              </label>
              <label>
                To
                <input defaultValue={event_date_to} type="date" name="event_date_to" />
              </label>
            </div>

            <div>
              <h3>Order Created</h3>
              <label>
                From
                <input defaultValue={date_from} type="date" name="creation_date_from" />
              </label>
              <label>
                To
                <input defaultValue={date_to} type="date" name="creation_date_to" />
              </label>
            </div>
            <div>
              <h3>Price Range</h3>
              <label>
                From
                <input defaultValue={price_from} type="number" name="price_range_from" />
              </label>
              <label>
                To
                <input type="number" defaultValue={price_to} name="price_range_to" />
              </label>
            </div>

            <button className="bg-primary" type="submit">
              Apply filters
            </button>

            {/*<a href="<?= htmlspecialchars(strtok($_SERVER['REQUEST_URI'], '?')) ?>">
        Clear
    </a>*/}
          </form>
        </section>
      </div>
    </main>
  );
}

export function FilterEventForm() {
  return (
    <form method="GET" className="flex flex-wrap gap-x-[1.2rem]">
      <input
        type="search"
        className="w-fit min-w-2/5"
        name="search"
        placeholder="Search Event Name"
      />
      {/*
    <select name="status">
        <option value="">All Status</option>
    </select>
*/}
      <button type="submit" className="bg-primary rounded-xl px-6 text-cream">
        Apply filters
      </button>

      {/*<a href="<?= htmlspecialchars(strtok($_SERVER['REQUEST_URI'], '?')) ?>">
        Clear
    </a>*/}
    </form>
  );
}
