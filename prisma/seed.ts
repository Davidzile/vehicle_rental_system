import { PrismaClient, AssetStatus } from "@prisma/client";
import { auth } from "../lib/auth";

const prisma = new PrismaClient();

async function seedStaffUser(
  email: string,
  password: string,
  name: string,
  role: string
) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    await prisma.user.update({ where: { email }, data: { role } });
    console.log(`Updated role for ${email} → ${role}`);
    return;
  }
  await auth.api.signUpEmail({
    body: { email, password, name, phone: "0000000000" },
  });
  await prisma.user.update({ where: { email }, data: { role } });
  console.log(`Created ${role}: ${email}`);
}

async function main() {
  // ── Branches ──────────────────────────────────────────────────────────────
  const branchData = [
    {
      name: "Central Warehouse A-1",
      address: "1422 Machinery Blvd",
      city: "Springfield, Illinois",
      status: "OPEN",
      hours: "06:00-22:00",
      lat: 39.7817,
      lng: -89.6501,
    },
    {
      name: "North Logistics Hub",
      address: "88 Industrial Dr",
      city: "Chicago, Illinois",
      status: "OPEN",
      hours: "07:00-20:00",
      lat: 41.8827,
      lng: -87.6233,
    },
    {
      name: "South Shore Depot",
      address: "400 Harbor Way",
      city: "Joliet, Illinois",
      status: "CLOSED",
      hours: "08:00-18:00",
      lat: 41.525,
      lng: -88.0817,
    },
    {
      name: "West Gate Yard",
      address: "55 Terminal Rd",
      city: "Rockford, Illinois",
      status: "OPEN",
      hours: "05:00-21:00",
      lat: 42.2711,
      lng: -89.094,
    },
    {
      name: "East Industrial Park",
      address: "210 Commerce Ave",
      city: "Peoria, Illinois",
      status: "OPEN",
      hours: "06:00-20:00",
      lat: 40.6936,
      lng: -89.589,
    },
  ];

  await prisma.branch.deleteMany();
  const branches = await Promise.all(
    branchData.map((b) => prisma.branch.create({ data: b }))
  );

  console.log(`Created ${branches.length} branches.`);

  // ── Assets / Vehicles ──────────────────────────────────────────────────────
  const assetData = [
    {
      id: "CAT-320-001",
      name: "Caterpillar 320 Excavator",
      category: "Construction",
      status: AssetStatus.Active,
      location: "Central Warehouse A-1",
      branchId: branches[0].id,
      priceDay: 1200,
      fuel: 92,
      hours: 3420,
      health: 95,
      specs: {
        weight: 20300,
        weightUnit: "kg",
        bucketCapacity: 0.97,
        bucketUnit: "m³",
        engine: "Cat C7.1 ACERT",
        maxDepth: "6.7 m",
        power: 122,
        powerUnit: "HP",
        swingSpeed: "11.8 rpm",
        maxReach: "9.96 m",
        fuelType: "Diesel",
        operatorRate: 350,
      },
    },
    {
      id: "KOM-PC210-002",
      name: "Komatsu PC210 Excavator",
      category: "Construction",
      status: AssetStatus.Active,
      location: "North Logistics Hub",
      branchId: branches[1].id,
      priceDay: 1050,
      fuel: 80,
      hours: 5100,
      health: 88,
      specs: {
        weight: 21400,
        weightUnit: "kg",
        bucketCapacity: 1.05,
        bucketUnit: "m³",
        engine: "SAA6D107E-3",
        maxDepth: "6.63 m",
        power: 159,
        powerUnit: "HP",
        swingSpeed: "12.0 rpm",
        maxReach: "10.25 m",
        fuelType: "Diesel",
        operatorRate: 320,
      },
    },
    {
      id: "LIE-LTM1100-003",
      name: "Liebherr LTM 1100 Mobile Crane",
      category: "Construction",
      status: AssetStatus.Active,
      location: "West Gate Yard",
      branchId: branches[3].id,
      priceDay: 3500,
      fuel: 75,
      hours: 2200,
      health: 97,
      specs: {
        weight: 48000,
        weightUnit: "kg",
        bucketCapacity: 100,
        bucketUnit: "t lift",
        engine: "Mercedes OM936",
        maxDepth: "N/A",
        power: 400,
        powerUnit: "HP",
        swingSpeed: "1.5 rpm",
        maxReach: "52 m",
        fuelType: "Diesel",
        operatorRate: 600,
      },
    },
    {
      id: "VOL-A40G-004",
      name: "Volvo A40G Articulated Truck",
      category: "Logistics",
      status: AssetStatus.Active,
      location: "South Shore Depot",
      branchId: branches[2].id,
      priceDay: 950,
      fuel: 65,
      hours: 6800,
      health: 82,
      specs: {
        weight: 33600,
        weightUnit: "kg",
        bucketCapacity: 24,
        bucketUnit: "t payload",
        engine: "Volvo D13H",
        maxDepth: "N/A",
        power: 395,
        powerUnit: "HP",
        swingSpeed: "N/A",
        maxReach: "40 m³ body",
        fuelType: "Diesel",
        operatorRate: 280,
      },
    },
    {
      id: "JD-8R-005",
      name: "John Deere 8R 410 Tractor",
      category: "Agriculture",
      status: AssetStatus.Active,
      location: "East Industrial Park",
      branchId: branches[4].id,
      priceDay: 750,
      fuel: 90,
      hours: 1900,
      health: 93,
      specs: {
        weight: 14200,
        weightUnit: "kg",
        bucketCapacity: 4.5,
        bucketUnit: "t front loader",
        engine: "PowerTech PSS 9.0L",
        maxDepth: "N/A",
        power: 410,
        powerUnit: "HP",
        swingSpeed: "N/A",
        maxReach: "5.2 m",
        fuelType: "Diesel",
        operatorRate: 220,
      },
    },
    {
      id: "CAT-D8T-006",
      name: "Caterpillar D8T Bulldozer",
      category: "Construction",
      status: AssetStatus.Standby,
      location: "Central Warehouse A-1",
      branchId: branches[0].id,
      priceDay: 1800,
      fuel: 55,
      hours: 7500,
      health: 78,
      specs: {
        weight: 38500,
        weightUnit: "kg",
        bucketCapacity: 5.16,
        bucketUnit: "m³ blade",
        engine: "Cat C18 ACERT",
        maxDepth: "0.57 m cut",
        power: 310,
        powerUnit: "HP",
        swingSpeed: "N/A",
        maxReach: "4.3 m blade",
        fuelType: "Diesel",
        operatorRate: 420,
      },
    },
    {
      id: "MAN-GMK5150-007",
      name: "Grove GMK5150L All-Terrain Crane",
      category: "Construction",
      status: AssetStatus.Maintenance,
      location: "North Logistics Hub",
      branchId: branches[1].id,
      priceDay: 4500,
      fuel: 40,
      hours: 3100,
      health: 70,
      specs: {
        weight: 60000,
        weightUnit: "kg",
        bucketCapacity: 150,
        bucketUnit: "t lift",
        engine: "Mercedes OM460LA",
        maxDepth: "N/A",
        power: 490,
        powerUnit: "HP",
        swingSpeed: "1.2 rpm",
        maxReach: "68 m boom",
        fuelType: "Diesel",
        operatorRate: 750,
      },
    },
    {
      id: "MER-ACT-008",
      name: "Mercedes-Benz Actros 2653 Hauler",
      category: "Logistics",
      status: AssetStatus.Active,
      location: "West Gate Yard",
      branchId: branches[3].id,
      priceDay: 680,
      fuel: 85,
      hours: 4200,
      health: 90,
      specs: {
        weight: 26000,
        weightUnit: "kg",
        bucketCapacity: 25,
        bucketUnit: "t payload",
        engine: "OM 936 Inline-6",
        maxDepth: "N/A",
        power: 530,
        powerUnit: "HP",
        swingSpeed: "N/A",
        maxReach: "13.6 m trailer",
        fuelType: "Diesel",
        operatorRate: 250,
      },
    },
    {
      id: "CLA-8700-009",
      name: "CLAAS Lexion 8700 Combine Harvester",
      category: "Agriculture",
      status: AssetStatus.Active,
      location: "East Industrial Park",
      branchId: branches[4].id,
      priceDay: 2200,
      fuel: 78,
      hours: 2500,
      health: 91,
      specs: {
        weight: 18400,
        weightUnit: "kg",
        bucketCapacity: 17000,
        bucketUnit: "L grain tank",
        engine: "Mercedes OM 471 LA",
        maxDepth: "N/A",
        power: 790,
        powerUnit: "HP",
        swingSpeed: "N/A",
        maxReach: "13.8 m header",
        fuelType: "Diesel",
        operatorRate: 480,
      },
    },
    {
      id: "HIT-ZX890-010",
      name: "Hitachi ZX890H Mining Excavator",
      category: "Construction",
      status: AssetStatus.Active,
      location: "South Shore Depot",
      branchId: branches[2].id,
      priceDay: 5500,
      fuel: 70,
      hours: 1200,
      health: 99,
      specs: {
        weight: 89400,
        weightUnit: "kg",
        bucketCapacity: 4.5,
        bucketUnit: "m³",
        engine: "Isuzu AH-6WG1XKSA",
        maxDepth: "8.2 m",
        power: 607,
        powerUnit: "HP",
        swingSpeed: "5.5 rpm",
        maxReach: "14.5 m",
        fuelType: "Diesel",
        operatorRate: 900,
      },
    },
  ];

  await prisma.asset.deleteMany();
  const assets = await Promise.all(
    assetData.map((a) => prisma.asset.create({ data: a }))
  );

  console.log(`Created ${assets.length} assets.`);

  // ── Staff Users ────────────────────────────────────────────────────────────
  await seedStaffUser("admin@fleet.com", "Admin@123", "System Admin", "ADMIN");
  await seedStaffUser("manager@fleet.com", "Manager@123", "Fleet Manager", "MANAGER");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
