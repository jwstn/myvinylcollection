import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Button } from "../components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "../components/ui/popover";

const meta = {
  title: "UI/Popover",
  component: Popover,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

function PopoverDemo({ side }: { side: "top" | "bottom" | "left" | "right" }) {
  return (
    <Popover>
      <PopoverTrigger render={<Button />}>Open {side} popover</PopoverTrigger>
      <PopoverContent side={side}>
        <PopoverHeader>
          <PopoverTitle>Popover Title</PopoverTitle>
          <PopoverDescription>
            This popover appears on the {side} side.
          </PopoverDescription>
        </PopoverHeader>
        <p className="text-sm">
          Popover content goes here. You can place any content inside.
        </p>
      </PopoverContent>
    </Popover>
  );
}

export const Bottom: Story = {
  render: () => <PopoverDemo side="bottom" />,
};

export const Top: Story = {
  render: () => <PopoverDemo side="top" />,
};

export const Left: Story = {
  render: () => <PopoverDemo side="left" />,
};

export const Right: Story = {
  render: () => <PopoverDemo side="right" />,
};

export const WithHeader: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button />}>With header</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>User Profile</PopoverTitle>
          <PopoverDescription>Details about the user</PopoverDescription>
        </PopoverHeader>
        <div className="space-y-1 text-sm">
          <p>
            <span className="font-medium">Name:</span> John Doe
          </p>
          <p>
            <span className="font-medium">Email:</span> john@example.com
          </p>
        </div>
      </PopoverContent>
    </Popover>
  ),
};
