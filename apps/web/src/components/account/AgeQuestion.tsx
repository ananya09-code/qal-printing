import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  type AgeGroup,
  accountQuery,
  ageGroups,
  sendAge,
} from "../../lib/account";

const groups = Object.entries(ageGroups) as [AgeGroup, string][];

// Asked once for each account. Skipping it is an answer too.
export function AgeQuestion() {
  const queryClient = useQueryClient();

  const ageMutation = useMutation({
    mutationFn: sendAge,
    onSuccess: () =>
      queryClient.setQueryData(
        accountQuery.queryKey,
        (account) => account && { ...account, askAge: false },
      ),
  });

  return (
    <fieldset
      disabled={ageMutation.isPending}
      className="max-w-205 rounded-md bg-charcoal p-5"
    >
      <legend className="float-left w-full text-xl font-extrabold">
        How old are you?
      </legend>
      <p className="clear-both pt-1 pb-4 text-muted">
        This helps us make shirts for the people who buy them. You can skip it.
      </p>
      <div className="flex flex-wrap gap-2">
        {groups.map(([group, label]) => (
          <button
            key={group}
            type="button"
            onClick={() => ageMutation.mutate(group)}
            className="min-h-11.5 rounded-md border-[1.5px] border-field px-4 font-bold hover:border-paper"
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => ageMutation.mutate(null)}
          className="min-h-11.5 px-3 font-semibold underline hover:text-gold"
        >
          Skip
        </button>
      </div>
      {ageMutation.isError && (
        <p role="alert" className="pt-3 text-[15px] font-semibold text-error">
          {ageMutation.error.message}
        </p>
      )}
    </fieldset>
  );
}
