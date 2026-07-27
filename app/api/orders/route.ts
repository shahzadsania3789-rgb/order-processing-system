import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { orderSchema } from "@/lib/validators";
import { orderQueue } from "@/lib/queue";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const validated = orderSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: {
        id: validated.userId,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found",
        },
        {
          status: 404,
        }
      );
    }

    const products = await prisma.product.findMany({
      where: {
        id: {
          in: validated.items.map((i) => i.productId),
        },
      },
    });

    let total = 0;

    for (const item of validated.items) {
      const product = products.find((p) => p.id === item.productId);

      if (!product) {
        return NextResponse.json(
          {
            success: false,
            message: "Product not found",
          },
          {
            status: 404,
          }
        );
      }

      total += product.price * item.quantity;
    }

    const order = await prisma.order.create({
      data: {
        userId: validated.userId,
        total,
        items: {
          create: validated.items.map((item) => {
            const product = products.find(
              (p) => p.id === item.productId
            )!;

            return {
              productId: item.productId,
              quantity: item.quantity,
              price: product.price,
            };
          }),
        },
      },
    });

    await orderQueue.add("send-email", {
      orderId: order.id,
    });

    await orderQueue.add("generate-invoice", {
      orderId: order.id,
    });

    await orderQueue.add("record-analytics", {
      orderId: order.id,
    });

    await orderQueue.add("update-inventory", {
      orderId: order.id,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Order created and processing started",
        orderId: order.id,
      },
      {
        status: 202,
      }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal Server Error",
      },
      {
        status: 500,
      }
    );
  }
}

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        status: true,
        total: true,
        createdAt: true,

        user: {
          select: {
            name: true,
          },
        },
      },
    });

    const formattedOrders = orders.map((order) => ({
      orderId: order.id,
      status: order.status,
      total: order.total,
      customerName: order.user.name,
      createdAt: order.createdAt,
    }));

    return NextResponse.json({
      success: true,
      count: formattedOrders.length,
      data: formattedOrders,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch orders",
      },
      {
        status: 500,
      }
    );
  }
}