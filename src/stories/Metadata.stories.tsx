import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { CalendarIcon, Disc3Icon, TagIcon, UserIcon } from "lucide-react";
import {
  Metadata,
  MetadataItem,
  MetadataLabel,
  MetadataValue,
} from "../components/ui/metadata";

const meta = {
  title: "UI/Metadata",
  component: Metadata,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Metadata>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Metadata className="w-[300px]">
      <MetadataItem>
        <MetadataLabel>Artist</MetadataLabel>
        <MetadataValue>The Beatles</MetadataValue>
      </MetadataItem>
      <MetadataItem>
        <MetadataLabel>Year</MetadataLabel>
        <MetadataValue>1969</MetadataValue>
      </MetadataItem>
      <MetadataItem>
        <MetadataLabel>Genre</MetadataLabel>
        <MetadataValue>Rock</MetadataValue>
      </MetadataItem>
    </Metadata>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <Metadata className="w-[300px]">
      <MetadataItem>
        <UserIcon />
        <MetadataLabel>Artist</MetadataLabel>
        <MetadataValue>Pink Floyd</MetadataValue>
      </MetadataItem>
      <MetadataItem>
        <Disc3Icon />
        <MetadataLabel>Album</MetadataLabel>
        <MetadataValue>Dark Side of the Moon</MetadataValue>
      </MetadataItem>
      <MetadataItem>
        <CalendarIcon />
        <MetadataLabel>Released</MetadataLabel>
        <MetadataValue>1973</MetadataValue>
      </MetadataItem>
      <MetadataItem>
        <TagIcon />
        <MetadataLabel>Label</MetadataLabel>
        <MetadataValue>Harvest Records</MetadataValue>
      </MetadataItem>
    </Metadata>
  ),
};

export const SingleItem: Story = {
  render: () => (
    <Metadata className="w-[300px]">
      <MetadataItem>
        <MetadataLabel>Format</MetadataLabel>
        <MetadataValue>12" Vinyl</MetadataValue>
      </MetadataItem>
    </Metadata>
  ),
};
