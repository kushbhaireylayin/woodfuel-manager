import { NextRequest, NextResponse } from 'next/server';

// In-memory storage for wood batches
let woodBatches = [
  { 
    id: '1', 
    woodType: 'Oak', 
    volume: 50, 
    location: 'Yard A', 
    status: 'ready', 
    batchCode: 'WD-001', 
    createdAt: new Date().toISOString() 
  },
  { 
    id: '2', 
    woodType: 'Pine', 
    volume: 30, 
    location: 'Yard B', 
    status: 'seasoning', 
    batchCode: 'WD-002', 
    createdAt: new Date().toISOString() 
  }
];

// GET handler - fetch all wood batches
export async function GET() {
  return NextResponse.json(woodBatches);
}

// POST handler - add new wood batch
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const newBatch = {
      id: Date.now().toString(),
      batchCode: `WD-${Date.now().toString().slice(-6)}`,
      woodType: body.woodType,
      volume: body.volume,
      location: body.location,
      status: body.status || 'seasoning',
      createdAt: new Date().toISOString()
    };
    
    woodBatches.push(newBatch);
    
    return NextResponse.json(newBatch, { status: 201 });
  } catch (error) {
    console.error('Error adding wood batch:', error);
    return NextResponse.json(
      { error: 'Failed to add wood batch' },
      { status: 500 }
    );
  }
}