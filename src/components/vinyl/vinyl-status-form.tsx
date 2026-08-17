import { useForm } from "@tanstack/react-form";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import * as z from "zod";
import { Button } from "#/components/ui/button";
import { Field, FieldError, FieldGroup } from "#/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "#/components/ui/select";
import type { VinylStatus } from "#/db/types";
import { queryKeys } from "#/queries/query-keys";
import { getUserVinylStatusOptions } from "#/queries/user-vinyl/query-options";
import { removeUserVinylStatusFn, setUserVinylStatusFn } from "#/queries/user-vinyl/server-fn";

const statusFormSchema = z.object({
  status: z.enum(["not-set", "collected", "wishlist", "ordered", "remove-status"]),
});

export function VinylStatusForm({ vinylId }: { vinylId: string }) {
  const statusData = useSuspenseQuery(getUserVinylStatusOptions(vinylId));

  const queryClient = useQueryClient();
  const statusForm = useForm({
    defaultValues: {
      status: statusData.data ?? "not-set",
    },
    validators: {
      onSubmit: statusFormSchema,
    },
    onSubmit: async ({ value }) => {
      if (value.status === "remove-status") {
        await removeUserVinylStatusFn({ data: { vinylId } });
        queryClient.invalidateQueries({ queryKey: queryKeys.userVinyl.status(vinylId) });
        return;
      }
      await setUserVinylStatusFn({ data: { status: value.status, vinylId } });
      queryClient.invalidateQueries({ queryKey: queryKeys.userVinyl.status(vinylId) });
    },
  });

  return (
    <form
      id="status-form"
      onSubmit={(event) => {
        event.preventDefault();
      }}
    >
      <FieldGroup>
        <statusForm.Field name="status">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field orientation={"responsive"} data-invalid={isInvalid}>
                <Select
                  name={field.name}
                  value={field.state.value}
                  onValueChange={(value) => {
                    field.handleChange(value as VinylStatus);
                    statusForm.handleSubmit();
                  }}
                >
                  <SelectTrigger
                    aria-invalid={isInvalid}
                    className="min-w-40"
                    render={<Button variant="outline" size="xs" />}
                    disabled={false}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent aria-position="item-aligned">
                    <SelectGroup>
                      <SelectItem value="not-set">Not Set</SelectItem>
                      <SelectSeparator />
                      {[
                        { name: "Collected", value: "collected" },
                        { name: "Wishlist", value: "wishlist" },
                        { name: "Ordered", value: "ordered" },
                      ].map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.name}
                        </SelectItem>
                      ))}
                      <SelectSeparator />
                      <SelectItem value="remove-status">Remove Status</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {isInvalid && <FieldError id={`${field.name}-error`} errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </statusForm.Field>
      </FieldGroup>
    </form>
  );
}
