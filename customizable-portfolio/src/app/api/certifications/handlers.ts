import { certifications } from "@/db/schema";
import { ownedCollection } from "@/lib/crud";
import { certificationSchema } from "@/lib/validation";

export const handlers = ownedCollection(certifications, certificationSchema, "Certification");
