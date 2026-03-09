import { getTrackBySlug } from "../../queries/getTrackBySlug";

export const constructSlug = (text: string, addDate = false) => {
  let slug = text
    .trim()
    .replace(/[\W_]+/g, "-")
    .toLowerCase();

  // Remove any trailing hyphens
  slug = slug.replace(/-+$/, "");

  if (addDate) {
    slug = `${slug}-${Math.floor(Date.now() / 1000)}`;
  }

  return slug;
};

export const constructSlugAndShortURL = async (
  title: string,
  userId: string,
) => {
  const sanitizedTitle = title.normalize("NFKD");
  const slug = constructSlug(sanitizedTitle, true);
  let short_url: string;

  try {
    short_url = constructSlug(sanitizedTitle, false);
    // check for existing slug, if slug already exists set short_url to slug
    const existingTrack = await getTrackBySlug(short_url, userId);
    if (existingTrack.length > 0) {
      short_url = slug;
    }
    return { slug, short_url };
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const constructExternalURL = (short_url: string) => {
  return `https://catalog.works/${short_url}`;
};
