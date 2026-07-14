# User Action Restriction — Concept Plan

## Goal

Restrict unauthenticated users from performing protected actions (e.g., commenting on vinyls, creating vinyls). When a guest tries to trigger such a action, show a prompt/modal with options to **Log In** or **Sign Up**, then redirect accordingly. Also restrict authenticated users from accessing or modifying resources they do not own (e.g., editing another user's profile page).

---

## Layers of Protection

### 1. Server-Side Route Guards (Mandatory)

This is the **backup** that catches anyone hitting a URL or API endpoint directly. Every protected server function checks:
- Is the user authenticated? If not → throw redirect to login.
- Does the user own the resource? If not → throw `403`.

### 2. Client-Side Form Submit Check

No wrapper needed around links or buttons. Instead:
- **Links** that lead to protected pages are guarded by route guards on the server — the client just links normally.
- **Form submissions** (e.g., posting a comment) check auth status at submit time. If the session expired or the user is a guest, the server rejects and the client shows the auth modal.

### 3. Ownership / Permission Checks

Resources like user profiles, vinyls, or comments belong to a specific user. Protected mutations must verify:

- **Ownership**: `session.user.id === resource.userId`
- **Role-based** (future): e.g., admin can edit anything, moderator can delete comments.

---

## Server-Side Guard — Example

A reusable guard using TanStack Start's middleware. The pattern already in the codebase (`src/middleware/effect.ts`) can be extended.

```typescript
// src/middleware/auth.ts
import { createMiddleware } from "@tanstack/react-start"
import { auth } from "~/lib/auth"

export const requireAuthMiddleware = createMiddleware()
  .server(async ({ context, next }) => {
    const { headers } = context
    const session = await auth.api.getSession({ headers })

    if (!session) {
      throw redirect({ to: "/signin", search: { redirect: location.href } })
    }

    return next({ context: { session } })
  })


// Ownership guard — checks the resource belongs to the current user
export function requireOwnership(userId: string) {
  return createMiddleware()
    .server(async ({ context, next }) => {
      const session = context.session
      if (session?.user?.id !== userId) {
        throw new Error("Forbidden")
      }
      return next({ context })
    })
}
```

**Using in a server function:**

```typescript
// src/queries/user/server-fn.ts
import { createServerFn } from "@tanstack/react-start"
import { requireAuthMiddleware } from "~/middleware/auth"

export const updateUserProfile = createServerFn({ method: "POST" })
  .middleware([effectRuntimeMiddleware])
  .validator((data: { userId: string; name: string }) => data)
  .handler(async ({ data, context }) => {
    const { session } = context
    if (session.user.id !== data.userId) {
      throw new Error("Forbidden")
    }
    // ... update profile
  })
```

The route guard handles direct URL access; the ownership check prevents tampering with the `userId` param.

---

## Client-Side Auth Check on Form Submit — Example

No complicated action wrapper. The link itself is a normal link. The form checks auth at submit time using Better Auth's React client.

```typescript
// src/components/auth-required-form.tsx
import { useSession } from "~/lib/auth-client"
import { useAuthModal } from "~/hooks/use-auth-modal"

export function AuthRequiredForm({
  action,
  children,
  ...props
}: { action: string } & React.ComponentProps<"form">) {
  const { data: session } = useSession()
  const { openModal } = useAuthModal()

  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!session) {
          e.preventDefault()
          openModal({ redirectTo: action })
        }
      }}
      {...props}
    >
      {children}
    </form>
  )
}
```

The server-side guard is the real enforcement — the client-side check is purely for UX.

---

## Auth Prompt — Modal Example

```typescript
// src/components/auth-modal.tsx
import { useNavigate } from "@tanstack/react-router"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog"
import { Button } from "~/components/ui/button"

interface AuthModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  redirectTo?: string
}

export function AuthModal({ open, onOpenChange, redirectTo }: AuthModalProps) {
  const navigate = useNavigate()
  const search = redirectTo ? { redirect: redirectTo } : undefined

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Authentication required</DialogTitle>
          <DialogDescription>
            You need to log in or sign up to do that.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => navigate({ to: "/signin", search })}
          >
            Log In
          </Button>
          <Button onClick={() => navigate({ to: "/signup", search })}>
            Sign Up
          </Button>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
```

---

## Ownership Check — Generalised Approach

Build a small permission utility instead of ad-hoc checks everywhere:

```typescript
// src/utils/permissions.ts

export function canEdit<T extends { userId: string }>(
  user: { id: string } | null,
  resource: T,
): boolean {
  if (!user) return false
  if (resource.userId === user.id) return true
  // Future: check roles (admin, moderator)
  return false
}
```

```typescript
// src/queries/vinyl/server-fn.ts
import { createServerFn } from "@tanstack/react-start"
import { requireAuthMiddleware } from "~/middleware/auth"
import { canEdit } from "~/utils/permissions"

export const editVinyl = createServerFn({ method: "POST" })
  .middleware([effectRuntimeMiddleware])
  .validator((data: { vinylId: string }) => data)
  .handler(async ({ data, context }) => {
    const vinyl = await db.query.vinyl.findFirst({
      where: eq(schema.vinyl.id, data.vinylId),
    })
    if (!vinyl || !canEdit(context.session.user, vinyl)) {
      throw new Error("Forbidden")
    }
    // ... update vinyl
  })
```

This keeps the logic reusable and easy to extend when more permission rules appear.

---

## Summary of the Concept

| Layer | What it protects | How |
|---|---|---|
| Server middleware | Direct URL / API access to protected pages | `requireAuthMiddleware` |
| Ownership guard | Tampering with resource IDs | `canEdit()` / inline check |
| Form submit check | Guest trying to POST data | Client-side check → auth modal |
| Server-side rejection | Direct API calls | `401` / `403` response |

The **server is the source of truth** for auth and permissions. The client provides a smooth UX by catching the unauthenticated state early and prompting the user with a modal. Links don't need wrappers — the route guard handles them. Forms do a lightweight check at submit time for UX, but never trust the client alone.
