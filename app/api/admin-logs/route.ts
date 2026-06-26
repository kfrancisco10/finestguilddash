import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('admin_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50)
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  return NextResponse.json(data.map(log => ({
    id: log.id,
    adminEmail: log.admin_email,
    adminName: log.admin_name,
    action: log.action,
    actionType: log.action_type,
    details: log.details,
    createdAt: log.created_at
  })))
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const body = await request.json()
  
  const { data, error } = await supabase
    .from('admin_logs')
    .insert({
      admin_email: body.adminEmail,
      admin_name: body.adminName,
      action: body.action,
      action_type: body.actionType,
      details: body.details || null
    })
    .select()
    .single()
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  return NextResponse.json({
    id: data.id,
    adminEmail: data.admin_email,
    adminName: data.admin_name,
    action: data.action,
    actionType: data.action_type,
    details: data.details,
    createdAt: data.created_at
  })
}
