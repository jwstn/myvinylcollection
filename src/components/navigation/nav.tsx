import { Link } from "@tanstack/react-router";
import type * as React from "react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "#/components/ui/navigation-menu";
import HeaderUser from "#/integrations/better-auth/header-user.tsx";

const database: { title: string; href: string; description: string }[] = [
  {
    title: "Vinyl",
    href: "/database/vinyl",
    description:
      "Take a look at all of the differnt vinyl we have, search them, filter them, collect them.",
  },
  {
    title: "User",
    href: "/database/user",
    description:
      "Search for user, look at their collections, or even befriend them!",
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
  return (
    <div className="w-full flex items-center flex-nowrap">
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
                  <ListItem
                    key={component.title}
                    title={component.title}
                    href={component.href}
                  >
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
          {/*<NavigationMenuItem>
                <NavigationMenuTrigger>With Icon</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[200px]">
                    <li>
                      <NavigationMenuLink
                        render={
                          <Link to="#" className="flex-row items-center gap-2">
                            <CircleAlertIcon />
                            Backlog
                          </Link>
                        }
                      />
                      <NavigationMenuLink
                        render={
                          <Link to="#" className="flex-row items-center gap-2">
                            <CircleDashedIcon />
                            To Do
                          </Link>
                        }
                      />
                      <NavigationMenuLink
                        render={
                          <Link to="#" className="flex-row items-center gap-2">
                            <CircleCheckIcon />
                            Done
                          </Link>
                        }
                      />
                    </li>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>*/}
          <NavigationMenuItem>
            <NavigationMenuLink
              className={navigationMenuTriggerStyle()}
              render={<Link to="/about">About Us</Link>}
            />
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      <div className="ml-auto">
        <HeaderUser />
      </div>
    </div>
  );
}

function ListItem({
  title,
  children,
  href,
  ...props
}: React.ComponentPropsWithoutRef<"li"> & { href: string }) {
  return (
    <li {...props}>
      <NavigationMenuLink
        render={
          <Link to={href}>
            <div className="flex flex-col gap-1 ">
              <div className="leading-none font-medium lg:text-3xl">
                {title}
              </div>
              <div className="line-clamp-2 text-muted-foreground lg:text-base">
                {children}
              </div>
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
