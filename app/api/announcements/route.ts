import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('announcements')
    .select('*')
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  const announcements = data.map(a => ({
    id: a.id,
    title: a.title,
    content: a.content,
    author: a.author || 'Admin',
    isPinned: a.is_pinned,
    isAdminOnly: a.is_admin_only,
    createdAt: a.created_at
  }))
  
  return NextResponse.json(announcements)
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const body = await request.json()
  
  const { data, error } = await supabase
    .from('announcements')
    .insert({
      title: body.title,
      content: body.content,
      is_pinned: body.isPinned || false,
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
    content: data.content,
    author: data.author || 'Admin',
    isPinned: data.is_pinned,
    isAdminOnly: data.is_admin_only,
    createdAt: data.created_at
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
    .from('announcements')
    .delete()
    .eq('id', id)
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  return NextResponse.json({ success: true })
}
