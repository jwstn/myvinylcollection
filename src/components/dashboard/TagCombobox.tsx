import { Fragment, useRef, useState } from "react"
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
} from "#/components/ui/combobox"
import { useMutation } from "@tanstack/react-query"
import { apiClient } from "#/lib/api-client"
import { PlusIcon } from "lucide-react"

type Item = {
  id: number
  value: string
  creatable?: string
}

type Props = {
  items: Item[]
  values: string[]
  handleChange: (value: string[]) => void
}

export default function TagCombobox(props: Props) {
  const comboboxAnchor = useComboboxAnchor()

  const [selected, setSelected] = useState<Item[]>([])
  const [state, setState] = useState("")

  const highlightedItemRef = useRef<Item | undefined>(undefined)

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter" || highlightedItemRef.current) {
      return
    }

    const currentTrimmed = state.trim()
    if (currentTrimmed === "") {
      return
    }

    const normalized = currentTrimmed.toLocaleLowerCase()
    const existing = props.items.find(
      (item) => item.value.trim().toLocaleLowerCase() === normalized
    )

    if (existing) {
      setSelected((prev) =>
        prev.some((item) =>
          item.id === existing.id ? prev : [...prev, existing]
        )
      )
    }
    setState("")
    addGenreMutation.mutate(normalized)
    props.handleChange(selected.map((genre) => genre.value))
    return
  }

  const addGenreMutation = useMutation({
    // actuall async stuff
    mutationFn: async (newGenre: string) => {
      return await apiClient
        .post("/api/genre", { json: { value: newGenre } })
        .json()
    },
    // optimstic stuff
    onMutate: async (newGenreName, context) => {
      const newGenre = { value: newGenreName, id: newGenreName }
      await context.client.cancelQueries({ queryKey: ["genre"] })
      const previousGenre = context.client.getQueryData(["genre"])
      context.client.setQueryData(["genre"], (old) => [...old, newGenre])
      return { previousGenre, newGenre }
    },
    onError: (error, newGenre, onMutationResult, context) => {
      context.client.setQueryData(["genre"], onMutationResult?.previousGenre)
    },
    onSettled: (data, error, variables, onMutationResult, context) => {
      context.client.invalidateQueries({ queryKey: ["genre"] })
      return onMutationResult?.newGenre.value
    },
  })

  const trimmed = state.trim()
  const lowered = trimmed.toLocaleLowerCase()
  const exactExists = props.items.some(
    (item) => item.value.trim().toLocaleLowerCase() === lowered
  )
  // Show the creatable item alongside matches if there's no exact match
  const itemsForView =
    trimmed !== "" && !exactExists
      ? [
          ...props.items,
          {
            creatable: trimmed,
            id: `create:${lowered}`,
            value: `Create "${trimmed}"`,
          },
        ]
      : props.items

  return (
    <Combobox
      items={itemsForView}
      multiple
      onValueChange={(next) => {
        const creatableSelection = next.find(
          (item) =>
            item.creatable &&
            !selected.some((current) => current.id === item.id)
        )

        if (creatableSelection?.creatable) {
          addGenreMutation.mutate(creatableSelection.creatable)
          props.handleChange(next.map((genre) => genre.value))
        }
        setSelected(next)
        setState("")
      }}
      value={selected}
      inputValue={state}
      onInputValueChange={setState}
      onItemHighlighted={(item) => {
        highlightedItemRef.current = item
      }}
      autoHighlight
    >
      <ComboboxChips ref={comboboxAnchor} className="w-full max-w-xs">
        <ComboboxValue>
          {(values) => (
            <Fragment>
              {values.map((item: Item) => (
                <ComboboxChip key={item.id}>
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
              <ComboboxItem key={item.id} value={item}>
                <span>
                  <PlusIcon />
                </span>
                Create "{item.creatable}"
              </ComboboxItem>
            ) : (
              <ComboboxItem key={item.id} value={item}>
                {item.value}
              </ComboboxItem>
            )
          }
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
