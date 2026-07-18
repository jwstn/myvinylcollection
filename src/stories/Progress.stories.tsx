import type { Meta, StoryObj } from "@storybook/tanstack-react";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "../components/ui/progress";

const meta = {
  title: "UI/Progress",
  component: Progress,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Progress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  render: () => (
    <div className="w-80">
      <Progress value={0}>
        <ProgressLabel>Storage</ProgressLabel>
        <ProgressValue />
      </Progress>
    </div>
  ),
};

export const Partial: Story = {
  render: () => (
    <div className="w-80">
      <Progress value={42}>
        <ProgressLabel>Storage</ProgressLabel>
        <ProgressValue />
      </Progress>
    </div>
  ),
};

export const Full: Story = {
  render: () => (
    <div className="w-80">
      <Progress value={100}>
        <ProgressLabel>Storage</ProgressLabel>
        <ProgressValue />
      </Progress>
    </div>
  ),
};

export const LabelOnly: Story = {
  render: () => (
    <div className="w-80">
      <Progress value={65}>
        <ProgressLabel>Upload progress</ProgressLabel>
      </Progress>
    </div>
  ),
};

export const WithoutLabels: Story = {
  render: () => (
    <div className="w-80">
      <Progress value={55} />
    </div>
  ),
};

export const DifferentValues: Story = {
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <Progress value={10}>
        <ProgressLabel>Low</ProgressLabel>
        <ProgressValue />
      </Progress>
      <Progress value={50}>
        <ProgressLabel>Medium</ProgressLabel>
        <ProgressValue />
      </Progress>
      <Progress value={90}>
        <ProgressLabel>High</ProgressLabel>
        <ProgressValue />
      </Progress>
    </div>
  ),
};
