# File Upload Plan — Profile Images

## The Problem

The `FileReader.readAsDataURL()` in `$username.edit.tsx` converts a raw image file into a base64 data URL. A typical phone photo (3-5MB) becomes a ~7,000,000 character string. This is:

- Stored in the `user.image` column (`text`) in PostgreSQL
- Sent over the network on every profile page load
- Serialized/deserialized on every request

With multiple users, this will cause significant performance degradation and database bloat.

---

## Variant 1: Client-Side Resize + DB Storage

Resize/compress the image on the **client** using the Canvas API before converting to base64. The DB schema stays the same (`text` column), but the stored string shrinks from ~7M chars to ~15-30K chars.

### Step-by-step

#### 1. Create a utility function `src/lib/resize-image.ts`

```ts
export function resizeImage(
  file: File,
  maxSize: number = 256,
  quality: number = 0.7
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)

    img.onload = () => {
      URL.revokeObjectURL(url)

      const canvas = document.createElement("canvas")
      let { width, height } = img

      if (width > height) {
        if (width > maxSize) {
          height *= maxSize / width
          width = maxSize
        }
      } else {
        if (height > maxSize) {
          width *= maxSize / height
          height = maxSize
        }
      }

      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext("2d")!
      ctx.drawImage(img, 0, 0, width, height)

      resolve(canvas.toDataURL("image/jpeg", quality))
    }

    img.onerror = reject
    img.src = url
  })
}
```

#### 2. Update the file input handler in `$username.edit.tsx`

Replace the raw `FileReader` with the resize utility:

```tsx
onChange={async (event) => {
  const file = event.target.files?.[0]
  if (file) {
    try {
      const resized = await resizeImage(file)
      field.handleChange(resized)
    } catch (e) {
      console.error("Image resize failed", e)
    }
  }
}}
```

#### 3. Update the avatar/display component

If anywhere renders `user.image`, ensure it can handle both data URLs and (in future) URL paths. No change needed if it already uses `<img src={user.image} />`.

#### 4. Consider migrating existing rows

```sql
-- Optionally: see which rows have oversized images
SELECT id, length(image) AS size
FROM "user"
WHERE length(image) > 100000;
```

### Trade-offs

| Pro | Con |
|---|---|
| No external dependencies | Image is re-encoded as JPEG (lossy) |
| No new services to configure | Large originals are discarded |
| Immediate performance win | Still stores images in the DB (disk + backup size) |
| Works offline | No CDN delivery |

---

## Variant 2: Supabase Storage + Effect Service

Upload the image to **Supabase Storage** (buckets), store only the public URL in `user.image`. Requires a new Effect service following the codebase patterns.

### Prerequisites

- Supabase project (already exists — the DB is hosted there)
- Supabase URL and anon key (add to `.env.local`)
- `@supabase/supabase-js` package
- A Supabase Storage bucket (e.g. `avatars`)
- Row Level Security policy on the bucket

### Step-by-step

#### 1. Install the Supabase client

```bash
npm install @supabase/supabase-js
```

#### 2. Add environment variables to `.env.local`

```env
SUPABASE_URL=https://yfnvebqmddxuirjtxawb.supabase.co
SUPABASE_ANON_KEY=<get-from-supabase-dashboard-settings-api>
```

`SUPABASE_URL` can be derived from your existing `DB_HOST`:
`https://<project-ref>.supabase.co` where `<project-ref>` is `yfnvebqmddxuirjtxawb`.

#### 3. Create the Supabase client service `src/services/supabase/index.ts`

Following the same pattern as `Database`:

```ts
import { Context, Data, Effect, Layer } from "effect"
import { createClient } from "@supabase/supabase-js"
import type { SupabaseClient } from "@supabase/supabase-js"

export class SupabaseError extends Data.TaggedError("SupabaseError")<{
  message: string
  cause: unknown
}> {}

export class Supabase extends Context.Service<
  Supabase,
  SupabaseClient
>()("myvinylcollection/services/supabase/Supabase") {
  static readonly Live = Layer.effect(
    Supabase,
    Effect.sync(() => {
      const supabaseUrl = process.env.SUPABASE_URL
      const supabaseKey = process.env.SUPABASE_ANON_KEY

      if (!supabaseUrl || !supabaseKey) {
        throw new SupabaseError({
          message: "SUPABASE_URL and SUPABASE_ANON_KEY must be set",
          cause: null,
        })
      }

      return createClient(supabaseUrl, supabaseKey)
    })
  )
}
```

The `Supabase` service is now injectable and mockable — you can swap it in tests the same way as `Database`:

```ts
// In tests:
const mockSupabase = Layer.succeed(
  Supabase,
  new Supabase(mockClient)
)
```

#### 4. Create the storage service `src/services/storage/index.ts`

Use `yield* Supabase` (like how services use `yield* Database`):

```ts
import { Context, Data, Effect, Layer } from "effect"
import { Supabase } from "#/services/supabase"

export class StorageError extends Data.TaggedError("StorageError")<{
  message: string
  cause: unknown
}> {}

export class StorageService extends Context.Service<
  StorageService,
  {
    readonly uploadImage: (
      userId: string,
      base64DataUrl: string
    ) => Effect.Effect<string, StorageError>
    readonly deleteImage: (
      path: string
    ) => Effect.Effect<void, StorageError>
    readonly getPublicUrl: (
      path: string
    ) => string
  }
>()("myvinylcollection/services/storage/StorageService") {
  static readonly Live = Layer.effect(
    StorageService,
    Effect.gen(function* () {
      const supabase = yield* Supabase
      const BUCKET = "avatars"

      const uploadImage = Effect.fn("Storage.UploadImage")(
        (userId: string, base64DataUrl: string) =>
          Effect.tryPromise({
            try: async () => {
              const matches = base64DataUrl.match(
                /^data:image\/(\w+);base64,(.+)$/
              )
              if (!matches) throw new Error("Invalid image data URL")

              const ext = matches[1] === "jpeg" ? "jpg" : matches[1]
              const buffer = Buffer.from(matches[2], "base64")
              const path = `${userId}/${crypto.randomUUID()}.${ext}`

              const { error } = await supabase.storage
                .from(BUCKET)
                .upload(path, buffer, {
                  contentType: `image/${ext}`,
                  upsert: false,
                })

              if (error) throw error

              return path
            },
            catch: (cause) =>
              new StorageError({
                message: "Failed to upload image",
                cause,
              }),
          })
      )

      const deleteImage = Effect.fn("Storage.DeleteImage")(
        (path: string) =>
          Effect.tryPromise({
            try: async () => {
              const { error } = await supabase.storage
                .from(BUCKET)
                .remove([path])
              if (error) throw error
            },
            catch: (cause) =>
              new StorageError({
                message: "Failed to delete image",
                cause,
              }),
          })
      )

      const getPublicUrl = (path: string): string => {
        return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
      }

      return { uploadImage, deleteImage, getPublicUrl }
    })
  )
}
```

#### 5. Create the Supabase Storage bucket

Via Supabase Dashboard → Storage → New bucket → `avatars` → set to **public** (or configure RLS policies for signed URLs).

Or via SQL Editor:

```sql
-- Create bucket (requires supabase client admin, better via dashboard)
SELECT storage.create_bucket('avatars', { public: true });
```

#### 6. Set up Row Level Security (optional but recommended)

```sql
-- Allow authenticated users to upload
CREATE POLICY "Users can upload their own avatars"
ON storage.objects
FOR INSERT
TO authenticated
USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Allow public reads
CREATE POLICY "Anyone can view avatars"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'avatars');
```

#### 7. Update the server function `src/queries/user/server-fn.ts`

Inject `StorageService` alongside `UserService`:

```ts
export const updateUserFn = createServerFn({ method: "POST" })
  .middleware([userEffectRuntimeMiddleware])
  .validator(UpdateUserSchema)
  .handler(async ({ data, context }) => {
    return context.runEffect(
      Effect.gen(function* () {
        const storageService = yield* StorageService
        const userService = yield* UserService

        let imageUrl = data.image

        // Upload to Supabase Storage if it's a new image
        if (data.image.startsWith("data:")) {
          const path = yield* storageService.uploadImage(data.id, data.image)
          imageUrl = storageService.getPublicUrl(path)
        }

        return yield* userService.updateUser(
          data.id,
          data.username,
          data.email,
          imageUrl
        )
      })
    )
  })
```

#### 8. Wire `StorageService.Live` into the middleware in `src/middleware/effect.ts`

`StorageService` depends on `Supabase`, so provide it just like `Database`:

```ts
import { StorageService } from "#/services/storage"
import { Supabase } from "#/services/supabase"

const userServiceLayer = Layer.mergeAll(
  UserService.Live.pipe(
    Layer.provide(Database.Live)
  ),
  StorageService.Live.pipe(
    Layer.provide(Supabase.Live)
  ),
  SentryLive
)
```

#### 9. Update the route to clear old images on re-upload (optional)

In `$username.edit.tsx`, when the user picks a new file, you could optionally delete the old image from Supabase Storage. This would require the old image path to be available.

#### 10. Consider client-side resize before upload

Even with Supabase Storage, you may still want to resize on the client (Variant 1, step 1) to reduce upload time and bandwidth. The two approaches compose well together.

### Trade-offs

| Pro | Con |
|---|---|
| Images served via CDN (fast) | Requires `@supabase/supabase-js` package |
| DB stays small and fast | Need to manage bucket + RLS policies |
| Original image preserved | Upload takes longer (network to Supabase) |
| Easy to invalidate/swap images | Public bucket means anyone can read (fine for avatars) |
| Separates storage concerns | Additional env vars needed |

---

## Recommendation

**Use both together**: client-side resize (Variant 1) + Supabase Storage (Variant 2).

- Resize on the client reduces the upload payload from ~5MB to ~20KB
- Supabase Storage offloads the DB and serves via CDN
- The DB stores only a lightweight URL string
- Total per-image cost: ~100 bytes in the DB instead of ~7MB
