import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Button } from "../components/ui/button";
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "../components/ui/button-group";

const meta = {
  title: "UI/ButtonGroup",
  component: ButtonGroup,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Horizontal: Story = {
  render: () => (
    <ButtonGroup>
      <Button variant="outline">Left</Button>
      <Button variant="outline">Center</Button>
      <Button variant="outline">Right</Button>
    </ButtonGroup>
  ),
};

export const Vertical: Story = {
  render: () => (
    <ButtonGroup orientation="vertical">
      <Button variant="outline">Top</Button>
      <Button variant="outline">Middle</Button>
      <Button variant="outline">Bottom</Button>
    </ButtonGroup>
  ),
};

export const WithSeparator: Story = {
  render: () => (
    <ButtonGroup>
      <Button variant="outline">Copy</Button>
      <ButtonGroupSeparator />
      <Button variant="outline">Paste</Button>
      <ButtonGroupSeparator />
      <Button variant="outline">Cut</Button>
    </ButtonGroup>
  ),
};

export const WithText: Story = {
  render: () => (
    <ButtonGroup>
      <ButtonGroupText>Price</ButtonGroupText>
      <Button variant="outline">$10</Button>
      <Button variant="outline">$20</Button>
      <Button variant="outline">$30</Button>
    </ButtonGroup>
  ),
};

export const MixedContent: Story = {
  render: () => (
    <ButtonGroup>
      <Button variant="outline">Bold</Button>
      <ButtonGroupSeparator />
      <Button variant="outline">Italic</Button>
      <ButtonGroupSeparator />
      <Button variant="outline">Underline</Button>
    </ButtonGroup>
  ),
};

export const VerticalWithSeparator: Story = {
  render: () => (
    <ButtonGroup orientation="vertical">
      <Button variant="outline">Option A</Button>
      <ButtonGroupSeparator orientation="vertical" />
      <Button variant="outline">Option B</Button>
      <ButtonGroupSeparator orientation="vertical" />
      <Button variant="outline">Option C</Button>
    </ButtonGroup>
  ),
};
