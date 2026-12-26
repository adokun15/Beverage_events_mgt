//Capture and send final details to backend
import AvailableDrinksList from "./AvailableDrinksList";
import ParamsButtonForm from "./ParamsButtonForm";
import { Form, useActionData, useNavigation } from "react-router";

import { useState } from "react";

export type Drink = {
  drink_id: string;
  name: string;
  image_url: string | null;
  price_minor_units: number;
  is_available: boolean;
};

type EventFormProps = {
  drinks: Drink[];
};
export default function EventFormDrinks({ drinks }: EventFormProps){  
const actionData = useActionData();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const [selectedDrinks, setSelectedDrinks] = useState<Record<string, number>>(
    {},
  );
   {/*
   EventForm component: 
   Filter Header for drinks to select,
   Active Available only drinks Listing,
   Current Cart Counter 
   */}
   return <Form method='post'>
    <>
      {actionData?.error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700"
        >
          {actionData.error}
        </div>
      )}
    </>

        {/*Main Layout */}
      <div className="flex items-start gap-4 p-4 pb-24 lg:flex-nowrap flex-wrap-reverse ">
        <section className="rounded-xl border 
        border-gray-200
         bg-gray-50 p-4 text-gray-900">
        <AvailableDrinksList
        drinks={drinks}
        selectedDrinks={selectedDrinks}
        setSelectedDrinks={setSelectedDrinks}
        />
        </section>
        

          <section className="rounded-xl border flex-3/4 border-gray-200 bg-white p-4 text-gray-900 shadow-sm md:sticky md:top-4">
          <input
           type="hidden"
           name="items"
            value={JSON.stringify(
              Object.entries(selectedDrinks).map(([drink_id, quantity]) => ({
                drink_id,
                quantity,
              })),
            )}
          />

          <ul className="divide-y divide-gray-200 text-sm">
            {Object.entries(selectedDrinks).map(([drinkId, quantity]) => {
              const drink = drinks.find((item) => item.drink_id === drinkId);

              if (!drink) return null;

              return (
                <li key={drinkId} className="py-2">
                  {drink.name} — Quantity: {quantity}
                </li>
              );
            })}
          </ul>
          <button
          type="submit"
          disabled={isSubmitting}
          className="submit_button disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : "Save"}
        </button>
        </section>
        </div>
        { /*<button
          type="submit"
          disabled={isSubmitting}
          className="submit_button disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : "Save"}
        </button>
         */}         
    </Form>
}