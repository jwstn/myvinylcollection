import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Button } from "../components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "../components/ui/hover-card";

const meta = {
  title: "UI/HoverCard",
  component: HoverCard,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof HoverCard>;

export default meta;
type Story = StoryObj<typeof meta>;

function HoverCardDemo({
  side,
}: {
  side: "top" | "bottom" | "left" | "right";
}) {
  return (
    <HoverCard>
      <HoverCardTrigger render={<Button variant="outline" />}>
        Hover {side}
      </HoverCardTrigger>
      <HoverCardContent side={side}>
        <div className="space-y-1">
          <h4 className="text-sm font-semibold">Hover Card Title</h4>
          <p className="text-sm text-muted-foreground">
            This hover card appears on the {side} side. It shows more details
            when you hover over the trigger.
          </p>
        </div>
      </HoverCardContent>
    </HoverCard>
  );
}

export const Bottom: Story = {
  render: () => <HoverCardDemo side="bottom" />,
};

export const Top: Story = {
  render: () => <HoverCardDemo side="top" />,
};

export const Left: Story = {
  render: () => <HoverCardDemo side="left" />,
};

export const Right: Story = {
  render: () => <HoverCardDemo side="right" />,
};

export const UserProfile: Story = {
  render: () => (
    <HoverCard>
      <HoverCardTrigger render={<Button variant="link" />}>
        @username
      </HoverCardTrigger>
      <HoverCardContent>
        <div className="flex justify-between gap-4">
          <div className="space-y-1">
            <h4 className="text-sm font-semibold">John Doe</h4>
            <p className="text-sm text-muted-foreground">@johndoe</p>
            <p className="text-sm text-muted-foreground">
              Full-stack developer passionate about building great user
              experiences.
            </p>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  ),
};
