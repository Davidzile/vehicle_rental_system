import { NextResponse } from 'next/server';
import { createOperatorAction } from '@/app/actions/operators';
import { createAssetAction } from '@/app/actions/assets';
import { saveInspectionAction } from '@/app/actions/inspections';
import { randomUUID } from 'crypto';

export async function GET() {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Not allowed in production' }, { status: 403 });
  }

  try {
    const assetRes = await createAssetAction({
      name: 'Test Vehicle ' + Date.now(),
      category: 'Truck',
      location: 'Test Yard',
      priceDay: 99.99,
      specs: { test: true },
    });

    if (!assetRes.success) throw new Error('createAssetAction failed');

    const operatorRes = await createOperatorAction({
      name: 'Test Operator ' + Date.now(),
      badgeId: `BADGE-${randomUUID()}`,
    });

    if (!operatorRes.success) throw new Error('createOperatorAction failed');

    const inspectionRes = await saveInspectionAction({
      assetId: assetRes.asset.id,
      operatorId: operatorRes.operator.id,
      fuel: 80,
      hours: 5,
      damageAssessment: 0,
    });

    return NextResponse.json({ assetRes, operatorRes, inspectionRes });
  } catch (error) {
    console.error('test-actions route error', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
