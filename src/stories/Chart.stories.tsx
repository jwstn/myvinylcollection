import type { Meta, StoryObj } from "@storybook/tanstack-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "../components/ui/chart";
import type { ChartConfig } from "../components/ui/chart";
import { Bar, BarChart as RechartsBarChart, XAxis } from "recharts";

const barData = [
  { month: "Jan", sales: 186, returns: 80 },
  { month: "Feb", sales: 305, returns: 200 },
  { month: "Mar", sales: 237, returns: 120 },
  { month: "Apr", sales: 73, returns: 190 },
  { month: "May", sales: 209, returns: 130 },
  { month: "Jun", sales: 214, returns: 140 },
];

const barConfig = {
  sales: {
    label: "Sales",
    color: "var(--chart-1)",
  },
  returns: {
    label: "Returns",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

const meta = {
  title: "UI/Chart",
  component: ChartContainer,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof ChartContainer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const BarChart: Story = {
  render: () => (
    <ChartContainer config={barConfig} className="h-[200px] w-[400px]">
      <RechartsBarChart accessibilityLayer data={barData}>
        <XAxis
          dataKey="month"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
        />
        <Bar dataKey="sales" fill="var(--color-sales)" radius={4} />
        <Bar dataKey="returns" fill="var(--color-returns)" radius={4} />
      </RechartsBarChart>
    </ChartContainer>
  ),
};

export const BarChartWithTooltip: Story = {
  render: () => (
    <ChartContainer config={barConfig} className="h-[200px] w-[400px]">
      <RechartsBarChart accessibilityLayer data={barData}>
        <XAxis
          dataKey="month"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="sales" fill="var(--color-sales)" radius={4} />
        <Bar dataKey="returns" fill="var(--color-returns)" radius={4} />
      </RechartsBarChart>
    </ChartContainer>
  ),
};

export const BarChartWithLegend: Story = {
  render: () => (
    <ChartContainer config={barConfig} className="h-[220px] w-[400px]">
      <RechartsBarChart accessibilityLayer data={barData}>
        <XAxis
          dataKey="month"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="sales" fill="var(--color-sales)" radius={4} />
        <Bar dataKey="returns" fill="var(--color-returns)" radius={4} />
      </RechartsBarChart>
    </ChartContainer>
  ),
};

export const TooltipDotIndicator: Story = {
  render: () => (
    <ChartContainer config={barConfig} className="h-[200px] w-[400px]">
      <RechartsBarChart accessibilityLayer data={barData}>
        <XAxis
          dataKey="month"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
        />
        <ChartTooltip
          content={<ChartTooltipContent indicator="dot" />}
        />
        <Bar dataKey="sales" fill="var(--color-sales)" radius={4} />
        <Bar dataKey="returns" fill="var(--color-returns)" radius={4} />
      </RechartsBarChart>
    </ChartContainer>
  ),
};

export const TooltipLineIndicator: Story = {
  render: () => (
    <ChartContainer config={barConfig} className="h-[200px] w-[400px]">
      <RechartsBarChart accessibilityLayer data={barData}>
        <XAxis
          dataKey="month"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
        />
        <ChartTooltip
          content={<ChartTooltipContent indicator="line" />}
        />
        <Bar dataKey="sales" fill="var(--color-sales)" radius={4} />
        <Bar dataKey="returns" fill="var(--color-returns)" radius={4} />
      </RechartsBarChart>
    </ChartContainer>
  ),
};

export const TooltipDashedIndicator: Story = {
  render: () => (
    <ChartContainer config={barConfig} className="h-[200px] w-[400px]">
      <RechartsBarChart accessibilityLayer data={barData}>
        <XAxis
          dataKey="month"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
        />
        <ChartTooltip
          content={<ChartTooltipContent indicator="dashed" />}
        />
        <Bar dataKey="sales" fill="var(--color-sales)" radius={4} />
        <Bar dataKey="returns" fill="var(--color-returns)" radius={4} />
      </RechartsBarChart>
    </ChartContainer>
  ),
};
