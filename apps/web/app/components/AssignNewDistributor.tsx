import { useFetcher } from "react-router";
import { useEffect } from "react";

interface Distributor {
  user_id: string;
  first_name: string;
  email?: string;
  phone_number?: string;
}
export function AssignNewDistributor() {
  const fetcher = useFetcher();

  useEffect(() => {
    fetcher.load("/admin/users?role=distribution_staff");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  const users = (fetcher.data?.users as Distributor[]) ?? [];
  
  const reload = () =>{
    fetcher.load("/admin/users?role=distribution_staff");
  }

  return (
    <main className="bg-cream my-5 px-5 py-3 rounded-2xl">
    <div className="flex items-center">
      <p className="font-medium">Select Personal</p>
          <button onClick={reload} className="underline">
            Refresh
            </button>
     </div>
    <fetcher.Form method="post" className="space-y-2">
      <input type="hidden" name="action" value="assign" />
        
    {fetcher.state === "loading" ? <p>Loading personnel...</p> : 
      <select name="handled_by" className="max-w-fit appearance-none bg-gray-50
       px-1 py-3 rounded-2xl" id="handled_by">
        {users.map((user) => (
          <option key={user.user_id} className="appearance-none" value={user.user_id}>
            <div className="flex flex-col gap-3">
              <p className="block">{user.first_name} </p>
              <p className="text-xs text-muted">
                ({user.phone_number ?? user.email})
              </p>
            </div>
          </option>
        ))}
      </select>
      }

      <button type="submit" className="submit_button w-fit">
        Assign
      </button>
    </fetcher.Form>
    </main>
  );
}
