import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Button } from "../components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../components/ui/sheet";

const meta = {
  title: "UI/Sheet",
  component: Sheet,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Sheet>;

export default meta;
type Story = StoryObj<typeof meta>;

function SheetDemo({ side }: { side: "top" | "right" | "bottom" | "left" }) {
  return (
    <Sheet>
      <SheetTrigger render={<Button />}>Open {side} sheet</SheetTrigger>
      <SheetContent side={side}>
        <SheetHeader>
          <SheetTitle>Sheet Title</SheetTitle>
          <SheetDescription>
            This sheet slides in from the {side} side.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 px-4">
          <p className="text-sm text-muted-foreground">
            Sheet content goes here. You can place any content inside.
          </p>
        </div>
        <SheetFooter>
          <Button variant="outline">Cancel</Button>
          <Button>Save</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export const Top: Story = {
  render: () => <SheetDemo side="top" />,
};

export const Right: Story = {
  render: () => <SheetDemo side="right" />,
};

export const Bottom: Story = {
  render: () => <SheetDemo side="bottom" />,
};

export const Left: Story = {
  render: () => <SheetDemo side="left" />,
};

export const WithoutCloseButton: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger render={<Button />}>No close button</SheetTrigger>
      <SheetContent side="right" showCloseButton={false}>
        <SheetHeader>
          <SheetTitle>No Close Button</SheetTitle>
          <SheetDescription>
            This sheet does not display a close button.
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 px-4">
          <p className="text-sm text-muted-foreground">
            Use the footer actions or click the overlay to close.
          </p>
        </div>
        <SheetFooter>
          <Button variant="outline">Cancel</Button>
          <Button>Confirm</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
};
