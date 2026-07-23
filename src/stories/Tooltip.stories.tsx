import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Button } from "../components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../components/ui/tooltip";

const meta = {
  title: "UI/Tooltip",
  component: Tooltip,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

function TooltipDemo({ side }: { side: "top" | "bottom" | "left" | "right" }) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" />}>
          Hover {side}
        </TooltipTrigger>
        <TooltipContent side={side}>Tooltip on the {side}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export const Top: Story = {
  render: () => <TooltipDemo side="top" />,
};

export const Bottom: Story = {
  render: () => <TooltipDemo side="bottom" />,
};

export const Left: Story = {
  render: () => <TooltipDemo side="left" />,
};

export const Right: Story = {
  render: () => <TooltipDemo side="right" />,
};

export const WithCustomDelay: Story = {
  render: () => (
    <TooltipProvider delay={500}>
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" />}>
          Hover with delay
        </TooltipTrigger>
        <TooltipContent>This tooltip has a 500ms delay</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ),
};
