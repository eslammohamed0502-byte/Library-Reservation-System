import z from "zod";

    export const createReservationSchema = { body: z.object({
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        notes: z.string().max(500).optional(),
    }).required()};



    export type createReservationSchemaType=z.infer<typeof createReservationSchema.body>