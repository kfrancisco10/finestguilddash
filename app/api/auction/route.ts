import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET() {
  const supabase = await createClient()
  
  const [itemsResult, assignmentsResult] = await Promise.all([
    supabase.from('auction_items').select('*'),
    supabase.from('auction_assignments').select('*').order('created_at', { ascending: false })
  ])
  
  if (itemsResult.error) {
    return NextResponse.json({ error: itemsResult.error.message }, { status: 500 })
  }
  
  if (assignmentsResult.error) {
    return NextResponse.json({ error: assignmentsResult.error.message }, { status: 500 })
  }
  
  const items = itemsResult.data.map(i => ({
    id: i.id,
    name: i.name,
    imageUrl: i.image_url
  }))
  
  // Create a map of item IDs to image URLs for quick lookup
  const itemImageMap: Record<string, string | undefined> = {}
  itemsResult.data.forEach(i => {
    itemImageMap[i.id] = i.image_url
  })
  
  const assignments = assignmentsResult.data.map(a => ({
    id: a.id,
    itemId: a.item_id,
    itemName: a.item_name,
    itemImageUrl: itemImageMap[a.item_id],
    memberId: a.member_id,
    memberIgn: a.member_ign,
    memberClass: a.member_class,
    partyId: a.party_id,
    partyName: a.party_name,
    partyMembers: a.party_members || [],
    numbers: a.numbers || [],
    assignedAt: a.assigned_at,
    assignedBy: a.assigned_by,
    auctionDate: a.auction_date,
    auctionType: a.auction_type || 'Guild League'
  }))
  
  return NextResponse.json({ items, assignments })
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const body = await request.json()
  
  const { data, error } = await supabase
    .from('auction_assignments')
    .insert({
      item_id: body.itemId,
      item_name: body.itemName,
      member_id: body.memberId || null,
      member_ign: body.memberIgn || null,
      member_class: body.memberClass || null,
      party_id: body.partyId || null,
      party_name: body.partyName || null,
      party_members: body.partyMembers || [],
      numbers: body.numbers || [],
      assigned_by: body.assignedBy,
      auction_date: body.auctionDate,
      auction_type: body.auctionType || 'Guild League'
    })
    .select()
    .single()
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  // Get the item image URL
  const { data: itemData } = await supabase
    .from('auction_items')
    .select('image_url')
    .eq('id', data.item_id)
    .single()
  
  return NextResponse.json({
    id: data.id,
    itemId: data.item_id,
    itemName: data.item_name,
    itemImageUrl: itemData?.image_url,
    memberId: data.member_id,
    memberIgn: data.member_ign,
    memberClass: data.member_class,
    partyId: data.party_id,
    partyName: data.party_name,
    partyMembers: data.party_members || [],
    numbers: data.numbers || [],
    assignedAt: data.assigned_at,
    assignedBy: data.assigned_by,
    auctionDate: data.auction_date,
    auctionType: data.auction_type || 'Guild League'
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
    .from('auction_assignments')
    .delete()
    .eq('id', id)
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  return NextResponse.json({ success: true })
}
