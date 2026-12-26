import { useCallback, useEffect, useState } from "react";
import { Form } from "react-router";

//Navigate user to the other form
export default function EventForm() {
  
  const [years, setYears] = useState([]);
  const months = [
    { name: "January", value: 1 },
    { name: "February", value: 2 },
    { name: "March", value: 3 },
    { name: "April", value: 4 },
    { name: "May", value: 5 },
    { name: "June", value: 6 },
    { name: "July", value: 7 },
    { name: "August", value: 8 },
    { name: "September", value: 9 },
    { name: "October", value: 10 },
    { name: "November", value: 11 },
    { name: "December", value: 12 },
  ];
  const guest_range = [
    "Under 50 people",
    "51 - 100",
    "101 - 300",
    "300 - 500",
    "501 - 1000",
    "1000 above",
  ];

  //Generate years and months
  const GenerateYears = useCallback(() => {
    const date = new Date();
    //Init Date; //Different scope (years)
    let years = [];

    //List comprehension
    for (let i = 0; i <= 3; i++) {
      years.push(date.getFullYear() + i);
    }

    setYears(years);
  }, []);

  //Load it when all component loads
  useEffect(() => GenerateYears(), []);

  const field =
    "mt-1 w-full rounded-lg border border-gray-300 bg-white p-2.5 focus:border-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-200";

  return (
    <>
  
      <Form method="get" className="card mx-auto w-full max-w-lg space-y-6 rounded-2xl bg-white p-6 text-gray-900 shadow-lg">
        <h3 className="text-center text-xl font-semibold">
          Let give you a memoriable event.
        </h3>
        <section className="space-y-6">
          <div>
            <label htmlFor="event_name" className="text-sm font-medium">Event Name</label>
            <input
              id="event_name"
              name="event_name"
              placeholder="My Event"
              required
              className={field}
            />
          </div>

          <div>
            <label htmlFor="event_date" className="text-sm font-medium">Event Date</label>
            <div className="grid grid-cols-[1fr_2fr_1.3fr] gap-2">
              <div>
                <input
                  id="event_date_day"
                  name="event_date_day"
                  type="number"
                  min={1}
                  max={31}
                  placeholder="Day"
                  required
                  className={field}
                />
              </div>
              <div>
                <select  name="event_date_month" className={field}>
                  <option>Month</option>
                  {months.map((m) => (
                    <option key={m.name} value={m.value}>
                      {m.name}
                    </option>
                  ))}
                  ;
                </select>
              </div>
              <div>
                <select  name="event_date_year" defaultValue={years[0]} className={field}>
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-gray-500">Year</p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 grid-cols-1 gap-2">
            <label  
            htmlFor="expected_guests" className="col-span-2 text-sm font-medium">Expected Guests</label>
              {guest_range.map((g) => (
                <label key={g}  id={g} className="flex cursor-pointer 
                items-center justify-between gap-2 rounded-lg border
                 border-gray-300 p-3 text-sm has-checked:border-primary
                  has-checked:bg-cream-dim">
                {g}
                <input type="radio" 
                //checked={}
               // onChange={}
               name="expected_guests_range" 
               id={g}
                value={g}
                className="h-4 w-4 accent-cream-dim"/>
                </label>
              ))}
          </div>

          <div>
            
          </div>
        </section>

       <input name="open_drinks" defaultValue="true" className="hidden"/>
        <button
          type="submit"
          className="submit_button w-full rounded-lg bg-primary py-3 font-medium  hover:bg-primary90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Select Drinks
        </button>
      </Form>
    </>
  );
}