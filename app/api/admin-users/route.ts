import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import bcrypt from 'bcryptjs'

export async function GET() {
  try {
    const supabase = await createClient()
    
    const { data, error } = await supabase
      .from('admin_users')
      .select('id, email, name, is_active, created_at')
      .order('created_at', { ascending: false })
    
    if (error) {
      console.error('Error fetching admin users:', error)
      return NextResponse.json({ error: 'Failed to fetch admin users' }, { status: 500 })
    }
    
    return NextResponse.json(data || [])
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { email, password, name } = await request.json()
    
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 })
    }
    
    const supabase = await createClient()
    
    // Hash password
    const passwordHash = await bcrypt.hash(password, 12)
    
    const { data, error } = await supabase
      .from('admin_users')
      .insert({
        email: email.toLowerCase().trim(),
        password_hash: passwordHash,
        name: name || null
      })
      .select('id, email, name, is_active, created_at')
      .single()
    
    if (error) {
      if (error.code === '23505') {
        return NextResponse.json({ error: 'Email already exists' }, { status: 409 })
      }
      console.error('Error creating admin user:', error)
      return NextResponse.json({ error: 'Failed to create admin user' }, { status: 500 })
    }
    
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json({ error: 'Admin ID is required' }, { status: 400 })
    }
    
    const supabase = await createClient()
    
    const { error } = await supabase
      .from('admin_users')
      .delete()
      .eq('id', id)
    
    if (error) {
      console.error('Error deleting admin user:', error)
      return NextResponse.json({ error: 'Failed to delete admin user' }, { status: 500 })
    }
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const { id, password, name, is_active } = await request.json()
    
    if (!id) {
      return NextResponse.json({ error: 'Admin ID is required' }, { status: 400 })
    }
    
    const supabase = await createClient()
    
    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString()
    }
    
    if (password) {
      updates.password_hash = await bcrypt.hash(password, 12)
    }
    
    if (name !== undefined) {
      updates.name = name
    }
    
    if (is_active !== undefined) {
      updates.is_active = is_active
    }
    
    const { data, error } = await supabase
      .from('admin_users')
      .update(updates)
      .eq('id', id)
      .select('id, email, name, is_active, created_at')
      .single()
    
    if (error) {
      console.error('Error updating admin user:', error)
      return NextResponse.json({ error: 'Failed to update admin user' }, { status: 500 })
    }
    
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
