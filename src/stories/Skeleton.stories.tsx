import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Skeleton } from "../components/ui/skeleton";

const meta = {
  title: "UI/Skeleton",
  component: Skeleton,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <Skeleton className="h-4 w-48" />,
};

export const Circle: Story = {
  render: () => <Skeleton className="size-12 rounded-full" />,
};

export const CardSkeleton: Story = {
  render: () => (
    <div className="flex flex-col gap-3 w-80">
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
      <Skeleton className="h-24 w-full rounded-md" />
      <div className="flex gap-2">
        <Skeleton className="h-8 w-20 rounded-md" />
        <Skeleton className="h-8 w-20 rounded-md" />
      </div>
    </div>
  ),
};

export const TextBlock: Story = {
  render: () => (
    <div className="flex flex-col gap-2 w-96">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  ),
};

export const DifferentSizes: Story = {
  render: () => (
    <div className="flex items-end gap-4">
      <Skeleton className="h-4 w-4" />
      <Skeleton className="h-8 w-8" />
      <Skeleton className="h-12 w-12" />
      <Skeleton className="h-16 w-16" />
      <Skeleton className="h-20 w-20" />
    </div>
  ),
};
