import { useNavigate } from "@tanstack/react-router";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "#/components/ui/command";

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { setTheme } = useTheme();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  function runCommand(command: () => void) {
    setOpen(false);
    command();
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Navigation">
          <CommandItem onSelect={() => runCommand(() => navigate({ to: "/home" }))}>Home</CommandItem>
          <CommandItem onSelect={() => runCommand(() => navigate({ to: "/database/vinyl" }))}>
            Vinyl Database
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => navigate({ to: "/database/vinyl/new" }))}>
            Add New Vinyl
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => navigate({ to: "/about" }))}>About</CommandItem>
        </CommandGroup>
        <CommandGroup heading="Theme">
          <CommandItem onSelect={() => runCommand(() => setTheme("light"))}>Light Mode</CommandItem>
          <CommandItem onSelect={() => runCommand(() => setTheme("dark"))}>Dark Mode</CommandItem>
          <CommandItem onSelect={() => runCommand(() => setTheme("system"))}>System Theme</CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
