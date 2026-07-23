import type { Meta, StoryObj } from "@storybook/tanstack-react";
import {
  NativeSelect,
  NativeSelectOptGroup,
  NativeSelectOption,
} from "../components/ui/native-select";

const meta = {
  title: "UI/NativeSelect",
  component: NativeSelect,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    size: {
      control: "select",
      options: ["sm", "default"],
    },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof NativeSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <NativeSelect defaultValue="apple">
      <NativeSelectOption value="">Select a fruit...</NativeSelectOption>
      <NativeSelectOption value="apple">Apple</NativeSelectOption>
      <NativeSelectOption value="banana">Banana</NativeSelectOption>
      <NativeSelectOption value="cherry">Cherry</NativeSelectOption>
      <NativeSelectOption value="grape">Grape</NativeSelectOption>
    </NativeSelect>
  ),
};

export const SizeSm: Story = {
  render: () => (
    <NativeSelect size="sm" defaultValue="apple">
      <NativeSelectOption value="">Select...</NativeSelectOption>
      <NativeSelectOption value="apple">Apple</NativeSelectOption>
      <NativeSelectOption value="banana">Banana</NativeSelectOption>
      <NativeSelectOption value="cherry">Cherry</NativeSelectOption>
    </NativeSelect>
  ),
};

export const WithOptGroups: Story = {
  render: () => (
    <NativeSelect defaultValue="">
      <NativeSelectOption value="">Select a pet...</NativeSelectOption>
      <NativeSelectOptGroup label="Dogs">
        <NativeSelectOption value="labrador">Labrador</NativeSelectOption>
        <NativeSelectOption value="poodle">Poodle</NativeSelectOption>
        <NativeSelectOption value="bulldog">Bulldog</NativeSelectOption>
      </NativeSelectOptGroup>
      <NativeSelectOptGroup label="Cats">
        <NativeSelectOption value="persian">Persian</NativeSelectOption>
        <NativeSelectOption value="siamese">Siamese</NativeSelectOption>
        <NativeSelectOption value="maine-coon">Maine Coon</NativeSelectOption>
      </NativeSelectOptGroup>
      <NativeSelectOptGroup label="Birds">
        <NativeSelectOption value="parrot">Parrot</NativeSelectOption>
        <NativeSelectOption value="canary">Canary</NativeSelectOption>
      </NativeSelectOptGroup>
    </NativeSelect>
  ),
};

export const Disabled: Story = {
  render: () => (
    <NativeSelect disabled defaultValue="apple">
      <NativeSelectOption value="apple">Apple</NativeSelectOption>
      <NativeSelectOption value="banana">Banana</NativeSelectOption>
    </NativeSelect>
  ),
};
