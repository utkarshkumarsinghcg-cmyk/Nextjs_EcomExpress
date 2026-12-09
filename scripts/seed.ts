import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";

function loadEnvFile(filePath: string) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.join(process.cwd(), ".env.local"));
loadEnvFile(path.join(process.cwd(), ".env"));

import { connectToDatabase } from "../src/lib/mongodb";
import { User } from "../src/models/User";
import { Product } from "../src/models/Product";
import { Order } from "../src/models/Order";
import { Review } from "../src/models/Review";
import { RevenueEntry } from "../src/models/RevenueEntry";

interface SeedProduct {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: string[];
  isFeatured?: boolean;
}

async function seed() {
  console.log("Connecting to MongoDB...");
  await connectToDatabase();

  const adminPasswordHash = await bcrypt.hash("Admin@1234", 12);
  const customerPasswordHash = await bcrypt.hash("Customer@1234", 12);

  const adminUser = await User.findOneAndUpdate(
    { email: "admin@shopease.com" },
    {
      $setOnInsert: {
        name: "ShopEase Admin",
        email: "admin@shopease.com",
        password: adminPasswordHash,
        role: "ADMIN",
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  const customerUser = await User.findOneAndUpdate(
    { email: "customer@shopease.com" },
    {
      $setOnInsert: {
        name: "Alex Rivera",
        email: "customer@shopease.com",
        password: customerPasswordHash,
        role: "USER",
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  const productFilePath = path.join(process.cwd(), "data", "product.json");
  const rawProducts: SeedProduct[] = JSON.parse(
    fs.readFileSync(productFilePath, "utf8")
  );

  const seededProducts = [];
  for (const item of rawProducts) {
    const product = await Product.findOneAndUpdate(
      { name: item.name },
      {
        $setOnInsert: {
          name: item.name,
          description: item.description,
          price: item.price,
          stock: item.stock,
          category: item.category.toLowerCase(),
          subCategory: item.subCategory.toLowerCase(),
          brand: item.brand,
          images: item.images,
          variants: item.variants,
          isFeatured: Boolean(item.isFeatured),
          isActive: true,
          rating: 0,
          numReviews: 0,
        },
      },
      { upsert: true, returnDocument: "after" }
    );
    seededProducts.push(product);
  }

  const existingOrdersCount = await Order.countDocuments();
  if (existingOrdersCount === 0 && seededProducts.length >= 4) {
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const threeDaysAgo = new Date(now);
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    const p0 = seededProducts[0];
    const p2 = seededProducts[2];
    const p6 = seededProducts[6];

    const deliveredSubtotal = p2.price + p6.price;
    const deliveredOrder = await Order.create({
      orderNumber: "SS-2026-1001",
      user: customerUser._id,
      items: [
        {
          product: p2._id,
          name: p2.name,
          image: p2.images[0],
          price: p2.price,
          variant: p2.variants[0] ?? "Standard",
          quantity: 1,
        },
        {
          product: p6._id,
          name: p6.name,
          image: p6.images[0],
          price: p6.price,
          variant: p6.variants[0] ?? "Standard",
          quantity: 1,
        },
      ],
      shippingAddress: {
        fullName: "Alex Rivera",
        phone: "+1-555-0192",
        addressLine: "742 Evergreen Terrace, Apt 4B",
        city: "Austin",
        state: "TX",
        pincode: "78701",
      },
      subtotal: deliveredSubtotal,
      shippingFee: 0,
      total: deliveredSubtotal,
      paymentMethod: "COD",
      status: "DELIVERED",
      deliveredAt: yesterday,
      createdAt: threeDaysAgo,
      updatedAt: yesterday,
      statusHistory: [
        {
          status: "PENDING",
          changedBy: customerUser._id,
          role: "USER",
          note: "Order placed via Cash on Delivery.",
          changedAt: threeDaysAgo,
        },
        {
          status: "CONFIRMED",
          changedBy: adminUser._id,
          role: "ADMIN",
          note: "Inventory verified and order confirmed.",
          changedAt: threeDaysAgo,
        },
        {
          status: "SHIPPED",
          changedBy: adminUser._id,
          role: "ADMIN",
          note: "Dispatched via express courier.",
          changedAt: yesterday,
        },
        {
          status: "DELIVERED",
          changedBy: adminUser._id,
          role: "ADMIN",
          note: "Delivered and COD payment collected.",
          changedAt: yesterday,
        },
      ],
    });

    await RevenueEntry.create({
      order: deliveredOrder._id,
      type: "SALE",
      amount: deliveredOrder.total,
      createdAt: yesterday,
      updatedAt: yesterday,
    });

    await Order.create({
      orderNumber: "SS-2026-1002",
      user: customerUser._id,
      items: [
        {
          product: p0._id,
          name: p0.name,
          image: p0.images[0],
          price: p0.price,
          variant: p0.variants[0] ?? "Standard",
          quantity: 1,
        },
      ],
      shippingAddress: {
        fullName: "Alex Rivera",
        phone: "+1-555-0192",
        addressLine: "742 Evergreen Terrace, Apt 4B",
        city: "Austin",
        state: "TX",
        pincode: "78701",
      },
      subtotal: p0.price,
      shippingFee: 0,
      total: p0.price,
      paymentMethod: "COD",
      status: "PENDING",
      statusHistory: [
        {
          status: "PENDING",
          changedBy: customerUser._id,
          role: "USER",
          note: "Order placed via Cash on Delivery.",
          changedAt: now,
        },
      ],
    });

    await Review.create({
      product: p2._id,
      user: customerUser._id,
      rating: 5,
      comment:
        "Exceptional active noise cancellation and crisp soundstage. Comfortable even after hours of coding.",
      verifiedPurchase: true,
    });

    await Product.findByIdAndUpdate(p2._id, {
      rating: 5,
      numReviews: 1,
    });
  }

  console.log(
    `Seed complete: ${seededProducts.length} products, Admin (admin@shopease.com / Admin@1234), Customer (customer@shopease.com / Customer@1234).`
  );
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
