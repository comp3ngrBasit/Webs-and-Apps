import { socialLinks } from "@/db/schema";
import { ownedCollection } from "@/lib/crud";
import { socialLinkSchema } from "@/lib/validation";

export const handlers = ownedCollection(socialLinks, socialLinkSchema, "Social link");
