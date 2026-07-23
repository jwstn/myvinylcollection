import type { Meta, StoryObj } from "@storybook/tanstack-react";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "../components/ui/avatar";

const meta = {
  title: "UI/Avatar",
  component: Avatar,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    size: {
      control: "select",
      options: ["sm", "default", "lg"],
    },
    variant: {
      control: "select",
      options: ["default", "bracket"],
    },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithImage: Story = {
  render: () => (
    <Avatar>
      <AvatarImage
        src="https://picsum.photos/seed/vinyl1/200"
        alt="Album cover"
      />
      <AvatarFallback>AB</AvatarFallback>
    </Avatar>
  ),
};

export const WithFallback: Story = {
  render: () => (
    <Avatar>
      <AvatarFallback>JD</AvatarFallback>
    </Avatar>
  ),
};

export const Small: Story = {
  render: () => (
    <Avatar size="sm">
      <AvatarImage
        src="https://picsum.photos/seed/vinyl2/200"
        alt="Album cover"
      />
      <AvatarFallback>SM</AvatarFallback>
    </Avatar>
  ),
};

export const Large: Story = {
  render: () => (
    <Avatar size="lg">
      <AvatarImage
        src="https://picsum.photos/seed/vinyl3/200"
        alt="Album cover"
      />
      <AvatarFallback>LG</AvatarFallback>
    </Avatar>
  ),
};

export const AllSizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Avatar size="sm">
        <AvatarFallback>SM</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>DF</AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarFallback>LG</AvatarFallback>
      </Avatar>
    </div>
  ),
};

export const BracketVariant: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Avatar variant="bracket" size="sm">
        <AvatarFallback>A</AvatarFallback>
      </Avatar>
      <Avatar variant="bracket">
        <AvatarFallback>B</AvatarFallback>
      </Avatar>
      <Avatar variant="bracket" size="lg">
        <AvatarFallback>C</AvatarFallback>
      </Avatar>
    </div>
  ),
};

export const WithBadge: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Avatar size="sm">
        <AvatarImage src="https://picsum.photos/seed/vinyl4/200" alt="Album" />
        <AvatarFallback>SM</AvatarFallback>
        <AvatarBadge />
      </Avatar>
      <Avatar>
        <AvatarImage src="https://picsum.photos/seed/vinyl5/200" alt="Album" />
        <AvatarFallback>DF</AvatarFallback>
        <AvatarBadge />
      </Avatar>
      <Avatar size="lg">
        <AvatarImage src="https://picsum.photos/seed/vinyl6/200" alt="Album" />
        <AvatarFallback>LG</AvatarFallback>
        <AvatarBadge />
      </Avatar>
    </div>
  ),
};

export const Group: Story = {
  render: () => (
    <AvatarGroup>
      <Avatar>
        <AvatarImage src="https://picsum.photos/seed/vinyl7/200" alt="Album" />
        <AvatarFallback>1</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src="https://picsum.photos/seed/vinyl8/200" alt="Album" />
        <AvatarFallback>2</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src="https://picsum.photos/seed/vinyl9/200" alt="Album" />
        <AvatarFallback>3</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>4</AvatarFallback>
      </Avatar>
    </AvatarGroup>
  ),
};

export const GroupWithCount: Story = {
  render: () => (
    <AvatarGroup>
      <Avatar>
        <AvatarImage src="https://picsum.photos/seed/vinyl10/200" alt="Album" />
        <AvatarFallback>1</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src="https://picsum.photos/seed/vinyl11/200" alt="Album" />
        <AvatarFallback>2</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src="https://picsum.photos/seed/vinyl12/200" alt="Album" />
        <AvatarFallback>3</AvatarFallback>
      </Avatar>
      <AvatarGroupCount>+5</AvatarGroupCount>
    </AvatarGroup>
  ),
};

export const GroupSmall: Story = {
  render: () => (
    <div data-size="sm">
      <AvatarGroup>
        <Avatar size="sm">
          <AvatarFallback>A</AvatarFallback>
        </Avatar>
        <Avatar size="sm">
          <AvatarFallback>B</AvatarFallback>
        </Avatar>
        <Avatar size="sm">
          <AvatarFallback>C</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+2</AvatarGroupCount>
      </AvatarGroup>
    </div>
  ),
};

export const GroupLarge: Story = {
  render: () => (
    <div data-size="lg">
      <AvatarGroup>
        <Avatar size="lg">
          <AvatarFallback>A</AvatarFallback>
        </Avatar>
        <Avatar size="lg">
          <AvatarFallback>B</AvatarFallback>
        </Avatar>
        <Avatar size="lg">
          <AvatarFallback>C</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+8</AvatarGroupCount>
      </AvatarGroup>
    </div>
  ),
};
