import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <section className="py-16">
      <h1 className="text-5xl font-black tracking-tight sm:text-7xl">
        Your design.
        <br />
        On a shirt.
      </h1>
      <p className="mt-6 max-w-md text-neutral-400">
        Custom printed t-shirts from Qal.
      </p>
      <Link
        to="/shirts"
        className="mt-8 inline-block bg-white px-6 py-3 font-bold text-black hover:bg-neutral-300"
      >
        See the shirts
      </Link>
    </section>
  );
}
