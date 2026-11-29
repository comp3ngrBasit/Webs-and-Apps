import { experiences } from "@/db/schema";
import { ownedCollection } from "@/lib/crud";
import { experienceSchema } from "@/lib/validation";

export const handlers = ownedCollection(experiences, experienceSchema, "Experience");
