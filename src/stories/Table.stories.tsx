import type { Meta, StoryObj } from "@storybook/tanstack-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
} from "../components/ui/table";

const meta = {
  title: "UI/Table",
  component: Table,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Table>
      <TableCaption>A list of your recent invoices.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[100px]">Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Method</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="font-medium">INV001</TableCell>
          <TableCell>Paid</TableCell>
          <TableCell>Credit Card</TableCell>
          <TableCell className="text-right">$250.00</TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="font-medium">INV002</TableCell>
          <TableCell>Pending</TableCell>
          <TableCell>PayPal</TableCell>
          <TableCell className="text-right">$150.00</TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="font-medium">INV003</TableCell>
          <TableCell>Unpaid</TableCell>
          <TableCell>Bank Transfer</TableCell>
          <TableCell className="text-right">$350.00</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell className="text-right">$750.00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
};

export const WithCaption: Story = {
  render: () => (
    <Table>
      <TableCaption>Top albums in your collection.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Album</TableHead>
          <TableHead>Artist</TableHead>
          <TableHead>Year</TableHead>
          <TableHead className="text-right">Plays</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="font-medium">Abbey Road</TableCell>
          <TableCell>The Beatles</TableCell>
          <TableCell>1969</TableCell>
          <TableCell className="text-right">42</TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="font-medium">Rumours</TableCell>
          <TableCell>Fleetwood Mac</TableCell>
          <TableCell>1977</TableCell>
          <TableCell className="text-right">38</TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="font-medium">OK Computer</TableCell>
          <TableCell>Radiohead</TableCell>
          <TableCell>1997</TableCell>
          <TableCell className="text-right">35</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};

export const Minimal: Story = {
  render: () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="font-medium">Alice</TableCell>
          <TableCell>alice@example.com</TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="font-medium">Bob</TableCell>
          <TableCell>bob@example.com</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};

export const ManyRows: Story = {
  render: () => (
    <Table>
      <TableCaption>Full vinyl collection.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>#</TableHead>
          <TableHead>Album</TableHead>
          <TableHead>Artist</TableHead>
          <TableHead>Format</TableHead>
          <TableHead className="text-right">Price</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: 10 }, (_, i) => (
          <TableRow key={i}>
            <TableCell className="font-medium">{i + 1}</TableCell>
            <TableCell>Album {i + 1}</TableCell>
            <TableCell>Artist {i + 1}</TableCell>
            <TableCell>{i % 2 === 0 ? "LP" : "7\" Single"}</TableCell>
            <TableCell className="text-right">
              ${(Math.random() * 40 + 10).toFixed(2)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={4}>Total ({10} records)</TableCell>
          <TableCell className="text-right">$285.50</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
};
