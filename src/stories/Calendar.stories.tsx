import type { Meta, StoryObj } from "@storybook/tanstack-react";
import { Calendar } from "../components/ui/calendar";
import { addDays, subDays } from "date-fns";

const meta = {
  title: "UI/Calendar",
  component: Calendar,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <Calendar />,
};

export const WithSelectedDate: Story = {
  render: () => <Calendar selected={new Date()} />,
};

export const WithRange: Story = {
  render: () => (
    <Calendar
      mode="range"
      defaultMonth={new Date()}
      selected={{
        from: subDays(new Date(), 4),
        to: addDays(new Date(), 4),
      }}
    />
  ),
};

export const DropdownCaption: Story = {
  render: () => <Calendar captionLayout="dropdown" />,
};

export const DropdownWithRange: Story = {
  render: () => (
    <Calendar
      mode="range"
      captionLayout="dropdown"
      defaultMonth={new Date()}
      selected={{
        from: subDays(new Date(), 3),
        to: addDays(new Date(), 3),
      }}
    />
  ),
};

export const OutsideDaysHidden: Story = {
  render: () => <Calendar showOutsideDays={false} />,
};

export const DisabledDates: Story = {
  render: () => (
    <Calendar
      disabled={[
        { dayOfWeek: [0, 6] },
        subDays(new Date(), 1),
        new Date(),
      ]}
    />
  ),
};

export const MultipleMonths: Story = {
  render: () => <Calendar numberOfMonths={2} />,
};

export const ButtonVariantOutline: Story = {
  render: () => <Calendar buttonVariant="outline" />,
};

export const WeekNumbers: Story = {
  render: () => <Calendar showWeekNumber />,
};
