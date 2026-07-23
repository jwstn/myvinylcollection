import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Button } from "../components/ui/button";

const meta = {
  title: "UI/Button",
  component: Button,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: [
        "default",
        "outline",
        "secondary",
        "ghost",
        "destructive",
        "link",
      ],
    },
    size: {
      control: "select",
      options: [
        "default",
        "xs",
        "sm",
        "lg",
        "xl",
        "icon",
        "icon-xs",
        "icon-sm",
        "icon-lg",
      ],
    },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: "Button",
  },
};

export const Outline: Story = {
  args: {
    variant: "outline",
    children: "Outline",
  },
};

export const Secondary: Story = {
  args: {
    variant: "secondary",
    children: "Secondary",
  },
};

export const Ghost: Story = {
  args: {
    variant: "ghost",
    children: "Ghost",
  },
};

export const Destructive: Story = {
  args: {
    variant: "destructive",
    children: "Destructive",
  },
};

export const Link: Story = {
  args: {
    variant: "link",
    children: "Link",
  },
};

export const SizeXs: Story = {
  args: {
    size: "xs",
    children: "Extra Small",
  },
};

export const SizeSm: Story = {
  args: {
    size: "sm",
    children: "Small",
  },
};

export const SizeDefault: Story = {
  args: {
    size: "default",
    children: "Default",
  },
};

export const SizeLg: Story = {
  args: {
    size: "lg",
    children: "Large",
  },
};

export const SizeXl: Story = {
  args: {
    size: "xl",
    children: "Extra Large",
  },
};

export const SizeIcon: Story = {
  args: {
    size: "icon",
    children: "+",
  },
};

export const SizeIconXs: Story = {
  args: {
    size: "icon-xs",
    children: "+",
  },
};

export const SizeIconSm: Story = {
  args: {
    size: "icon-sm",
    children: "+",
  },
};

export const SizeIconLg: Story = {
  args: {
    size: "icon-lg",
    children: "+",
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    children: "Disabled",
  },
};
