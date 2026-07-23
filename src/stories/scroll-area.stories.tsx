import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { ScrollArea, ScrollBar } from "../components/ui/scroll-area";

const meta = {
  title: "UI/ScrollArea",
  component: ScrollArea,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof ScrollArea>;

export default meta;
type Story = StoryObj<typeof meta>;

const tags = Array.from({ length: 50 }, (_, i) => `Tag ${i + 1}`);

export const Default: Story = {
  render: () => (
    <ScrollArea className="h-[200px] w-[300px] rounded-md border">
      <div className="p-4">
        <h4 className="mb-4 text-sm font-medium leading-none">Tags</h4>
        {tags.map((tag) => (
          <div key={tag} className="text-sm py-2">
            {tag}
          </div>
        ))}
      </div>
    </ScrollArea>
  ),
};

export const HorizontalScroll: Story = {
  render: () => (
    <ScrollArea className="h-[100px] w-[300px] rounded-md border">
      <div className="flex p-4 gap-4" style={{ width: "max-content" }}>
        {Array.from({ length: 20 }, (_, i) => (
          <div
            key={i}
            className="flex h-16 w-32 shrink-0 items-center justify-center rounded-md border bg-muted text-sm"
          >
            Card {i + 1}
          </div>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  ),
};

export const BothScrollbars: Story = {
  render: () => (
    <ScrollArea className="h-[200px] w-[300px] rounded-md border">
      <div className="p-4" style={{ width: "600px" }}>
        <h4 className="mb-4 text-sm font-medium leading-none">Wide Content</h4>
        <p className="text-muted-foreground text-sm leading-relaxed">
          This content is wider than the container, triggering horizontal
          scroll. Below you will find many lines of text that create vertical
          overflow as well.
        </p>
        {tags.map((tag) => (
          <div key={tag} className="text-sm py-2">
            {tag}
          </div>
        ))}
      </div>
    </ScrollArea>
  ),
};
