import { Router, Response } from "express";
import prisma from "../services/db";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

// ==========================================
// Orders Endpoints
// ==========================================

// GET /orders
router.get("/orders", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const orders = await prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" }
    });
    return res.json(orders);
  } catch (error) {
    console.error("Fetch orders error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /orders
router.post("/orders", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { items, total, paymentMethod } = req.body;

    if (!items || !total) {
      return res.status(400).json({ error: "Missing items or total for order" });
    }

    const order = await prisma.order.create({
      data: {
        userId,
        total: parseFloat(total),
        paymentMethod,
        status: "CONFIRMED",

        items: {
          create: items.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price
          }))
        }
      }
    });

    return res.status(201).json(order);
  } catch (error) {
    console.error("Create order error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /orders/:id
router.get("/orders/:id", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const orderId = req.params.id;

    const order = await prisma.order.findFirst({
      where: { id: orderId, userId }
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    return res.json(order);
  } catch (error) {
    console.error("Fetch order detail error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});


// ==========================================
// Appointments Endpoints
// ==========================================

// GET /appointments
router.get("/appointments", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const appointments = await prisma.appointment.findMany({
      where: { userId },
      orderBy: { date: "asc" }
    });
    return res.json(appointments);
  } catch (error) {
    console.error("Fetch appointments error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// POST /appointments
router.post("/appointments", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { salonId, service, date, time } = req.body;

    if (!salonId || !service || !date || !time) {
      return res.status(400).json({ error: "Missing salonId, service, date or time" });
    }

    const appointment = await prisma.appointment.create({
      data: {
        userId,
        salonId,
        service,
        date: new Date(date),
        time,
        status: "PENDING"
      }
    });

    return res.status(201).json(appointment);
  } catch (error) {
    console.error("Book appointment error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /appointments/:id (Reschedule or Cancel)
router.put("/appointments/:id", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const appointmentId = req.params.id;
    const { appointmentDate, status } = req.body;

    const appointment = await prisma.appointment.findFirst({
      where: { id: appointmentId, userId }
    });

    if (!appointment) {
      return res.status(404).json({ error: "Appointment not found" });
    }

    const updateData: any = {};
    if (appointmentDate) updateData.appointmentDate = new Date(appointmentDate);
    if (status) updateData.status = status;

    const updated = await prisma.appointment.update({
      where: { id: appointmentId },
      data: updateData
    });

    return res.json(updated);
  } catch (error) {
    console.error("Update appointment error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
