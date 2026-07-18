import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Slider } from "../components/ui/slider";

const meta = {
  title: "UI/Slider",
  component: Slider,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="w-80">
      <Slider defaultValue={[50]} />
    </div>
  ),
};

export const SingleThumb: Story = {
  render: () => (
    <div className="w-80">
      <Slider defaultValue={[30]} min={0} max={100} />
    </div>
  ),
};

export const Range: Story = {
  render: () => (
    <div className="w-80">
      <Slider defaultValue={[25, 75]} min={0} max={100} />
    </div>
  ),
};

export const WithMinMax: Story = {
  render: () => (
    <div className="w-80">
      <Slider defaultValue={[5]} min={0} max={10} />
    </div>
  ),
};

export const RangeWithLabels: Story = {
  render: () => (
    <div className="w-80">
      <div className="mb-2 flex justify-between text-sm text-muted-foreground">
        <span>$0</span>
        <span>$100</span>
      </div>
      <Slider defaultValue={[20, 80]} min={0} max={100} />
    </div>
  ),
};

export const ControlledValue: Story = {
  render: () => (
    <div className="w-80">
      <Slider value={[60]} min={0} max={100} />
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="w-80">
      <Slider defaultValue={[50]} disabled />
    </div>
  ),
};
