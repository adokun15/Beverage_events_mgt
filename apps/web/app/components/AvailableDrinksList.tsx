import type { Dispatch, SetStateAction } from "react";
import type { Drink } from "./EventFormDrinks";

type Props = {
  drinks: Drink[];
  selectedDrinks: Record<string, number>;
  setSelectedDrinks: Dispatch<SetStateAction<Record<string, number>>>;
};

// rename crate_size to whatever your backend sends
type CardDrink = Drink & { crate_size?: number | string | null };

const naira = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

const chevronButton =
  "grid h-8 w-8 place-items-center rounded-md border border-stout-2 hover:bg-stout-2 disabled:opacity-40";

function Chevron({ up }: { up?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-none stroke-current stroke-2">
      <path d={up ? "m6 15 6-6 6 6" : "m6 9 6 6 6-6"} />
    </svg>
  );
}

export default function AvailableDrinksList({
  drinks,
  selectedDrinks,
  setSelectedDrinks,
}: Props) {

  function toggleDrink(drinkId: string, checked: boolean) {
    setSelectedDrinks((current) => {
      if (!checked) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { [drinkId]: _, ...remaining } = current;
        return remaining;
      }

      return {
        ...current,
        [drinkId]: current[drinkId] ?? 1,
      };
    });
  }

  function setQuantity(drinkId: string, quantity: number) {
    setSelectedDrinks((current) => ({
      ...current,
      [drinkId]: quantity,
    }));
  }

  return (
    <div >
      <h2 className="mb-3 text-xl font-semibold">Available Drinks</h2>

      <ul className="flex flex-wrap gap-3">
        {(drinks as CardDrink[]).map((drink) => {
          const selected = drink.drink_id in selectedDrinks;
          const quantity = selectedDrinks[drink.drink_id] ?? 1;
          const id = `drink-${drink.drink_id}`;

          return (
            <li
              key={drink.drink_id}
              className="bg-stout border border-stout-2 has-checked:border-gold 
              rounded-[10px]
               overflow-hidden flex flex-col flex-1 basis-44 max-w-64"
            >
              {/* must stay before the elements that use peer-* */}
              <input
                id={id}
                type="checkbox"
                className="peer sr-only"
                checked={selected}
                disabled={!drink.is_available}
                onChange={(event) =>
                  toggleDrink(drink.drink_id, event.currentTarget.checked)
                }
              />

              <label
                htmlFor={id}
                className="flex flex-1 cursor-pointer flex-col
                 peer-focus-visible:ring-2 peer-focus-visible:ring-inset peer-focus-visible:ring-gold peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
              >
                <div className="bg-stout-2 place-items-center grid aspect-retro">
                  <img
                    className="h-full w-full object-contain"
                    src={drink.image_url || "/favicon.ico"}
                    alt=""
                    loading="lazy"
                  />
                </div>

                <div className="p-4 flex flex-col gap-1.5 flex-1">
                  <h3 className="text-[1.1rem] text-cream-dim line-clamp-1">{drink.name}</h3>
                  {drink.crate_size && (
                    <p className="text-cream-dim text-[0.92rem]">Crate of {drink.crate_size}</p>
                  )}
                  <p className="m-[0_12px] text-[1.25rem] font-600 text-gold">
                    {naira(drink.price_minor_units / 100)}
                  </p>
                  {!drink.is_available && <p className="text-sm">Out of stock</p>}
                </div>
              </label>

              <div className="hidden peer-checked:flex items-center justify-center gap-2 px-4 pb-4">
                <button
                  type="button"
                  className={chevronButton}
                  aria-label={`Decrease ${drink.name}`}
                  disabled={quantity <= 1}
                  onClick={() => setQuantity(drink.drink_id, quantity - 1)}
                >
                  <Chevron />
                </button>
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  aria-label={`Quantity for ${drink.name}`}
                  className="w-14 rounded-md border border-stout-2 bg-transparent p-1 text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
                  onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
                  onChange={(event) => {
                    const next = Number(event.target.value);

                    if (Number.isInteger(next) && next >= 1) {
                      setQuantity(drink.drink_id, next);
                    }
                  }}
                />
                <button
                  type="button"
                  className={chevronButton}
                  aria-label={`Increase ${drink.name}`}
                  onClick={() => setQuantity(drink.drink_id, quantity + 1)}
                >
                  <Chevron up />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}











{/*
import type { Dispatch, SetStateAction } from "react";
import type { Drink } from "./EventFormDrinks";

type Props = {
  drinks: Drink[];
  selectedDrinks: Record<string, number>;
  setSelectedDrinks: Dispatch<SetStateAction<Record<string, number>>>;
};

export default function AvailableDrinksList({
  drinks,
  selectedDrinks,
  setSelectedDrinks,
}: Props) {

  function toggleDrink(drinkId: string, checked: boolean) {
    setSelectedDrinks((current) => {
      if (!checked) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { [drinkId]: _, ...remaining } = current;
        return remaining;
      }

      return {
        ...current,
        [drinkId]: current[drinkId] ?? 1,
      };
    });
  }

  function setQuantity(drinkId: string, quantity: number) {
    setSelectedDrinks((current) => ({
      ...current,
      [drinkId]: quantity,
    }));
  }

  return (
    <div role="dialog" aria-modal="true">
      <h2>Available Drinks</h2>

      {drinks.map((drink) => {
        const selected = drink.drink_id in selectedDrinks;

        return (
          <div key={drink.drink_id}>
            <label>
              <input
                type="checkbox"
                checked={selected}
                onChange={(event) =>
                  toggleDrink(drink.drink_id, event.currentTarget.checked)
                }
              />

              {drink.name}
            </label>

            {drink.image_url && <img src={drink.image_url} alt={drink.name} />}

            <p>{drink.name}</p>

            <p>₦{(drink.price_minor_units / 100).toLocaleString("en-NG")}</p>

            {selected && (
              <input
                type="number"
                min={1}
                value={selectedDrinks[drink.drink_id]}
                aria-label={`Quantity for ${drink.name}`}
                onChange={(event) => {
                  const quantity = Number(event.target.value);

                  if (Number.isInteger(quantity) && quantity >= 1) {
                    setQuantity(drink.drink_id, quantity);
                  }
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
*/}