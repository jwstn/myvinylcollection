import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Toggle } from "../components/ui/toggle";

const meta = {
  title: "UI/Toggle",
  component: Toggle,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "outline"],
    },
    size: {
      control: "select",
      options: ["default", "sm", "lg"],
    },
    pressed: { control: "boolean" },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "Toggle",
  },
};

export const Outline: Story = {
  args: {
    variant: "outline",
    children: "Outline",
  },
};

export const SizeSm: Story = {
  args: {
    size: "sm",
    children: "Small",
  },
};

export const SizeLg: Story = {
  args: {
    size: "lg",
    children: "Large",
  },
};

export const Pressed: Story = {
  args: {
    pressed: true,
    children: "Pressed",
  },
};

export const OutlinePressed: Story = {
  args: {
    variant: "outline",
    pressed: true,
    children: "Pressed",
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    children: "Disabled",
  },
};
