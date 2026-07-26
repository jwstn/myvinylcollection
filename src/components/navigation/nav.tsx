import { Link } from "@tanstack/react-router";
import { MenuIcon } from "lucide-react";
import type * as React from "react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "#/components/ui/navigation-menu";
import { Sheet, SheetContent, SheetTrigger } from "#/components/ui/sheet";
import HeaderUser from "#/integrations/better-auth/header-user.tsx";

const database: { title: string; href: string; description: string }[] = [
  {
    title: "Vinyl",
    href: "/database/vinyl",
    description: "Take a look at all of the differnt vinyl we have, search them, filter them, collect them.",
  },
  {
    title: "User",
    href: "/database/user",
    description: "Search for user, look at their collections, or even befriend them!",
  },
];

const info: { title: string; href: string }[] = [
  {
    title: "Contact Us",
    href: "/contact-us",
  },
  {
    title: "FAQ",
    href: "/faq",
  },
];
export default function Nav() {
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <div className="w-full flex items-center flex-nowrap">
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label="Open navigation menu">
              <MenuIcon className="size-5" />
            </Button>
          }
        />
        <SheetContent side="left" className="w-72">
          <nav className="flex flex-col gap-4 p-4" aria-label="Mobile navigation">
            <Link to="/" className="text-lg font-semibold" onClick={() => setSheetOpen(false)}>
              MyVinylCollection
            </Link>
            <Link to="/database/vinyl" className="text-sm" onClick={() => setSheetOpen(false)}>
              Vinyl Database
            </Link>
            <Link to="/database/vinyl/new" className="text-sm" onClick={() => setSheetOpen(false)}>
              Add New Vinyl
            </Link>
            <Link to="/about" className="text-sm" onClick={() => setSheetOpen(false)}>
              About Us
            </Link>
          </nav>
        </SheetContent>
      </Sheet>
      <NavigationMenu className="py-4 w-full">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuLink
              className={navigationMenuTriggerStyle()}
              render={<Link to="/">MyVinylCollection</Link>}
            />
          </NavigationMenuItem>
          <NavigationMenuItem className="hidden md:flex">
            <NavigationMenuTrigger>Database</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-[400px] gap-2 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
                {database.map((component) => (
                  <ListItem key={component.title} title={component.title} href={component.href}>
                    {component.description}
                  </ListItem>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Info</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-[400px] gap-2 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
                {info.map((info) => (
                  <NavigationMenuLink
                    key={info.title}
                    className={navigationMenuTriggerStyle()}
                    render={<Link to={info.href}>{info.title}</Link>}
                  />
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink className={navigationMenuTriggerStyle()} render={<Link to="/about">About Us</Link>} />
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      <div className="ml-auto">
        <HeaderUser />
      </div>
    </div>
  );
}

function ListItem({ title, children, href, ...props }: React.ComponentPropsWithoutRef<"li"> & { href: string }) {
  return (
    <li {...props}>
      <NavigationMenuLink
        render={
          <Link to={href}>
            <div className="flex flex-col gap-1 ">
              <div className="leading-none font-medium lg:text-3xl">{title}</div>
              <div className="line-clamp-2 text-muted-foreground lg:text-base">{children}</div>
            </div>
          </Link>
        }
      />
    </li>
  );
}

// export function NavLinkButton({
//   to,
//   children,
// }: {
//   to: string
//   children: React.ReactNode
// }) {
//   return (
//     <Button className="text-xl lg:text-2xl first:pl-0" variant="link">
//       <Link to={to}>{children}</Link>
//     </Button>
//   )
// }

// export default function Nav() {
//   return (
//     <nav className="py-4 w-full flex flex-row flex-nowrap items-center">
//       <NavLinkButton to="/">MyVinylCollection</NavLinkButton>
//       <div className="ml-auto px-8 gap-2">
//         <Button className="irst:pl-0" variant="ghost" size="icon-lg">
//           <SearchIcon className="size-5 text-primary" />
//         </Button>
//         <NavLinkButton to="/database">Database</NavLinkButton>
//         <NavLinkButton to="/">About us</NavLinkButton>
//         <NavLinkButton to="/">Info</NavLinkButton>
//       </div>
//       <div>
//         <HeaderUser />
//       </div>
//     </nav>
//   )
// }
