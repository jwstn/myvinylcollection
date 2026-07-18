import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Spinner } from "../components/ui/spinner";

const meta = {
  title: "UI/Spinner",
  component: Spinner,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <Spinner />,
};

export const Small: Story = {
  render: () => <Spinner className="size-3" />,
};

export const Large: Story = {
  render: () => <Spinner className="size-8" />,
};

export const ExtraLarge: Story = {
  render: () => <Spinner className="size-12" />,
};

export const DifferentSizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Spinner className="size-3" />
      <Spinner className="size-4" />
      <Spinner className="size-6" />
      <Spinner className="size-8" />
      <Spinner className="size-12" />
    </div>
  ),
};

export const WithLabel: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Spinner className="size-4" />
      <span className="text-sm text-muted-foreground">Loading...</span>
    </div>
  ),
};
