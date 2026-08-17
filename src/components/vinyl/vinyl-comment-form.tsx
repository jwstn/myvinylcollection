import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import * as z from "zod";
import { Button, buttonVariants } from "#/components/ui/button";
import { Field, FieldError, FieldGroup } from "#/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupText, InputGroupTextarea } from "#/components/ui/input-group";
import { cn } from "#/lib/utils";
import { queryKeys } from "#/queries/query-keys";
import { commentOnVinylFn } from "#/queries/vinyl/server-fn";

const MAX_COMMENT_LENGTH = 500;
const commentFormSchema = z.object({
  comment: z.string().min(1).max(MAX_COMMENT_LENGTH),
});

export function VinylCommentForm({ vinylId, vinylTitle }: { vinylId: string; vinylTitle: string }) {
  const queryClient = useQueryClient();
  const form = useForm({
    defaultValues: {
      comment: "",
    },
    validators: {
      onSubmit: commentFormSchema,
    },
    onSubmit: async ({ value }) => {
      const response = await commentOnVinylFn({
        data: {
          vinylId,
          comment: value.comment,
        },
      });

      if (response === undefined) {
        toast.error("You need to be logged in to comment!", {
          description: (
            <Link to="/signin" className={cn(buttonVariants({ variant: "link" }), "ml-0 pl-0")}>
              To Login
            </Link>
          ),
        });
        form.resetField("comment");
        return;
      }
      toast.success("Comment added!");
      queryClient.invalidateQueries({
        queryKey: queryKeys.comment.forVinyl(vinylTitle),
      });
      form.resetField("comment");
    },
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        form.handleSubmit();
      }}
    >
      <FieldGroup>
        <form.Field name="comment">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <InputGroup>
                  <InputGroupTextarea
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(event) => field.handleChange(event.target.value)}
                    placeholder="Leave a Comment. Something you want to know or want to tell other members!"
                    rows={6}
                    className="min-h-24 resize-none"
                    aria-invalid={isInvalid}
                    aria-describedby={isInvalid ? `${field.name}-error` : undefined}
                  />

                  <InputGroupAddon align="block-end">
                    <InputGroupText className="tabular-nums">
                      {field.state.value.length}/{MAX_COMMENT_LENGTH} characters
                    </InputGroupText>
                    <Button className="ml-auto" type="submit">
                      Comment
                    </Button>
                  </InputGroupAddon>
                </InputGroup>
                {isInvalid && <FieldError id={`${field.name}-error`} errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        </form.Field>
      </FieldGroup>
    </form>
  );
}
