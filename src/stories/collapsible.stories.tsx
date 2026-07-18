import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Button } from "../components/ui/button";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "../components/ui/collapsible";

const meta = {
  title: "UI/Collapsible",
  component: Collapsible,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Collapsible>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Collapsible className="w-[350px] space-y-2">
      <div className="flex items-center justify-between space-x-4 px-4">
        <h4 className="text-sm font-semibold">Starred repositories</h4>
        <CollapsibleTrigger render={<Button variant="outline" size="sm" />}>
          Toggle
        </CollapsibleTrigger>
      </div>
      <div className="rounded-md border px-4 py-2 font-mono text-sm shadow-sm">
        @radix-ui/primitives
      </div>
      <CollapsibleContent className="space-y-2">
        <div className="rounded-md border px-4 py-2 font-mono text-sm shadow-sm">
          @radix-ui/colors
        </div>
        <div className="rounded-md border px-4 py-2 font-mono text-sm shadow-sm">
          @stitches/react
        </div>
      </CollapsibleContent>
    </Collapsible>
  ),
};

export const Open: Story = {
  render: () => (
    <Collapsible defaultOpen className="w-[350px] space-y-2">
      <div className="flex items-center justify-between space-x-4 px-4">
        <h4 className="text-sm font-semibold">Filters</h4>
        <CollapsibleTrigger render={<Button variant="outline" size="sm" />}>
          Hide
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent className="space-y-2">
        <div className="rounded-md border px-4 py-2 text-sm">
          Genre: Rock
        </div>
        <div className="rounded-md border px-4 py-2 text-sm">
          Year: 1960-1970
        </div>
        <div className="rounded-md border px-4 py-2 text-sm">
          Format: Vinyl
        </div>
      </CollapsibleContent>
    </Collapsible>
  ),
};

export const Closed: Story = {
  render: () => (
    <Collapsible className="w-[350px] space-y-2">
      <div className="flex items-center justify-between space-x-4 px-4">
        <h4 className="text-sm font-semibold">Filters</h4>
        <CollapsibleTrigger render={<Button variant="outline" size="sm" />}>
          Show
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent className="space-y-2">
        <div className="rounded-md border px-4 py-2 text-sm">
          Genre: Rock
        </div>
        <div className="rounded-md border px-4 py-2 text-sm">
          Year: 1960-1970
        </div>
        <div className="rounded-md border px-4 py-2 text-sm">
          Format: Vinyl
        </div>
      </CollapsibleContent>
    </Collapsible>
  ),
};
