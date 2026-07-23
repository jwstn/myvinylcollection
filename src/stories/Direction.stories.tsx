import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Button } from "../components/ui/button";
import { DirectionProvider, useDirection } from "../components/ui/direction";

function DirectionDemo() {
  const { direction, setDirection } = useDirection();

  return (
    <div className="flex flex-col gap-4 p-4">
      <p className="text-sm text-muted-foreground">
        Current direction:{" "}
        <span className="font-medium text-foreground">{direction}</span>
      </p>
      <div className="flex gap-2">
        <Button
          variant={direction === "ltr" ? "default" : "outline"}
          onClick={() => setDirection("ltr")}
        >
          LTR
        </Button>
        <Button
          variant={direction === "rtl" ? "default" : "outline"}
          onClick={() => setDirection("rtl")}
        >
          RTL
        </Button>
      </div>
      <div dir={direction} className="rounded-lg border p-4">
        <p className="text-sm">
          This content respects the{" "}
          <code className="text-xs bg-muted px-1 py-0.5 rounded">dir</code>{" "}
          attribute: {direction === "rtl" ? "مرحبا بالعالم" : "Hello, World!"}
        </p>
      </div>
    </div>
  );
}

const meta = {
  title: "UI/Direction",
  component: DirectionProvider,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof DirectionProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const LTR: Story = {
  render: () => (
    <DirectionProvider direction="ltr">
      <DirectionDemo />
    </DirectionProvider>
  ),
};

export const RTL: Story = {
  render: () => (
    <DirectionProvider direction="rtl">
      <DirectionDemo />
    </DirectionProvider>
  ),
};

export const Toggleable: Story = {
  render: () => (
    <DirectionProvider>
      <DirectionDemo />
    </DirectionProvider>
  ),
};
