import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('members')
    .select('*')
    .order('created_at', { ascending: false })
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  // Transform to match frontend types
  const members = data.map(m => ({
    id: m.id,
    ign: m.ign,
    class: m.class,
    level: m.level,
    rank: m.rank,
    position: m.position,
    guildPoints: m.guild_points,
    joinedAt: m.joined_at,
    isOnline: m.is_online
  }))
  
  return NextResponse.json(members)
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const body = await request.json()
  
  const { data, error } = await supabase
    .from('members')
    .insert({
      ign: body.ign,
      class: body.class,
      level: body.level || 99,
      rank: body.rank || 'Member',
      position: body.position || 'Elite',
      guild_points: body.guildPoints || 0,
      is_online: body.isOnline || false
    })
    .select()
    .single()
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  return NextResponse.json({
    id: data.id,
    ign: data.ign,
    class: data.class,
    level: data.level,
    rank: data.rank,
    position: data.position,
    guildPoints: data.guild_points,
    joinedAt: data.joined_at,
    isOnline: data.is_online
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
    .from('members')
    .delete()
    .eq('id', id)
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  return NextResponse.json({ success: true })
}

export async function PATCH(request: Request) {
  const supabase = await createClient()
  const body = await request.json()
  const { id, ...updates } = body
  
  if (!id) {
    return NextResponse.json({ error: 'ID is required' }, { status: 400 })
  }
  
  // Transform camelCase to snake_case
  const dbUpdates: Record<string, unknown> = {}
  if (updates.position !== undefined) dbUpdates.position = updates.position
  if (updates.rank !== undefined) dbUpdates.rank = updates.rank
  if (updates.isOnline !== undefined) dbUpdates.is_online = updates.isOnline
  if (updates.class !== undefined) dbUpdates.class = updates.class
  
  const { error } = await supabase
    .from('members')
    .update(dbUpdates)
    .eq('id', id)
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  return NextResponse.json({ success: true })
}
