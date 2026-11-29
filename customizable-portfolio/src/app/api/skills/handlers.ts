import { skills } from "@/db/schema";
import { ownedCollection } from "@/lib/crud";
import { skillSchema } from "@/lib/validation";

export const handlers = ownedCollection(skills, skillSchema, "Skill");
