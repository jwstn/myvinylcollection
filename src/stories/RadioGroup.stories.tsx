import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Label } from "../components/ui/label";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group";

const meta = {
  title: "UI/RadioGroup",
  component: RadioGroup,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <RadioGroup defaultValue="apple">
      <div className="flex items-center gap-2">
        <RadioGroupItem value="apple" id="apple" />
        <Label htmlFor="apple">Apple</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="banana" id="banana" />
        <Label htmlFor="banana">Banana</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="cherry" id="cherry" />
        <Label htmlFor="cherry">Cherry</Label>
      </div>
    </RadioGroup>
  ),
};

export const WithSelection: Story = {
  render: () => (
    <RadioGroup defaultValue="banana">
      <div className="flex items-center gap-2">
        <RadioGroupItem value="apple" id="sel-apple" />
        <Label htmlFor="sel-apple">Apple</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="banana" id="sel-banana" />
        <Label htmlFor="sel-banana">Banana</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="cherry" id="sel-cherry" />
        <Label htmlFor="sel-cherry">Cherry</Label>
      </div>
    </RadioGroup>
  ),
};

export const Disabled: Story = {
  render: () => (
    <RadioGroup defaultValue="apple" disabled>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="apple" id="dis-apple" />
        <Label htmlFor="dis-apple">Apple</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="banana" id="dis-banana" />
        <Label htmlFor="dis-banana">Banana</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="cherry" id="dis-cherry" />
        <Label htmlFor="dis-cherry">Cherry</Label>
      </div>
    </RadioGroup>
  ),
};
