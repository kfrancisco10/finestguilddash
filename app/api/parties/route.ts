import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// GET - Fetch all parties with their members
export async function GET(request: Request) {
  const supabase = await createClient()
  const { searchParams } = new URL(request.url)
  const auctionDate = searchParams.get('auctionDate')

  let query = supabase
    .from('parties')
    .select(`
      id,
      name,
      party_number,
      pages,
      auction_date,
      created_at,
      party_members (
        id,
        member_id,
        member_ign
      )
    `)
    .order('party_number', { ascending: true })

  if (auctionDate) {
    query = query.eq('auction_date', auctionDate)
  }

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const parties = data.map(p => ({
    id: p.id,
    name: p.name,
    partyNumber: p.party_number,
    pages: p.pages || [],
    auctionDate: p.auction_date,
    createdAt: p.created_at,
    members: p.party_members.map((m: { id: string; member_id: string; member_ign: string }) => ({
      id: m.id,
      memberId: m.member_id,
      memberIgn: m.member_ign
    }))
  }))

  return NextResponse.json(parties)
}

// POST - Create parties from parsed OCR data
export async function POST(request: Request) {
  const supabase = await createClient()
  const body = await request.json()

  // body.parties: [{ partyNumber: 1, members: ['IGN1', 'IGN2', ...] }, ...]
  // body.auctionDate: '2024-01-15'

  const { parties, auctionDate } = body

  // First, delete existing parties for this auction date
  if (auctionDate) {
    await supabase
      .from('parties')
      .delete()
      .eq('auction_date', auctionDate)
  }

  const createdParties = []

  for (const party of parties) {
    // Create the party
    const { data: partyData, error: partyError } = await supabase
      .from('parties')
      .insert({
        name: `Party ${party.partyNumber}`,
        party_number: party.partyNumber,
        pages: party.pages || [],
        auction_date: auctionDate
      })
      .select()
      .single()

    if (partyError) {
      console.error('Error creating party:', partyError)
      continue
    }

    // Add members to the party
    const memberInserts = party.members.map((ign: string) => ({
      party_id: partyData.id,
      member_ign: ign,
      member_id: null // Will be linked later if member exists
    }))

    // Try to find existing members and link them
    for (const insert of memberInserts) {
      const { data: existingMember } = await supabase
        .from('members')
        .select('id')
        .ilike('ign', insert.member_ign)
        .single()

      if (existingMember) {
        insert.member_id = existingMember.id
      }
    }

    await supabase
      .from('party_members')
      .insert(memberInserts)

    createdParties.push({
      id: partyData.id,
      name: partyData.name,
      partyNumber: partyData.party_number,
      auctionDate: partyData.auction_date,
      members: party.members
    })
  }

  return NextResponse.json(createdParties)
}

// DELETE - Delete a party or all parties
export async function DELETE(request: Request) {
  const supabase = await createClient()
  const { searchParams } = new URL(request.url)
  const partyId = searchParams.get('id')

  if (partyId) {
    // Delete single party
    const { error } = await supabase
      .from('parties')
      .delete()
      .eq('id', partyId)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
  } else {
    // Delete all parties
    const { error } = await supabase
      .from('parties')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000') // Delete all

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
  }

  return NextResponse.json({ success: true })
}
