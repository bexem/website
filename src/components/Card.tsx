import type { BlogFrontmatter } from "@content/_schemas";

export interface Props {
  href?: string;
  frontmatter?: BlogFrontmatter;
  title?: string;
  desc?: string;
  secHeading?: boolean;
  newTab?: boolean;
}

export default function Card({ href, frontmatter, title, desc, secHeading = true, newTab = false }: Props) {
  const displayedTitle = frontmatter?.title || title;
  const description = frontmatter?.description || desc;

  return (
    <li className="my-6">
      <a
        href={href}
        target={newTab ? "_blank" : "_self"}
        rel={newTab ? "noopener noreferrer" : ""}
        className="inline-block text-lg font-medium text-skin-accent decoration-dashed underline-offset-4 focus-visible:no-underline focus-visible:underline-offset-0"
      >
        {secHeading ? (
          <h2 className="text-lg font-medium decoration-dashed hover:underline">
            {displayedTitle}
          </h2>
        ) : (
          <h3 className="text-lg font-medium decoration-dashed hover:underline">
            {displayedTitle}
          </h3>
        )}
      </a>
      <p>{description}</p>
    </li>
  );
}
