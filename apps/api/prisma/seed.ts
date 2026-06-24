import { PrismaClient, TicketPriority, TicketStatus, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

const seedTickets = [
  {
    title: "Unable to complete payment",
    description: "The customer receives an error after submitting the payment form.",
    customerName: "Jane Smith",
    customerEmail: "jane@example.com",
    status: TicketStatus.OPEN,
    priority: TicketPriority.HIGH
  },
  {
    title: "Login code never arrives",
    description: "Two-factor authentication email is not delivered to the customer inbox.",
    customerName: "Marcus Lee",
    customerEmail: "marcus@example.com",
    status: TicketStatus.IN_PROGRESS,
    priority: TicketPriority.MEDIUM
  },
  {
    title: "Invoice download link is broken",
    description: "The invoice page loads but the PDF download button returns a 404.",
    customerName: "Priya Rao",
    customerEmail: "priya@example.com",
    status: TicketStatus.RESOLVED,
    priority: TicketPriority.LOW
  },
  {
    title: "Account plan did not update",
    description: "The customer upgraded yesterday, but their dashboard still shows the old plan.",
    customerName: "Noah Carter",
    customerEmail: "noah@example.com",
    status: TicketStatus.OPEN,
    priority: TicketPriority.MEDIUM
  }
];

const seedUsers = [
  {
    name: "Avery Admin",
    email: "admin@aurexillion.test",
    role: UserRole.ADMIN
  },
  {
    name: "Alex Agent",
    email: "agent@aurexillion.test",
    role: UserRole.AGENT
  },
  {
    name: "Vera Viewer",
    email: "viewer@aurexillion.test",
    role: UserRole.VIEWER
  }
];

async function main() {
  await prisma.ticket.deleteMany();
  await prisma.user.deleteMany();
  await prisma.user.createMany({ data: seedUsers });
  await prisma.ticket.createMany({ data: seedTickets });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
