import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { shirtPhotoLink } from "../../../lib/shirtImage";
import { shopShirtsQuery } from "../../../lib/shirts";
import { SectionHeading } from "../SectionHeading";

const mostPhotos = 4;

// Real people in our shirts. The owner adds these photos to the shirts, and the
// section stays away until there is one.
export function WornSection() {
  const { data: shirts = [] } = useQuery(shopShirtsQuery);
  const worn = shirts
    .flatMap((shirt) =>
      shirt.wornPhotoId ? [{ shirt, photoId: shirt.wornPhotoId }] : [],
    )
    .slice(0, mostPhotos);
  if (worn.length === 0) return null;

  return (
    <section className="page-width relative isolate space-y-8 py-18 md:py-30">
      <SectionHeading>On real people</SectionHeading>
      <ul className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4.5">
        {worn.map(({ shirt, photoId }) => (
          <li key={shirt.id}>
            <Link
              to="/shirts/$slug"
              params={{ slug: shirt.slug }}
              className="block space-y-2 font-bold hover:text-gold"
            >
              <img
                src={shirtPhotoLink(photoId)}
                alt={`A person in the ${shirt.name} shirt`}
                loading="lazy"
                className="aspect-4/5 w-full rounded-md object-cover"
              />
              {shirt.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
