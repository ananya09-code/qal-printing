import { useQueryClient } from "@tanstack/react-query";
import {
  type Account,
  accountOrdersQuery,
  accountQuery,
} from "../../lib/account";

// Tells the whole site who just signed in or signed up.
export function useSignedIn() {
  const queryClient = useQueryClient();

  return (account: Account) => {
    queryClient.removeQueries(accountOrdersQuery);
    queryClient.setQueryData(accountQuery.queryKey, account);
  };
}
