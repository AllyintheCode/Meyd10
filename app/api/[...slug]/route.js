import { dispatch } from '@/controllers';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const handle = (req, { params }) => dispatch(req, params.slug);

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const PUT = handle;
export const DELETE = handle;
