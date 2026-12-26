import { dispatch } from '@/controllers';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// Next 15: params Promise-dir.
const handle = async (req, { params }) => dispatch(req, (await params).slug);

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const PUT = handle;
export const DELETE = handle;
