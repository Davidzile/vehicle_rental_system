import { NextResponse } from 'next/server';
import { signInAction } from '@/app/actions/login';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    // call server action
    const result = await signInAction(null as any, formData as FormData);
    if (result && result.error) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    // On success, return JSON and let the client handle navigation/toasts
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('login route error', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
