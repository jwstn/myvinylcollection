import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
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
} from "../components/ui/combobox";

type Item = {
  title: string;
  value: string;
  creatable?: string;
};

const SAMPLE_ITEMS: Item[] = [
  { title: "rock", value: "Rock" },
  { title: "jazz", value: "Jazz" },
  { title: "classical", value: "Classical" },
  { title: "electronic", value: "Electronic" },
  { title: "hip-hop", value: "Hip-Hop" },
  { title: "blues", value: "Blues" },
  { title: "folk", value: "Folk" },
  { title: "reggae", value: "Reggae" },
  { title: "country", value: "Country" },
  { title: "punk", value: "Punk" },
];

function TagComboboxDemo({
  items = SAMPLE_ITEMS,
  initialSelected = [],
}: {
  items?: Item[];
  initialSelected?: Item[];
}) {
  const comboboxAnchor = useComboboxAnchor();
  const [selected, setSelected] = useState<Item[]>(initialSelected);
  const [state, setState] = useState("");

  const trimmed = state.trim();
  const lowered = trimmed.toLocaleLowerCase();
  const exactExists = items.some(
    (item) => item.value.trim().toLocaleLowerCase() === lowered,
  );
  const itemsForView =
    trimmed !== "" && !exactExists
      ? [
          ...items,
          {
            creatable: trimmed,
            title: lowered.replace(/\s+/g, "-"),
            value: `Create "${trimmed}"`,
          },
        ]
      : items;

  return (
    <Combobox
      items={itemsForView}
      multiple
      onValueChange={(next) => {
        setSelected(next);
        setState("");
      }}
      value={selected}
      inputValue={state}
      onInputValueChange={setState}
      autoHighlight
    >
      <ComboboxChips ref={comboboxAnchor} className="w-full max-w-xs">
        <ComboboxValue>
          {(values) => (
            <>
              {values.map((item: Item) => (
                <ComboboxChip key={item.title}>
                  {item.creatable ?? item.value}
                </ComboboxChip>
              ))}
              <ComboboxChipsInput
                value={state}
                onChange={(event) => setState(event.target.value)}
                placeholder="Search genres..."
              />
            </>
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
                Create &quot;{item.creatable}&quot;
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

const meta = {
  title: "Database/TagCombobox",
  component: TagComboboxDemo,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof TagComboboxDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithPreselected: Story = {
  args: {
    initialSelected: [
      { title: "rock", value: "Rock" },
      { title: "jazz", value: "Jazz" },
    ],
  },
};

export const WithFewItems: Story = {
  args: {
    items: [
      { title: "rock", value: "Rock" },
      { title: "jazz", value: "Jazz" },
    ],
  },
};

export const Empty: Story = {
  args: {
    items: [],
  },
};

export const Disabled: Story = {
  render: () => (
    <div className="w-full max-w-xs opacity-50 pointer-events-none">
      <TagComboboxDemo
        items={SAMPLE_ITEMS}
        initialSelected={[
          { title: "rock", value: "Rock" },
          { title: "jazz", value: "Jazz" },
        ]}
      />
    </div>
  ),
};
