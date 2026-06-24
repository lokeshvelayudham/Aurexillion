import { z } from "zod";

export const ticketStatusSchema = z.enum(["open", "in_progress", "resolved"]);
export const ticketPrioritySchema = z.enum(["low", "medium", "high"]);
export const ticketSortBySchema = z.enum(["createdAt", "priority", "status", "title", "customerName"]);
export const ticketSortDirectionSchema = z.enum(["asc", "desc"]);

export const createTicketSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(160, "Title must be 160 characters or fewer."),
  description: z.string().trim().min(1, "Description is required."),
  customerName: z.string().trim().min(1, "Customer name is required.").max(120, "Customer name must be 120 characters or fewer."),
  customerEmail: z.string().trim().email("Enter a valid customer email."),
  priority: ticketPrioritySchema
});

export const updateTicketStatusSchema = z.object({
  status: ticketStatusSchema
});

export const updateTicketSchema = createTicketSchema
  .partial()
  .extend({
    status: ticketStatusSchema.optional()
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one ticket field is required.",
    path: ["ticket"]
  });

export const listTicketQuerySchema = z.object({
  status: ticketStatusSchema.optional(),
  priority: ticketPrioritySchema.optional(),
  q: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
  sortBy: ticketSortBySchema.default("createdAt"),
  sortDirection: ticketSortDirectionSchema.default("desc")
});
