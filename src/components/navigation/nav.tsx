import { Link } from "@tanstack/react-router";
import HeaderUser from "#/integrations/better-auth/header-user";
import { Button } from "#/components/ui/button";

export function NavLinkButton({
    to,
    children,
}: {
    to: string;
    children: React.ReactNode;
}) {
    return (
        <Button className="text-xl first:pl-0" variant="link">
            <Link to={to}>{children}</Link>
        </Button>
    );
}

export default function Nav() {
    return (
        <div className="py-4 text-xl flex justify-between">
            <div className="flex gap-2">
                <NavLinkButton to="/">Home</NavLinkButton>
                <NavLinkButton to="/database">Database</NavLinkButton>
            </div>
            <div>
                <HeaderUser />
            </div>
        </div>
    );
}
