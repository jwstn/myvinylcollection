import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import { Fragment, useRef, useState } from "react";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "#/components/ui/combobox";
import { apiClient } from "#/lib/api-client";
import { toLowerCaseId } from "#/lib/utils";
import { queryKeys } from "#/queries/query-keys";
import type { Item } from "#/routes/_appLayout/database/vinyl/-types";

type Props = {
  items: Item[];
  values: Item[];
  handleChange: (value: Item[]) => void;
};

export default function TagCombobox(props: Props) {
  const comboboxAnchor = useComboboxAnchor();

  const [selected, setSelected] = useState<Item[]>([]);
  const [state, setState] = useState("");
  const queryClient = useQueryClient();

  const highlightedItemRef = useRef<Item | undefined>(undefined);

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter" || highlightedItemRef.current) {
      return;
    }

    const currentTrimmed = state.trim();
    if (currentTrimmed === "") {
      return;
    }

    const normalized = currentTrimmed.toLocaleLowerCase();
    const existing = props.items.find(
      (item) => item.value.trim().toLocaleLowerCase() === normalized,
    );

    if (existing) {
      setSelected((prev) =>
        prev.some((item) => item.title === existing.title)
          ? prev
          : [...prev, existing],
      );
    }
    setState("");
    addGenreMutation.mutate({
      title: toLowerCaseId(normalized),
      value: normalized,
    });
    props.handleChange(selected.map((genre) => genre));
    return;
  }

  const addGenreMutation = useMutation({
    // actuall async stuff
    mutationFn: async (newGenre: Item) => {
      return await apiClient
        .post("/api/genre", {
          json: { title: newGenre.title, value: newGenre.creatable },
        })
        .json();
    },
    // optimstic stuff
    onMutate: async ({ title, creatable }) => {
      const newGenre: Item = {
        title: toLowerCaseId(title),
        value: creatable ?? title,
      };
      await queryClient.cancelQueries({ queryKey: queryKeys.genre.list() });
      const previousGenre = queryClient.getQueryData<Item[]>(
        queryKeys.genre.list(),
      );
      queryClient.setQueryData<Item[]>(queryKeys.genre.list(), (old) => [
        ...(old ?? []),
        newGenre,
      ]);
      return { previousGenre, newGenre };
    },
    onError: (error, newGenre, context) => {
      if (context?.previousGenre) {
        queryClient.setQueryData(["genres"], context.previousGenre);
      }
      setSelected((prev) => prev.filter((p) => p.value === newGenre.value));
      props.handleChange(selected);
      if (error) {
        console.error(error);
        throw new Error(error.message);
      }
    },
    onSettled: (_data, error, _variables, context) => {
      if (error) {
        console.error(error);
        throw new Error(error.message);
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.genre.list() });
      return context?.newGenre.value;
    },
  });

  const trimmed = state.trim();
  const lowered = trimmed.toLocaleLowerCase();
  const exactExists = props.items.some(
    (item) => item.value.trim().toLocaleLowerCase() === lowered,
  );
  // Show the creatable item alongside matches if there's no exact match
  const itemsForView =
    trimmed !== "" && !exactExists
      ? [
          ...props.items,
          {
            creatable: trimmed,
            title: toLowerCaseId(lowered),
            value: `Create "${trimmed}"`,
          },
        ]
      : props.items;

  return (
    <Combobox
      items={itemsForView}
      multiple
      onValueChange={(next) => {
        const creatableSelection = next.find(
          (item) =>
            item.creatable &&
            !selected.some((current) => current.title === item.title),
        );

        if (creatableSelection?.creatable) {
          addGenreMutation.mutate(creatableSelection);
        }
        props.handleChange(next);
        setSelected(next);
        setState("");
      }}
      value={selected}
      inputValue={state}
      onInputValueChange={setState}
      onItemHighlighted={(item) => {
        highlightedItemRef.current = item;
      }}
      autoHighlight
    >
      <ComboboxChips ref={comboboxAnchor} className="w-full max-w-xs">
        <ComboboxValue>
          {(values) => (
            <Fragment>
              {values.map((item: Item) => (
                <ComboboxChip key={item.title}>
                  {item.creatable ?? item.value}
                </ComboboxChip>
              ))}
              <ComboboxChipsInput
                value={state}
                onChange={(event) => setState(event.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Some Genres..."
              />
            </Fragment>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent anchor={comboboxAnchor}>
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          {(item) =>
            item.creatable ? (
              <ComboboxItem key={item.title} value={item}>
                <span>
                  <PlusIcon />
                </span>
                Create "{item.creatable}"
              </ComboboxItem>
            ) : (
              <ComboboxItem key={item.title} value={item}>
                {item.value}
              </ComboboxItem>
            )
          }
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
