-- Menu photos live in our own storage instead of being hotlinked from other sites.
-- The bucket is public, so a photo loads by its URL without any policy. There is deliberately no policy on
-- storage.objects for it: visitors cannot list, upload, replace or delete files. Add photos from the dashboard.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('flavors', 'flavors', true, 1048576, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;
