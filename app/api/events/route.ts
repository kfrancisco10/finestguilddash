import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .order('date', { ascending: true })
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  const events = data.map(e => ({
    id: e.id,
    title: e.title,
    description: e.description,
    date: e.date,
    type: e.type,
    isAdminOnly: e.is_admin_only
  }))
  
  return NextResponse.json(events)
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const body = await request.json()
  
  const { data, error } = await supabase
    .from('events')
    .insert({
      title: body.title,
      description: body.description,
      date: body.date,
      type: body.type,
      is_admin_only: body.isAdminOnly || false
    })
    .select()
    .single()
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  return NextResponse.json({
    id: data.id,
    title: data.title,
    description: data.description,
    date: data.date,
    type: data.type,
    isAdminOnly: data.is_admin_only
  })
}

export async function DELETE(request: Request) {
  const supabase = await createClient()
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  
  if (!id) {
    return NextResponse.json({ error: 'ID is required' }, { status: 400 })
  }
  
  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', id)
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  return NextResponse.json({ success: true })
}
