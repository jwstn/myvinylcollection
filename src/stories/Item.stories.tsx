import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { MailIcon, MusicIcon, StarIcon } from "lucide-react";
import { Button } from "../components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "../components/ui/item";

const meta = {
  title: "UI/Item",
  component: Item,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "outline", "muted"],
    },
    size: {
      control: "select",
      options: ["default", "sm", "xs"],
    },
  },
} satisfies Meta<typeof Item>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="w-80">
      <Item>
        <ItemMedia variant="icon">
          <MusicIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Album Title</ItemTitle>
          <ItemDescription>An artist name</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  ),
};

export const Outline: Story = {
  render: () => (
    <div className="w-80">
      <Item variant="outline">
        <ItemMedia variant="icon">
          <MailIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>New Message</ItemTitle>
          <ItemDescription>You have a new message</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  ),
};

export const Muted: Story = {
  render: () => (
    <div className="w-80">
      <Item variant="muted">
        <ItemMedia variant="icon">
          <StarIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Favorited</ItemTitle>
          <ItemDescription>Added to favorites</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  ),
};

export const SmallSize: Story = {
  render: () => (
    <div className="w-80">
      <Item size="sm">
        <ItemMedia variant="icon">
          <MusicIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Small Item</ItemTitle>
          <ItemDescription>A smaller item variant</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  ),
};

export const ExtraSmallSize: Story = {
  render: () => (
    <div className="w-80">
      <Item size="xs">
        <ItemMedia variant="icon">
          <MusicIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Extra Small Item</ItemTitle>
          <ItemDescription>The smallest item variant</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  ),
};

export const WithActions: Story = {
  render: () => (
    <div className="w-80">
      <Item>
        <ItemMedia variant="icon">
          <MusicIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Album Title</ItemTitle>
          <ItemDescription>An artist name</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="ghost" size="icon-sm">
            <StarIcon />
          </Button>
        </ItemActions>
      </Item>
    </div>
  ),
};

export const WithHeaderAndFooter: Story = {
  render: () => (
    <div className="w-80">
      <Item>
        <ItemHeader>
          <ItemTitle>Header Title</ItemTitle>
          <ItemActions>
            <Button variant="ghost" size="icon-xs">
              ×
            </Button>
          </ItemActions>
        </ItemHeader>
        <ItemContent>
          <ItemDescription>
            This item has a header and footer section.
          </ItemDescription>
        </ItemContent>
        <ItemFooter>
          <ItemActions>
            <Button variant="outline" size="xs">
              Cancel
            </Button>
            <Button size="xs">Confirm</Button>
          </ItemActions>
        </ItemFooter>
      </Item>
    </div>
  ),
};

export const MediaIcon: Story = {
  render: () => (
    <div className="w-80">
      <Item>
        <ItemMedia variant="icon">
          <MusicIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Icon Media</ItemTitle>
          <ItemDescription>Using icon variant</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  ),
};

export const MediaDefault: Story = {
  render: () => (
    <div className="w-80">
      <Item>
        <ItemMedia variant="default">🎵</ItemMedia>
        <ItemContent>
          <ItemTitle>Default Media</ItemTitle>
          <ItemDescription>Using default variant</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  ),
};

export const ItemGroupExample: Story = {
  render: () => (
    <div className="w-80">
      <ItemGroup>
        <Item>
          <ItemMedia variant="icon">
            <MusicIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>First Item</ItemTitle>
            <ItemDescription>Description text</ItemDescription>
          </ItemContent>
        </Item>
        <Item>
          <ItemMedia variant="icon">
            <MailIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Second Item</ItemTitle>
            <ItemDescription>More description text</ItemDescription>
          </ItemContent>
        </Item>
        <ItemSeparator />
        <Item>
          <ItemMedia variant="icon">
            <StarIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Third Item</ItemTitle>
            <ItemDescription>Final item description</ItemDescription>
          </ItemContent>
        </Item>
      </ItemGroup>
    </div>
  ),
};

export const AllVariantsSideBySide: Story = {
  render: () => (
    <div className="w-80 space-y-4">
      <ItemGroup>
        <Item>
          <ItemMedia variant="icon">
            <MusicIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Default</ItemTitle>
            <ItemDescription>Default variant</ItemDescription>
          </ItemContent>
        </Item>
        <Item variant="outline">
          <ItemMedia variant="icon">
            <MusicIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Outline</ItemTitle>
            <ItemDescription>Outline variant</ItemDescription>
          </ItemContent>
        </Item>
        <Item variant="muted">
          <ItemMedia variant="icon">
            <MusicIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Muted</ItemTitle>
            <ItemDescription>Muted variant</ItemDescription>
          </ItemContent>
        </Item>
      </ItemGroup>
    </div>
  ),
};

export const AllSizesSideBySide: Story = {
  render: () => (
    <div className="w-80 space-y-4">
      <ItemGroup>
        <Item size="default">
          <ItemMedia variant="icon">
            <MusicIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Default Size</ItemTitle>
            <ItemDescription>Standard size</ItemDescription>
          </ItemContent>
        </Item>
        <Item size="sm">
          <ItemMedia variant="icon">
            <MusicIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Small Size</ItemTitle>
            <ItemDescription>Smaller variant</ItemDescription>
          </ItemContent>
        </Item>
        <Item size="xs">
          <ItemMedia variant="icon">
            <MusicIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>XS Size</ItemTitle>
            <ItemDescription>Extra small</ItemDescription>
          </ItemContent>
        </Item>
      </ItemGroup>
    </div>
  ),
};

export const ContentOnly: Story = {
  render: () => (
    <div className="w-80">
      <Item>
        <ItemContent>
          <ItemTitle>No media on this item</ItemTitle>
          <ItemDescription>
            Content only without any media or actions
          </ItemDescription>
        </ItemContent>
      </Item>
    </div>
  ),
};

export const ActionsOnly: Story = {
  render: () => (
    <div className="w-80">
      <Item>
        <ItemMedia variant="icon">
          <MailIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Message</ItemTitle>
          <ItemDescription>With action buttons</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button variant="outline" size="xs">
            Reply
          </Button>
          <Button size="xs">Forward</Button>
        </ItemActions>
      </Item>
    </div>
  ),
};
