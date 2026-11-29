import { educations } from "@/db/schema";
import { ownedCollection } from "@/lib/crud";
import { educationSchema } from "@/lib/validation";

export const handlers = ownedCollection(educations, educationSchema, "Education");
