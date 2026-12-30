import { createFileRoute, redirect } from "@tanstack/react-router";

// Buying was taken off the site; old links land on rentals.
export const Route = createFileRoute("/_site/find-a-home")({
  beforeLoad: () => {
    throw redirect({ to: "/find-a-rental", statusCode: 302 });
  },
});
