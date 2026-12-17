# src/components/site

- The phone menu is the shared `Sheet` (Radix Dialog) with `side="full"`, its own Close button and a solid backdrop; keep the backdrop rendered because Radix locks page scroll through it, and the shell root is `inert` while the menu is open.
