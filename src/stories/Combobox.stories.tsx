import type { Meta, StoryObj } from "@storybook/tanstack-react";
import * as React from "react";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxValue,
} from "../components/ui/combobox";

const meta = {
  title: "UI/Combobox",
  component: Combobox,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "blueberry", label: "Blueberry" },
  { value: "grapes", label: "Grapes" },
  { value: "pineapple", label: "Pineapple" },
  { value: "strawberry", label: "Strawberry" },
];

export const SingleSelect: Story = {
  render: () => {
    const [value, setValue] = React.useState<string | null>(null);

    return (
      <Combobox
        value={value}
        onValueChange={(newValue) => setValue(newValue as string | null)}
      >
        <ComboboxInput placeholder="Select a fruit">
          <ComboboxValue />
        </ComboboxInput>
        <ComboboxContent>
          <ComboboxList>
            <ComboboxEmpty>No fruit found.</ComboboxEmpty>
            {fruits.map((fruit) => (
              <ComboboxItem key={fruit.value} value={fruit.value}>
                {fruit.label}
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    );
  },
};

export const MultiSelectWithChips: Story = {
  render: () => {
    const [value, setValue] = React.useState<string[]>([]);

    return (
      <Combobox
        multiple
        value={value}
        onValueChange={(newValue) => setValue(newValue as string[])}
      >
        <ComboboxChips>
          {value.map((v) => (
            <ComboboxChip key={v} value={v}>
              {fruits.find((f) => f.value === v)?.label ?? v}
            </ComboboxChip>
          ))}
          <ComboboxChipsInput placeholder="Select fruits..." />
        </ComboboxChips>
        <ComboboxContent>
          <ComboboxList>
            <ComboboxEmpty>No fruit found.</ComboboxEmpty>
            {fruits.map((fruit) => (
              <ComboboxItem key={fruit.value} value={fruit.value}>
                {fruit.label}
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    );
  },
};

export const WithGroups: Story = {
  render: () => {
    const [value, setValue] = React.useState<string | null>(null);

    return (
      <Combobox
        value={value}
        onValueChange={(newValue) => setValue(newValue as string | null)}
      >
        <ComboboxInput placeholder="Select a fruit">
          <ComboboxValue />
        </ComboboxInput>
        <ComboboxContent>
          <ComboboxList>
            <ComboboxEmpty>No fruit found.</ComboboxEmpty>
            <ComboboxGroup>
              <ComboboxLabel>Tropical</ComboboxLabel>
              <ComboboxItem value="banana">Banana</ComboboxItem>
              <ComboboxItem value="pineapple">Pineapple</ComboboxItem>
              <ComboboxItem value="mango">Mango</ComboboxItem>
            </ComboboxGroup>
            <ComboboxSeparator />
            <ComboboxGroup>
              <ComboboxLabel>Temperate</ComboboxLabel>
              <ComboboxItem value="apple">Apple</ComboboxItem>
              <ComboboxItem value="cherry">Cherry</ComboboxItem>
              <ComboboxItem value="pear">Pear</ComboboxItem>
            </ComboboxGroup>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    );
  },
};

export const Disabled: Story = {
  render: () => (
    <Combobox disabled>
      <ComboboxInput placeholder="Disabled combobox">
        <ComboboxValue />
      </ComboboxInput>
      <ComboboxContent>
        <ComboboxList>
          <ComboboxItem value="apple">Apple</ComboboxItem>
          <ComboboxItem value="banana">Banana</ComboboxItem>
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  ),
};
