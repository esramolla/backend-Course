import { Prisma } from "../generated/prisma/client.ts";
import { prisma } from "../database/prisma.ts";

// Reconstructed from the Session 3 homework contract; this file is a reference
// skeleton only. The completed production implementation lives in
// booking.service.ts.
export async function createBookingSkeleton(userId: string, eventId: string) {
    try {
        return await prisma.$transaction(async (tx) => {
            // TODO(student): load the event and count CONFIRMED bookings via tx.
            // TODO(student): reactivate an existing CANCELLED row via tx.
            // TODO(student): create the CONFIRMED booking via tx.
            void tx;
            void userId;
            void eventId;
            throw new Error("Complete the Session 3 transaction TODOs");
        }, {
            isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        });
    } catch (error) {
        // TODO(student): map Prisma P2002 to the project's 409 HttpError.
        // Stretch: retry the entire transaction when Prisma reports P2034.
        throw error;
    }
}
