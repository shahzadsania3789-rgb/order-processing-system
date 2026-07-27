import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { delay } from "@/lib/delay";
import { orderSchema } from "@/lib/validators";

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
        { success: false, message: "User not found" },
        { status: 404 }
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
          { success: false, message: "Product not found" },
          { status: 404 }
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
            const product = products.find((p) => p.id === item.productId)!;

            return {
              productId: item.productId,
              quantity: item.quantity,
              price: product.price,
            };
          }),
        },
      },
    });

    console.log("Sending Email...");
    await delay(2000);

    console.log("Generating Invoice...");
    await delay(2000);

    console.log("Recording Analytics...");
    await delay(2000);

    console.log("Updating Inventory...");
    await delay(2000);

    return NextResponse.json({
      success: true,
      message: "Order created successfully",
      orderId: order.id,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong",
      },
      {
        status: 500,
      }
    );
  }
}