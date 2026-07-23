import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Textarea } from "../components/ui/textarea";

const meta = {
  title: "UI/Textarea",
  component: Textarea,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    readOnly: { control: "boolean" },
    rows: { control: "number" },
  },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    placeholder: "Enter your message...",
  },
};

export const WithRows: Story = {
  args: {
    rows: 6,
    placeholder: "Write something longer here...",
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    placeholder: "Disabled textarea",
    value: "Cannot edit this text",
  },
};

export const ReadOnly: Story = {
  args: {
    readOnly: true,
    value: "This is read only content that cannot be modified.",
  },
};
